"""Fetches the published blog posts from the old site's Sanity project (neepyjvo / production, public CDN, no token) into data/blog-raw.json.
Portable-text bodies are kept raw; the next step (extract-blog.py, not written yet) turns them into HTML + a TOC for blog.html / blog-post.html.
Usage: python3 fetch-blog.py"""
import json, urllib.parse, urllib.request
Q = '''*[_type=="blogPost" && defined(thumbnail) && seoOnly != true && isPodcast != true] | order(publishedDate desc){
 _id,title,"slug":slug.current,excerpt,featured,publishedDate,primaryCategory,tags,
 "img":thumbnail.asset->url,"imgDim":thumbnail.asset->metadata.dimensions{width,height},
 "authors":authors[]->{fullName,role,linkedin,"slug":slug.current,"headshot":headshot.asset->url},
 body, youtubeId,
 "readingTimeMinutes": select(defined(body) && length(pt::text(body)) > 0 => round(length(pt::text(body)) / 1000.0 + 0.5), null)
}'''
url = "https://neepyjvo.apicdn.sanity.io/v2024-01-01/data/query/production?" + urllib.parse.urlencode({"query": Q})
posts = json.load(urllib.request.urlopen(url))["result"]
json.dump(posts, open("data/blog-raw.json", "w"), indent=1, ensure_ascii=False)
print(len(posts), "posts -> data/blog-raw.json")
