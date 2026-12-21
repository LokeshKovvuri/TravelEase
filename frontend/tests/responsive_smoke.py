from playwright.sync_api import sync_playwright, expect
from pathlib import Path
import os
base='http://127.0.0.1:4176'
output=Path(os.environ.get('TEA_PREVIEW_SCREENSHOTS', '.'));output.mkdir(parents=True,exist_ok=True)
routes=['/explore','/hotels','/flights','/trains','/buses','/cabs','/offers','/ai-planner','/wishlist','/profile','/reviews','/my-bookings']
def mock(route):
    url=route.request.url
    if url.endswith("/health"):
        route.fulfill(status=200,json={"status":"healthy"},headers={"Access-Control-Allow-Origin":"*"})
    elif '/api/v1/' in url:
        path=url.split('/api/v1/')[-1].split('?')[0]
        if path=='auth/login': data={'access_token':'local-ui-test-token','token_type':'bearer'}
        elif path=='auth/register': data={'id':1}
        elif path=='profile/': data={'first_name':'Sample','last_name':'Traveler','email':'sample@example.com','role':'Traveler'}
        else: data=[]
        route.fulfill(status=200, json=data, headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'})
    elif '127.0.0.1:4176' in url: route.continue_()
    else: route.abort()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('TEA_CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox'])
    for width,height in [(320,720),(390,844),(768,1024),(1024,768),(1440,900)]:
        context=browser.new_context(viewport={'width':width,'height':height})
        context.route('**/*',mock)
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda err:errors.append(str(err)))
        for public in ['/','/register']:
            page.goto(base+public); page.wait_for_timeout(300)
            expect(page.get_by_role('heading',level=2)).to_be_visible()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(width,public,'overflow')
            if os.environ.get('TEA_PREVIEW_SCREENSHOTS') and width in [390,1440]: page.screenshot(path=str(output/f'{"login" if public=="/" else "register"}-{width}.png'),full_page=True)
        page.goto(base+'/')
        page.get_by_label('Email address').fill('sample@example.com')
        page.locator('input[autocomplete="current-password"]').fill('test-password-123')
        page.get_by_role('button',name='Show password').click()
        expect(page.locator('input[autocomplete="current-password"]')).to_have_attribute('type','text')
        page.get_by_role('button',name='Hide password').click()
        page.get_by_role('button',name='Sign in').click()
        page.wait_for_url('**/home')
        expect(page.get_by_role('heading',name='Every journey starts somewhere.')).to_be_visible()
        if width<1024:
            page.get_by_role('button',name='More travel options').click()
            expect(page.get_by_role('navigation',name='Travel navigation')).to_be_visible()
            page.get_by_role('navigation',name='Travel navigation').get_by_role('link',name='Trains').click()
            page.wait_for_url('**/trains')
        for r in routes:
            page.goto(base+r)
            page.locator('main#tea-main').wait_for()
            page.wait_for_timeout(150)
            if page.url==base+'/': raise AssertionError((width,r,'unexpected redirect'))
            # detect actual overflowing boxes rather than just body overflow:hidden
            bad=page.evaluate("""() => [...document.querySelectorAll('main *')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&b.right>innerWidth+2&&getComputedStyle(e).position!=='absolute'&&!e.closest('.leaflet-container,.tea-explore-orbit')}).map(e=>[e.tagName,e.className.toString().slice(0,70),Math.round(e.getBoundingClientRect().right)]).slice(0,6)""")
            if bad: print('CHECK ELEMENTS',width,r,bad)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(width,r,'document overflow')
            if os.environ.get('TEA_PREVIEW_SCREENSHOTS') and width in [390,1440] and r in ['/explore','/flights','/trains']:
                page.screenshot(path=str(output/f'{r[1:]}-{width}.png'),full_page=True)
        page.goto(base+'/trains')
        page.get_by_role('button',name='Open IRCTC').click()
        expect(page.get_by_role('dialog')).to_be_visible()
        page.get_by_role('button',name='Stay in TEA').click()
        expect(page.get_by_role('dialog')).not_to_be_visible()
        if errors: raise AssertionError((width,errors))
        print('PASS',width,'public + protected routes, login/password toggle, nav, provider dialog')
        context.close()
    browser.close()
