// (Dec 11) PE page lead form -> Slack #pe-nibbles, tagging Jay Parekh and Vivian Tang.
// Set ONE of these in Vercel (Project -> Settings -> Environment Variables):
//   SLACK_PE_WEBHOOK_URL  an Incoming Webhook URL created for #pe-nibbles, or
//   SLACK_BOT_TOKEN       a bot token (xoxb-) with chat:write, the bot invited to #pe-nibbles
const CHANNEL = "C0CRCHL0TP1"; // #pe-nibbles
const TAGS = "<@U09CM8F8144> <@U0BMJTKRDFU>"; // Jay, Vivian
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Intro email via Resend (the live site's provider; email.avoca.ai is its verified sending domain).
//   RESEND_API_KEY   required for the email; without it only the Slack post happens
//   PE_EMAIL_FROM    optional sender override
const INTRO = {
  from: process.env.PE_EMAIL_FROM || "Jay & Vivian at Avoca <pe@email.avoca.ai>",
  cc: ["jp@avoca.ai", "vivian@avoca.ai"],
  reply_to: ["jp@avoca.ai", "vivian@avoca.ai"],
  subject: "Looking forward to connecting",
  text: "Hi there,\n\nThanks for reaching out about Avoca for your portfolio. Looking forward to connecting.\n\nWe'll follow up shortly to find a time. In the meantime, reply here with anything you'd like us to cover.\n\nJay Parekh & Vivian Tang\nAvoca",
};
const introHtml = () => INTRO.text.split("\n\n").map((p) => `<p style="margin:0 0 16px;font:15px/1.5 -apple-system,Helvetica,Arial,sans-serif;color:#0D204F">${p.replace(/\n/g, "<br>")}</p>`).join("");
async function sendIntro(to) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({ ...INTRO, to: [to], html: introHtml() }),
  });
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

  // the lead also gets a short intro email from Jay and Vivian (best effort: a failed email never loses the lead)
  const mail = sendIntro(email).catch(() => {});

  const hook = process.env.SLACK_PE_WEBHOOK_URL, token = process.env.SLACK_BOT_TOKEN;
  if (!hook && !token) return res.status(500).json({ ok: false, error: "not configured" });
  try {
    const r = hook
      ? await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, blocks }) })
      : await fetch("https://slack.com/api/chat.postMessage", { method: "POST", headers: { "content-type": "application/json; charset=utf-8", authorization: `Bearer ${token}` }, body: JSON.stringify({ channel: CHANNEL, text, blocks }) });
    const out = hook ? { ok: r.ok } : await r.json();
    await mail;
    if (!out.ok) return res.status(502).json({ ok: false, error: "slack" });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ ok: false, error: "slack" });
  }
};
