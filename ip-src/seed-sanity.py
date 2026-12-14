"""Seeds Sanity (project neepyjvo / production) with the industry x product pages in data/ip/seed: one published
industryProductPage document per trade and product (ids industryProductPage-<industry>-<product>). Rerunning replaces
them with the seed copy, so run it once, then let editors own the copy in the Studio.

Needs the Studio schema (sanity/schemaTypes/industryProductPage.ts, deployed with the website Studio) and a write token:
  SANITY_WRITE_TOKEN=... python3 ip-src/seed-sanity.py     (or SANITY_WRITE_TOKEN in .env.local)
  python3 ip-src/seed-sanity.py --dry                      (print what it would write)
"""
import glob, json, os, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from shape import to_doc
PROJECT, DATASET, API = "neepyjvo", "production", "v2024-01-01"

def token():
    t = os.environ.get("SANITY_WRITE_TOKEN"); env = os.path.join(HERE, "..", ".env.local")
    if not t and os.path.exists(env):
        for line in open(env):
            if line.startswith("SANITY_WRITE_TOKEN="): t = line.split("=", 1)[1].strip().strip('"')
    if not t: sys.exit("seed-sanity: set SANITY_WRITE_TOKEN (an Editor token for project neepyjvo)")
    return t

def main():
    docs = []
    for f in sorted(glob.glob(os.path.join(HERE, "..", "data", "ip", "seed", "*.json"))):
        D = json.load(open(f))
        for prod, o in D["pages"].items(): docs.append(to_doc(D["industry"], prod, o, D.get("business")))
    if "--dry" in sys.argv:
        for d in docs: print(d["_id"], "|", " ".join(d["heroTitle"]))
        return print(f"{len(docs)} documents (dry run)")
    tok = token()
    for i in range(0, len(docs), 20):
        req = urllib.request.Request(f"https://{PROJECT}.api.sanity.io/{API}/data/mutate/{DATASET}", method="POST",
                                     data=json.dumps({"mutations": [{"createOrReplace": d} for d in docs[i:i + 20]]}).encode(),
                                     headers={"Authorization": f"Bearer {tok}", "Content-Type": "application/json"})
        urllib.request.urlopen(req).read()
    print(f"seeded {len(docs)} industry x product pages")

if __name__ == "__main__":
    main()
