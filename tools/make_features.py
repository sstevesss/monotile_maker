"""Joins features/map.json (written by hand) with what can be read from the built page, and writes
features/built.json (read by tools/feature.py) and FEATURES.md (to search, not to read through). Neither is edited by hand.

  python tools/make_features.py           write the two files (build index.html first)
  python tools/make_features.py --check   write nothing; say what is wrong or out of date (the "feature map" check)
"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
MAP, BUILT, PAGE_MD = ROOT / "features" / "map.json", ROOT / "features" / "built.json", ROOT / "FEATURES.md"
HOW = ["changes", "does not change", "needs", "blocks", "part of", "instead of", "undone by", "saved in"]
KINDS = ["tool", "setting", "view", "export", "window", "idea", "store"]
FIELDS = ["id", "group", "name", "kind", "does", "words", "controls", "files", "fn", "notes", "checks", "gotcha", "kept",
          "keys", "links", "where", "since", "trouble"]

# the containers a control can sit in, nearest first, as a person would look for them
COMPUTER = {"topLeft": "top left of the screen", "topRight": "top right bar", "strip": "tool strip on the left",
            "paintTools": "tool strip on the left", "paintBar": "paint settings bar (a paint tool in hand)",
            "sculptBar": "bar at the top (a sculpt tool in hand)", "edgeBar": "edge bar (never repeating)",
            "viewPill": "view buttons, bottom right", "undoPill": "Undo buttons", "spBar": "Curved view bar",
            "textWin": "Words window", "brushGal": "brush library", "breed": "Eight characters window",
            "explorePop": "Explore pop-up", "objectsPop": "Objects list", "repPop": "Repeat library",
            "colourPop": "colour picker", "ring": "hot ring", "ringCard": "hot ring's edit card", "explainCard": "explainer card",
            "cBar": "bar by a picked curve point", "xwin": "Share window", "hpWin": "hidden picture, full screen",
            "newWin": "New window", "desWin": "My designs window", "apart": "Take it apart window", "look_": "Look window",
            "fitWin": "Fit my shape window", "codeWin": "link and code window", "brushWin": "Make a brush window",
            "cmdWin": "Find anything window", "keys": "Keyboard shortcuts window", "tourCard": "tour card",
            "hello": "welcome note", "ask": "the question box", "ideaTip": "the idea note", "phoneBar": "",
            "readWin": "Further reading window"}
SHEETS = {"Shape": "Sculpt sheet (Sculpt button)", "Pattern": "Repeat library (Repeat button)", "Draw": "Paint sheet (Brush, then All settings)",
          "View": "View sheet (Menu, Move and view)",
          "More": "Menu", "Aperiodic": "never-repeating sheet"}
POPUPS = {"fx": "Effect pop-up", "layers": "Layers pop-up", "magic": "Reshape pop-up", "view": "View pop-up (bottom right)",
          "rules": "'Edges and rules' pop-up", "prefs": "Settings (in the Menu)", "tiles": "'Tile colours' pop-up",
          "edge": "'Edge in detail' pop-up", "repeat": "Repeat library", "colour": "colour pop-up"}

# every control with an id (a slider counts once, under its own id), with what the page says about it
CONTROLS_JS = """()=>{
const out={};
for(const el of document.querySelectorAll('button[id],input[id],select[id],textarea[id],summary[id],[data-slider]')){
  const sl=el.dataset.slider&&el.dataset.slider.split('|');
  if(!sl&&el.closest('[data-slider]'))continue;
  const id=sl?sl[0]:el.id,lab=el.closest('label,.sl');
  const own=lab?[...lab.childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent).join(' '):'';
  const label=(sl?sl[1]:el.getAttribute('aria-label')||(el.tagName==='BUTTON'?el.textContent:own)||'').replace(/\\s+/g,' ').trim();
  const tip=(el.title||(lab&&lab.title)||'').replace(/\\s+/g,' ').trim();
  const c={label:label.slice(0,60),tip};
  if(sl){c.start=val(id);c.min=+sl[2];c.max=+sl[3];c.step=+sl[4];}
  else if(el.type==='checkbox')c.start=el.checked?'on':'off';
  else if(el.tagName==='SELECT'&&el.selectedOptions[0])c.start=el.selectedOptions[0].textContent.trim();
  else if(el.type==='range'){c.start=+el.value;c.min=+el.min;c.max=+el.max;c.step=+el.step||1;}
  out[id]=c;
}
return out;}"""

# where each id sits: the nearest named container, the phone sheet it is in, and whether only one size of screen has it
PLACE_JS = """([ids,names])=>{
const out={};
for(const id of ids){
  const el=document.getElementById(id);if(!el)continue;
  const o={box:'',page:'',only:''};
  for(let p=el;p&&p!==document.body;p=p.parentElement){
    if(!o.only)o.only=p.classList.contains('phone-only')?'phone':p.classList.contains('desk-only')?'computer':'';
    if(p===el)continue;
    if(p.dataset.page&&!o.page)o.page=p.dataset.page;
    if(!o.box&&p.id in names)o.box=p.id;
  }
  out[id]=o;
}
return out;}"""
# containers a phone does not show (their controls are reached through the Menu or a sheet)
NOT_ON_PHONE = {"topRight", "sculptBar", "edgeBar", "viewPill"}

INSIDE_JS = "box=>[...document.querySelectorAll('#'+box+' [id]')].map(e=>e.id)"


def read_page():
    from playwright.sync_api import sync_playwright
    facts = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--disable-gpu"])

        def fresh(width, height):
            ctx = browser.new_context(viewport={"width": width, "height": height}, color_scheme="light", locale="en-GB")
            page = ctx.new_page()
            # past the welcome note, and nothing else touched: the start values are the ones a person gets
            page.add_init_script("localStorage.setItem('monotile-hello','1');window.noIdeaTip=1")
            page.goto((ROOT / "index.html").as_uri())
            page.wait_for_function("typeof COMMANDS!=='undefined'&&typeof aper!=='undefined'")
            return ctx, page

        ctx, page = fresh(1280, 850)
        controls = page.evaluate(CONTROLS_JS)
        facts["commands"] = page.evaluate("()=>COMMANDS.map(c=>({id:c.id,name:c.name,group:c.group,keys:c.keys,words:c.words||'',was:c.was||''}))")
        facts["exports"] = page.evaluate("()=>Object.fromEntries([...document.querySelectorAll('#xKinds [data-x]')].map(b=>[b.dataset.x,(b.querySelector('b').textContent+'. '+b.title)]))")
        facts["kinds"] = page.evaluate("()=>REP_GROUPS.flatMap(g=>g[2]).map(k=>{const i=repInfo(k);return [i.name,i.nick||''].filter(Boolean).join(' ')})")
        facts["starters"] = page.evaluate("()=>[...document.querySelectorAll('#starters button,#moreStarters button,#holidays button')].map(b=>b.textContent.trim())")
        ids = sorted(controls)
        args = [ids, COMPUTER]
        place = page.evaluate(PLACE_JS, args)
        popped = {}

        def pops(names):
            for name in names:
                page.evaluate("n=>popOpen(n,true)", name)
                box = page.evaluate("n=>POPS[n].box", name)
                for i in page.evaluate(INSIDE_JS, box):
                    popped.setdefault(i, POPUPS.get(name, name))
                page.evaluate("n=>popOpen(n,false)", name)

        pops(["fx", "layers", "magic", "view", "rules", "tiles", "repeat"])
        page.evaluate("prefsOpen()")
        for i in page.evaluate(INSIDE_JS, "prefsPop"):
            popped.setdefault(i, POPUPS["prefs"])
        page.evaluate("popsClose();colourPop(true)")
        for i in page.evaluate(INSIDE_JS, "colourPop"):
            popped.setdefault(i, POPUPS["colour"])
        page.evaluate("colourPop(false);document.getElementById('amode').click()")
        pops(["view", "tiles", "edge"])
        ctx.close()

        ctx, page = fresh(390, 844)
        phone = page.evaluate(PLACE_JS, args)
        ctx.close()
        browser.close()

    nowhere = {"box": "", "page": "", "only": ""}
    for i, c in controls.items():
        big, small = place.get(i, nowhere), phone.get(i, nowhere)
        # the side panel is never shown on a computer (its controls are borrowed by the pop-ups), so a page is no place there
        c["computer"] = "" if big["only"] == "phone" else popped.get(i) or COMPUTER.get(big["box"], "")
        if small["only"] == "computer":
            c["phone"] = ""
        elif popped.get(i) in (POPUPS["prefs"], POPUPS["tiles"]) or i in ("night", "nightKeep", "mixBase", "theme"):
            c["phone"] = popped.get(i, "") or POPUPS["tiles"]  # these pop-ups are used on phones too
        elif small["page"]:
            c["phone"] = SHEETS.get(small["page"], small["page"])
        elif small["box"] == "strip":
            c["phone"] = "bottom bar"
        elif small["box"] in NOT_ON_PHONE and i != "view":
            c["phone"] = ""
        else:
            c["phone"] = COMPUTER.get(small["box"], "")
    facts["controls"] = controls
    return facts


def storage_keys():
    found = set()
    for f in sorted((ROOT / "src" / "js").glob("*.js")):
        found |= set(re.findall(r"'(monotile(?:-[a-z0-9-]*)?)'", f.read_text(encoding="utf-8")))
    return found


def js_file(number):
    return sorted(f.name for f in (ROOT / "src" / "js").glob(number + "-*.js"))


def note_line(anchor, lines):
    """the line of CODE-NOTES.md that starts with the anchor (markers aside), from 1; 0 if none"""
    want = anchor.lstrip("#-* ")
    return next((n for n, l in enumerate(lines, 1) if l.lstrip("#-* ").startswith(want)), 0)


def problems(data, facts, exists):
    """what is wrong with the map, each line saying what to do"""
    out = []
    nodes = data["nodes"]
    ids = [n.get("id") for n in nodes]
    for i in sorted({i for i in ids if ids.count(i) > 1}):
        out.append(f"two nodes have the id '{i}': give one another id")
    claimed = {c for n in nodes for c in n.get("controls", [])}
    ignored = data.get("ignored", {})
    how_to = "add it to the \"controls\" of its node in features/map.json (or to \"ignored\" with a reason)"
    for c in sorted(facts["controls"]):
        if c not in claimed and c not in ignored:
            out.append(f"the control '{c}' ({facts['controls'][c]['label'] or facts['controls'][c]['tip'][:50]}) is in no node: {how_to}")
    for c in facts["commands"]:
        if "cmd:" + c["id"] not in claimed and "cmd:" + c["id"] not in ignored:
            out.append(f"the command 'cmd:{c['id']}' ({c['name']}) is in no node: {how_to}")
    for x in facts["exports"]:
        if f"[data-x={x}]" not in claimed and f"[data-x={x}]" not in ignored:
            out.append(f"the kind of file '[data-x={x}]' ({facts['exports'][x][:40]}) is in no node: {how_to}")
    kept = {k for n in nodes for k in n.get("keys", [])}
    for k in sorted(storage_keys() - kept - {c[4:] for c in ignored if c.startswith("key:")}):
        out.append(f"the localStorage key '{k}' is in no node: add it to the \"keys\" of its node in features/map.json")
    for k in sorted(kept - storage_keys()):
        out.append(f"the localStorage key '{k}' is in the map but not in src/js: take it out of \"keys\"")

    notes = (ROOT / "CODE-NOTES.md").read_text(encoding="utf-8").split("\n")
    titles = [m.lower() for m in re.findall(r"^    # -{5,} (.*)", (ROOT / "tests" / "check.py").read_text(encoding="utf-8"), re.M)]
    commands = {c["id"] for c in facts["commands"]}
    for c in sorted(claimed | {c for c in ignored if not c.startswith("key:")}):
        real = c[4:] in commands if c.startswith("cmd:") else c in exists
        if not real:
            out.append(f"'{c}' is in the map but not in the app: take it out or correct it")
    for n in nodes:
        who = f"node '{n.get('id')}'"
        for k in ["id", "group", "name", "kind", "does", "words"]:
            if n.get(k) in (None, ""):
                out.append(f"{who} has no \"{k}\": add it")
        for k in n:
            if k not in FIELDS:
                out.append(f"{who} has an unknown field \"{k}\"")
        t = n.get("trouble", [])
        if not isinstance(t, list) or not all(isinstance(x, dict) and set(x) == {"see", "do"}
                                              and all(isinstance(v, str) and v.strip() for v in x.values()) for x in t):
            out.append(f"{who}: \"trouble\" must be a list of {{\"see\": ..., \"do\": ...}}, both filled in")
        if n.get("kind") not in KINDS:
            out.append(f"{who}: kind must be one of {', '.join(KINDS)}")
        if not 0 <= n.get("group", -1) < len(data["groups"]):
            out.append(f"{who}: group must be a number from 0 to {len(data['groups']) - 1}")
        source = ""
        for f in n.get("files", []):
            found = js_file(f)
            if not found:
                out.append(f"{who}: there is no src/js/{f}-*.js: correct \"files\"")
            source += "".join((ROOT / "src" / "js" / g).read_text(encoding="utf-8") for g in found)
        for fn in n.get("fn", []):
            e = re.escape(fn)
            if not re.search(rf"function\s+{e}\b|\b(?:const|let|var)\s+{e}\b|[,;{{]\s*{e}\s*=|\b{e}\s*\([^()]*\)\s*\{{", source):
                out.append(f"{who}: the function '{fn}' is not defined in its \"files\": correct \"fn\" or \"files\"")
        for a in n.get("notes", []):
            if not note_line(a, notes):
                out.append(f"{who}: no line of CODE-NOTES.md starts with \"{a}\": correct \"notes\"")
        for w in n.get("checks", []):
            if not any(w.lower() in t for t in titles):
                out.append(f"{who}: no part of tests/check.py has \"{w}\" in its title: correct \"checks\"")
        for l in n.get("links", []):
            if l.get("to") not in ids:
                out.append(f"{who} links to '{l.get('to')}', which is not a node")
            if l.get("how") not in HOW:
                out.append(f"{who}: a link's \"how\" must be one of: {', '.join(HOW)}")
    return out


def existing(data, facts):
    """which of the map's ids and selectors are really on the page"""
    html = (ROOT / "src" / "page.html").read_text(encoding="utf-8")
    refs = {c for n in data["nodes"] for c in n.get("controls", [])} | set(data.get("ignored", {}))
    found = set(facts["controls"])
    for c in refs:
        if c.startswith("["):
            m = re.fullmatch(r'\[([a-z-]+)=(?:"([^"]*)"|([^\]"]*))\]', c)
            if m and re.search(rf'\b{m[1]}="?{re.escape(m[2] if m[2] is not None else m[3])}(?=["\s>])', html):
                found.add(c)
        elif re.search(rf'\bid="?{re.escape(c)}(?=["\s>])', html):
            found.add(c)
    return found


def build(data, facts):
    """the text of features/built.json and of FEATURES.md"""
    commands = {c["id"]: c for c in facts["commands"]}
    by = {n["id"]: n for n in data["nodes"]}
    back = {}
    for n in data["nodes"]:
        for l in n.get("links", []):
            back.setdefault(l["to"], []).append({"from": n["id"], "how": l["how"]})
    nodes = []
    for n in data["nodes"]:
        controls, extra, keys, places = [], [], [], {"computer": [], "phone": []}
        for ref in n.get("controls", []):
            if ref.startswith("cmd:"):
                c = commands.get(ref[4:])
                if c:
                    keys += c["keys"]
                    extra += [c["name"], c["words"], c["was"]]
            elif ref.startswith("[data-x="):
                extra.append(facts["exports"].get(ref[8:-1], ""))
            elif ref in facts["controls"]:
                c = facts["controls"][ref]
                controls.append(dict(id=ref, **c))
                for side in places:
                    if c[side] and c[side] not in places[side]:
                        places[side].append(c[side])
        if n["id"] == "repeat-library":
            extra += facts["kinds"]
        if n["id"] == "new":
            extra += facts["starters"]
        out = {k: n[k] for k in FIELDS if k in n and k not in ("controls", "links", "files", "keys")}
        out.update(files=[f for num in n.get("files", []) for f in js_file(num)], commandKeys=list(dict.fromkeys(keys)),
                   controls=controls, places=places, extra=" ".join(x for x in extra if x),
                   links=n.get("links", []), back=back.get(n["id"], []))
        nodes.append(out)
    built = json.dumps({"groups": data["groups"], "nodes": nodes}, ensure_ascii=False, indent=0, sort_keys=True) + "\n"

    md = ["# What the app can do", "",
          "Made by `tools/make_features.py` from `features/map.json` and the built page. Never edited by hand.",
          "Search it, or ask: `python tools/feature.py your own words`.", "", "## Index", ""]
    for g, title in enumerate(data["groups"]):
        md.append(f"- **{title}**: " + ", ".join(n["name"] for n in data["nodes"] if n["group"] == g))
    for g, title in enumerate(data["groups"]):
        md += ["", f"## {title}", ""]
        for n in nodes:
            if n["group"] != g:
                continue
            line = f"- **{n['name']}** ({n['id']}): {n['does']}"
            start = [f"{c['label'] or c['id']} starts {c['start']:g} ({c['min']:g} to {c['max']:g})" for c in n["controls"] if "min" in c]
            bits = [f" {start[0]}." if start else "",
                    f" Files {', '.join(by[n['id']].get('files', []))}." if n["files"] else "",
                    f" Watch: {n['gotcha']}" if n.get("gotcha") else "",
                    f" Also: {by[n['id']]['words']}." ]
            for bit in bits:
                if len(line) + len(bit) <= 300:
                    line += bit
            if len(line) > 300:
                line = line[:297].rsplit(" ", 1)[0] + "..."
            md.append(line)
    return built, "\n".join(md) + "\n"


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    checking = "--check" in sys.argv
    data = json.loads(MAP.read_text(encoding="utf-8"))
    facts = read_page()
    wrong = problems(data, facts, existing(data, facts))
    if not wrong:
        built, md = build(data, facts)
        if checking:
            for path, text in ((BUILT, built), (PAGE_MD, md)):
                if not path.exists() or path.read_text(encoding="utf-8") != text:
                    wrong.append(f"{path.relative_to(ROOT).as_posix()} is out of date: run  python tools/make_features.py  and commit it")
        else:
            BUILT.write_text(built, encoding="utf-8", newline="\n")
            PAGE_MD.write_text(md, encoding="utf-8", newline="\n")
    for w in wrong:
        print(w)
    links = sum(len(n.get("links", [])) for n in data["nodes"])
    print(f"{len(data['nodes'])} nodes, {links} links; on the page: {len(facts['controls'])} controls with an id, "
          f"{len(facts['commands'])} commands, {len(facts['exports'])} kinds of file; {len(data.get('ignored', {}))} ignored; "
          f"{len(wrong)} problem(s)")
    return 1 if wrong else 0


if __name__ == "__main__":
    sys.exit(main())
