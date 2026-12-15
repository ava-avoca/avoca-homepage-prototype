"""Events page data: the public events from the old site's Sanity (neepyjvo / production, public CDN), with the same filters
the live /events page uses (no internal / kickoff / PE dinner titles, nothing flagged "for a new vertical").
Writes data/events.js (window.AVOCA_EVENTS).
Usage: python3 fetch-events.py && python3 build-pages.py"""
import json, re, urllib.parse, urllib.request
Q = '''*[_type == "event" && !(title match "*internal*") && !(title match "*kickoff*") && !(title match "*PE dinner*")
  && forNewVertical != true && defined(startDate)] | order(startDate asc){
 title, "slug": slug.current, eventType, startDate, endDate, dateRange, location, registrationUrl,
 "thumb": thumbnail.asset->url, "summary": seo.metaDescription
}'''
url = "https://neepyjvo.apicdn.sanity.io/v2024-01-01/data/query/production?" + urllib.parse.urlencode({"query": Q})
evs = json.load(urllib.request.urlopen(url))["result"]
for e in evs:
    e["year"] = int(e["startDate"][:4])
    e["name"] = re.split(r"\s+[—–]\s+", e["title"])[0].strip()  # "Nexstar Regional — Augusta, GA" -> "Nexstar Regional"
    if e.get("location") in ("TBD", None):
        e["location"] = None
# hand-added tiles (not in the CMS): shown first in their year's strip; "video" loops as the background media
# Golf trip details (Dec 14, Ava from #event-brianharman-austin-nov9-10): invite-only for customers + prospects, so a recap tile with no register link
EXTRA = [{"title": "Avoca x Harman Golf", "name": "Avoca x Harman Golf", "slug": "golf-trip", "year": 2026, "local": True,
          "eventType": "Meetup", "startDate": "2026-11-09T00:00:00.000Z", "endDate": "2026-11-10T00:00:00.000Z",
          "dateRange": "Nov 9–10, 2026", "location": "Omni Barton Creek Resort, Austin, TX",
          "summary": "Two rounds at Omni Barton Creek with PGA Tour pro Brian Harman and the operators we work with, plus dinner and shop talk.",
          "thumb": "assets/events/golf-trip-thumb.jpg", "poster": "assets/events/golf-trip.jpg", "video": "assets/events/golf-trip.mp4", "recap": "assets/events/golf-trip.mp4"}]  # the background loop (muted) and the recap (with sound) share one file
evs = EXTRA + evs
open("data/events.js", "w").write("window.AVOCA_EVENTS = " + json.dumps({"events": evs}, ensure_ascii=False) + ";\n")
print(len(evs), "events ->", "data/events.js", sorted({e["year"] for e in evs}))
