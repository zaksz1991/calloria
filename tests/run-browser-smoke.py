#!/usr/bin/env python3
"""Run the v8.15.1 mobile navigation and composer fixture checks with Playwright."""
from __future__ import annotations
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "tests" / "fixtures" / "agent-desk-v8151.html"
VIEWPORTS = [
    (320, 740, "phone-320"),
    (360, 800, "phone-360"),
    (390, 844, "phone-390"),
    (430, 932, "phone-430"),
    (844, 390, "phone-landscape"),
    (768, 1024, "tablet"),
    (1024, 768, "compact-desktop"),
    (1280, 800, "desktop"),
]


def main() -> int:
    fixture_html = FIXTURE.read_text(encoding="utf-8")
    base_css = (ROOT / "tests" / "fixtures" / "agent-desk-v8151-base.css").read_text(encoding="utf-8")
    mobile_css = (ROOT / "public" / "calloria-agent-desk-mobile-v8151.css").read_text(encoding="utf-8")
    runtime_js = (ROOT / "public" / "calloria-agent-desk-mobile-v8151.js").read_text(encoding="utf-8")
    fixture_html = fixture_html.replace('<link rel="stylesheet" href="/tests/fixtures/agent-desk-v8151-base.css">', f"<style>{base_css}</style>")
    fixture_html = fixture_html.replace('<link rel="stylesheet" href="/public/calloria-agent-desk-mobile-v8151.css">', f"<style>{mobile_css}</style>")
    fixture_html = fixture_html.replace('<script src="/public/calloria-agent-desk-mobile-v8151.js"></script>', f"<script>{runtime_js}</script>")

    results = []
    failures = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path="/usr/bin/chromium", headless=True, args=["--no-sandbox"])
        for width, height, name in VIEWPORTS:
            print(f"Starting {name} ({width}x{height})", flush=True)
            page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
            page.set_default_timeout(7000)
            page.set_content(fixture_html, wait_until="domcontentloaded")
            page.wait_for_selector(".calloria-agent-nav-toggle", state="attached")
            page_errors = []
            page.on("pageerror", lambda error: page_errors.append(str(error)))

            def check(condition: bool, label: str):
                results.append({"viewport": name, "check": label, "passed": bool(condition)})
                if not condition:
                    failures.append(f"{name}: {label}")

            check(page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), "document has no horizontal overflow")

            if width <= 900:
                page.screenshot(path=str(ROOT / "evidence" / f"{name}-menu-closed.png"), full_page=False)
                toggle = page.locator(".calloria-agent-nav-toggle")
                check(toggle.is_visible(), "mobile menu button is visible")
                check(page.locator(".topnav").evaluate("el => el.hidden"), "navigation begins collapsed")
                toggle.click(timeout=5000)
                check(page.locator(".topnav").is_visible(), "navigation opens")
                check(toggle.get_attribute("aria-expanded") == "true", "expanded state is announced")
                nav_overflow = page.locator(".topnav").evaluate("el => el.scrollWidth <= el.clientWidth + 1")
                check(nav_overflow, "navigation has no horizontal overflow")
                page.screenshot(path=str(ROOT / "evidence" / f"{name}-menu-open.png"), full_page=False)
                first_link_focused = page.locator(".topnav a").first.evaluate("el => el === document.activeElement")
                check(first_link_focused, "opening navigation moves focus into menu")
                page.keyboard.press("Escape")
                check(page.locator(".topnav").evaluate("el => el.hidden"), "Escape closes navigation")
                check(toggle.evaluate("el => el === document.activeElement"), "Escape returns focus to menu button")
                toggle.click(timeout=5000)
                page.locator(".topnav a").first.click(timeout=5000, no_wait_after=True)
                check(page.locator(".topnav").evaluate("el => el.hidden"), "activating a navigation link closes menu")
                check(page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), "page remains free of horizontal overflow after menu use")
                page.evaluate("window.scrollTo(0, 0)")

                page.locator("#new-item-button").click()
                dialog = page.locator("#new-item-dialog")
                check(dialog.evaluate("el => el.open"), "manual interaction dialog opens")
                page.screenshot(path=str(ROOT / "evidence" / f"{name}-composer-top.png"), full_page=False)
                box = dialog.bounding_box()
                geometry_ok = bool(box and box["x"] >= -0.5 and box["y"] >= -0.5 and box["x"] + box["width"] <= width + 1 and box["y"] + box["height"] <= height + 1)
                check(geometry_ok, "dialog stays within viewport and safe-area bounds")
                form = page.locator("#new-item-form")
                metrics = form.evaluate("el => ({scrollHeight:el.scrollHeight,clientHeight:el.clientHeight,display:getComputedStyle(el).display})")
                check(metrics["display"] == "flex", "composer uses a single-column scroll layout")
                check(metrics["scrollHeight"] > metrics["clientHeight"], "long composer content scrolls inside the dialog")
                column_count = page.locator(".modal-form .two-col").first.evaluate("el => getComputedStyle(el).gridTemplateColumns.split(' ').length")
                check(column_count == 1, "paired fields stack on mobile")
                input_metrics = page.locator(".modal-form input").first.evaluate("el => ({height:el.getBoundingClientRect().height,fontSize:getComputedStyle(el).fontSize})")
                check(input_metrics["height"] >= 47 and input_metrics["fontSize"] == "16px", "input controls meet mobile touch and zoom sizing")
                button = page.locator("#new-submit")
                footer = page.locator(".calloria-mobile-composer-footer")
                check(footer.count() == 1, "mobile composer has a separate fixed action area")
                check(button.evaluate("el => el.form === document.querySelector('#new-item-form')"), "reparented submit button remains bound to the original form")
                check(button.is_visible(), "create action is visible before form scrolling")
                form_box = form.bounding_box()
                footer_box = footer.bounding_box()
                check(bool(form_box and footer_box and form_box["y"] + form_box["height"] <= footer_box["y"] + 1), "form content ends above the action area without overlap")
                initial_button_box = button.bounding_box()
                form.evaluate("el => { el.scrollTop = el.scrollHeight; }")
                page.wait_for_timeout(80)
                submit_box = button.bounding_box()
                dialog_box = dialog.bounding_box()
                button_stays_put = bool(initial_button_box and submit_box and abs(initial_button_box["y"] - submit_box["y"]) < 1)
                check(button_stays_put, "create action stays stationary while form content scrolls")
                submit_reachable = bool(submit_box and dialog_box and submit_box["y"] >= dialog_box["y"] and submit_box["y"] + submit_box["height"] <= dialog_box["y"] + dialog_box["height"] + 1)
                check(submit_reachable, "create action remains reachable at the bottom of a long form")
                check(form.evaluate("el => el.scrollWidth <= el.clientWidth + 1"), "composer has no horizontal overflow")
                page.screenshot(path=str(ROOT / "evidence" / f"{name}-composer-scrolled.png"), full_page=False)
                page.locator('#new-item-form input[placeholder^="Short"]').fill('Customer cannot access a service')
                page.locator('#new-item-form textarea').fill('Customer needs verified guidance on the next service step.')
                button.click()
                check(page.locator('body').get_attribute('data-form-submit-count') == '1', "reparented create action still submits the original form")
                dialog.evaluate("el => el.close()")
            else:
                check(page.locator(".calloria-agent-nav-toggle").evaluate("el => el.hidden"), "desktop menu toggle is hidden")
                check(not page.locator(".topnav").evaluate("el => el.hidden"), "desktop navigation remains visible")
                nav_display = page.locator(".topnav").evaluate("el => getComputedStyle(el).display")
                check(nav_display == "flex", "desktop navigation retains horizontal desktop layout")
                page.screenshot(path=str(ROOT / "evidence" / f"{name}-desktop.png"), full_page=False)

            check(not page_errors, "runtime produces no browser errors")
            if page_errors:
                failures.extend(f"{name}: browser error: {error}" for error in page_errors)
            page.close()
        browser.close()

    passed = sum(1 for item in results if item["passed"])
    payload = {
        "version": "8.15.1",
        "suite": "agent desk mobile navigation and composer",
        "viewport_count": len(VIEWPORTS),
        "checks": len(results),
        "passed": passed,
        "failed": len(results) - passed,
        "failures": failures,
        "results": results,
    }
    (ROOT / "TEST-BROWSER-SMOKE-v8.15.1.json").write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"checks": len(results), "passed": passed, "failed": len(results) - passed, "failures": failures}, indent=2))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
