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

  /* ---------- particle layers (canvas). Each plane is a field of dots, not line work ---------- */
  const VW = 1600, VH = 900;
  let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); // deterministic
  const G = () => (R() + R() + R() - 1.5) / 1.5;                                       // ~gaussian, -1..1
  const label = (el, txt, x, y, cls = "") => el.insertAdjacentHTML("beforeend", `<span class="lx-lbl ${cls}" style="left:${(x / 16).toFixed(2)}%;top:${(y / 9).toFixed(2)}%">${txt}</span>`);
  const tag = (el, n, t) => el.insertAdjacentHTML("beforeend", `<span class="lx-tag"><b>${n}</b>${t}</span>`);
  const CREAM = [245, 242, 237], SKY = [127, 188, 240], BLUE = [0, 114, 206];
  const mixc = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
  const PL = {};   // particle layers by key: { c, ctx, lit, op, draw, paint(ctx, t, s) }
  function field(key, el, paint) {
    const c = document.createElement("canvas"); c.setAttribute("aria-hidden", "true"); el.prepend(c);
    PL[key] = { c, ctx: c.getContext("2d"), lit: 0, op: 0, draw: 0, light: 0, paint };
  }
  const dot = (ctx, x, y, a, s = 2.4) => { if (a <= .01) return; ctx.globalAlpha = a > 1 ? 1 : a; ctx.fillRect(x - s / 2, y - s / 2, s, s); };
  const border = (ctx, a) => { for (let x = 0; x <= VW; x += 9) { dot(ctx, x, 1.5, a, 2); dot(ctx, x, VH - 1.5, a, 2); } for (let y = 0; y <= VH; y += 9) { dot(ctx, 1.5, y, a, 2); dot(ctx, VW - 1.5, y, a, 2); } };

  // 01 Drive leads: six particle streams pour into one glowing hub (every lead, answered)
  (() => {
    const el = L.leads, hub = [1180, 450], src = ["Google LSA", "Missed call", "Web form", "Angi", "Nextdoor", "Web chat"];
    const ys = [190, 290, 390, 490, 590, 690];
    const paths = ys.map((y, i) => {                       // lane, then a bezier into the hub, sampled
      const mx = 470 + i * 14, pts = [];
      for (let k = 0; k <= 60; k++) pts.push([110 + (mx - 110) * k / 60, y]);
      const c1 = [mx + 280, y], c2 = [hub[0] - 340, hub[1] + (y - 450) * .45];
      for (let k = 1; k <= 140; k++) { const t = k / 140, u = 1 - t; pts.push([u*u*u*mx + 3*u*u*t*c1[0] + 3*u*t*t*c2[0] + t*t*t*hub[0], u*u*u*y + 3*u*u*t*c1[1] + 3*u*t*t*c2[1] + t*t*t*hub[1]]); }
      return pts;
    });
    const flow = []; paths.forEach((_, p) => { for (let k = 0; k < 230; k++) flow.push([p, R(), .045 + R() * .07, G(), R() * 6.28]); });
    const sphere = []; for (let k = 0; k < 900; k++) { const z = R() * 2 - 1, th = R() * 6.28, r = 62 * Math.pow(R(), .35); sphere.push([Math.sqrt(1 - z * z), z, th, r]); }
    const halo = []; for (let k = 0; k < 420; k++) { const a = R() * 6.28, r = 70 + Math.abs(G()) * 190; halo.push([a, r, R()]); }
    const rays = [-.55, .35, 1.9, 3.5].map((a) => a);
    field("leads", el, (ctx, t, s) => {
      border(ctx, .32);
      ys.forEach((y) => { for (let x = 60; x <= 96; x += 6) { dot(ctx, x, y - 18, .55, 2); dot(ctx, x, y + 18, .55, 2); } for (let yy = y - 18; yy <= y + 18; yy += 6) { dot(ctx, 60, yy, .55, 2); dot(ctx, 96, yy, .55, 2); } });
      for (const [p, t0, sp, off, ph] of flow) {
        const f = (t0 + t * sp) % 1, P = paths[p], fi = f * (P.length - 1), i = fi | 0, q = P[i], n = P[Math.min(P.length - 1, i + 1)];
        const dx = n[0] - q[0], dy = n[1] - q[1], len = Math.hypot(dx, dy) || 1;
        const spread = (3 + 22 * Math.sin(Math.PI * Math.min(1, f * 1.15))) * (1 - f * .8);
        const w = off * spread + Math.sin(t * 1.3 + ph) * 1.5;
        dot(ctx, q[0] + (n[0] - q[0]) * (fi - i) - dy / len * w, q[1] + (n[1] - q[1]) * (fi - i) + dx / len * w, .2 + .7 * f * f, 2.3);
      }
      for (const [a, r, k] of halo) { const rr = r + Math.sin(t * .8 + k * 9) * 6; dot(ctx, hub[0] + Math.cos(a + t * .05) * rr, hub[1] + Math.sin(a + t * .05) * rr * .92, .45 * (1 - (r - 70) / 260) * (.6 + .4 * Math.sin(t * 2 + k * 20)), 2); }
      ctx.globalCompositeOperation = "lighter";
      for (const a of rays) for (let k = 0; k < 70; k++) { const r = 70 + k * 6.5; dot(ctx, hub[0] + Math.cos(a) * r, hub[1] + Math.sin(a) * r, .7 * (1 - k / 70) ** 1.6, 2); }
      for (const [sx, sz, th, r] of sphere) { const a = th + t * .35, x = Math.cos(a) * sx * r, z = Math.sin(a) * sx; dot(ctx, hub[0] + x, hub[1] + sz * r, .35 + .6 * (z + 1) / 2, 2.6); }
      ctx.globalCompositeOperation = "source-over";
    });
    src.forEach((t, i) => label(el, t, 120, ys[i] - 30, "src"));
    tag(el, "01", "Drive leads");
  })();

  // 02 Book jobs: a dot-matrix board; booked slots fill with particles that settle into place
  (() => {
    const el = L.book, x0 = 200, y0 = 150, cw = 170, rh = 111.7;
    const grid = []; for (let c = 0; c <= 7; c++) for (let y = y0; y <= y0 + rh * 6; y += 12) grid.push([x0 + c * cw, y]);
    for (let r = 0; r <= 6; r++) for (let x = x0; x <= x0 + cw * 7; x += 12) grid.push([x, y0 + r * rh]);
    const J = [[0,1,2,0],[0,4,1,1],[1,0,1,0],[1,2,2,0],[2,3,2,1],[3,1,1,0],[3,4,2,0],[4,0,2,0],[4,3,1,1],[5,2,2,0],[6,1,3,0]];
    const jobs = J.map(([c, r, h, on], j) => { const x = x0 + c * cw + 12, y = y0 + r * rh + 12, w = cw - 24, hh = h * rh - 24, n = Math.round(w * hh / (on ? 70 : 150)), p = [];
      for (let k = 0; k < n; k++) p.push([x + R() * w, y + R() * hh, R() * 6.28]); return { p, on, j }; });
    field("book", el, (ctx, t, s) => {
      border(ctx, .32);
      for (const [x, y] of grid) dot(ctx, x, y, .16 + .06 * Math.sin(t * 1.4 + x * .05 + y * .03), 1.8);
      for (const { p, on, j } of jobs) {
        const k = Math.min(1, Math.max(0, s.draw * 1.6 - j * .055)), drop = (1 - (1 - (1 - k) ** 3)) * -70;
        ctx.fillStyle = on ? mixc(CREAM, SKY, Math.max(s.lit, .35)) : s.color; ctx.globalCompositeOperation = on ? "lighter" : "source-over";
        for (const [x, y, ph] of p) dot(ctx, x + Math.sin(t * 1.1 + ph) * .8, y + drop * (.6 + .4 * Math.sin(ph)), (on ? .85 : .32) * k, on ? 2.4 : 2);
        ctx.fillStyle = s.color; ctx.globalCompositeOperation = "source-over";
      }
    });
    tag(el, "02", "Book jobs");
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach((d, c) => label(el, d, x0 + c * cw + 14, 126, "day"));
  })();

  // 03 Grow: a particle terrain (heightfield of dots) with a bright trail climbing it
  (() => {
    const el = L.grow, NX = 132, NZ = 46;
    const peaks = [[.27, .45, .16, 1], [.66, .3, .2, .85], [.83, .72, .13, .6], [.47, .8, .12, .45]];
    const pts = []; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = i / (NX - 1), z = j / (NZ - 1); let h = 0; for (const [px, pz, r, a] of peaks) h += a * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / (2 * r * r)); pts.push([x, z, h, R() * 6.28]); }
    const trail = [[.06, .95], [.2, .82], [.33, .86], [.47, .62], [.58, .66], [.7, .4], [.9, .14]];
    const proj = (x, z, h) => { const zn = .25 + z * .75; return [800 + (x - .5) * 1500 * (.62 + .38 * zn), 170 + zn * 640 - h * 260 * (.55 + .45 * zn)]; };
    field("grow", el, (ctx, t, s) => {
      border(ctx, .32);
      for (const [x, z, h, ph] of pts) {
        const hh = h + .05 * Math.sin(x * 14 + t * .7 + z * 6);
        const [sx, sy] = proj(x, z, hh);
        dot(ctx, sx, sy, (.1 + .75 * Math.min(1, hh)) * (.45 + .55 * z), 1.4 + 1.6 * z);
      }
      for (let k = 0; k < 160; k++) {
        const f = ((k / 160) + t * .06) % 1, seg = f * (trail.length - 1), i = seg | 0, u = seg - i, a = trail[i], b = trail[Math.min(trail.length - 1, i + 1)];
        const x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u; let h = 0; for (const [px, pz, r, A] of peaks) h += A * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / (2 * r * r));
        const [sx, sy] = proj(x, z, h + .04);
        ctx.fillStyle = mixc(CREAM, SKY, .5 + s.lit * .5); dot(ctx, sx, sy, .25 + .75 * f, 3); ctx.fillStyle = s.color;
      }
    });
    tag(el, "03", "Grow your business");
    [["Repeat jobs", 330, 640], ["Memberships", 980, 330], ["Reviews", 1300, 560]].forEach(([t, x, y]) => label(el, t, x, y, "tok"));
  })();

  // back plane: particle dunes, the call as a moving field
  (() => {
    const el = L.back, lines = [];
    for (let k = 0; k < 13; k++) { const zn = k / 12, pts = []; for (let x = -20; x <= 1620; x += 5 + (1 - zn) * 3) pts.push([x, R() * 6.28, R()]); lines.push({ zn, pts }); }
    field("back", el, (ctx, t, s) => {
      border(ctx, .22);
      for (const { zn, pts } of lines) {
        const base = 330 + zn * zn * 520, amp = 18 + zn * 70;
        for (const [x, ph, r] of pts) {
          const y = base + Math.sin(x * .004 + t * .25 + zn * 3) * amp + Math.sin(x * .011 - t * .4 + zn * 7) * amp * .35 + (r - .5) * (4 + zn * 8);
          dot(ctx, x, y, (.12 + .5 * zn) * (.55 + .45 * Math.sin(x * .02 + t + ph)), 1.6 + zn * 1.4);
        }
      }
    });
    ["00:00", "00:30", "01:00", "01:30", "02:00"].forEach((t, i) => label(el, t, 80 + i * 360, 860, "tok"));
  })();

  // stage dust: sparse particles drifting behind everything once the page goes dark
  const dust = (() => {
    const c = document.createElement("canvas"); c.className = "lx-dust"; c.setAttribute("aria-hidden", "true");
    $(".lx-bg").after(c);
    const p = []; for (let k = 0; k < 340; k++) p.push([R(), R(), .2 + R() * .8, R() * 6.28, .3 + R() * 1.4]);
    return { c, ctx: c.getContext("2d"), p };
  })();

  function sizeFields() {
    const k = Math.min(1.25, Math.max(.75, (devicePixelRatio || 1) * .7));
    for (const key in PL) { const f = PL[key]; f.c.width = Math.round(W0 * k); f.c.height = Math.round(H0 * k); }
    dust.c.width = Math.round(vw * Math.min(2, devicePixelRatio || 1)); dust.c.height = Math.round(vh * Math.min(2, devicePixelRatio || 1));
  }
  let pt0 = performance.now(), plast = 0, prun = 0, active = false;
  function pframe(now) {
    prun = 0;
    if (!active) return;
    if (now - plast >= 22 || reduce) {
      plast = now; const t = reduce ? 4 : (now - pt0) / 1000;
      for (const key in PL) {
        const f = PL[key]; if (f.op < .01) continue;
        const { ctx, c } = f; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height);
        ctx.setTransform(c.width / VW, 0, 0, c.height / VH, 0, 0);
        const base = f.lit ? SKY.map((v, i) => CREAM[i] + (v - CREAM[i]) * f.lit) : CREAM;
        const color = mixc(base, BLUE, f.light); ctx.fillStyle = color;
        f.paint(ctx, t, { lit: f.lit, draw: f.draw, color });
      }
      const d = dust, ctx = d.ctx, W = d.c.width, H = d.c.height, ds = Math.min(2, devicePixelRatio || 1);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.fillStyle = "rgb(245,242,237)";
      for (const [x, y, z, ph, s] of d.p) {
        const px = ((x + t * .004 * z) % 1) * W, py = ((y - scrollU * .05 * z + 10) % 1) * H;
        ctx.globalAlpha = (.12 + .5 * z) * (.5 + .5 * Math.sin(t * s + ph)); ctx.fillRect(px, py, ds * (.8 + z), ds * (.8 + z));
      }
    }
    if (!reduce) prun = requestAnimationFrame(pframe);
  }
  let scrollU = 0;
  const kick = () => { if (!prun && active) prun = requestAnimationFrame(pframe); };
  new IntersectionObserver(([e]) => { active = e.isIntersecting; kick(); }).observe(sec);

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
    sizeFields();
    target = cur = uNow(); render(cur); kick();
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
  const feed = (key, op, draw, lit, light = 0) => { const f = PL[key]; f.op = op; f.draw = draw; f.lit = lit; f.light = light; };

  function render(u) {
    const p = at(u), s = (p.w * vw) / W0;
    const tx = p.cx * vw - vw / 2, ty = p.cy * vh - H0 / 2 - stack.offsetTop;
    stack.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${s.toFixed(4)}) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) rotateZ(${p.rz.toFixed(2)}deg)`;

    const dark = ss(.1, .42, u);
    sec.style.setProperty("--dark", dark.toFixed(3));
    const fold = 1 - ss(6.85, 7.35, u);                    // everything folds back onto the footage
    const lit = [win(u, 2.5, 3.6), win(u, 4.1, 5.2), win(u, 5.7, 6.8)], any = Math.max(...lit);
    const dim = (i) => 1 - any * .88 + lit[i] * .88;
    const g = p.gap * W0;
    place(L.leads, p.fx * W0, 3 * g + lit[0] * .04 * W0, ss(.6, 1.15, u) * fold * dim(0), ss(.65, 1.6, u), lit[0]);
    feed("leads", ss(.6, 1.15, u) * fold, ss(.65, 1.6, u), lit[0], ss(.7, 1.2, u) * fold * (1 - any)); // over the solid ledger the streams turn brand blue
    place(L.book, p.fx * W0 * .5, 2 * g + lit[1] * .04 * W0, ss(3.75, 4.25, u) * fold * dim(1), ss(3.8, 4.6, u), lit[1]);
    feed("book", ss(3.75, 4.25, u) * fold, ss(3.8, 4.6, u), lit[1]);
    place(L.grow, p.fx * W0 * .2, 1 * g + lit[2] * .04 * W0, ss(5.35, 5.85, u) * fold * dim(2), ss(5.4, 6.2, u), lit[2]);
    feed("grow", ss(5.35, 5.85, u) * fold, ss(5.4, 6.2, u), lit[2]);
    place(L.back, p.bx * W0, -1.5 * g, ss(.5, 1.1, u) * fold * (1 - any * .85), ss(.55, 1.7, u));
    feed("back", ss(.5, 1.1, u) * fold, ss(.55, 1.7, u), 0);
    scrollU = u;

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
