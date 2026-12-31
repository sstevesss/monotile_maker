"""Ask the feature map what deals with something, in everyday words:  python tools/feature.py jagged edge

Reads features/built.json (made by tools/make_features.py) and, for line numbers, CODE-NOTES.md. Standard library only.
The best two features in full, then one line each for the next five. For one of those in full, ask by its id: feature.py smooth-edges
"""
import difflib, json, math, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
FULL, LINES = 2, 5
STOP = set("a an and are as at be but by can cant do does doesnt dont for from get got have how i if in is it its me my no not "
           "of off on one or so some that the their them then there these this to up was what when where which why will with "
           "wont you your did didnt would could should am been being has had go goes going gone went want thing something".split())
# how much a word counts by where it was found
WEIGHT = {"name": 10, "words": 9, "trouble": 8, "labels": 4, "does": 4, "gotcha": 3, "tips": 2, "extra": 1.5}


def stem(w):
    """plurals and endings forgiven: edges/edge, jagged/jaggy, saved/save, longer/long"""
    w = w.replace("color", "colour")
    if len(w) > 4 and w.endswith("ies"):
        w = w[:-3] + "y"
    elif len(w) > 3 and w.endswith("s") and not w.endswith("ss"):
        w = w[:-1]
    for end in ("ing", "est", "ed", "er", "y"):
        if w.endswith(end) and len(w) - len(end) >= 3:
            w = w[:-len(end)]
            break
    if len(w) > 3 and w[-1] == w[-2] and w[-1] not in "aeiouls":
        w = w[:-1]
    if len(w) > 3 and w.endswith("e"):
        w = w[:-1]
    return w


def tokens(text):
    return re.findall(r"[a-z0-9]+", text.lower().replace("’", "").replace("'", ""))


def texts(n):
    c = n["controls"]
    return {"name": n["name"] + " " + n["id"], "words": n.get("words", ""), "labels": " ".join(x["label"] for x in c),
            "does": n["does"], "gotcha": n.get("gotcha", ""), "trouble": " ".join(t["see"] for t in n.get("trouble", [])), "tips": " ".join(x["tip"] for x in c), "extra": n["extra"]}


def search(nodes, query):
    """[(score, node)] best first"""
    asked = tokens(query)
    q = list(dict.fromkeys(stem(w) for w in ([w for w in asked if w not in STOP] or asked)))
    index = [{f: {stem(w) for w in tokens(t)} for f, t in texts(n).items()} for n in nodes]

    def where(fields, s):
        best = 0
        for f, have in fields.items():
            if s in have:
                best = max(best, WEIGHT[f])
            elif len(s) >= 4 and any(h.startswith(s) or len(h) >= 4 and s.startswith(h) for h in have):
                best = max(best, WEIGHT[f] * 0.5)
        return best

    hits = [[where(fields, s) for s in q] for fields in index]
    # a word that most features have says little; a rare one says much
    rare = [math.log((len(nodes) + 1) / (1 + sum(1 for h in hits if h[i]))) + 0.2 for i in range(len(q))]
    whole = " ".join(tokens(query))
    out = []
    for n, h in zip(nodes, hits):
        got = sum(1 for x in h if x)
        if not got:
            continue
        score = sum(x * r for x, r in zip(h, rare)) * (got / len(q)) ** 1.5
        if whole in (" ".join(tokens(n["name"])), " ".join(tokens(n["id"]))):
            score += 1000
        out.append((score, n))
    out.sort(key=lambda x: -x[0])
    return out


def note_places(anchors):
    try:
        lines = (ROOT / "CODE-NOTES.md").read_text(encoding="utf-8").split("\n")
    except OSError:
        lines = []
    out = []
    for a in anchors:
        want = a.lstrip("#-* ")
        at = next((i for i, l in enumerate(lines, 1) if l.lstrip("#-* ").startswith(want)), 0)
        out.append(f"line {at} \"{want.rstrip(' :(`*')}\"" if at else f"\"{want}\"")
    return out


def controls_text(n, q=()):
    """where each control is, what it starts at and how far it goes; those the question names come first"""
    out, seen = [], set()
    for c in n["controls"]:
        if c["label"] == "Close":
            continue
        at = [f"computer: {c['computer']}" if c["computer"] else "", f"phone: {c['phone']}" if c["phone"] else ""]
        rng = f"starts {c['start']:g}, {c['min']:g} to {c['max']:g}, step {c['step']:g}" if "min" in c else (f"starts {c['start']}" if "start" in c else "")
        name = c["label"] if c["label"] and len(c["label"]) > 1 else c["id"]
        line = "; ".join(x for x in [rng, *at] if x)
        key = (name, line)
        if line and key not in seen:
            seen.add(key)
            out.append((0 if set(q) & {stem(w) for w in tokens(name)} else 1 if rng else 2, f"    {name} (#{c['id']}): {line}"))
    out.sort(key=lambda x: x[0])  # then settings with a value
    lines = [t for _, t in out]
    if len(lines) > 5:
        rest = [l.split("(#")[1].split(")")[0] for l in lines[4:]]
        lines = lines[:4] + [f"    ... and {len(rest)} more: " + ", ".join("#" + i for i in rest[:8]) + (", ..." if len(rest) > 8 else "")]
    return lines


def full(n, names, q=()):
    out = [f"{n['name']}  [{n['kind']}: {n['id']}]", f"  {n['does']}"]
    if n.get("where"):
        out.append(f"  Where: {n['where']}")
    if n["commandKeys"]:
        out.append("  Keys: " + "  ".join(n["commandKeys"]))
    lines = controls_text(n, q)
    if lines:
        out += ["  Controls:"] + lines
    tip = next((c["tip"] for c in n["controls"] if c["tip"]), "")
    if tip:
        if len(tip) > 220:  # whole sentences or words only
            cut = tip[:220]
            tip = cut[:cut.rfind(". ") + 1] or cut[:cut.rfind(" ")] + " ..."
        out.append(f"  Tooltip: {tip}")
    if n.get("kept"):
        out.append(f"  Remembered: {n['kept']}")
    if n.get("gotcha"):
        out.append(f"  Watch out: {n['gotcha']}")
    out += [f"  If \"{t['see']}\": {t['do']}" for t in n.get("trouble", [])]
    if n["files"]:
        out.append("  Code: " + ", ".join("src/js/" + f for f in n["files"]) + (f"  ({', '.join(n['fn'])})" if n.get("fn") else ""))
    if n.get("notes"):
        out.append("  CODE-NOTES.md: " + "; ".join(note_places(n["notes"])))
    if n.get("checks"):
        out.append("  Checks: " + "; ".join(f"python tests/check.py \"{w}\"" for w in n["checks"]))
    links = [f"{l['how']} {names[l['to']]}" for l in n["links"]]
    if links:
        out.append(f"  Links: this {'; '.join(links)}")
    if n["back"]:
        out.append("  Linked from: " + "; ".join(f"{names[b['from']]} {b['how']} this" for b in n["back"]))
    return "\n".join(out)


def nearest(nodes, query):
    """when nothing matches: the features with words spelt most like what was asked"""
    vocab = {}
    for n in nodes:
        for w in tokens(n["name"] + " " + n.get("words", "")):
            if w not in STOP:
                vocab.setdefault(w, []).append(n["name"])
    out = []
    for w in tokens(query):
        for close in difflib.get_close_matches(w, vocab, n=4, cutoff=0.5):
            out += vocab[close][:2]
    return list(dict.fromkeys(out))[:4] or [n["name"] for n in nodes[:3]]


def main(argv):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    query = " ".join(argv).strip()
    if not query:
        print(__doc__.strip())
        return 2
    nodes = json.loads((ROOT / "features" / "built.json").read_text(encoding="utf-8"))["nodes"]
    names = {n["id"]: n["name"] for n in nodes}
    found = search(nodes, query)
    if not found:
        print(f"Nothing in the feature map matches \"{query}\". Nearest: " + "; ".join(nearest(nodes, query)))
        print("Try other everyday words, or look through the index at the top of FEATURES.md.")
        return 1
    q = {stem(w) for w in tokens(query) if w not in STOP}
    if found[0][0] >= 1000:  # asked for by its name or id
        print(full(found[0][1], names, q))
        return 0
    print("\n\n".join(full(n, names, q) for _, n in found[:FULL]))
    # the rest only as far as they are near the best
    more = [n for score, n in found[FULL:FULL + LINES] if score > found[0][0] * 0.2]
    if more:
        print("\nAlso (ask by the id for more):")
        print("\n".join(f"  {n['name']} [{n['id']}]: {n['does']}" for n in more))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
