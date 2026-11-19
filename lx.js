/* Layers masthead (v2, Scale-style): "Avoca is the foundation under every front office".
 * Scroll story: the opening video card tilts back into deep navy and turns into the live Avoca ledger
 * (the foundation). Product layers build on top of it one chapter at a time (Drive Leads → Book Jobs → Grow),
 * then everything folds back down onto the customer footage: the outcome.
 * Motion is scroll-driven but smoothed (inertial follow), so scrubbing always feels weighted. */
(() => {
  const sec = document.getElementById("layers");
  if (!sec) return;
  const $ = (s, el = sec) => el.querySelector(s);
  const stack = $(".lx-stack"), core = $(".lx-core"), vid = $(".lx-core video");
  const L = { leads: $('[data-layer="leads"]'), book: $('[data-layer="book"]'), grow: $('[data-layer="grow"]'), back: $('[data-layer="back"]') };
  const T = Object.fromEntries(["hero", "intro", "c0", "c1", "c2", "out", "rail"].map((k) => [k, $(`[data-txt="${k}"]`)]));
  const railBars = [...sec.querySelectorAll(".lx-rail i")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- video: Sila Services 10s customer loop (Mux) ---------- */
  const SRC = "https://stream.mux.com/y6i7zoryusYRIUq00o3n2lfUXuP012GEC583OOOJw3Mm4.m3u8";
  const attach = () => {
    if (window.Hls && Hls.isSupported()) { const h = new Hls({ capLevelToPlayerSize: true }); h.attachMedia(vid); h.loadSource(SRC); }
    else if (vid.canPlayType("application/vnd.apple.mpegurl")) vid.src = SRC;
    vid.play().catch(() => {});
  };
  const ready = () => { if (window.Hls) return attach(); const hs = document.getElementById("hlsjs"); if (hs) hs.addEventListener("load", attach, { once: true }); else attach(); };
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", ready, { once: true }) : ready();

  /* ---------- the foundation: live Avoca ledger (invented businesses, believable numbers) ---------- */
  const ROWS = [
    ["Coolpoint HVAC", "HVAC", 412, 171, 61380],
    ["Northline Plumbing", "Plumbing", 356, 144, 44720],
    ["Summit Roofing", "Roofing", 174, 49, 72800],
    ["Brightwire Electric", "Electrical", 298, 118, 38740],
    ["Liftright Garage Doors", "Garage Doors", 231, 93, 29110],
    ["Brookside Appliance Repair", "Appliance", 143, 58, 11590],
    ["Ridgeway Pest Control", "Pest Control", 205, 86, 13240],
    ["Harbor Restoration", "Restoration", 96, 31, 48600],
  ];
  const fmt = (n) => n.toLocaleString("en-US");
  const money = (n) => "$" + fmt(n);
  const ui = $(".lx-ui");
  const maxRev = 90000;
  ui.innerHTML = `
    <div class="ui-top"><span class="ui-brand"><img src="assets/logo-icon.svg" alt="" width="14" height="14">Avoca</span><span class="ui-crumb">Front office · All businesses</span><span class="ui-live"><i></i>Live · Today</span></div>
    <div class="ui-tabs"><b>All trades</b><span>HVAC</span><span>Plumbing</span><span>Electrical</span><span>Roofing</span><span>Garage Doors</span><span>Pest Control</span></div>
    <div class="ui-sum"><div><small>Calls answered</small><strong data-sum="calls"></strong></div><div><small>Jobs booked</small><strong data-sum="booked"></strong></div><div><small>Revenue booked</small><strong data-sum="rev"></strong></div><div><small>Missed calls</small><strong>0</strong></div></div>
    <div class="ui-row ui-head"><span>Business</span><span>Trade</span><span class="n">Calls</span><span class="n">Booked</span><span>Revenue booked</span></div>
    ${ROWS.map((r, i) => `<div class="ui-row" data-i="${i}"><span class="biz"><em>${r[0][0]}</em>${r[0]}</span><span class="trade">${r[1]}</span><span class="n" data-k="calls"></span><span class="n" data-k="booked"></span><span class="rev"><i></i><b data-k="rev"></b></span></div>`).join("")}`;
  const rowEls = [...ui.querySelectorAll(".ui-row[data-i]")];
  function paint(i) {
    const r = ROWS[i], el = rowEls[i];
    el.querySelector('[data-k="calls"]').textContent = fmt(r[2]);
    el.querySelector('[data-k="booked"]').textContent = fmt(r[3]);
    el.querySelector('[data-k="rev"]').textContent = money(r[4]);
    el.querySelector(".rev i").style.transform = `scaleX(${Math.min(1, r[4] / maxRev).toFixed(3)})`;
  }
  function sums() {
    const s = ROWS.reduce((a, r) => [a[0] + r[2], a[1] + r[3], a[2] + r[4]], [0, 0, 0]);
    ui.querySelector('[data-sum="calls"]').textContent = fmt(s[0]);
    ui.querySelector('[data-sum="booked"]').textContent = fmt(s[1]);
    ui.querySelector('[data-sum="rev"]').textContent = money(s[2]);
  }
  ROWS.forEach((_, i) => paint(i)); sums();
  let uiOn = false;
  // a call lands somewhere every ~1.1s; about 2 in 5 become a booked job
  setInterval(() => {
    if (!uiOn || document.hidden || reduce) return;
    const i = Math.floor(Math.random() * ROWS.length), r = ROWS[i], booked = Math.random() < .42;
    r[2] += 1; if (booked) { r[3] += 1; r[4] += 120 + Math.round(Math.random() * 46) * 20; }
    paint(i); sums();
    const el = rowEls[i]; el.classList.remove("ping", "ping-b"); void el.offsetWidth; el.classList.add(booked ? "ping-b" : "ping");
  }, 1100);

  /* ---------- layer art (SVG 1600×900; hairlines stay 1px at any scale) ---------- */
  const NS = "http://www.w3.org/2000/svg";
  const art = (el, inner) => { const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 1600 900"); s.setAttribute("preserveAspectRatio", "none"); s.setAttribute("aria-hidden", "true"); s.innerHTML = inner; el.prepend(s); };
  const tri = (x, y, r = 0) => `<path class="tri" d="M-8 -6.5 L8 0 L-8 6.5Z" transform="translate(${x} ${y}) rotate(${r})"/>`;
  const label = (el, txt, x, y, cls = "") => el.insertAdjacentHTML("beforeend", `<span class="lx-lbl ${cls}" style="left:${(x / 16).toFixed(2)}%;top:${(y / 9).toFixed(2)}%">${txt}</span>`);
  const tag = (el, n, t) => el.insertAdjacentHTML("beforeend", `<span class="lx-tag"><b>${n}</b>${t}</span>`);

  // 01 Drive leads (front plane): sources on the left, dashed lanes, then splines that weave into the ledger rows
  (() => {
    const el = L.leads, src = ["Google LSA", "Missed call", "Web form", "Angi", "Nextdoor", "Web chat"];
    const ys = [190, 290, 390, 490, 590, 690], tgt = [[980, 300], [1180, 380], [1040, 470], [1320, 560], [1120, 640], [1400, 720]];
    let boxes = "", lanes = "", curves = "", marks = "", dots = "";
    ys.forEach((y, i) => {
      const [tx, ty] = tgt[i], mx = 520 + i * 18;
      boxes += `<rect class="box" x="60" y="${y - 18}" width="36" height="36"/>`;
      lanes += `M110 ${y} H${mx} `;
      const c = `M${mx} ${y} C ${mx + 240} ${y}, ${tx - 300} ${ty + (i % 2 ? 90 : -90)}, ${tx} ${ty}`;
      curves += c + " ";
      marks += tri(mx, y) + tri(tx, ty, i % 2 ? -14 : 14);
      dots += `<circle r="4.5" class="pk"><animateMotion dur="${2.6 + i * .31}s" begin="${-i * .7}s" repeatCount="indefinite" path="M110 ${y} H${mx} ${c.slice(c.indexOf("C"))}"/></circle>`;
      label(el, src[i], 120, y - 26, "src");
    });
    // two free loops, the hand-drawn flourish Scale's connectors have
    curves += "M1180 380 C 1420 360, 1560 300, 1500 250 C 1450 210, 1380 300, 1520 330 C 1600 345, 1660 340, 1720 330 ";
    curves += "M1120 640 C 1300 600, 1500 690, 1460 740 C 1420 790, 1350 700, 1560 690 ";
    art(el, `<rect class="frame" x="0" y="0" width="1600" height="900"/>${boxes}<path class="ln dash" d="${lanes}"/><path class="ln wire" d="${curves}"/>${marks}${dots}`);
    tag(el, "01", "Drive leads");
    [[700, 170, "00:04"], [1260, 470, "+1 job"], [860, 760, "00:11"]].forEach(([x, y, t]) => label(el, t, x, y, "tok"));
  })();

  // 02 Book jobs: a dispatch board in outline; a few slots fill in brand blue
  (() => {
    const el = L.book; let g = "", jobs = "";
    for (let c = 0; c <= 7; c++) g += `M${200 + c * 170} 150 V820 `;
    for (let r = 0; r <= 6; r++) g += `M200 ${150 + r * 111.7} H1390 `;
    [[0,1,2,0],[0,4,1,1],[1,0,1,0],[1,2,2,0],[2,3,2,1],[3,1,1,0],[3,4,2,0],[4,0,2,0],[4,3,1,1],[5,2,2,0],[6,1,3,0]].forEach(([c, r, h, on]) => {
      jobs += `<rect class="job${on ? " on" : ""}" x="${200 + c * 170 + 10}" y="${150 + r * 111.7 + 10}" width="150" height="${h * 111.7 - 20}"/>`;
    });
    art(el, `<rect class="frame" x="0" y="0" width="1600" height="900"/><path class="ln grid" d="${g}"/><path class="ln dash" d="M200 486 H1390"/>${tri(1390, 486)}${jobs}`);
    tag(el, "02", "Book jobs");
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach((d, c) => label(el, d, 200 + c * 170 + 14, 126, "day"));
    label(el, "Now", 1400, 486, "tok");
  })();

  // 03 Grow: terrain contours (marching squares) with a climbing path
  (() => {
    const el = L.grow, W = 1600, H = 900, NX = 100, NY = 56, sx = W / NX, sy = H / NY;
    const peaks = [[420, 520, 250, 1], [1060, 300, 290, .9], [1310, 700, 190, .7], [760, 770, 170, .5]];
    const f = (x, y) => { let v = .16 * Math.sin(x / 160 + 1.3) * Math.sin(y / 130 + .4) + .08 * Math.sin((x + y) / 95); for (const [px, py, r, a] of peaks) v += a * Math.exp(-((x - px) ** 2 + (y - py) ** 2) / (2 * r * r)); return v; };
    const F = []; for (let j = 0; j <= NY; j++) { F[j] = []; for (let i = 0; i <= NX; i++) F[j][i] = f(i * sx, j * sy); }
    let d = "";
    for (let k = 0; k < 10; k++) {
      const lv = -.1 + k * .1;
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const a = F[j][i], b = F[j][i + 1], c = F[j + 1][i + 1], e = F[j + 1][i], x = i * sx, y = j * sy, p = [];
        const t = (u, v) => (lv - u) / (v - u);
        if ((a > lv) !== (b > lv)) p.push([x + t(a, b) * sx, y]);
        if ((b > lv) !== (c > lv)) p.push([x + sx, y + t(b, c) * sy]);
        if ((e > lv) !== (c > lv)) p.push([x + t(e, c) * sx, y + sy]);
        if ((a > lv) !== (e > lv)) p.push([x, y + t(a, e) * sy]);
        for (let q = 0; q + 1 < p.length; q += 2) d += `M${p[q][0].toFixed(1)} ${p[q][1].toFixed(1)}L${p[q + 1][0].toFixed(1)} ${p[q + 1][1].toFixed(1)}`;
      }
    }
    const climb = "M120 790 L360 700 L560 720 L780 520 L980 560 L1180 340 L1470 160";
    art(el, `<rect class="frame" x="0" y="0" width="1600" height="900"/><path class="ln contour" d="${d}"/><path class="ln dash" d="${climb}"/>
      ${[[360, 700], [780, 520], [1180, 340]].map(([x, y]) => `<rect class="node" x="${x - 6}" y="${y - 6}" width="12" height="12"/>`).join("")}${tri(1470, 160, -32)}`);
    tag(el, "03", "Grow your business");
    ["Repeat jobs", "Memberships", "Reviews"].forEach((t, i) => label(el, t, [370, 790, 1190][i], [740, 560, 380][i], "tok"));
  })();

  // back plane: the call itself, a waveform running under everything
  (() => {
    const el = L.back; let w = "M80 450 ";
    for (let x = 80; x <= 1520; x += 6) {
      const env = Math.max(0, Math.sin((x - 80) / 1440 * Math.PI * 5.2)) ** .6 * (0.35 + .65 * Math.abs(Math.sin(x / 210)));
      w += `L${x} ${(450 + Math.sin(x * .9) * 120 * env).toFixed(1)} `;
    }
    let ticks = ""; for (let i = 0; i <= 12; i++) { const x = 80 + i * 120; ticks += `M${x} 800 V${i % 3 ? 812 : 822} `; }
    art(el, `<rect class="frame" x="0" y="0" width="1600" height="900"/><path class="ln wave" d="${w}"/><path class="ln faint" d="M80 800 H1520 ${ticks}"/>`);
    ["00:00", "00:30", "01:00", "01:30", "02:00"].forEach((t, i) => label(el, t, 80 + i * 360, 850, "tok"));
    [["Caller", 150], ["Avoca", 260], ["Intent: AC repair", 370], ["Slot held", 480]].forEach(([t, y]) => label(el, t, 1640, y, "tok side"));
  })();

  /* ---------- choreography ---------- */
  let vw, vh, W0, H0, KEYS, END = 8.4;
  const P = (cx, cy, w, rx, ry, rz, gap, fx, bx) => ({ cx, cy, w, rx, ry, rz, gap, fx, bx });
  function measure() {
    vw = innerWidth; vh = innerHeight; W0 = stack.offsetWidth; H0 = stack.offsetHeight;
    sec.style.setProperty("--u", (Math.max(W0, H0 * 1.5) / 100).toFixed(2) + "px"); // plane type unit
    const n = vw < 900, s = n ? 0 : .13;
    const A = P(.5, (stack.offsetTop + H0 / 2) / vh, W0 / vw, 0, 0, 0, 0, 0, 0);
    const B = P(.5, n ? .36 : .45, n ? .62 : .6, 5, -12, 1.2, .07, -.09, .11);
    const C = P(.5 + s, n ? .32 : .47, n ? .54 : .5, 8, -27, 0, .1, 0, .04);
    const D = P(.5 - s, n ? .32 : .47, n ? .54 : .5, 8, n ? -27 : 27, 0, .1, 0, -.04);
    const O = P(.5, n ? .34 : .4, n ? .64 : .58, 0, 0, 0, 0, 0, 0);
    KEYS = [[0, A], [.06, A], [1.15, B], [1.95, B], [2.6, C], [3.5, C], [4.2, D], [5.1, D], [5.8, C], [6.7, C], [7.4, O], [END, O]];
    sec.style.height = `${(END + 1) * vh}px`;
    target = cur = uNow(); render(cur);
  }
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const win = (u, a, b, f = .3) => ss(a - f, a, u) * (1 - ss(b, b + f, u));
  const lerp = (a, b, t) => a + (b - a) * t;
  function at(u) {
    let i = 0; while (i < KEYS.length - 2 && u > KEYS[i + 1][0]) i++;
    const [u0, p0] = KEYS[i], [u1, p1] = KEYS[i + 1], t = ease(clamp((u - u0) / (u1 - u0))), o = {};
    for (const k in p0) o[k] = lerp(p0[k], p1[k], t);
    return o;
  }
  const show = (el, v, dy = 16) => {
    if (!el) return;
    el.style.opacity = v.toFixed(3);
    el.style.transform = `translateY(${((1 - v) * dy).toFixed(1)}px)`;
    el.style.filter = v > .98 ? "none" : `blur(${((1 - v) * 6).toFixed(2)}px)`;
    el.style.visibility = v < .01 ? "hidden" : "visible";
  };
  const place = (el, x, z, op, draw, lit = 0) => {
    el.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px)`;
    el.style.opacity = op.toFixed(3);
    el.style.setProperty("--draw", draw.toFixed(3));
    el.style.setProperty("--lit", lit.toFixed(3));
    el.style.visibility = op < .005 ? "hidden" : "visible";
  };

  function render(u) {
    const p = at(u), s = (p.w * vw) / W0;
    const tx = p.cx * vw - vw / 2, ty = p.cy * vh - H0 / 2 - stack.offsetTop;
    stack.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${s.toFixed(4)}) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) rotateZ(${p.rz.toFixed(2)}deg)`;

    const dark = ss(.1, .42, u);
    sec.style.setProperty("--dark", dark.toFixed(3));
    const fold = 1 - ss(6.85, 7.35, u);                    // everything folds back onto the footage
    const lit = [win(u, 2.5, 3.6), win(u, 4.1, 5.2), win(u, 5.7, 6.8)], any = Math.max(...lit);
    const dim = (i) => 1 - any * .75 + lit[i] * .75;
    const g = p.gap * W0;
    place(L.leads, p.fx * W0, 3 * g + lit[0] * .04 * W0, ss(.6, 1.15, u) * fold * dim(0), ss(.65, 1.6, u), lit[0]);
    place(L.book, p.fx * W0 * .5, 2 * g + lit[1] * .04 * W0, ss(3.75, 4.25, u) * fold * dim(1), ss(3.8, 4.6, u), lit[1]);
    place(L.grow, p.fx * W0 * .2, 1 * g + lit[2] * .04 * W0, ss(5.35, 5.85, u) * fold * dim(2), ss(5.4, 6.2, u), lit[2]);
    place(L.back, p.bx * W0, -1.5 * g, ss(.5, 1.1, u) * fold * (1 - any * .85), ss(.55, 1.7, u));

    const mix = ss(.7, 1.2, u) * fold;                       // video → ledger → video
    core.style.setProperty("--mix", mix.toFixed(3));
    core.style.setProperty("--edge", (dark * fold).toFixed(3));
    core.style.setProperty("--ghost", any.toFixed(3));        // ledger steps back so the lit layer reads
    uiOn = mix > .5;

    show(T.hero, 1 - ss(0, .2, u), -12);
    show(T.intro, win(u, 1.2, 1.95));
    show(T.c0, lit[0]); show(T.c1, lit[1]); show(T.c2, lit[2]);
    show(T.out, ss(7.15, 7.55, u));
    show(T.rail, win(u, 2.4, 6.85, .25), 8);
    railBars.forEach((b, i) => b.style.transform = `scaleX(${ss([2.4, 4.0, 5.6][i], [3.7, 5.3, 6.9][i], u).toFixed(3)})`);
  }

  /* inertial follow: the picture eases toward the scroll position instead of snapping to it */
  const uNow = () => clamp(-sec.getBoundingClientRect().top / vh, 0, END);
  let target = 0, cur = 0, raf = 0, last = 0;
  function tick(t) {
    const dt = Math.min(64, t - (last || t)); last = t;
    cur += (target - cur) * (reduce ? 1 : 1 - Math.exp(-dt / 110));
    if (Math.abs(target - cur) < .0004) cur = target;
    render(cur);
    raf = cur === target ? 0 : requestAnimationFrame(tick);
    if (!raf) last = 0;
  }
  addEventListener("scroll", () => { target = uNow(); if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  addEventListener("resize", measure);
  measure();
  document.fonts?.ready.then(measure);
})();
