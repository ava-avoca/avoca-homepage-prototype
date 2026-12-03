/* 404: a leaky pipe drips into a catch bucket, the wrench on the pipe works loose, falls and knocks the bucket over.
   The bucket lands mouth-first and becomes the 0. Every frame is a pure function of time t (seconds):
   ?t=3.9 freezes a frame for review, a click on the scene replays it, reduced motion shows the last frame. */
(() => {
  const svg = document.querySelector(".nf-scene");
  if (!svg) return;
  const page = svg.closest(".nf");
  const $ = id => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const FREEZE = q.has("t") ? parseFloat(q.get("t")) : null;
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FONT = '"Special Gothic Expanded One", "Instrument Sans", sans-serif';

  // ---------- world: px units, y down on screen; the bucket is modeled in 3D and drawn with an orthographic camera tilted down 22deg
  const FLOOR = 760, CX = 800, R1 = 190, R2 = 148, H = 250, RIM = 12;
  const AL = 22 * Math.PI / 180, SA = Math.sin(AL), CA = Math.cos(AL), D2R = Math.PI / 180;
  const G = 2600, COUP = 860, TH_END = 99.5, PS_END = -42, PH_END = -39; // lands on its rim, mouth square to the camera
  const T = { d1: .75, bk: .9, d2: 1.05, pipe: [1, 1.6], drips: [2.2, 2.6, 2.9, 3.15], hit: 3.6, land: 4.17, done: 5.1, every: 1.9 };

  // ---------- helpers
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const eIn = t => t * t, eOut = t => 1 - (1 - t) * (1 - t), eOut3 = t => 1 - Math.pow(1 - t, 3);
  const eInOut = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const eBack = t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const damp = (s, f, k) => (s < 0 ? 0 : Math.exp(-k * s) * Math.sin(2 * Math.PI * f * s));
  const bump = (s, d) => (s < 0 || s > d ? 0 : Math.sin(Math.PI * s / d));
  const f1 = n => Math.round(n * 10) / 10;
  const pt = p => f1(p[0]) + "," + f1(p[1]);
  const line = pts => "M" + pts.map(pt).join("L");
  const poly = pts => line(pts) + "Z";
  const circ = (x, y, r) => `M${f1(x - r)},${f1(y)}a${f1(r)},${f1(r)} 0 1,0 ${f1(2 * r)},0a${f1(r)},${f1(r)} 0 1,0 ${f1(-2 * r)},0Z`;
  const set = (id, d) => { const e = $(id); if (e.__d !== d) { e.setAttribute("d", d); e.__d = d; } };
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // gravity drop from h above the floor, landing at `land`, then one small hop
  function fallH(t, land, h) {
    const s = land - t;
    if (s > 0) return Math.min(h, .5 * G * s * s);
    const b = -s; return b < .14 ? .5 * G * b * (.14 - b) : 0;
  }
  // squash on landing: scaleY dips, then springs back
  const squash = (t, land) => (t < land ? 1.04 : 1 - .17 * Math.exp(-8 * (t - land)) * Math.cos(2 * Math.PI * 3.2 * (t - land)));

  // smooth closed curve through points (Catmull-Rom as cubic Beziers)
  function smooth(p) {
    const n = p.length; let d = "M" + pt(p[0]);
    for (let i = 0; i < n; i++) {
      const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n];
      d += `C${pt([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${pt([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${pt(c)}`;
    }
    return d + "Z";
  }
  function hull(pts) {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const v of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], v) <= 0) lo.pop(); lo.push(v); }
    for (let i = p.length - 1; i >= 0; i--) { const v = p[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], v) <= 0) up.pop(); up.push(v); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  // polyline through the points flagged visible (handles wrap-around)
  function arcs(pts, vis) {
    const n = pts.length, start = vis.indexOf(false);
    if (start < 0) return poly(pts);
    let d = "", on = false;
    for (let j = 1; j <= n; j++) { const i = (start + j) % n; if (vis[i]) { d += (on ? "L" : "M") + pt(pts[i]); on = true; } else on = false; }
    return d;
  }

  // ---------- bucket in 3D
  const NU = 96, U = Array.from({ length: NU }, (_, i) => i / NU * 2 * Math.PI);
  const rAt = h => R2 + (R1 - R2) * h / H;
  function rot(st) { // local (bucket axis = +y) -> world: squash, pitch toward camera, yaw, roll
    const ct = Math.cos(st.th * D2R), s1 = Math.sin(st.th * D2R), cp = Math.cos(st.ps * D2R), sp = Math.sin(st.ps * D2R);
    const cr = Math.cos(st.ph * D2R), sr = Math.sin(st.ph * D2R), sq = st.sq || 1, qi = 1 / Math.sqrt(sq);
    return (x, y, z) => {
      x *= qi; y *= sq; z *= qi;
      const y1 = y * ct - z * s1, z1 = y * s1 + z * ct;
      const x2 = x * cp + z1 * sp, z2 = -x * sp + z1 * cp;
      return [x2 * cr - y1 * sr, x2 * sr + y1 * cr, z2];
    };
  }
  const proj = (p, P) => [P.x + p[0], FLOOR - ((p[1] + P.y) * CA - (p[2] + P.z) * SA)];
  const depth = p => p[1] * SA + p[2] * CA;
  const FIN = rot({ th: TH_END, ps: PS_END, ph: PH_END })(0, H, 0); // where the mouth ends up, relative to the base

  // ---------- layout (depends on the font and the viewport)
  let L = null;
  function layout() {
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.font = `100px ${FONT}`;
    L = { dropH: 0 };
    const fm = place(bstate(99)).mouth, xs = fm.map(p => p[0]), ys = fm.map(p => p[1]);
    const mx0 = Math.min(...xs), mx1 = Math.max(...xs), my0 = Math.min(...ys), my1 = Math.max(...ys), mw = mx1 - mx0;
    const m = ctx.measureText("4"), k = (my1 - my0) * .97 / m.actualBoundingBoxAscent;
    const bl = m.actualBoundingBoxLeft * k, br = m.actualBoundingBoxRight * k;
    const d1 = $("nfD1"), d2 = $("nfD2");
    const x1 = mx0 + .1 * mw - br, x2 = mx1 - .08 * mw + bl;
    for (const [d, x] of [[d1, x1], [d2, x2]]) { d.setAttribute("x", f1(x)); d.setAttribute("y", FLOOR); d.setAttribute("font-size", f1(100 * k)); }
    const ink1 = [x1 - bl, x1 + br], ink2 = [x2 - bl, x2 + br];

    // frame the scene to the viewport: digits and bucket always fit, extra room goes to the sides or above
    const A = innerWidth / Math.max(1, innerHeight), mg = A < 1 ? 20 : 90; // portrait: let the 4s run nearly edge to edge
    const x0 = ink1[0] - mg, xe = ink2[1] + mg, y0 = 70, ye = FLOOR + 250;
    let w = xe - x0, h = ye - y0, vx = x0, vy = y0;
    if (w / h < A) { const nw = h * A; vx -= (nw - w) / 2; w = nw; } else { const nh = w / A; vy -= (nh - h) * .62; h = nh; }
    svg.setAttribute("viewBox", `${f1(vx)} ${f1(vy)} ${f1(w)} ${f1(h)}`);
    const pipeY = clamp(vy + h * .1 + 50, FLOOR - 950, 230);

    // drips: each one lands on the water at its arrival time
    const y0d = pipeY + 26;
    const drips = T.drips.map((A, i) => {
      const yT = FLOOR - (.5 + .08 * i) * H * CA;
      const tf = Math.sqrt(2 * Math.max(10, yT - y0d) / G);
      return { A, yT, rel: A - tf, form: A - tf - .5 };
    });
    // the wrench lets go so that it reaches the back rim at T.hit
    const Iy = FLOOR - (H * CA + R1 * SA) - 28, Ix = COUP + 30;
    const tfall = Math.sqrt(2 * (Iy - pipeY) / G);
    const VX = 330, VY = -760, landY = FLOOR + 48;
    const tfly = (-VY + Math.sqrt(VY * VY + 2 * G * (landY - Iy))) / G;
    L = { ink1, ink2, vx, vy, w, h, pipeY, y0d, drips, slip: T.hit - tfall, tfall, Ix, Iy, VX, VY, landY, tfly, wLand: T.hit + tfly,
          dropH: FLOOR - vy + 120, frontY: FLOOR - H * CA + (R1 - RIM) * SA * Math.sqrt(1 - ((COUP - CX) / (R1 - RIM)) ** 2) };
    L.marks = [{ t: T.d1, xs: [ink1[0] - 8, ink1[1] + 8] }, { t: T.bk, xs: [CX - R1 + 2, CX + R1 - 2] }, { t: T.d2, xs: [ink2[0] - 8, ink2[1] + 8] },
               { t: T.land, xs: [CX - 175, CX + 190] }, { t: L.wLand, xs: [L.Ix + L.VX * tfly - 270, L.Ix + L.VX * tfly + 34] }];
    L.idleTop = null;
  }

  // ---------- the bucket
  function bstate(t) {
    const p = seg(t, T.hit + .03, T.land), k = eIn(p);
    let th = TH_END * k;
    if (t > T.land) th -= 7 * bump(t - T.land, .2) + 2.5 * bump(t - T.land - .2, .13);
    const ps = PS_END * eInOut(seg(t, T.hit + .08, T.land + .06)) + 4 * damp(t - T.land - .06, 1.3, 3.5);
    const ph = PH_END * eInOut(seg(t, T.hit + .03, T.land)) - 3 * damp(t - T.hit, 3.2, 8) + 3.5 * damp(t - T.land, 1.1, 2.6);
    const sq = squash(t, T.bk) * (1 - .05 * damp(t - T.hit, 5, 10));
    return { th, ps, ph, sq, drop: fallH(t, T.bk, L.dropH), x: CX - FIN[0] * k, z: -FIN[2] * k };
  }
  const level = t => { let h = .5; for (const a of T.drips) h += .08 * eOut(seg(t, a, a + .3)); return h; };

  function place(st) { // rotation, then rest the lowest point on the floor
    const R = rot(st), ringW = (h, r, ox = 0) => U.map(u => R(ox + r * Math.cos(u), h, r * Math.sin(u)));
    const mouthW = ringW(H, R1), botW = ringW(0, R2);
    let minY = Infinity;
    for (const p of mouthW) minY = Math.min(minY, p[1]);
    for (const p of botW) minY = Math.min(minY, p[1]);
    const P = { x: st.x, y: -minY + st.drop, z: st.z }, S = w => w.map(p => proj(p, P));
    return { R, ringW, P, S, mouth: S(mouthW), bot: S(botW) };
  }
  function drawBucket(t) {
    const st = bstate(t), { R, ringW, P, S, mouth, bot } = place(st);
    const inner = S(ringW(H, R1 - RIM)), body = hull(mouth.concat(bot));
    set("bBody", poly(body)); set("bRimO", poly(mouth)); set("bMouth", poly(inner)); set("nfMouthClip", poly(inner)); set("bRimI", poly(inner));
    const vis = U.map(u => depth(R(Math.cos(u), 0, Math.sin(u))) > 0);
    set("bRib", [H - 38, 34].map(h => arcs(S(ringW(h, rAt(h) + 2.5)), vis)).join(""));
    set("bFloor", poly(S(ringW(8, R2 - 10))));

    // water inside while upright; it drains as the bucket tips
    const hw = level(t) * H * (1 - seg(st.th, 18, 70));
    set("bWater", hw > 4 ? poly(S(ringW(hw, rAt(hw) - 3))) : "");
    let ring = "", ringA = 0;
    for (const a of T.drips) {
      const s = (t - a) / .7;
      if (s >= 0 && s < 1 && hw > 4) {
        const r = 6 + 64 * eOut(s), lx = COUP - P.x, w = U.filter((_, i) => i % 3 === 0).map(u => R(lx + r * Math.cos(u), hw + 1, r * Math.sin(u)));
        ring = poly(S(w)); ringA = 1 - s;
      }
    }
    set("bRings", ring); $("bRings").style.strokeOpacity = f1(ringA * 10) / 10;

    // what is left inside after the fall, sloshing
    const pool = seg(st.th, 72, 97);
    if (pool > 0) {
      const c = inner.reduce((a, p) => [a[0] + p[0] / NU, a[1] + p[1] / NU], [0, 0]), ry = (R1 - RIM) * CA;
      const base = c[1] + ry * (1 - .6 * pool), tilt = .3 * damp(t - T.land, .8, 1.8);
      const wl = []; for (let x = -260; x <= 260; x += 13) wl.push([c[0] + x, base + tilt * x + 4 * Math.sin(x / 46 + t * 2.4) * pool]);
      set("bPool", line(wl) + `L${pt([c[0] + 260, c[1] + 400])}L${pt([c[0] - 260, c[1] + 400])}Z`);
    } else set("bPool", "");

    // wire handle on two ears, resting back over the rim
    const hE = H - 30, rE = rAt(hE) + 6, be = 70 * D2R, hp = [];
    for (let i = 0; i <= 28; i++) { const s = i / 28 * Math.PI; hp.push(R(rE * Math.cos(s), hE + rE * Math.sin(s) * Math.cos(be), -rE * Math.sin(s) * Math.sin(be))); }
    const ears = [R(rE, hE, 0), R(-rE, hE, 0)];
    const hd = line(S(hp)) + ears.map(e => { const s = proj(e, P); return circ(s[0], s[1], 7); }).join("");
    set("bHandleB", hd); // always behind the body: in front, a fallen handle reads as a crack across the 0
    return { st, mouth, body };
  }

  // ---------- water outside: the pour and the puddle
  function drawStream(t, b) {
    const f = seg(t, T.hit + .2, T.hit + .36) * (1 - .75 * seg(t, T.land + .05, T.land + .6));
    const yb = FLOOR + 40;
    if (f <= 0 || b.st.th < 25) return set("nfStream", "");
    const m = b.mouth; let lo = 0;
    for (let i = 1; i < NU; i++) if (m[i][1] > m[lo][1]) lo = i;
    if (m[lo][1] > yb - 6) return set("nfStream", "");
    const k = Math.round(NU * .1 * (.45 + .55 * f)), arc = [];
    for (let j = -k; j <= k; j++) arc.push(m[(lo + j + NU) % NU]);
    const a = arc[0], e = arc[arc.length - 1], sg = Math.sign(e[0] - a[0]) || 1, sp = 12 + 56 * f;
    const ec = [e[0] + sg * sp, yb], ac = [a[0] - sg * sp, yb];
    set("nfStream", line(arc) + `C${pt([e[0], lerp(e[1], yb, .62)])} ${pt([ec[0] - sg * sp * .5, yb])} ${pt(ec)}L${pt(ac)}C${pt([ac[0] + sg * sp * .5, yb])} ${pt([a[0], lerp(a[1], yb, .62)])} ${pt(a)}Z`);
  }
  const rp = rng(404);
  const LOBES = Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 2 * Math.PI + (rp() - .5) * .18; return { a, m: .8 + rp() * .36, d: .16 * (1 - Math.sin(a)) / 2 + rp() * .07 }; });
  function drawPuddle(t) {
    const t0 = T.hit + .34;
    if (t < t0) return set("nfPuddle", "");
    const C = [CX - 55, FLOOR + 34];
    set("nfPuddle", smooth(LOBES.map(l => {
      const g = eOut3(seg(t, t0 + l.d, t0 + l.d + 1.35)), w = 1 + .035 * damp(t - t0 - l.d - .9, 1.2, 3);
      const rx = (Math.cos(l.a) < 0 ? 440 : 330) * l.m * (.06 + .94 * g) * w;
      return [C[0] + rx * Math.cos(l.a), C[1] + rx * .26 * Math.sin(l.a)];
    })));
  }

  // ---------- the wrench: hangs on the coupling, works loose with each drip, slips, whacks the rim, flips and lands by the right 4
  function attached(t) {
    let a = 128;
    for (const d of L.drips) a += -6 * eOut(seg(t, d.rel, d.rel + .25)) + 7 * damp(t - d.rel, 2.2, 3.2);
    return a - 12 * eIn(seg(t, L.slip - .28, L.slip));
  }
  function drawWrench(t, pipeOff) {
    let x, y, a, sy = 1;
    if (t < L.slip) { x = COUP; y = L.pipeY + pipeOff; a = attached(t); }
    else if (t < T.hit) {
      const s = t - L.slip, u = s / L.tfall;
      x = lerp(COUP, L.Ix, u); y = L.pipeY + .5 * G * s * s; a = lerp(attached(L.slip), 178, eIn(u));
    } else if (t < L.wLand) {
      const s = t - T.hit, u = s / L.tfly;
      x = L.Ix + L.VX * s; y = L.Iy + L.VY * s + .5 * G * s * s; a = lerp(178, 548, eOut(u)); sy = lerp(1, .5, eIn(u));
    } else {
      const s = t - L.wLand;
      x = L.Ix + L.VX * L.tfly; y = L.landY - .5 * G * clamp(s, 0, .16) * (.16 - clamp(s, 0, .16)); a = 548 + 5 * damp(s, 3, 6); sy = .5;
    }
    $("nfWrench").setAttribute("transform", `translate(${f1(x)} ${f1(y)}) scale(1 ${f1(sy * 100) / 100}) rotate(${f1(a)})`);
  }

  // ---------- drops, splashes and impact marks
  const tear = (x, y, s, sy) => {
    const r = 9 * s, ry = r * sy, top = y - 2.3 * ry;
    return `M${pt([x, top])}C${pt([x + .45 * r, y - 1.3 * ry])} ${pt([x + r, y - .75 * ry])} ${pt([x + r, y])}A${f1(r)},${f1(ry)} 0 0 1 ${pt([x - r, y])}C${pt([x - r, y - .75 * ry])} ${pt([x - .45 * r, y - 1.3 * ry])} ${pt([x, top])}Z`;
  };
  const rs = rng(17);
  const SPLASH = Array.from({ length: 18 }, () => {
    const x = CX + (rs() - .5) * 300, y = FLOOR + 14 - rs() * 26;
    return { x, y, vx: (x - CX) * 1.7 + (rs() - .5) * 220, vy: -(380 + rs() * 560), r: 5 + rs() * 6, d: rs() * .08, end: 12 + rs() * 50 };
  });
  const ri = rng(9);
  const PLINK = Array.from({ length: 6 }, (_, i) => ({ vx: (i % 2 ? 1 : -1) * (70 + ri() * 170), vy: -(220 + ri() * 220), r: 3.5 + ri() * 2.5 }));
  function drawDrops(t, b, pipeOff) {
    let d = "";
    const y0 = L.y0d + pipeOff;
    for (const dr of L.drips) { // drips into the bucket
      if (t < dr.form || t >= dr.A) continue;
      if (t < dr.rel) { const g = eOut(seg(t, dr.form, dr.rel - .05)), sy = 1 + .4 * seg(t, dr.rel - .16, dr.rel); d += tear(COUP, y0 + 1.3 * 9 * g * sy, g, sy); }
      else { const y = y0 + 12 + .5 * G * (t - dr.rel) ** 2; if (y < L.frontY - 4) d += tear(COUP, y, 1, 1.25); }
    }
    for (const s of SPLASH) { // the big splash when the bucket lands
      const u = t - T.land - s.d;
      if (u < 0) continue;
      const y = s.y + s.vy * u + .5 * G * u * u;
      if (u > .1 && y > s.y + s.end) continue;
      d += circ(s.x + s.vx * u, y, s.r * (1 - .35 * clamp(u / .6)));
    }
    if (t > T.done) { // the leak keeps going, plinking on the bucket
      if (L.idleTop == null) {
        const bb = b.body; let top = Infinity;
        for (let i = 0; i < bb.length; i++) {
          const p = bb[i], n = bb[(i + 1) % bb.length];
          if ((p[0] - COUP) * (n[0] - COUP) <= 0 && p[0] !== n[0]) top = Math.min(top, lerp(p[1], n[1], (COUP - p[0]) / (n[0] - p[0])));
        }
        L.idleTop = isFinite(top) ? top : FLOOR - 380;
      }
      const s = (t - T.done) % T.every, tf = Math.sqrt(2 * Math.max(10, L.idleTop - y0 - 12) / G);
      if (s < .5) { const g = eOut(seg(s, 0, .45)), sy = 1 + .4 * seg(s, .34, .5); d += tear(COUP, y0 + 1.3 * 9 * g * sy, g, sy); }
      else if (s < .5 + tf) d += tear(COUP, y0 + 12 + .5 * G * (s - .5) ** 2, 1, 1.25);
      else { const u = s - .5 - tf; if (u < .42) for (const p of PLINK) d += circ(COUP + p.vx * u, L.idleTop + p.vy * u + .5 * G * u * u, p.r * (1 - u)); }
    }
    set("nfDrops", d);
  }
  function drawMarks(t) {
    let d = "";
    for (const m of L.marks) {
      const s = t - m.t;
      if (s < 0 || s > .36) continue;
      const p = eOut(s / .36);
      m.xs.forEach((x, i) => {
        const side = i ? 1 : -1;
        for (const a of [12, 38, 64]) {
          const dx = side * Math.cos(a * D2R), dy = -Math.sin(a * D2R), r0 = 16 + 44 * p, r1 = r0 + 28 * (1 - p);
          d += `M${pt([x + dx * r0, FLOOR - 6 + dy * r0])}L${pt([x + dx * r1, FLOOR - 6 + dy * r1])}`;
        }
      });
    }
    set("nfMarks", d);
  }

  // ---------- frame
  function render(t) {
    const sh = 5 * damp(t - T.d1, 9, 11) + 4 * damp(t - T.d2, 9, 11) + 9 * damp(t - T.land, 8, 9) + 3 * damp(t - L.wLand, 10, 12);
    $("nfWorld").setAttribute("transform", `translate(0 ${f1(sh)})`);
    [["nfD1", T.d1, L.ink1, 0], ["nfD2", T.d2, L.ink2, 2.4 * damp(t - L.wLand, 2.4, 5)]].forEach(([id, land, ink, tilt]) => {
      const off = fallH(t, land, L.dropH), sq = squash(t, land), c = (ink[0] + ink[1]) / 2;
      $(id).setAttribute("transform", `translate(0 ${f1(-off)}) translate(${f1(c)} ${FLOOR}) rotate(${f1(tilt * 10) / 10}) scale(${f1(100 / Math.sqrt(sq)) / 100} ${f1(sq * 100) / 100}) translate(${f1(-c)} ${-FLOOR})`);
    });
    const pipeOff = -(L.pipeY - L.vy + 360) * (1 - eBack(seg(t, T.pipe[0], T.pipe[1])));
    $("nfPipe").setAttribute("transform", `translate(0 ${f1(L.pipeY + pipeOff)})`);
    const b = drawBucket(t);
    drawStream(t, b); drawPuddle(t); drawWrench(t, pipeOff); drawDrops(t, b, pipeOff); drawMarks(t);
    page.classList.toggle("is-done", t > T.done - .2);
  }

  let t0 = null;
  function frame(now) {
    if (t0 == null) t0 = now;
    render((now - t0) / 1000);
    requestAnimationFrame(frame);
  }
  function start() {
    layout();
    svg.classList.add("is-ready");
    if (FREEZE != null) return render(FREEZE);
    if (REDUCE) return render(T.done + .45);
    requestAnimationFrame(frame);
  }
  addEventListener("resize", () => { if (!L) return; layout(); if (FREEZE != null) render(FREEZE); else if (REDUCE) render(T.done + .45); });
  svg.addEventListener("click", () => { if (!REDUCE && FREEZE == null) { t0 = null; L.idleTop = null; } });
  const go = () => { if (!L) start(); };
  (document.fonts ? document.fonts.load(`100px ${FONT}`).then(go, go) : Promise.resolve().then(go));
  setTimeout(go, 1500);
})();
