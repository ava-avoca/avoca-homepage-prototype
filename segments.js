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
  // ---- credibility line: a solid ink fill sweeps left to right through the letters (a hard vertical edge that can cut
  // through a letter) as the line scrolls up the screen, line one first, then line two
  const cred = document.querySelector(".sg-cred[data-reveal]");
  if (cred) {
    const ts = [...cred.querySelectorAll(".sg-cred-l")].map((l) => {
      const t = document.createElement("span");
      t.className = "sg-cred-t";
      t.textContent = l.textContent;
      l.replaceChildren(t);
      return t;
    });
    let ws = [], total = 1;
    const measure = () => { ws = ts.map((t) => t.getBoundingClientRect().width); total = ws.reduce((a, b) => a + b, 0) || 1; };
    let cur = -1, goal = 0, raf = 0;
    const target = () => {
      const r = cred.getBoundingClientRect();
      // 0 when the line's top is at 90% of the screen, 1 when it reaches 35%
      return reduce ? 1 : Math.min(1, Math.max(0, (innerHeight * .9 - r.top) / (innerHeight * .55)));
    };
    const paint = (v) => {
      let x = v * total;
      ts.forEach((t, k) => { const px = Math.max(0, Math.min(ws[k], x)); x -= ws[k]; t.style.setProperty("--cfx", px.toFixed(1) + "px"); });
    };
    const step = () => {
      raf = 0;
      cur = cur < 0 || reduce ? goal : cur + (goal - cur) * .14;
      if (Math.abs(goal - cur) < .0005) cur = goal;
      paint(cur);
      if (cur !== goal) raf = requestAnimationFrame(step);
    };
    const kick = () => { goal = target(); if (!raf) raf = requestAnimationFrame(step); };
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", () => { measure(); cur = -1; kick(); });
    measure();
    if (document.fonts) document.fonts.ready.then(() => { measure(); cur = -1; kick(); });
    kick();
  }
  // ---- product scenes (.sg-anim): the scene for the open product steps in beat by beat (data-s in, data-x out, data-f flags),
  // holds, then replays. Switching products restarts from the first beat; reduced motion shows the finished scene.
  const anim = document.querySelector(".sg-feat3 .sg-anim");
  if (anim) {
    const items = [...document.querySelectorAll(".sg-feat3 .ft-item:not([hidden])")];
    const scenes = [...anim.querySelectorAll(".sg-a")];
    let cur = -1, timers = [], vis = true;
    const beat = (s, k) => {
      s.querySelectorAll("[data-s]").forEach((e) => e.classList.toggle("in", +e.dataset.s <= k));
      s.querySelectorAll("[data-x]").forEach((e) => e.classList.toggle("out", +e.dataset.x <= k));
      s.querySelectorAll("[data-f]").forEach((e) => e.classList.toggle("on", +e.dataset.f <= k));
    };
    const play = (i) => {
      timers.forEach(clearTimeout); timers = [];
      scenes.forEach((s, k) => s.classList.toggle("is-on", k === i));
      const s = scenes[i]; if (!s) return;
      const max = Math.max(...[...s.querySelectorAll("[data-s],[data-x],[data-f]")].map((e) => +(e.dataset.s || e.dataset.x || e.dataset.f)));
      if (reduce) return beat(s, max);
      const T = +s.dataset.t || 750;
      beat(s, 0);
      for (let k = 1; k <= max; k++) timers.push(setTimeout(() => beat(s, k), 500 + k * T));
      timers.push(setTimeout(() => { if (vis) play(i); else cur = -1; }, 500 + (max + 5) * T));
    };
    const sync = () => { const j = Math.max(0, items.findIndex((x) => x.classList.contains("on"))); if (j !== cur) { cur = j; play(j); } };
    items.forEach((x) => new MutationObserver(sync).observe(x, { attributes: true, attributeFilter: ["class"] }));
    // only loop while it's on screen; coming back starts the scene over
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && cur < 0) sync(); }).observe(anim);
    sync();
  }
  // ---- rollout field (careers.js builds and fills the squares): near the pointer the squares bulge and the one under it pops
  const rg = document.querySelector(".sg-roll .cr-grid100");
  if (rg && fine && !reduce) {
    const sq = [...rg.querySelectorAll("i")];
    const R = 120;
    let px = -1e4, py = -1e4, rr = 0;
    const tick = () => {
      rr = 0;
      const gr = rg.getBoundingClientRect(), x0 = px - gr.left, y0 = py - gr.top;
      let best = -1, bd = 1e9;
      const d = sq.map((el, i) => {
        const v = Math.hypot(el.offsetLeft + el.offsetWidth / 2 - x0, el.offsetTop + el.offsetHeight / 2 - y0);
        if (v < bd) { bd = v; best = i; }
        return v;
      });
      const hit = bd <= 28;
      // one focal point: the square under the pointer grows; its neighbours only lift a little
      sq.forEach((el, i) => {
        const f = Math.max(0, 1 - d[i] / R);
        el.style.scale = hit && i === best ? "2.4" : f ? String(1 + f * f * f * .9) : "";
        el.classList.toggle("is-hot", hit && i === best);
      });
    };
    rg.addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; if (!rr) rr = requestAnimationFrame(tick); });
    rg.addEventListener("pointerleave", () => { px = py = -1e4; tick(); });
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
        // which side of the line a dot is on follows where its label's middle is drawn (wander included), with a few px of hysteresis so a dot
        // drifting right at the line doesn't flicker between problem and solution
        const vy = (y / 100) * h + wy + el.offsetHeight / 2, ly = (LINE / 100) * h, sol = el.classList.contains("is-sol");
        if (!sol && vy > ly + 3) el.classList.add("is-sol");
        else if (sol && vy < ly - 3) el.classList.remove("is-sol");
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

// ---- PE problems: the four drawings play one at a time (.is-play for 3.6s, then the next card), looping while the
// row is on screen. Hovering a card plays that card (again and again while the pointer stays); leaving resumes the
// sequence from the next card. Off for reduced motion: every drawing then stays in its resting state.
(() => {
  const grid = document.querySelector(".sg-pb-grid");
  if (!grid || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cards = [...grid.children];
  let i = 0, t = 0, on = false, held = -1;
  const clear = () => { clearTimeout(t); cards.forEach((c) => c.classList.remove("is-play")); };
  const play = (k) => { clear(); void grid.offsetWidth; cards[k].classList.add("is-play"); };
  const step = () => {
    if (held >= 0) { play(held); t = setTimeout(step, 3900); return; }
    play(i); i = (i + 1) % cards.length; t = setTimeout(step, 3900);
  };
  cards.forEach((c, k) => {
    c.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse" || !on) return; held = k; step(); });
    c.addEventListener("pointerleave", (e) => { if (e.pointerType !== "mouse" || held !== k) return; held = -1; i = (k + 1) % cards.length; clear(); t = setTimeout(step, 400); });
  });
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !on) { on = true; step(); }
    else if (!e.isIntersecting && on) { on = false; held = -1; clear(); }
  }, { threshold: 0.3 }).observe(grid);
})();
