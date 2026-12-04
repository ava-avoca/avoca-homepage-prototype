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
    const set = () => {
      raf = 0;
      const r = hero.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, (innerHeight - r.top) / (r.height + innerHeight)));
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
  }

  // ---- team: the Series B film (Mux HLS) plays muted while the section is on screen; the button pauses it,
  // and reduced motion waits for the button
  const tv = document.getElementById("crTeamVid");
  if (tv) {
    const src = `https://stream.mux.com/${tv.dataset.mux}.m3u8`, btn = tv.parentElement.querySelector(".cr-vid-btn");
    let loaded = false, want = !reduce, inView = false;
    const load = () => {
      if (loaded) return; loaded = true;
      if (window.Hls && Hls.isSupported()) { const hls = new Hls({ startLevel: -1 }); hls.loadSource(src); hls.attachMedia(tv); }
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
    const sq = [...g.children], msLi = [...document.querySelectorAll(".cr-ms li")];
    let lit = 0, raf = 0;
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
    };
    addEventListener("scroll", () => raf || (raf = requestAnimationFrame(set)), { passive: true });
    addEventListener("resize", set);
    set();

    // near the pointer, squares grow into team photos (each square keeps one photo)
    const photos = (g.dataset.photos || "").split(",").filter(Boolean);
    if (fine && photos.length && !reduce) {
      const R = 95, grow = new Map(); // i -> current scale
      let px = -1e4, py = -1e4, hraf = 0;
      const tick = () => {
        hraf = 0;
        const gr = g.getBoundingClientRect();
        let moving = false;
        sq.forEach((el, i) => {
          const x = gr.left + el.offsetLeft + 3.5, y = gr.top + el.offsetTop + 3.5;
          const f = Math.max(0, 1 - Math.hypot(x - px, y - py) / R), target = f * f;
          const cur = grow.get(i) || 0;
          if (!target && !cur) return;
          let b = el.firstElementChild;
          if (!b) { b = document.createElement("b"); b.style.backgroundImage = `url(assets/about/${photos[i % photos.length]}.avif)`; el.appendChild(b); }
          const s = Math.abs(target - cur) < .003 ? target : cur + (target - cur) * .2;
          if (s !== target) moving = true;
          s ? grow.set(i, s) : grow.delete(i);
          b.style.transform = `scale(${s.toFixed(4)})`;
          el.style.zIndex = s ? String(1 + Math.round(s * 100)) : "";
        });
        if (moving) hraf = requestAnimationFrame(tick);
      };
      const kick = () => hraf || (hraf = requestAnimationFrame(tick));
      g.parentElement.addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; kick(); });
      g.parentElement.addEventListener("pointerleave", () => { px = py = -1e4; kick(); });
    }
  }

  // ---- benefits: at most one tab open; its items (titles, lines, tags) show in the right column
  const heads = [...document.querySelectorAll(".cr-bf-head")];
  const bfOut = document.getElementById("crBfOut");
  const bfIntro = bfOut && bfOut.innerHTML;
  // starts with every tab closed and a short intro on the right; clicking the open tab again closes it and brings the intro back
  const openBf = (h) => {
    heads.forEach((o) => o.setAttribute("aria-expanded", String(o === h)));
    if (bfOut) {
      bfOut.innerHTML = h ? h.nextElementSibling.querySelector(".cr-bf-more").innerHTML : bfIntro;
      bfOut.style.animation = "none"; void bfOut.offsetWidth; bfOut.style.animation = "";
    }
  };
  heads.forEach((h) => h.addEventListener("click", () => openBf(h.getAttribute("aria-expanded") === "true" ? null : h)));
})();
