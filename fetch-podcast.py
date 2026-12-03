"""Podcast page data: the "Trade Secrets: From the Ground Up" episodes from the old site's Sanity (neepyjvo / production,
public CDN), the same mediaItem docs /media reads (isTradeSecrets). Writes data/podcast.js (window.AVOCA_PODCAST).
Usage: python3 fetch-podcast.py && python3 build-pages.py"""
import json, re, urllib.parse, urllib.request
Q = '''*[_type == "mediaItem" && !(_id in path("drafts.**")) && isTradeSecrets == true] | order(episodeNumber asc){
 title, "slug": slug.current, tagline, summary, episodeNumber, guestName, publishedDate, duration,
 "company": featuredCustomer->title, youtubeId, muxPlaybackId, hoverMuxPlaybackId, links { youtube, spotify, "apple": podcast }
}'''
url = "https://neepyjvo.apicdn.sanity.io/v2024-01-01/data/query/production?" + urllib.parse.urlencode({"query": Q})
eps = json.load(urllib.request.urlopen(url))["result"]
for e in eps:  # "Episode 1 · Rescue Air & Plumbing" -> name "Rescue Air & Plumbing"
    e["name"] = re.sub(r"^Episode\s*\d+\s*[·:\-–]\s*", "", e.get("title") or "").strip()
# the show's channel pages (same as the current /media page)
show = {"youtube": "https://www.youtube.com/watch?v=Rs4B5M7Gvm8&list=PLrzlO6-XsHNcR7J-MZreVfFi5dbLWMqk6&index=6",
        "spotify": "https://open.spotify.com/episode/1kdj9dfaIedu2XLmTGZW50?si=7fb850e7ba224b6a",
        "apple": "https://podcasts.apple.com/us/podcast/trade-secrets-from-the-ground-up-stories-of/id1896316214"}
# platform icons (YouTube + Spotify from Font Awesome brands, Apple Podcasts from the current site), kept in data/podcast-icons.json
icons = json.load(open("data/podcast-icons.json"))
open("data/podcast.js", "w").write("window.AVOCA_PODCAST = " + json.dumps({"show": show, "episodes": eps, "icons": icons}, ensure_ascii=False) + ";\n")
print(len(eps), "episodes -> data/podcast.js")
