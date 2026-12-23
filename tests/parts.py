"""Runs check.py's checks side by side. Run:  python tests/check.py   (this file is started by it)

check.py stays one ordinary script. Its long middle is cut at the '# ----- title' lines into parts, and each part runs in a
browser of its own, starting with an empty page. A part is given what it uses from earlier parts (helpers, lists, fixed numbers)
by looking at the names in it. A part that really needs the page as an earlier one left it is named in TOGETHER.
  python tests/check.py blur export     only the parts with one of these words in their title (quick, while working on something)
  python tests/check.py --list          the parts and how long each took last time
  python tests/check.py --one           everything in one go, in one browser, in the order of the file (slow)"""
import ast, concurrent.futures, functools, json, os, pathlib, pickle, re, subprocess, sys, tempfile, threading, time

HERE = pathlib.Path(__file__).resolve().parent
CHECK = HERE / "check.py"
TIMES = pathlib.Path(tempfile.gettempdir()) / "monotile-check-times.json"
# how long each part took on a 4-core cloud computer (2026-12-17): a computer with no times of its own yet (every fresh cloud
# session) still starts the longest parts first, instead of meeting them at the end of the list and waiting minutes for them
SEED = HERE / "part_times.json"
TOGETHER = ()
MARK = re.compile(r"^    # -{5,} (.*)")


def stores(node):
    out = set()
    for n in ast.walk(node):
        if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store):
            out.add(n.id)
        elif isinstance(n, (ast.FunctionDef, ast.ClassDef)):
            out.add(n.name)
    return out


@functools.cache
def binds(stmt):
    """the names a statement gives a value to (not those inside a function it defines)"""
    return {stmt.name} if isinstance(stmt, ast.FunctionDef) else stores(stmt)


def block(stmts):
    """the names a run of statements needs from outside"""
    out, have = set(), set()
    for s in stmts:
        out |= loads(s) - have
        have |= binds(s)
    return out


@functools.cache
def loads(n):
    """the names a statement (or a piece of one) needs from outside"""
    if isinstance(n, ast.Name):
        return {n.id} if isinstance(n.ctx, ast.Load) else set()
    if isinstance(n, (ast.FunctionDef, ast.Lambda)):
        args = {a.arg for a in ast.walk(n.args) if isinstance(a, ast.arg)}
        defaults = set().union(*(loads(d) for d in n.args.defaults + [k for k in n.args.kw_defaults if k]), set())
        inner = block(n.body) if isinstance(n, ast.FunctionDef) else loads(n.body)
        return defaults | inner - args
    if isinstance(n, (ast.ListComp, ast.SetComp, ast.GeneratorExp, ast.DictComp)):
        own = set().union(*(stores(g.target) for g in n.generators))
        return set().union(*(loads(c) for c in ast.iter_child_nodes(n))) - own | loads(n.generators[0].iter)
    if isinstance(n, ast.For):
        return loads(n.iter) | block(n.body) - stores(n.target) | block(n.orelse)
    if isinstance(n, ast.With):
        own = set().union(*(stores(i.optional_vars) for i in n.items if i.optional_vars), set())
        return set().union(*(loads(i.context_expr) for i in n.items)) | block(n.body) - own
    if isinstance(n, (ast.If, ast.While)):
        return loads(n.test) | block(n.body) | block(n.orelse)
    if isinstance(n, ast.Try):
        return block(n.body) | set().union(*(block(h.body) - {h.name} for h in n.handlers), set()) | block(n.orelse) | block(n.finalbody)
    out = set().union(*(loads(c) for c in ast.iter_child_nodes(n)), set())
    return out | stores(n.target) if isinstance(n, ast.AugAssign) else out


def parts():
    """[title, first line, statements (their places in the middle)], the middle's statements and the whole tree"""
    src = CHECK.read_text(encoding="utf-8")
    tree = ast.parse(src, str(CHECK))
    middle = next(n for n in tree.body if isinstance(n, ast.With))
    body = middle.body
    marks = []
    inside = [(s.lineno, s.end_lineno) for s in body]
    for i, line in enumerate(src.splitlines(), 1):
        m = MARK.match(line)
        if m and not any(a <= i <= b for a, b in inside) and i > middle.lineno:
            marks.append((i, m.group(1).strip(" -")))
    cut = [[t, line, []] for line, t in marks]
    for k, s in enumerate(body[:-1]):  # (the last statement, no errors in the console, goes into every part)
        mine = [c for c in cut if c[1] <= s.lineno]
        mine[-1][2].append(k)
    # a page made in one part and used in a later one, or a part that asks for it: they stay together
    makes = {}  # name: where pages are made under it
    for k, s in enumerate(body):
        if isinstance(s, ast.Assign) and re.search(r"new_page\(|new_context\(", ast.unparse(s)):
            for n in binds(s):
                makes.setdefault(n, []).append(k)
    out = []
    for c in cut:
        first = min(c[2]) if c[2] else 0
        prev = set(out[-1][2]) if out else set()
        names = need(body, c[2])[1]
        share = any(k < first for n in names for k in makes.get(n, []) if k in prev and not any(j in c[2] for j in makes[n]))
        if out and (share or any(c[0].startswith(t) for t in TOGETHER)):
            out[-1][2] += c[2]
            out[-1][0] += " + " + c[0]
        else:
            out.append(c)
    return out, body, middle, tree


def need(body, own):
    """the earlier statements a part needs, and the names it takes from them"""
    want, have, names = [], set(), set()
    for k in own:
        for n in loads(body[k]) - have:
            want.append((n, k))
            names.add(n)
        have |= binds(body[k])
    first, pulled, seen = min(own, default=0), set(), set()
    while want:
        n, k = want.pop()
        k = min(k, first) if k in own else k
        if (n, k) in seen:
            continue
        seen.add((n, k))
        for j in range(k - 1, -1, -1):
            if n in binds(body[j]):
                if j not in pulled:
                    pulled.add(j)
                    want += [(m, j) for m in loads(body[j])]
                break
    return sorted(pulled), names


def part_tree(i, cut, body, middle, tree):
    """check.py's program with only part i in the middle, packed up. Cutting the file takes seconds, so it is done once, by the
    process that hands out the parts, and not again by each of them."""
    own = cut[i][2]
    start = ast.parse("page.evaluate(\"localStorage.clear();localStorage.setItem('monotile-hello','1')\")\npage.reload()\npage.wait_for_timeout(300)\n").body if i else []
    middle.body = start + [body[k] for k in need(body, own)[0]] + [body[k] for k in own] + [body[-1]]
    ast.fix_missing_locations(tree)
    packed = pickle.dumps(tree)
    middle.body = body
    return packed


def run_part(file):
    """in a process of its own: the part packed in this file"""
    tree = pickle.loads(pathlib.Path(file).read_bytes())
    sys.argv = [str(CHECK), "--one"]
    sys.path.insert(0, str(HERE))
    exec(compile(tree, str(CHECK), "exec"), {"__name__": "__main__", "__file__": str(CHECK)})


sys.stdout.reconfigure(errors="replace")  # an arrow in a message must not stop the run


def main(words, workers=None):
    cut, *rest = parts()
    old = json.loads(SEED.read_text()) if SEED.exists() else {}
    old.update(json.loads(TIMES.read_text()) if TIMES.exists() else {})
    if "--list" in words:
        for c in cut:
            print(f"{old.get(c[0], 0):5.0f} s  {c[0]}")
        return 0
    todo = [i for i, c in enumerate(cut) if not words or any(w.lower() in c[0].lower() for w in words)]
    if not todo:
        print("No part has that in its title. See  python tests/check.py --list")
        return 1
    todo.sort(key=lambda i: -old.get(cut[i][0], 1e9))
    workers = workers or int(os.environ.get("CHECK_WORKERS", 0)) or (lambda n: n if n <= 4 else min(8, n // 2))(os.cpu_count() or 4)  # a small computer uses every core
    t0 = time.time()
    env = {**os.environ, "PYTHONIOENCODING": "utf-8", "PYTHONUNBUFFERED": "1"}

    folder = tempfile.TemporaryDirectory(prefix="monotile-parts-")
    packing = threading.Lock()   # (packing a part puts it in the one tree for a moment)

    def one(i):
        t = time.time()
        file = pathlib.Path(folder.name) / f"{i}.pickle"
        if not file.exists():
            with packing:
                file.write_bytes(part_tree(i, cut, *rest))
        p = subprocess.run([sys.executable, str(HERE / "parts.py"), "--part", str(file)], capture_output=True, text=True, encoding="utf-8", errors="replace", env=env)
        return i, p, time.time() - t

    ok, bad, again = set(), [], []

    def show(i, p, took, head):
        """print what a part said; the failures in it"""
        lines, wrong = p.stdout.splitlines(), []
        print(f"{head}: {cut[i][0]} ({took:.0f} s)")
        for l in lines:
            if l.startswith("ok    ") and l not in ok:
                ok.add(l)
                print(l)
            elif l.startswith("FAIL  "):
                wrong.append(l[6:])
                print(l)
        if not any(l == "ALL PASSED" or l.endswith(" FAILED") for l in lines):  # it stopped half way
            wrong.append(f"{cut[i][0]}: stopped before its end")
            print("FAIL  " + wrong[-1] + "\n" + (p.stderr.strip()[-1500:] + "\n" + "\n".join(l for l in p.stderr.splitlines() if "check.py\"" in l or "Error:" in l)))
        sys.stdout.flush()
        return wrong

    with concurrent.futures.ThreadPoolExecutor(workers) as pool:
        for n, f in enumerate(concurrent.futures.as_completed([pool.submit(one, i) for i in todo]), 1):
            i, p, took = f.result()
            old[cut[i][0]] = took
            if show(i, p, took, f"--- {n} of {len(todo)}"):
                again.append(i)
    # a part that failed runs once more with the computer to itself: some checks are about time, and six browsers at once are
    # slower than one. Passing then is said out loud, so a check that does it often gets looked at.
    for i in again:
        wrong = show(*one(i), "--- once more, on its own")
        bad += wrong
        if not wrong:
            print("NOTE  it passed this time: look at it if this keeps happening")
    TIMES.write_text(json.dumps(old))
    if words:
        print("\n(only the parts asked for)")
    print(f"\n{len(ok)} passed in {time.time() - t0:.0f} s" + ("" if bad else "\nALL PASSED"))
    if bad:
        print(f"{len(bad)} FAILED\n  " + "\n  ".join(b[:200] for b in bad))
    return 1 if bad else 0


if __name__ == "__main__":
    if sys.argv[1:2] == ["--part"]:
        run_part(sys.argv[2])
    else:
        sys.exit(main(sys.argv[1:]))
