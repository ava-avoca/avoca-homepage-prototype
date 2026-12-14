"""After a build: lists HVAC words left on non-HVAC industry x product pages (page text, the hero animation and demo
module each page loads, and the why-card art). python3 ip-src/lint-trade.py [industry ...]"""
import glob, html, os, re, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HV = r"\b(furnace|furnaces|AC|A/C|air condition\w*|HVAC|Comfort Air|Comfort Club|Summit|heat pump|Trane|Carrier|cooling|heating|no heat|duct\w*|thermostat|Brody|comfortair\w*)\b"
ALLOW = {"energy": {"heating", "furnace", "furnaces", "no heat", "tune-up", "tune-ups", "heat pump"}, "home-services": {"heating", "cooling", "HVAC"}}
def text(h):
    h = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", h, flags=re.S)
    return html.unescape(re.sub(r"<[^>]+>", " ", h))
inds = sys.argv[1:] or sorted({re.match(r"industry-(.+)-(inbound|outbound|speed-to-lead|web-chat|simple-scheduler|human-in-the-loop|coach|direct-mail|google-lsa)\.html", os.path.basename(f)).group(1) for f in glob.glob("industry-*-*.html") if re.match(r"industry-(.+)-(inbound|outbound|speed-to-lead|web-chat|simple-scheduler|human-in-the-loop|coach|direct-mail|google-lsa)\.html", os.path.basename(f))})
for ind in inds:
    if ind == "hvac": continue
    for f in sorted(glob.glob(f"industry-{ind}-*.html")):
        h = open(f).read(); hits = {}
        main = h.split("<main", 1)[-1].split("</main>", 1)[0]  # the page's own content: not the shared nav, footer or the use-case demos (Ava's)
        main = re.sub(r'<section class="iuc.*?</section>', " ", main, flags=re.S)
        srcs = {"page": text(main)}
        for u in re.findall(r'(?:data-src|src)="(assets/[^"?]+\.html)', h):
            if os.path.exists(u): srcs[u] = re.sub(r'<!--.*?-->|/\*.*?\*/|src="[^"]*"', " ", open(u).read(), flags=re.S)  # not comments or file names
        for k, s in srcs.items():
            for m in re.finditer(HV, s, flags=re.I):
                w = m.group(0)
                if w.lower() in {a.lower() for a in ALLOW.get(ind, set())}: continue
                if k != "page" and w in ("AC",) and not re.search(r"[>'\"`\s]AC[\s<'\"`.,]", s[max(0, m.start() - 1):m.end() + 1]): continue
                hits.setdefault(k, set()).add(w)
        if hits: print(f, {k: sorted(v) for k, v in hits.items()})
