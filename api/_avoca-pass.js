// (Dec 16) Go-live: avoca-next routes this static site has no copy of (customers, revalidate, twilio/lookup) are passed
// through unchanged (method, query string, body, content type) to avoca-next, which keeps running on its own hostname.
// AVOCA_SITE_ORIGIN = that hostname (set with `vercel env add` before www.avoca.ai moves here; until then it is www.avoca.ai).
const ORIGIN = (process.env.AVOCA_SITE_ORIGIN || "https://www.avoca.ai").replace(/\/$/, "");
const loops = (req) => new URL(ORIGIN).host === (req.headers["x-forwarded-host"] || req.headers.host);
const raw = (req) => new Promise((ok, no) => { const c = []; req.on("data", (d) => c.push(d)); req.on("end", () => ok(Buffer.concat(c))); req.on("error", no); });
module.exports = (route) => async (req, res) => {
  if (loops(req)) { res.status(502).json({ error: "AVOCA_SITE_ORIGIN must point at avoca-next, not this site" }); return; }
  try {
    const q = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
    const body = ["GET", "HEAD"].includes(req.method) ? undefined : await raw(req);
    const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim();
    const r = await fetch(`${ORIGIN}/api/${route}${q}`, { method: req.method, body,
      headers: { ...(req.headers["content-type"] ? { "content-type": req.headers["content-type"] } : {}),
        ...(ip ? { "x-forwarded-for": ip, "x-real-ip": ip } : {}), ...(req.headers["user-agent"] ? { "user-agent": req.headers["user-agent"] } : {}) } });
    res.status(r.status).setHeader("content-type", r.headers.get("content-type") || "application/json");
    res.send(Buffer.from(await r.arrayBuffer()));
  } catch (e) { res.status(502).json({ error: "Upstream unavailable" }); }
};
