# Local dev server with caching disabled, so edits always show on refresh.
# POST /__tokens {"--fs-h1": "60px", ...} writes those values into tokens.css (used by the Tweak panel / styles page).
import http.server, functools, json, re, os
ROOT = os.path.dirname(os.path.abspath(__file__))
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()
    def do_POST(self):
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
http.server.ThreadingHTTPServer(("127.0.0.1", 5173), functools.partial(H, directory=ROOT)).serve_forever()
