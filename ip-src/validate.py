"""Checks data/ip/seed/<industry>.json (industry x product page copy) against ip-src/base.json.
  python3 ip-src/validate.py [industry ...]"""
import json, re, sys, os, glob
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BASE = json.load(open("ip-src/base.json"))
PRODUCTS = ["inbound", "outbound", "speed-to-lead", "web-chat", "simple-scheduler", "human-in-the-loop", "coach", "direct-mail", "google-lsa"]
ANIM = {p: f"assets/{p}/hero/anim.html" for p in PRODUCTS}
DEMO = {p: f"assets/demo/{p}/index.html" for p in PRODUCTS if os.path.exists(f"assets/demo/{p}/index.html")}
ART = json.load(open("ip-src/anim-strings.json"))
REAL = ["Brody", "Pennell", "Sila", "Genz", "Bowman", "Lodi", "Shipley", "Milestone", "Top Flight", "Viking", "GBI", "Aire Serv", "Rescue Air",
        "Call Dad", "Wilson", "Straightaway", "Window Nation", "Omnia", "Apex", "My Plumber Plus"]
def walk(x, path=""):
    if isinstance(x, str): yield path, x
    elif isinstance(x, list):
        for i, v in enumerate(x): yield from walk(v, f"{path}[{i}]")
    elif isinstance(x, dict):
        for k, v in x.items(): yield from walk(v, f"{path}.{k}")
errs = 0
def err(*a):
    global errs; errs += 1; print("  ERROR", *a)
files = [f"data/ip/seed/{s}.json" for s in sys.argv[1:]] or sorted(glob.glob("data/ip/seed/*.json"))
for f in files:
    print(f); D = json.load(open(f)); P = D.get("pages", {})
    for p in PRODUCTS:
        if p not in P: err(p, "missing page"); continue
        o, b = P[p], BASE[p]
        for k in ("meta", "hero", "film_label", "why", "close", "faq"):
            if k not in o: err(p, "missing", k)
        if len(o.get("hero", {}).get("title", [])) != 2: err(p, "hero.title must be 2 lines")
        if len(o.get("why", [])) != 3: err(p, "why must have 3 items")
        if len(o.get("faq", [])) != 3: err(p, "faq must have 3 items")
        if "features" in b:
            F, BF = o.get("features"), b["features"]
            if not F: err(p, "missing features")
            elif "vs" in BF and len(F.get("vs", {}).get("rows", [])) != len(BF["vs"]["rows"]): err(p, "features.vs.rows count")
            elif "items" in BF:
                if len(F.get("items", [])) != len(BF["items"]): err(p, "features.items count")
                for i, (a, c) in enumerate(zip(F.get("items", []), BF["items"])):
                    if "steps" in c and len(a.get("steps", [])) != len(c["steps"]): err(p, f"features.items[{i}].steps count")
        src = (open(ANIM[p]).read() if os.path.exists(ANIM[p]) else "") + (open(DEMO[p]).read() if p in DEMO else "") + "\n".join(ART.get("art:" + p, []))
        for k, v in (o.get("anim") or {}).items():
            if k not in src: err(p, "anim key not found in hero anim, demo module or why-card art:", repr(k))
            if len(v) > max(len(k) * 1.6, len(k) + 12): print("  warn", p, "anim value much longer than original:", repr(k), "->", repr(v))
        for path, s in walk({k: v for k, v in o.items() if k != "anim"}):
            if "—" in s: err(p, path, "em dash")
            for r in REAL:
                if r in s: err(p, path, "names a real customer:", r)
print("errors:", errs); sys.exit(1 if errs else 0)
