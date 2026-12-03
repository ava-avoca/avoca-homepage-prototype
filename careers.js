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

  // ---- 01/02: one pinned stage. Scrolling morphs the photo frame from the left half, through a centered box,
  // to the right half; the photos crossfade inside it and the copy hands over from one side to the other.
  const stack = document.getElementById("crStack");
  if (stack) {
    const frame = stack.querySelector(".cr-frame");
    const [imgA, imgB] = frame.querySelectorAll("img");
    const [copyA, copyB] = [...stack.querySelectorAll(".cr-panel-copy")];
    const clamp = (v) => Math.min(1, Math.max(0, v));
    const ease = (v) => (v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
    const lerp = (a, b, k) => a + (b - a) * k;
    // frame edges (top, right, bottom, left, in %): left half -> centered box -> right half
    const A = [0, 50, 0, 0], MID = [16, 33, 16, 33], B = [0, 0, 0, 50];
    let raf = 0;
    const set = () => {
      raf = 0;
      if (getComputedStyle(frame).display === "none") {
        [copyA, copyB].forEach((c) => { c.style.opacity = ""; c.style.transform = ""; });
        return;
      }
      const r = stack.getBoundingClientRect();
      const raw = clamp(-r.top / (r.height - innerHeight));
      const p = reduce ? (raw < .5 ? 0 : 1) : clamp((raw - .12) / .76); // hold each state a little at both ends
      const k1 = ease(clamp(p / .5)), k2 = ease(clamp((p - .5) / .5));
      const edge = A.map((a, n) => (p < .5 ? lerp(a, MID[n], k1) : lerp(MID[n], B[n], k2)));
      ["--t", "--r", "--b", "--l"].forEach((v, n) => frame.style.setProperty(v, edge[n].toFixed(3) + "%"));
      const x = ease(clamp((p - .3) / .4));
      imgA.style.opacity = String(1 - x); imgB.style.opacity = String(x);
      imgA.style.transform = `scale(${(1 + x * .08).toFixed(4)})`; imgB.style.transform = `scale(${(1.08 - x * .08).toFixed(4)})`;
      const outA = ease(clamp(p / .32)), inB = ease(clamp((p - .68) / .32));
      copyA.style.opacity = String(1 - outA); copyA.style.transform = `translateY(${(-outA * 40).toFixed(1)}px)`;
      copyB.style.opacity = String(inB); copyB.style.transform = `translateY(${((1 - inB) * 40).toFixed(1)}px)`;
      copyA.style.visibility = outA > .99 ? "hidden" : ""; copyB.style.visibility = inB < .01 ? "hidden" : "";
    };
    addEventListener("scroll", () => raf || (raf = requestAnimationFrame(set)), { passive: true });
    addEventListener("resize", set);
    set();
  }

  // ---- hero parallax: flagged photos start lifted 30% and sink at a tenth of scroll speed (as on the reference)
  const par = [...document.querySelectorAll(".cr-ph-in[data-par]")];
  if (par.length && !reduce) {
    let raf = 0;
    const set = () => { raf = 0; const y = Math.min(scrollY, innerHeight * 2) * 0.1; par.forEach((el) => (el.style.transform = `translate3d(0, calc(-30% + ${y}px), 0)`)); };
    addEventListener("scroll", () => raf || (raf = requestAnimationFrame(set)), { passive: true });
    set();
  }

  // ---- values: swap the right column to the active value; back to the intro when the pointer leaves
  const rings = document.querySelector(".cr-rings");
  const out = document.getElementById("crVText");
  if (rings && out) {
    const intro = out.innerHTML;
    const tpl = [...document.querySelectorAll(".cr-vcopy template")];
    let cur = -1;
    const show = (i) => {
      if (i === cur) return;
      cur = i;
      rings.classList.toggle("has-active", i > -1);
      rings.querySelectorAll(".cr-ring").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.i === i)));
      out.innerHTML = i > -1 ? tpl[i].innerHTML : intro;
      out.style.animation = "none"; void out.offsetWidth; out.style.animation = "";
    };
    rings.querySelectorAll(".cr-ring").forEach((b) => {
      const i = +b.dataset.i;
      b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && show(i));
      b.addEventListener("focus", () => show(i));
      b.addEventListener("click", () => show(cur === i && !fine ? -1 : i));
    });
    rings.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && !rings.contains(document.activeElement) && show(-1));
    rings.addEventListener("focusout", (e) => !rings.contains(e.relatedTarget) && show(-1));
  }

  // ---- team: ~72 squares scattered around the title; near the pointer they grow into team photos.
  // On touch (no hover) a slow wandering point does the same while the section is on screen.
  const dots = document.getElementById("crDots");
  if (dots) {
    const photos = dots.dataset.photos.split(",");
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // keep a clear zone around the title + button (measured, so it holds on narrow screens too)
    const sb = dots.getBoundingClientRect(), cb = dots.nextElementSibling.getBoundingClientRect();
    const padX = 64 / sb.width, padY = 48 / sb.height;
    const cx0 = (cb.left - sb.left) / sb.width - padX, cx1 = (cb.right - sb.left) / sb.width + padX;
    const cy0 = (cb.top - sb.top) / sb.height - padY, cy1 = (cb.bottom - sb.top) / sb.height + padY;
    const N = sb.width < 700 ? 44 : 72, gap = sb.width < 700 ? .09 : .07, ar = sb.width / sb.height;
    const pts = [];
    for (let tries = 0; pts.length < N && tries < 5000; tries++) {
      const x = .02 + rnd() * .96, y = .02 + rnd() * .96;
      if (x > cx0 && x < cx1 && y > cy0 && y < cy1) continue;
      if (pts.some((p) => Math.hypot((p.x - x) * ar, p.y - y) < gap)) continue;
      pts.push({ x, y });
    }
    const els = pts.map((p, i) => {
      const d = document.createElement("div");
      d.className = "cr-dot";
      d.style.left = (p.x * 100).toFixed(3) + "%";
      d.style.top = (p.y * 100).toFixed(3) + "%";
      const img = new Image();
      img.alt = ""; img.loading = "lazy"; img.decoding = "async";
      img.src = `assets/about/${photos[i % photos.length]}.avif`;
      d.appendChild(img);
      dots.appendChild(d);
      return { d, p, s: .125 };
    });
    const R = 190, MIN = .125;
    let mx = -1e4, my = -1e4, raf = 0, on = false, t0 = 0;
    const frame = (t) => {
      raf = 0;
      const r = dots.getBoundingClientRect();
      if (!fine && on) { // wandering point for touch screens
        const k = (t - t0) / 1000;
        mx = r.left + r.width * (.5 + .42 * Math.sin(k * .45));
        my = r.top + r.height * (.5 + .4 * Math.sin(k * .7 + 1));
      }
      let moving = false;
      for (const o of els) {
        const x = r.left + o.p.x * r.width, y = r.top + o.p.y * r.height;
        const f = Math.max(0, 1 - Math.hypot(x - mx, y - my) / R);
        const target = MIN + (1 - MIN) * f * f;
        o.s += (target - o.s) * (reduce ? 1 : .18);
        if (Math.abs(target - o.s) > .002) moving = true;
        o.d.style.transform = `scale(${o.s.toFixed(4)})`;
        o.d.classList.toggle("is-on", o.s > .3);
        o.d.style.zIndex = String(Math.round(o.s * 100));
      }
      if (moving || (!fine && on && !reduce)) raf = requestAnimationFrame(frame);
    };
    const kick = () => raf || (raf = requestAnimationFrame(frame));
    const sec = dots.parentElement;
    if (fine) {
      sec.addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; kick(); });
      sec.addEventListener("pointerleave", () => { mx = my = -1e4; kick(); });
    } else if (!reduce) {
      seen(sec, (v) => { on = v; if (v) { t0 = performance.now(); kick(); } }, "0px");
    }
  }

  // ---- 03: 100 squares (one per person) pop in when the block scrolls into view; one keeps a halo
  const g = document.getElementById("crGrid100");
  if (g) {
    g.innerHTML = Array.from({ length: 100 }, (_, i) => `<i style="transition-delay:${reduce ? 0 : ((i % 10) + Math.floor(i / 10)) * 22}ms"></i>`).join("");
    const sq = g.children;
    let hi = 0, timer = 0;
    seen(g, (v) => {
      if (v) g.classList.add("is-in");
      clearInterval(timer);
      if (v && !reduce) timer = setInterval(() => { sq[hi].classList.remove("is-hi"); hi = (hi + 37) % 100; sq[hi].classList.add("is-hi"); }, 1400);
    });
    sq[23].classList.add("is-hi"); hi = 23;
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
