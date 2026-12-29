"""Exercise the local review workspace in an isolated Chromium browser profile."""
import re
import sys
from playwright.sync_api import sync_playwright

base = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4173/koluvu-review").rstrip("/")
with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--mute-audio"])
    ctx = browser.new_context(viewport={"width":1280,"height":820})
    p = ctx.new_page()
    p.set_default_timeout(45000)
    p.on("pageerror",lambda e:print("SCRIPT ERROR",str(e)[:250]))
    p.on("console",lambda m:print(m.type,m.text[:200]) if m.type=="error" else None)
    p.on("response",lambda r:print("HTTP",r.status,r.url[:125]) if r.status>=400 else None)
    ctx.on("serviceworker",lambda w:w.on("console",lambda msg:print("WORKER",msg.text[:180])))
    p.goto(base + "/",wait_until="domcontentloaded")
    p.locator(".kv-browser").wait_for(timeout=90000)
    assert p.evaluate("!!navigator.serviceWorker.controller")
    assert p.locator(".main-nav a").first.get_attribute("href").startswith("/koluvu-review/")
    print("PASS Rust homepage and service worker")
    p.locator('[data-tour]').first.click()
    p.locator('#tour[open]').wait_for()
    p.locator('#tour [data-close]').click()
    def visit(path):
        res=p.goto(base+path,wait_until="domcontentloaded")
        assert res and res.status==200 and p.url.startswith(base+"/"),(p.url, res.status if res else "-")
        assert p.locator(".kv-browser").count()>0, p.url
        return p.content()
    def call(path,data=None,form=False):
        s,t=p.evaluate("""async ([url,data,form])=>{
          const res=await fetch(url,data===null ? {} : {method:"POST",
             headers:{"Content-Type":form?"application/x-www-form-urlencoded":"application/json"},
             body:form?new URLSearchParams(data):JSON.stringify(data)});
          return [res.status,(res.headers.get('content-type')||'').includes('json')?await res.json():await res.text()];
        }""",[base+path,data,form])
        assert s<400,(path,s,str(t)[:180])
        return t
    def login(name,create=False):
        visit("/signup" if create else "/signin")
        if create:
            p.fill("#name",name)
            p.check('[name="terms"]')
        p.fill("#email",name.lower()+"@example.test")
        p.fill("#password","fictional-password")
        with p.expect_navigation(wait_until="domcontentloaded"):
            p.locator("form.form-card [type=submit]").first.click()
        assert call("/api/workspace")["account"],(p.url,p.locator('body').inner_text()[:300])
    def logout():
        call("/signout",{},True)
        assert not call("/api/workspace")["account"]
    login("Candidate",True)
    for path in ["/dashboard","/dashboard/twinny","/dashboard/scout","/dashboard/profile","/dashboard/tracker","/dashboard/resumes","/dashboard/applications","/twinny","/jobs","/ats-resume-checker"]:
        visit(path)
    print("PASS signup, dashboard, Twinny, Scout, profile, tracker, résumés, applications, coach and practice roles")
    call("/api/twinny/learn",dict(action="import",skills=["Rust","SQL","Redis"],lines=["I delivered a Rust service for a store."]))
    call("/api/twinny/learn",dict(action="save",kind="Project",prompt="Checkout",text="I cached cart data. I cut latency by 42%. I dropped a blocking call."))
    call("/api/twinny/learn",dict(action="consent",enabled=True))
    assert "42%" in call("/api/coach",dict(mode="recruiter",message="Describe your checkout project"))["answer"]
    assert call("/api/coach",dict(mode="recruiter",message="What salary do you expect?"))["source"]=="Sharing settings"
    assert "42%" in visit("/dashboard/twinny")
    print("PASS learning, evidence-based answer and privacy rule")
    logout()
    login("Employer",True)
    details=dict(company="Test Co",title="Backend developer",summary="Build ordering tools for a small company.",
                 location="Remote",pay="15 LPA",start="30 days",required=["Rust","SQL"],preferred=["Redis"],
                 questions=["Tell me about checkout","What is your expected pay?"])
    role=call("/api/scout",dict(action="draft",details=details))["id"]
    call("/api/scout",dict(action="screen",id=role))
    html=visit("/dashboard/scout")
    assert "1 waiting" in html and "candidate@example.test" not in html and "42%" not in html
    logout()
    login("Candidate")
    token=re.search('data-token="([a-z0-9]+)"',visit("/dashboard/twinny"))[1]
    call("/api/scout",dict(action="approve",id=role,token=token))
    logout()
    login("Employer")
    html=visit("/dashboard/scout")
    assert "candidate@example.test" in html and "42%" in html
    logout()
    login("Candidate")
    token=re.search('data-token="([a-z0-9]+)"',visit("/dashboard/twinny"))[1]
    call("/api/scout",dict(action="withdraw",id=role,token=token))
    logout()
    login("Employer")
    assert "candidate@example.test" not in visit("/dashboard/scout")
    print("PASS screening, anonymous review, introduction approval and withdrawal")
    p.set_viewport_size({"width":390,"height":844})
    for path in ["/","/dashboard/twinny","/dashboard/scout"]:
        visit(path)
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),path
    print("PASS mobile widths")
    if "--live" in sys.argv:
        jobs=call("/api/live")
        assert len(jobs)>0
        job=jobs[0]
        assert call("/api/live/"+job["board"]+"/"+str(job["id"]))["content"]
        print("PASS public boards",len(jobs),"jobs")
    browser.close()
