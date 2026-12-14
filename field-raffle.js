/* /field/raffle (Dec 14): live's HubSpot raffle form (portal 47270154, form f2539e01-…) in the site's own fields.
 * Submits to HubSpot's public form-submission API (no key), then /internal/raffle-success, as live does. */
(() => {
  const f = document.getElementById("rfForm"); if (!f) return;
  const err = f.querySelector(".rf-err"), btn = f.querySelector('button[type="submit"]');
  const PORTAL = "47270154", FORM = "f2539e01-2c34-4e67-a7cf-69ff77d17778";
  const v = (n) => (f.elements[n].value || "").trim();
  const fail = (m, el) => { err.textContent = m; err.hidden = false; if (el) el.focus(); };
  f.addEventListener("submit", async (e) => {
    e.preventDefault(); err.hidden = true;
    for (const n of ["firstname", "lastname", "email", "phone", "technician_count"]) if (!v(n)) return fail("Fill in every field.", f.elements[n]);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) return fail("Enter a valid email.", f.elements.email);
    if (v("phone").replace(/\D/g, "").length < 10) return fail("Enter a valid phone number.", f.elements.phone);
    const q = new URLSearchParams(location.search), hutk = (document.cookie.match(/(?:^|; )hubspotutk=([^;]+)/) || [])[1];
    const fields = [["0-1", "firstname"], ["0-1", "lastname"], ["0-1", "email"], ["0-1", "phone"], ["0-2", "technician_count"]].map(([o, n]) => ({ objectTypeId: o, name: n, value: v(n) }));
    fields.push({ objectTypeId: "0-1", name: "i_am_interested_in_being_contacted_by_the_avoca_team", value: String(f.elements.i_am_interested_in_being_contacted_by_the_avoca_team.checked) });
    for (const k of ["utm_source", "utm_medium", "utm_term", "utm_content", "utm_campaign"]) if (q.get(k)) fields.push({ objectTypeId: "0-1", name: k, value: q.get(k) });
    fields.push({ objectTypeId: "0-1", name: "form_submission_url", value: location.href });
    btn.disabled = true;
    try {
      const r = await fetch(`https://api.hsforms.com/submissions/v3/integration/submit/${PORTAL}/${FORM}`, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fields, context: { pageUri: location.href, pageName: document.title, ...(hutk ? { hutk } : {}) } }) });
      if (!r.ok) throw new Error(r.status);
      location.href = "/internal/raffle-success";
    } catch { btn.disabled = false; fail("Something went wrong. Try again."); }
  });
})();
