// Careers: hero intro + parallax, panels, values rows, team squares, journey grid, benefits tabs.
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

  // ---- team: squares scattered around the title, one shade of blue per team; near the pointer they grow into team photos.
  // On touch (no hover) a slow wandering point does the same while the section is on screen.
  const dots = document.getElementById("crDots");
  if (dots) {
    const photos = dots.dataset.photos.split(","), teams = dots.dataset.teams.split(",");
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // keep a clear zone around the title, button and key (measured, so it holds on narrow screens too)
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
    const MIN = .125, R = 190;
    const els = pts.map((p, i) => {
      const d = document.createElement("div");
      d.className = "cr-dot";
      d.dataset.tone = teams[i % teams.length];
      d.style.left = (p.x * 100).toFixed(3) + "%";
      d.style.top = (p.y * 100).toFixed(3) + "%";
      const img = new Image();
      img.alt = ""; img.loading = "lazy"; img.decoding = "async";
      img.src = `assets/about/${photos[i % photos.length]}.avif`;
      d.appendChild(img);
      dots.appendChild(d);
      return { d, p, s: MIN };
    });
    let mx = -1e4, my = -1e4, raf = 0, on = false, t0 = 0;
    const frame = (t) => {
      raf = 0;
      const r = dots.getBoundingClientRect();
      if (!fine && on) {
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
    frame(0);
    const sec = dots.parentElement;
    if (fine) {
      sec.addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; kick(); });
      sec.addEventListener("pointerleave", () => { mx = my = -1e4; kick(); });
    } else if (!reduce) {
      seen(sec, (v) => { on = v; if (v) { t0 = performance.now(); kick(); } }, "0px");
    }
  }

  // ---- our journey: one square per employee; they pop in down the columns when the grid scrolls into view
  const g = document.getElementById("crGrid100");
  if (g) {
    const n = parseInt(g.dataset.n, 10) || 100;
    g.innerHTML = Array.from({ length: n }, (_, i) => `<i style="transition-delay:${reduce ? 0 : (Math.floor(i / 10) * 26 + (i % 10) * 8)}ms"></i>`).join("");
    seen(g, (v) => v && g.classList.add("is-in"));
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
