"""Exercise Student Studio on a fresh browser. No actual applications, purchases or requests."""
import sys,re,base64
from playwright.sync_api import sync_playwright,expect
base=(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/koluvu-review').rstrip('/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    p=browser.new_page(viewport={'width':1366,'height':870},reduced_motion='reduce')
    p.set_default_timeout(7000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m: print('ERROR',m.text[:150]) if m.type=='error' else None)
    if '/koluvu-review' in base:
        p.goto(base.split('/device')[0]+'/',wait_until='domcontentloaded')
        p.locator('.kv-browser').wait_for(timeout=45000)
    p.goto(base+'/students?demo=1',wait_until='domcontentloaded')
    root=p.locator('#student-studio')
    root.locator('h1').wait_for(timeout=45000)
    def click(name): root.get_by_role('button',name=name).first.click()
    def tab(name): root.get_by_role('tab',name=name,exact=True).click()
    def fill(name,value): p.locator('#'+name).fill(value)
    def submit(): root.locator('[role=dialog] button[type=submit]').click()
    def visible(text): root.get_by_text(text,exact=False).first.wait_for()
    def fits():
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),p.url
        extra=root.evaluate("""el=>[...el.shadowRoot.querySelectorAll('*')].filter(n=>n.clientWidth && n.getBoundingClientRect().right>innerWidth+2 && !n.closest('.chip-scroll')).map(n=>n.tagName+' '+n.className).slice(0,3)""")
        assert not extra,(p.url,p.viewport_size,extra)
    click('Drop a portfolio brief')
    for key,value in [('name','Studio Test'),('col','Test College'),('role','Demo data analyst'),('sum','SQL and analytics'),('git','https://example.org/demo')]:
        fill('brf-'+key,value)
    p.locator('#brf-prj').set_input_files({'name':'project.png','mimeType':'image/png','buffer':base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=')})
    root.locator('[role=dialog] img').first.wait_for()
    submit()
    click('Add qualifier quote')
    fill('q-price','2301')
    submit()
    click('Accept quote')
    visible('Payment Protect orders')
    assert root.get_by_label('Exact quote in INR').input_value()=='2301'
    click('Simulate 30% deposit')
    click('Post watermarked demo')
    click('Approve demo')
    visible('Handover Complete')
    print('PASS portfolio submission, image, maker quote, deposit, preview, final handover')
    tab('B.Tech Projects')
    click('IoT & Embedded')
    assert root.get_by_role('button',name='Request quote').count()==1
    click('Request quote')
    fill('tm-name','Maker team')
    fill('tm-col','Studio College')
    submit()
    click('Simulate Constructor')
    click('Accept quote')
    click('Flag a dispute')
    visible('Disputed')
    click('Request final-year build')
    for key,value in [('team','Team Delta'),('col','Studio College'),('title','River sensor'),('req','Water quality prediction')]:
        fill('fy-'+key,value)
    root.locator('form button[type=submit]').click()
    visible('River sensor')
    print('PASS B.Tech track filter, quote, approval, dispute, custom project')
    click('Sell your work')
    click('Portfolio / Contract')
    root.get_by_label('Seller name').fill('Test developer')
    root.get_by_label('College or city').fill('Delhi')
    fill('m-t','Student editorial portfolio')
    root.locator('#m-cat').select_option('Portfolio')
    root.get_by_label('Delivery time in days').fill('4')
    fill('m-p','1999')
    fill('m-d','One page and two revisions')
    submit()
    tab('Portfolios & Contracts')
    root.get_by_label('Search market').fill('editorial')
    root.get_by_label('Sort').select_option('low')
    click('Student editorial portfolio')
    click('Book peer contract')
    visible('Student editorial portfolio')
    p.wait_for_timeout(200)
    p.reload(wait_until='domcontentloaded')
    visible('Student editorial portfolio')
    print('PASS sell, filter, search, sort, book, persist and reopen')
    p.evaluate("""localStorage.setItem('koluvu_review_web_state_v2', JSON.stringify({marketOrders:[{id:'legacy-demo',title:'Old booking',priceInr:1234,status:'Demo'}]}))""")
    p.reload(wait_until='domcontentloaded')
    click('Copy my Classic')
    click('Copy my Classic')
    tab('Buy & Sell')
    assert root.get_by_text('Old booking',exact=True).count()==1
    assert p.evaluate("JSON.parse(localStorage.getItem('koluvu_review_web_state_v2')).marketOrders.length")==1
    assert root.get_by_role('button',name='Student editorial portfolio').count()==1
    print('PASS Classic import without duplicates')
    for width in [320,390,768,1366]:
        p.set_viewport_size({'width':width,'height':840})
        for name in ['Portfolio Studio','B.Tech Projects','Payment Protect','Buy & Sell']:
            tab(name)
            fits()
            assert not root.evaluate("el=>[...el.shadowRoot.querySelectorAll('img')].filter(im=>im.complete&&!im.naturalWidth).length")
        click('Sell your work')
        root.locator('#m-t').wait_for()
        fits()
        p.keyboard.press('Escape')
        root.locator('#m-t').wait_for(state='hidden')
    print('PASS tabs, mobile layouts, drawer, escape key at 320/390/768/1366')
    assert p.locator('#list form').count()==1
    p.goto(base+'/hire',wait_until='domcontentloaded')
    fill('hire-role','Junior developer')
    fill('hire-email','studio@example.test')
    p.get_by_role('button',name='Continue request').click()
    assert p.locator('#h-role').input_value()=='Junior developer'
    assert p.locator('#h-email').input_value()=='studio@example.test'
    for name,suffix in [('Browse live roles','/live'),('Open Scout','/dashboard/scout')]:
        url=p.get_by_role('link',name=name).first.evaluate('n=>n.href')
        assert url==base+suffix,url
    for w in [320,390,768,1366]:
        p.set_viewport_size({'width':w,'height':840})
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),w
    print('PASS employer form handoff, live jobs, Scout and mobile layout')
    assert not errors,errors
    browser.close()
