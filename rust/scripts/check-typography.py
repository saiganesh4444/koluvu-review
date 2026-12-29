"""Check the public review in an isolated browser with disposable sample data."""
import sys
from playwright.sync_api import sync_playwright

base = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4173/koluvu-review").rstrip("/")
widths = [320, 390, 768, 1024, 1366]


def layout(page, heading, *, hero=False):
    heading.first.wait_for()
    assert page.evaluate("""async () => {
        await document.fonts.ready;
        return [...document.fonts].some(f => f.family === 'Manrope' && f.status === 'loaded');
    }"""), page.url
    assert heading.first.evaluate("e => getComputedStyle(e).fontFamily.startsWith('Manrope')"), page.url
    for width in widths:
        page.set_viewport_size({"width": width, "height": 850})
        page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), (page.url, width)
        if hero and width >= 1024:
            title = heading.first.bounding_box()
            photo = page.locator(".studio-lead img").first.bounding_box()
            assert photo and title["x"] + title["width"] <= photo["x"], (page.url, width)
            assert abs(photo["y"] - title["y"]) < photo["height"] / 2, (page.url, width)


with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--mute-audio"])
    p = browser.new_page(reduced_motion="reduce")
    p.set_default_timeout(75000)
    errors = []
    p.on("pageerror", lambda error: errors.append(str(error)[:180]))
    p.goto(base + "/students/", wait_until="domcontentloaded")
    studio = p.locator("#student-studio")
    layout(p, studio.locator("h1"), hero=True)
    p.evaluate("document.documentElement.dataset.theme = 'dark'")
    layout(p, studio.locator("h1"), hero=True)
    p.evaluate("document.documentElement.dataset.theme = 'light'")
    print("PASS Student Studio typography and responsive hero in light and dark mode")
    studio.locator(".studio-guide").click()
    p.get_by_text("View sample quote", exact=True).first.wait_for()
    layout(p, p.locator("#review h1"), hero=True)
    p.set_viewport_size({"width": 320, "height": 800})
    p.get_by_role("button", name="Back to Student Studio").click()
    studio.locator("h1").wait_for()
    print("PASS guided demo embedded Manrope and return button")

    p.goto(base + "/signup", wait_until="domcontentloaded")
    p.fill("#name", "Studio Review")
    p.fill("#email", "review@example.test")
    p.fill("#password", "fictional-password")
    p.check('[name="terms"]')
    with p.expect_navigation(wait_until="domcontentloaded"):
        p.locator("form.form-card [type=submit]").first.click()
    toggle = p.locator(".workspace-toggle")
    toggle.wait_for()
    nav = p.locator(".dash-nav")
    assert not nav.is_visible()
    toggle.click()
    nav.wait_for()
    p.keyboard.press("Escape")
    assert not nav.is_visible()
    toggle.click()
    nav.locator("a[href$='/dashboard/twinny']").click()
    layout(p, p.locator("main h1"))
    assert nav.is_visible() and not toggle.is_visible()
    nav.locator("a[href$='/dashboard/scout']").click()
    layout(p, p.locator("main h1"))
    print("PASS workspace menu, keyboard handling, Twinny and Scout")

    p.goto(base + "/classic/", wait_until="domcontentloaded")
    layout(p, p.locator("#root h1 [data-hero-line]"))
    assert not errors, errors
    print("PASS Classic typography and page widths", widths)
    browser.close()
