"""Pulls Avoca's open roles from the public Ashby job board into data/careers-roles.json.
Run it, then python3 build-pages.py, to refresh the Open roles list on careers.html."""
import json, urllib.request

URL = "https://api.ashbyhq.com/posting-api/job-board/avoca"
req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0"})
jobs = json.load(urllib.request.urlopen(req, timeout=20)).get("jobs", [])
roles = [{
    "title": j["title"].strip(),
    "department": (j.get("department") or "Other").strip(),
    "location": (j.get("location") or "").strip(),
    "url": j["jobUrl"],
} for j in jobs if j.get("isListed", True)]
json.dump(roles, open("data/careers-roles.json", "w"), indent=2)
print(f"wrote {len(roles)} roles to data/careers-roles.json")
