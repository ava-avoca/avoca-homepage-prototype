// (Dec 16) Newsletter subscribe: upserts the HubSpot contact by email through the CRM API (no form submission, no deal).
// Needs a HubSpot private-app token with crm.objects.contacts.write: HUBSPOT_PRIVATE_APP_TOKEN (the name avoca-website uses) or HUBSPOT_ACCESS_TOKEN. Only allow-listed properties are accepted from the client.
const ALLOWED = { subscribed_to_newsletter: (v) => (v === true || v === "true" ? "true" : null) };
const raw = (req) => new Promise((ok, no) => { const c = []; req.on("data", (d) => c.push(d)); req.on("end", () => ok(Buffer.concat(c).toString())); req.on("error", no); });
module.exports = async (req, res) => {
  if (req.method !== "POST") { res.status(405).json({ error: "POST only" }); return; }
  const token = process.env.HUBSPOT_PRIVATE_APP_TOKEN || process.env.HUBSPOT_ACCESS_TOKEN;
  if (!token) { res.status(500).json({ error: "HubSpot token not set" }); return; }
  let body = req.body; if (typeof body === "string" || !body) { try { body = JSON.parse(body || (await raw(req)) || "{}"); } catch (_) { body = {}; } }
  const email = String(body.email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) { res.status(400).json({ error: "Invalid email" }); return; }
  const properties = { email };
  for (const [k, v] of Object.entries(body.extra || {})) { const f = ALLOWED[k]; const val = f && f(v); if (val) properties[k] = val; }
  try {
    const r = await fetch("https://api.hubapi.com/crm/v3/objects/contacts/batch/upsert", { method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ inputs: [{ id: email, idProperty: "email", properties }] }) });
    if (!r.ok) { console.error("[subscribe] HubSpot", r.status, await r.text()); res.status(502).json({ error: "Could not subscribe" }); return; }
    res.status(200).json({ ok: true });
  } catch (e) { res.status(502).json({ error: "Upstream unavailable" }); }
};
