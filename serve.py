import sys
# Local dev server: every request revalidates (edits show on refresh), unchanged files come back as 304s.
# POST /__tokens {"--fs-h1": "60px", ...} writes those values into tokens.css (used by the Tweak panel / styles page).
import http.server, functools, json, re, os, hashlib, urllib.request, urllib.error
ROOT = os.path.dirname(os.path.abspath(__file__))
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # no-cache = always check with the server, but reuse the cached copy on 304 (edits still show on refresh;
        # images / video aren't re-downloaded and re-decoded on every reload, which caused logo pop-in)
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()
    def do_GET(self):
        route = self.path.split("?")[0]
        if route != "/" and not os.path.splitext(route)[1] and os.path.isfile(os.path.join(ROOT, route.strip("/") + ".html")):
            q = self.path.partition("?")[2]; route = route.rstrip("/") + ".html"; self.path = route + ("?" + q if q else "")  # cleanUrls, as on Vercel
        dst = rewrite(route)  # vercel.json rewrites (/blog/<slug>, /industries/<slug>, ...), so live URLs work locally too
        if dst:
            q = self.path.partition("?")[2]
            self.path = dst + ".html" + ("?" + q if q else ""); route = dst + ".html"
        if route == "/__voices":
            return self.voices()
        if route == "/__reload":
            return self.send_json(200, stamps())
        if (route.endswith(".html") or route.endswith("/")) and "edit" not in self.path.partition("?")[2]:
            return self.html_live(route)
        return super().do_GET()
    def html_live(self, route):
        # local only: HTML is served with a small live-reload script added (the files on disk and the deploy stay untouched)
        path = os.path.join(ROOT, route.lstrip("/") + ("index.html" if route.endswith("/") else ""))
        if not os.path.realpath(path).startswith(ROOT) or not os.path.isfile(path):
            return super().do_GET()
        src = open(path, "rb").read()
        i = src.rfind(b"</body>")
        src = src[:i] + LIVE + src[i:] if i >= 0 else src + LIVE
        self.send_response(200); self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(src))); self.end_headers(); self.wfile.write(src)
    def do_POST(self):
        # (Dec 15) Talk to our AI: same hand-off as api/_avoca-forward.js on Vercel (the live site's routes place the call)
        if self.path in ("/api/demo-call", "/api/try-avoca-lead", "/api/hubspot-try-ai-sync", "/api/hubspot-fallback-lead"):
            import urllib.request, urllib.error
            body = self.rfile.read(int(self.headers.get("Content-Length", 0)) or 0) or b"{}"
            req = urllib.request.Request("https://www.avoca.ai" + self.path, data=body, method="POST", headers={"Content-Type": "application/json", **{k: v for k, v in (("User-Agent", self.headers.get("User-Agent")), ("Referer", self.headers.get("Referer"))) if v}})
            try:
                with urllib.request.urlopen(req, timeout=30) as r: code, out = r.status, r.read()
            except urllib.error.HTTPError as e: code, out = e.code, e.read()
            except Exception: code, out = 502, b'{"error":"We couldn\'t reach the call service. Try again."}'
            # (Dec 15) call log: what the page sent and what avoca.ai answered (its demo-call reply includes the upstream place-call answer)
            import sys, time
            sys.stderr.write("\n[call-log %s] %s → avoca.ai %s\n  sent: %s\n  got:  %s\n" % (time.strftime("%H:%M:%S"), self.path, code, body.decode("utf-8", "replace"), out.decode("utf-8", "replace")[:4000])); sys.stderr.flush()
            self.send_response(code); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(out))); self.end_headers(); self.wfile.write(out)
            return
        if self.path == "/__tts":
            return self.tts()
        if self.path == "/__layout":
            return self.save_layout()
        if self.path == "/__copy":
            return self.save_copy()
        if self.path == "/__decide":
            return self.save_decide()
        if self.path != "/__tokens":
            return self.send_error(404)
        try:
            edits = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
            path = os.path.join(ROOT, "tokens.css")
            src = open(path).read(); done = []
            for name, value in edits.items():
                if not re.fullmatch(r"--[\w-]+", name) or not isinstance(value, str) or re.search(r"[;{}]", value):
                    continue
                src, n = re.subn(r"(%s\s*:\s*)[^;]+;" % re.escape(name), lambda m: m.group(1) + value.strip() + ";", src, count=1)
                if n: done.append(name)
            open(path, "w").write(src)
            body = json.dumps({"saved": done}).encode()
            self.send_response(200); self.send_header("Content-Type", "application/json"); self.end_headers(); self.wfile.write(body)
        except Exception as e:
            self.send_error(400, str(e))
    def save_decide(self):
        # POST /__decide {at, decisions: [...]} → data/ui-decisions.json (styles page › Components › Drift; Claude watches this file)
        try:
            r = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
            if not isinstance(r.get("decisions"), list): return self.send_error(400, "no decisions")
            json.dump(r, open(os.path.join(ROOT, "data/ui-decisions.json"), "w"), indent=1)
            self.send_response(200); self.send_header("Content-Type", "application/json"); self.end_headers(); self.wfile.write(b'{"ok":true}')
        except Exception as e:
            self.send_error(400, str(e))
    def save_layout(self):
        # POST /__layout {selector, media, bucket, props} → layout.json (source) → layout.css (loaded by every page)
        try:
            r = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
            sel, media, props = r.get("selector", ""), r.get("media", ""), r.get("props", {})
            bad = lambda v: not isinstance(v, str) or re.search(r"[;{}<>]", v)
            if bad(sel) or bad(media) or not isinstance(props, dict) or any(bad(k) or bad(v) for k, v in props.items()):
                return self.send_error(400, "bad rule")
            jpath, cpath = os.path.join(ROOT, "layout.json"), os.path.join(ROOT, "layout.css")
            data = json.load(open(jpath)) if os.path.exists(jpath) else {}
            data[media + " | " + sel] = {"media": media, "selector": sel, "props": props}
            json.dump(data, open(jpath, "w"), indent=2)
            out = ["/* Generated by the photo layout editor (right-click a photo, local server). Edit layout.json, not this file. */"]
            for v in data.values():
                decl = " ".join(f"{k}: {x} !important;" for k, x in v["props"].items())
                out.append(f"@media {v['media']} {{ {v['selector']} {{ {decl} }} }}")
            open(cpath, "w").write("\n".join(out) + "\n")
            self.send_response(200); self.send_header("Content-Type", "application/json"); self.end_headers(); self.wfile.write(b'{"ok":true}')
        except Exception as e:
            self.send_error(400, str(e))
    def save_copy(self):
        # POST /__copy {file: "data/compare/<slug>.json", edits: [{old, new, n}], deletes: [{old, n}]} → swaps the n-th occurrence of each string
        # value in that copy file (text-level, so the file's hand formatting survives), then rebuilds the pages. Used by edit.js (?edit).
        import subprocess
        try:
            r = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
            rel = r.get("file", "")
            if not re.fullmatch(r"data/[\w/-]+\.json", rel) or ".." in rel: return self.send_json(400, {"error": "bad file"})
            if rel.startswith("data/compare/"):  # fetched from Sanity on every build: an edit here would be overwritten
                return self.send_json(409, {"error": "Competitor pages are edited in Sanity (Pages > Competitor), not here"})
            path = os.path.join(ROOT, rel); src = open(path).read(); done = 0
            for e in r.get("edits", []):
                old, new, n = e.get("old"), e.get("new"), int(e.get("n", 0))
                if not isinstance(old, str) or not isinstance(new, str): continue
                needle, at = json.dumps(old, ensure_ascii=False), -1
                for _ in range(n + 1):
                    at = src.find(needle, at + 1)
                    if at < 0: break
                if at < 0: continue
                src = src[:at] + json.dumps(new.strip(), ensure_ascii=False) + src[at + len(needle):]; done += 1
            dels = [d for d in r.get("deletes", []) if isinstance(d.get("old"), str)]
            if dels:  # structural deletes (edit mode's ×): remove the item each field belongs to, then write back in the file's layout
                import copyfmt
                data = json.loads(src)
                # last-to-first per string so earlier deletes don't shift the occurrence index of later ones
                for d in sorted(dels, key=lambda d: (d["old"], -int(d.get("n", 0)))):
                    done += bool(copyfmt.delete(data, d["old"], int(d.get("n", 0))))
                src = copyfmt.dumps(data) + "\n"
            json.loads(src)  # never write a broken file
            open(path, "w").write(src)
            out = subprocess.run([sys.executable, "build-pages.py"], cwd=ROOT, capture_output=True, text=True, timeout=120)
            if out.returncode: return self.send_json(500, {"error": out.stderr[-400:]})
            self.send_json(200, {"saved": done})
        except Exception as e:
            self.send_json(500, {"error": str(e)})
    # ---------- ElevenLabs (key from .env.local, never sent to the browser) ----------
    def el_key(self):
        for name in (".env.local", ".env"):
            path = os.path.join(ROOT, name)
            if os.path.exists(path):
                for line in open(path):
                    m = re.match(r"\s*ELEVENLABS_API_KEY\s*=\s*['\"]?([^'\"\s]+)", line)
                    if m: return m.group(1)
        return os.environ.get("ELEVENLABS_API_KEY")
    def send_json(self, code, obj):
        body = json.dumps(obj).encode()
        self.send_response(code); self.send_header("Content-Type", "application/json"); self.end_headers(); self.wfile.write(body)
    def el(self, url, payload=None):
        req = urllib.request.Request(url, data=json.dumps(payload).encode() if payload is not None else None,
                                     headers={"xi-api-key": self.el_key(), "Content-Type": "application/json", "Accept": "*/*"})
        with urllib.request.urlopen(req, timeout=120) as r: return r.read()
    def voices(self):
        # GET /__voices → the workspace's ElevenLabs voices, cached to data/voices-el.json so the deployed site has the list too
        if not self.el_key(): return self.send_json(412, {"error": "Add ELEVENLABS_API_KEY to .env.local"})
        try:
            data = json.loads(self.el("https://api.elevenlabs.io/v2/voices?page_size=100"))
            out = [{"id": v["voice_id"], "name": v.get("name", ""), "category": v.get("category", ""), "labels": v.get("labels") or {},
                    "description": (v.get("description") or "")[:160], "previewUrl": v.get("preview_url")} for v in data.get("voices", [])]
            os.makedirs(os.path.join(ROOT, "data"), exist_ok=True)
            json.dump(out, open(os.path.join(ROOT, "data", "voices-el.json"), "w"), indent=1)
            self.send_json(200, out)
        except urllib.error.HTTPError as e: self.send_json(502, {"error": f"ElevenLabs {e.code}: {e.read()[:200].decode('utf8', 'ignore')}"})
        except Exception as e: self.send_json(500, {"error": str(e)})
    def tts(self):
        # POST /__tts {slug, voiceId, model, blocks:[text]} → assets/audio/<slug>/<voiceId>/<n>.mp3 + manifest.json (cached by text hash)
        if not self.el_key(): return self.send_json(412, {"error": "Add ELEVENLABS_API_KEY to .env.local"})
        try:
            r = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
            slug, vid, model = r.get("slug", ""), r.get("voiceId", ""), r.get("model") or "eleven_multilingual_v2"
            if not re.fullmatch(r"[\w-]{1,120}", slug) or not re.fullmatch(r"[\w-]{8,40}", vid) or not re.fullmatch(r"[\w-]{3,40}", model):
                return self.send_json(400, {"error": "bad slug/voice/model"})
            folder = os.path.join(ROOT, "assets", "audio", slug, vid); os.makedirs(folder, exist_ok=True)
            mpath = os.path.join(folder, "manifest.json")
            old = json.load(open(mpath)) if os.path.exists(mpath) else {"blocks": []}
            prev = {b["hash"]: b["file"] for b in old.get("blocks", []) if os.path.exists(os.path.join(folder, b["file"]))}
            blocks = []
            for i, text in enumerate(r.get("blocks", [])[:200]):
                text = str(text)[:4000]
                h = hashlib.sha1((model + "|" + text).encode()).hexdigest()[:12]
                f = prev.get(h) or f"{h}.mp3"
                if f not in prev.values() or not os.path.exists(os.path.join(folder, f)):
                    audio = self.el(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128", {"text": text, "model_id": model})
                    open(os.path.join(folder, f), "wb").write(audio)
                blocks.append({"hash": h, "file": f})
            keep = {b["file"] for b in blocks}
            for f in os.listdir(folder):
                if f.endswith(".mp3") and f not in keep and not f.startswith("sample-"): os.remove(os.path.join(folder, f))
            man = {"voiceId": vid, "model": model, "blocks": blocks}
            json.dump(man, open(mpath, "w"), indent=1)
            self.send_json(200, man)
        except urllib.error.HTTPError as e: self.send_json(502, {"error": f"ElevenLabs {e.code}: {e.read()[:300].decode('utf8', 'ignore')}"})
        except Exception as e: self.send_json(500, {"error": str(e)})
# ---------- live reload ----------
# Pages poll /__reload once a second. Once a batch of edits has settled (no change for 0.6s), a CSS-only batch swaps the
# stylesheets in place; anything else (HTML, JS, JSON) reloads the page.
SKIP = {".git", "node_modules", ".vercel", "assets", "__pycache__", ".claude"}
WATCH = (".html", ".css", ".js", ".json", ".svg")
import time, threading
_cache = {"t": 0, "v": None}; _lock = threading.Lock()
def rewrite(route):
    # local copy of vercel.json's same-site rewrites (":name" = one segment); external destinations are skipped
    if os.path.splitext(route)[1] or os.path.isfile(os.path.join(ROOT, route.lstrip("/") + ".html")):
        return None
    try: rules = json.load(open(os.path.join(ROOT, "vercel.json"))).get("rewrites", [])
    except Exception: return None
    for x in rules:
        d = x["destination"]
        if d.startswith("http"): continue
        if re.fullmatch(re.sub(r":[a-zA-Z]+", "[^/]+", x["source"]) + "/?", route): return d
    return None

def stamps():
    with _lock:
        if time.time() - _cache["t"] < .4: return _cache["v"]
        css = other = 0
        for d, dirs, files in os.walk(ROOT):
            dirs[:] = [x for x in dirs if x not in SKIP]
            for f in files:
                if not f.endswith(WATCH): continue
                try: m = os.stat(os.path.join(d, f)).st_mtime
                except OSError: continue
                if f.endswith(".css"): css = max(css, m)
                else: other = max(other, m)
        _cache.update(t=time.time(), v={"css": css, "other": other})
        return _cache["v"]
LIVE = b"""<script>(() => { // ?uia=<n>&t=<label>: scroll to and outline one button (styles page > Components > Drift links; local only)
  const q = new URLSearchParams(location.search), n = q.get('uia'); if (n === null) return;
  const find = () => { const all = [...document.querySelectorAll('a, button, input[type=submit]')], t = q.get('t') || '', txt = (e) => (e.innerText || e.value || '').trim().replace(/\\s+/g, ' ');
    const e = all[+n]; return e && (!t || txt(e) === t) ? e : all.find((x) => txt(x) === t) || e; };
  addEventListener('load', () => setTimeout(() => { const e = find(); if (!e) return;
    e.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = e.getBoundingClientRect(), b = document.createElement('div');
    b.style.cssText = `position:absolute;z-index:2147483646;pointer-events:none;left:${r.left + scrollX - 6}px;top:${r.top + scrollY - 6}px;width:${r.width + 12}px;height:${r.height + 12}px;outline:3px solid #ff2bd6;outline-offset:0;animation:uiaP 1s ease-in-out 4 alternate`;
    const st = document.createElement('style'); st.textContent = '@keyframes uiaP{to{outline-color:rgba(255,43,214,.15)}}'; document.head.appendChild(st); document.body.appendChild(b); }, 900), { once: true });
})();</script>
<script>(() => { // local live reload (added by serve.py, not part of the page)
  let base = null, seen = null, since = 0;
  if (sessionStorage.lrY) { const y = +sessionStorage.lrY; delete sessionStorage.lrY; history.scrollRestoration = 'manual';
    const go = () => window.scrollTo({ top: y, behavior: 'instant' }); go(); addEventListener('DOMContentLoaded', go); addEventListener('load', go); }
  const swapCss = () => document.querySelectorAll('link[rel=stylesheet]').forEach((l) => {
    const u = new URL(l.href); if (u.origin !== location.origin) return;
    u.searchParams.set('lr', Date.now()); const n = l.cloneNode(); n.href = u.href;
    n.onload = () => l.remove(); l.after(n); });
  setInterval(async () => {
    let s; try { s = await (await fetch('/__reload', { cache: 'no-store' })).json(); } catch { return; }
    if (!base) { base = seen = s; return; }
    if (s.css !== seen.css || s.other !== seen.other) { seen = s; since = Date.now(); return; } // still changing: wait for the batch
    if ((s.css === base.css && s.other === base.other) || Date.now() - since < 600) return;
    if (s.other !== base.other) { sessionStorage.lrY = scrollY; history.scrollRestoration = 'manual'; return location.reload(); } // keep the spot, but jump back to it (no animated scroll)
    base = s; swapCss();
  }, 1000);
})();</script>
"""
class Server(http.server.ThreadingHTTPServer):
    # the default backlog is 5 queued connections; a page load fires ~80 requests at once, so some were refused
    # and an image (often the nav wordmark) randomly showed as broken
    request_queue_size = 256
    daemon_threads = True
# port: `python3 serve.py 5174` (each worktree/version runs its own server); default 5173
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5173
print(f"serving {ROOT} on http://127.0.0.1:{PORT}/", flush=True)
Server(("127.0.0.1", PORT), functools.partial(H, directory=ROOT)).serve_forever()
