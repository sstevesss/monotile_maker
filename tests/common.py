"""Shared helpers. The checks load index.html in a headless browser (Playwright)."""
import contextlib, pathlib, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
TESTS = ROOT / "tests"


@contextlib.contextmanager
def page_with_hooks(expose, width=1100, height=850):
    """Open a temporary copy of index.html with `window.__t = {expose}` added to its script."""
    from playwright.sync_api import sync_playwright

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    marker = "</script>\n</body>"
    assert html.count(marker) == 1, "index.html no longer ends the way the test hook expects"
    html = html.replace(marker, "window.__t={" + expose + "};\n" + marker)
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as p:
        copy = pathlib.Path(folder) / "index.html"
        copy.write_text(html, encoding="utf-8")
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": width, "height": height}, accept_downloads=True)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: m.type == "error" and errors.append(m.text))
        page.goto(copy.as_uri())
        page.wait_for_timeout(300)
        yield page, errors
        browser.close()
