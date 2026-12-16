// (Dec 11) PE page lead form -> Slack #pe-nibbles, tagging Jay Parekh and Vivian Tang.
// Set ONE of these in Vercel (Project -> Settings -> Environment Variables):
//   SLACK_PE_WEBHOOK_URL  an Incoming Webhook URL created for #pe-nibbles, or
//   SLACK_BOT_TOKEN       a bot token (xoxb-) with chat:write, the bot invited to #pe-nibbles
const CHANNEL = "C0CRCHL0TP1"; // #pe-nibbles
const TAGS = "<@U09CM8F8144> <@U0BMJTKRDFU>"; // Jay, Vivian
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// (Dec 15) Intro email from Vivian's own Gmail (shows in her Sent folder), copying Jay. Gmail API with an OAuth refresh token
// Vivian granted once on her computer (scripts/gmail-auth.mjs, scope gmail.send only). Vercel env:
//   GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN   all three required; without them only the Slack post happens
const INTRO = {
  from: "Vivian Tang <vivian@avoca.ai>",
  cc: "jp@avoca.ai",
  subject: "Looking forward to connecting",
  text: "Hi there,\n\nThanks for reaching out about Avoca for your portfolio. Looking forward to connecting.\n\nWe'll follow up shortly to find a time. In the meantime, reply here with anything you'd like us to cover.\n\nVivian Tang\nAvoca",
};
const introHtml = () => INTRO.text.split("\n\n").map((p) => `<p style="margin:0 0 16px;font:15px/1.5 -apple-system,Helvetica,Arial,sans-serif;color:#0D204F">${p.replace(/\n/g, "<br>")}</p>`).join("");
const b64url = (s) => Buffer.from(s).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function sendIntro(to) {
  const { GMAIL_CLIENT_ID: id, GMAIL_CLIENT_SECRET: secret, GMAIL_REFRESH_TOKEN: refresh } = process.env;
  if (!id || !secret || !refresh) return false;
  const t = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: id, client_secret: secret, refresh_token: refresh, grant_type: "refresh_token" }) }).then((r) => r.json());
  if (!t.access_token) { console.error("[pe-lead] gmail token refresh failed", t.error); return false; }
  const boundary = "avoca-" + Date.now().toString(36);
  const mime = [`From: ${INTRO.from}`, `To: ${to}`, `Cc: ${INTRO.cc}`, `Subject: ${INTRO.subject}`, "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`, "",
    `--${boundary}`, "Content-Type: text/plain; charset=UTF-8", "", INTRO.text, "",
    `--${boundary}`, "Content-Type: text/html; charset=UTF-8", "", introHtml(), "", `--${boundary}--`, ""].join("\r\n");
  const r = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", { method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${t.access_token}` }, body: JSON.stringify({ raw: b64url(mime) }) });
  if (!r.ok) { console.error("[pe-lead] gmail send failed", r.status, (await r.text()).slice(0, 300)); return false; }
  return true;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const FREE = require("./_free-email-domains.js");
// same rule as the live site (isWorkEmail): domain trimmed + lowercased, must contain a dot, not a free provider
const isWork = (e) => { const d = e.slice(e.indexOf("@") + 1).trim().toLowerCase(); return d.includes(".") && !FREE.has(d); };

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
  b = b || {};
  if (b.company_site) return res.status(200).json({ ok: true }); // honeypot: bots fill it, people never see it
  const email = String(b.email || "").trim().slice(0, 200);
  if (!EMAIL.test(email)) return res.status(400).json({ ok: false, error: "email" });
  if (!isWork(email)) return res.status(400).json({ ok: false, error: "work_email" });
  const interests = (Array.isArray(b.interests) ? b.interests : []).slice(0, 4).map((t) => String(t).slice(0, 200));
  const note = String(b.note || "").trim().slice(0, 2000);
  const page = String(b.page || "").slice(0, 300);

  const text = `New PE lead: ${email}`;
  const blocks = [
    { type: "section", text: { type: "mrkdwn", text: `:briefcase: *New PE lead* from the private equity page\n${TAGS}` } },
    { type: "section", fields: [{ type: "mrkdwn", text: `*Email*\n${esc(email)}` }, { type: "mrkdwn", text: `*Interested in*\n${interests.length ? interests.map((t) => "• " + esc(t)).join("\n") : "_nothing checked_"}` }] },
    ...(note ? [{ type: "section", text: { type: "mrkdwn", text: `*Note*\n>${esc(note).replace(/\n/g, "\n>")}` } }] : []),
    { type: "context", elements: [{ type: "mrkdwn", text: `${esc(page || "private-equity")} · ${new Date().toISOString().replace("T", " ").slice(0, 16)} UTC` }] },
  ];

  // the lead also gets a short intro email from Vivian (Jay copied) (best effort: a failed email never loses the lead)
  const mail = sendIntro(email).catch((e) => { console.error("[pe-lead] gmail error", e && e.message); return false; });

  const hook = process.env.SLACK_PE_WEBHOOK_URL, token = process.env.SLACK_BOT_TOKEN;
  // no Slack yet: the intro email copies Jay, so a sent email still reaches the team
  if (!hook && !token) return (await mail) ? res.status(200).json({ ok: true }) : res.status(500).json({ ok: false, error: "not configured" });
  try {
    const r = hook
      ? await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, blocks }) })
      : await fetch("https://slack.com/api/chat.postMessage", { method: "POST", headers: { "content-type": "application/json; charset=utf-8", authorization: `Bearer ${token}` }, body: JSON.stringify({ channel: CHANNEL, text, blocks }) });
    const out = hook ? { ok: r.ok } : await r.json();
    await mail;
    if (!out.ok) return (await mail) ? res.status(200).json({ ok: true }) : res.status(502).json({ ok: false, error: "slack" });
    return res.status(200).json({ ok: true });
  } catch {
    return (await mail) ? res.status(200).json({ ok: true }) : res.status(502).json({ ok: false, error: "slack" });
  }
};
