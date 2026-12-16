// Careers: hero intro + parallax, panels, values rows, team film, journey grid, benefits tabs.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const seen = (el, fn, margin = "0px 0px -20% 0px") => {
    const io = new IntersectionObserver((es) => es.forEach((e) => fn(e.isIntersecting)), { rootMargin: margin });
    io.observe(el);
  };

  // ---- line the page's edges up with the nav: logo's left edge, the Book a Demo button's right edge
  const page = document.querySelector(".cr-page");
  const align = () => {
    const brand = document.querySelector(".nav .brand");
    if (!page || !brand) return;
    const top = brand.getBoundingClientRect();
    // rightmost visible control on the nav's top row
    const edge = [...document.querySelectorAll(".nav a, .nav button")].reduce((m, a) => {
      const r = a.getBoundingClientRect();
      return r.width && r.height && r.top < top.bottom + 20 && r.bottom > top.top - 20 && r.right <= innerWidth ? Math.max(m, r.right) : m;
    }, 0);
    page.style.setProperty("--nav-l", Math.round(top.left) + "px");
    if (edge) page.style.setProperty("--nav-r", Math.max(16, Math.round(innerWidth - edge)) + "px");
  };
  align();
  addEventListener("resize", align);
  document.fonts && document.fonts.ready.then(align);

  // ---- hero title intro (GSAP SplitText): each word rises out of its own mask, staggered
  const title = document.querySelector(".cr-title");
  if (title && window.gsap && window.SplitText && !reduce) {
    gsap.registerPlugin(SplitText);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      const split = SplitText.create(title, { type: "words", wordsClass: "cr-w", mask: "words", aria: "auto" });
      gsap.set(split.words, { yPercent: 115 });
      document.documentElement.classList.remove("cr-intro");
      gsap.to(split.words, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.09, delay: 0.15,
        onComplete: () => split.revert() });
    });
  } else document.documentElement.classList.remove("cr-intro");

  // ---- 01/02 panels: each sticks; as the next slides over it, it dims and eases back slightly
  const panels = [...document.querySelectorAll(".cr-stack .cr-panel")];
  if (panels.length > 1 && !reduce) {
    let raf = 0;
    const set = () => {
      raf = 0;
      if (getComputedStyle(panels[0]).position !== "sticky") return panels.forEach((p) => { p.style.removeProperty("--dim"); p.style.transform = ""; });
      panels.forEach((p, i) => {
        const next = panels[i + 1];
        if (!next) return;
        const k = Math.min(1, Math.max(0, 1 - next.getBoundingClientRect().top / innerHeight));
        p.style.setProperty("--dim", (k * 0.45).toFixed(3));
        p.style.transform = `scale(${(1 - k * 0.04).toFixed(4)})`;
      });
    };
    addEventListener("scroll", () => raf || (raf = requestAnimationFrame(set)), { passive: true });
    addEventListener("resize", set);
    set();

  }

  // ---- hero parallax: flagged photos start lifted 30% and sink at a tenth of scroll speed (as on the reference)
  const par = [...document.querySelectorAll(".cr-ph-in[data-par]")];
  if (par.length && !reduce) {
    let raf = 0;
    // as on the reference: one progress for the whole hero (0 as it enters at the bottom, 1 as it leaves the top), -30% -> +30%
    const hero = document.querySelector(".cr-hero");
    // careers took its photo strip out (Carey, Dec 10): keep its old height (64.44svh, 120vw on phone) in the range,
    // so the hero photos still sit and sink as before instead of sliding over the lede
    const gone = () => (hero.hasAttribute("data-strip-gone") ? (innerWidth <= 1023 ? innerWidth * 1.2 : innerHeight * .6444) : 0);
    const set = () => {
      raf = 0;
      const r = hero.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, (innerHeight - r.top) / (r.height + gone() + innerHeight)));
      const t = (-30 + 60 * k).toFixed(2) + "%";
      par.forEach((el) => (el.style.transform = `translate3d(0, ${t}, 0)`));
    };
    addEventListener("resize", () => raf || (raf = requestAnimationFrame(set)));
    addEventListener("scroll", () => raf || (raf = requestAnimationFrame(set)), { passive: true });
    set();
  }

  // ---- values: hovering, focusing or tapping a row swaps the side column to that value
  const vrows = [...document.querySelectorAll(".cr-vrow button")];
  const vout = document.getElementById("crVText");
  if (vrows.length && vout) {
    const intro = vout.innerHTML;
    let cur = -1;
    const show = (i) => {
      if (i === cur) return;
      cur = i;
      vrows.forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.i === i)));
      vout.innerHTML = i > -1 ? vrows[i].nextElementSibling.innerHTML : intro;
      vout.style.animation = "none"; void vout.offsetWidth; vout.style.animation = "";
    };
    const list = vrows[0].closest(".cr-vrows");
    vrows.forEach((b) => {
      const i = +b.dataset.i;
      b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && show(i));
      b.addEventListener("focus", () => show(i));
      b.addEventListener("click", () => show(cur === i && !fine ? -1 : i));
    });
    list.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && !list.contains(document.activeElement) && show(-1));
    list.addEventListener("focusout", (e) => !list.contains(e.relatedTarget) && show(-1));
    // (Dec 15) Esteban: phones read the values as an accordion inside the coloured rows, the first one open
    const PH = matchMedia("(max-width: 760px)");
    vrows.forEach((b, i) => {
      const body = document.createElement("div"); body.className = "cr-vbody"; body.id = "crVb" + i;
      body.innerHTML = `<div><p>${b.nextElementSibling.content.querySelector("p")?.innerHTML || ""}</p></div>`;
      b.closest(".cr-vrow").append(body);
    });
    const acc = (on) => vrows.forEach((b, i) => {
      const li = b.closest(".cr-vrow");
      if (!on) { b.removeAttribute("aria-expanded"); b.setAttribute("aria-controls", "crVText"); li.classList.remove("open"); return; }
      b.setAttribute("aria-controls", "crVb" + i); const o = li.classList.contains("open"); b.setAttribute("aria-expanded", String(o));
    });
    vrows[0].closest(".cr-vrow").classList.add("open");
    // phones: the row arrows don't play on tap (data-lt-still on the list); the open row's arrow plays from here
    let ltT = 0;
    const ltOf = (li) => { const box = li.querySelector(".lt-ico"); return box && window.lottie?.getRegisteredAnimations?.().find((a) => a.wrapper === box); };
    list.addEventListener("click", (e) => {
      if (!PH.matches) return; const b = e.target.closest(".cr-vrow button"); if (!b) return;
      const li = b.closest(".cr-vrow"), was = li.classList.contains("open");
      list.querySelectorAll(".cr-vrow.open").forEach((x) => { x.classList.remove("open"); ltOf(x)?.goToAndStop(0, true); });
      if (!was) li.classList.add("open");
      acc(true);
      // (Dec 16) Esteban: the arrow's Lottie plays 0.25 s after the row has finished opening (.4s), not on the tap (that jittered)
      clearTimeout(ltT);
      if (!was && !reduce) ltT = setTimeout(() => li.classList.contains("open") && ltOf(li)?.playSegments([0, 30], true), 400 + 250);
    });
    acc(PH.matches); PH.addEventListener("change", (e) => acc(e.matches));
  }

  // ---- team: the team film (repo mp4, or Mux HLS) plays muted while the section is on screen; the button pauses it,
  // and reduced motion waits for the button
  const tv = document.getElementById("crTeamVid");
  if (tv) {
    // data-src = an mp4 in the repo (the careers recut); data-mux = a Mux playback id
    const file = tv.dataset.src, src = file || `https://stream.mux.com/${tv.dataset.mux}.m3u8`, btn = tv.parentElement.querySelector(".cr-vid-btn");
    let loaded = false, want = !reduce, inView = false;
    const load = () => {
      if (loaded) return; loaded = true;
      if (file) tv.src = file;
      else if (window.Hls && Hls.isSupported()) { const hls = new Hls({ startLevel: -1, capLevelToPlayerSize: true, maxBufferLength: 10, maxMaxBufferLength: 20 }); hls.loadSource(src); hls.attachMedia(tv); }
      else tv.src = src;
    };
    const apply = () => { if (want && inView) { load(); tv.play().catch(() => {}); } else tv.pause(); };
    const sync = () => { const on = !tv.paused; btn.dataset.state = on ? "playing" : "paused"; btn.setAttribute("aria-label", on ? "Pause video" : "Play video"); };
    tv.addEventListener("playing", () => { tv.classList.add("on"); sync(); });
    tv.addEventListener("pause", sync);
    btn.addEventListener("click", () => { want = tv.paused; apply(); });
    seen(tv, (v) => { inView = v; apply(); }, "200px 0px");
    sync();
  }

  // ---- team quotes: tabs under the card switch quotes; swipe on touch; arrow keys move between tabs
  const qBox = document.getElementById("crQuotes");
  if (qBox) {
    const qs = [...qBox.querySelectorAll(".cr-q")], tabs = [...qBox.querySelectorAll('[role="tab"]')];
    let qi = 0;
    const showQ = (i, focus) => {
      qi = (i + qs.length) % qs.length;
      qs.forEach((q, k) => { q.classList.toggle("is-on", k === qi); q.toggleAttribute("aria-hidden", k !== qi); });
      tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === qi)); t.tabIndex = k === qi ? 0 : -1; });
      if (focus) tabs[qi].focus();
    };
    tabs.forEach((t, k) => {
      t.addEventListener("click", () => showQ(k));
      t.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); showQ(qi + (e.key === "ArrowRight" ? 1 : -1), true); } });
    });
    let sx = null;
    qBox.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") sx = e.clientX; });
    qBox.addEventListener("pointerup", (e) => { if (sx != null && Math.abs(e.clientX - sx) > 40) showQ(qi + (e.clientX < sx ? 1 : -1)); sx = null; });
    showQ(0);
  }

  // ---- our journey: one square per employee; they light up in order as the grid scrolls past (all lit with reduced motion)
  const g = document.getElementById("crGrid100");
  if (g) {
    const n = parseInt(g.dataset.n, 10) || 100;
    const ms = (g.dataset.ms || "").split(",").filter(Boolean).map(Number); // employee numbers of the milestones (1-based)
    g.innerHTML = Array.from({ length: n }, (_, i) => (ms.includes(i + 1) ? '<i class="ms"></i>' : "<i></i>")).join("");
    // (Dec 16, later) Esteban: phones: the milestone list "bounced" under the nav on iOS. The nav is position: fixed and the list
    // was position: sticky; Safari moves the two against different viewports while its toolbar collapses, so they drifted apart.
    // Now the in-flow list just scrolls, and a fixed copy (same mechanism as the nav, so they move together) takes over the
    // moment the list reaches the nav, until the grid ends. Two IntersectionObservers, no scroll handler.
    const msOl = document.querySelector(".cr-join .cr-ms");
    if (false && msOl) { // (Dec 16) Esteban: the whole section is off on phones now (careers.css), so no fixed copy
      const fx = msOl.cloneNode(true); fx.classList.add("cr-ms-fix"); fx.setAttribute("aria-hidden", "true");
      fx.querySelectorAll("a").forEach((a) => a.setAttribute("tabindex", "-1"));
      (msOl.closest(".cr-page") || document.body).appendChild(fx);
      const topPx = () => fx.offsetTop || 64; // the fixed copy's top: right under the nav (careers.css)
      let past = false, done = false;
      const show = () => { const on = past && !done; fx.classList.toggle("on", on); fx.classList.toggle("end", done); msOl.style.visibility = on ? "hidden" : ""; };
      const watch = (el, fn) => { let io; const mk = () => { io && io.disconnect(); io = new IntersectionObserver(([e]) => { fn(e); show(); }, { rootMargin: `-${fn === endFn ? topPx() + fx.offsetHeight : topPx()}px 0px 0px 0px`, threshold: [0, 1] }); io.observe(el); }; mk(); addEventListener("resize", mk); };
      const startFn = (e) => { past = e.boundingClientRect.top < e.rootBounds.top + .5; };
      const endFn = (e) => { done = !e.isIntersecting && e.boundingClientRect.bottom < e.rootBounds.top; };
      watch(msOl, startFn); watch(g, endFn);
    }
    const sq = [...g.children], msLi = [...document.querySelectorAll(".cr-ms li")];
    let lit = 0, raf = 0, hovering = () => 0;
    // tag under the last lit square: "N Employees" (the date was dropped, Carey Dec 10; when() is kept for the hc anchors)
    let hc = []; try { hc = JSON.parse(g.dataset.hc || "[]").sort((a, b) => a.at - b.at); } catch (e) {}
    // the tag sits after the grid in its column and sticks to the bottom of the screen while the grid scrolls past
    // careers only (the grid carries data-hc); the PE and demo rollout grids reuse this fill but have their own hover (segments.js)
    const isTeam = "hc" in g.dataset;
    const tag = document.createElement("p"); tag.className = "cr-gtag"; tag.setAttribute("aria-live", "off");
    if (isTeam) { const col = document.createElement("div"); col.className = "cr-gcol"; g.before(col); col.append(g, tag); }
    // month for a headcount: straight line between the known anchors (months as a count), clamped to the ends
    const mon = (m) => { const [y, mo] = m.split("-").map(Number); return y * 12 + mo - 1; };
    const MN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const when = (k) => {
      let a = hc[0], b = hc[hc.length - 1];
      for (let i = 0; i < hc.length - 1; i++) if (k >= hc[i].at && k <= hc[i + 1].at) { a = hc[i]; b = hc[i + 1]; break; }
      const t = b.at === a.at ? 0 : Math.min(1, Math.max(0, (k - a.at) / (b.at - a.at)));
      const m = Math.round(mon(a.month) + t * (mon(b.month) - mon(a.month)));
      return `${MN[m % 12]} ${Math.floor(m / 12)}`;
    };
    const tagAt = (k) => {
      tag.hidden = !k || !isTeam;
      if (!k) return;
      tag.innerHTML = `<b>${k} Employee${k === 1 ? "" : "s"}</b>`; // no date (Carey, Dec 10)
    };
    const set = () => {
      raf = 0;
      const r = g.getBoundingClientRect();
      // 0 when the grid's top reaches 70% down the screen, 1 when its bottom reaches 55%
      const k = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight * .7 - r.top) / (r.height + innerHeight * .15)));
      const to = Math.round(k * n);
      if (to === lit) return;
      for (let i = Math.min(lit, to); i < Math.max(lit, to); i++) sq[i].classList.toggle("on", to > lit);
      lit = to;
      msLi.forEach((li) => li.classList.toggle("on", +li.dataset.at <= lit));
      if (!hovering()) tagAt(lit);
    };
    // (Dec 16, later) Esteban: phones still jittered (the pinned list shook) with the CSS scroll-driven fill: Safari runs those
    // colour animations on the main thread every frame, so the page repainted and recommitted while the list was pinned.
    // Phones now change nothing while scrolling except when a row of squares crosses the line 70% down the screen
    // (IntersectionObserver, about 30 updates for the whole grid); the colours fade with CSS transitions, the tag's number
    // counts up between rows. Desktop keeps the scroll handler.
    if (isTeam && "IntersectionObserver" in window && matchMedia("(max-width: 760px)").matches) {
      const on = new Uint8Array(n), shown = { v: 0 }; let cur = 0, tw = 0;
      tag.innerHTML = "<b></b>"; const tb = tag.firstChild;
      const count = (to) => { // tween the tag's number to the new count over .35s (text only; the tag has a fixed width)
        cancelAnimationFrame(tw); const from = shown.v, t0 = performance.now();
        const step = (t) => { const k = Math.min(1, (t - t0) / 350); shown.v = Math.round(from + (to - from) * (1 - (1 - k) ** 3));
          tb.textContent = `${shown.v} Employee${shown.v === 1 ? "" : "s"}`; tag.hidden = !shown.v; if (k < 1) tw = requestAnimationFrame(step); };
        reduce ? step(t0 + 350) : (tw = requestAnimationFrame(step));
      };
      tag.hidden = true;
      const io = new IntersectionObserver((es) => {
        es.forEach((e) => { const i = sq.indexOf(e.target); const v = e.boundingClientRect.top < e.rootBounds.bottom ? 1 : 0; if (on[i] !== v) { on[i] = v; e.target.classList.toggle("on", !!v); } });
        let k = 0; for (let i = n - 1; i >= 0; i--) if (on[i]) { k = i + 1; break; }
        if (k === cur) return; cur = k;
        msLi.forEach((li) => li.classList.toggle("on", +li.dataset.at <= k));
        count(k);
      }, { rootMargin: "0px 0px -30% 0px", threshold: 0 });
      sq.forEach((el) => io.observe(el));
    } else {
      addEventListener("scroll", () => raf || (raf = requestAnimationFrame(set)), { passive: true });
      addEventListener("resize", set);
      set();
    }

    // hover: squares bulge around the pointer (lens) and the tag reads the nearest square's headcount
    if (isTeam && fine && !reduce) {
      const R = 100, grow = new Map(); // i -> current bulge 0..1
      let px = -1e4, py = -1e4, hraf = 0, hov = 0;
      const tick = () => {
        hraf = 0;
        const gr = g.getBoundingClientRect();
        let moving = false, best = 0, bd = 1e9;
        sq.forEach((el, i) => {
          const x = gr.left + el.offsetLeft + el.offsetWidth / 2, y = gr.top + el.offsetTop + el.offsetHeight / 2;
          const d = Math.hypot(x - px, y - py);
          if (d < bd) { bd = d; best = i + 1; }
          const f = Math.max(0, 1 - d / R), target = f * f * (3 - 2 * f); // smoothstep falloff
          const cur = grow.get(i) || 0;
          if (!target && !cur) return;
          const v = Math.abs(target - cur) < .003 ? target : cur + (target - cur) * .22;
          if (v !== target) moving = true;
          v ? grow.set(i, v) : grow.delete(i);
          // grow in place (centred on the square, no shift) so the grid lines stay straight
          el.style.scale = v ? (1 + v * .8).toFixed(3) : "";
          el.style.zIndex = v ? String(1 + Math.round(v * 100)) : "";
        });
        const k = px > -1e3 && bd < 60 ? best : 0;
        if (k !== hov) { hov = k; tagAt(hov || lit); sq.forEach((el, i) => el.classList.toggle("hov", i + 1 === hov)); }
        if (moving) hraf = requestAnimationFrame(tick);
      };
      const kick = () => hraf || (hraf = requestAnimationFrame(tick));
      g.addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; kick(); });
      g.addEventListener("pointerleave", () => { px = py = -1e4; kick(); });
      hovering = () => hov;
    }
  }

  // ---- benefits: at most one tab open; its items (titles, lines, tags) show in the right column
  const heads = [...document.querySelectorAll(".cr-bf-head")];
  const bfOut = document.getElementById("crBfOut");
  // the heading, intro and note stay put; the open tab's items show underneath them (clicking the open tab again closes it)
  const openBf = (h) => {
    heads.forEach((o) => o.setAttribute("aria-expanded", String(o === h)));
    if (bfOut) {
      bfOut.innerHTML = h ? h.nextElementSibling.querySelector(".cr-bf-more").innerHTML : "";
      bfOut.style.animation = "none"; void bfOut.offsetWidth; bfOut.style.animation = "";
    }
  };
  heads.forEach((h) => h.addEventListener("click", () => openBf(h.getAttribute("aria-expanded") === "true" ? null : h)));
  if (heads[0]) openBf(heads[0]); // start with the first group (Health & insurance) open
})();

/* (Dec 15) phones: the pinned milestone list sits right under the nav when it shows, at the top edge when it hides */
(() => {
  const ms = document.querySelector(".cr-ms"), nav = document.querySelector(".nav"); if (!ms || !nav) return;
  if (matchMedia("(max-width: 760px)").matches) return; // (Dec 15) phones: fixed offset in careers.css (no per-frame updates, which jittered)
  let q = 0; const set = () => { q = 0; ms.style.setProperty("--cr-stick", Math.max(0, Math.round(nav.getBoundingClientRect().bottom)) + "px"); };
  addEventListener("scroll", () => { q ||= requestAnimationFrame(set); }, { passive: true }); set();
})();

/* (Dec 15) phones: the team film's pause button sits just above the quote card, whatever its height */
(() => {
  const q = document.getElementById("crQuotes"); if (!q || !window.ResizeObserver) return;
  new ResizeObserver(() => q.parentElement.style.setProperty("--cq-h", q.offsetHeight + "px")).observe(q);
})();
