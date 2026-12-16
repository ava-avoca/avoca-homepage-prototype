/* Chili Piper (Dec 11): every demo form's last step hands the lead to the inbound router so the real booking flow can be
 * tested. Loads Chili Piper's concierge script once, then opens its in-page scheduler prefilled with what was typed;
 * if the script can't load (blocked/offline) it falls back to the router page in a new tab. */
window.AVOCA_CHILI = window.AVOCA_CHILI || { tenant: "avoca", router: "phased-demo---2026-territories---master-inbound-router" };
/* Matches the live avoca.ai /demo form (avoca-next DemoStepForm + RegisterChiliPiperFormTwo, Dec 11): the same concierge script, the
 * same router, and the lead keyed by the HubSpot field names Chili Piper's form mapping reads ("0-1/…" contact, "0-2/…" company),
 * with HubSpot's enum values rather than the visible labels (avoca-next src/lib/hubspot/formOptions.ts). */
/* (Dec 14) the concierge script is loaded by consent.js once Osano allows ESSENTIAL (as on live), not here */
window.AVOCA_HS_VALUES = {
  industry: { "HVAC & Plumbing": "HVAC Services", "HVAC": "HVAC Services", "Plumbing": "Plumbing Services", "Electrical": "Electrical Services", "Roofing": "Roofing Services",
    "Pest Control": "Pest Control Services", "Restoration": "Restoration Services", "Garage Doors & Access": "Garage Doors & Access",
    "Home Services (General)": "Home Services (General)", "Auto": "Auto", "Energy (Oil & Gas)": "Energy (Oil & Gas)", "Other": "Other" },
  country: { "United States": "United States of America", "Canada": "Canada", "Australia": "Australia" },
  volume: { "Below 100": "Below 100", "100-300": "100 - 300", "300-1,000": "300 - 1000", "1,000+": "1000+" },
};
/* (Dec 15) Esteban: an error sits directly under the field it's about: put each email error right after its email field */
document.querySelectorAll(":is(.cta-step1, .cta-step2, .dm-s1) > :is(.cta-err, .dm-err)").forEach((e) => {
  const f = e.parentElement.querySelector(":scope > :is(.cta-email, .dm-email)"); if (f && f.nextElementSibling !== e) f.after(e);
});
/* (Dec 16) Esteban: demo forms block personal emails with a warning (they used to pass and be dropped silently).
 * Returns "" for a valid business email, else the message to show. Full list: free-email-domains.js (deferred, on every page). */
window.avocaEmailErr = (v) => {
  const e = (v || "").trim(), dom = e.slice(e.indexOf("@") + 1).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) return "Add in your business email.";
  const free = window.FREE_EMAIL_DOMAINS ? window.FREE_EMAIL_DOMAINS.has(dom)
    : /^(gmail|googlemail|yahoo|ymail|rocketmail|hotmail|outlook|aol|icloud|me|mac|live|msn|proton(mail)?|pm|gmx|yandex|mail|zoho|comcast|att|sbcglobal|verizon|cox|charter|bellsouth|earthlink|frontier)\./.test(dom);
  return free ? "Use your business email, not a personal one." : "";
};
window.avocaHeroWarn = (f, msg) => {
  let m = f.querySelector(".hero-err");
  if (!m) { m = document.createElement("p"); m.className = "hero-err"; m.setAttribute("role", "alert"); f.append(m);
    f.querySelector('input[type="email"]')?.addEventListener("input", () => (m.hidden = true)); }
  m.textContent = msg; m.hidden = false;
};
/* (Dec 16) Esteban: a personal email is removed from the field as soon as it leaves it, and no form that asks for a
 * business email can be submitted with one. Covers every demo form plus any email field labelled "business"
 * (events, podcast, private equity). Plain "Email" fields (field raffle) stay open. */
/* subscribe forms take any email (Dec 16, Esteban): blog/changelog (.bp-sub), podcast (#pdSubF), events (#evSub) */
const bizEmail = (x) => x instanceof HTMLInputElement && x.type === "email" && !x.closest(".bp-sub, #pdSubF, #evSub") &&
  (!!x.closest(".cta-steps, .dm, .hero") || /business/i.test((x.getAttribute("aria-label") || "") + " " + (x.placeholder || "") + " " + (x.closest("label")?.textContent || "")));
const isPersonal = (v) => (window.avocaEmailErr(v) || "").startsWith("Use");
const bizWarn = (x, msg) => {
  const root = x.closest(".cta-steps, .dm, form") || x.parentElement;
  if (x.closest(".hero") && window.avocaHeroWarn && x.form?.id === "heroEmailForm") { window.avocaHeroWarn(x.form, msg); return; }
  let err = (x.closest(".cta-steps") || root).querySelector(".cta-err:not(.cta-req-err), .dm-err");
  if (!err) { err = document.createElement("p"); err.className = "cta-err"; err.setAttribute("role", "alert");
    (x.closest(".cta-f, .dm-email, .cta-email, label") || x).after(err); }
  err.textContent = msg; err.hidden = false;
  const l = x.closest(".cta-f, .dm-email, .cta-email"); l?.classList.add("invalid");
  x.addEventListener("input", () => { l?.classList.remove("invalid"); if (err.textContent === msg) err.hidden = true; }, { once: true });
};
const bizClear = (x) => {
  const msg = window.avocaEmailErr(x.value);
  x.value = ""; x.closest(".cta-f")?.classList.remove("has");
  bizWarn(x, msg);
};
document.addEventListener("focusout", (ev) => {
  const x = ev.target; if (!bizEmail(x) || !x.value.trim() || !isPersonal(x.value)) return;
  bizClear(x);
});
/* capture phase: runs before each form's own submit handler, so nothing downstream ever sees a personal email */
window.addEventListener("submit", (ev) => {
  const x = [...ev.target.querySelectorAll('input[type="email"]')].find((i) => bizEmail(i) && i.value.trim() && isPersonal(i.value));
  if (!x) return;
  ev.preventDefault(); ev.stopImmediatePropagation();
  bizClear(x); x.focus();
}, true);
/* (Dec 16) Esteban: subscribe forms (blog post, changelog post, events, podcast) push the email to HubSpot through the
 * public Forms Submission API (no key; HubSpot's own embed posts to the same place), into live avoca.ai's native subscribe
 * form. Any email is fine here (no business-email rule). `source` lands in pageName so each list can be told apart.
 * `extra` = hidden contact fields: blog + podcast send { subscribed_to_newsletter: true } (bool) so HubSpot lists them.
 * NB the form must accept email-only submissions (RevOps): when it still required name + phone it answered 400 REQUIRED_FIELD. */
const SUB_PORTAL = "47270154", SUB_FORM = "b54268f8-8f4c-4ea8-b527-898bb2fce758"; // live avoca.ai's subscribe form (BlogSubscribe.tsx)
window.avocaSubscribe = (email, source, extra = {}) => {
  email = (email || "").trim(); if (!email) return Promise.resolve(false);
  const ck = (n) => { const m = document.cookie.split("; ").find((c) => c.startsWith(n + "=")); return m ? decodeURIComponent(m.slice(n.length + 1)) : ""; };
  const context = { pageUri: location.href, pageName: source || document.title }; const hutk = ck("hubspotutk"); if (hutk) context.hutk = hutk;
  return fetch(`https://api.hsforms.com/submissions/v3/integration/submit/${SUB_PORTAL}/${SUB_FORM}`, { method: "POST", keepalive: true,
    headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields: [{ objectTypeId: "0-1", name: "email", value: email },
      ...Object.entries(extra).map(([name, value]) => ({ objectTypeId: "0-1", name, value: String(value) }))], context }) })
    .then((r) => { if (!r.ok) r.text().then((t) => console.warn("[subscribe]", r.status, t)); return r.ok; })
    .catch((e) => { console.warn("[subscribe] failed", e); return false; });
};
/* (Dec 15) Book a Demo leads take the same path as avoca.ai's /demo form (avoca-next DemoStepForm): each step posts to
 * /api/hubspot-fallback-lead (forwarded to www.avoca.ai), which syncs the HubSpot contact + company and logs a row to the
 * demo-form Sheet. Step 1 sends the email with partial_demo_submission "true"; step 2 sends the details with "false".
 * Personal emails never reach it (live gates them client-side too). Fire-and-forget: Chili Piper never waits on it. */
window.avocaLead = (fields) => {
  const email = (fields.email || "").trim(), dom = email.slice(email.indexOf("@") + 1).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return;
  if (window.FREE_EMAIL_DOMAINS ? window.FREE_EMAIL_DOMAINS.has(dom) : /^(gmail|yahoo|hotmail|outlook|aol|icloud|me|live|msn|proton(mail)?|gmx|yandex|mail)\./.test(dom)) return;
  const q = new URLSearchParams(location.search), p = (k) => q.get(k) || "";
  const ck = (n) => { const m = document.cookie.split("; ").find((c) => c.startsWith(n + "=")); return m ? decodeURIComponent(m.slice(n.length + 1)) : ""; };
  let sid = ""; try { sid = sessionStorage.getItem("avoca_demo_session_id") || crypto.randomUUID(); sessionStorage.setItem("avoca_demo_session_id", sid); } catch (_) {}
  const body = { ...fields, email, demo_page_variant: "redesign",
    utm_source: p("utm_source"), utm_medium: p("utm_medium"), utm_campaign: p("utm_campaign"), utm_term: p("utm_term"), utm_content: p("utm_content"), utm_owner: p("utm_owner"),
    referring_shortcode: p("shortcode"), form_submission_url: location.href,
    page_referrer: document.referrer, session_id: sid, gclid: p("gclid"), fbclid: p("fbclid"), fbc: ck("_fbc"), msclkid: p("msclkid"), li_fat_id: p("li_fat_id"),
    hubspotutk: ck("hubspotutk"), ga_client_id: ck("_ga").split(".").slice(-2).join("."), language: navigator.language,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, screen: `${screen.width}x${screen.height}`, viewport: `${innerWidth}x${innerHeight}` };
  fetch("/api/hubspot-fallback-lead", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    .then((r) => r.ok || console.warn("[demo-lead] hubspot-fallback-lead", r.status)).catch((e) => console.warn("[demo-lead] failed", e));
};
window.avocaBook = (scope, emailVal) => {
  const C = window.AVOCA_CHILI, M = window.AVOCA_HS_VALUES, v = (sel) => (scope.querySelector(sel)?.value || "").trim();
  const sels = [...scope.querySelectorAll("select")].map((x) => x.value.trim());
  const map = (t, k) => (k ? M[t][k] || M[t][k.replace(/\s*&\s*.*$/, " & Access")] || k : "");
  const lead = { "0-1/email": (emailVal || v('input[type="email"]')).trim(), "0-1/phone": v('input[type="tel"]'), "0-2/name": v('input[autocomplete="organization"]') };
  lead["0-2/crm_dropdown"] = ""; // (Dec 15) RevOps snippet lists it; our forms have no CRM field
  if (sels[0]) lead["0-2/verticals"] = map("industry", sels[0]);
  if (sels[1]) lead["0-2/country_dropdown"] = map("country", sels[1]);
  if (sels[2]) lead["0-2/monthly_call_volume_new_range"] = map("volume", sels[2]);
  window.avocaLead({ email: lead["0-1/email"], phone: lead["0-1/phone"], company: lead["0-2/name"], industry: lead["0-2/verticals"] || "",
    country: lead["0-2/country_dropdown"] || "", call_volume: lead["0-2/monthly_call_volume_new_range"] || "", partial_demo_submission: "false" });
  const url = `https://${C.tenant}.chilipiper.com/router/${C.router}?` + new URLSearchParams({ email: lead["0-1/email"] }).toString();
  const go = (n = 0) => {
    if (window.ChiliPiper && typeof ChiliPiper.submit === "function") {
      // (Dec 15) Esteban: our demo modal leaves so Chili Piper's scheduler isn't stuck underneath it
      document.querySelectorAll("dialog.dm[open]").forEach((d) => d.close());
      ChiliPiper.submit(C.tenant, C.router, { lead, map: true }); return; }
    if (n < 40) setTimeout(() => go(n + 1), 50); else window.open(url, "_blank", "noopener"); // script still loading → wait up to 2s, then the router page
  };
  go();
  return url;
};

/* (Dec 15) Esteban: every field in a demo form is required except Company name. The forms are novalidate, so this runs on submit:
 * marks each empty required field, focuses the first, and shows one message above the button. Returns true when all are filled. */
window.avocaCheck = (scope) => {
  const bad = [...scope.querySelectorAll("input[required], select[required]")].filter((x) => x.type !== "hidden" && !x.disabled &&
    (x.type === "checkbox" ? !x.checked : !x.value.trim() || (x.type === "email" && !!window.avocaEmailErr(x.value))));
  scope.querySelectorAll(".cta-f.invalid, .dm-email.invalid").forEach((l) => l.classList.remove("invalid"));
  let msg = scope.querySelector(".cta-req-err");
  if (!bad.length) { if (msg) msg.hidden = true; return true; }
  bad.forEach((x) => {
    const l = x.closest(".cta-f, .dm-email, .cta-email"); l?.classList.add("invalid");
    const clear = () => { l?.classList.remove("invalid"); if (!scope.querySelector(".invalid") && msg) msg.hidden = true; };
    x.addEventListener("input", clear, { once: true }); x.addEventListener("change", clear, { once: true });
  });
  if (!msg) { msg = document.createElement("p"); msg.className = "cta-err cta-req-err"; msg.setAttribute("role", "alert"); msg.textContent = "Fill in the highlighted fields.";
    const btn = scope.querySelector('button[type="submit"]'); btn ? btn.before(msg) : scope.append(msg); }
  msg.hidden = false; bad[0].focus();
  return false;
};

/* Two-step demo form (closing CTA, and any copy of it such as the compare hero) — prototype, nothing is submitted.
 * Mirrors /demo's DemoStepForm: left rule fills when the email field is focused/filled; step 2's fields stagger in;
 * right rule fills as each field gets a value. Every .cta-steps block runs on its own (scoped queries, no ids). */
document.querySelectorAll(".cta-steps").forEach((root) => {
  // (Dec 14) one-step version (industry pages' demo modal): email, consent and details in one form, one submit
  if (root.hasAttribute("data-one")) {
    const f = root.querySelector(".cta-step2"), em = f?.querySelector('input[type="email"]');
    if (!f || !em) return;
    // (Dec 16) the one-step form had no error line, so a bad or personal email was blocked with no message: add one under the email
    let err = root.querySelector(".cta-err:not(.cta-req-err)");
    if (!err) { err = document.createElement("p"); err.className = "cta-err"; err.setAttribute("role", "alert"); err.hidden = true;
      (em.closest(".cta-f, .cta-email, .dm-email") || em).after(err); }
    const sync = () => f.querySelectorAll(".cta-f input, .cta-f select").forEach((x) => x.closest(".cta-f")?.classList.toggle("has", !!x.value));
    f.addEventListener("input", sync); f.addEventListener("change", sync);
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const eMsg = window.avocaEmailErr(em.value); if (eMsg) { if (err) { err.textContent = eMsg; err.hidden = false; } em.focus(); return; }
      if (err) err.hidden = true;
      if (!window.avocaCheck(f)) return;
      f.hidden = true; root.querySelector(".cta-done").hidden = false;
      const url = window.avocaBook(f, em.value), link = root.querySelector(".cta-chili");
      if (link) link.href = url;
    });
    return;
  }
  const s1 = root.querySelector(".cta-step1"), s2 = root.querySelector(".cta-step2"), email = s1?.querySelector('input[type="email"]');
  if (!s1 || !s2 || !email) return;
  const [segL, segR] = root.querySelectorAll(".cta-seg i"), title = root.querySelector(".cta-title"), err = root.querySelector(".cta-err");
  const fields = [...s2.querySelectorAll("input, select")];
  const setL = () => segL && (segL.style.width = root.dataset.step === "2" || document.activeElement === email || email.value ? "100%" : "0%");
  email.addEventListener("focus", setL); email.addEventListener("blur", setL); email.addEventListener("input", setL);
  const swapTitle = (t) => { if (!title) return; title.classList.add("out"); setTimeout(() => { title.textContent = t; title.classList.remove("out"); }, 220); };
  s1.addEventListener("submit", (e) => {
    e.preventDefault();
    const eMsg = window.avocaEmailErr(email.value); if (eMsg) { if (err) { err.textContent = eMsg; err.hidden = false; } email.focus(); return; }
    if (err) err.hidden = true;
    window.avocaLead({ email: email.value, partial_demo_submission: "true" });
    root.dataset.step = "2"; setL();
    swapTitle(root.dataset.title2 || "Tell us about yourself");
    s1.hidden = true; s2.hidden = false; s2.classList.add("entering");
  });
  const fill = () => {
    const n = fields.filter((f) => f.value.trim()).length;
    if (segR) segR.style.width = (n / fields.length) * 100 + "%";
    fields.forEach((f) => f.closest(".cta-f")?.classList.toggle("has", !!f.value));
  };
  fields.forEach((f) => { f.addEventListener("input", fill); f.addEventListener("change", fill); });
  s2.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!window.avocaCheck(s2)) return;
    s2.hidden = true; root.querySelector(".cta-done").hidden = false; if (segR) segR.style.width = "100%";
    // step 2 hands off to Chili Piper to pick a time, prefilled with what they typed (every demo form)
    const url = window.avocaBook(s2, email.value), link = root.querySelector(".cta-chili");
    if (link) link.href = url;
  });
});

/* Hero: step 2 opens out of the same email box (one form, two steps). A valid business email + Book a Demo → the box
 * grows downward to reveal the rest of the fields, the pillar tabs step aside, and the carousel finishes its current
 * stage then holds. */
(() => {
  const f = document.getElementById("heroEmailForm"), wrap = document.getElementById("heroStep2");
  if (!f || !wrap) return;
  const email = f.querySelector('input[type="email"]'), s2 = wrap.querySelector("#heroStep2Form");
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    if (f.classList.contains("open")) {          // step 2 submit
      // submitted: form leaves, pillar tabs come back; the carousel stays paused on its current stage; Chili Piper opens
      window.avocaBook(s2, email.value);
      f.classList.add("sent");
      document.querySelector(".hero").classList.remove("demo-open");
      setTimeout(() => (f.style.display = "none"), 500);
      return;
    }
    if (window.avocaEmailErr(email.value)) { f.classList.remove("shake"); void f.offsetWidth; f.classList.add("shake"); window.avocaHeroWarn?.(f, window.avocaEmailErr(email.value)); email.focus(); return; }
    window.avocaLead({ email: email.value, partial_demo_submission: "true" });
    window.avocaHeroHold = true;
    document.querySelector(".hero").classList.add("demo-open");
    // widen the box a little as it becomes step 2
    if (!matchMedia("(max-width: 760px)").matches) { f.style.width = f.offsetWidth + "px"; void f.offsetWidth; f.style.width = f.offsetWidth + 64 + "px"; }
    f.classList.add("open"); s2.classList.add("entering");
  });
  // back: fold step 2 away, bring the email row and the pillar tabs back, let the carousel carry on
  f.querySelector(".hs2-back").addEventListener("click", () => {
    f.classList.remove("open", "opened"); s2.classList.remove("entering");
    f.style.width = f.offsetWidth + "px"; void f.offsetWidth; f.style.width = f.offsetWidth - 64 + "px";
    setTimeout(() => (f.style.width = ""), 650);
    document.querySelector(".hero").classList.remove("demo-open");
    window.avocaHeroHold = false;
    if (window.avocaHeroPending) { const p = window.avocaHeroPending; window.avocaHeroPending = null; p(); }
    setTimeout(() => email.focus({ preventScroll: true }), 300);
  });
})();

const AVOCA_INDUSTRY_ICONS = {"HVAC": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M233,135a60,60,0,0,0-89.62-35.45l16.39-65.44a8,8,0,0,0-3.45-8.68A60,60,0,1,0,95.69,128.91L30.82,147.44a8,8,0,0,0-5.8,7.32,60,60,0,0,0,44.42,60.66,60.52,60.52,0,0,0,15.62,2.07,60.07,60.07,0,0,0,59.88-62l48.48,46.92a8,8,0,0,0,9.25,1.35A60,60,0,0,0,233,135Zm-121-7a16,16,0,1,1,16,16A16,16,0,0,1,112,128ZM80,76a44,44,0,0,1,62.75-39.82L127.77,96A32,32,0,0,0,99.85,112.8,43.85,43.85,0,0,1,80,76Zm27,119.57a44,44,0,0,1-65.86-34.43l59.31-16.94A32,32,0,0,0,128,160l.91,0A43.82,43.82,0,0,1,107,195.57Zm106.17-23a43.92,43.92,0,0,1-13,14.14l-44.32-42.89a31.91,31.91,0,0,0-.59-32.57,44,44,0,0,1,57.91,61.32Z\"/></svg>", "Plumbing": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M226.76,69a8,8,0,0,0-12.84-2.88l-40.3,37.19-17.23-3.7-3.7-17.23,37.19-40.3A8,8,0,0,0,187,29.24,72,72,0,0,0,88,96,72.34,72.34,0,0,0,94,124.94L33.79,177c-.15.12-.29.26-.43.39a32,32,0,0,0,45.26,45.26c.13-.13.27-.28.39-.42L131.06,162A72,72,0,0,0,232,96,71.56,71.56,0,0,0,226.76,69ZM160,152a56.14,56.14,0,0,1-27.07-7,8,8,0,0,0-9.92,1.77L67.11,211.51a16,16,0,0,1-22.62-22.62L109.18,133a8,8,0,0,0,1.77-9.93,56,56,0,0,1,58.36-82.31l-31.2,33.81a8,8,0,0,0-1.94,7.1L141.83,108a8,8,0,0,0,6.14,6.14l26.35,5.66a8,8,0,0,0,7.1-1.94l33.81-31.2A56.06,56.06,0,0,1,160,152Z\"/></svg>", "Electrical": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/></svg>", "Roofing": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z\"/></svg>", "Pest Control": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M144,92a12,12,0,1,1,12,12A12,12,0,0,1,144,92ZM100,80a12,12,0,1,0,12,12A12,12,0,0,0,100,80Zm116,64A87.76,87.76,0,0,1,213,167l22.24,9.72A8,8,0,0,1,232,192a7.89,7.89,0,0,1-3.2-.67L207.38,182a88,88,0,0,1-158.76,0L27.2,191.33A7.89,7.89,0,0,1,24,192a8,8,0,0,1-3.2-15.33L43,167A87.76,87.76,0,0,1,40,144v-8H16a8,8,0,0,1,0-16H40v-8a87.76,87.76,0,0,1,3-23L20.8,79.33a8,8,0,1,1,6.4-14.66L48.62,74a88,88,0,0,1,158.76,0l21.42-9.36a8,8,0,0,1,6.4,14.66L213,89.05a87.76,87.76,0,0,1,3,23v8h24a8,8,0,0,1,0,16H216ZM56,120H200v-8a72,72,0,0,0-144,0Zm64,95.54V136H56v8A72.08,72.08,0,0,0,120,215.54ZM200,144v-8H136v79.54A72.08,72.08,0,0,0,200,144Z\"/></svg>", "Restoration": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M224,152V136a96.37,96.37,0,0,0-64-90.51V40a16,16,0,0,0-16-16H112A16,16,0,0,0,96,40v5.49A96.37,96.37,0,0,0,32,136v16a16,16,0,0,0-16,16v24a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V168A16,16,0,0,0,224,152Zm-16-16v16H160V62.67A80.36,80.36,0,0,1,208,136ZM144,40V152H112V40ZM48,136A80.36,80.36,0,0,1,96,62.67V152H48Zm176,56H32V168H224v24Z\"/></svg>", "Garage Doors & Access": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M240,192h-8V98.67a16,16,0,0,0-7.12-13.31l-88-58.67a16,16,0,0,0-17.75,0l-88,58.67A16,16,0,0,0,24,98.67V192H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM40,98.67,128,40l88,58.66V192H192V136a8,8,0,0,0-8-8H72a8,8,0,0,0-8,8v56H40ZM176,144v16H136V144Zm-56,16H80V144h40ZM80,176h40v16H80Zm56,0h40v16H136Z\"/></svg>", "Energy (Oil & Gas)": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M183.89,153.34a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68ZM216,144a88,88,0,0,1-176,0c0-27.92,11-56.47,32.66-84.85a8,8,0,0,1,11.93-.89l24.12,23.41,22-60.41a8,8,0,0,1,12.63-3.41C165.21,36,216,84.55,216,144Zm-16,0c0-46.09-35.79-85.92-58.21-106.33L119.52,98.74a8,8,0,0,1-13.09,3L80.06,76.16C64.09,99.21,56,122,56,144a72,72,0,0,0,144,0Z\"/></svg>", "Auto": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M240,104H229.2L201.42,41.5A16,16,0,0,0,186.8,32H69.2a16,16,0,0,0-14.62,9.5L26.8,104H16a8,8,0,0,0,0,16h8v80a16,16,0,0,0,16,16H64a16,16,0,0,0,16-16V184h96v16a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V120h8a8,8,0,0,0,0-16ZM69.2,48H186.8l24.89,56H44.31ZM64,200H40V184H64Zm128,0V184h24v16Zm24-32H40V120H216ZM56,144a8,8,0,0,1,8-8H80a8,8,0,0,1,0,16H64A8,8,0,0,1,56,144Zm112,0a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H176A8,8,0,0,1,168,144Z\"/></svg>", "Home Services (General)": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M251.34,112,183.88,44.08a96.1,96.1,0,0,0-135.77,0l-.09.09L34.25,58.4A8,8,0,0,0,45.74,69.53L59.47,55.35a79.92,79.92,0,0,1,18.71-13.9L124.68,88l-96,96a16,16,0,0,0,0,22.63l20.69,20.69a16,16,0,0,0,22.63,0l96-96,14.34,14.34h0L200,163.3a16,16,0,0,0,22.63,0l28.69-28.69A16,16,0,0,0,251.34,112ZM60.68,216,40,195.31l68-68L128.68,148ZM162.34,114.32,140,136.67,119.31,116l22.35-22.35a8,8,0,0,0,0-11.32L94.32,35a80,80,0,0,1,78.23,20.41l44.22,44.51L188,128.66l-14.34-14.34A8,8,0,0,0,162.34,114.32Zm49,37.66-12-12L228,111.25l12,12Z\"/></svg>", "Other": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm12-88a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm44,0a12,12,0,1,1-12-12A12,12,0,0,1,184,128Zm-88,0a12,12,0,1,1-12-12A12,12,0,0,1,96,128Z\"/></svg>"};
/* The Talk to our AI form's industry labels (Sanity hubspotField 'verticals'): same Phosphor Regular set, reusing an icon where the trade matches. */
Object.assign(AVOCA_INDUSTRY_ICONS, {
  "HVAC Services": AVOCA_INDUSTRY_ICONS["HVAC"],
  "HVAC & Plumbing": AVOCA_INDUSTRY_ICONS["HVAC"],
  "Plumbing Services": AVOCA_INDUSTRY_ICONS["Plumbing"],
  "Electrical Services": AVOCA_INDUSTRY_ICONS["Electrical"],
  "Roofing Services": AVOCA_INDUSTRY_ICONS["Roofing"],
  "Pest": AVOCA_INDUSTRY_ICONS["Pest Control"],
  "Landscaping & Grounds": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M247.63,47.89a8,8,0,0,0-7.52-7.52c-51.76-3-93.32,12.74-111.18,42.22-11.8,19.49-11.78,43.16-.16,65.74a71.34,71.34,0,0,0-14.17,27L98.33,159c7.82-16.33,7.52-33.35-1-47.49-13.2-21.79-43.67-33.47-81.5-31.25a8,8,0,0,0-7.52,7.52c-2.23,37.83,9.46,68.3,31.25,81.5A45.82,45.82,0,0,0,63.44,176,54.58,54.58,0,0,0,87,170.33l25,25V224a8,8,0,0,0,16,0V194.51a55.61,55.61,0,0,1,12.27-35,73.91,73.91,0,0,0,33.31,8.4,60.9,60.9,0,0,0,31.83-8.86C234.89,141.21,250.67,99.65,247.63,47.89ZM47.81,155.6C32.47,146.31,23.79,124.32,24,96c28.32-.24,50.31,8.47,59.6,23.81,4.85,8,5.64,17.33,2.46,26.94L61.65,122.34a8,8,0,0,0-11.31,11.31l24.41,24.41C65.14,161.24,55.82,160.45,47.81,155.6Zm149.31-10.22c-13.4,8.11-29.15,8.73-45.15,2l53.69-53.7a8,8,0,0,0-11.31-11.31L140.65,136c-6.76-16-6.15-31.76,2-45.15,13.94-23,47-35.82,89.33-34.83C232.94,98.34,220.14,131.44,197.12,145.38Z\"/></svg>",
  "Restoration Services": AVOCA_INDUSTRY_ICONS["Restoration"],
  "Building Automation & Controls": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M152,96H104a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V104A8,8,0,0,0,152,96Zm-8,48H112V112h32Zm88,0H216V112h16a8,8,0,0,0,0-16H216V56a16,16,0,0,0-16-16H160V24a8,8,0,0,0-16,0V40H112V24a8,8,0,0,0-16,0V40H56A16,16,0,0,0,40,56V96H24a8,8,0,0,0,0,16H40v32H24a8,8,0,0,0,0,16H40v40a16,16,0,0,0,16,16H96v16a8,8,0,0,0,16,0V216h32v16a8,8,0,0,0,16,0V216h40a16,16,0,0,0,16-16V160h16a8,8,0,0,0,0-16Zm-32,56H56V56H200v95.87s0,.09,0,.13,0,.09,0,.13V200Z\"/></svg>",
  "Concrete & Foundation Services": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M224,48H32a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H224a8,8,0,0,0,8-8V56A8,8,0,0,0,224,48ZM88,144V112h80v32Zm-48,0V112H72v32Zm144-32h32v32H184Zm32-16H136V64h80ZM120,64V96H40V64ZM40,160h80v32H40Zm96,32V160h80v32Z\"/></svg>",
  "Facility & Janitorial": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M235.5,216.81c-22.56-11-35.5-34.58-35.5-64.8V134.73a15.94,15.94,0,0,0-10.09-14.87L165,110a8,8,0,0,1-4.48-10.34l21.32-53a28,28,0,0,0-16.1-37,28.14,28.14,0,0,0-35.82,16,.61.61,0,0,0,0,.12L108.9,79a8,8,0,0,1-10.37,4.49L73.11,73.14A15.89,15.89,0,0,0,55.74,76.8C34.68,98.45,24,123.75,24,152a111.45,111.45,0,0,0,31.18,77.53A8,8,0,0,0,61,232H232a8,8,0,0,0,3.5-15.19ZM67.14,88l25.41,10.3a24,24,0,0,0,31.23-13.45l21-53c2.56-6.11,9.47-9.27,15.43-7a12,12,0,0,1,6.88,15.92L145.69,93.76a24,24,0,0,0,13.43,31.14L184,134.73V152c0,.33,0,.66,0,1L55.77,101.71A108.84,108.84,0,0,1,67.14,88Zm48,128a87.53,87.53,0,0,1-24.34-42,8,8,0,0,0-15.49,4,105.16,105.16,0,0,0,18.36,38H64.44A95.54,95.54,0,0,1,40,152a85.9,85.9,0,0,1,7.73-36.29l137.8,55.12c3,18,10.56,33.48,21.89,45.16Z\"/></svg>",
  "Field Service Software": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H40V56H216V200ZM80,84A12,12,0,1,1,68,72,12,12,0,0,1,80,84Zm40,0a12,12,0,1,1-12-12A12,12,0,0,1,120,84Z\"/></svg>",
  "Gutter": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M158.66,196.44l-32,48a8,8,0,1,1-13.32-8.88l32-48a8,8,0,0,1,13.32,8.88ZM232,92a76.08,76.08,0,0,1-76,76H132.28l-29.62,44.44a8,8,0,1,1-13.32-8.88L113.05,168H76A52,52,0,0,1,76,64a53.26,53.26,0,0,1,8.92.76A76.08,76.08,0,0,1,232,92Zm-16,0A60.06,60.06,0,0,0,96,88.46a8,8,0,0,1-16-.92q.21-3.66.77-7.23A38.11,38.11,0,0,0,76,80a36,36,0,0,0,0,72h80A60.07,60.07,0,0,0,216,92Z\"/></svg>",
  "HVAC/Components Manufacturing": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M116,176a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h28A8,8,0,0,1,116,176Zm60-8H148a8,8,0,0,0,0,16h28a8,8,0,0,0,0-16Zm64,48a8,8,0,0,1-8,8H24a8,8,0,0,1,0-16h8V88a8,8,0,0,1,12.8-6.4L96,120V88a8,8,0,0,1,12.8-6.4l38.74,29.05L159.1,29.74A16.08,16.08,0,0,1,174.94,16h18.12A16.08,16.08,0,0,1,208.9,29.74l15,105.13s.08.78.08,1.13v72h8A8,8,0,0,1,240,216Zm-77.86-94.4,8.53,6.4h36.11L193.06,32H174.94ZM48,208H208V144H168a8,8,0,0,1-4.8-1.6l-14.4-10.8,0,0L112,104v32a8,8,0,0,1-12.8,6.4L48,104Z\"/></svg>",
  "Industrial Supplies & Distribution": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32l80.34,44-29.77,16.3-80.35-44ZM128,120,47.66,76l33.9-18.56,80.34,44ZM40,90l80,43.78v85.79L40,175.82Zm176,85.78h0l-80,43.79V133.82l32-17.51V152a8,8,0,0,0,16,0V107.55L216,90v85.77Z\"/></svg>",
  "Junk Removal": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M216,48H176V40a24,24,0,0,0-24-24H104A24,24,0,0,0,80,40v8H40a8,8,0,0,0,0,16h8V208a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V64h8a8,8,0,0,0,0-16ZM96,40a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96Zm96,168H64V64H192ZM112,104v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm48,0v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Z\"/></svg>",
  "Mechanical Contracting": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm88-29.84q.06-2.16,0-4.32l14.92-18.64a8,8,0,0,0,1.48-7.06,107.21,107.21,0,0,0-10.88-26.25,8,8,0,0,0-6-3.93l-23.72-2.64q-1.48-1.56-3-3L186,40.54a8,8,0,0,0-3.94-6,107.71,107.71,0,0,0-26.25-10.87,8,8,0,0,0-7.06,1.49L130.16,40Q128,40,125.84,40L107.2,25.11a8,8,0,0,0-7.06-1.48A107.6,107.6,0,0,0,73.89,34.51a8,8,0,0,0-3.93,6L67.32,64.27q-1.56,1.49-3,3L40.54,70a8,8,0,0,0-6,3.94,107.71,107.71,0,0,0-10.87,26.25,8,8,0,0,0,1.49,7.06L40,125.84Q40,128,40,130.16L25.11,148.8a8,8,0,0,0-1.48,7.06,107.21,107.21,0,0,0,10.88,26.25,8,8,0,0,0,6,3.93l23.72,2.64q1.49,1.56,3,3L70,215.46a8,8,0,0,0,3.94,6,107.71,107.71,0,0,0,26.25,10.87,8,8,0,0,0,7.06-1.49L125.84,216q2.16.06,4.32,0l18.64,14.92a8,8,0,0,0,7.06,1.48,107.21,107.21,0,0,0,26.25-10.88,8,8,0,0,0,3.93-6l2.64-23.72q1.56-1.48,3-3L215.46,186a8,8,0,0,0,6-3.94,107.71,107.71,0,0,0,10.87-26.25,8,8,0,0,0-1.49-7.06Zm-16.1-6.5a73.93,73.93,0,0,1,0,8.68,8,8,0,0,0,1.74,5.48l14.19,17.73a91.57,91.57,0,0,1-6.23,15L187,173.11a8,8,0,0,0-5.1,2.64,74.11,74.11,0,0,1-6.14,6.14,8,8,0,0,0-2.64,5.1l-2.51,22.58a91.32,91.32,0,0,1-15,6.23l-17.74-14.19a8,8,0,0,0-5-1.75h-.48a73.93,73.93,0,0,1-8.68,0,8,8,0,0,0-5.48,1.74L100.45,215.8a91.57,91.57,0,0,1-15-6.23L82.89,187a8,8,0,0,0-2.64-5.1,74.11,74.11,0,0,1-6.14-6.14,8,8,0,0,0-5.1-2.64L46.43,170.6a91.32,91.32,0,0,1-6.23-15l14.19-17.74a8,8,0,0,0,1.74-5.48,73.93,73.93,0,0,1,0-8.68,8,8,0,0,0-1.74-5.48L40.2,100.45a91.57,91.57,0,0,1,6.23-15L69,82.89a8,8,0,0,0,5.1-2.64,74.11,74.11,0,0,1,6.14-6.14A8,8,0,0,0,82.89,69L85.4,46.43a91.32,91.32,0,0,1,15-6.23l17.74,14.19a8,8,0,0,0,5.48,1.74,73.93,73.93,0,0,1,8.68,0,8,8,0,0,0,5.48-1.74L155.55,40.2a91.57,91.57,0,0,1,15,6.23L173.11,69a8,8,0,0,0,2.64,5.1,74.11,74.11,0,0,1,6.14,6.14,8,8,0,0,0,5.1,2.64l22.58,2.51a91.32,91.32,0,0,1,6.23,15l-14.19,17.74A8,8,0,0,0,199.87,123.66Z\"/></svg>",
  "Pool Services": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M88,149.39a8,8,0,0,0,8-8V128h64v15.29a8,8,0,0,0,16,0V32a8,8,0,0,0-16,0V48H96V32a8,8,0,0,0-16,0V141.39A8,8,0,0,0,88,149.39ZM96,112V96h64v16Zm64-48V80H96V64ZM24,168a8,8,0,0,1,8-8c14.42,0,22.19,5.18,28.44,9.34C66,173.06,70.42,176,80,176s14-2.94,19.56-6.66c6.24-4.16,14-9.34,28.43-9.34s22.2,5.18,28.44,9.34c5.58,3.72,10,6.66,19.57,6.66s14-2.94,19.56-6.66c6.25-4.16,14-9.34,28.44-9.34a8,8,0,0,1,0,16c-9.58,0-14,2.94-19.56,6.66-6.25,4.16-14,9.34-28.44,9.34s-22.2-5.18-28.44-9.34C142,178.94,137.57,176,128,176s-14,2.94-19.56,6.66c-6.24,4.16-14,9.34-28.43,9.34s-22.19-5.18-28.44-9.34C46,178.94,41.58,176,32,176A8,8,0,0,1,24,168Zm208,40a8,8,0,0,1-8,8c-9.58,0-14,2.94-19.56,6.66-6.25,4.16-14,9.34-28.44,9.34s-22.2-5.18-28.44-9.34C142,218.94,137.57,216,128,216s-14,2.94-19.56,6.66c-6.24,4.16-14,9.34-28.43,9.34s-22.19-5.18-28.44-9.34C46,218.94,41.58,216,32,216a8,8,0,0,1,0-16c14.42,0,22.19,5.18,28.44,9.34C66,213.06,70.42,216,80,216s14-2.94,19.56-6.66c6.24-4.16,14-9.34,28.43-9.34s22.2,5.18,28.44,9.34c5.58,3.72,10,6.66,19.57,6.66s14-2.94,19.56-6.66c6.25-4.16,14-9.34,28.44-9.34A8,8,0,0,1,232,208Z\"/></svg>",
  "Refrigeration Services": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M223.77,150.09a8,8,0,0,1-5.86,9.68l-24.64,6,6.46,24.11a8,8,0,0,1-5.66,9.8A8.25,8.25,0,0,1,192,200a8,8,0,0,1-7.72-5.93l-7.72-28.8L136,141.86v46.83l21.66,21.65a8,8,0,0,1-11.32,11.32L128,203.31l-18.34,18.35a8,8,0,0,1-11.32-11.32L120,188.69V141.86L79.45,165.27l-7.72,28.8A8,8,0,0,1,64,200a8.25,8.25,0,0,1-2.08-.27,8,8,0,0,1-5.66-9.8l6.46-24.11-24.64-6a8,8,0,0,1,3.82-15.54l29.45,7.23L112,128,71.36,104.54l-29.45,7.23A7.85,7.85,0,0,1,40,112a8,8,0,0,1-1.91-15.77l24.64-6L56.27,66.07a8,8,0,0,1,15.46-4.14l7.72,28.8L120,114.14V67.31L98.34,45.66a8,8,0,0,1,11.32-11.32L128,52.69l18.34-18.35a8,8,0,0,1,11.32,11.32L136,67.31v46.83l40.55-23.41,7.72-28.8a8,8,0,0,1,15.46,4.14l-6.46,24.11,24.64,6A8,8,0,0,1,216,112a7.85,7.85,0,0,1-1.91-.23l-29.45-7.23L144,128l40.64,23.46,29.45-7.23A8,8,0,0,1,223.77,150.09Z\"/></svg>",
  "Tree Care": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M198.1,62.59a76,76,0,0,0-140.2,0A71.71,71.71,0,0,0,16,127.8C15.9,166,48,199,86.14,200A72.09,72.09,0,0,0,120,192.47V232a8,8,0,0,0,16,0V192.47A72.17,72.17,0,0,0,168,200l1.82,0C208,199,240.11,166,240,127.8A71.71,71.71,0,0,0,198.1,62.59ZM169.45,184a56.08,56.08,0,0,1-33.45-10v-41l43.58-21.78a8,8,0,1,0-7.16-14.32L136,115.06V88a8,8,0,0,0-16,0v51.06L83.58,120.84a8,8,0,1,0-7.16,14.32L120,156.94v17a56,56,0,0,1-33.45,10C56.9,183.23,31.92,157.52,32,127.84A55.77,55.77,0,0,1,67.11,76a8,8,0,0,0,4.53-4.67,60,60,0,0,1,112.72,0A8,8,0,0,0,188.89,76,55.79,55.79,0,0,1,224,127.84C224.08,157.52,199.1,183.23,169.45,184Z\"/></svg>",
  "Energy & Fuel Delivery": AVOCA_INDUSTRY_ICONS["Energy (Oil & Gas)"],
  "Moving Services": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M255.42,117l-14-35A15.93,15.93,0,0,0,226.58,72H192V64a8,8,0,0,0-8-8H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H49a32,32,0,0,0,62,0h50a32,32,0,0,0,62,0h17a16,16,0,0,0,16-16V120A7.94,7.94,0,0,0,255.42,117ZM192,88h34.58l9.6,24H192ZM32,72H176v64H32ZM80,208a16,16,0,1,1,16-16A16,16,0,0,1,80,208Zm81-24H111a32,32,0,0,0-62,0H32V152H176v12.31A32.11,32.11,0,0,0,161,184Zm31,24a16,16,0,1,1,16-16A16,16,0,0,1,192,208Zm48-24H223a32.06,32.06,0,0,0-31-24V128h48Z\"/></svg>",
});
/* Custom dropdowns for every .cta-f <select> (hero + closing form). The native select stays (hidden) as the value store,
 * so the forms' progress/validation code keeps working via its change events. */
(() => {
  const CHEV = '<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  let openDd = null;
  const close = (dd) => { if (!dd) return; dd.classList.remove("open", "up");
    const l = dd._list; if (l) { l.classList.remove("show"); setTimeout(() => { if (!dd.classList.contains("open")) dd.appendChild(l); }, 220); } dd.querySelector(".dd-btn").setAttribute("aria-expanded", "false"); if (openDd === dd) openDd = null; };
  document.querySelectorAll(".cta-f select").forEach((sel) => {
    const field = sel.closest(".cta-f"), ph = sel.options[0].textContent;
    const opts = [...sel.options].slice(1).map((o) => o.textContent);
    field.querySelectorAll(":scope > svg").forEach((s) => s.remove());
    // the field is a <label>; turn it into a plain div so clicks don't bounce focus to the hidden select
    const box = document.createElement("div"); box.className = field.className + " dd";
    field.replaceWith(box); box.appendChild(sel);
    box.insertAdjacentHTML("beforeend", `<button type="button" class="dd-btn" aria-haspopup="listbox" aria-expanded="false"><span class="dd-lab">${ph}</span><span class="dd-val"></span>${CHEV}</button>` +
      `<div class="dd-list" role="listbox">${opts.length > 5 ? `<div class="dd-search"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 11l3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><input type="text" placeholder="Search" aria-label="Search options"></div>` : ""}<div class="dd-none" hidden>No matches</div>${opts.map((o, i) => `<div class="dd-opt" role="option" data-i="${i}">${AVOCA_INDUSTRY_ICONS[o] ? `<i class="dd-ic">${AVOCA_INDUSTRY_ICONS[o]}</i>` : ""}<span>${o}</span></div>`).join("")}</div>`);
    const btn = box.querySelector(".dd-btn"), list = box.querySelector(".dd-list"), items = [...list.querySelectorAll(".dd-opt")], val = box.querySelector(".dd-val");
    const q = list.querySelector(".dd-search input"), none = list.querySelector(".dd-none");
    const visible = () => items.filter((it) => !it.hidden);
    box._list = list; list.classList.add("dd-float");
    let act = -1;
    const setAct = (i, kb) => { act = i; items.forEach((it, j) => it.classList.toggle("act", j === i)); if (kb && items[i]) items[i].scrollIntoView({ block: "nearest" }); };
    const moveAct = (d) => { const v = visible(); if (!v.length) return; const k = v.indexOf(items[act]); setAct(+v[(k + d + v.length) % v.length].dataset.i, true); };
    const filter = () => {
      const t = q.value.trim().toLowerCase();
      items.forEach((it) => (it.hidden = !!t && !opts[+it.dataset.i].toLowerCase().includes(t)));
      none.hidden = visible().length > 0;
      const v = visible(); if (v.length && (!items[act] || items[act].hidden)) setAct(+v[0].dataset.i, true);
    };
    if (q) {
      q.addEventListener("input", filter);
      q.addEventListener("keydown", (e) => {
        if (["ArrowDown", "ArrowUp"].includes(e.key)) { e.preventDefault(); moveAct(e.key === "ArrowDown" ? 1 : -1); }
        else if (e.key === "Enter") { e.preventDefault(); if (items[act] && !items[act].hidden) choose(act); }
        else if (e.key === "Escape") { close(box); btn.focus(); }
        else if (e.key === "Tab") close(box);
      });
    }
    const choose = (i) => {
      sel.value = opts[i]; val.innerHTML = (AVOCA_INDUSTRY_ICONS[opts[i]] ? `<i class="dd-ic">${AVOCA_INDUSTRY_ICONS[opts[i]]}</i>` : "") + `<span>${opts[i]}</span>`; box.classList.add("has");
      items.forEach((it, j) => it.setAttribute("aria-selected", j === i));
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      close(box); btn.focus();
    };
    const open = () => {
      if (openDd && openDd !== box) close(openDd);
      box.classList.add("open"); btn.setAttribute("aria-expanded", "true"); openDd = box;
      const r = box.getBoundingClientRect();
      (box.closest("dialog") || document.body).appendChild(list); // inside a modal <dialog> the list must live in its top layer
      Object.assign(list.style, { left: r.left - 1 + "px", top: r.bottom + 6 + "px", width: r.width + 2 + "px", maxHeight: "" });
      // (Dec 15) inside a dialog with a transform/containment the fixed list is placed against the dialog, not the window: correct by what it measures
      // a list that would run past the bottom of the window opens above the field instead (whichever side has more room,
      // capped to it). (Dec 15) Esteban: phones too, not just desktop.
      list.classList.remove("dd-up");
      { const h = list.offsetHeight, below = innerHeight - r.bottom - 14, above = r.top - 24;
        if (h > below && above > below) {
          if (h > above) list.style.maxHeight = above + "px";
          list.style.top = r.top - 16 - Math.min(h, above) + "px"; list.classList.add("dd-up"); // clears the notched label on the top border
        } else if (h > below) list.style.maxHeight = Math.max(120, below) + "px"; }
      // (Dec 15) inside a dialog with a transform/containment the fixed list is placed against the dialog, not the window: correct by what it measures
      { const want = parseFloat(list.style.top), lr = list.getBoundingClientRect(), dx = lr.left - (r.left - 1), dy = lr.top - want;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) Object.assign(list.style, { left: r.left - 1 - dx + "px", top: want - dy + "px" }); }
      requestAnimationFrame(() => list.classList.add("show"));
      if (q) { q.value = ""; filter(); if (!matchMedia("(max-width: 760px)").matches) setTimeout(() => q.focus({ preventScroll: true }), 30); } // (Dec 15) phones: no keyboard on open
      setAct(Math.max(0, opts.indexOf(sel.value)), true);
    };
    btn.addEventListener("click", (e) => { e.preventDefault(); box.classList.contains("open") ? close(box) : open(); });
    list.addEventListener("mousedown", (e) => { if (!e.target.closest(".dd-search")) e.preventDefault(); }); // keep focus (no blur flicker), except in search
    items.forEach((it, i) => { it.addEventListener("click", () => choose(i)); it.addEventListener("mousemove", () => act !== i && setAct(i)); });
    btn.addEventListener("keydown", (e) => {
      const isOpen = box.classList.contains("open");
      if (["ArrowDown", "ArrowUp"].includes(e.key)) { e.preventDefault(); if (!isOpen) return open(); moveAct(e.key === "ArrowDown" ? 1 : -1); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); isOpen && act >= 0 ? choose(act) : open(); }
      else if (e.key === "Escape") { close(box); }
      else if (e.key === "Tab") close(box);
    });
  });
  document.addEventListener("mousedown", (e) => { if (openDd && !openDd.contains(e.target) && !openDd._list.contains(e.target)) close(openDd); });
  addEventListener("scroll", () => openDd && close(openDd), { passive: true });
  addEventListener("resize", () => openDd && close(openDd));
  // once the hero box has finished growing, let lists escape its clip
  const hf = document.getElementById("heroEmailForm");
  if (hf) new MutationObserver(() => { if (hf.classList.contains("open") && !hf.classList.contains("opened") && !hf._opT) hf._opT = setTimeout(() => { hf._opT = 0; if (hf.classList.contains("open")) hf.classList.add("opened"); }, 650); }).observe(hf, { attributes: true, attributeFilter: ["class"] });
})();

/* Floating labels for the text inputs in both forms (closing email, Phone, Company name): the placeholder becomes a
 * label that lifts into a small header on focus / when filled — same behaviour as the hero's Business Email. */
// (Dec 14) runs once the page has parsed, so forms printed after this script (modals) get labels too; also covers the
// password and events subscribe fields, so every form shares the notched focus (styles.css)
const avocaFloatLabels = () => {
  document.querySelectorAll(".cta-email input, .cta-f input, .ux-field input, .ev-email input, .dm-email input").forEach((inp) => {
    if (inp.closest(".fl-wrap")) return;
    if (inp.closest(".dd-search")) return; // dropdown search keeps a plain placeholder
    const wrap = inp.parentElement, text = inp.getAttribute("placeholder");
    if (!text || text === " ") return;
    inp.setAttribute("placeholder", " ");
    if (!inp.getAttribute("aria-label")) inp.setAttribute("aria-label", text);
    wrap.classList.add("fl-wrap");
    const lab = document.createElement("span"); lab.className = "fl-lab"; lab.textContent = text;
    inp.after(lab);
  });
};
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", avocaFloatLabels); else avocaFloatLabels();
