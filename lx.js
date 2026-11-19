/* Layers masthead (v2, Scale-style). The opening video card stays the footage the whole way down;
 * on scroll it tilts back into a deep-navy stack of hairline wireframe planes:
 *   lanes   (front)  dashed lead lanes with arrow markers           → 01 Drive leads
 *   inner            a smaller frame floating in front of the video
 *   contour          live contour lines traced from the footage      → 03 Grow
 *   slots   (behind) diamonds and arrow-boxes, the board            → 02 Book jobs
 *   back    (far)    outer frame with a second contour pass + time tokens
 * Connectors are projected into screen space every frame so they really span the depth between planes.
 * Motion is scroll-driven with an inertial follow. */
(() => {
  const sec = document.getElementById("layers");
  if (!sec) return;
  const $ = (s, el = sec) => el.querySelector(s);
  const stack = $(".lx-stack"), core = $(".lx-core"), vid = $(".lx-core video");
  const W = Object.fromEntries(["lanes", "inner", "contour", "slots", "back"].map((k) => [k, $(`[data-wire="${k}"]`)]));
  const T = Object.fromEntries(["hero", "intro", "c0", "c1", "c2", "out", "rail"].map((k) => [k, $(`[data-txt="${k}"]`)]));
  const railBars = [...sec.querySelectorAll(".lx-rail i")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- footage: V1's customer + b-roll cut (Mux). Same video on load and in the stack ---------- */
  const PLAYBACK = "nkEWg8sPvAhX7eK5iMjEYecLSuq02i1hiXOfTCnuabIY";
  const SRC = `https://stream.mux.com/${PLAYBACK}.m3u8`;
  vid.crossOrigin = "anonymous"; // lets the contour tracer read frames
  vid.poster = `https://image.mux.com/${PLAYBACK}/thumbnail.webp?time=2&width=1920`;
  const attach = () => {
    if (window.Hls && Hls.isSupported()) { const h = new Hls({ capLevelToPlayerSize: true }); h.attachMedia(vid); h.loadSource(SRC); }
    else if (vid.canPlayType("application/vnd.apple.mpegurl")) vid.src = SRC;
    vid.play().catch(() => {});
  };
  const ready = () => { if (window.Hls) return attach(); const hs = document.getElementById("hlsjs"); if (hs) hs.addEventListener("load", attach, { once: true }); else attach(); };
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", ready, { once: true }) : ready();

  /* ---------- plane art: hairlines in a 1600×900 space (strokes stay 1px at any scale) ---------- */
  const NS = "http://www.w3.org/2000/svg";
  const svg = (el, inner) => { const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 1600 900"); s.setAttribute("preserveAspectRatio", "none"); s.setAttribute("aria-hidden", "true"); s.innerHTML = inner; el.prepend(s); return s; };
  const tri = (x, y, r = 0, k = 1) => `<path class="g" d="M${-7 * k} ${-6 * k} L${7 * k} 0 L${-7 * k} ${6 * k}Z" transform="translate(${x} ${y}) rotate(${r})"/>`;
  const dia = (x, y, s = 15) => `<path class="g" d="M${x} ${y - s} L${x + s * .72} ${y} L${x} ${y + s} L${x - s * .72} ${y}Z"/>`;
  const abox = (x, y) => `<rect class="g" x="${x - 13}" y="${y - 13}" width="26" height="26"/><path class="g" d="M${x - 6} ${y + 6} L${x + 6} ${y - 6} M${x - 1} ${y - 6} H${x + 6} V${y + 1}"/>`;
  const tok = (el, t, x, y, cls = "") => el.insertAdjacentHTML("beforeend", `<span class="lx-tok ${cls}" style="left:${(x / 16).toFixed(2)}%;top:${(y / 9).toFixed(2)}%">${t}</span>`);
  const frame = `<rect class="f" x="0.5" y="0.5" width="1599" height="899"/>`;

  // anchors (plane-space, 0..1600 × 0..900) that connectors run between
  const LANES = [170, 255, 340, 425, 510, 595, 680, 765];
  const A_LANE = LANES.map((y) => [600, y]);                         // on `lanes`
  const SLOT_Y = [210, 360, 510, 660];
  const A_SLOT = SLOT_Y.map((y) => [1330, y]);                       // on `slots`

  svg(W.lanes, `${frame}
    <rect class="f2" x="54" y="64" width="64" height="40"/><rect class="f2" x="54" y="116" width="96" height="40"/>
    <path class="ln dash" d="${LANES.map((y) => `M96 ${y} H600`).join(" ")}"/>
    ${LANES.map((y) => tri(78, y) + tri(600, y, 0, .8)).join("")}`);
  ["Google LSA", "Missed call", "Web form", "Angi", "Nextdoor", "Web chat", "Yelp", "Referral"].forEach((t, i) => tok(W.lanes, t, 112, LANES[i] - 22, "src"));

  svg(W.inner, `<rect class="f" x="0.5" y="0.5" width="1599" height="899"/>`);

  let slotArt = "";
  [1010, 1130, 1250].forEach((x, c) => [150, 260, 370, 480, 590, 700].forEach((y, r) => { if ((c + r) % 3 !== 1) slotArt += dia(x + (r % 2) * 18, y + c * 14); }));
  svg(W.slots, `${frame}${slotArt}${A_SLOT.map(([x, y]) => abox(x, y)).join("")}
    <path class="ln dash" d="${A_SLOT.map(([x, y]) => `M${x + 13} ${y} H1470`).join(" ")}"/>`);
  ["Mon 9:00", "Tue 1:30", "Wed 8:00", "Fri 3:15"].forEach((t, i) => tok(W.slots, t, 1484, SLOT_Y[i], "slot"));

  const backSvg = svg(W.back, `${frame}<path class="ln contour" d=""/>`);
  ["00:04", "00:11", "01:32", "02:07"].forEach((t, i) => tok(W.back, t, 1530, 190 + i * 170, "time"));

  const contourSvg = svg(W.contour, `<path class="ln contour" d=""/>`);
  const cPaths = [contourSvg.querySelector("path"), backSvg.querySelector(".contour")];

  /* ---------- live contours traced from the footage (marching squares on a downsampled frame) ---------- */
  const GX = 144, GY = 81, cv = document.createElement("canvas"); cv.width = GX; cv.height = GY;
  const cx2 = cv.getContext("2d", { willReadFrequently: true });
  let lum = null, traceOK = true, lastTrace = 0;
  function trace(now) {
    if (!traceOK || now - lastTrace < 140 || vid.readyState < 2) return;
    lastTrace = now;
    try {
      cx2.drawImage(vid, 0, 0, GX, GY);
      const d = cx2.getImageData(0, 0, GX, GY).data, n = GX * GY;
      if (!lum) lum = new Float32Array(n);
      const cur = new Float32Array(n);
      for (let i = 0; i < n; i++) cur[i] = (d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114) / 255;
      const b = new Float32Array(n);                                   // 3×3 blur so contours read as soft blobs
      for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) {
        let s = 0, c = 0;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const xx = x + i, yy = y + j; if (xx >= 0 && yy >= 0 && xx < GX && yy < GY) { s += cur[yy * GX + xx]; c++; } }
        b[y * GX + x] = s / c;
      }
      for (let i = 0; i < n; i++) lum[i] = lum[i] ? lum[i] * .55 + b[i] * .45 : b[i]; // temporal smoothing: no flicker
      const sorted = Float32Array.from(lum).sort();
      const levels = [sorted[(n * .38) | 0], sorted[(n * .72) | 0]];
      const sx = 1600 / (GX - 1), sy = 900 / (GY - 1);
      let p = "";
      for (const lv of levels) for (let y = 0; y < GY - 1; y++) for (let x = 0; x < GX - 1; x++) {
        const a = lum[y * GX + x], bb = lum[y * GX + x + 1], c = lum[(y + 1) * GX + x + 1], e = lum[(y + 1) * GX + x];
        const q = [], t = (u, v) => (lv - u) / (v - u);
        if ((a > lv) !== (bb > lv)) q.push([(x + t(a, bb)) * sx, y * sy]);
        if ((bb > lv) !== (c > lv)) q.push([(x + 1) * sx, (y + t(bb, c)) * sy]);
        if ((e > lv) !== (c > lv)) q.push([(x + t(e, c)) * sx, (y + 1) * sy]);
        if ((a > lv) !== (e > lv)) q.push([x * sx, (y + t(a, e)) * sy]);
        for (let k = 0; k + 1 < q.length; k += 2) p += `M${q[k][0] | 0} ${q[k][1] | 0}L${q[k + 1][0] | 0} ${q[k + 1][1] | 0}`;
      }
      cPaths.forEach((el) => el.setAttribute("d", p));
    } catch (err) { traceOK = false; fallbackContours(); }
  }
  function fallbackContours() { // if frames can't be read (CORS), a static terrain stands in
    const f = (x, y) => Math.exp(-((x - 520) ** 2 + (y - 480) ** 2) / 90000) + .8 * Math.exp(-((x - 1080) ** 2 + (y - 330) ** 2) / 110000) + .12 * Math.sin(x / 90) * Math.sin(y / 70);
    let p = "";
    for (const lv of [.25, .5, .75]) for (let y = 0; y < 900; y += 15) for (let x = 0; x < 1600; x += 15) {
      const a = f(x, y), b = f(x + 15, y), c = f(x + 15, y + 15), e = f(x, y + 15), q = [], t = (u, v) => (lv - u) / (v - u);
      if ((a > lv) !== (b > lv)) q.push([x + t(a, b) * 15, y]); if ((b > lv) !== (c > lv)) q.push([x + 15, y + t(b, c) * 15]);
      if ((e > lv) !== (c > lv)) q.push([x + t(e, c) * 15, y + 15]); if ((a > lv) !== (e > lv)) q.push([x, y + t(a, e) * 15]);
      for (let k = 0; k + 1 < q.length; k += 2) p += `M${q[k][0] | 0} ${q[k][1] | 0}L${q[k + 1][0] | 0} ${q[k + 1][1] | 0}`;
    }
    cPaths.forEach((el) => el.setAttribute("d", p));
  }

  /* ---------- connectors: screen-space splines between anchors on different planes ---------- */
  const over = $(".lx-links");
  const ROUTES = A_LANE.map((a, i) => [a, A_SLOT[[0, 0, 1, 1, 1, 2, 3, 3][i]], i]); // lanes bundle into the four slots
  over.innerHTML = ROUTES.map(() => `<path class="lk" pathLength="1"/>`).join("") + ROUTES.map(() => `<rect class="pulse" width="5" height="5"/>`).join("");
  const links = [...over.querySelectorAll(".lk")], pulses = [...over.querySelectorAll(".pulse")];

  /* ---------- choreography ---------- */
  let vw, vh, W0, H0, KEYS, END = 8.4, PO, PERSP = 2600;
  const P = (cx, cy, w, rx, ry, rz, gap, spread) => ({ cx, cy, w, rx, ry, rz, gap, spread });
  const PLANE = { lanes: [2.2, -.11], inner: [1.4, -.035], contour: [.35, 0], slots: [-1.2, .06], back: [-2.3, .12] }; // [z × gap, x × W0 × spread]
  function measure() {
    vw = innerWidth; vh = innerHeight; W0 = stack.offsetWidth; H0 = stack.offsetHeight;
    PO = [vw * .5, vh * .45];
    const n = vw < 900;
    const A = P(.5, (stack.offsetTop + H0 / 2) / vh, W0 / vw, 0, 0, 0, 0, 0);
    const B = P(.5, n ? .36 : .44, n ? .74 : .6, 4, -9, 0, .05, 1);
    const C = P(n ? .5 : .42, n ? .33 : .5, n ? .56 : .37, 5, -34, 0, .26, .5);   // stack left: front plane leads on the left, the board fans out right
    const D = P(n ? .5 : .58, n ? .33 : .5, n ? .56 : .37, 5, n ? -34 : 34, 0, .26, .5);
    const O = P(.5, n ? .34 : .4, n ? .8 : .58, 0, 0, 0, 0, 0);
    KEYS = [[0, A], [.06, A], [1.15, B], [1.95, B], [2.6, C], [3.5, C], [4.2, D], [5.1, D], [5.8, C], [6.7, C], [7.4, O], [END, O]];
    sec.style.height = `${(END + 1) * vh}px`;
    over.setAttribute("viewBox", `0 0 ${vw} ${vh}`);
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
  const show = (el, v, dy = 14) => {
    if (!el) return;
    el.style.opacity = v.toFixed(3);
    el.style.transform = `translateY(${((1 - v) * dy).toFixed(1)}px)`;
    el.style.filter = v > .98 ? "none" : `blur(${((1 - v) * 5).toFixed(2)}px)`;
    el.style.visibility = v < .01 ? "hidden" : "visible";
  };

  let M = null; const off = {};
  // CSS-equivalent projection of a plane-space point to the screen
  function project(key, x, y) {
    const [z, ox] = off[key], px = x / 1600 * W0 + ox - W0 / 2, py = y / 900 * H0 - H0 / 2;
    const q = M.transformPoint(new DOMPoint(px, py, z));
    const sx = q.x + W0 / 2 + stack.offsetLeft, sy = q.y + H0 / 2 + stack.offsetTop, k = PERSP / (PERSP - q.z);
    return [PO[0] + (sx - PO[0]) * k, PO[1] + (sy - PO[1]) * k];
  }

  let litNow = [0, 0, 0], linkOp = 0;
  function render(u) {
    const p = at(u), s = (p.w * vw) / W0;
    const tx = p.cx * vw - vw / 2, ty = p.cy * vh - H0 / 2 - stack.offsetTop;
    const tf = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${s.toFixed(4)}) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) rotateZ(${p.rz.toFixed(2)}deg)`;
    stack.style.transform = tf;
    M = new DOMMatrix(tf);

    const dark = ss(.1, .42, u), fold = 1 - ss(6.85, 7.35, u);
    sec.style.setProperty("--dark", dark.toFixed(3));
    const lit = [win(u, 2.5, 3.6), win(u, 4.1, 5.2), win(u, 5.7, 6.8)], any = Math.max(...lit);
    litNow = lit;
    const em = (i) => 1 - any * .72 + lit[i] * .72;             // emphasis: the lit chapter's planes carry, the rest recede
    const g = p.gap * W0, wIn = (a) => ss(a, a + .55, u) * fold;
    const set = (key, op, draw) => {
      const [zm, xm] = PLANE[key], z = zm * g, x = xm * W0 * p.spread;
      off[key] = [z, x];
      const el = W[key];
      el.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px)`;
      el.style.opacity = op.toFixed(3); el.style.visibility = op < .005 ? "hidden" : "visible";
      el.style.setProperty("--draw", draw.toFixed(3));
    };
    set("back", wIn(.5) * em(2) * .9, ss(.5, 1.5, u));
    set("slots", wIn(.6) * em(1), ss(.6, 1.6, u));
    set("contour", wIn(.7) * (1 - any * .5 + lit[2] * .5), 1);
    set("inner", wIn(.75) * (1 - any * .6), ss(.75, 1.5, u));
    set("lanes", wIn(.65) * em(0), ss(.65, 1.7, u));

    core.style.setProperty("--dim", (any * .58 + dark * .15 * (1 - any)).toFixed(3));

    // connectors
    linkOp = ss(1.0, 1.5, u) * fold * (1 - any * .55 + Math.max(lit[0], lit[1]) * .55);
    const draw = ss(1.0, 1.8, u);
    over.style.opacity = linkOp.toFixed(3);
    if (linkOp > .005) ROUTES.forEach(([a, b, i], k) => {
      const A = project("lanes", a[0], a[1]), B = project("slots", b[0] - 13, b[1]);
      const dx = B[0] - A[0], wob = (i % 2 ? 1 : -1) * 26;
      links[k].setAttribute("d", `M${A[0].toFixed(1)} ${A[1].toFixed(1)} C ${(A[0] + dx * .45).toFixed(1)} ${(A[1] + wob).toFixed(1)}, ${(B[0] - dx * .5).toFixed(1)} ${(B[1] - wob).toFixed(1)}, ${B[0].toFixed(1)} ${B[1].toFixed(1)}`);
      links[k].style.strokeDashoffset = (1 - draw).toFixed(3);
    });

    show(T.hero, 1 - ss(0, .2, u), -12);
    show(T.intro, win(u, 1.2, 1.95));
    show(T.c0, lit[0]); show(T.c1, lit[1]); show(T.c2, lit[2]);
    show(T.out, ss(7.15, 7.55, u));
    show(T.rail, win(u, 2.4, 6.85, .25), 8);
    railBars.forEach((b, i) => b.style.transform = `scaleX(${ss([2.4, 4.0, 5.6][i], [3.7, 5.3, 6.9][i], u).toFixed(3)})`);
  }

  /* ---------- loops: inertial scroll follow + ambient (contours, pulses) while on screen ---------- */
  const uNow = () => clamp(-sec.getBoundingClientRect().top / vh, 0, END);
  let target = 0, cur = 0, last = 0, active = false, raf = 0;
  function loop(now) {
    raf = 0;
    const dt = Math.min(64, now - (last || now)); last = now;
    cur += (target - cur) * (reduce ? 1 : 1 - Math.exp(-dt / 110));
    if (Math.abs(target - cur) < .0004) cur = target;
    render(cur);
    if (cur > .5 && cur < 7.4) trace(now);
    // pulses: a blue packet travels each connector while leads/booking are in play
    const live = linkOp > .05 && !reduce;
    pulses.forEach((el, k) => {
      if (!live) { el.style.opacity = 0; return; }
      const path = links[k], L = path.getTotalLength(), f = ((now / 1000) * (.22 + k * .013) + k * .37) % 1, pt = path.getPointAtLength(f * L);
      el.setAttribute("x", (pt.x - 2.5).toFixed(1)); el.setAttribute("y", (pt.y - 2.5).toFixed(1));
      el.style.opacity = (Math.sin(f * Math.PI) * (.4 + Math.max(litNow[0], litNow[1]) * .6)).toFixed(3);
    });
    if (active && !reduce) raf = requestAnimationFrame(loop);
    else last = 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  addEventListener("scroll", () => { target = uNow(); kick(); }, { passive: true });
  addEventListener("resize", () => { measure(); kick(); });
  new IntersectionObserver(([e]) => { active = e.isIntersecting; if (active) kick(); }).observe(sec);
  measure();
  document.fonts?.ready.then(measure);
})();
