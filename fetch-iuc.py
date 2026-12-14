"""Pulls the industry demos (Sanity "industryDemo" documents, project neepyjvo, public production dataset) into
data/iuc/<page slug>.json for build-pages.py: the "Industry-Specific Use Cases" section on each industry page.
One entry per demo shown, in section order (Call, Speed to Lead, Outbound, Coach AI). Hidden demos ("Show on the site"
off) are left out, so the section closes up around them.

  python3 fetch-iuc.py && python3 build-pages.py
  NO_SANITY=1 python3 build-pages.py      # offline: keeps the saved data/iuc files

Until the documents exist in Sanity it falls back to iuc-src/seed (Ava's demos, as seed-sanity.py would write them)
with the local MP3s, and says so."""
import glob, json, os, urllib.parse, urllib.request

Q = """*[_type == "industryDemo" && live != false && !(_id in path("drafts.**"))]{
  kind, tag, label, script, anonymous, "industry": industry->slug.current, "audio": audio.asset->url }"""
ORDER = ["call", "speedToLead", "outbound", "coach"]
# Sanity industry slug -> site page slug (data/industries.json)
PAGE = {"automotive": "auto", "home-improvement": "home-services", "restoration-services": "restoration"}
SEED_PAGE = {"Automotive": "auto", "Electrical": "electrical", "Energy": "energy", "Garage-Door": "garage-door",
             "Home-Improvement": "home-services", "HVAC": "hvac", "Junk-Removal": "junk-removal", "Movers": "movers",
             "Pest-Control": "pest-control", "Plumbing": "plumbing", "Restoration": "restoration", "Roofing": "roofing"}


def from_sanity():
    url = "https://neepyjvo.apicdn.sanity.io/v2024-01-01/data/query/production?query=" + urllib.parse.quote(Q)
    with urllib.request.urlopen(url, timeout=30) as r: rows = json.load(r)["result"]
    out = {}
    for d in rows:
        page = PAGE.get(d["industry"], d["industry"])
        out.setdefault(page, []).append({"kind": d["kind"], "tag": d["tag"], "label": d.get("label"),
                                         "audio": d.get("audio"), "data": json.loads(d["script"])})
    return out


def from_seed():
    out = {}
    for f in glob.glob("iuc-src/seed/*.json"):
        s = json.load(open(f)); page = SEED_PAGE.get(s["folder"])
        if not page: continue
        out.setdefault(page, []).append({"kind": s["kind"], "tag": s["tag"], "label": s.get("label"),
                                         "audio": f"assets/industry-demos/{page}-call.mp3" if s["kind"] == "call" else None,
                                         "data": s["data"]})
    return out


def main():
    try: out, src = from_sanity(), "Sanity"
    except Exception as e: out, src = {}, f"Sanity unreachable ({e})"
    if not out:
        out = from_seed(); src = f"{src if src != 'Sanity' else 'no industryDemo documents in Sanity yet'}: using iuc-src/seed"
    os.makedirs("data/iuc", exist_ok=True)
    for f in glob.glob("data/iuc/*.json"): os.remove(f)
    for page, demos in out.items():
        demos.sort(key=lambda d: ORDER.index(d["kind"]))
        json.dump(demos, open(f"data/iuc/{page}.json", "w"), separators=(",", ":"))
    print(f"fetch-iuc: {sum(map(len, out.values()))} demos for {len(out)} industry pages from {src}")


if __name__ == "__main__":
    main()
