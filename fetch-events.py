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
# PLACEHOLDER copy on Golf Trip (type, date, location, summary, register link): dummy values to preview the layout; replace before publishing
EXTRA = [{"title": "Golf Trip", "name": "Golf Trip", "slug": "golf-trip", "year": 2026, "local": True, "placeholder": True,
          "eventType": "Sponsorship", "startDate": "2026-10-14T00:00:00.000Z", "endDate": "2026-10-15T00:00:00.000Z",
          "dateRange": "Oct 14–15, 2026", "location": "Austin, TX", "registrationUrl": "#",
          "summary": "Two days on the course with Brian Harman and the operators we work with. Golf, dinner and shop talk.",
          "thumb": "assets/events/golf-trip-thumb.jpg", "poster": "assets/events/golf-trip.jpg", "video": "assets/events/golf-trip.mp4", "recap": "assets/events/golf-trip.mp4"}]  # the background loop (muted) and the recap (with sound) share one file
evs = EXTRA + evs
open("data/events.js", "w").write("window.AVOCA_EVENTS = " + json.dumps({"events": evs}, ensure_ascii=False) + ";\n")
print(len(evs), "events ->", "data/events.js", sorted({e["year"] for e in evs}))
