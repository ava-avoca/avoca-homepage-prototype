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
    // (Dec 15) Esteban: the first row starts open when none is marked open
    if (!rows.some((b) => b.getAttribute("aria-expanded") === "true")) open(0);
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
  // ---- (Dec 11) abstract bars scene (.sgx): one chart through every step; data-st follows the open product, .in once on screen
  const sgx = document.querySelector(".sg-feat3 .sgx");
  if (sgx) {
    const items = [...document.querySelectorAll(".sg-feat3 .ft-item:not([hidden])")];
    // (Dec 11) Standardize: each brand's marker grows into a blue box and a check draws in it (Lordicon check, assets/lottie/check.json)
    let cks = [], ckT = [];
    const checks = (on) => {
      ckT.forEach(clearTimeout); ckT = [];
      cks.forEach((a, i) => { a.stop(); a.goToAndStop(on && reduce ? a.totalFrames - 1 : 0, true); if (on && !reduce) ckT.push(setTimeout(() => a.playSegments([0, a.totalFrames - 1], true), 1000 + i * 90)); });
    };
    const ckInit = () => fetch("assets/lottie/check.json").then((r) => r.json()).then((d) => {
      cks = [...sgx.querySelectorAll(".sgx-ck")].map((el) => lottie.loadAnimation({ container: el, renderer: "svg", loop: false, autoplay: false, animationData: JSON.parse(JSON.stringify(d)) }));
      if (sgx.hasAttribute("data-last")) checks(true);
    }).catch(() => {});
    const ckWait = (n = 0) => window.lottie ? ckInit() : n < 40 && setTimeout(() => ckWait(n + 1), 250);
    ckWait();
    // (Dec 11) every scene (.sgx bars, .sgb board, .sgj journey) gets data-st and --s; data-last on the final step
    const last = String(items.length - 1);
    const sync = () => { const st = String(Math.max(0, items.findIndex((x) => x.classList.contains("on")))); if (st !== sgx.dataset.st || !sgx.style.getPropertyValue("--s")) { sgx.dataset.st = st; sgx.style.setProperty("--s", st); sgx.toggleAttribute("data-last", st === last); checks(st === last); } };
    items.forEach((x) => new MutationObserver(sync).observe(x, { attributes: true, attributeFilter: ["class"] }));
    sync();
    if (reduce) sgx.classList.add("in");
    else new IntersectionObserver(([e], o) => { if (e.isIntersecting) { sgx.classList.add("in"); o.disconnect(); } }, { threshold: .3 }).observe(sgx);
  }
  // ---- "One view" plane: rows rise in and the bars fill once, when the section first scrolls into view
  const sv = document.querySelector(".sg-view");
  // the film plays once when the section comes into view and holds on its last frame (no loop); reduced motion shows the last frame
  const svv = sv?.querySelector(".sg-view-video");
  const lastFrame = () => { if (svv && svv.duration) svv.currentTime = svv.duration; };
  if (svv && reduce) svv.readyState >= 1 ? lastFrame() : svv.addEventListener("loadedmetadata", lastFrame, { once: true });
  if (sv) { if (reduce) sv.classList.add("in"); else new IntersectionObserver(([e], o) => { if (e.isIntersecting) { sv.classList.add("in"); svv?.play?.().catch(() => {}); o.disconnect(); } }, { threshold: .25 }).observe(sv); }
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
    let p = 0, on = true, lift = 0;
    const AFTER_PJ = !!(flow.previousElementSibling && flow.previousElementSibling.matches(".sg-pj")), LIFT = 0;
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
        // (Dec 11) after the PE stage the drift runs a bit ahead so the labels cross the line while the section is in view;
        // the entry lift never pushes a label above the section's top edge (it would clip)
        const pp = AFTER_PJ ? Math.min(1, p * 1.3) : p;
        let y = a + (z - a) * pp + ((oy - lift) / h) * 100;
        if (LIFT) y = Math.max(y, Math.min(a + (z - a) * pp, (14 / h) * 100));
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
      // (Dec 11) after the pinned PE problems stage, the field rides up as it enters (parallax), so the run from the frame
      // into the first labels reads tight; the lift eases out by the time the section's top reaches the nav
      if (LIFT) { const q = Math.min(1, Math.max(0, (innerHeight - r.top) / innerHeight)); lift = LIFT * (1 - q); }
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
  if (!grid || grid.closest(".sg-pj") || matchMedia("(prefers-reduced-motion: reduce)").matches) return; // in the PE problems section scroll drives the drawings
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

// ---- PE problems to solution: the section is tall with a pinned (sticky) stage. Scrolling past a trigger point flips it to the
// solution (class .is-sol) and back below it; the CSS eases --pj (a registered number) from 0 to 1, which drives the header, copy,
// grey box and drawings together, card by card. Mobile and reduced motion: no pin, both states stacked.
(() => {
  const s = document.querySelector(".sg-pj"), pin = s && s.querySelector(".sg-pj-pin");
  if (!s) return;
  const mq = matchMedia("(max-width: 1023px), (prefers-reduced-motion: reduce)"), still = matchMedia("(prefers-reduced-motion: reduce)");
  // the drawings are CSS animations held at their mid frame; the trigger plays each forward to its resolved frame, or backward to the mid frame
  const setSol = (on) => {
    if (s.classList.contains("is-sol") === on) return;
    s.classList.toggle("is-sol", on);
    s.getAnimations({ subtree: true }).forEach((a) => {
      if (!a.animationName) return;
      const k = [...s.querySelectorAll(".sg-pb")].findIndex((c) => c.contains(a.effect.target));
      const flip = a.effect.target.closest(".sg-pb[data-flip]") ? -1 : 1; // those drawings read the other way round: their problem is the resolved frame
      setTimeout(() => { a.playbackRate = (on ? 1 : -1) * flip; a.play(); }, Math.max(0, k) * 110);
    });
  };
  const seat = () => s.querySelectorAll(".sg-pb[data-flip]").forEach((c) => c.getAnimations({ subtree: true }).forEach((a) => { if (a.animationName && !s.classList.contains("is-sol")) { a.pause(); a.currentTime = a.effect.getComputedTiming().endTime; } }));
  addEventListener("load", seat); requestAnimationFrame(seat);
  // (Dec 11) the rails start on the rule under the header: the frame's top edge (with the square intersections) sits on the h2 rule
  // (Dec 11, later) the rule now sits ABOVE the header, and the rails line up with the outer edges of the logo grid above
  const rule = () => {
    const h = pin.querySelector(".pj-stack h2"), P = pin.getBoundingClientRect(), g = document.querySelector(".pf-grid");
    if (h) pin.style.setProperty("--pj-rule", Math.round(h.getBoundingClientRect().top - P.top - (parseFloat(getComputedStyle(pin).getPropertyValue("--pj-pad")) || 60)) + "px");
    if (g) { const G = g.getBoundingClientRect(); pin.style.setProperty("--pj-fl", Math.round(G.left - P.left) + "px"); pin.style.setProperty("--pj-fw", Math.round(G.width) + "px"); }
  };
  rule(); addEventListener("resize", rule); addEventListener("load", rule); document.fonts && document.fonts.ready.then(rule);
  // (Dec 11, later) no scroll-jacking: the section scrolls like any other. One trigger flips it to the solution once it's
  // fully on screen and you keep scrolling (its top passes ~20% down the viewport), and back when you scroll up past ~45%.
  let zone = "";
  const update = () => {
    // (Dec 15) phones show only the solution side, so its animation plays in the solution state
    // (Dec 15, later) each card waits at its problem pose and plays its own drawing to the solution when it scrolls into view
    // (35% visible), instead of all of them playing at page load while still off screen
    if (mq.matches) { s.classList.add("pj-flat"); if (zone !== "sol") { zone = "sol"; s.classList.add("is-sol"); }
      if (!s._io && !still.matches) {
        const go = (c) => { const flip = c.matches("[data-flip]") ? -1 : 1;
          c.getAnimations({ subtree: true }).forEach((a) => { if (a.animationName) { a.playbackRate = flip; a.play(); } }); };
        // flipped cards read backwards (their problem is the end frame): seat them there first, as desktop does, so they play back to mid
        const seatFlip = () => s.querySelectorAll(".sg-pb[data-flip]:not(.pj-went)").forEach((c) => c.getAnimations({ subtree: true }).forEach((a) => { if (a.animationName) { a.pause(); a.currentTime = a.effect.getComputedTiming().endTime; } }));
        seatFlip(); addEventListener("load", seatFlip);
        s._io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("pj-went"); go(e.target); s._io.unobserve(e.target); } }), { threshold: .35 });
        s.querySelectorAll(".sg-pb").forEach((c) => s._io.observe(c)); }
      return; }
    s.classList.remove("pj-flat");
    const t = s.getBoundingClientRect().top / innerHeight;
    const z = t < .2 ? "sol" : t > .45 ? "prob" : zone;
    if (z !== zone) { zone = z; setSol(z === "sol"); }
  };
  addEventListener("scroll", update, { passive: true }); addEventListener("resize", update); mq.addEventListener("change", update); update();
  // Problem / Solution are clickable: they switch the state straight away (the next trigger crossing takes over again)
  s.querySelectorAll(".pj-rail [data-go]").forEach((b) => b.addEventListener("click", () => setSol(b.dataset.go === "1")));
})();

/* Book-a-demo modal: demo-modal.js (Dec 11, shared with the industry pages) */

// Enterprise "Built around your customer": one stop round the ring lights at a time (its outcome chip shows), stepping on every
// 4.2 s while the ring is on screen; hovering a stop holds it there. Phones show the lit stop in the middle (.cc-now).
(() => {
  const ring = document.querySelector(".cc-ring");
  if (!ring) return;
  const dots = [...ring.querySelectorAll(".cc-dot")], labs = [...ring.querySelectorAll(".cc-lab")], now = ring.querySelector(".cc-now"), say = ring.querySelector(".cc-say");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let k = 0, t = null, held = false, seen = false;
  // lifetime value: the gauge round the customer reaches the lit stop's angle, stops already passed stay filled, and the
  // total swaps to the new figure in one move (no counting through the numbers in between)
  const svg = ring.querySelector(".cc-rings"), arc = ring.querySelector(".g1"), val = ring.querySelector(".cc-v");
  const money = (v) => "$" + (+v).toLocaleString("en-US");
  // laps: with data-laps the same stops come round again as the next visit (their titles, messages and values move on)
  const laps = +ring.dataset.laps || 1, vars = [...ring.querySelectorAll("[data-lap]")];
  let lap = 0, ct = null;
  const set = (i, close) => {
    const back = i < k && !close;
    k = i;
    vars.forEach((e) => { e.hidden = +e.dataset.lap !== lap; });
    dots.forEach((d, j) => { d.classList.toggle("is-on", j === i); d.classList.toggle("is-past", j < i); });
    labs.forEach((l, j) => l.classList.toggle("is-on", j === i));
    if (now) now.innerHTML = labs[i].innerHTML;
    // desktop: the lit stop's message always shows in the same place, under the ring
    const m = labs[i].querySelector(".cc-msg:not([hidden])");
    if (say) { say.innerHTML = m ? m.innerHTML : ""; say.classList.remove("is-in"); void say.offsetWidth; if (!still) say.classList.add("is-in"); }
    if (arc) {
      clearTimeout(ct);
      const snap = () => requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.remove("no-t")));
      if (close) {
        // close the circle back to the top, then clear it for the new lap
        svg.classList.remove("no-t"); arc.style.strokeDashoffset = 0;
        ct = setTimeout(() => { svg.classList.add("no-t"); arc.style.strokeDashoffset = 100; snap(); }, 1000);
      } else {
        svg.classList.toggle("no-t", back);
        arc.style.strokeDashoffset = 100 - (i / labs.length) * 100;
        if (back) snap();
      }
    }
    const vs = labs[i].dataset.vs, v = vs ? vs.split(",")[lap] : labs[i].dataset.v;
    if (val && v != null) {
      const txt = money(v);
      if (val.textContent !== txt) { val.textContent = txt; val.classList.remove("is-swap"); void val.offsetWidth; if (!still) val.classList.add("is-swap"); }
    }
  };
  const next = () => {
    if (k + 1 < labs.length) return set(k + 1);
    lap = (lap + 1) % laps;
    set(0, true);
  };
  const run = () => { clearInterval(t); if (seen && !held && !still) t = setInterval(next, 4200); };
  labs.forEach((l, i) => {
    l.addEventListener("mouseenter", () => { held = true; set(i); run(); });
    l.addEventListener("mouseleave", () => { held = false; run(); });
  });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { threshold: 0.3 }).observe(ring);
  set(0);
})();

// (Dec 11) PE logo grid: tiles mostly under the bottom fade are decoration only (no hover card, no tab stop)
(() => {
  const b = document.querySelector(".pf-bento"), f = b && b.querySelector(".pf-fade");
  if (!f) return;
  const mark = () => {
    const cut = f.getBoundingClientRect().top + f.offsetHeight * .35;
    b.querySelectorAll(".pf-tile").forEach((t) => {
      const r = t.getBoundingClientRect(), faded = (r.top + r.bottom) / 2 > cut;
      t.classList.toggle("is-faded", faded);
      if (t.hasAttribute("tabindex") || t.dataset.tab) { t.dataset.tab = "1"; t.tabIndex = faded ? -1 : 0; }
    });
  };
  mark(); addEventListener("resize", mark); addEventListener("load", mark);
})();
// PE portfolio on phones (Dec 15): the blue tile goes after the first 4 logos, and no two full-width tiles sit on top of
// each other (a pair of small tiles is pulled up between them). CSS order only; the DOM stays as authored.
(() => {
  const grid = document.querySelector(".pf-grid"); if (!grid) return;
  const mq = matchMedia("(max-width: 760px)");
  const wide = (li) => li.matches(":is([data-size=wide],[data-size=xl],[data-size=lg])");
  const run = () => {
    const lis = [...grid.children];
    if (!mq.matches) { lis.forEach((li) => (li.style.order = "")); return; }
    const lead = lis.find((li) => li.classList.contains("pf-lead")), rest = lis.filter((li) => li !== lead);
    const out = rest.splice(0, 4); if (lead) out.push(lead);
    let prevWide = true; // the blue tile is full width
    while (rest.length) {
      let i = 0;
      if (prevWide && wide(rest[0])) { const j = rest.findIndex((li) => !wide(li)); if (j > 0) i = j; }
      if (!wide(rest[i])) { // small tiles go in pairs so the next full-width tile starts a fresh row
        const a = rest.splice(i, 1)[0], k = rest.findIndex((li) => !wide(li));
        out.push(a); if (k >= 0) out.push(rest.splice(k, 1)[0]); prevWide = false;
      } else { out.push(rest.splice(i, 1)[0]); prevWide = true; }
    }
    out.forEach((li, n) => (li.style.order = n));
    // the fade starts right under the row holding Left Lane (Dec 15), wherever the reorder puts it
    const bento = grid.closest(".pf-bento"), mark = grid.querySelector('[aria-label^="Left Lane"]');
    if (bento && mark) requestAnimationFrame(() => { const li = mark.closest("li"); bento.style.maxHeight = Math.round(li.getBoundingClientRect().bottom - bento.getBoundingClientRect().top + 4 + 240) + "px"; });
  };
  run(); mq.addEventListener("change", run); addEventListener("load", run);
})();
// Backed by logos: duplicated once so the phone carousel loops seamlessly (Dec 15)
(() => {
  const ul = document.querySelector(".sg-backed-logos"); if (!ul || ul.classList.contains("is-marq")) return;
  [...ul.children].forEach((li) => { const c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.classList.add("marq-dup"); ul.appendChild(c); });
  ul.classList.add("is-marq");
})();
// PE portfolio on phones (Dec 15): each tile plays its backer reveal once its top edge scrolls past the middle of the
// screen (50% of the viewport height), and goes back when it drops below it again. Works on any phone-width window,
// touch or not: the state is its own class (.pf-on, styled in segments.css), not tap-hover.js's .tap-on.
(() => {
  if (!("IntersectionObserver" in window)) return;
  const mq = matchMedia("(max-width: 760px)"), tiles = [...document.querySelectorAll(".pf-grid .pf-tile")];
  // the observed area is the top half of the screen: a tile is "in" once any part of it is above the middle line
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("pf-on", e.isIntersecting)), { rootMargin: "0px 0px -50% 0px", threshold: 0 });
  const run = () => { io.disconnect(); tiles.forEach((t) => t.classList.remove("pf-on")); if (mq.matches) tiles.forEach((t) => io.observe(t)); };
  run(); mq.addEventListener("change", run);
})();
// (Dec 15) Esteban: phones: every FAQ starts closed (desktop keeps the first one open)
(() => {
  if (!matchMedia("(max-width: 760px)").matches) return;
  document.querySelectorAll(".sg-faq-i[open]").forEach((d) => d.removeAttribute("open"));
})();
