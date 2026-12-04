"""Builds index.html from the pieces in src/.   Run from anywhere:  python build.py

src/page.html  the page itself: layout, styles, buttons and sliders
src/js/*.js    the code, glued together in file-name order into the page's one <script>

All the code shares one script on purpose (pieces use each other's names directly), so it is
plain concatenation: no modules, no rewriting. Always edit src/, never index.html directly.
"""
import os, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent
MARK = "<!-- build.py puts the code from src/js here -->\n"


def read(path):
    return path.read_bytes().decode("utf-8").replace("\r\n", "\n")


def build():
    """The finished page as text, with plain \\n line endings."""
    page = read(ROOT / "src" / "page.html")
    assert page.count(MARK) == 1, "src/page.html must contain the code marker exactly once"
    parts = sorted((ROOT / "src" / "js").glob("*.js"))
    code = ""
    for part in parts:
        text = read(part)
        code += text if text.endswith("\n") else text + "\n"
    return page.replace(MARK, code)


if __name__ == "__main__":
    html = build()
    target = ROOT / "index.html"
    # keep the line endings the file already has (Windows checkouts use \r\n), so git sees no noise
    if b"\r\n" in target.read_bytes() if target.exists() else os.name == "nt":
        html = html.replace("\n", "\r\n")
    target.write_bytes(html.encode("utf-8"))
    print(f"index.html built from {len(list((ROOT / 'src' / 'js').glob('*.js')))} code files, {len(html):,} characters")
    sys.exit(0)
