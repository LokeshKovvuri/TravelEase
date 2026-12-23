"""Mock authenticated API and tile requests. No live booking or transport feed is requested."""
from playwright.sync_api import sync_playwright,expect
import os
base='http://127.0.0.1:4185'
def mock(route):
    url=route.request.url
    if url.endswith("/health"):
        route.fulfill(status=200,json={"status":"healthy"},headers={"Access-Control-Allow-Origin":"*"})
    elif '/api/v1/' in url:
        path=url.split('/api/v1/')[-1].split('?')[0]
        data={'access_token':'local-ui-test-token','token_type':'bearer'} if path=='auth/login' else {'first_name':'Sample','last_name':'Traveler','email':'sample@example.com','role':'Traveler'} if path=='profile/' else []
        route.fulfill(status=200,json=data,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'})
    elif base in url:route.continue_()
    else:route.abort()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ['TEA_CHROMIUM_PATH'],headless=True,args=['--no-sandbox'])
    for width,height in [(320,740),(390,844),(768,1024),(1024,800),(1440,900)]:
        c=browser.new_context(viewport={'width':width,'height':height})
        c.route('**/*',mock)
        page=c.new_page();errors=[];page.on('pageerror',lambda error: errors.append(str(error)))
        page.goto(base+'/'); page.get_by_label('Email address').fill('fake@example.com')
        page.locator('input[autocomplete="current-password"]').fill('test-password-123')
        page.get_by_role('button',name='Sign in').click();page.wait_for_url('**/home')
        page.goto(base+'/explore')
        expect(page.get_by_role('heading',name='Build your India itinerary')).to_be_visible()
        for name in ('India Gate','Taj Mahal','Hawa Mahal'):
            page.get_by_role('textbox',name='Search destinations').fill(name)
            page.get_by_role('button',name=name,exact=False).first.click()
            page.get_by_role('button',name='Add to itinerary').click()
        section=page.get_by_role('region',name='Your map itinerary')
        expect(section.get_by_role('status')).to_contain_text('3 stops')
        assert section.locator('li').count()==3
        expect(section.locator('li').first).to_contain_text('India Gate')
        directions=page.get_by_role('region',name='Directions between stops')
        assert directions.get_by_role('link').count()==8
        for label,mode in [('Driving','driving'),('Transit','transit'),('Walking','walking'),('Cycling','bicycling')]:
            link=directions.get_by_role('link',name=f'{label} directions from India Gate to Taj Mahal in Google Maps (new tab)')
            expect(link).to_be_visible()
            href=link.get_attribute('href')
            from urllib.parse import urlparse,parse_qs
            parsed=urlparse(href); params=parse_qs(parsed.query)
            assert parsed.netloc=='www.google.com' and parsed.path=='/maps/dir/'
            assert params['travelmode']==[mode] and params['api']==['1']
            expect(link).to_have_attribute('target','_blank')

        page.get_by_role('button',name='Move Taj Mahal earlier').click()
        expect(section.locator('li').first).to_contain_text('Taj Mahal')
        expect(directions.get_by_role('link',name='Driving directions from Taj Mahal to India Gate in Google Maps (new tab)')).to_be_visible()
        page.get_by_role('button',name='Show route').click()
        assert page.locator('.leaflet-overlay-pane path[stroke-dasharray]').count()>=1
        page.get_by_role('button',name='Remove India Gate').click()
        expect(section.get_by_role('status')).to_contain_text('2 stops')
        assert directions.get_by_role('link').count()==4
        expect(page.get_by_role('region',name='Travel data availability').get_by_text('Live unavailable')).to_have_count(4)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
        page.get_by_role('button',name='Clear itinerary').click()
        expect(section.get_by_role('status')).to_contain_text('0 stops')
        expect(directions).to_have_count(0)
        assert not errors,errors
        print('PASS',width,'map itinerary, leg line, reorder/removal, source labels')
        c.close()
    browser.close()
