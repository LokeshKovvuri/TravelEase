"""Responsive search uses the actual local directory; login/catalog mocked, no booking calls."""
from playwright.sync_api import sync_playwright,expect
import os
base="http://127.0.0.1:4189"
def mock(route):
    url=route.request.url
    if url.endswith("/health"): route.fulfill(status=200,json={"status":"healthy"},headers={"Access-Control-Allow-Origin":"*"})
    elif "/api/v1/" in url:
        path=url.split("/api/v1/")[-1].split("?")[0]
        data={"access_token":"local-test-only","token_type":"bearer"} if path=="auth/login" else {"first_name":"Sample","last_name":"Traveler","email":"sample@example.com","role":"Traveler"} if path=="profile/" else []
        route.fulfill(status=200,json=data,headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"*"})
    elif base in url:route.continue_()
    else:route.abort()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ["TEA_CHROMIUM_PATH"],headless=True,args=["--no-sandbox"])
    for width,height in [(320,740),(390,844),(1440,900)]:
        c=browser.new_context(viewport={"width":width,"height":height});c.route("**/*",mock)
        page=c.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(base);page.get_by_label("Email address").fill("fixture@example.com");page.locator('input[autocomplete="current-password"]').fill("test-password")
        page.get_by_role("button",name="Sign in").click();page.wait_for_url("**/home")
        page.get_by_role("link",name="Explore the map").click()
        search=page.get_by_role("textbox",name="Search map places")
        search.fill("Ba");search.fill("");search.fill("Bangalore")
        panel=page.get_by_role("region",name="Search the map")
        expect(panel.get_by_text("matching places",exact=False)).to_be_visible(timeout=25000)
        expect(panel.get_by_role("button",name="Clear search and recenter")).to_be_enabled()
        assert panel.get_by_role("button").count()>2
        expect(page.locator(".tea-map-result-label").get_by_text("Bengaluru",exact=True)).to_be_visible(timeout=12000)
        if width in (390,1440):
            panel.scroll_into_view_if_needed()
            page.evaluate("document.querySelector('[aria-label=\"Search the map\"]').scrollIntoView({block:'center'})")
            page.wait_for_timeout(500)
            page.screenshot(path=f"/tmp/tea-map-search-suggestions-{width}.png")
        search.press("ArrowDown")
        page.keyboard.press("Enter")
        expect(panel.get_by_role("status")).to_contain_text("Selected pin:")
        expect(page.get_by_role("button",name="Add to itinerary")).to_be_visible()
        expect(page.get_by_text("Street map unavailable.",exact=False)).to_be_visible(timeout=25000)
        expect(page.get_by_role("link",name="Open selected pin in OpenStreetMap",exact=False)).to_be_visible()
        expect(page.get_by_role("button",name="Retry street map")).to_be_visible()
        assert page.locator(".leaflet-tea-overview-land-pane path").count()>0
        expect(page.get_by_role("link",name="Report a basemap issue")).to_have_attribute("href","https://www.openstreetmap.org/fixthemap")
        page.wait_for_timeout(1000)
        expect(page.locator(".tea-map-selected-label")).to_have_text("Bengaluru")
        assert page.locator(".tea-map-city-label").count()>0
        assert page.locator(".leaflet-overlay-pane path").count()>0
        if width in (390,1440):
            panel.scroll_into_view_if_needed();page.evaluate("document.querySelector('[aria-label=\"Search the map\"]').scrollIntoView({block:'start'})");page.wait_for_timeout(500)
            page.screenshot(path=f"/tmp/tea-map-search-selected-{width}.png")
        page.get_by_role("button",name="Add to itinerary").click()
        expect(page.get_by_role("region",name="Your map itinerary").get_by_role("status")).to_contain_text("1 stop")
        expect(page.locator(".tea-map-stop-label")).to_have_text("1 · Bengaluru")
        search.fill("noexistxyzzy");expect(panel.get_by_text("No matching places",exact=False)).to_be_visible()
        search.fill("12.97, 77.59");search.press("Enter")
        expect(panel.get_by_role("status")).to_contain_text("12.97, 77.59")
        expect(page.get_by_role("button",name="Find stays")).to_be_disabled()
        panel.get_by_role("button",name="Clear search and recenter").click();expect(search).to_have_value("")
        page.goto(base+"/explore?place=Mumbai")
        expect(page.get_by_role("textbox",name="Search map places")).to_have_value("Mumbai")
        expect(page.locator(".tea-map-result-label").get_by_text("Mumbai",exact=True)).to_be_visible(timeout=15000)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),width
        assert not errors,errors
        print("PASS",width,"search, clear during load, keyboard, selected pin, itinerary, coordinates, no matches")
        c.close()
    browser.close()
