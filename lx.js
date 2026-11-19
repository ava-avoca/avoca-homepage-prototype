/* Layers masthead (Scale-style): the hero video card tilts back on scroll, the page goes navy and the
 * product layers (Drive Leads · Book Jobs · Grow) stack in front of it. Chapters pin beside the stack,
 * then everything collapses onto the outcome: the customer footage. All motion is scroll-driven. */
(() => {
  const sec = document.getElementById("layers");
  if (!sec) return;
  const stage = sec.querySelector(".lx-stage");
  const stack = sec.querySelector(".lx-stack");
  const bg = sec.querySelector(".lx-bg");
  const video = sec.querySelector(".lx-video");
  const vid = video.querySelector("video");
  const layers = ["leads", "book", "grow"].map((k) => sec.querySelector(`[data-layer="${k}"]`)); // front → back
  const txt = (k) => sec.querySelector(`[data-txt="${k}"]`);
  const T = { hero: txt("hero"), intro: txt("intro"), c0: txt("c0"), c1: txt("c1"), c2: txt("c2"), out: txt("out") };

  /* ---------- video: Sila Services 10s customer loop (Mux) ---------- */
  const SRC = "https://stream.mux.com/y6i7zoryusYRIUq00o3n2lfUXuP012GEC583OOOJw3Mm4.m3u8";
  const attach = () => {
    if (window.Hls && Hls.isSupported()) { const h = new Hls({ capLevelToPlayerSize: true }); h.attachMedia(vid); h.loadSource(SRC); }
    else if (vid.canPlayType("application/vnd.apple.mpegurl")) vid.src = SRC;
    vid.play().catch(() => {});
  };
  const ready = () => { if (window.Hls) return attach(); const hs = document.getElementById("hlsjs"); if (hs) hs.addEventListener("load", attach, { once: true }); else attach(); };
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", ready, { once: true }) : ready();

  /* ---------- layer art (SVG, 1600×900, strokes stay hairline at any scale) ---------- */
  const NS = "http://www.w3.org/2000/svg";
  const svg = (el, inner) => { const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 1600 900"); s.setAttribute("preserveAspectRatio", "none"); s.setAttribute("aria-hidden", "true"); s.innerHTML = `<rect class="frame" x="0" y="0" width="1600" height="900"/>` + inner; el.prepend(s); };
  const tri = (x, y, r = 0) => `<path class="tri" d="M-7 -6 L7 0 L-7 6Z" transform="translate(${x} ${y}) rotate(${r})"/>`;

  // 01 Drive Leads: lead sources run in on dashed lanes and converge on one answer point
  (() => {
    const ys = [130, 260, 390, 520, 650, 780], X = 1250, Y = 450;
    let d = "", dash = "", marks = "", dots = "";
    ys.forEach((y, i) => {
      dash += `M190 ${y} H760 `;
      d += `M760 ${y} C 1000 ${y}, 1040 ${Y}, ${X} ${Y} `;
      marks += tri(760, y);
      dots += `<circle r="5" class="dot"><animateMotion dur="${3.2 + i * .37}s" begin="${-i * .9}s" repeatCount="indefinite" path="M190 ${y} H760 C 1000 ${y}, 1040 ${Y}, ${X} ${Y}"/></circle>`;
    });
    svg(layers[0], `<path class="ln dash" d="${dash}"/><path class="ln" d="${d} M${X} ${Y} H1600"/>${marks}
      <rect class="node" x="${X - 14}" y="${Y - 14}" width="28" height="28"/>${dots}`);
  })();

  // 02 Book Jobs: a dispatch board, jobs dropping into open slots
  (() => {
    let g = "", jobs = "";
    for (let c = 0; c <= 7; c++) { const x = 180 + c * 180; g += `M${x} 120 V820 `; }
    for (let r = 0; r <= 7; r++) { const y = 120 + r * 100; g += `M180 ${y} H1440 `; }
    const J = [[0,1,2,1],[0,4,1,0],[1,0,1,0],[1,2,2,1],[2,3,3,1],[3,1,1,0],[3,5,2,0],[4,0,2,1],[4,4,1,0],[5,2,2,0],[5,5,1,1],[6,1,3,1]];
    J.forEach(([c, r, h, on], i) => {
      const x = 180 + c * 180 + 12, y = 120 + r * 100 + 10;
      jobs += `<rect class="job${on ? " on" : ""}" x="${x}" y="${y}" width="156" height="${h * 100 - 20}" style="--i:${i}"/>`;
    });
    svg(layers[1], `<path class="ln faint" d="${g}"/><path class="ln dash" d="M180 470 H1440"/>${tri(180, 470)}${jobs}`);
  })();

  // 03 Grow: terrain contours (marching squares over a smooth field) with a rising path across it
  (() => {
    const W = 1600, H = 900, NX = 100, NY = 56, sx = W / NX, sy = H / NY;
    const peaks = [[420, 520, 260, 1], [1060, 300, 300, .9], [1300, 700, 200, .7], [760, 760, 180, .5]];
    const f = (x, y) => {
      let v = .18 * Math.sin(x / 160 + 1.3) * Math.sin(y / 130 + .4) + .1 * Math.sin((x + y) / 95);
      for (const [px, py, r, a] of peaks) v += a * Math.exp(-((x - px) ** 2 + (y - py) ** 2) / (2 * r * r));
      return v;
    };
    const F = []; for (let j = 0; j <= NY; j++) { F[j] = []; for (let i = 0; i <= NX; i++) F[j][i] = f(i * sx, j * sy); }
    let d = "";
    for (let L = 0; L < 11; L++) {
      const lv = -.15 + L * .1;
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const a = F[j][i], b = F[j][i + 1], c = F[j + 1][i + 1], e = F[j + 1][i];
        const x = i * sx, y = j * sy, pts = [];
        const it = (p, q) => (lv - p) / (q - p);
        if ((a > lv) !== (b > lv)) pts.push([x + it(a, b) * sx, y]);
        if ((b > lv) !== (c > lv)) pts.push([x + sx, y + it(b, c) * sy]);
        if ((e > lv) !== (c > lv)) pts.push([x + it(e, c) * sx, y + sy]);
        if ((a > lv) !== (e > lv)) pts.push([x, y + it(a, e) * sy]);
        for (let k = 0; k + 1 < pts.length; k += 2) d += `M${pts[k][0].toFixed(1)} ${pts[k][1].toFixed(1)}L${pts[k + 1][0].toFixed(1)} ${pts[k + 1][1].toFixed(1)}`;
      }
    }
    const climb = "M120 800 L360 700 L560 720 L780 520 L980 560 L1180 340 L1480 150";
    svg(layers[2], `<path class="ln faint" d="${d}"/><path class="ln dash" d="${climb}"/>
      ${[[360,700],[780,520],[1180,340]].map(([x, y]) => `<rect class="node sm" x="${x - 6}" y="${y - 6}" width="12" height="12"/>`).join("")}${tri(1480, 150, -32)}`);
  })();

  /* ---------- scroll choreography ---------- */
  // timeline in screens (u) after the stage pins; each key = stack pose
  let vw, vh, W0, H0;
  const pose = (cx, cy, w, rx, ry, rz, gap) => ({ cx, cy, w, rx, ry, rz, gap });
  let KEYS;
  function measure() {
    vw = innerWidth; vh = innerHeight;
    W0 = stack.offsetWidth; H0 = stack.offsetHeight;
    const narrow = vw < 900, side = narrow ? 0 : .15;
    const A = pose(.5, (stack.offsetTop + H0 / 2) / vh, W0 / vw, 0, 0, 0, 0); // the opening card: right under the nav
    const B = pose(.5, narrow ? .34 : .40, narrow ? .6 : .5, 7, -16, 1.5, .09);
    const C = pose(.5 + side, narrow ? .3 : .48, narrow ? .5 : .46, 9, -30, 0, .11);
    const D = pose(.5 - side, narrow ? .3 : .48, narrow ? .5 : .46, 9, narrow ? -30 : 30, 0, .11);
    const O = pose(.5, narrow ? .32 : .38, narrow ? .62 : .54, 0, 0, 0, 0);
    KEYS = [[0, A], [.08, A], [1.1, B], [1.9, B], [2.6, C], [3.5, C], [4.2, D], [5.1, D], [5.8, C], [6.7, C], [7.4, O], [8.4, O]];
    sec.style.height = `${(8.4 + 1) * vh}px`;
    render();
  }
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const win = (u, a, b, f = .3) => sstep(a - f, a, u) * (1 - sstep(b, b + f, u));
  const lerp = (a, b, t) => a + (b - a) * t;
  function at(u) {
    let i = 0; while (i < KEYS.length - 2 && u > KEYS[i + 1][0]) i++;
    const [u0, p0] = KEYS[i], [u1, p1] = KEYS[i + 1];
    const t = ease(clamp((u - u0) / (u1 - u0)));
    const o = {}; for (const k in p0) o[k] = lerp(p0[k], p1[k], t);
    return o;
  }
  function show(el, v, dy = 18) { if (!el) return; el.style.opacity = v.toFixed(3); el.style.transform = `translateY(${((1 - v) * dy).toFixed(1)}px)`; el.style.visibility = v < .01 ? "hidden" : "visible"; }

  function render() {
    const top = sec.getBoundingClientRect().top;
    const u = Math.max(0, -top) / vh;
    const p = at(u);
    const s = (p.w * vw) / W0;
    const tx = p.cx * vw - vw / 2, ty = p.cy * vh - H0 / 2 - stack.offsetTop;
    stack.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${s.toFixed(4)}) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) rotateZ(${p.rz.toFixed(2)}deg)`;

    const dark = sstep(.18, .62, u); // quick crossfade: parchment → navy without a long grey middle
    bg.style.opacity = dark.toFixed(3);
    sec.style.setProperty("--dark", dark.toFixed(3));

    // which chapter is lit: 0 drive · 1 book · 2 grow
    const lit = [win(u, 2.5, 3.6), win(u, 4.1, 5.2), win(u, 5.7, 6.8)];
    const anyLit = Math.max(...lit);
    const layersIn = sstep(.35, 1.0, u) * (1 - sstep(6.9, 7.5, u));
    layers.forEach((L, i) => {
      const z = (layers.length - i) * p.gap * W0 + lit[i] * .05 * W0;
      L.style.transform = `translateZ(${z.toFixed(1)}px)`;
      L.style.opacity = (layersIn * (1 - anyLit * .62 + lit[i] * .62)).toFixed(3);
      L.style.setProperty("--lit", lit[i].toFixed(3));
    });
    video.style.setProperty("--dim", (anyLit * .45).toFixed(3));
    video.style.setProperty("--edge", (dark * (1 - sstep(7, 7.6, u))).toFixed(3));

    show(T.hero, 1 - sstep(0, .22, u), -14);
    show(T.intro, win(u, 1.0, 1.9));
    show(T.c0, lit[0]); show(T.c1, lit[1]); show(T.c2, lit[2]);
    show(T.out, sstep(7.1, 7.5, u));
  }

  let raf = 0;
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); }, { passive: true });
  addEventListener("resize", measure);
  measure();
  document.fonts?.ready.then(measure);
})();
