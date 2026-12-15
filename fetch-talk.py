"""Talk to our AI page data: the demo voices and the step-2 form fields, from the old site's Sanity (neepyjvo / production,
public CDN), the same documents /try-avoca reads (voice where isDemo, hubspotField). Writes data/talk.js (window.AVOCA_TALK).
Usage: python3 fetch-talk.py && python3 build-pages.py"""
import json, urllib.parse, urllib.request
Q = '''{
 "voices": *[_type == "voice" && isDemo == true] | order(demoOrder asc){name, "slug": slug.current, blurb, "img": thumbnail.asset->url, "audio": audioSample.asset->url, leadSource},
 "config": *[_type == "tryAvocaConfig"][0]{formId, leadSource, serviceType, company},
 "fields": *[_type == "hubspotField"] | order(order asc){name, fieldId, fieldType, required, placeholder, "options": options[]{label, value, featured}}
}'''
url = "https://neepyjvo.apicdn.sanity.io/v2024-01-01/data/query/production?" + urllib.parse.urlencode({"query": Q})
d = json.load(urllib.request.urlopen(url))["result"]
open("data/talk.js", "w").write("window.AVOCA_TALK = " + json.dumps(d, ensure_ascii=False) + ";\n")
print(len(d["voices"]), "voices,", len(d["fields"]), "fields -> data/talk.js")
