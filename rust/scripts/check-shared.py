"""Check the shared service with two independent clients and one isolated employer.
Only the generated accounts and the test-specific screening skill are used.
"""
import secrets
import string
import sys
from playwright.sync_api import sync_playwright

base=(sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8896/koluvu-review").rstrip("/")
salt=secrets.token_hex(8)
unique="Inventory"+''.join(secrets.choice(string.ascii_lowercase) for _ in range(12))
password=secrets.token_hex(20)
address=lambda who:who+"-"+salt+"@example.test"

def call(p,route,data=None,form=False):
    status,body=p.evaluate("""async ([url,data,form])=>{
        const response=await fetch(url,data===null?{}:{
          method:'POST',
          headers:{'Content-Type':form?'application/x-www-form-urlencoded':'application/json'},
          body:form?new URLSearchParams(data):JSON.stringify(data)
        });
        const text=await response.text();
        return [response.status,response.headers.get('content-type')?.includes('json')?JSON.parse(text):text];
    }""",[base+route,data,form])
    assert status<400,(route,status)
    return body

def sign_in(p,who,create=False,device=False):
    route=('/device' if device else '')+('/signup' if create else '/signin')
    p.goto(base+route,wait_until='domcontentloaded')
    if create:
        p.fill('#name','Example '+who)
        p.check('[name=terms]')
    p.fill('#email',address(who))
    p.fill('#password',password)
    with p.expect_navigation(wait_until='domcontentloaded'):
        p.locator('form.form-card [type=submit]').first.click()
    assert p.url.startswith(base+('/device' if device else '')+'/dashboard'),p.url

def remove(p,who):
    if not call(p,'/api/workspace')['account']:
        sign_in(p,who)
    call(p,'/dashboard/settings/delete',{'confirm':'DELETE'},True)
    assert not call(p,'/api/workspace')['account']

with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--mute-audio'])
    def new_page(width):
        p=browser.new_page(viewport={'width':width,'height':844})
        p.set_default_timeout(60000)
        p.on('pageerror',lambda err:print('Page error',str(err)[:140]))
        p.on('response',lambda res:print('HTTP',res.status,res.url[:105]) if res.status>=400 else None)
        p.goto(base+'/',wait_until='domcontentloaded')
        p.locator('.kv-browser').wait_for(timeout=90000)
        p.wait_for_load_state('load')
        assert 'Saved in this browser only' not in p.locator('body').inner_text()
        return p
    desktop=new_page(1366)
    mobile=new_page(390)
    recruiter=new_page(1280)
    accounts=[]
    try:
        sign_in(desktop,'candidate',True,True)
        call(desktop,'/device/api/twinny/learn',dict(action='import',skills=['Rust','SQL',unique],lines=['Developed an inventory tool in Rust.']))
        sign_in(desktop,'candidate',True)
        accounts.append((desktop,'candidate'))
        assert unique not in call(desktop,'/api/workspace')['skills']
        desktop.goto(base+'/dashboard/twinny',wait_until='domcontentloaded')
        desktop.locator('.kv-copy summary').click()
        desktop.locator('.kv-copy input').first.wait_for()
        for box in desktop.locator('.kv-copy input').all():
            box.check()
        with desktop.expect_navigation(wait_until='domcontentloaded',url='**/dashboard/twinny?notice=saved#memory'):
            desktop.locator('.kv-copy button').click()
        assert unique in call(desktop,'/api/workspace')['skills']
        print("PASS separate legacy workspace and selected work import")
        call(desktop,'/api/twinny/learn',dict(action='save',kind='Project',prompt='Checkout',text='I cached cart data. I cut latency by 42%. I dropped a blocking call.'))
        call(desktop,'/api/twinny/learn',dict(action='consent',enabled=True))
        assert not call(mobile,'/api/workspace')['account']
        sign_in(mobile,'candidate')
        assert unique in call(mobile,'/api/workspace')['skills']
        assert '42%' in call(mobile,'/dashboard/twinny')
        assert '42%' in call(mobile,'/api/coach',dict(mode='recruiter',message='Describe your checkout project'))['answer']
        preview=call(mobile,'/api/twinny/inspect',dict(action='parse',text='Backend engineer working with SQL. Built a Rust application.'))
        assert preview['draft']
        print("PASS independent phone and desktop logins, skills, project evidence and résumé parsing")
        sign_in(recruiter,'employer',True)
        accounts.append((recruiter,'employer'))
        assert unique not in call(recruiter,'/api/workspace')['skills']
        details=dict(company='Example '+salt[:4],title='Backend developer',summary='Build ordering tools for a small company.',
                     location='Remote',pay='15 LPA',start='30 days',required=['Rust',unique],strict=[unique],
                     preferred=['SQL'],questions=['Tell me about checkout','What is your expected pay?'])
        role=call(recruiter,'/api/scout',dict(action='draft',details=details))['id']
        call(recruiter,'/api/scout',dict(action='screen',id=role))
        board=call(recruiter,'/dashboard/scout')
        assert '1 waiting' in board and address('candidate') not in board and '42%' not in board
        mobile.goto(base+'/dashboard/twinny#inbox',wait_until='domcontentloaded')
        token=mobile.locator('[data-token]').first.get_attribute('data-token')
        call(mobile,'/api/scout',dict(action='approve',id=role,token=token))
        board=call(recruiter,'/dashboard/scout')
        assert address('candidate') in board and '42%' in board
        desktop.goto(base+'/dashboard/twinny#inbox',wait_until='domcontentloaded')
        token=desktop.locator('[data-token]').first.get_attribute('data-token')
        call(desktop,'/api/scout',dict(action='withdraw',id=role,token=token))
        assert address('candidate') not in call(recruiter,'/dashboard/scout')
        print("PASS isolated employer, screening, mobile approval, desktop withdrawal")
        if '--live' in sys.argv:
            jobs=call(mobile,'/api/live')
            assert jobs and 'fit' in jobs[0]
            print('PASS personalized job matching',len(jobs),'jobs')
        call(mobile,'/signout',{},True)
        assert not call(mobile,'/api/workspace')['account']
        assert call(desktop,'/api/workspace')['account']
        print("PASS device-specific signout")
    finally:
        for client,who in reversed(accounts):
            remove(client,who)
        print("Removed",len(accounts),"temporary accounts")
        browser.close()
