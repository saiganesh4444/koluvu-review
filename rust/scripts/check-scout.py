"""Black-box integration checks using only isolated, fictional workspaces."""
from pathlib import Path
from http.cookiejar import CookieJar
from urllib.request import build_opener, Request, HTTPCookieProcessor
from urllib.error import HTTPError
from urllib.parse import urlencode
from tempfile import TemporaryDirectory
from contextlib import contextmanager
import json, os, re, socket, subprocess, time

binary = Path(os.environ.get("KOLUVU_BIN", "./koluvu")).resolve()
assert binary.is_file()
with socket.socket() as sock:
    sock.bind(("127.0.0.1",0))
    port = sock.getsockname()[1]
base = f"http://127.0.0.1:{port}"


class Account:
    def __init__(self, name, create=False):
        self.client = build_opener(HTTPCookieProcessor(CookieJar()))
        self.email = name.lower() + "@example.test"
        form = dict(name=name, email=self.email, terms="on", password="fictional-password")
        self.send("/signup" if create else "/signin", form, form=True)
        assert self.send("/api/workspace")["account"]
    def send(self, path, payload=None, form=False):
        data = None
        headers = {}
        if payload is not None:
            if form:
                data = urlencode(payload).encode()
            else:
                headers["Content-Type"] = "application/json"
                data = json.dumps(payload).encode()
        with self.client.open(Request(base+path,data=data,headers=headers),timeout=20) as response:
            body = response.read().decode()
            return json.loads(body) if "application/json" in response.headers["Content-Type"] else body
    def learn(self, **kw):
        return self.send("/api/twinny/learn",kw)
    def role(self, action, **kw):
        return self.send("/api/scout",dict(action=action,**kw))["id"]
    def token(self):
        html = self.send("/dashboard/twinny")
        found = re.search(r'data-token="([a-z0-9]+)"',html)
        return found[1] if found else None


def denied(fn):
    try:
        fn()
    except HTTPError as error:
        assert 400 <= error.code < 500
        return
    raise AssertionError("This operation should have been rejected")


@contextmanager
def server(db):
    env = {k:v for k,v in os.environ.items() if not k.startswith("KOLUVU_")}
    env.update(PORT=str(port),KOLUVU_DATABASE=str(db))
    p = subprocess.Popen([binary], env=env)
    try:
        for _ in range(90):
            if p.poll() is not None:
                raise RuntimeError("Server stopped")
            try:
                with build_opener().open(base+"/healthz",timeout=1) as r:
                    if r.status==200:
                        break
            except OSError:
                time.sleep(.15)
        yield
    finally:
        p.terminate()
        p.wait(timeout=10)


with TemporaryDirectory() as tmp:
    db = Path(tmp)/"test.sqlite3"
    with server(db):
        company = Account("Employer",True)
        users = [Account("Person"+str(i),True) for i in range(8)]
        for i,u in enumerate(users):
            u.learn(action="import",skills=["Rust"]+(["SQL"] if i>1 else [])+(["Redis"] if i>4 else []),
                    lines=["I delivered a Rust service for a store."])
            if i!=7:
                u.learn(action="consent",enabled=True)
        top = users[5]
        top.learn(action="save",kind="Project",prompt="Checkout",
                  text="I cached cart data. I cut latency by 42%. I dropped a blocking call.")
        denied(lambda: top.learn(action="save",prompt="Project",text="My personal email is private@example.test"))
        preview=lambda q,old="":top.send("/api/coach",dict(mode="recruiter",message=q,previous=old))
        assert "42%" in preview("How did you improve checkout performance?")["answer"]
        assert "42%" in preview("What was the result?","Describe your checkout project")["answer"]
        assert preview("Have you used Kotlin?")["missing"]
        assert preview("What salary do you expect?")["source"]=="Sharing settings"
        assert "42%" not in preview("What salary do you expect?")["answer"]
        print("PASS project, follow-up, unsupported skill and hidden fields")
        details=dict(company="Test Co",title="Backend developer",summary="Build ordering tools for a small company.",
                     location="Remote",pay="15 LPA",start="30 days",required=["Rust","SQL"],preferred=["Redis"],
                     questions=["Tell me about checkout","What is your expected pay?"])
        id=company.role("draft",details=details)
        assert not top.token()
        denied(lambda: users[0].role("screen",id=id))
        company.role("screen",id=id)
        assert [i for i,u in enumerate(users) if u.token()]==[2,3,4,5,6]
        assert "5 waiting" in company.send("/dashboard/scout")
        before=company.send("/dashboard/scout")
        assert all(u.email not in before for u in users) and "42%" not in before
        denied(lambda: users[6].role("approve",id=id,token=top.token()))
        denied(lambda: company.role("edit",id=id,details=details))
        users[2].role("decline",id=id,token=users[2].token())
        company.role("screen",id=id)
        assert users[0].token() and not users[2].token()
        print("PASS top five of seven opted-in profiles, owner checks, decline and refill")
        old=top.token()
        top.learn(action="save",kind="Project",prompt="Checkout",text="I cached cart data. I cut latency by 43%.")
        denied(lambda: top.role("approve",id=id,token=old))
        for u in (users[3],top):
            u.role("approve",id=id,token=u.token())
        html=company.send("/dashboard/scout")
        assert html.index(top.email)<html.index(users[3].email) and "43%" in html and "42%" not in html
        assert top.email not in users[0].send("/dashboard/scout")
        print("PASS stale review blocked, per-role approval and evidence ranking")
    with server(db):
        company=Account("Employer")
        top=Account("Person5")
        assert "43%" in company.send("/dashboard/scout")
        top.send("/api/sharing",dict(field="experience",shared=False))
        assert top.email not in company.send("/dashboard/scout")
        assert "43%" not in top.send("/api/coach",dict(mode="recruiter",message="Describe your checkout project"))["answer"]
        top.learn(action="consent",enabled=False)
        assert top.token() is None
        third=Account("Person3")
        third.role("withdraw",id=id,token=third.token())
        assert third.email not in company.send("/dashboard/scout")
        company.role("close",id=id)
        assert not Account("Person6").token()
        print("PASS persistence, privacy changes, opt-out, withdrawal and role closure")


        specialist=Account("Analyst",True)
        inspect=lambda **kw:specialist.send("/api/twinny/inspect",kw)
        role="Analytics Engineer"
        source="Analytics Engineer | Bengaluru\nEXPERIENCE\nAnalytics Engineer | Orchard Labs | 2020-2022\nI built a Snowflake pipeline and reduced compute time by 38%."
        profile=inspect(action="parse",text=source)["draft"]
        assert profile["experience"][0]["company"]=="Orchard Labs"
        specialist.learn(action="import",profile=profile,skills=profile["skills"],lines=[])
        html=inspect(action="html",text="<h2>Portfolio</h2><script>hiddenText</script><p>I automated data imports with Python.</p>")["text"]
        assert "hiddenText" not in html
        specialist.learn(action="import",kind="Portfolio",skills=["Python"],lines=[html])
        p=dict(status="selective",roles=role,opening="I love reliable data.",tone="formal",
               phrasing="About me.\nMy project.\nMy work.",blocked="Never share salary\nSecret project",
               share_status=True,hide_company=True,anonymous=True,discovery=True)
        specialist.learn(action="settings",prefs=p)
        specialist.learn(action="consent",enabled=True)
        ask=lambda q:specialist.send("/api/coach",dict(mode="recruiter",message=q))
        assert "I love reliable data" in ask("Introduce yourself")["answer"]
        assert "Orchard Labs" not in ask("What is your work history?")["answer"]
        assert ask("Tell me about Secret project")["source"]=="Sharing settings"
        assert ask("What is your expected compensation?")["source"]=="Sharing settings"
        summary="Requirements: Snowflake, Python. Build a reliable reporting platform.\nPreferred: PostgreSQL"
        data=inspect(action="brief",text=summary,title=role)
        assert "Snowflake" in data["required"] and "PostgreSQL" in data["preferred"]
        goal=inspect(action="brief",text="Make it easier for patients to book an appointment.",title=role)
        assert not goal["required"] and role in goal["questions"][0]
        custom=inspect(action="brief",context="essential-skills",text="Cassandra, Service design",title=role)
        assert custom["required"]==["Cassandra","Service design"] and "Cassandra" in custom["questions"][0]
        docs=inspect(action="documents",title=role,company="Tide Digital",text=summary)
        assert "Snowflake" in docs["resume"] and "Tide Digital" in docs["cover"]
        print("PASS identity, dates, portfolio, personal voice, privacy, job brief and application drafts")
        brief=dict(details,company="Tide Digital",title=role,required=["Snowflake","Python"],
                   strict=["Snowflake"],summary=summary,questions=data["questions"])
        def open_role(**overrides):
            return company.role("draft",details={**brief,**overrides})
        wrong=open_role(title="Network Engineer")
        company.role("screen",id=wrong)
        assert not specialist.token()
        strict=open_role(required=["Snowflake","Kotlin"],strict=["Kotlin"])
        company.role("screen",id=strict)
        assert not specialist.token()
        right=open_role()
        before=company.send("/dashboard/scout")
        assert "Anonymous profile 1" in before and "Orchard Labs" not in before and specialist.email not in before
        company.role("screen",id=right)
        assert specialist.token()
        after=company.send("/dashboard/scout")
        assert "Anonymous candidate 1" in after and specialist.email not in after and "38%" not in after
        specialist.learn(action="settings",prefs={**p,"excluded":"Tide Digital"})
        assert not specialist.token()
        specialist.learn(action="settings",prefs={**p,"status":"later","ready":"2032-03-01"})
        assert "2032-03-01" in ask("When could you start?")["answer"]
        specialist.learn(action="settings",prefs={**p,"status":"paused"})
        denied(lambda:specialist.learn(action="consent",enabled=True))
        print("PASS selective roles, non-negotiables, anonymous discovery, exclusions, later and paused availability")
