// (Dec 15) Talk to our AI + Book a Demo: the prototype has no dialing key of its own. These routes hand the visitor's request to the
// live site's own route of the same name (www.avoca.ai/api/...), which holds the key and runs every check
// (allowed countries, work email, blocked contacts, rate limit) before app.avoca.ai places the call.
const ORIGIN = process.env.AVOCA_SITE_ORIGIN || "https://www.avoca.ai";
module.exports = (route) => async (req, res) => {
  if (req.method !== "POST") { res.status(405).json({ error: "POST only" }); return; }
  try {
    const body = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
    const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim();
    const r = await fetch(`${ORIGIN}/api/${route}`, {
      method: "POST",
      headers: { "content-type": "application/json", ...(ip ? { "x-forwarded-for": ip, "x-real-ip": ip } : {}),
        ...(req.headers["user-agent"] ? { "user-agent": req.headers["user-agent"] } : {}), ...(req.headers.referer ? { referer: req.headers.referer } : {}) },
      body,
    });
    const text = await r.text();
    res.status(r.status).setHeader("content-type", r.headers.get("content-type") || "application/json");
    res.send(text);
  } catch (e) {
    res.status(502).json({ error: "We couldn't reach the call service. Try again." });
  }
};
