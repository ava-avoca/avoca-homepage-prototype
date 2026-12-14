// (Dec 11) Password form on /password posts here; sets the vault cookie checked by middleware.js.
const crypto = require("crypto");
const sha = (s) => crypto.createHash("sha256").update("avoca-vault:" + s).digest("hex");
const eq = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.statusCode = 405; return res.end(); }
  const pw = process.env.VAULT_PASSWORD;
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  const given = String((body && body.password) || "");
  if (!pw || !eq(sha(given), sha(pw))) { res.statusCode = 401; return res.json({ ok: false }); }
  res.setHeader("Set-Cookie", `avoca_vault=${sha(pw)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}`);
  res.json({ ok: true });
};
