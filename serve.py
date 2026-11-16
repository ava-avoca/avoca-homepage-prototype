# Local dev server with caching disabled, so edits always show on refresh.
import http.server, functools
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()
http.server.ThreadingHTTPServer(("127.0.0.1", 5173), functools.partial(H, directory=".")).serve_forever()
