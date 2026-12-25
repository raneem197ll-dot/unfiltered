# Run: npm run build && npx vite preview --port 4173 &  then: python3 tests/e2e.py
import json, re
from playwright.sync_api import sync_playwright
URL='http://localhost:4173/'; SHOTS='/tmp/shots'
import os; os.makedirs(SHOTS,exist_ok=True)
errors=[]
def overflow(p): return p.evaluate('document.documentElement.scrollWidth - innerWidth')
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--enable-unsafe-swiftshader'])
    ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,permissions=['microphone'])
    p=ctx.new_page()
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('console',lambda m: m.type=='error' and errors.append(m.text))
    p.goto(URL); p.get_by_role('button',name='Skip').wait_for(); p.wait_for_timeout(800); p.screenshot(path=f'{SHOTS}/intro.png')
    p.get_by_role('button',name='Skip').click(); p.screenshot(path=f'{SHOTS}/home.png')
    nav=p.locator('nav')
    # read aloud in Free Mode (no access code): recording works, no invented results
    nav.get_by_role('button',name='Read').click(); p.get_by_text('The intern that never sleeps').click()
    p.get_by_role('button',name='Read aloud').click(); p.get_by_role('button',name='Allow and record').click()
    p.wait_for_timeout(1500); p.get_by_role('button',name='Stop').click()
    p.get_by_role('alert').first.wait_for(); assert p.locator('audio').count()==1; assert p.get_by_text('words matched').count()==0
    p.screenshot(path=f'{SHOTS}/read_free.png')
    # with a mocked API
    def api(route):
        u=route.request.url
        body={'text':'My team tried an AI agent for one week'} if 'transcribe' in u else {'ai':True,'assess':False} if 'status' in u else {'reply':'Okay, hear me out. Why?'} if 'chat' in u else {'natural':'You got me there.','note':'Common way to concede.'}
        route.fulfill(json=body)
    ctx.route('**/api/**',api); p.evaluate("localStorage.setItem('unfiltered-code','test')")
    p.get_by_role('button',name='Read aloud').click(); p.wait_for_timeout(1200); p.get_by_role('button',name='Stop').click()
    p.get_by_text('words matched').wait_for(); p.get_by_role('button',name='Pronunciation score').click(); p.get_by_text('there is no score').wait_for()
    p.screenshot(path=f'{SHOTS}/read_report.png',full_page=True)
    nav.get_by_role('button',name='Echo').click()
    for _ in range(3): p.get_by_role('button',name='Next step').click()
    assert p.get_by_text('I might end up changing').count()==0, 'recall step must hide the sentence'
    p.screenshot(path=f'{SHOTS}/echo.png')
    nav.get_by_role('button',name='Talk').click(); p.get_by_label('Message').fill('I might end up quitting')
    p.get_by_role('button',name='Send').click(); p.get_by_text('Okay, hear me out. Why?').wait_for()
    p.get_by_label('Message').fill('hear me out, I disagree'); p.get_by_role('button',name='Send').click(); p.wait_for_timeout(600)
    p.screenshot(path=f'{SHOTS}/talk.png')
    nav.get_by_role('button',name='Memory').click(); p.wait_for_timeout(300); p.screenshot(path=f'{SHOTS}/memory.png',full_page=True)
    assert p.get_by_text('I might end up').count()>0
    p.reload(); p.locator('nav').get_by_role('button',name='Memory').click(); assert p.get_by_text('I might end up').count()>0, 'persisted'
    p.get_by_role('button',name='Settings').click(); p.screenshot(path=f'{SHOTS}/settings.png',full_page=True)
    with p.expect_download(): p.get_by_role('button',name='Export my data').click()
    for w in (320,390,768,1280):
        p.set_viewport_size({'width':w,'height':800})
        for t in ['Home','Read','Echo','Talk','Memory']:
            nav.get_by_role('button',name=t).click(); assert overflow(p)<=0,(w,t)
    # offline shell
    ctx.unroute('**/api/**'); p.evaluate('navigator.serviceWorker.ready.then(()=>1)'); p.reload(); p.wait_for_timeout(800)
    ctx.set_offline(True); p.reload(); p.locator('nav').wait_for(); ctx.set_offline(False)
    b.close()
bad=[e for e in errors if '401' not in e and '404' not in e and 'ERR_INTERNET' not in e]
print('console errors:',bad); print('all:',errors); print('PASS' if not bad else 'FAIL')
