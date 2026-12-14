"""Pulls competitor pages from Sanity (project neepyjvo, public production dataset) into data/compare/<slug>.json and
data/compare/_competitors.json, then build-pages.py renders compare-<slug>.html from them.
Schema: sanity/schemaTypes/competitorPage.ts (one document per competitor) + compareSettings.ts (the shared lines).

  python3 fetch-compare.py && python3 build-pages.py            # from Sanity
  python3 fetch-compare.py --from sanity/example-broccoli.json  # from a saved query result (no network), e.g. to test

Editors write sentences; this script adds everything derived: headings with the name filled in, the "+19 points"
gains, the table's group headings and "as of" line, the related comparisons and the switcher list.
Hand-kept local assets survive a re-fetch: a competitor's mark in assets/cmp and a customer's logo file in
assets/cmp/switched stay in use when the name matches; otherwise the Sanity image URL is used."""
import difflib, html, json, os, re, sys, urllib.parse, urllib.request
from datetime import date

Q = """{
  "settings": *[_id == "compareSettings"][0]{..., "defaultQuotes": defaultQuotes[]->{quote, authorName, authorTitle, company}},
  "pages": *[_type == "competitorPage" && !(_id in path("drafts.**"))] | order(name asc){
    name, "slug": slug.current, status, externalUrl, "logo": logo.asset->url, seo,
    headline, intro, switched, "switchedCustomers": switchedCustomers[]->{"name": title, "logo": logoImage.asset->url},
    whyIntro, whyRows[]{title, text, tags[]{text, icon}},
    questions[]{question, proof, quotes[]{text, source}, beforeAfter{about, footnote, rows[]{label, before, after}},
      headToHead, checklist, them, us, linkToCalculator},
    typicalLift, tableIntro, tableRows[]{topic, where, them, avoca}, checked,
    "operatorQuotes": operatorQuotes[]->{quote, authorName, authorTitle, company},
    faqs[]{question, answer}
  }
}"""
KIND = {"quotes": "quotes", "beforeAfter": "bars", "headToHead": "versus", "supportTeam": "team", "checklist": "checklist"}
GROUPS = {"leads": "Where Avoca leads", "closer": "Where it’s closer"}

def num(x):  # 74.0 -> 74, 3.5 -> 3.5
    return int(x) if float(x).is_integer() else x

def plain(s):  # some older testimonials hold HTML and their own curly quotes
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip().strip("“”\"")

def logo(c, old):  # the customer's local logo file when one matches by name, else its Sanity image
    name = c["name"].split(" | ")[0].strip(); key = lambda n: re.sub(r"[^a-z]", "", n.lower()); k = key(name)
    for n, l in old.items():
        if key(n).startswith(k) or k.startswith(key(n)) or difflib.SequenceMatcher(None, key(n), k).ratio() >= .75: return l
    return [c["logo"], name]

def fill(s, **kw):
    for k, v in kw.items(): s = s.replace("{" + k + "}", str(v))
    return s

def page(p, S, pages, old):
    comp = p["name"]; d = lambda iso: date.fromisoformat(iso)
    since = d(p["switched"]["since"]); lift = num(p.get("typicalLift") or 0)
    oldlogos = {l[1]: l for l in (old.get("hero", {}).get("switched", {}).get("logos") or [])}
    avoca = {a["topic"]: a["answer"] for a in S.get("avocaAnswers") or []}
    out = {
        "slug": p["slug"], "competitorName": comp,
        "seo": {"seoTitle": p["seo"]["title"], "metaDescription": p["seo"]["description"]},
        "hero": {
            "eyebrow": "Compare", "headline": p["headline"], "subheading": p["intro"], "primary": [S["ctaLabel"], "demo.html"],
            "stat": {"num": p["switched"]["count"], "label": fill(S["statLine"], competitor=comp, year=since.year),
                     "from": since.strftime("%b %Y"), "to": "Today"},
            "switched": {"title": fill(S["logosTitle"], competitor=comp),
                         "logos": [logo(c, oldlogos) for c in p.get("switchedCustomers") or [] if c]},
        },
        "whyRows": {"title": fill(S["whyTitle"], competitor=comp), "lede": p["whyIntro"],
                    "items": [{"title": r["title"], "text": r["text"], "tags": [[t["icon"], t["text"]] for t in r.get("tags") or []]} for r in p.get("whyRows") or []]},
        "related": [[f"Avoca vs {o['name']}", o.get("externalUrl") if o["status"] == "external" else f"compare-{o['slug']}.html"]
                    for o in pages if o["name"] != comp and o.get("status") in ("live", "external")],
        "faqs": [{"q": f["question"], "a": f["answer"]} for f in p.get("faqs") or []],
    }
    qs = []
    for q in p.get("questions") or []:
        k = KIND[q["proof"]]; it = {"q": q["question"], "kind": k}
        if k in ("quotes", "team"): it["quotes"] = [[x["text"], x["source"]] for x in q.get("quotes") or []]
        if k == "team": it["rows"] = [[r["role"], r["when"]] for r in S.get("supportTeam") or []]
        if k == "bars":
            b = q["beforeAfter"]; it["sub"] = b.get("about")
            it["bars"] = [[r["label"], num(r["before"]), num(r["after"]), f"+{num(r['after'] - r['before'])} points"] for r in b["rows"]]
            it["note"] = b.get("footnote")
        if k == "versus":
            h = q["headToHead"]; it["versus"] = [[who, h[s].get("number") or "", h[s].get("unit") or "", h[s].get("text") or ""] for who, s in (("Avoca", "avoca"), (comp, "them")) if h.get(s)]  # (Dec 14) a side still being written in Sanity is left out, not a crash
        if k == "checklist": c = q.get("checklist") or {}; it["checklist"] = {"title": c.get("title") or "", "items": c.get("items") or []}
        it["them"], it["us"] = q.get("them") or "", q.get("us") or ""
        if q.get("linkToCalculator"): it["link"] = [S["calculatorLink"], "#calc"]
        qs.append(it)
    if qs: out["questions"] = {"title": S["questionsTitle"], "items": qs}
    if lift:
        out["calc"] = {"title": S["calcTitle"], "lede": fill(S["calcIntro"], competitor=comp, lift=lift),
                       "calls": S["calls"], "ticket": S["ticket"], "bookable": S["bookable"] / 100, "lift": lift / 100,
                       "callsLabel": S["callsLabel"], "ticketLabel": S["ticketLabel"], "outLabel": S["resultLabel"],
                       "fine": fill(S["finePrint"], bookable=num(S["bookable"]), lift=lift, competitor=comp)}
    if p.get("tableRows"):
        ck = d(p["checked"]["date"])
        out["sideBySide"] = {
            "title": fill(S["tableTitle"], competitor=comp), "lede": p["tableIntro"],
            "asof": fill(S["tableAsOf"], date=f"{ck:%B} {ck.day}, {ck.year}", competitor=comp, sources=p["checked"].get("sources") or ""),
            "columns": ["What to compare", "Avoca", comp],
            "groups": [{"label": lab, "rows": [[r["topic"], r.get("avoca") or avoca.get(r["topic"], ""), r["them"]] for r in p["tableRows"] if r.get("where", "leads") == w]}
                       for w, lab in GROUPS.items() if any(r.get("where", "leads") == w for r in p["tableRows"])],
        }
    quotes = p.get("operatorQuotes") or S.get("defaultQuotes") or []
    if quotes:
        out["operatorQuotes"] = {"title": S["quotesTitle"], "slides": [
            {"name": t.get("company") or t["authorName"], "quote": plain(t["quote"]),
             "by": ", ".join(x for x in (t["authorName"], t.get("authorTitle"), t.get("company") if t.get("authorTitle") else None) if x)} for t in quotes if t]}
    return out

if __name__ == "__main__":
    if "--from" in sys.argv: R = json.load(open(sys.argv[sys.argv.index("--from") + 1]))
    else:
        url = "https://neepyjvo.apicdn.sanity.io/v2024-01-01/data/query/production?" + urllib.parse.urlencode({"query": Q})
        R = json.load(urllib.request.urlopen(url))["result"]
    S, P = R["settings"], R["pages"]
    if not S: sys.exit("No Compare settings document yet (id compareSettings): nothing written")
    oldlist = {x["name"]: x for x in json.load(open("data/compare/_competitors.json"))["competitors"]} if os.path.exists("data/compare/_competitors.json") else {}
    for p in P:
        if p.get("status") != "live": continue
        f = f"data/compare/{p['slug']}.json"; old = json.load(open(f)) if os.path.exists(f) else {}
        json.dump(page(p, S, P, old), open(f, "w"), indent=1, ensure_ascii=False); print("->", f)
    comps = []
    for p in P:  # the switcher: every competitor, a page once one exists; local marks and hover settings kept
        o = oldlist.get(p["name"], {}); x = {"name": p["name"]}
        if p.get("status") == "live": x["page"] = f"compare-{p['slug']}.html"
        elif p.get("status") == "external": x["page"] = p.get("externalUrl")
        if o.get("logo") or p.get("logo"): x["logo"] = o.get("logo") or p["logo"]
        if o.get("hoverMono"): x["hoverMono"] = True
        comps.append(x)
    json.dump({"_note": "Written by fetch-compare.py from Sanity (competitorPage documents). Edit in Sanity, not here.", "competitors": comps},
              open("data/compare/_competitors.json", "w"), indent=1, ensure_ascii=False)
    print(len(comps), "competitors -> data/compare/_competitors.json")
