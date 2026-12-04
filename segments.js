// Segment pages: edges match the nav, hero photo parallax, coloured rows drive the side column, story quotes switch the photo.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const wide = matchMedia("(min-width: 1024px)");

  // (edges and hero parallax come from careers.js, which this page also loads)

  // ---- what Avoca does: click a row to open it (its line shows inside the coloured box; on desktop the side column shows
  // its proof, on mobile the proof opens in the box). One open at a time; clicking the open row closes it and brings back the intro.
  const rows = [...document.querySelectorAll(".sg-row button")];
  const out = document.getElementById("sgSide");
  if (rows.length && out) {
    const PS = out.querySelector(".sg-side-sub");
    const intro = PS ? out.innerHTML : null;
    const open = (i) => {
      rows.forEach((b, k) => { b.setAttribute("aria-expanded", String(k === i)); b.parentElement.classList.toggle("is-open", k === i); });
      const html = i < 0 ? intro : rows[i].parentElement.querySelector("template").innerHTML;
      if (html != null) { out.innerHTML = html; out.style.animation = "none"; void out.offsetWidth; out.style.animation = ""; }
    };
    rows.forEach((b, i) => b.addEventListener("click", () => open(b.getAttribute("aria-expanded") === "true" ? (intro === null ? i : -1) : i)));
    rows.forEach((b, i) => { if (b.getAttribute("aria-expanded") === "true") b.parentElement.classList.add("is-open"); });
  }

  // ---- featured story: tabs under the card switch the quote and the photo behind it; arrow keys and swipe too
  const box = document.getElementById("sgQuotes");
  if (box) {
    const qs = [...box.querySelectorAll(".sg-q")], tabs = [...box.querySelectorAll('[role="tab"]')];
    const bgs = [...document.querySelectorAll(".sg-st-bg")];
    let qi = 0;
    const showQ = (i, focus) => {
      qi = (i + qs.length) % qs.length;
      qs.forEach((q, k) => { q.classList.toggle("is-on", k === qi); q.toggleAttribute("aria-hidden", k !== qi); });
      bgs.forEach((b, k) => b.classList.toggle("is-on", k === qi));
      tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === qi)); t.tabIndex = k === qi ? 0 : -1; });
      if (focus) tabs[qi].focus();
    };
    tabs.forEach((t, k) => {
      t.addEventListener("click", () => showQ(k));
      t.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); showQ(qi + (e.key === "ArrowRight" ? 1 : -1), true); } });
    });
    let sx = null;
    box.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") sx = e.clientX; });
    box.addEventListener("pointerup", (e) => { if (sx != null && Math.abs(e.clientX - sx) > 40) showQ(qi + (e.clientX < sx ? 1 : -1)); sx = null; });
    if (tabs.length) showQ(0);
  }
  // ---- credibility line: each letter fills from grey to ink in reading order as the line scrolls up the screen
  const cred = document.querySelector(".sg-cred[data-reveal]");
  if (cred) {
    const ch = [];
    cred.querySelectorAll(".sg-cred-l").forEach((l) => {
      l.innerHTML = [...l.textContent].map((c) => (c === " " ? " " : "<i>" + c.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</i>")).join("");
      ch.push(...l.querySelectorAll("i"));
    });
    let rr = 0;
    const rv = () => {
      rr = 0;
      const r = cred.getBoundingClientRect();
      // 0 when the line's top is at 90% of the screen, 1 when it reaches 35%
      const v = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight * .9 - r.top) / (innerHeight * .55)));
      const n = Math.round(v * ch.length);
      ch.forEach((c, k) => c.classList.toggle("is-on", k < n));
    };
    addEventListener("scroll", () => { if (!rr) rr = requestAnimationFrame(rv); }, { passive: true });
    addEventListener("resize", () => { if (!rr) rr = requestAnimationFrame(rv); });
    rv();
  }
  // ---- problem -> solution field: no pinning. The main dots drift down their columns over the section's whole pass through
  // the viewport (0% = its top enters at the bottom, 100% = its bottom leaves at the top) and turn into solutions below the
  // line. Every dot also wanders on its own the whole time, like particles in an ether.
  const flow = document.querySelector(".sg-flow");
  if (flow) {
    const dots = [...flow.querySelectorAll(".sg-fl")], LINE = 44;
    const seed = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    // every dot is in flux: each wanders on its own slow loop (two sine waves, its own speed, phase and reach); the small
    // ambient dots roam further and faster than the labelled ones, so the field never sits still
    const amb = dots.map((el, i) => {
      const small = el.classList.contains("sg-fl-amb");
      return { ph: seed(i) * 6.28, ph2: seed(i + 9) * 6.28, sp: (small ? .45 : .3) + seed(i + 3) * (small ? .5 : .3), r: small ? 14 + seed(i + 5) * 22 : 8 + seed(i + 5) * 10 };
    });
    let p = 0, on = true;
    const place = (t) => {
      const m = !wide.matches, h = flow.offsetHeight;
      dots.forEach((el, i) => {
        const src = m ? el.dataset.m : el.dataset.d;
        if (!src) return;
        const [x, a, z] = src.split(",").map(Number), d = +(el.dataset.z || 0);
        // offset parallax: on top of the drift, each dot leads or lags by its depth, centred mid-scroll
        const oy = d * 140 * (p - 0.5), ox = d * 28 * (p - 0.5);
        const f = amb[i];
        // the wander moves the dot but doesn't decide which side of the line it's on, so labels don't flicker at the crossing
        const wx = reduce ? 0 : Math.sin(t * f.sp + f.ph) * f.r + Math.sin(t * f.sp * 2.3 + f.ph2) * f.r * .25;
        const wy = reduce ? 0 : Math.cos(t * f.sp * .8 + f.ph2) * f.r * .7 + Math.sin(t * f.sp * 1.7 + f.ph) * f.r * .2;
        const y = a + (z - a) * p + (oy / h) * 100;
        el.style.left = x + "%"; el.style.top = a + "%";
        el.style.transform = `translate3d(${(ox + wx).toFixed(1)}px, ${(((y - a) / 100) * h + wy).toFixed(1)}px, 0)`;
        el.classList.toggle("is-sol", y > LINE);
      });
    };
    const loop = (now) => {
      const r = flow.getBoundingClientRect();
      p = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      place(now / 1000);
      if (on && !reduce) requestAnimationFrame(loop);
    };
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(loop); }).observe(flow);
    addEventListener("resize", () => requestAnimationFrame(loop));
    requestAnimationFrame(loop);
  }
})();
