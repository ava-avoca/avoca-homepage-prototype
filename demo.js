/* Book a Demo (demo.html): two-step form on the left (email, then the same fields as the closing CTA; prototype, nothing is sent),
 * customer stories on the right (data/customers.js): photo carousel with arrows + dots, the story's result in the card below. */
(() => {
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const img = (u, w) => (u ? `${u}${u.includes("?") ? "&" : "?"}w=${w}&auto=format` : "");

  // ---- form ----
  const root = document.getElementById("dmForm");
  if (root) {
    const s1 = document.getElementById("dmStep1"), s2 = document.getElementById("dmStep2"), title = document.getElementById("dmTitle");
    const email = s1.querySelector("input");
    s1.addEventListener("submit", (e) => {
      e.preventDefault();
      const ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim());
      s1.querySelector(".dm-err").hidden = ok; if (!ok) return email.focus();
      window.avocaLead?.({ email: email.value, partial_demo_submission: "true" });
      root.dataset.step = "2"; title.textContent = "Tell us about your business";
      s1.hidden = true; s2.hidden = false; // (Dec 14) step two drops the email field s2.classList.add("entering"); // fields stagger in (styles.css ctaFieldUp)
      s2.querySelector("input, select")?.focus({ preventScroll: true });
    });
    s2.addEventListener("change", (e) => e.target.closest(".cta-f")?.classList.toggle("has", !!e.target.value));
    s2.addEventListener("submit", (e) => {
      e.preventDefault();
      if (window.avocaCheck && !window.avocaCheck(s2)) return;
      window.avocaBook?.(s2, email.value); // Chili Piper scheduler (cta-form.js)
      s1.hidden = s2.hidden = true; root.querySelector(".dm-done").hidden = false; title.textContent = "You're booked in";
    });
  }

  // ---- customer carousel ----
  const media = document.getElementById("dmMedia"), story = document.getElementById("dmStory");
  // (Dec 14) Esteban: only stories with a video; each card shows one ROI figure and opens its video in a modal.
  // ROI figures are quoted from each customer's own Sanity case study (impact bullets / ROI summary), never made up.
  const ROI = { "milestone-electric-scaling": ["85–90%", "AI booking rate, up from ~80%"], "hl-bowman": ["70%", "Revenue growth year over year"],
    "sila-services": ["$100M+", "Revenue booked through Avoca this year"], "gbi-pools-outbound": ["<5 min", "Lead response time, down from 24 hours"],
    "shipley-energy-complexity": ["39", "Calls handled at once on the coldest days"], "lodi-garage-door-record-months": ["70%", "Closing rate"],
    "brody-pennell-platform-consolidation": ["90%", "Booking rate, up from ~70%"], "rescue-air": ["~$250", "Recovered per call that used to be missed"],
    "top-flight-electric": ["75%", "Booking rate, up from 10%"], "call-dad": ["78%", "Of all calls handled entirely by AI"],
    "my-plumber-plus": ["17%", "Higher booking rate on AI-handled calls"], "aire-serv": ["70%", "Booking increase"] };
  // clean local marks (the navy filter turned square, backed Sanity logos into a solid blob); wide transparent Sanity logos keep the filter;
  // anything else shows the name
  const LOGO = { "Lodi Garage Door": "assets/l-lodi.svg", "Sila Services": "assets/l-sila.svg", "Shipley Energy": "assets/l-shipley.svg",
    "HL Bowman": "assets/customers/hlbowman-logo.svg", "Brody Pennell": "assets/customers/brody-dark.svg", "Call Dad": "assets/customers/calldad-wordmark.svg",
    "Top Flight Electric": "assets/customers/topflight-logo.svg" };
  const wide = (u) => { const m = /-(\d+)x(\d+)\.\w+$/.exec(u || ""); return m && +m[1] / +m[2] >= 2.2; };
  // GBI's mark is transparent black: keep the navy recolour so it matches the other marks
  const TINT = { "GBI Pools": "assets/customers/gbi-logo.png" };
  const logoOf = (c) => TINT[c.name] ? `<img class="dm-slogo is-tall" src="${TINT[c.name]}" alt="${esc(c.name)}">`
    : LOGO[c.name] ? `<img class="dm-slogo is-local" src="${LOGO[c.name]}" alt="${esc(c.name)}">`
    : wide(c.logo) ? `<img class="dm-slogo" src="${img(c.logo, 240)}" alt="${esc(c.name)}">` : `<b class="dm-sname">${esc(c.name)}</b>`;
  // (Dec 14) Esteban: every card needs a proper description: a full sentence, not a headline ("70% Booking Increase"),
  // a pull quote or a "Name: headline." title. First of roiSummary / excerpt that qualifies; stories with neither are left out.
  const okDesc = (t) => { t = String(t || "").trim(); return t.length >= 60 && /[.!]$/.test(t) && !/^["“']/.test(t) && !/^[^.]{0,40}:/.test(t) && !/\b(I|we|our|us|my)\b/i.test(t); };
  // (Dec 14) three lines max: a long description is cut to its first sentence(s) under ~180 characters
  const MAXD = 180;
  const shorten = (t) => { t = String(t || "").trim(); if (t.length <= MAXD) return t;
    let out = ""; for (const s of t.match(/[^.!]+[.!]+(\s|$)/g) || []) { if ((out + s).trim().length > MAXD) break; out += s; }
    return out.trim(); };
  const descOf = (c) => [c.roiSummary, c.excerpt].map(shorten).find(okDesc) || "";
  const ALL = (window.AVOCA_CUSTOMERS || []).filter((c) => (c.hero || c.thumb) && c.youtubeId && c.slug !== "brody-pennell-customer-service-legacy" && descOf(c))
    .map((c) => ({ ...c, desc: descOf(c), name: (c.title || "").split("|")[0].trim().replace(/^Brody Pennell.*/, "Brody Pennell") }));
  // video modal: YouTube with sound, plays in the page
  const vm = document.createElement("dialog"); vm.className = "dmv"; vm.setAttribute("aria-label", "Customer story video");
  vm.innerHTML = `<button type="button" class="dmv-x" aria-label="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button><div class="dmv-frame"></div>`;
  document.body.appendChild(vm);
  const closeV = () => vm.close();
  vm.addEventListener("close", () => { vm.querySelector(".dmv-frame").innerHTML = ""; document.documentElement.style.overflow = ""; if (!matchMedia("(prefers-reduced-motion: reduce)").matches) auto(); });
  vm.querySelector(".dmv-x").addEventListener("click", closeV);
  vm.addEventListener("click", (e) => { if (e.target === vm) closeV(); });
  const playV = (c) => {
    clearInterval(timer);
    vm.querySelector(".dmv-frame").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(c.youtubeId)}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${esc(c.name)} customer story" allow="autoplay; encrypted-media; fullscreen" allowfullscreen frameborder="0"></iframe>`;
    vm.showModal(); document.documentElement.style.overflow = "hidden";
  };
  if (!media || !ALL.length) return;
  let i = 0, timer = 0;
  media.innerHTML = ALL.map((c, k) => `<img class="dm-slide${k ? "" : " on"}" src="${img(c.hero || c.thumb, 1400)}" alt="" ${k ? 'loading="lazy"' : ""}>`).join("") + `
    <button type="button" class="dm-arrow dm-prev" aria-label="Previous story"><svg data-lt="arrow-right" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/></svg></button>
    <button type="button" class="dm-arrow dm-next" aria-label="Next story"><svg data-lt="arrow-right" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/></svg></button>
    <div class="dm-dots" role="tablist" aria-label="Stories">${ALL.map((c, k) => `<button type="button" role="tab" aria-label="${esc(c.name)}" aria-selected="${!k}"></button>`).join("")}</div>`;
  const show = (k) => {
    i = (k + ALL.length) % ALL.length; const c = ALL[i];
    media.querySelectorAll(".dm-slide").forEach((s, n) => s.classList.toggle("on", n === i));
    media.querySelectorAll(".dm-dots button").forEach((b, n) => b.setAttribute("aria-selected", String(n === i)));
    story.classList.add("swap");
    setTimeout(() => {
      const r = ROI[c.slug];
      story.innerHTML = `${logoOf(c)}
        <p class="dm-quote">${esc(c.desc)}</p>
        <div class="dm-roi-row">${r ? `<p class="dm-roi"><b>${esc(r[0])}</b><span>${esc(r[1])}</span></p>` : ""}
        <button type="button" class="dm-read dm-watch">See Case Study<svg data-lt="play" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/></svg></button></div>`;
      story.querySelector(".dm-watch").addEventListener("click", () => playV(c));
      story.classList.remove("swap");
    }, story.children.length ? 200 : 0);
  };
  const auto = () => { clearInterval(timer); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => show(i + 1), 7000); };
  media.querySelector(".dm-prev").addEventListener("click", () => { show(i - 1); auto(); });
  media.querySelector(".dm-next").addEventListener("click", () => { show(i + 1); auto(); });
  media.querySelectorAll(".dm-dots button").forEach((b, n) => b.addEventListener("click", () => { show(n); auto(); }));
  show(0); auto();
})();

// Long demo page: the closing button returns to the form; call samples play once their recording is in data/demo.json.
(() => {
  document.querySelectorAll("[data-dm-top]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    document.querySelector("#dmStep1 input")?.focus({ preventScroll: true });
  }));
  // call accordion: clicking a folded call opens it (and stops the one playing); play walks the transcript and fills the track
  const accs = [...document.querySelectorAll(".dm-acc")];
  let timer = 0, live = null;
  const stop = () => { clearInterval(timer); timer = 0; if (live) live.classList.remove("playing"); live = null; };
  accs.forEach((acc) => {
    const L = JSON.parse(acc.dataset.lines), line = acc.querySelector(".dm-acc-line"), fill = acc.querySelector(".dm-acc-fill"), dots = acc.querySelectorAll(".dm-acc-track b");
    let k = 0;
    const show = (n) => { k = n; line.textContent = L[k][1]; acc.classList.toggle("ai", L[k][0] === "Avoca");
      fill.style.width = (k / (L.length - 1)) * 100 + "%"; dots.forEach((b, j) => b.classList.toggle("on", j <= k)); };
    acc.querySelector(".dm-acc-tag").addEventListener("click", () => {
      if (acc.classList.contains("is-open")) return;
      stop();
      accs.forEach((a) => { const on = a === acc; a.classList.toggle("is-open", on); a.querySelector(".dm-acc-tag").setAttribute("aria-expanded", String(on)); });
    });
    acc.querySelector(".dm-acc-play").addEventListener("click", () => {
      if (live === acc) return stop();
      stop(); live = acc; acc.classList.add("playing"); if (k >= L.length - 1) show(0);
      timer = setInterval(() => { if (k >= L.length - 1) return stop(); show(k + 1); }, 2000);
    });
    acc.querySelector(".dm-acc-ff").addEventListener("click", () => show((k + 1) % L.length));
    show(0);
  });
})();

// Story band: the customer montage (Mux HLS) loads as it nears the screen, plays muted while on screen; reduced motion keeps the poster.
(() => {
  const v = document.querySelector(".dm-film"); if (!v) return;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches; let loaded = false;
  const load = () => { if (loaded) return; loaded = true; const u = v.dataset.hls;
    if (window.Hls?.isSupported()) { const h = new Hls({ capLevelToPlayerSize: true, maxBufferLength: 10, maxMaxBufferLength: 20 }); h.loadSource(u); h.attachMedia(v); } else v.src = u; };
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { load(); if (!RM) v.play().catch(() => {}); } else v.pause(); }, { rootMargin: "200px 0px" }).observe(v.closest("section"));

  // ---- fixed Book a Demo button: shows once the form has scrolled out of view, scrolls back up and focuses the form ----
  const fab = document.getElementById("dmFab"), formEl = document.getElementById("dmForm");
  if (fab && formEl && "IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => {
      const on = !en.isIntersecting && en.boundingClientRect.top < 0;
      fab.classList.toggle("on", on); fab.setAttribute("aria-hidden", on ? "false" : "true"); fab.tabIndex = on ? 0 : -1;
    }).observe(formEl);
    fab.addEventListener("click", (e) => {
      e.preventDefault(); window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      setTimeout(() => formEl.querySelector("input, select")?.focus({ preventScroll: true }), 500);
    });
  }
})();
