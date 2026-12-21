"""No real accounts or remote calls. Exercises actual sign-in UI and request handling."""
from playwright.sync_api import sync_playwright, expect
import os
base="http://127.0.0.1:4188"
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ["TEA_CHROMIUM_PATH"],headless=True,args=["--no-sandbox"])
    c=browser.new_context(viewport={"width":390,"height":844})
    page=c.new_page()
    calls={"health":0,"login":0}
    mode={"status":401}
    def mock(route):
        req=route.request
        url=req.url
        headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"*"}
        if url.endswith("/health"):
            calls["health"]+=1
            route.fulfill(status=502 if calls["health"]<=2 else 200,json={"status":"healthy"},headers=headers)
        elif url.endswith("/auth/login"):
            calls["login"]+=1
            assert "authorization" not in req.headers,req.headers.keys()
            route.fulfill(status=mode["status"],json={"access_token":"local-test-only","token_type":"bearer"} if mode["status"]==200 else {"detail":"must not display raw diagnostics"},headers=headers)
        elif "/api/v1/" in url:
            route.fulfill(status=200,json=[],headers=headers)
        elif base in url: route.continue_()
        else: route.abort()
    c.route("**/*",mock)
    page.goto(base)
    page.evaluate("localStorage.setItem('access_token','stale-test-token')")
    page.get_by_label("Email address").fill("fixture@example.test")
    page.locator('input[autocomplete="current-password"]').fill("fixture-password")
    page.get_by_role("button",name="Sign in").click()
    expect(page.get_by_role("alert")).to_contain_text("Invalid email or password",timeout=30000)
    assert calls=={"health":3,"login":1},calls
    mode["status"]=503
    page.get_by_role("button",name="Sign in").click()
    expect(page.get_by_role("alert")).to_contain_text("temporarily unavailable")
    expect(page.get_by_label("Email address")).to_have_value("fixture@example.test")
    assert calls["login"]==2
    mode["status"]=200
    page.get_by_role("button",name="Sign in").click()
    page.wait_for_url("**/home")
    assert calls["login"]==3
    print("PASS: two cold 502 health responses retried safely, stale bearer omitted, 401 vs 503 distinguished, credentials retained and deliberate retry signed in")
    browser.close()
