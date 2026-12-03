/* 404, the walk-on: a tradesman walks in carrying a bucket, crouches to set it down, and it tips over toward us.
   The spill runs down the yard and the 404 rises out of the puddle. Every frame is a pure function of time t (seconds):
   ?t=4.2 freezes a frame for review, a click on the scene replays it, reduced motion shows the last frame. */
(() => {
  const svg = document.querySelector(".nw-scene");
  if (!svg) return;
  const page = svg.closest(".nf");
  const $ = id => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const FREEZE = q.has("t") ? parseFloat(q.get("t")) : null;
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FONT = '"Special Gothic Expanded One", "Instrument Sans", sans-serif';

  // ---------- helpers
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const eIn = t => t * t, eOut = t => 1 - (1 - t) * (1 - t), eOut3 = t => 1 - Math.pow(1 - t, 3);
  const eInOut = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const eBack = t => { const c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const damp = (s, f, k) => (s < 0 ? 0 : Math.exp(-k * s) * Math.sin(2 * Math.PI * f * s));
  const bump = (s, d) => (s < 0 || s > d ? 0 : Math.sin(Math.PI * s / d));
  const f1 = n => Math.round(n * 10) / 10, f2 = n => Math.round(n * 100) / 100;
  const pt = p => f1(p[0]) + "," + f1(p[1]);
  const line = pts => "M" + pts.map(pt).join("L");
  const poly = pts => line(pts) + "Z";
  const circ = (x, y, r) => `M${f1(x - r)},${f1(y)}a${f1(r)},${f1(r)} 0 1,0 ${f1(2 * r)},0a${f1(r)},${f1(r)} 0 1,0 ${f1(-2 * r)},0Z`;
  const ell = (x, y, rx, ry) => `M${f1(x - rx)},${f1(y)}a${f1(rx)},${f1(ry)} 0 1,0 ${f1(2 * rx)},0a${f1(rx)},${f1(ry)} 0 1,0 ${f1(-2 * rx)},0Z`;
  const set = (id, d) => { const e = $(id); if (e.__d !== d) { e.setAttribute("d", d); e.__d = d; } };
  const attr = (id, k, v) => { const e = $(id); if (e["__" + k] !== v) { e.setAttribute(k, v); e["__" + k] = v; } };
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function smooth(p) { // closed Catmull-Rom curve through the points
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
  function arcs(pts, vis) {
    const n = pts.length, start = vis.indexOf(false);
    if (start < 0) return poly(pts);
    let d = "", on = false;
    for (let j = 1; j <= n; j++) { const i = (start + j) % n; if (vis[i]) { d += (on ? "L" : "M") + pt(pts[i]); on = true; } else on = false; }
    return d;
  }

  // ---------- stage (px, y down). The man and his bucket are modeled in his own units, S of them to a px.
  const CX = 800, GY = 560, HZ = GY - 72, GB = GY + 6, BY = 1000, CAP = 235, S = 1.1;
  const AL = 22 * Math.PI / 180, SA = Math.sin(AL), CA = Math.cos(AL), D2R = Math.PI / 180;

  // ---------- the man: facing right; limb angles are degrees forward of straight down
  const L1 = 72, L2 = 68, TOR = 92, NECK = 100, UA = 58, FA = 52, GRIP = 9, STRIDE = 228;
  const dirv = (a, l) => [l * Math.sin(a * D2R), l * Math.cos(a * D2R)];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  // index 0 = the near side (bucket hand), 1 = the far side
  const STAND = { th: [5, -5], kn: [-3, -5], ft: [0, 0], lean: 0, head: 0, ua: [2, -4], fa: [4, 6], us: [1, 1], fs: [1, 1] };
  const CROUCH = { th: [66, 44], kn: [-112, -104], ft: [0, 18], lean: 45, head: -26, ua: [-4, 30], fa: [-4, 66], us: [1, 1], fs: [1, 1] };
  const STARTLE = { th: [9, -9], kn: [-12, -14], ft: [0, 0], lean: -9, head: 18, ua: [34, 44], fa: [82, 98], us: [1, 1], fs: [1, 1] };
  const AKIMBO = { th: [7, -7], kn: [-4, -6], ft: [0, 0], lean: -3, head: 16, ua: [-34, -28], fa: [52, 58], us: [1, 1], fs: [1, 1] }; // hands on hips
  function walkPose(ph) {
    const leg = p => { const s = Math.sin(p), c = Math.cos(p), sw = Math.max(0, c);
      return { th: 24 * s, kn: -(5 + 54 * sw * sw), ft: 30 * Math.max(0, -s) * sw - 9 * Math.max(0, s) * sw }; };
    const a = leg(ph), b = leg(ph + Math.PI), s = Math.sin(ph), s2 = Math.sin(2 * ph);
    return { th: [a.th, b.th], kn: [a.kn, b.kn], ft: [a.ft, b.ft], lean: 5, head: -3 + 1.5 * s2,
             ua: [3 + 1.5 * s2, 22 * s], fa: [5 + 1.5 * s2, 22 * s + 14 + 10 * Math.max(0, s)], us: [1, 1], fs: [1, 1] };
  }
  function blend(a, b, k) {
    if (k <= 0) return a; if (k >= 1) return b;
    const o = {};
    for (const key in a) o[key] = Array.isArray(a[key]) ? a[key].map((v, i) => lerp(v, b[key][i], k)) : lerp(a[key], b[key], k);
    return o;
  }
  function fk(p, hop) {
    const legs = [0, 1].map(i => {
      const a1 = p.th[i], a2 = p.th[i] + p.kn[i], knee = dirv(a1, L1), ank = add(knee, dirv(a2, L2));
      const r = p.ft[i] * D2R, c = Math.cos(r), s = Math.sin(r), sole = (x, y) => ank[1] + x * s + y * c;
      return { a1, a2, knee, ank, low: Math.max(sole(-12, 10), sole(32, 10)) };
    });
    const hipH = Math.max(legs[0].low, legs[1].low) + hop, ln = p.lean * D2R;
    const sh = [TOR * Math.sin(ln), -TOR * Math.cos(ln)], neck = [NECK * Math.sin(ln), -NECK * Math.cos(ln)];
    const arms = [0, 1].map(i => {
      const el = add(sh, dirv(p.ua[i], UA * p.us[i]));
      return { el, hand: add(el, dirv(p.fa[i], FA * p.fs[i])), grip: add(el, dirv(p.fa[i], (FA + GRIP) * p.fs[i])) };
    });
    return { legs, hipH, sh, neck, arms };
  }

  // walk: constant pace, then a half-second ease into the stop
  function manX(t) {
    const a = L.tw - .5;
    if (t < a) return L.xs0 + L.v * t;
    const s = Math.min(t - a, .5);
    return L.xs0 + L.v * a + L.v * (s - s * s);
  }
  function pose(t) {
    const x = manX(t), ph = 2 * Math.PI * (x - L.xs0) / (S * STRIDE) + .3, w = eInOut(seg(t, L.tw - .42, L.tw + .08));
    let p = blend(walkPose(ph), STAND, w);
    const c = eInOut(seg(t, L.tw + .12, L.tw + .72)) * (1 - eInOut(seg(t, L.tw + 1, L.tw + 1.46)));
    p = blend(p, CROUCH, c);
    p = blend(p, STARTLE, eOut(seg(t, L.tl - .05, L.tl + .1)));
    const k = eInOut(seg(t, L.tl + .42, L.tl + .95));
    p = blend(p, AKIMBO, k);
    if (k > 0) { p = Object.assign({}, p); p.head += 7 * damp(t - L.tl - .8, 1.7, 1.1); p.lean += .8 * k * Math.sin(t * 2.2); } // a slow head shake, then breathing
    const hop = 13 * bump(t - L.tl + .02, .3);
    return { x, ph, w, p, k: fk(p, hop) };
  }

  // ---------- the man's drawing: flat fills, a hard shadow on the side away from the light, navy linework
  const LX = 4.5, LY = -3; let cid = 0;
  const part = (c, d) => { const k = "nwk" + cid++;
    return `<clipPath id="${k}"><path d="${d}"/></clipPath><path class="${c}-s" d="${d}"/><g clip-path="url(#${k})"><path class="${c}" d="${d}" transform="translate(${LX} ${LY})"/></g><path class="m-ink" d="${d}"/>`; };
  const ln = d => `<path class="m-line" d="${d}"/>`;
  const flat = (c, d) => `<path class="${c}" d="${d}"/><path class="m-ink" d="${d}"/>`;
  const D = {
    thigh: "M-15,-8C-15,-18 16,-18 16,-8L13,72C13,81 -12,81 -12,72Z",
    shin: "M-12,-5C-12,-13 12,-13 12,-5L10,62L-10,62Z",
    boot: "M-11,-13L9,-13C11,-5 18,-3 26,0C32,2 33,6 32,10L-12,10C-13,2 -12,-6 -11,-13Z",
    shirt: "M-17,6C-21,-24 -23,-62 -19,-84C-16,-96 -4,-100 6,-99C16,-98 22,-90 22,-78C24,-56 22,-30 19,6Z",
    neck: "M-6,-104L7,-104L7,-90L-6,-90Z",
    belt: "M-18,-2L20,-2L20,8L-18,8Z",
    pouch: "M-5,4L13,4L15,30C10,34 0,34 -3,30Z",
    hamH: "M-3,6L-9,-24L-5,-25L1,5Z", hamS: "M-15,-30L3,-25L1,-19L-15,-23Z",
    head: "M-9,2C-18,-4 -21,-22 -16,-34C-10,-46 8,-48 16,-38C19,-33 19,-28 18,-25L24,-19C25,-17 23,-16 19,-16L19,-12C20,-8 17,-3 12,-1C8,0 5,2 4,6Z",
    ear: "M-4,-27C-10,-28 -11,-17 -4,-16Z",
    hair: "M-18,-28C-21,-16 -15,-6 -9,-8L-9,-25Z",
    cap: "M-19,-28C-21,-46 -4,-54 9,-50C17,-47 20,-38 19,-30Z",
    brim: "M12,-32L34,-29C35,-26 31,-25 27,-25L12,-27Z",
    stache: "M15,-16C16,-12.5 22,-12.5 21.5,-16Z",
    sleeve: "M-11,-6C-11,-15 11,-15 11,-6L10,38C6,41 -6,41 -10,38Z",
    arm: "M-7,32L7,32L6.5,62L-6.5,62Z",
    fore: "M-7,-5C-7,-11 7,-11 7,-5L6,48L-6,48Z",
    fist: "M-7,-3C-10,6 -8,15 0,16C8,15 9,6 7,-3Z",
  };
  const G = {
    th: c => `<g class="${c}">${part("m-pant", D.thigh)}${ln("M3,20L5,58")}</g>`,
    sh: c => `<g class="${c}">${part("m-pant", D.shin)}</g>`,
    ft: c => `<g class="${c}">${part("m-boot", D.boot)}<path class="m-sole" d="M-12,10L32,10"/>${ln("M0,-6L9,-3")}</g>`,
    ua: c => `<g class="${c}">${part("m-skin", D.arm)}${part("m-shirt", D.sleeve)}${ln("M-10,30L10,30")}</g>`,
    fa: c => `<g class="${c}">${part("m-skin", D.fore)}</g>`,
    hd: c => `<g class="${c}">${part("m-skin", D.fist)}${ln("M-4,7L4,7")}</g>`,
  };
  const ID = ["ua1", "fa1", "hd1", "th1", "sh1", "ft1", "th0", "sh0", "ft0", "torso", "head"], IDF = ["ua0", "fa0", "hd0"];
  function buildMan() {
    const seg = id => { const k = id.slice(0, 2), far = id[2] === "1";
      if (id === "torso") return `<g id="nw-torso">${part("m-skin", D.neck)}${part("m-shirt", D.shirt)}${flat("m-shirt", "M-7,-99L4,-88L14,-99")}${ln("M5,-72L17,-72M6,-72L6,-58L17,-58")}${part("m-belt", D.belt)}<path class="m-steel" d="M14,-3L22,-3L22,9L14,9Z"/>${part("m-belt", D.hamH)}${part("m-steel", D.hamS)}${part("m-belt", D.pouch)}${ln("M-4,12L14,12")}</g>`;
      if (id === "head") return `<g id="nw-head">${flat("m-hair", D.hair)}${part("m-skin", D.head)}${part("m-skin", D.ear)}<path class="m-skin-s" d="M12,-27L19,-26L18.4,-22.5L12,-23Z"/>${ln("M10,-25.5L13.4,-25")}${ln("M8.5,-30.5L15,-29.6")}${flat("m-hair", D.stache)}${part("m-cap", D.cap)}${flat("m-cap-s", D.brim)}</g>`;
      return `<g id="nw-${id}">${G[k](far ? "is-far" : "")}</g>`; };
    $("nwManBack").innerHTML = ID.map(seg).join("");
    $("nwManFront").innerHTML = IDF.map(seg).join("");
  }
  const tf = (p, a, sy) => `translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(a)})` + (sy !== 1 ? ` scale(1 ${f2(sy)})` : "");
  function drawMan(m) {
    const { p, k } = m, root = `translate(${f1(m.x)} ${f1(GY - S * k.hipH)}) scale(${S})`;
    attr("nwManBack", "transform", root); attr("nwManFront", "transform", root);
    for (const i of [0, 1]) {
      const g = k.legs[i], a = k.arms[i];
      attr("nw-th" + i, "transform", tf([0, 0], -g.a1, 1));
      attr("nw-sh" + i, "transform", tf(g.knee, -g.a2, 1));
      attr("nw-ft" + i, "transform", tf(g.ank, p.ft[i], 1));
      attr("nw-ua" + i, "transform", tf(k.sh, -p.ua[i], p.us[i]));
      attr("nw-fa" + i, "transform", tf(a.el, -p.fa[i], p.fs[i]));
      attr("nw-hd" + i, "transform", tf(a.hand, -p.fa[i], 1));
    }
    attr("nw-torso", "transform", `rotate(${f1(p.lean)})`);
    attr("nw-head", "transform", tf(k.neck, p.lean + p.head, 1));
    set("nwShadowMan", ell(m.x + S * 10, GY + 3, S * 50, S * 8));
  }
  const gripW = m => [m.x + S * m.k.arms[0].grip[0], GY - S * m.k.hipH + S * m.k.arms[0].grip[1]];

  // ---------- the bucket in 3D, in the man's units
  const R1 = 22, R2 = 17.5, H = 52, RIM = 2.6, HE = H - 5, RE = R2 + (R1 - R2) * HE / H + 2.2, HAP = HE + RE;
  const NU = 72, U = Array.from({ length: NU }, (_, i) => i / NU * 2 * Math.PI);
  const rAt = h => R2 + (R1 - R2) * h / H;
  function rot(st) { // local (bucket axis = +y) -> world: squash, pitch toward the camera, roll in the picture plane
    const ct = Math.cos(st.th * D2R), s1 = Math.sin(st.th * D2R), cr = Math.cos(st.ph * D2R), sr = Math.sin(st.ph * D2R), sq = st.sq || 1, qi = 1 / Math.sqrt(sq);
    return (x, y, z) => { x *= qi; y *= sq; z *= qi; const y1 = y * ct - z * s1, z1 = y * s1 + z * ct; return [x * cr - y1 * sr, x * sr + y1 * cr, z1]; };
  }
  const proj = (p, P) => [P.x + S * p[0], GB - S * ((p[1] + P.y) * CA - (p[2] + P.z) * SA)];
  const depth = p => p[1] * SA + p[2] * CA;
  function lowest(R) { let m = Infinity; for (const u of U) { m = Math.min(m, R(R1 * Math.cos(u), H, R1 * Math.sin(u))[1], R(R2 * Math.cos(u), 0, R2 * Math.sin(u))[1]); } return m; }
  function carried(t, m) { // hanging from the near hand, swinging with the walk
    const ph = -7 * Math.sin(m.ph - .9) * (1 - m.w) + 9 * damp(t - (L.tw - .45), 1.3, 2.6);
    const st = { th: 0, ph }, R = rot(st), a = R(0, HAP, 0), g = gripW(m);
    return { st, R, be: 0, P: { x: g[0] - S * a[0], y: (GB - g[1]) / (S * CA) - a[1] + a[2] * SA / CA, z: 0 } };
  }
  function bstate(t, m) {
    if (t < L.tg) return carried(t, m);
    let th = 97 * eIn(seg(t, L.tt, L.tl)) + 8 * bump(t - L.tt + .5, .3);
    if (t > L.tl) th -= 6 * bump(t - L.tl, .17) + 2 * bump(t - L.tl - .17, .11);
    const ph = 3.5 * damp(t - L.tg, 2.6, 5) - 2.5 * damp(t - L.tl, 2, 4), sq = 1 - .07 * damp(t - L.tg, 4, 9);
    let be = t < L.tw + .95 ? 0 : 74 * eOut(seg(t, L.tw + .95, L.tw + 1.2)) - 8 * damp(t - L.tw - 1.2, 3, 6);
    be = lerp(be, -86, eInOut(seg(th, 25, 92)));
    const st = { th, ph, sq }, R = rot(st), pv = R(0, 0, R2); // pivots on the front of its base
    return { st, R, be, P: { x: L.bx, y: Math.max(-pv[1], -lowest(R)), z: R2 - pv[2] } };
  }
  function drawBucket(t, b) {
    const { st, R, P, be } = b, ring = (h, r) => U.map(u => R(r * Math.cos(u), h, r * Math.sin(u))), Sx = w => w.map(p => proj(p, P));
    const mouth = Sx(ring(H, R1)), bot = Sx(ring(0, R2)), inner = Sx(ring(H, R1 - RIM)), body = hull(mouth.concat(bot));
    set("bBody", poly(body)); set("bRimO", poly(mouth)); set("bMouth", poly(inner)); set("nfMouthClip", poly(inner)); set("bRimI", poly(inner));
    const vis = U.map(u => depth(R(Math.cos(u), 0, Math.sin(u))) > 0);
    set("bRib", [H - 9, 7].map(h => arcs(Sx(ring(h, rAt(h) + .6)), vis)).join(""));
    set("bFloor", poly(Sx(ring(2, R2 - 2.5))));
    const hw = .72 * H * (1 - seg(st.th, 18, 70)); // water inside while upright
    set("bWater", hw > 2 ? poly(Sx(ring(hw, rAt(hw) - .8))) : "");
    set("bRings", "");
    const pool = seg(st.th, 72, 95); // what is left inside after it goes over, sloshing
    if (pool > 0) {
      const c = inner.reduce((a, p) => [a[0] + p[0] / NU, a[1] + p[1] / NU], [0, 0]), ry = (R1 - RIM) * S * CA, wx = R1 * S * 1.3;
      const base = c[1] + ry * (1 - .55 * pool), tilt = .25 * damp(t - L.tl, .9, 1.8), wl = [];
      for (let x = -wx; x <= wx; x += wx / 10) wl.push([c[0] + x, base + tilt * x + 1.4 * Math.sin(x / 7 + t * 2.6) * pool]);
      set("bPool", line(wl) + `L${pt([c[0] + wx, c[1] + 80])}L${pt([c[0] - wx, c[1] + 80])}Z`);
    } else set("bPool", "");
    const bb = be * D2R, hp = [];
    for (let i = 0; i <= 24; i++) { const s = i / 24 * Math.PI; hp.push(R(RE * Math.cos(s), HE + RE * Math.sin(s) * Math.cos(bb), -RE * Math.sin(s) * Math.sin(bb))); }
    set("bHandleB", line(Sx(hp)) + [R(RE, HE, 0), R(-RE, HE, 0)].map(e => { const s = proj(e, P); return circ(s[0], s[1], 2.2); }).join(""));
    // its shadow on the ground: a flat ellipse that tightens as it comes down
    const hgt = Math.max(0, P.y), k = 1 / (1 + hgt / 120), fy = GB + S * P.z * SA;
    set("nwShadowBk", st.th < 30 ? ell(P.x, fy + S * 2, S * R2 * 1.25 * k, S * R2 * .34 * k) : "");
    // the lip nearest the ground, where the water leaves
    let lo = 0, lh = Infinity;
    const mw = ring(H, R1);
    mw.forEach((p, i) => { const h = p[1] + P.y; if (h < lh) { lh = h; lo = i; } });
    return { mouth, body, lo, lipH: lh, lip: mouth[lo], P, R };
  }

  // ---------- water outside: the pour, the run down the yard and the puddle the 404 stands in
  function drawStream(t, b) {
    const f = seg(b.st ? b.st.th : 0, 34, 52) * (1 - .8 * seg(t, L.tl + .05, L.tl + .6));
    if (f <= 0 || t < L.tt) return set("nfStream", "");
    const m = b.d.mouth, lo = b.d.lo, yb = b.d.lip[1] + S * b.d.lipH * CA + 3;
    if (b.d.lip[1] > yb - 3) return set("nfStream", "");
    const k = Math.round(NU * .09 * (.45 + .55 * f)), arc = [];
    for (let j = -k; j <= k; j++) arc.push(m[(lo + j + NU) % NU]);
    const a = arc[0], e = arc[arc.length - 1], sg = Math.sign(e[0] - a[0]) || 1, sp = 3 + 12 * f;
    const ec = [e[0] + sg * sp, yb], ac = [a[0] - sg * sp, yb];
    set("nfStream", line(arc) + `C${pt([e[0], lerp(e[1], yb, .62)])} ${pt([ec[0] - sg * sp * .5, yb])} ${pt(ec)}L${pt(ac)}C${pt([ac[0] + sg * sp * .5, yb])} ${pt([a[0], lerp(a[1], yb, .62)])} ${pt(a)}Z`);
  }
  const NT = 16;
  function drawTongue(t) {
    const f = eOut(seg(t, L.ts, L.ts + .78));
    if (f <= 0) return set("nwTongue", "");
    const [x0, y0] = L.lip0, [xE, yE] = [L.poolC[0], L.poolC[1] - L.poolRY * .5];
    const at = u => { const x = lerp(x0, xE, u) + 26 * Math.sin(u * Math.PI * 1.5 + .5) * Math.sin(u * Math.PI);
      const hw = lerp(9, 58, Math.pow(u, 1.25)) * (1 + .12 * Math.sin(u * 13 + 1)) * (.55 + .45 * f) * (1 - .18 * seg(t, L.tl + .6, L.tl + 2.2));
      return [x, lerp(y0, yE, u), hw]; };
    const L0 = [], R0 = [];
    for (let i = 0; i <= NT; i++) { const c = at(i / NT * f); L0.push([c[0] - c[2], c[1]]); R0.push([c[0] + c[2], c[1]]); }
    const e = at(f), wob = 3 * Math.sin(t * 11) * (1 - seg(t, L.ts + .78, L.ts + 1.2));
    set("nwTongue", smooth([[x0, y0 - 5]].concat(L0.slice(1), [[e[0], e[1] + e[2] * .55 + wob]], R0.slice(1).reverse())));
  }
  const rp = rng(404);
  const LOBES = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 2 * Math.PI + (rp() - .5) * .16; return { a, m: .84 + rp() * .3, d: .12 * (1 - Math.sin(a)) / 2 + rp() * .06 }; });
  function drawPool(t) {
    const t0 = L.ts + .58;
    if (t < t0) return set("nwPool", "");
    const C = L.poolC;
    set("nwPool", smooth(LOBES.map(l => {
      const g = eOut3(seg(t, t0 + l.d, t0 + l.d + 1)), w = 1 + .03 * damp(t - t0 - l.d - .8, 1.2, 3);
      const rx = L.poolRX * l.m * (.05 + .95 * g) * w;
      return [C[0] + rx * Math.cos(l.a), C[1] + rx * L.poolK * Math.sin(l.a)];
    })));
  }

  // ---------- the 404 rises out of the puddle, one digit after another
  function drawDigits(t) {
    let rings = "", drops = "";
    L.dig.forEach((d, i) => {
      const a = L.rise[i], u = seg(t, a, a + .62), off = (1 - eBack(u)) * CAP * 1.2;
      attr("nwD" + i, "transform", `translate(0 ${f1(off)})`);
      const s = (t - a) / .9;
      if (s > 0 && s < 1) rings += ell(d.c, BY + 6, 30 + d.w * .62 * eOut(s), (30 + d.w * .62 * eOut(s)) * L.poolK);
      for (const p of d.splash) {
        const v = t - a - .1 - p.d;
        if (v < 0) continue;
        const y = BY + p.vy * v + .5 * 2600 * v * v;
        if (v > .08 && y > BY + p.end) continue;
        drops += circ(d.c + p.x + p.vx * v, y, p.r * (1 - .3 * clamp(v / .5)));
      }
    });
    set("nwRings", rings);
    return drops;
  }
  function drawDrops(t, b) {
    let d = drawDigits(t);
    for (const s of L.bsplash) { // a few drops where the bucket comes down on its side
      const v = t - L.tl - s.d;
      if (v < 0) continue;
      const y = s.y + s.vy * v + .5 * 2600 * v * v;
      if (v > .08 && y > s.y + s.end) continue;
      d += circ(s.x + s.vx * v, y, s.r);
    }
    set("nfDrops", d);
  }

  // ---------- sky: flat mid-century clouds and two bands of hills on the horizon
  function cloud(x, y, w, h) {
    const p = [[x, y], [x + w * .16, y - h * .42], [x + w * .4, y - h], [x + w * .66, y - h * .72], [x + w * .86, y - h * .38], [x + w, y]];
    let d = "M" + pt(p[0]);
    for (let i = 1; i < p.length; i++) { const r = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) * .62; d += `A${f1(r)},${f1(r)} 0 0 1 ${pt(p[i])}`; }
    return d + "Z";
  }
  function hills(x0, x1, base, amp, step, seed) {
    const r = rng(seed), p = [[x0, base]];
    for (let x = x0; x <= x1 + step; x += step) p.push([x, base - amp * (.35 + .65 * r())]);
    p.push([x1 + step, base]);
    let d = "M" + pt(p[0]) + "L" + pt(p[1]);
    for (let i = 1; i < p.length - 2; i++) { const a = p[i], b = p[i + 1]; d += `Q${pt([(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - amp * .25])} ${pt(b)}`; }
    return d + "L" + pt(p[p.length - 1]) + "Z";
  }

  // ---------- layout (depends on the font and the viewport)
  let L = null;
  function layout() {
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.font = `100px ${FONT}`;
    const m4 = ctx.measureText("4"), m0 = ctx.measureText("0"), k = CAP / m4.actualBoundingBoxAscent, fs = 100 * k, gap = .07 * fs;
    const ink = m => [m.actualBoundingBoxLeft * k, m.actualBoundingBoxRight * k];
    const ms = [m4, m0, m4].map(ink), tot = ms.reduce((a, m) => a + m[0] + m[1], 0) + 2 * gap;
    let x = CX - tot / 2;
    const rs = rng(31);
    const dig = ms.map((m, i) => {
      const w = m[0] + m[1], o = { x: x + m[0], c: x + w / 2, w, l: x, r: x + w };
      o.splash = Array.from({ length: 8 }, () => { const sx = (rs() - .5) * w * .9; return { x: sx, vx: sx * 2.4 + (rs() - .5) * 160, vy: -(300 + rs() * 420), r: 4 + rs() * 5, d: rs() * .06, end: 8 + rs() * 26 }; });
      x += w + gap; return o;
    });
    dig.forEach((d, i) => { const e = $("nwD" + i); e.setAttribute("x", f1(d.x)); e.setAttribute("y", BY); e.setAttribute("font-size", f1(fs)); });
    $("nwDigRect").setAttribute("y", -5000); $("nwDigRect").setAttribute("height", 5000 + BY + 3);

    // frame the scene: the digits and the man always fit; extra room goes to the sides or to the sky
    const A = innerWidth / Math.max(1, innerHeight), mg = A < 1 ? 24 : 110;
    const x0 = dig[0].l - mg, xe = dig[2].r + mg, y0 = GY - S * 330 - 70, ye = BY + 190;
    let w = xe - x0, h = ye - y0, vx = x0, vy = y0;
    if (w / h < A) { const nw = h * A; vx -= (nw - w) / 2; w = nw; } else { const nh = w / A; vy -= (nh - h) * (A < 1 ? .72 : .6); h = nh; }
    svg.setAttribute("viewBox", `${f1(vx)} ${f1(vy)} ${f1(w)} ${f1(h)}`);
    $("nwSky").setAttribute("height", 5000 + HZ);
    const r = rng(7), cl = [];
    for (const [fx, fy, cw] of [[.12, .3, 230], [.58, .16, 300], [.86, .38, 190]]) cl.push({ x: vx + w * fx, y: lerp(vy, HZ - 90, fy + .15), w: cw * (A < 1 ? .8 : 1), h: cw * .34 });
    set("nwHillsFar", hills(vx - 300, vx + w + 300, HZ, 54, 210, 3));
    set("nwHills", hills(vx - 300, vx + w + 300, HZ + 2, 26, 150, 8));

    // he stops so that the bucket goes down a little left of center; he enters from just off the left edge
    L = { tw: 99, tl: 99, tt: 99, ts: 99, tg: 99, xs0: 0, v: 1, dig, cl, vx, vy, w, h };
    const kc = fk(CROUCH, 0), xEnd = CX - 34 - S * kc.arms[0].grip[0];
    const xs0 = vx - S * 70, Dw = xEnd - xs0, v = Math.max(S * 270, Dw / 3.4);
    Object.assign(L, { xs0, v, tw: (Dw - .25 * v) / v + .5 });
    L.tg = L.tw + .7;
    for (let t = L.tw; t < L.tw + 1; t += 1 / 240) { // the moment the bucket's base meets the ground
      const b = carried(t, pose(t));
      if (b.P.y <= -lowest(b.R)) { L.tg = t; break; }
    }
    L.bx = carried(L.tg, pose(L.tg)).P.x;
    L.tt = L.tw + 1.24; L.tl = L.tt + .42; L.ts = L.tl - .06;
    const fin = drawBucket(L.tl + 2, bstate(L.tl + 2, pose(L.tl + 2)));
    L.lip0 = [fin.lip[0], fin.lip[1] + 2];
    L.poolC = [CX, BY + 16]; L.poolRX = tot / 2 + 70; L.poolK = .13; L.poolRY = L.poolRX * L.poolK;
    L.rise = [0, 1, 2].map(i => L.ts + .62 + i * .13);
    L.done = L.rise[2] + .7;
    const rb = rng(12);
    L.bsplash = Array.from({ length: 9 }, () => ({ x: L.lip0[0] + (rb() - .5) * 40, y: L.lip0[1] - 4, vx: (rb() - .5) * 260, vy: -(160 + rb() * 260), r: 2 + rb() * 2.6, d: rb() * .05, end: 4 + rb() * 14 }));
  }

  // ---------- frame
  function render(t) {
    let c = "";
    for (const k of L.cl) c += cloud(k.x + 7 * t, k.y, k.w, k.h);
    set("nwClouds", c);
    const m = pose(t), b = bstate(t, m);
    drawMan(m);
    b.d = drawBucket(t, b);
    drawStream(t, b); drawTongue(t); drawPool(t); drawDrops(t, b);
    page.classList.toggle("is-done", t > L.done - .2);
  }

  let t0 = null;
  function frame(now) {
    if (t0 == null) t0 = now;
    render((now - t0) / 1000);
    requestAnimationFrame(frame);
  }
  function start() {
    buildMan();
    layout();
    svg.classList.add("is-ready");
    if (FREEZE != null) return render(FREEZE);
    if (REDUCE) return render(L.done + 1);
    requestAnimationFrame(frame);
  }
  addEventListener("resize", () => { if (!L) return; layout(); if (FREEZE != null) render(FREEZE); else if (REDUCE) render(L.done + 1); });
  svg.addEventListener("click", () => { if (!REDUCE && FREEZE == null) t0 = null; });
  let go = () => { go = () => {}; start(); };
  (document.fonts ? document.fonts.load(`100px ${FONT}`).then(() => go(), () => go()) : Promise.resolve().then(() => go()));
  setTimeout(() => go(), 1500);
})();
