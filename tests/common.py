"""Shared helpers. The checks load index.html in a headless browser (Playwright)."""
import contextlib, pathlib, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
TESTS = ROOT / "tests"

# The checks start past the first screen (44: a first visit opens on a creature, not on plain squares): every page the
# browser opens is marked as having seen the welcome note, unless it already holds work. A check about the first visit
# runs FIRST_VISIT on it (or sets sessionStorage 'firstVisit' and reloads).
# (many checks wipe the storage, some as the page loads: clearing it leaves the mark in place)
PAST_FIRST = ("try{const past=()=>{if(!sessionStorage.getItem('firstVisit')&&!localStorage.getItem('monotile')&&"
              "!localStorage.getItem('monotile-hello'))localStorage.setItem('monotile-hello','1')};past();"
              "const clear=Storage.prototype.clear;Storage.prototype.clear=function(){clear.call(this);if(this===localStorage)past();}}catch(e){}")
# for a page that is to be a first visit: once, before its first load, the mark is taken off again
# A new tile starts with Smooth edges at 8. The recorded results (tests/golden_*.json) and the checks written before that are
# about tiles at 0, so every page starts them there. A check about the real start runs REAL_SMOOTH on it and reloads.
SMOOTH_0 = "try{if(!sessionStorage.getItem('realSmooth'))window.smoothStart=0}catch(e){}"
REAL_SMOOTH = "sessionStorage.setItem('realSmooth','1')"
FIRST_VISIT = ("try{if(!sessionStorage.getItem('firstVisit')){sessionStorage.setItem('firstVisit','1');"
               "localStorage.removeItem('monotile-hello')}}catch(e){}")


def past_first(browser):
    """make every page of this browser, however it is opened, start past the first screen"""
    new_context, new_page = browser.new_context, browser.new_page

    def context(*a, **k):
        c = new_context(*a, **k)
        c.add_init_script(PAST_FIRST)
        c.add_init_script(SMOOTH_0)
        return c

    def one(*a, **k):
        p = new_page(*a, **k)
        p.add_init_script(PAST_FIRST)
        p.add_init_script(SMOOTH_0)
        return p
    browser.new_context, browser.new_page = context, one


@contextlib.contextmanager
def page_with_hooks(expose, width=809, height=850, args=()):
    """Open a temporary copy of index.html with `window.__t = {expose}` added to its script.
    809 x 850 gives the drawing the same size it had beside the old side column (290 pixels plus a border), so mouse
    strokes in the fingerprints land where they always did. args: switches for the browser."""
    from playwright.sync_api import sync_playwright

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    marker = "</script>\n</body>"
    assert html.count(marker) == 1, "index.html no longer ends the way the test hook expects"
    html = html.replace(marker, "window.__t={" + expose + "};window.noIdeaTip=1;\n" + marker)  # the one-time idea note (40) would pop up during long checks
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as p:
        copy = pathlib.Path(folder) / "index.html"
        copy.write_text(html, encoding="utf-8")
        browser = p.chromium.launch(args=list(args))
        past_first(browser)
        page = browser.new_page(viewport={"width": width, "height": height}, accept_downloads=True)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: m.type == "error" and errors.append(m.text))
        # nobody sees the side panel on a computer any more (R3 step 7); the older checks use its controls, so it is kept open
        # here. The bars and pop-ups that replace it have their own checks, on pages without this.
        page.add_init_script("window.keepPanel=true")
        page.goto(copy.as_uri())
        page.wait_for_timeout(300)
        yield page, errors
        browser.close()
