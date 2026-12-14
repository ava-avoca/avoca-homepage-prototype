"""Checks a deployment against redirects-live.tsv (what www.avoca.ai answered for every redirect source, Dec 14, 2026).
Run: python3 check-redirects.py https://<deployment-host>     Exit code 1 if anything differs.
Every path must give the live status code and the live Location (with www.avoca.ai swapped for the deployment host)."""
import sys, urllib.request, urllib.error, urllib.parse
base = sys.argv[1].rstrip("/"); host = urllib.parse.urlparse(base).netloc
# paths where this site deliberately differs from live (it has a page live doesn't, or live 404s on a made-up slug)
EXPECT = {"/events": ("200", ""), "/integrations": ("200", ""), "/changelog/some-entry": ("307", f"https://{host}/changelog#some-entry"),
          "/simple-scheduler/hvac": ("404", ""), "/api/revalidate": ("404", "")}
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k): return None
op = urllib.request.build_opener(NoRedirect)
bad = 0
for line in open("redirects-live.tsv"):
    path, code, loc = (line.rstrip("\n").split("\t") + [""])[:3]
    want = EXPECT.get(path, (code, loc.replace("https://www.avoca.ai", f"https://{host}")))
    try: res = op.open(urllib.request.Request(base + path, method="GET", headers={"User-Agent": "Mozilla/5.0 (redirect check)"}), timeout=20); got = (str(res.status), "")
    except urllib.error.HTTPError as e: got = (str(e.code), e.headers.get("Location", "") or "")
    if got[1].startswith("/"): got = (got[0], f"https://{host}{got[1]}")
    ok = got[0] == want[0] and urllib.parse.unquote(got[1].replace("+", " ")) == urllib.parse.unquote(want[1].replace("+", " "))
    if not ok: bad += 1
    print(("OK  " if ok else "FAIL") + f"  {path}  got {got[0]} {got[1]}" + ("" if ok else f"   want {want[0]} {want[1]}"))
print(f"\n{bad} differences" if bad else "\nall match live")
sys.exit(1 if bad else 0)
