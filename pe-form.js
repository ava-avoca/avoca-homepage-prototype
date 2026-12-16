/* (Dec 11) PE modal form: email + interests + optional note -> api/pe-lead.js -> Slack #pe-nibbles. No demo booking on this page. */
(() => {
  const f = document.getElementById("peForm");
  if (!f) return;
  const email = f.querySelector('input[name="email"]'), err = f.querySelector(".cta-err"), btn = f.querySelector('button[type="submit"]'), label = btn.querySelector(".btn-label");
  const done = f.parentElement.querySelector(".pe-done"), idle = label.textContent;
  const fail = (m) => { err.textContent = m; err.hidden = false; };
  email.addEventListener("input", () => { err.hidden = true; });
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const v = email.value.trim(), dom = v.slice(v.indexOf("@") + 1).toLowerCase();
    // live-site rule: valid address, work domains only (free providers like gmail never reach the API)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || (window.FREE_EMAIL_DOMAINS && window.FREE_EMAIL_DOMAINS.has(dom))) { fail("Add in your business email."); email.focus(); return; }
    btn.disabled = true; label.textContent = "Sending…";
    const body = {
      email: email.value.trim(),
      interests: [...f.querySelectorAll('input[name="interest"]:checked')].map((c) => c.value),
      note: f.querySelector('textarea[name="note"]').value,
      company_site: f.querySelector(".pe-hp").value,
      page: location.pathname,
    };
    try {
      const r = await fetch("/api/pe-lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      if (r.status === 400) { const j = await r.json().catch(() => ({})); if (j.error) { fail("Add in your business email."); btn.disabled = false; label.textContent = idle; email.focus(); return; } }
      if (!r.ok) throw 0;
      const dlg = f.closest("dialog"); if (dlg) { const side = dlg.querySelector(".dm-side"); if (side) side.style.minHeight = side.offsetHeight + "px"; dlg.classList.add("is-sent"); } f.hidden = true; done.hidden = false; // (Dec 15) success replaces the whole form: check + thanks only
    } catch {
      fail("Something went wrong. Email us at all@avoca.ai."); btn.disabled = false; label.textContent = idle;
    }
  });
})();
