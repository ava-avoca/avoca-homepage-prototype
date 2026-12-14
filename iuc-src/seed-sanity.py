"""Seeds Sanity (project neepyjvo / production) with the industry demos: one published "industryDemo" document per demo
in seed/ (made by make-players.mjs from Ava's files), plus the call MP3s as file assets. Safe to rerun: documents have
stable ids (industryDemo-<industry slug>-<kind>), so a rerun replaces them with what's in seed/ and the editors' changes
to those documents are lost. Run it once to load the content, then let editors own it in the Studio.

Needs the Studio schema (avoca-next apps/website/src/sanity/schemas/documents/industryDemo.ts) and a write token:
  SANITY_WRITE_TOKEN=... python3 seed-sanity.py            (or put SANITY_WRITE_TOKEN in ../.env.local)
  python3 seed-sanity.py --dry                             (print what it would write)
"""
import glob, json, os, sys, urllib.parse, urllib.request

PROJECT, DATASET, API = "neepyjvo", "production", "v2024-01-01"
HERE = os.path.dirname(os.path.abspath(__file__))
AUDIO = os.path.join(HERE, "..", "assets", "industry-demos")

# Ava's folder -> the industry document it belongs to (slug in Sanity; site page slug for the local MP3 name)
INDUSTRY = {
    "Automotive": ("0bfa7860-43ec-4c84-a45a-c935d5af9aa3", "automotive", "auto"),
    "Dealership-Service": ("7996526b-16fb-454f-8839-abdd66facfda", "dealership-service", None),
    "Electrical": ("7JxfEgE2J7il3AIfZSMGuz", "electrical", "electrical"),
    "Energy": ("d442d3f4-bdef-4b9a-a425-84fd1b839e40", "energy", "energy"),
    "Garage-Door": ("7JxfEgE2J7il3AIfZSMH0H", "garage-door", "garage-door"),
    "Home-Improvement": ("83c7ccdc-f81c-4977-80d2-a480b8bbc38f", "home-improvement", "home-services"),
    "HVAC": ("7JxfEgE2J7il3AIfZSMH5Z", "hvac", "hvac"),
    "Junk-Removal": ("dff4ddbe-6e41-4a96-9a7d-6950c5bc1e29", "junk-removal", "junk-removal"),
    "Movers": ("9bd535a6-dc9f-40a5-97a9-4e6a170de121", "movers", "movers"),
    "Pest-Control": ("7JxfEgE2J7il3AIfZSMHG9", "pest-control", "pest-control"),
    "Plumbing": ("7JxfEgE2J7il3AIfZSMHLR", "plumbing", "plumbing"),
    "Restoration": ("f4a40a0a-de31-4709-87e0-5502746ffea0", "restoration-services", "restoration"),
    "Roofing": ("7JxfEgE2J7il3AIfZSMHW1", "roofing", "roofing"),
}
# cleared only without the customer's name (Ava's README): never name or credit the business
ANONYMOUS = {"Restoration", "Roofing", "Pest-Control", "Home-Improvement"}


def token():
    t = os.environ.get("SANITY_WRITE_TOKEN")
    env = os.path.join(HERE, "..", ".env.local")
    if not t and os.path.exists(env):
        for line in open(env):
            if line.startswith("SANITY_WRITE_TOKEN="): t = line.split("=", 1)[1].strip().strip('"')
    if not t: sys.exit("seed-sanity: set SANITY_WRITE_TOKEN (an Editor token for project neepyjvo)")
    return t


def call(path, body, tok, ctype="application/json"):
    req = urllib.request.Request(f"https://{PROJECT}.api.sanity.io/{API}/{path}", data=body, method="POST",
                                 headers={"Authorization": f"Bearer {tok}", "Content-Type": ctype})
    with urllib.request.urlopen(req) as r: return json.load(r)


def main():
    dry = "--dry" in sys.argv
    tok = None if dry else token()
    docs = []
    for f in sorted(glob.glob(os.path.join(HERE, "seed", "*.json"))):
        s = json.load(open(f)); ind_id, ind_slug, site = INDUSTRY[s["folder"]]
        doc = {"_id": f"industryDemo-{ind_slug}-{s['kind']}", "_type": "industryDemo",
               "industry": {"_type": "reference", "_ref": ind_id}, "kind": s["kind"], "live": True, "tag": s["tag"],
               "illustrative": s["illustrative"], "script": json.dumps(s["data"], separators=(",", ":"))}
        if s.get("label"): doc["label"] = s["label"]
        if s["kind"] == "call":
            doc["anonymous"] = s["folder"] in ANONYMOUS
            mp3 = os.path.join(AUDIO, f"{site}-call.mp3")
            name = f"{ind_slug}-call.mp3"  # never the business name
            if dry: doc["audio"] = f"<upload {os.path.relpath(mp3, HERE)} as {name}>"
            else:
                a = call(f"assets/files/{DATASET}?filename={urllib.parse.quote(name)}", open(mp3, "rb").read(), tok, "audio/mpeg")
                doc["audio"] = {"_type": "file", "asset": {"_type": "reference", "_ref": a["document"]["_id"]}}
        docs.append(doc)
    if dry:
        for d in docs: print(d["_id"], "|", d["tag"], "|", d.get("audio", ""))
        return print(f"{len(docs)} documents (dry run)")
    for i in range(0, len(docs), 10):
        call(f"data/mutate/{DATASET}", json.dumps({"mutations": [{"createOrReplace": d} for d in docs[i:i + 10]]}).encode(), tok)
    print(f"seeded {len(docs)} industry demos")


if __name__ == "__main__":
    main()
