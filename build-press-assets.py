"""Builds the press kit logo files in assets/press/ from the two source vectors (assets/logo-icon.svg, assets/logo-wordmark.svg):
three logos (lockup, mark, wordmark) x four colours (navy, blue, white, black), each as SVG, EPS and a transparent PNG,
plus avoca-logos.zip with all of them. PNGs are rendered with headless Chrome (puppeteer-core; point PUPPETEER_CORE at it if node can't find it).
Re-run after changing a source vector: python3 build-press-assets.py"""
import os, re, subprocess, zipfile, json

OUT = "assets/press"
os.makedirs(OUT, exist_ok=True)

def paths(f):
    s = open(f).read()
    vb = [float(x) for x in re.search(r'viewBox="([^"]+)"', s).group(1).split()]
    return vb[2], vb[3], re.findall(r'<path d="([^"]+)"', s)

IW, IH, ICON = paths("assets/logo-icon.svg")
WW, WH, WORD = paths("assets/logo-wordmark.svg")
GAP = 8  # same gap as the site nav's lockup
LOGOS = {
    "lockup": (IW + GAP + WW, IH, [(0, 0, ICON), (IW + GAP, (IH - WH) / 2, WORD)]),
    "mark": (IW, IH, [(0, 0, ICON)]),
    "wordmark": (WW, WH, [(0, 0, WORD)]),
}
# a hair of margin all round: the mark's curves overshoot its source viewBox slightly
PAD = 0.5
LOGOS = {k: (w + 2 * PAD, h + 2 * PAD, [(dx + PAD, dy + PAD, ds) for dx, dy, ds in parts]) for k, (w, h, parts) in LOGOS.items()}
COLORS = {"navy": "#0D204F", "blue": "#0072CE", "white": "#FFFFFF"}  # never a black version
PNG_W = {"lockup": 2400, "mark": 1200, "wordmark": 2400}

def svg(name, color):
    w, h, parts = LOGOS[name]
    body = "".join(f'<g transform="translate({dx:g} {dy:g})">' + "".join(f'<path d="{d}"/>' for d in ds) + "</g>" for dx, dy, ds in parts)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w:.2f}" height="{h:.2f}" viewBox="0 0 {w:.4f} {h:.4f}">'
            f'<title>Avoca {name}</title><g fill="{color}">{body}</g></svg>\n')

# ---- SVG path data -> PostScript (the sources only use absolute M L H V C Z) ----
TOK = re.compile(r"[MLHVCZmlhvcz]|-?\d*\.?\d+(?:e-?\d+)?")
def ps_path(d, dx, dy):
    t = TOK.findall(d); i = 0; out = []; cx = cy = 0; cmd = None
    def n():
        nonlocal i; i += 1; return float(t[i - 1])
    while i < len(t):
        if t[i].isalpha():
            cmd = t[i]; i += 1
            if cmd in "Zz": out.append("closepath"); continue
        if cmd == "M": cx, cy = n(), n(); out.append(f"{cx+dx:.4f} {cy+dy:.4f} moveto"); cmd = "L"
        elif cmd == "L": cx, cy = n(), n(); out.append(f"{cx+dx:.4f} {cy+dy:.4f} lineto")
        elif cmd == "H": cx = n(); out.append(f"{cx+dx:.4f} {cy+dy:.4f} lineto")
        elif cmd == "V": cy = n(); out.append(f"{cx+dx:.4f} {cy+dy:.4f} lineto")
        elif cmd == "C":
            a = [n() for _ in range(6)]; cx, cy = a[4], a[5]
            out.append(" ".join(f"{a[k]+(dx if k % 2 == 0 else dy):.4f}" for k in range(6)) + " curveto")
        else: raise ValueError(f"unsupported path command {cmd} (convert it in the source SVG)")
    return "\n".join(out)

def eps(name, color):
    w, h, parts = LOGOS[name]
    S = 6  # 1 source unit = 6pt, so the lockup is about 10 inches wide
    r, g, b = (int(color[k:k + 2], 16) / 255 for k in (1, 3, 5))
    body = "\n".join(ps_path(d, dx, dy) + "\nfill" for dx, dy, ds in parts for d in ds)
    return (f"%!PS-Adobe-3.0 EPSF-3.0\n%%BoundingBox: 0 0 {int(w*S+.999)} {int(h*S+.999)}\n%%HiResBoundingBox: 0 0 {w*S:.3f} {h*S:.3f}\n"
            f"%%Title: Avoca {name} ({color})\n%%Creator: build-press-assets.py\n%%EndComments\n"
            f"gsave\n0 {h*S:.4f} translate\n{S} {-S} scale\n{r:.4f} {g:.4f} {b:.4f} setrgbcolor\nnewpath\n{body}\ngrestore\nshowpage\n%%EOF\n")

files = []
for name in LOGOS:
    for c, hexv in COLORS.items():
        base = f"{OUT}/avoca-{name}-{c}"
        open(base + ".svg", "w").write(svg(name, hexv))
        open(base + ".eps", "w").write(eps(name, hexv))
        files += [base + ".svg", base + ".eps", base + ".png"]

# ---- shaded logos (Figma "Avoca Branding" avoca-logo/shaded/*): the mark's three outer petals fade toward navy.
# Sources are cleaned Figma exports in assets/press/src/shaded-{light,brand,dark}.svg. Each becomes a lockup and a mark.
SHADED = {"navy": "dark", "blue": "brand", "white": "light"}   # colourway name on the page -> Figma variant
SPAD = 4
def _named(c): return {"white": "#FFFFFF", "black": "#000000"}.get(c.lower(), c)
def shaded_parts(src):
    s = open(src).read()
    grads = {m.group(1): (tuple(float(m.group(k)) for k in (2, 3, 4, 5)), [_named(c) for c in re.findall(r'stop-color="([^"]+)"', m.group(6))])
             for m in re.finditer(r'<linearGradient id="([^"]+)" x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"[^>]*>(.*?)</linearGradient>', s, re.S)}
    icon_end = s.index('<g id="wordmark')
    paths = [(m.start() < icon_end, m.group(1), m.group(2)) for m in re.finditer(r'<path\b[^>]*?\sd="([^"]+)"[^>]*?fill="([^"]+)"', s)]
    return s, grads, paths
for c, v in SHADED.items():
    s, grads, paths = shaded_parts(f"{OUT}/src/shaded-{v}.svg")
    defs = s[s.index("<defs>"):s.index("</defs>") + 7]
    for name, w in (("lockup", 815.16), ("mark", 208.65)):
        keep = [p for p in paths if name == "lockup" or p[0]]
        W, H = w + 2 * SPAD, 202.99 + 2 * SPAD
        tx, ty = SPAD, SPAD - 16.5
        body = "".join(f'<path d="{d}" fill="{f}"/>' for _, d, f in keep)
        base = f"{OUT}/avoca-{name}-shaded-{c}"
        open(base + ".svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W:.2f}" height="{H:.2f}" viewBox="0 0 {W:.2f} {H:.2f}"><title>Avoca {name}, shaded</title>'
                                       f'<g transform="translate({tx} {ty})">{body}</g>{defs}</svg>\n')
        # EPS: solid shapes fill; gradient shapes clip to the shape and paint an axial shading (PostScript level 3 shfill)
        S = 0.75
        ops = []
        for _, d, f in keep:
            pth = ps_path(d, tx, ty)
            if f.startswith("url("):
                (x1, y1, x2, y2), (c0, c1) = grads[f[5:-1]]
                rgb = lambda h: " ".join(f"{int(h[k:k + 2], 16) / 255:.4f}" for k in (1, 3, 5))
                ops.append(f"gsave\nnewpath\n{pth}\nclip\n<< /ShadingType 2 /ColorSpace /DeviceRGB /Coords [{x1+tx:.3f} {y1+ty:.3f} {x2+tx:.3f} {y2+ty:.3f}] "
                           f"/Function << /FunctionType 2 /Domain [0 1] /C0 [{rgb(c0)}] /C1 [{rgb(c1)}] /N 1 >> /Extend [true true] >> shfill\ngrestore")
            else:
                h = _named(f)
                ops.append(f"{int(h[1:3],16)/255:.4f} {int(h[3:5],16)/255:.4f} {int(h[5:7],16)/255:.4f} setrgbcolor\nnewpath\n{pth}\nfill")
        open(base + ".eps", "w").write(
            f"%!PS-Adobe-3.0 EPSF-3.0\n%%BoundingBox: 0 0 {int(W*S+.999)} {int(H*S+.999)}\n%%HiResBoundingBox: 0 0 {W*S:.3f} {H*S:.3f}\n%%LanguageLevel: 3\n"
            f"%%Title: Avoca {name}, shaded ({c})\n%%Creator: build-press-assets.py\n%%EndComments\ngsave\n0 {H*S:.4f} translate\n{S} {-S} scale\n" + "\n".join(ops) + "\ngrestore\nshowpage\n%%EOF\n")
        files += [base + ".svg", base + ".eps", base + ".png"]
        PNG_W[f"{name}-shaded"] = PNG_W[name]
        LOGOS[f"{name}-shaded"] = (W, H, [])

# ---- PNGs: render each SVG at print size on a transparent ground ----
jobs = [{"svg": os.path.abspath(f"{OUT}/avoca-{n}-{c}.svg"), "png": os.path.abspath(f"{OUT}/avoca-{n}-{c}.png"),
         "w": PNG_W[n], "h": round(PNG_W[n] * LOGOS[n][1] / LOGOS[n][0])} for n in LOGOS for c in (SHADED if n.endswith("-shaded") else COLORS)]
js = """const p=require(process.env.PUPPETEER_CORE||'puppeteer-core'),fs=require('fs');(async()=>{const b=await p.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});const pg=await b.newPage();
for(const j of JSON.parse(process.argv[1])){await pg.setViewport({width:j.w,height:j.h});const s=fs.readFileSync(j.svg,'utf8').replace(/width="[^"]+" height="[^"]+"/,`width="${j.w}" height="${j.h}"`);
await pg.setContent(`<html><body style="margin:0;background:transparent">${s}</body></html>`);await pg.screenshot({path:j.png,omitBackground:true,clip:{x:0,y:0,width:j.w,height:j.h}});}await b.close()})();"""
env = dict(os.environ)  # set PUPPETEER_CORE=/path/to/node_modules/puppeteer-core if it is not installed where node can find it
subprocess.run(["node", "-e", js, json.dumps(jobs)], check=True, env=env)

with zipfile.ZipFile(f"{OUT}/avoca-logos.zip", "w", zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(f, "avoca-logos/" + f.split(".")[-1] + "/" + os.path.basename(f))
# one zip per logo + colourway (PNG, SVG, EPS), for each tile's "Download all"
os.makedirs(f"{OUT}/sets", exist_ok=True)
stems = sorted({os.path.basename(f).rsplit(".", 1)[0] for f in files})
for st in stems:
    with zipfile.ZipFile(f"{OUT}/sets/{st}.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for f in files:
            if os.path.basename(f).rsplit(".", 1)[0] == st: z.write(f, f"{st}/" + os.path.basename(f))
print(f"built {len(files)} logo files + {OUT}/avoca-logos.zip + {len(stems)} per-logo zips")
