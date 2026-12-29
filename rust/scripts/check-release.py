"""Offline smoke test for the extracted app. Run from the app root with Python 3."""
from hashlib import sha256
from http.cookiejar import CookieJar
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.error import HTTPError
from urllib.request import Request, build_opener, HTTPCookieProcessor
from urllib.parse import urlencode, urlsplit
import json
import os
import signal
import socket
import subprocess
import time
import xml.etree.ElementTree as ET

app = Path(os.environ.get("KOLUVU_BIN", "./koluvu")).resolve()
assert app.is_file(), "Set KOLUVU_BIN to the compiled executable"
client = build_opener(HTTPCookieProcessor(CookieJar()))


def request(path, data=None, headers=None):
    with client.open(Request(base + path, data=data, headers=headers or {}), timeout=10) as res:
        return res.status, res.read()


def get_json(path):
    return json.loads(request(path)[1])


def post(path, body):
    return json.loads(request(path, json.dumps(body).encode(),
                              {"Content-Type": "application/json"})[1])


with TemporaryDirectory() as scratch:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    base = "http://127.0.0.1:" + str(port)
    env = {k: v for k, v in os.environ.items() if not k.startswith("KOLUVU_")}
    env.update(PORT=str(port), KOLUVU_DEMO="1", KOLUVU_DATABASE=scratch + "/demo.sqlite3")
    for run in range(2):
        proc = subprocess.Popen([app], env=env)
        try:
            for _ in range(60):
                if proc.poll() is not None:
                    raise RuntimeError("Server stopped unexpectedly")
                try:
                    if request("/healthz")[1] == b"ok":
                        break
                except OSError:
                    time.sleep(0.2)
            else:
                raise RuntimeError("Server not ready")
            assert get_json("/api/workspace")["account"] is None
            form = urlencode({"email": "demo@koluvu.ai", "password": "koluvu-demo"}).encode()
            assert request("/signin", form)[0] == 200
            ws = get_json("/api/workspace")
            assert ws["account"] and not ws["model"] and not ws["voice"]
            if run == 1:
                assert ws["progress"]["draft.check"]["value"] == "Saved"
                print("PASS session expiry and SQLite persistence")
                continue
            assert ws["narration"] == {"recorded": True, "live": False}
            greeting = "Hi, I’m Twinny, your career companion. Let’s get you ready for your next interview."
            assert request("/api/speak", greeting.encode())[1] == Path("assets/tour/0.wav").read_bytes()
            try:
                request("/api/speak", b"An interview question without a recording")
                raise AssertionError("An unrecorded answer returned audio")
            except HTTPError as error:
                assert error.code == 422
            print("PASS original recording and text-only fallback")
            tree = ET.fromstring(request("/sitemap.xml")[1])
            paths = [urlsplit(node.text).path for node in tree.findall(".//{*}loc")]
            paths += ["/dashboard/twinny", "/dashboard/scout", "/dashboard", "/dashboard/profile", "/dashboard/settings",
                      "/dashboard/tracker", "/dashboard/jobs", "/dashboard/resumes",
                      "/twinny/ananya-rao", "/students", "/onboarding"]
            for path in set(paths):
                code, html = request(path)
                assert code == 200 and b"<main" in html, path
            print("PASS", len(set(paths)), "HTML routes")
            files = [p for p in Path("assets").rglob("*") if p.is_file()]
            for p in files:
                assert request("/" + p.as_posix())[1] == p.read_bytes(), p
            # Digest of all 1,638,720 PCM samples from the original 48 kHz tour master.
            recording = sha256()
            for index in range(5):
                path = f"assets/tour/{index}.wav"
                code, clip_bytes = request("/" + path, headers={"Range": "bytes=44-143"})
                wav = Path(path).read_bytes()
                assert code == 206 and clip_bytes == wav[44:144]
                recording.update(wav[44:])
            assert recording.hexdigest() == "2dfd0dc92602215f07ea8b9cfc8c490691008a9b62bc2e28504f88169846ea64"
            print("PASS", len(files), "assets and five seekable clips matching the tour master")
            code, chunk = request("/assets/twinny-tour.mp3", headers={"Range": "bytes=130-249"})
            assert code == 206 and len(chunk) == 120
            assert post("/api/workspace", {"account": ws["account"], "key": "draft.check",
                        "version": 0, "value": "Saved"})["version"] == 1
            review = post("/api/coach", {"mode": "interview", "message": "I built an app."})
            assert not review["ai"] and review["evaluation"]["follow"]
            assert post("/api/sharing", {"field": "pay", "shared": False})["ok"]
            assert b"LPA" not in request("/twinny/ananya-rao")[1]
            result = post("/api/ats", {"resume": "I build web applications with Rust and SQL for retail teams.",
                          "job_description": "We need a software developer with Rust and SQL experience."})
            assert 0 <= result["score"] <= 100
            print("PASS tour range requests, sync, coaching fallback, sharing and ATS")
        finally:
            if proc.poll() is None:
                proc.send_signal(signal.SIGINT)
                proc.wait(timeout=10)
