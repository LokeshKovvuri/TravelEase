"""Exercise the production UI with mock catalog rows; no real booking requests."""
from playwright.sync_api import sync_playwright, expect
import os
base="http://127.0.0.1:4186"
rows=[dict(id=1,operator_name="Fixture Travels",bus_number="TEA-001",bus_type="Sleeper",origin="Bengaluru",destination="Chennai",departure_time="2027-01-03T21:00:00",arrival_time="2027-01-04T06:00:00",price=1000,available_seats=5,total_seats=30,status="active"),
      dict(id=2,operator_name="Fixture Express",bus_number="TEA-002",bus_type="Seater",origin="Bengaluru",destination="Chennai",departure_time="2027-01-03T07:00:00",arrival_time="2027-01-03T13:00:00",price=750,available_seats=10,total_seats=35,status="active")]
def mock(route):
    url=route.request.url
    if url.endswith("/health"):
        route.fulfill(status=200,json={"status":"healthy"},headers={"Access-Control-Allow-Origin":"*"})
    elif '/api/v1/' in url:
        path=url.split('/api/v1/')[-1].split('?')[0]
        data={'access_token':'local-ui-test-token','token_type':'bearer'} if path=='auth/login' else {'first_name':'Sample','last_name':'Traveler','email':'sample@example.com','role':'Traveler'} if path=='profile/' else rows if path.startswith('buses') else []
        route.fulfill(status=200,json=data,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'})
    elif base in url:route.continue_()
    else:route.abort()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("TEA_CHROMIUM_PATH","/usr/bin/chromium"),headless=True,args=['--no-sandbox'])
    for width,height in [(320,740),(390,844),(768,1024),(1024,800),(1440,900)]:
        c=browser.new_context(viewport={'width':width,'height':height}); c.route('**/*',mock)
        page=c.new_page(); errors=[]; page.on('pageerror',lambda error: errors.append(str(error)))
        page.goto(base+'/'); page.get_by_label('Email address').fill('fake@example.com'); page.locator('input[autocomplete="current-password"]').fill('test-password-123')
        page.get_by_role('button',name='Sign in').click(); page.wait_for_url('**/home')
        page.goto(base+'/buses'); expect(page.get_by_text('Fixture Travels',exact=True)).to_be_visible()
        page.get_by_label('Leaving from').fill('Chennai'); page.get_by_label('Going to').fill('Bengaluru')
        page.get_by_role('button',name='Swap departure and arrival').click()
        expect(page.get_by_label('Leaving from')).to_have_value('Bengaluru')
        page.get_by_label('Departure on/after (optional)').fill('2027-01-03')
        with page.expect_request(lambda req: '/buses/search?' in req.url and 'departure_date=' in req.url):
            page.get_by_role('button',name='Search buses').click()
        expect(page.get_by_role('status').filter(has_text='Bengaluru')).to_be_visible()
        page.get_by_role('combobox',name='Bus type').click(); page.get_by_role('option',name='Sleeper').click()
        expect(page.get_by_text('Fixture Travels',exact=True)).to_be_visible(); expect(page.get_by_text('Fixture Express',exact=True)).to_have_count(0)
        page.get_by_role('button',name='Open AbhiBus').click(); dialog=page.get_by_role('dialog')
        expect(dialog.get_by_text('Your planned route')).to_be_visible()
        expect(dialog.get_by_role('link',name='Continue to AbhiBus')).to_have_attribute('href','https://www.abhibus.com/bus-ticket-booking')
        dialog.get_by_role('button',name='Stay in TEA').click()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
        if width in (390,1440): page.screenshot(path=f'/tmp/tea-connected-{width}.png',full_page=True)
        page.get_by_role('navigation',name='Travel modes').get_by_role('link',name='Trains').click()
        expect(page.get_by_label('Leaving from')).to_have_value('Bengaluru')
        assert not errors,errors
        print('PASS',width,'route form, swap, date, catalog filter, provider dialog, travel mode navigation')
        c.close()
    browser.close()
