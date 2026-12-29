"""Offline integration fixtures. No real passwords, accounts or external writes."""
import json
import os
import re
import socket
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from urllib.parse import parse_qs, urlencode, urlparse
from http.client import HTTPConnection

import providers as bridge

def check(ok):
    if not ok:
        raise AssertionError("Unexpected provider response")

events = []
def fake_http(url, data=None, token=None, as_json=False):
    if "oauth2.googleapis.com" in url:
        return {"access_token": "temporary"}
    if "userinfo" in url:
        check(token == "Bearer temporary")
        return {"email":"member@example.test","sub":"account","email_verified":True}
    if url.endswith("?questions=true"):
        return dict(title="Engineer",absolute_url="https://example.test/job",questions=[
            {"fields":[{"name":"question_1","type":"input_text"}],"required":True,"label":"Describe a project"}])
    if "boards-api" in url:
        check(as_json and token.startswith("Basic ") and data["question_1"]=="Example")
        events.append("submission")
        return {"success":True}
    raise AssertionError(url)
class Mailbox:
    def __init__(self,*args,**kwargs):pass
    def __enter__(self):return self
    def __exit__(self,*args):pass
    def send_message(self,msg,to_addrs):
        check(to_addrs==["member@example.test"])
        events.append("local mail fixture")
        return {}

def stripe(path,form=None):
    if path=="checkout/sessions":
        check(form["client_reference_id"]=="42")
        return dict(id="test",url="https://checkout.stripe.com/test")
    if path=="checkout/sessions/test":
        return dict(client_reference_id="42",mode="subscription",customer="customer",status="complete",subscription="plan")
    if path=="subscriptions/plan":
        return dict(customer="customer",status="active",items=dict(data=[dict(price=dict(id="price"))]))
    if path=="billing_portal/sessions":return dict(url="https://billing.stripe.com/test")
    raise AssertionError(path)

bridge.http=fake_http
bridge.stripe=stripe
bridge.smtplib.SMTP_SSL=Mailbox
bridge.ENV={f"KOLUVU_{key}":"test" for key in ["GOOGLE_SECRET","GOOGLE_ID","SMTP_HOST","SMTP_FROM","STRIPE_KEY"]}
bridge.ENV.update(KOLUVU_STRIPE_PRICE="price",KOLUVU_GREENHOUSE_KEYS='{"example":"fake-key"}')
def run(op,**d):
    return bridge.run(dict(op=op,origin="https://example.test",**d))

assert run("google",code="fixture")["sub"]=="account"
assert run("mail",to="member@example.test",subject="Demo",message="Example")["ok"]
assert run("checkout",id=42,email="member@example.test")["id"]=="test"
assert run("subscription",id=42,checkout="test")["active"]
try:
    run("subscription",id=43,checkout="test")
    raise AssertionError("Wrong account accepted")
except ValueError:pass
assert "billing.stripe.com" in run("portal",customer="customer")["url"]
role=dict(board="example",job="22",title="Engineer",url="https://example.test/job")
questions=run("form",**role)["questions"]
details=dict(**role,first_name="Member",last_name="Example",email="member@example.test",
             resume_text="Example",cover_letter_text="Example",questions=questions)
try:
    run("apply",**details,answers={})
    raise AssertionError("Missing answer accepted")
except ValueError:pass
assert run("apply",**details,answers={"question_1":"Example"})["accepted"]
assert events==["local mail fixture","submission"]
print("PASS provider adapters with offline Google, SMTP, Stripe, Greenhouse fixtures")

# Test redirects, account state and one-use codes against a local stub in a temporary copy.
binary=Path(os.getenv("KOLUVU_BIN","./koluvu")).resolve()
assert binary.is_file()
with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp)
    for folder in ("assets","templates","data"):
        (root/folder).symlink_to(Path(folder).resolve(),target_is_directory=True)
    (root/"scripts").mkdir()
    (root/"scripts/providers.py").write_text("""
import json,sys,pathlib
r=json.load(sys.stdin)
if r["op"]=="form":
    print(json.dumps({"supported":True,"questions":[{"label":"Have you reviewed this?","name":"question_1","required":True,"choices":[{"label":"Yes","value":1}]}]}))
    sys.exit()
if r["op"]=="apply":
    assert r["answers"]["question_1"]=="1"
    with open("mock-receipts","a") as f: print(r["job"],file=f)
    print(json.dumps({"accepted":r["cover_letter_text"]=="use mock receipt"}))
    sys.exit()
if r["op"]=="mail":
    pathlib.Path("testmail").write_text(r["message"])
print(json.dumps(dict(mail={"ok":True},google={"email":"google@example.test","sub":"abc","name":"Member"},
 checkout={"id":"test","url":"https://checkout.stripe.com/test"},
 subscription={"customer":"c","active":True,"status":"active"},
 portal={"url":"https://billing.stripe.com/test"})[r["op"]]))
""")
    with socket.socket() as s:
        s.bind(("127.0.0.1",0))
        port=s.getsockname()[1]
    env={"PATH":os.environ["PATH"],"PORT":str(port),"KOLUVU_PUBLIC_ORIGIN":"https://example.test",
         "KOLUVU_DATABASE":str(root/"test.sqlite3"),**bridge.ENV}
    env["KOLUVU_GREENHOUSE_KEYS"]='{"fixture":"fake"}'
    if "--live" in sys.argv:
        # Static HTML fixtures, no external HTTP requests from the portfolio reader.
        reader=root/"curl"
        reader.write_text("""#!/usr/bin/env python3
import sys
url=sys.argv[-1]
pages={'https://example.com/':'<h1>My work</h1><p>I build inventory software.</p><a href="/projects/picking">Project</a><a href="/about">About</a><a href="https://other.example/work">Ignore</a>',
'https://example.com/projects/picking':'<script>ignore this</script><p>I used Rust to speed up picking by 21%.</p>',
'https://example.com/about':'<h2>Background</h2><p>I designed warehouse workflows.</p>'}
print(pages[url])
print('200')
print('text/html')
""")
        reader.chmod(0o755)
        env["PATH"]=str(root)+":"+env["PATH"]
    proc=subprocess.Popen([binary],cwd=root,env=env)
    cookie=""
    def call(path,form=None):
        conn=HTTPConnection("127.0.0.1",port,timeout=12)
        conn.request("GET" if form is None else "POST",path,None if form is None else urlencode(form),
          {"Content-Type":"application/x-www-form-urlencoded","Cookie":cookie})
        result=conn.getresponse()
        body=result.read().decode()
        assert result.status<400,(path,result.status,body[:120])
        return result.getheader("Location",""),result.getheader("Set-Cookie","").split(";")[0],body
    def code():
        for _ in range(70):
            if (root/"testmail").exists():
                m=re.search(r"\b[a-z0-9]{40}\b",(root/"testmail").read_text())
                if m:
                    (root/"testmail").unlink()
                    return m[0]
            time.sleep(.05)
        raise AssertionError("No verification code")
    try:
        for _ in range(100):
            try:
                call("/healthz")
                break
            except OSError:time.sleep(.06)
        dest,cookie,_=call("/connect/google")
        nonce=parse_qs(urlparse(dest).query)["state"][0]
        assert "provider_error" in call("/connect/google/callback?code=fixture&state=bad")[0]
        _,cookie,_=call("/connect/google/callback?code=fixture&state="+nonce)
        assert cookie.startswith("kv_session=")
        assert "google@example.test" in call("/dashboard/settings")[2]
        cookie=""
        email="candidate@example.test"
        account=dict(name="Test Candidate",email=email,password="fixture-member",terms="on",plan="pro")
        _,cookie,_=call("/signup",account)
        assert cookie.startswith("kv_session=")
        assert "Current plan · free" in call("/dashboard/settings")[2]
        assert "mail_sent" in call("/verify-email",{})[0]
        token=code()
        assert "mail_ok" in call("/verify-email",dict(code=token))[0]
        assert "mail_error" in call("/verify-email",dict(code=token))[0]
        route="/dashboard/settings/plan"
        assert call(route,dict(action="upgrade"))[0]=="https://checkout.stripe.com/test"
        assert "notice=plan" in call(route,dict(action="sync"))[0]
        assert "Current plan · pro" in call("/dashboard/settings")[2]
        assert call(route,dict(action="portal"))[0]=="https://billing.stripe.com/test"
        call("/recover",dict(email=email))
        token=code()
        data=dict(email=email,token=token,password="new-example-password")
        assert "notice=reset" in call("/recover",data)[0]
        assert "/signin" in call("/dashboard")[0]
        assert "Check your code" in call("/recover",data)[2]
        _,cookie,_=call("/signin",dict(email=email,password=data["password"]))
        assert cookie.startswith("kv_session=")
        if "--live" in sys.argv:
            # Only read public feeds. The isolated child process uses a local receipt file for all provider operations.
            def api(path,data=None,want=200):
                conn=HTTPConnection("127.0.0.1",port,timeout=85)
                conn.request("GET" if data is None else "POST","/api/"+path,None if data is None else json.dumps(data),{"Content-Type":"application/json","Cookie":cookie})
                r=conn.getresponse()
                body=r.read()
                assert r.status==want,(r.status,body[:90])
                return json.loads(body)
            pages=api("twinny/inspect",{"action":"url","context":"site","url":"https://example.com/"})
            assert len(pages["pages"])==3 and "21%" in pages["text"] and "warehouse workflows" in pages["text"]
            assert "ignore this" not in pages["text"]
            assert "speed up picking" not in call("/dashboard/twinny")[2]
            print("PASS multi-page portfolio fixture, selected same-site links and approval boundary")
            rows=api("live")
            candidates=[r for r in rows if not r["board"].startswith("lever-")]
            assert len(candidates)>2
            for idx,row in enumerate([candidates[0],next(j for j in candidates if j["company"]!=candidates[0]["company"])]):
                key=api("applications",dict(action="prepare",board=row["board"],job=str(row["id"])))["key"]
                page=call("/dashboard/applications")[2]
                assert "Have you reviewed this?" in page and "Send saved application" in page
                api("applications",dict(action="send",key=key,rev=1,confirm=True),400)
                fields=dict(first_name="Member",last_name="Example",resume_text="fictional",cover_letter_text="use mock receipt" if not idx else "simulate timeout")
                api("applications",dict(action="save",key=key,rev=1,answers={},**fields))
                api("applications",dict(action="send",key=key,rev=2,confirm=True),400)
                api("applications",dict(action="save",key=key,rev=2,answers={"question_1":"1"},**fields))
                api("applications",dict(action="send",key=key,rev=3,confirm=False),400)
                api("applications",dict(action="send",key=key,rev=3,confirm=True),400 if idx else 200)
                api("applications",dict(action="send",key=key,rev=3,confirm=True),400)
                assert len((root/"mock-receipts").read_text().splitlines())==idx+1
            print("PASS public job read with two isolated mock submissions, missing consent, required answers, receipt and ambiguity locks")
        print("PASS local sign-in, state validation, subscription sync, email confirmation, password recovery, replay and session expiry")
    finally:
        proc.terminate()
        proc.wait(timeout=10)
