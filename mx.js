/* v1 masthead: mute toggle for the hero footage, and the "Latest bookings" list that rotates through sets
 * (Mercor's "Latest roles" pattern), synced to which customer is on screen. */
(() => {
  const v = document.getElementById("eraVideo"), mute = document.getElementById("mxMute");
  if (v && mute) mute.addEventListener("click", () => {
    v.muted = !v.muted;
    if (!v.muted) { v.volume = 1; v.play().catch(() => {}); }
    mute.setAttribute("aria-pressed", String(!v.muted));
    mute.setAttribute("aria-label", v.muted ? "Unmute video" : "Mute video");
  });

  // The hero loop is 9 sections of 7s: Sila, Genz-Ryan, Four Seasons, three times over. The logo, proof stats and
  // product moment follow whichever customer is on screen. Stats are from each customer's story; moments are illustrative.
  const A = "assets/";
  const CHECK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5"/></svg>';
  const PHONE = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 11.6v2a1.3 1.3 0 0 1-1.4 1.3 13 13 0 0 1-5.7-2 12.8 12.8 0 0 1-3.9-4A13 13 0 0 1 1.5 3.2 1.3 1.3 0 0 1 2.8 1.8h2a1.3 1.3 0 0 1 1.3 1.1c.1.6.2 1.3.5 1.9a1.3 1.3 0 0 1-.3 1.4l-.8.8a10.4 10.4 0 0 0 3.9 3.9l.8-.8a1.3 1.3 0 0 1 1.4-.3c.6.2 1.3.4 1.9.5a1.3 1.3 0 0 1 1.1 1.3z" fill="currentColor" fill-opacity=".32" stroke="none"/><path d="M14.5 11.6v2a1.3 1.3 0 0 1-1.4 1.3 13 13 0 0 1-5.7-2 12.8 12.8 0 0 1-3.9-4A13 13 0 0 1 1.5 3.2 1.3 1.3 0 0 1 2.8 1.8h2a1.3 1.3 0 0 1 1.3 1.1c.1.6.2 1.3.5 1.9a1.3 1.3 0 0 1-.3 1.4l-.8.8a10.4 10.4 0 0 0 3.9 3.9l.8-.8a1.3 1.3 0 0 1 1.4-.3c.6.2 1.3.4 1.9.5a1.3 1.3 0 0 1 1.1 1.3z"/></svg>';
  // each customer gets a different product moment (illustrative), matched to what their story credits Avoca with
  const CAL = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="11" height="3" fill="currentColor" fill-opacity=".32" stroke="none"/><rect x="2.5" y="3.5" width="11" height="10" rx="1.5"/><path d="M2.5 6.5h11M5.5 2v3M10.5 2v3"/></svg>';
  const MSG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 13.5 4v6a1.5 1.5 0 0 1-1.5 1.5H6l-3.5 2.5z" fill="currentColor" fill-opacity=".32" stroke="none"/><path d="M2.5 4a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 13.5 4v6a1.5 1.5 0 0 1-1.5 1.5H6l-3.5 2.5z"/></svg>';
  // one Sierra-style moment per customer: the agent mark, a channel badge, and one line the agent says (illustrative)
  // three customers, three products: one persistent glass card; only the product, badge and line change (illustrative lines)
  const MOMENTS = {
    scheduler: { badge: CAL, product: "Web Scheduler", line: "You’re booked for Tuesday, 10 to 12. We’ll text you when your tech is on the way." },
    outbound: { badge: MSG, product: "Outbound", line: "Hi Dana, your AC tune-up is due. Want me to book you in for Thursday morning?" },
    csr: { badge: PHONE, product: "AI CSR", line: "Thanks for calling Four Seasons, this is Sarah. I can get a tech out today between 2 and 4." },
  };
  const CUST = [
    { name: "Sila Services", logo: A + "v1/sila-white.svg", w: 70, h: 46, story: "customer.html?slug=sila-services", btn: "Read Sila’s story", moment: "scheduler",
      stats: [["$100M+", "Revenue: $100M+ booked through Avoca (Jan. to Oct. ‘26)"], ["100,000+", "Jobs booked: 100,000+ by Avoca (Jan. to Oct. ‘26)"]] },
    { name: "Genz-Ryan", logo: A + "v1/genzryan-color.png", w: 124, h: 46, raw: true, story: "customer.html?slug=genz-ryan-outbound", btn: "Read Genz-Ryan’s story", moment: "outbound",
      stats: [["+25%", "Conversion rate since turning on the Avoca AI CSR"], ["100%", "Of incoming calls answered by Avoca AI"]] },
    { name: "Four Seasons", logo: A + "v1/fourseasons-white.svg", w: 237, h: 40, raw: true, story: "customers.html", btn: "See all customer stories", moment: "csr",
      stats: [["150,000+", "Talk minutes handled by Avoca"], ["50%", "Of inbound calls handled by Avoca AI"]] },
  ];
  const list = document.getElementById("mxMoment"), dots = document.querySelector(".mx-dots"), stage = document.querySelector(".mx-stage");
  if (!list || !dots || !stage || !v) return;
  const logo = stage.querySelector(".mx-logo"), stats = [...stage.querySelectorAll(".mx-stat")];
  const brand = document.createElement("span"); brand.className = "mx-logo-text"; logo.after(brand);
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fade = [...stats, logo, brand];
  // the card is built once and stays put; switching customers only swaps its contents
  list.innerHTML = `<div class="mm-card"><span class="mm-agent"><span class="mm-badge"></span><i class="mm-avoca"><img src="assets/logo-icon.svg" width="11" height="11" alt="" /></i></span><span class="mm-prod"></span><p class="mm-line"></p></div>`;
  const badge = list.querySelector(".mm-badge"), prod = list.querySelector(".mm-prod"), line = list.querySelector(".mm-line");
  function setMoment(m) {
    badge.innerHTML = m.badge; prod.textContent = m.product;
    line.innerHTML = m.line.split(" ").map((w, k) => `<span style="--k:${k}">${w}</span>`).join(" ");
    list.classList.remove("play"); void list.offsetWidth; list.classList.add("play");
  }
  const render = (c) => {
    setMoment(MOMENTS[c.moment]);
    stats.forEach((st, k) => { st.querySelector("dt").textContent = c.stats[k][0]; st.querySelector("dd").textContent = c.stats[k][1]; });
    if (c.logo) { logo.hidden = false; brand.hidden = true; logo.src = c.logo; logo.width = c.w; logo.height = c.h; logo.alt = c.name; logo.classList.toggle("mx-logo-white", !!c.white); logo.classList.toggle("mx-logo-raw", !!c.raw); logo.style.width = c.w + "px"; logo.style.height = c.h + "px"; }
    else { logo.hidden = true; brand.hidden = false; brand.textContent = c.text; }
  };
  dots.innerHTML = CUST.map((c, k) => `<button type="button" role="tab" aria-label="${c.name}"></button>`).join("");
  const btns = [...dots.children];
  let cur = -1;
  const mark = () => btns.forEach((b, k) => b.setAttribute("aria-selected", String(k === cur)));
  function show(k) {
    if (k === cur) return;
    const first = cur < 0; cur = k; mark();
    if (first || REDUCED) return render(CUST[k]);
    fade.forEach((el) => el.classList.add("mx-out"));
    setTimeout(() => { render(CUST[k]); fade.forEach((el) => { el.classList.remove("mx-out"); el.classList.add("mx-in"); }); void list.offsetWidth; fade.forEach((el) => el.classList.remove("mx-in")); }, 380);
  }
  const SECTIONS = 9;
  const sectionLen = () => (v.duration && isFinite(v.duration) ? v.duration / SECTIONS : 7);
  const sync = () => show(Math.floor(v.currentTime / sectionLen()) % 3);
  v.addEventListener("timeupdate", sync);
  // dots jump the film to that customer's next section
  btns.forEach((b, k) => b.addEventListener("click", () => {
    const L = sectionLen(), sec = Math.floor(v.currentTime / L);
    let n = sec + 1; while (n % 3 !== k) n++;
    v.currentTime = (n % SECTIONS) * L + 0.05; show(k);
  }));
  show(0);

  // on page load: proof stats count up and the product card rises in (once)
  (function intro() {
    if (REDUCED) return;
    const stage = document.querySelector(".mx-stage"); stage.classList.add("mx-intro");
    const fmt = (n, tpl) => { const d = tpl.match(/[\d,.]+/)[0], dec = (d.split(".")[1] || "").length;
      let v = dec ? n.toFixed(dec) : Math.round(n).toString(); if (d.includes(",")) v = Number(v).toLocaleString("en-US"); return tpl.replace(d, v); };
    stats.forEach((st, k) => {
      const dt = st.querySelector("dt"), tpl = dt.textContent, to = parseFloat(tpl.replace(/[^\d.]/g, ""));
      if (!isFinite(to)) return;
      dt.textContent = fmt(0, tpl);
      const t0 = performance.now() + 450 + k * 180, D = 1600;
      const tick = (now) => { const x = Math.max(0, Math.min(1, (now - t0) / D)), e = 1 - Math.pow(1 - x, 4);
        if (dt.textContent.replace(/[\d,.]/g, "") === tpl.replace(/[\d,.]/g, "")) dt.textContent = fmt(to * e, tpl);
        if (x < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    setTimeout(() => stage.classList.remove("mx-intro"), 2600);
  })();
})();

/* Legibility: much of the Home Hero cut is bright UI footage, so the overlay ink follows the frame.
 * Every 250ms the area under the overlay is sampled (tiny canvas); bright frames switch the overlay to navy. */
(() => {
  const v = document.getElementById("eraVideo"), stage = document.querySelector(".mx-stage");
  if (!v || !stage) return;
  const c = document.createElement("canvas"); c.width = 32; c.height = 18;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  let light = false, broken = false;
  function sample() {
    if (broken || v.readyState < 2 || document.hidden || v.paused) return;
    try {
      ctx.drawImage(v, 0, 0, 32, 18);
      const d = ctx.getImageData(0, 0, 32, 18).data;
      let sum = 0, n = 0;
      for (let y = 0; y < 18; y++) for (let x = 0; x < 32; x++) {
        if (y > 3 && y < 10) continue;            // the overlay lives in the top band and the bottom ~45%
        const i = (y * 32 + x) * 4; sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; n++;
      }
      const lum = sum / n;                         // hysteresis so mid-tone frames don't flicker
      const next = light ? lum > 140 : lum > 165;
      if (next !== light) { light = next; stage.classList.toggle("mx-light", light); }
    } catch (e) { broken = true; }                 // canvas tainted (e.g. Safari native HLS): keep white ink + scrim
  }
  setInterval(sample, 250);
})();
