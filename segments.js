// Segment pages: edges match the nav, hero photo parallax, coloured rows drive the side column, story quotes switch the photo.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const wide = matchMedia("(min-width: 1024px)");

  // (edges and hero parallax come from careers.js, which this page also loads)

  // ---- what Avoca does: hover, focus or click a row and the side column shows it (desktop); tap opens it in place (mobile)
  const rows = [...document.querySelectorAll(".sg-row button")];
  const out = document.getElementById("sgSide");
  if (rows.length && out) {
    // with a default intro (no row pressed at load) the side column shows it until a row is hovered, and goes back to it on leave
    const intro = rows.some((b) => b.getAttribute("aria-pressed") === "true") ? null : out.innerHTML;
    let cur = intro === null ? 0 : -1;
    const show = (i) => {
      if (i === cur) return;
      cur = i;
      rows.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
      out.innerHTML = i < 0 ? intro : rows[i].parentElement.querySelector("template").innerHTML;
      out.style.animation = "none"; void out.offsetWidth; out.style.animation = "";
    };
    if (intro !== null) rows[0].closest("ul").addEventListener("pointerleave", () => wide.matches && show(-1));
    rows.forEach((b, i) => {
      b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && wide.matches && show(i));
      b.addEventListener("focus", () => wide.matches && show(i));
      b.addEventListener("click", () => {
        if (wide.matches) return show(i);
        const li = b.parentElement, open = !li.classList.contains("is-open");
        li.classList.toggle("is-open", open);
        b.setAttribute("aria-expanded", String(open));
      });
    });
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
  // line. The small ambient dots float on their own the whole time, like particles in an ether.
  const flow = document.querySelector(".sg-flow");
  if (flow) {
    const dots = [...flow.querySelectorAll(".sg-fl")], LINE = 44;
    const seed = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const amb = dots.map((el, i) => el.classList.contains("sg-fl-amb") ? { ph: seed(i) * 6.28, ph2: seed(i + 9) * 6.28, sp: .12 + seed(i + 3) * .18, r: 10 + seed(i + 5) * 18 } : null);
    let p = 0, on = true;
    const place = (t) => {
      const m = !wide.matches, h = flow.offsetHeight;
      dots.forEach((el, i) => {
        const src = m ? el.dataset.m : el.dataset.d;
        if (!src) return;
        const [x, a, z] = src.split(",").map(Number), d = +(el.dataset.z || 0);
        // offset parallax: on top of the drift, each dot leads or lags by its depth, centred mid-scroll
        let oy = d * 140 * (p - 0.5), ox = d * 28 * (p - 0.5);
        const f = amb[i];
        if (f && !reduce) { ox += Math.sin(t * f.sp + f.ph) * f.r; oy += Math.cos(t * f.sp * .8 + f.ph2) * f.r * .8; }
        const y = a + (z - a) * p + (oy / h) * 100;
        el.style.left = x + "%"; el.style.top = a + "%";
        el.style.transform = `translate3d(${ox.toFixed(1)}px, ${(((y - a) / 100) * h).toFixed(1)}px, 0)`;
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
