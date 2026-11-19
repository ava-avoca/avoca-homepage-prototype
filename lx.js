/* Layers masthead (v2, Scale-style). The opening video card stays the footage the whole way down;
 * on scroll it tilts back into a deep-navy stack of hairline planes. Every chapter reads input → Avoca → output:
 *   door  (front, left)  the customer's front door: lead sources, the inbound call, the CSR call
 *   core  (middle)       Avoca at work: the footage, with live contours traced from it
 *   sys   (front, right) what lands in their system: the lead record, the ServiceTitan job, the Coach score
 * Chapters (the jobs Avoca does): 01 Drive leads · 02 Book jobs · 03 Grow. Plane content swaps per chapter
 * (wipes left → right); connectors are projected into screen space so they span the depth between planes.
 * Examples are real records with identifying details removed; numbers are published ones. */
(() => {
  const sec = document.getElementById("layers");
  if (!sec) return;
  const $ = (s, el = sec) => el.querySelector(s);
  const stack = $(".lx-stack"), core = $(".lx-core"), vid = $(".lx-core video");
  const W = Object.fromEntries(["door", "sys", "mid", "contour", "back"].map((k) => [k, $(`[data-wire="${k}"]`)]));
  const T = Object.fromEntries(["hero", "intro", "c0", "c1", "c2", "rail"].map((k) => [k, $(`[data-txt="${k}"]`)]));
  const railBars = [...sec.querySelectorAll(".lx-rail i")];
  const endPanel = $(".lx-end"), endWords = [];
  { const h = endPanel.querySelector("h2"); h.innerHTML = h.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(" "); endWords.push(...h.querySelectorAll("span")); }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- footage: V1's customer + b-roll loop (Mux). Same video on load and in the stack ---------- */
  const PLAYBACK = "8001VQjDLB01dnWHFLSFy1j021LB5i01FVkfSAD9PFhYsSc"; // "Hero loop v2: wide opener (v1)" on Mux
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

  /* ---------- drawing helpers (plane space = 1600 × 900; hairlines stay 1px at any scale) ---------- */
  const NS = "http://www.w3.org/2000/svg";
  const svg = (el, inner) => { const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 1600 900"); s.setAttribute("preserveAspectRatio", "none"); s.setAttribute("aria-hidden", "true"); s.innerHTML = inner; el.prepend(s); return s; };
  const tri = (x, y, r = 0, k = 1) => `<path class="g" d="M${-7 * k} ${-6 * k} L${7 * k} 0 L${-7 * k} ${6 * k}Z" transform="translate(${x} ${y}) rotate(${r})"/>`;
  const tok = (el, t, x, y, cls = "") => el.insertAdjacentHTML("beforeend", `<span class="lx-tok ${cls}" style="left:${(x / 16).toFixed(2)}%;top:${(y / 9).toFixed(2)}%">${t}</span>`);
  const frame = `<rect class="f" x="0.5" y="0.5" width="1599" height="899"/>`;
  const card = (x, y, w, h) => `<rect class="card" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const rule = (x0, x1, y) => `<path class="ln faint" d="M${x0} ${y} H${x1}"/>`;
  const wave = (x0, x1, y, amp, seed = 1) => {      // a call recording, drawn as one hairline
    let d = `M${x0} ${y}`;
    for (let x = x0; x <= x1; x += 4) {
      const t = (x - x0) / (x1 - x0), env = Math.sin(Math.PI * t) ** .4 * (.35 + .65 * Math.abs(Math.sin(t * 17 + seed)));
      d += ` L${x} ${(y + Math.sin(x * .3 + seed) * amp * env).toFixed(1)}`;
    }
    return `<path class="ln wave" d="${d}"/>`;
  };
  const chapter = (plane, ch, art) => { const el = document.createElement("div"); el.className = "lx-cc"; el.dataset.ch = ch; plane.append(el); svg(el, art); return el; };

  /* ---------- static planes ---------- */
  svg(W.door, frame); tok(W.door, "Front door", 70, 70, "tag");
  svg(W.sys, frame); tok(W.sys, "Your system", 1530, 70, "tag r");
  svg(W.mid, frame);
  const backSvg = svg(W.back, `${frame}<path class="ln contour" d=""/>`);
  const contourSvg = svg(W.contour, `<path class="ln contour" d=""/>`);
  const cPaths = [contourSvg.querySelector("path"), backSvg.querySelector(".contour")];

  /* ---------- chapter content + connector routes ([door point] → [sys point], strong) ---------- */
  const ROUTES = [[], [], []];
  const SX = 1030, SW = 545;                           // the system column on the right plane

  // 01 Drive leads: every source → one lead record → AI call-back 5 s later → job booked
  (() => {
    const src = ["Google LSA", "Web form", "Web chat", "Missed call", "Angi", "Yelp", "Nextdoor", "Thumbtack"];
    const ys = src.map((_, i) => 190 + i * 78);
    const d = chapter(W.door, 0, `<path class="ln dash" d="${ys.map((y) => `M96 ${y} H600`).join(" ")}"/>
      <path class="ln hot" d="M96 ${ys[1]} H600"/>${ys.map((y) => tri(78, y) + tri(600, y, 0, .8)).join("")}`);
    src.forEach((t, i) => tok(d, t, 112, ys[i] - 24, i === 1 ? "src hot" : "src"));
    tok(d, "Plumbing · Tue 9:42 PM", 320, ys[1] - 24, "s");
    ys.forEach((y, i) => ROUTES[0].push([[600, y], [SX, 236 + (i - 3.5) * 5], i === 1]));

    const s = chapter(W.sys, 0, `${card(SX, 180, SW, 112)}${card(SX, 332, SW, 112)}${card(SX, 484, SW, 112)}
      <path class="ln dash" d="M${SX + 40} 292 V332 M${SX + 40} 444 V484"/>${tri(SX + 40, 330, 90, .7)}${tri(SX + 40, 482, 90, .7)}
      ${rule(SX, SX + SW, 650)}`);
    [["New lead · Plumbing", "Web form", "9:42:00 PM", 180], ["AI calls back", "+5 s", "9:42:05 PM", 332], ["Job booked", "$678", "Same call", 484]]
      .forEach(([k, v, t, y]) => { tok(s, k, SX + 28, y + 34, "k"); tok(s, v, SX + 28, y + 78, "v"); tok(s, t, SX + SW - 28, y + 34, "s r"); });
    tok(s, "First contact", SX, 690, "k"); tok(s, "8.4 s", SX, 742, "v blue");
    tok(s, "Within 60 s", SX + 300, 690, "k"); tok(s, "85%", SX + 300, 742, "v blue");
    tok(s, "Median · Oct 2026 · 76K leads", SX, 800, "s");
  })();

  // 02 Book jobs: the 6:52 AM no-heat call → a ServiceTitan job, written before the office opens
  (() => {
    const d = chapter(W.door, 1, `${wave(80, 600, 640, 46, 2)}<path class="ln faint" d="M80 700 H600 M80 694 V706 M340 694 V706 M600 694 V706"/>
      <path class="ln hot" d="M80 450 H96"/>`);
    tok(d, "Inbound call", 80, 180, "k"); tok(d, "Tue 6:52 AM", 80, 230, "v"); tok(d, "Before the office opens", 80, 278, "s");
    tok(d, "Caller ID", 80, 350, "k"); tok(d, "Existing member", 80, 392, "q");
    tok(d, "“Our heat is not running.”", 80, 480, "q hot");
    tok(d, "00:00", 80, 735, "s"); tok(d, "01:04", 340, 735, "s"); tok(d, "02:08", 600, 735, "s r");
    const rows = [["Type", "NO HEAT · Emergency"], ["Customer", "Member"], ["Slot", "Today · 8–12 AM"], ["Member fee", "$49"], ["Call", "2:08"]];
    const ry = rows.map((_, i) => 290 + i * 80);
    const s = chapter(W.sys, 1, `${card(SX, 160, SW, 600)}${rule(SX, SX + SW, 232)}${ry.slice(1).map((y) => rule(SX + 24, SX + SW - 24, y - 40)).join("")}${rule(SX, SX + SW, 680)}`);
    tok(s, "New job · ServiceTitan", SX + 28, 197, "k");
    rows.forEach(([k, v], i) => { tok(s, k, SX + 28, ry[i], "k"); tok(s, v, SX + SW - 28, ry[i], i === 0 ? "v2 r hot" : "v2 r"); });
    tok(s, "Completed · Invoiced", SX + 28, 720, "k"); tok(s, "$1,924", SX + SW - 28, 720, "v2 r blue");
    ROUTES[1].push([[480, 480], [SX, ry[0]], true], [[330, 392], [SX, ry[1]], false], [[330, 392], [SX, ry[3]], false], [[360, 640], [SX, ry[2]], true], [[600, 640], [SX, ry[4]], false]);
  })();

  // 03 Grow: a 3:50 CSR call, scored by Coach; the miss becomes a callback
  (() => {
    const marks = [[69, "01:09"], [96, "01:36"], [176, "02:56"], [205, "03:25"], [208, "03:28"]].map(([t, l]) => [80 + 520 * t / 230, l]);
    const d = chapter(W.door, 2, `${wave(80, 600, 470, 52, 5)}<path class="ln faint" d="M80 540 H600"/>
      ${marks.map(([x], i) => `<rect class="${i === 4 ? "mk miss" : "mk"}" x="${x - 5}" y="465" width="10" height="10"/><path class="ln faint" d="M${x} 482 V${i % 2 ? 586 : 548}"/>`).join("")}`);
    tok(d, "CSR call", 80, 260, "k"); tok(d, "3:50", 80, 310, "v");
    marks.forEach(([x, l], i) => tok(d, l, x, i % 2 ? 610 : 572, "s c"));
    const rows = [["✓", "Paraphrased the issue", "01:09"], ["✓", "Showed empathy", "01:36"], ["✓", "Clear next step", "02:56"], ["✓", "Offered a membership", "03:25"], ["✕", "Checked other issues", "03:28"]];
    const ry = rows.map((_, i) => 380 + i * 62);
    const s = chapter(W.sys, 2, `${card(SX, 160, SW, 640)}${rule(SX, SX + SW, 232)}${rule(SX, SX + SW, 696)}`);
    tok(s, "Coach score", SX + 28, 197, "k"); tok(s, "Every CSR call", SX + SW - 28, 197, "s r");
    tok(s, "59<small>/100</small>", SX + 28, 292, "big");
    rows.forEach(([m, t, l], i) => { tok(s, `<i>${m}</i>${t}`, SX + 28, ry[i], i === 4 ? "row miss" : "row"); tok(s, l, SX + SW - 28, ry[i], "s r"); });
    tok(s, "Bookable · not booked", SX + 28, 728, "k"); tok(s, "→ Callback flagged", SX + 28, 768, "v2 blue");
    marks.forEach(([x], i) => ROUTES[2].push([[x, 470], [SX, ry[i]], i === 4]));
  })();
  const ccs = [...sec.querySelectorAll(".lx-cc")];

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
      const b = new Float32Array(n);
      for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) {
        let s = 0, c = 0;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const xx = x + i, yy = y + j; if (xx >= 0 && yy >= 0 && xx < GX && yy < GY) { s += cur[yy * GX + xx]; c++; } }
        b[y * GX + x] = s / c;
      }
      for (let i = 0; i < n; i++) lum[i] = lum[i] ? lum[i] * .55 + b[i] * .45 : b[i];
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
    } catch (err) { traceOK = false; }
  }

  /* ---------- connectors (screen space) ---------- */
  const over = $(".lx-links");
  const LINKS = ROUTES.flatMap((rs, ch) => rs.map(([a, b, strong]) => ({ a, b, strong, ch })));
  over.innerHTML = LINKS.map((l) => `<path class="lk${l.strong ? " strong" : ""}" pathLength="1"/>`).join("") + LINKS.map(() => `<rect class="pulse" width="5" height="5"/>`).join("");
  const links = [...over.querySelectorAll(".lk")], pulses = [...over.querySelectorAll(".pulse")];

  /* ---------- choreography ---------- */
  let vw, vh, W0, H0, KEYS, END = 9.6, PO, PERSP = 2600, CROP = 0;
  const P = (cx, cy, w, rx, ry, rz, gap, spread) => ({ cx, cy, w, rx, ry, rz, gap, spread });
  const PLANE = { door: [2.2, -.1], sys: [1.25, .02], contour: [.35, 0], mid: [-1.1, .06], back: [-2.3, .12] }; // [z × gap, x × W0 × spread]
  function measure() {
    vw = innerWidth; vh = innerHeight; W0 = stack.offsetWidth; H0 = stack.offsetHeight;
    PO = [vw * .5, vh * .45];
    const n = vw < 900;
    const A = P(.5, (stack.offsetTop + H0 / 2) / vh, W0 / vw, 0, 0, 0, 0, 0);
    const B = P(.5, n ? .36 : .44, n ? .74 : .6, 4, -9, 0, .05, 1);
    const C = P(n ? .5 : .39, n ? .33 : .5, n ? .56 : .42, 3, -19, 0, .17, .45);   // one pose for every chapter: stack left, copy right
    // ending: the footage settles into a portrait tile bottom-left; the brand-blue panel rises beside it
    const tileH = n ? vh * .3 : Math.min(vh * .5, 560), tileW = tileH * .68;
    CROP = n ? 0 : Math.max(0, (1 - tileW / tileH * H0 / W0) / 2);
    const gut = n ? 12 : 24, s0 = tileH / H0;
    const O = P((gut + tileW / 2) / vw, (vh - gut - tileH / 2) / vh, s0 * W0 / vw, 0, 0, 0, 0, 0);
    sec.style.setProperty("--end-left", `${n ? gut : gut * 2 + tileW}px`);
    sec.style.setProperty("--end-gut", `${gut}px`);
    KEYS = [[0, A], [.06, A], [1.15, B], [1.95, B], [2.6, C], [6.75, C], [7.6, O], [END, O]];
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
  function project(key, x, y) {                       // CSS-equivalent projection of a plane point to the screen
    const [z, ox] = off[key], px = x / 1600 * W0 + ox - W0 / 2, py = y / 900 * H0 - H0 / 2;
    const q = M.transformPoint(new DOMPoint(px, py, z));
    const sx = q.x + W0 / 2 + stack.offsetLeft, sy = q.y + H0 / 2 + stack.offsetTop, k = PERSP / (PERSP - q.z);
    return [PO[0] + (sx - PO[0]) * k, PO[1] + (sy - PO[1]) * k];
  }

  let chW = [0, 0, 0];
  function render(u) {
    const p = at(u), s = (p.w * vw) / W0;
    const tx = p.cx * vw - vw / 2, ty = p.cy * vh - H0 / 2 - stack.offsetTop;
    const tf = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${s.toFixed(4)}) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) rotateZ(${p.rz.toFixed(2)}deg)`;
    stack.style.transform = tf;
    M = new DOMMatrix(tf);

    const dark = ss(.1, .42, u), fold = 1 - ss(6.85, 7.35, u);
    sec.style.setProperty("--dark", dark.toFixed(3));
    // chapter content weights: each chapter's door + system content wipes in, holds, wipes out
    chW = [ss(.95, 1.7, u) * (1 - ss(3.7, 4.0, u)), ss(3.85, 4.3, u) * (1 - ss(5.3, 5.6, u)), ss(5.45, 5.9, u)].map((w) => w * fold);
    ccs.forEach((el) => el.style.setProperty("--w", chW[+el.dataset.ch].toFixed(3)));

    const g = p.gap * W0, wIn = (a) => ss(a, a + .55, u) * fold;
    const set = (key, op, draw) => {
      const [zm, xm] = PLANE[key], z = zm * g, x = xm * W0 * p.spread;
      off[key] = [z, x];
      const el = W[key];
      el.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px)`;
      el.style.opacity = op.toFixed(3); el.style.visibility = op < .005 ? "hidden" : "visible";
      el.style.setProperty("--draw", draw.toFixed(3));
    };
    set("back", wIn(.5) * .8, ss(.5, 1.5, u));
    set("mid", wIn(.55) * .8, ss(.55, 1.5, u));
    set("contour", wIn(.7) * .75, 1);
    set("sys", wIn(.75), ss(.75, 1.7, u));
    set("door", wIn(.65), ss(.65, 1.7, u));
    core.style.setProperty("--dim", (ss(1.0, 1.8, u) * .5 * fold + dark * .1 * fold).toFixed(3));
    core.style.setProperty("--crop", (ss(6.9, 7.6, u) * CROP).toFixed(4));

    const linkIn = ss(1.2, 1.7, u) * fold;
    over.style.opacity = linkIn.toFixed(3);
    if (linkIn > .005) LINKS.forEach((l, k) => {
      const w = chW[l.ch], el = links[k];
      el.style.opacity = (w * (l.strong ? .95 : .5)).toFixed(3);
      if (w < .005) return;
      const A = project("door", l.a[0], l.a[1]), B = project("sys", l.b[0], l.b[1]);
      const dx = B[0] - A[0], wob = (k % 2 ? 1 : -1) * 22;
      el.setAttribute("d", `M${A[0].toFixed(1)} ${A[1].toFixed(1)} C ${(A[0] + dx * .45).toFixed(1)} ${(A[1] + wob).toFixed(1)}, ${(B[0] - dx * .5).toFixed(1)} ${(B[1] - wob).toFixed(1)}, ${B[0].toFixed(1)} ${B[1].toFixed(1)}`);
      el.style.strokeDashoffset = (1 - w).toFixed(3);
    });

    const lit = [win(u, 2.5, 3.6), win(u, 4.1, 5.2), win(u, 5.7, 6.8)];
    show(T.hero, 1 - ss(0, .2, u), -12);
    show(T.intro, win(u, 1.2, 1.95));
    show(T.c0, lit[0]); show(T.c1, lit[1]); show(T.c2, lit[2]);
    // ending: panel rises, then the tagline lights up word by word
    const rise = ease(clamp((u - 7.0) / .8));
    endPanel.style.transform = `translate3d(0, ${((1 - rise) * 105).toFixed(2)}%, 0)`;
    endPanel.style.visibility = rise < .001 ? "hidden" : "visible";
    const lw = clamp((u - 7.75) / 1.25) * (endWords.length + 1);
    endWords.forEach((el, i) => el.style.opacity = (.32 + .68 * clamp(lw - i)).toFixed(3));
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
    pulses.forEach((el, k) => {                         // a blue packet travels each live connector
      const w = chW[LINKS[k].ch];
      if (reduce || w < .3) { el.style.opacity = 0; return; }
      const path = links[k], L = path.getTotalLength(), f = ((now / 1000) * (.24 + (k % 5) * .02) + k * .37) % 1, pt = path.getPointAtLength(f * L);
      el.setAttribute("x", (pt.x - 2.5).toFixed(1)); el.setAttribute("y", (pt.y - 2.5).toFixed(1));
      el.style.opacity = (Math.sin(f * Math.PI) * w * (LINKS[k].strong ? 1 : .55)).toFixed(3);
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
