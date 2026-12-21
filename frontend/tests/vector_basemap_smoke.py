"""Verify MapLibre success and outage rendering with a synthetic style. No real tile collection."""
import os
from playwright.sync_api import sync_playwright, expect
base="http://127.0.0.1:4190"
style={"version":8,"sources":{"fixture":{"type":"geojson","data":{"type":"FeatureCollection","features":[{"type":"Feature","properties":{},"geometry":{"type":"LineString","coordinates":[[74,16],[78,20],[82,24]]}}]}}},"layers":[{"id":"fixture-bg","type":"background","paint":{"background-color":"#D3E3CF"}},{"id":"fixture-line","type":"line","source":"fixture","paint":{"line-color":"#486E76","line-width":2}}]}
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ["TEA_CHROMIUM_PATH"],headless=True,args=["--no-sandbox","--enable-webgl","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    c=browser.new_context(viewport={"width":1440,"height":900})
    mode={"mock":False,"style_requests":0}
    def mock(route):
        url=route.request.url
        headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"*"}
        if url.endswith("/health"): route.fulfill(status=200,json={"status":"healthy"},headers=headers)
        elif "/api/v1/" in url:
            path=url.split("/api/v1/")[-1].split("?")[0]
            data={"access_token":"local-test-only","token_type":"bearer"} if path=="auth/login" else {"first_name":"Sample","last_name":"Traveler","email":"sample@example.com","role":"Traveler"} if path=="profile/" else []
            route.fulfill(status=200,json=data,headers=headers)
        elif url=="https://tiles.openfreemap.org/styles/liberty":
            mode["style_requests"]+=1
            if mode["mock"]:route.fulfill(status=200,json=style,headers=headers)
            else:route.fulfill(status=503,json={},headers=headers)
        elif base in url: route.continue_()
        else:route.abort()
    c.route("**/*",mock)
    page=c.new_page();page.goto(base)
    page.get_by_label("Email address").fill("fixture@example.com")
    page.locator('input[autocomplete="current-password"]').fill("test-password")
    page.get_by_role("button",name="Sign in").click();page.wait_for_url("**/home")
    page.get_by_role("link",name="Explore the map").click()
    expect(page.get_by_text("Street map unavailable.",exact=False)).to_be_visible(timeout=25000)
    assert page.locator(".leaflet-tea-overview-land-pane path").count()>0
    assert page.locator(".maplibregl-canvas").count()==0
    mode["mock"]=True
    page.get_by_role("button",name="Retry street map").click()
    expect(page.get_by_text("STREET MAP · OPENFREEMAP",exact=True)).to_be_visible(timeout=25000)
    assert page.locator(".maplibregl-canvas").count()==1
    assert mode["style_requests"]==2,mode
    search=page.get_by_role("textbox",name="Search map places")
    search.fill("Bangalore")
    expect(page.get_by_role("region",name="Search the map").get_by_text("matching places",exact=False)).to_be_visible(timeout=25000)
    expect(page.locator(".tea-map-result-label").get_by_text("Bengaluru",exact=True)).to_be_visible(timeout=12000)
    search.press("Enter")
    expect(page.get_by_role("button",name="Add to itinerary")).to_be_visible()
    expect(page.locator(".tea-map-selected-label")).to_have_text("Bengaluru")
    page.get_by_role("button",name="Add to itinerary").click()
    expect(page.get_by_role("region",name="Your map itinerary").get_by_role("status")).to_contain_text("1 stop")
    print("PASS: synthetic style loaded following explicit retry, local geography retained on outage, marker and itinerary still usable; no external tiles")
    browser.close()
