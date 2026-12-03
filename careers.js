// Careers: hero parallax, values rings, team dots, 100-square grid, quote ring, benefits accordion.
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

  // ---- values: the home page's rings build. Four value tiles sit scattered; when the section is in view they fly
  // in and become four rings. Then the list beside the rings opens one value at a time, and hovering a ring or a
  // value lights the pair.
  const vm = document.getElementById("crValuesRings");
  if (vm && window.AvocaRings) {
    const vals = JSON.parse(vm.dataset.values);
    const list = vm.parentElement.querySelector(".cr-vlist");
    const wide = matchMedia("(min-width: 1024px)").matches;
    const RING_OF = ["blue", "orange", "navy", "gold"];        // outer -> inner, value 01 on the outer ring
    const ANG = [0, 100, 200, 290];                           // where each value's node sits on its ring
    const DOTS = wide ? [[-430, -215], [130, -260], [-250, 175], [430, 105]] : [[-300, -235], [210, -150], [-230, 150], [280, 215]];
    const intro = {
      items: [{ href: "", x: 0, y: 0, w: 1, h: 1, opacity: 0 }], // the library's before-screen needs one (invisible) piece
      dots: {}, icons: {}, labels: {}, rings: {},
      finale: { title: "", lines: [] },
    };
    vals.forEach(([name, icon], i) => {
      const a = ANG[i];
      intro.dots[a] = [...DOTS[i], name];
      intro.icons[a] = icon;
      intro.labels[a] = name;
      intro.rings[RING_OF[i]] = { dir: i % 2 ? 1 : -1, nodes: [{ a, tint: false, delay: i * 90 }] };
    });
    const FRAME1 = 2200; // all four tiles in, nothing moving yet
    let settled = false, act = null;
    const R = AvocaRings.mount(vm, {
      intro, transparent: true, autoplay: false, speed: 1.4, order: "ombre", ringX: wide ? -300 : 0,
      onTick: (t, total) => { if (!settled && t >= total - 1300) settle(); },
    });
    R.setShowLabels(true);
    const logo = document.createElement("img");
    logo.className = "rg-logo"; logo.src = "assets/avoca-spin-navy.svg"; logo.alt = "";
    if (!wide) logo.style.left = "50%"; // rings are centred on small screens
    vm.append(logo);
    if (wide) vm.append(list); // beside the rings on desktop; below them (all open) on small screens
    const setAct = (i) => {
      act = i;
      list.classList.toggle("has-act", i != null);
      list.querySelectorAll(".rg-li").forEach((li) => li.classList.toggle("act", li.dataset.i === String(i)));
      if (settled) R.focusRing(i != null ? RING_OF[i] : null);
    };
    function settle() {
      settled = true;
      list.classList.add("in"); logo.classList.add("in");
      setAct(0);
    }
    list.addEventListener("mouseover", (e) => { const li = e.target.closest(".rg-li"); if (li && settled) setAct(+li.dataset.i); });
    list.addEventListener("mouseleave", () => settled && setAct(0));
    list.addEventListener("focusin", (e) => { const li = e.target.closest(".rg-li"); if (li && settled) setAct(+li.dataset.i); });
    list.addEventListener("click", (e) => { const li = e.target.closest(".rg-li"); if (li && settled) setAct(+li.dataset.i); });
    vm.addEventListener("mousemove", (e) => {
      if (!settled || R.isPlaying() || e.target.closest(".rg-list")) return;
      const r = R.ringAt(e.clientX, e.clientY);
      if (r) setAct(RING_OF.indexOf(r));
    });
    vm.addEventListener("mouseleave", () => settled && setAct(0));
    if (reduce) R.seek(R.duration);
    else {
      R.seek(FRAME1);
      const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); R.play(FRAME1); } }, { threshold: 0.45 });
      io.observe(vm);
    }
  }

  // ---- team: a dotted map of the lower 48. Small dots are customers; the blue squares are the team, clustered at the
  // New York HQ and in Santa Barbara. Near the pointer the team squares grow into team photos (a wandering point
  // does it on touch screens).
  const map = document.getElementById("crMap");
  if (map) {
    const M = JSON.parse(document.getElementById("crMapData").textContent);
    const photos = map.dataset.photos.split(",");
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // land + customers, drawn once into one SVG
    const svg = map.querySelector(".cr-map-land"), VH = 1000 / M.aspect;
    svg.innerHTML = M.dots.map(([x, y]) => {
      const cust = rnd() < 0.42, s = cust ? 5.2 : 3.6;
      return `<rect class="${cust ? "c" : "l"}" x="${(x * 1000 - s / 2).toFixed(1)}" y="${(y * VH - s / 2).toFixed(1)}" width="${s}" height="${s}"/>`;
    }).join("");
    // team clusters: more at the HQ
    const cluster = ([cx, cy], n, rx) => {
      const out = [];
      for (let t = 0; out.length < n && t < 4000; t++) {
        const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * rx;
        const p = { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * M.aspect };
        if (!out.some((q) => Math.hypot(q.x - p.x, (q.y - p.y) / M.aspect) < rx * 0.34)) out.push(p);
      }
      return out;
    };
    const team = [...cluster(M.offices.nyc, 12, 0.05), ...cluster(M.offices.sb, 6, 0.032)];
    const els = team.map((p, i) => {
      const d = document.createElement("div");
      d.className = "cr-dot";
      d.style.left = (p.x * 100).toFixed(3) + "%";
      d.style.top = (p.y * 100).toFixed(3) + "%";
      const img = new Image();
      img.alt = ""; img.loading = "lazy"; img.decoding = "async";
      img.src = `assets/about/${photos[i % photos.length]}.avif`;
      d.appendChild(img);
      map.appendChild(d);
      return { d, p, s: MIN };
    });
    var MIN = 0.2;
    els.forEach((o) => (o.s = MIN));
    const R = 150;
    let mx = -1e4, my = -1e4, raf = 0, on = false, t0 = 0;
    const frame = (t) => {
      raf = 0;
      const r = map.getBoundingClientRect();
      if (!fine && on) { // wandering point between the two offices on touch screens
        const k = (t - t0) / 1000, w = (Math.sin(k * 0.35) + 1) / 2;
        const a = M.offices.sb, b = M.offices.nyc;
        mx = r.left + r.width * (a[0] + (b[0] - a[0]) * w);
        my = r.top + r.height * (a[1] + (b[1] - a[1]) * w + 0.06 * Math.sin(k * 1.3));
      }
      let moving = false;
      for (const o of els) {
        const x = r.left + o.p.x * r.width, y = r.top + o.p.y * r.height;
        const f = Math.max(0, 1 - Math.hypot(x - mx, y - my) / R);
        const target = MIN + (1 - MIN) * f * f;
        o.s += (target - o.s) * (reduce ? 1 : 0.18);
        if (Math.abs(target - o.s) > 0.002) moving = true;
        o.d.style.transform = `scale(${o.s.toFixed(4)})`;
        o.d.classList.toggle("is-on", o.s > 0.4);
        o.d.style.zIndex = String(Math.round(o.s * 100));
      }
      if (moving || (!fine && on && !reduce)) raf = requestAnimationFrame(frame);
    };
    const kick = () => raf || (raf = requestAnimationFrame(frame));
    frame(0);
    const sec = map.closest(".cr-team");
    if (fine) {
      sec.addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; kick(); });
      sec.addEventListener("pointerleave", () => { mx = my = -1e4; kick(); });
    } else if (!reduce) {
      seen(map, (v) => { on = v; if (v) { t0 = performance.now(); kick(); } }, "0px");
    }
  }

  // ---- come join us: a scroll timeline. The section pins; scrolling through it fills the 100 squares (one per
  // person) in reading order. Squares flagged as moments light up amber, and each one brings its card up on the
  // right, stacking on the ones before it.
  const join = document.getElementById("crJoin");
  const g = document.getElementById("crGrid100");
  if (join && g) {
    const moments = g.dataset.moments.split(",").map(Number);
    g.innerHTML = Array.from({ length: 100 }, (_, i) => `<i${moments.includes(i + 1) ? ' class="is-m"' : ""}></i>`).join("");
    const sq = [...g.children];
    const cards = [...document.querySelectorAll(".cr-tl-card")];
    const count = document.getElementById("crTlCount");
    let lit = -1, raf = 0;
    const set = () => {
      raf = 0;
      const r = join.getBoundingClientRect(), span = r.height - innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
      const n = Math.round(p * 100);
      if (n === lit) return;
      lit = n;
      sq.forEach((el, i) => el.classList.toggle("on", i < n));
      count.textContent = String(Math.max(1, n));
      const shown = cards.filter((c) => +c.dataset.at <= Math.max(1, n));
      cards.forEach((c) => {
        const k = shown.indexOf(c), depth = shown.length - 1 - k;
        c.classList.toggle("in", k > -1);
        c.classList.toggle("top", k > -1 && depth === 0);
        c.style.setProperty("--d", k > -1 ? depth : 0);
      });
    };
    addEventListener("scroll", () => raf || (raf = requestAnimationFrame(set)), { passive: true });
    addEventListener("resize", set);
    set();
  }

  // ---- quotes: a ring of squares; quotes rotate every 7s, dots jump between them
  const ring = document.getElementById("crQRing");
  if (ring) {
    const N = 44;
    ring.innerHTML = Array.from({ length: N }, (_, i) => {
      const a = (i / N) * Math.PI * 2;
      return `<i style="transform:translate(${(Math.cos(a) * 50).toFixed(2)}cqw, ${(Math.sin(a) * 50).toFixed(2)}cqw)"></i>`;
    }).join("");
    ring.style.containerType = "inline-size";
    const qs = [...document.querySelectorAll(".cr-quote")];
    const qd = [...document.querySelectorAll(".cr-qdot")];
    let q = 0, timer = 0;
    const go = (i) => {
      q = (i + qs.length) % qs.length;
      qs.forEach((el, k) => (el.hidden = k !== q));
      qd.forEach((b, k) => b.setAttribute("aria-pressed", String(k === q)));
    };
    const start = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(q + 1), 7000); };
    qd.forEach((b, k) => b.addEventListener("click", () => { go(k); start(); }));
    seen(ring.parentElement, (v) => (v ? start() : clearInterval(timer)), "0px");
  }

  // ---- benefits: one row open at a time
  const heads = [...document.querySelectorAll(".cr-bf-head")];
  heads.forEach((h) => h.addEventListener("click", () => {
    const open = h.getAttribute("aria-expanded") !== "true";
    heads.forEach((o) => o.setAttribute("aria-expanded", String(o === h && open)));
  }));
  if (heads[0]) heads[0].setAttribute("aria-expanded", "true");
})();
