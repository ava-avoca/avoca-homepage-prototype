"""Writes a plain review copy of every industry x product page (and what each industry page shows) for Ava / editors:
ip-src/review/<industry>.md.  python3 ip-src/export-review.py"""
import json, os, glob, re
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.makedirs("ip-src/review", exist_ok=True)
NAMES = {"inbound": "AI CSR", "outbound": "Outbound", "speed-to-lead": "Speed to Lead", "web-chat": "Web Chat", "simple-scheduler": "Simple Scheduler",
         "human-in-the-loop": "Human in the Loop", "coach": "Coach", "direct-mail": "Direct Mail", "google-lsa": "Google LSA"}
ST = json.load(open("data/ip/stories.json")); PR = json.load(open("data/products.json"))["stories"]
for f in sorted(glob.glob("data/ip/seed/*.json")):
    D = json.load(open(f)); ind = D["industry"]; L = [f"# {ind}: industry page + 9 product pages", "", f"Demo business in the animations: **{D.get('business', '')}**", ""]
    stories = [(k, x) for k, x in ST["stories"].items() if ind in x["industries"]]
    L += ["## Customers shown for this trade", ""] + ([f"- {x.get('name') or PR.get(k, {}).get('name', k)}: {x.get('stat') or PR.get(k, {}).get('stat', '')} {x.get('stat_label') or PR.get(k, {}).get('stat_label', '')}" for k, x in stories] or ["- none (customer story sections are removed on this trade's pages)"])
    logos = [n for n, v in ST["logos"].items() if not n.startswith("_") and ind in v]
    L += ["", f"Logo bar: {', '.join(logos) if len(logos) >= 4 else 'removed (fewer than 4 of this trade)'}", ""]
    for p, o in D["pages"].items():
        L += [f"## {NAMES[p]} for {ind}", "", f"**Hero:** {' / '.join(o['hero']['title'])}  ", f"**Sub:** {o['hero']['sub']}  ", f"**Search snippet:** {o['meta']}", "", "**Why it works**"]
        L += [f"- {w['title']}: {w.get('text', '')}" for w in o["why"]]
        F = o.get("features") or {}
        if F:
            L += ["", f"**{F.get('title', 'Features')}** {F.get('sub', '')}"]
            for r in (F.get("vs") or {}).get("rows", []): L.append(f"- Customer: “{r[0]}” · other AI: “{r[1]}” · Avoca: “{r[3]}”")
            for it in F.get("items", []): L.append(f"- {it.get('title')}: {it.get('text')}" + (f" (steps: {', '.join(it['steps'])})" if it.get("steps") else ""))
        L += ["", "**FAQ**"] + [f"- Q: {q['q']}\n  A: {q['a']}" for q in o.get("faq", [])]
        L += ["", f"**Closing line:** {o['close']}", "", "**Animation text (original → this trade)**"]
        L += [f"- {k} → {v}" for k, v in (o.get("anim") or {}).items()] or ["- (base animation)"]
        L += [""]
    open(f"ip-src/review/{ind}.md", "w").write("\n".join(L))
print("wrote", len(glob.glob("ip-src/review/*.md")), "review files")
