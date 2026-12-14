"""Pulls the industry x product pages (Sanity "industryProductPage" documents, project neepyjvo, public production
dataset) into data/ip/<industry>.json for build-pages.py (industry-<trade>-<product>.html). Hidden pages ("Show on the
site" off) are left out. Schema: sanity/schemaTypes/industryProductPage.ts.

  python3 fetch-ip.py && python3 build-pages.py
  NO_SANITY=1 python3 build-pages.py      # offline: keeps the saved data/ip files

Until the documents exist in Sanity the build reads data/ip/seed (the first drafts; ip-src/seed-sanity.py loads them),
and this script says so."""
import json, os, sys, urllib.parse, urllib.request
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "ip-src"))
from shape import from_doc

Q = '*[_type == "industryProductPage" && live != false && !(_id in path("drafts.**"))]'

def main():
    url = "https://neepyjvo.apicdn.sanity.io/v2024-01-01/data/query/production?query=" + urllib.parse.quote(Q)
    try:
        with urllib.request.urlopen(url, timeout=30) as r: rows = json.load(r)["result"]
    except Exception as e: return print(f"fetch-ip: Sanity unreachable ({e}): using data/ip as saved, else data/ip/seed")
    if not rows: return print("fetch-ip: no industryProductPage documents in Sanity yet: using data/ip/seed")
    out = {}
    for d in rows:
        D = out.setdefault(d["industry"], {"industry": d["industry"], "pages": {}})
        D["pages"][d["product"]] = from_doc(d)
        if d.get("business"): D["business"] = d["business"]
    for ind, D in out.items(): json.dump(D, open(f"data/ip/{ind}.json", "w"), ensure_ascii=False, indent=1)
    print(f"fetch-ip: {len(rows)} pages for {len(out)} industries from Sanity")

if __name__ == "__main__":
    main()
