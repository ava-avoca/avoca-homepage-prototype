"""Builds data/careers-map.json: a dot grid in the shape of the lower 48 (Albers projection), for the careers team map.
Source outline: PublicaMundi us-states.json (public). Run: python3 make-us-map.py path/to/us-states.json"""
import json, math, sys

COLS = 64  # dots across the widest point
feats = [f for f in json.load(open(sys.argv[1]))["features"] if f["properties"]["name"] not in ("Alaska", "Hawaii", "Puerto Rico")]

def albers(lon, lat, lon0=-96, lat0=37.5, p1=29.5, p2=45.5):
    r = math.radians
    n = (math.sin(r(p1)) + math.sin(r(p2))) / 2
    c = math.cos(r(p1)) ** 2 + 2 * n * math.sin(r(p1))
    rho = lambda la: math.sqrt(c - 2 * n * math.sin(r(la))) / n
    t = n * r(lon - lon0)
    return rho(lat) * math.sin(t), rho(lat0) - rho(lat) * math.cos(t)

polys = []
for f in feats:
    g = f["geometry"]
    for poly in (g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]):
        polys.append([albers(*p) for p in poly[0]])
xs = [x for p in polys for x, _ in p]; ys = [y for p in polys for _, y in p]
x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
W, H = x1 - x0, y1 - y0

def inside(x, y, poly):
    c = False
    for i in range(len(poly)):
        (ax, ay), (bx, by) = poly[i], poly[i - 1]
        if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax: c = not c
    return c

step = W / COLS
dots = []
for j in range(int(H / step) + 1):
    for i in range(COLS + 1):
        x, y = x0 + (i + .5) * step, y1 - (j + .5) * step
        if any(inside(x, y, p) for p in polys):
            dots.append([round((x - x0) / W, 4), round((y1 - y) / H, 4)])

def place(lon, lat):
    x, y = albers(lon, lat)
    return [round((x - x0) / W, 4), round((y1 - y) / H, 4)]

json.dump({"aspect": round(W / H, 4), "dots": dots, "bounds": [x0, x1, y0, y1],
           "offices": {"nyc": place(-74.0, 40.71), "sb": place(-119.70, 34.42)}},
          open("data/careers-map.json", "w"), separators=(",", ":"))
print(len(dots), "dots, aspect", round(W / H, 3))
