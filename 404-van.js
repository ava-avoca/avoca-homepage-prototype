/* 404, "Wrong address": an Avoca van runner. Mechanics and constants follow Chrome's offline game (Chromium's BSD-licensed
   dino_game: speed, jump physics, obstacle gaps, scoring); no Chromium code or art is copied. The sprites are our own pixel
   maps, drawn in token colors read at runtime. Space / Up / tap to start and jump, Down folds the ladder (Chrome's duck). */
(() => {
  const cv = document.querySelector(".vr-canvas");
  if (!cv) return;
  const ctx = cv.getContext("2d"), stage = cv.closest(".vr-stage"), body = document.body;
  const overEl = stage.querySelector(".vr-over"), msgEl = stage.querySelector(".vr-msg"), agentEl = document.querySelector(".vr-agent");
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TOUCH = matchMedia("(pointer: coarse)").matches;

  // Chrome's numbers, per 60 fps frame (scaled by dt / 16.67 so 120 Hz screens run at the same speed)
  let W = 600; const H = 150, GROUND = 137, X0 = 50; // W follows the window: the road runs edge to edge
  const CFG = { speed: 6, accel: .001, max: 13, mobile: TOUCH ? 1.2 : 1, gravity: .6, jumpV: -10, minJump: 30, maxJumpY: 30, drop: -5,
                dropK: 3, gapK: .6, maxGapK: 1.5, scoreK: .025, flashAt: 100, nightAt: 700, nightMs: 12000, overheadAt: 8.5 };

  // ---------- colors from the tokens
  let C = {};
  function readColors() {
    const s = getComputedStyle(document.documentElement), v = n => s.getPropertyValue(n).trim();
    C = { blue: v("--blue"), navy: v("--navy"), deep: v("--ombre-3"), cream: v("--cream"), glass: v("--ombre-1"), ink: v("--text-muted"), warn: v("--earth-ochre") };
  }
  // sprite keys -> color per theme: D day, N dark (after hours, Outbound's navy sky), B brand blue (Speed to Lead: the van turns cream)
  const pal = t => t === "B" ? { b: C.cream, n: C.navy, c: C.blue, g: C.glass, X: C.cream, C: C.blue }
    : { b: C.blue, n: t === "N" ? C.deep : C.navy, c: C.cream, g: C.glass, X: t === "N" ? C.cream : C.ink, C: t === "N" ? C.navy : C.cream };

  // ---------- pixel maps
  const grid = (w, h) => ({ w, h, px: Array.from({ length: h }, () => Array(w).fill("")) });
  const put = (g, x, y, c) => { if (x >= 0 && y >= 0 && x < g.w && y < g.h) g.px[y][x] = c; };
  const rect = (g, x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(g, x + i, y + j, c); };
  const map = (g, x, y, rows, key) => rows.forEach((r, j) => [...r].forEach((ch, i) => { if (key[ch]) put(g, x + i, y + j, key[ch]); }));
  function seg(g, x0, y0, x1, y1, c) { // Bresenham
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (;;) { put(g, x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  const disc = (g, cx, cy, r, c) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .6) put(g, cx + x, cy + y, c); };

  // the Avoca mark (assets/logo-icon.svg, 30 units): drawn as a vector over the pixel van so it stays crisp
  const LOGO = ["M15.6431 7.27325L15.4478 7.25825C11.3215 7.07296 7.21524 6.38192 3.24416 5.20512C4.7064 6.86265 8.86277 11.7752 11.1763 16.6376L11.2314 16.7528C12.9891 20.2081 14.3562 23.8587 15.2676 27.6445C16.1539 25.0855 18.167 19.7874 20.9012 15.7913L21.0113 15.6261C23.1696 12.2309 25.7286 9.09104 28.653 6.30177C25.9639 6.80253 20.4255 7.65884 15.6482 7.27325H15.6431Z", "M20.9811 17.9847C18.8479 21.5502 17.2554 25.7166 16.4492 28.0551L16.1487 28.9215C16.5594 29.8078 17.7262 30.1033 18.4973 29.4273C20.0697 28.0602 21.6371 26.6931 23.2095 25.321C23.6452 24.9404 23.8255 24.3495 23.6752 23.7936C23.0443 21.445 22.4133 19.0964 21.7824 16.7478L20.9861 17.9998L20.9761 17.9847H20.9811Z", "M1.33121 4.9248C0.499935 5.02495 -0.146042 5.81617 0.0292266 6.71254C0.42984 8.75567 0.83043 10.8038 1.22604 12.8469C1.3362 13.4128 1.76188 13.8685 2.31773 14.0137C4.67634 14.6447 7.03994 15.2757 9.39855 15.9066C7.04495 11.545 3.43443 7.30845 2.30771 6.02649L1.33121 4.91982V4.9248Z", "M17.591 6.11172C21.6823 6.18183 26.0189 5.5158 28.4176 5.07012L29.5894 4.85479C30.2604 4.05858 29.9449 2.81166 28.9334 2.46613C26.9654 1.79009 24.9923 1.11406 23.0243 0.43803C22.4785 0.252747 21.8726 0.392947 21.467 0.798567C19.7243 2.54624 17.9766 4.28892 16.2339 6.0366L17.606 6.09669L17.596 6.11671L17.591 6.11172Z"].map(d => new Path2D(d));
  const WHEEL = [["..NNNN..", ".NNNNNN.", "NNNCCNNN", "NNCNNCNN", "NNCNNCNN", "NNNCCNNN", ".NNNNNN.", "..NNNN.."],
                 ["..NNNN..", ".NNNNNN.", "NNCNNCNN", "NNNCCNNN", "NNNCCNNN", "NNCNNCNN", ".NNNNNN.", "..NNNN.."]];
  const FLAT = ["........", "........", "........", ".NNNNNN.", "NNNCCNNN", "NNCNNCNN", "NNNNNNNN", "NNNNNNNN"];
  function van(oy, frame, flat) { // the van itself: 46 wide, 26 tall from oy
    return g => {
      rect(g, 3, oy, 29, 1, "n"); for (const x of [5, 17, 29]) put(g, x, oy + 1, "n");            // roof rack
      rect(g, 0, oy + 2, 36, 19, "b");                                                           // cargo box
      for (let y = 2; y <= 6; y++) rect(g, 36, oy + y, 1 + (y - 2) * 2, 1, "b");                 // sloped cab
      rect(g, 36, oy + 7, 9, 14, "b");
      for (let y = 4; y <= 10; y++) for (let x = 38; x <= Math.min(43, 34 + (y - 2) * 2); x++) put(g, x, oy + y, "g"); // cab window
      rect(g, 35, oy + 4, 1, 15, "n");                                                           // door seam
      rect(g, 0, oy + 19, 46, 2, "n"); rect(g, 44, oy + 15, 2, 4, "n");                          // skirt, bumper
      rect(g, 43, oy + 12, 2, 2, "c");                                                           // headlight
      const key = { N: "n", C: "c" };
      map(g, 5, oy + 18, flat ? FLAT : WHEEL[frame], key);
      map(g, 31, oy + 18, WHEEL[frame], key);
    };
  }
  function ladderUp(g) { // raised on the rack
    seg(g, 4, 12, 32, 3, "n"); seg(g, 4, 9, 32, 0, "n");
    for (let x = 7; x <= 30; x += 4) { const y = Math.round(12 - (x - 4) * 9 / 28); seg(g, x, y - 3, x, y, "n"); }
    seg(g, 29, 5, 29, 12, "n");
  }
  function ladderFlat(g) { rect(g, 2, 0, 32, 1, "n"); rect(g, 2, 2, 32, 1, "n"); for (let x = 3; x < 34; x += 4) put(g, x, 1, "n"); }
  const build = (w, h, ...fns) => { const g = grid(w, h); fns.forEach(f => f(g)); return g; };

  const CONE = ["....X....", "...XXX...", "...XXX...", "...CCC...", "..XCCCX..", "..XXXXX..", "..XXXXX..", ".XXXXXXX.", ".XCCCCCX.", ".XCCCCCX.", ".XXXXXXX.", "XXXXXXXXX", "XXXXXXXXX"];
  const HYDRANT = ["....XXXX....", "...XXXXXX...", "..XXXXXXXX..", "..XXXXXXXX..", "....XXXX....", "...XXXXXX...", "...XXXXXX...", "XXXXXXXXXXXX", "XXXXCXXCXXXX",
                   "XXXXXXXXXXXX", "...XXXXXX...", "...XXXXXX...", "...XXCCXX...", "...XXXXXX...", "...XXXXXX...", "...XXXXXX...", "...XXXXXX...", "...XXXXXX...", "..XXXXXXXX..", "..XXXXXXXX.."];
  const CLOUD = ["........XXXX..........", ".....XXX....XX........", "....X.........XXXX....", "..XX..............XX..", ".X..................X.", "XXXXXXXXXXXXXXXXXXXXXX"];
  const SP = {
    vanS0: build(46, 39, ladderUp, van(13, 0)), vanS1: build(46, 39, ladderUp, van(13, 1)), vanSx: build(46, 39, ladderUp, van(13, 0, true)),
    vanD0: build(46, 29, ladderFlat, van(3, 0)), vanD1: build(46, 29, ladderFlat, van(3, 1)), vanDx: build(46, 29, ladderFlat, van(3, 0, true)),
    cone: build(9, 13, g => map(g, 0, 0, CONE, { X: "X", C: "C" })),
    hydrant: build(12, 20, g => map(g, 0, 0, HYDRANT, { X: "X", C: "C" })),
    ac: build(24, 20, g => {
      rect(g, 0, 0, 24, 18, "X"); rect(g, 2, 2, 20, 14, "C");
      for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const d = Math.hypot(x, y); if (Math.abs(d - 5) < .8 || d < 1.2) put(g, 9 + x, 9 + y, "X"); }
      for (let x = 17; x <= 20; x += 2) rect(g, x, 4, 1, 11, "X");
      rect(g, 2, 18, 3, 2, "X"); rect(g, 19, 18, 3, 2, "X");
    }),
    horse: build(28, 22, g => { // "Road Work" sawhorse: striped board on A legs
      rect(g, 0, 0, 28, 8, "X");
      for (let y = 1; y < 7; y++) for (let x = 1; x < 27; x++) if ((x + y) % 8 >= 4) put(g, x, y, "C");
      seg(g, 5, 8, 1, 21, "X"); seg(g, 6, 8, 2, 21, "X"); seg(g, 8, 8, 12, 21, "X"); seg(g, 9, 8, 13, 21, "X");
      seg(g, 19, 8, 15, 21, "X"); seg(g, 18, 8, 14, 21, "X"); seg(g, 22, 8, 26, 21, "X"); seg(g, 21, 8, 25, 21, "X");
    }),
    beam: build(36, 8, g => { rect(g, 0, 0, 36, 8, "X"); for (let y = 1; y < 7; y++) for (let x = 1; x < 35; x++) if ((x - y + 40) % 8 >= 4) put(g, x, y, "C"); }),
    branch: build(44, 14, g => {
      seg(g, 0, 1, 20, 4, "X"); seg(g, 0, 2, 20, 5, "X"); seg(g, 20, 4, 43, 3, "X"); seg(g, 20, 5, 43, 4, "X");
      for (const [cx, cy, r] of [[7, 7, 4], [15, 9, 4], [23, 8, 5], [32, 9, 4], [39, 7, 4]]) disc(g, cx, cy, r, "X");
      for (const [x, y] of [[14, 8], [23, 7], [31, 10], [8, 6], [38, 8]]) put(g, x, y, "C");
    }),
    cloud: build(22, 6, g => map(g, 0, 0, CLOUD, { X: "X" })),
    // agent boxes: a lidded blue crate marked with its agent (Outbound arrow, AI CSR incoming call, Speed to Lead bolt)
    ...Object.fromEntries(Object.entries({
      out: ["....C...", "....CC..", "CCCCCCC.", "CCCCCCC.", "....CC..", "....C..."],
      csr: ["...CC...", "...CC...", ".CCCCCC.", "..CCCC..", "...CC...", "C......C", "CCCCCCCC"],
      lead: [".....CC.", "....CC..", "...CC...", "..CCCCC.", "....CC..", "...CC...", "..C....."],
    }).map(([k, icon]) => ["agent_" + k, build(14, 14, g => { rect(g, 0, 0, 14, 14, "n"); rect(g, 1, 1, 12, 12, "b"); rect(g, 1, 1, 12, 3, "g"); rect(g, 0, 4, 14, 1, "n");
      map(g, 3, 6, icon, { C: "c" }); })])),
    missile: build(12, 5, g => map(g, 0, 0, ["NN..........", "gNNNNNNNNN..", "ggcccccccNNN", "gNNNNNNNNN..", "NN.........."], { N: "n", c: "c", g: "g" })),
    // the boost wing: rooted on the roof, swept back, two flap frames
    wing0: build(22, 9, g => map(g, 0, 0, ["....................NN", "................NNNNcN", "............NNNNccccN.", "........NNNNccccccNN..", "....NNNNccccccccNN....",
      "..NNccccccccccNN......", ".NccccccccccNN........", "NccNccNccNNN..........", "NNNNNNNNN............."].map(r => [...r.padEnd(22, ".")].reverse().join("")), { N: "n", c: "c" })),
    wing1: build(22, 9, g => map(g, 0, 0, [".", ".", ".", "NNNNNNNNNNNNNNN.......", "NccccccccccccccNNNN...", "NNcccccccccccccccccNN.", ".NNNNcNccNccNccNNNNN..", "....NNNNNNNNNNNN......", "."]
      .map(r => [...r.padEnd(22, ".")].reverse().join("")), { N: "n", c: "c" })),
  };
  // collision boxes: a few small ones per sprite, so near misses stay fair
  const BOX = {
    S: [[1, 15, 35, 18], [36, 17, 9, 16], [4, 33, 36, 6], [6, 6, 12, 7], [18, 1, 14, 7]],
    D: [[2, 0, 32, 3], [1, 5, 35, 18], [36, 7, 9, 16], [4, 23, 36, 6]],
    cone: [[3, 0, 3, 6], [1, 6, 7, 7]], hydrant: [[3, 0, 6, 20], [0, 7, 12, 3]], ac: [[0, 0, 24, 20]],
    horse: [[0, 0, 28, 8], [2, 8, 24, 14]], beam: [[0, 0, 36, 8]], branch: [[2, 1, 40, 12]],
  };

  // sprites are rendered once per theme to small canvases, then drawn scaled with nearest-neighbour
  const cache = {};
  function img(name, theme) {
    const k = name + theme;
    if (cache[k]) return cache[k];
    const g = SP[name], c = document.createElement("canvas"), x = c.getContext("2d"), P = pal(theme);
    c.width = g.w; c.height = g.h;
    g.px.forEach((row, y) => row.forEach((ch, i) => { if (ch) { x.fillStyle = P[ch]; x.fillRect(i, y, 1, 1); } }));
    return (cache[k] = c);
  }

  // ---------- pixel font for the counter
  const FONT = { 0: ["111", "101", "101", "101", "111"], 1: ["010", "110", "010", "010", "111"], 2: ["111", "001", "111", "100", "111"], 3: ["111", "001", "111", "001", "111"],
    4: ["101", "101", "111", "001", "001"], 5: ["111", "100", "111", "001", "111"], 6: ["111", "100", "111", "101", "111"], 7: ["111", "001", "001", "001", "001"],
    8: ["111", "101", "111", "101", "111"], 9: ["111", "101", "111", "001", "111"], M: ["10001", "11011", "10101", "10001", "10001"], I: ["111", "010", "010", "010", "111"],
    H: ["101", "101", "111", "101", "101"], "+": ["000", "010", "111", "010", "000"], " ": ["0", "0", "0", "0", "0"] };
  const textW = (s, k) => [...s].reduce((a, ch) => a + (FONT[ch][0].length + 1) * k, -k);
  function text(s, x, y, k, color) {
    ctx.fillStyle = color;
    for (const ch of s) { const f = FONT[ch]; f.forEach((r, j) => [...r].forEach((b, i) => { if (b === "1") ctx.fillRect(x + i * k, y + j * k, k, k); })); x += (f[0].length + 1) * k; }
  }

  // ---------- canvas size: 150 units tall at 2px a unit (1.6 on phones), as wide as the window, sharp at any pixel ratio
  let K = 1;
  function size() {
    const w = stage.clientWidth, dpr = Math.max(1, devicePixelRatio || 1), unit = matchMedia("(max-width: 699px)").matches ? 1.6 : 2;
    W = w / unit;
    cv.width = Math.round(w * dpr); cv.height = Math.round(H * unit * dpr);
    K = cv.width / W;
    ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = false;
  }
  const snap = v => Math.round(v * K) / K;
  const draw = (name, x, y, theme, sc = 1) => { const c = img(name, theme); ctx.drawImage(c, snap(x), snap(y), c.width * sc, c.height * sc); };

  // ---------- state
  let hi = +(localStorage.getItem("avoca-van-hi") || 0), S;
  function reset() {
    S = { mode: "idle", ms: 0, speed: CFG.speed, dist: 0, y: GROUND - 39, vy: 0, jump: false, reachedMin: false, cut: false, drop: false, duck: false, down: false, up: false, alt: 0, safeUntil: 0,
          obs: [], hist: [], clouds: [{ x: 120, y: 38 }, { x: 410, y: 22 }], gx: 0, score: 0, flashUntil: 0, nightUntil: 0, night: false, crashMs: 0, crashDuck: false,
          agents: [], nextAgent: 9000, nextKind: 0, fly: false, flyEnd: 0, grace: false, power: null, bonus: 0, missiles: [], fx: [], pops: [], lastShot: 0, lines: [] };
    const q = new URLSearchParams(location.search).get("agent"); // review hook: ?agent=out|lead|csr sends that box first, early
    if (KINDS.includes(q)) { S.nextAgent = 3500; S.nextKind = KINDS.indexOf(q); }
    overEl.hidden = true; setNight(false); clearPower(); fill();
  }
  function setNight(on) {
    if (S) S.night = on;
    body.classList.toggle("vr-night", on);
    if (!S || !S.fly) msgEl.textContent = on ? "It's after hours and Avo's still answering." : "";
  }

  // ---------- the van
  function startJump() {
    if (S.jump || S.duck || S.fly) return;
    S.jump = true; S.reachedMin = false; S.cut = false; S.drop = false;
    S.vy = CFG.jumpV - S.speed / 10;
  }
  function endJump() { if (S.jump) S.cut = true; }
  function updateVan(f) {
    if (S.fly) { // agent boost: the player steers the height (hold up to climb, down to sink; on touch, hold to climb, let go to sink)
      const climb = S.up ? 1 : S.down || (TOUCH && !S.up) ? -1 : 0;
      S.alt = Math.max(4, Math.min(78, S.alt + climb * 2.4 * f));
      const to = GROUND - 39 - S.alt + 1.5 * Math.sin(S.ms / 170);
      S.y += (to - S.y) * Math.min(1, .2 * f); S.duck = false;
      if (S.ms > S.flyEnd) { // touchdown is always clean: the road under the landing gets cleared, then a beat of grace after the wheels hit
        for (const o of S.obs.slice()) if (o.x < X0 + 46 + S.speed * 34 && o.x + o.w > X0 - 8) smash(o, 5);
        S.fly = false; S.jump = true; S.vy = 0; S.reachedMin = true; S.cut = false; S.grace = true; clearPower(); setNight(S.night);
      }
      return;
    }
    if (!S.jump) { S.duck = S.down; return; }
    const g0 = GROUND - 39;
    S.y += S.vy * f * (S.drop ? CFG.dropK : 1);
    S.vy += CFG.gravity * f;
    if (S.y < g0 - CFG.minJump || S.drop) S.reachedMin = true;
    if (S.y < CFG.maxJumpY || S.drop || (S.cut && S.reachedMin)) { if (S.reachedMin && S.vy < CFG.drop) S.vy = CFG.drop; }
    if (S.y >= g0) { S.y = g0; S.jump = false; S.vy = 0; S.drop = false; S.duck = S.down; if (S.grace) S.safeUntil = S.ms + 500; S.grace = false; }
  }
  const vanRect = () => (S.duck && !S.jump ? { sp: "D", x: X0, y: GROUND - 29 } : { sp: "S", x: X0, y: S.y });

  // ---------- obstacles (Chrome's spacing: gap = width * speed + minGap * 0.6, up to 1.5x)
  const TYPES = {
    cone: { w: 9, h: 13, minGap: 120, multi: 4 }, hydrant: { w: 12, h: 20, minGap: 120 }, ac: { w: 24, h: 20, minGap: 120 }, horse: { w: 28, h: 22, minGap: 120 },
    beam: { w: 36, h: 8, minGap: 150, over: true }, branch: { w: 44, h: 14, minGap: 150, over: true },
  };
  const rnd = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  function spawn(x = W) {
    const cats = ["cone", "big"]; if (S.speed >= CFG.overheadAt) cats.push("over");
    let cat;
    for (let i = 0; i < 10; i++) { cat = cats[rnd(0, cats.length - 1)]; const h = S.hist; if (!(h.length >= 2 && h[0] === cat && h[1] === cat)) break; }
    S.hist.unshift(cat); S.hist.length = Math.min(S.hist.length, 2);
    const k = cat === "cone" ? "cone" : cat === "big" ? ["hydrant", "ac", "horse"][rnd(0, 2)] : ["beam", "branch"][rnd(0, 1)];
    const T = TYPES[k], n = T.multi && S.speed > T.multi ? rnd(1, 3) : 1, w = T.w * n + (n - 1);
    // overhead: low enough to fold the ladder for, or high enough to stay under (on touch, only the high one: no ducking there)
    const bottom = T.over ? (TOUCH || Math.random() < .4 ? GROUND - 66 : GROUND - 34) : GROUND;
    // gaps use Chrome's cactus widths (17 small, 25 large) as a floor: our cone is slimmer, and a slim gap can't be landed and re-jumped
    const minGap = Math.round(Math.max(w, (T.multi ? 17 : 25) * n) * S.speed + T.minGap * CFG.gapK);
    const o = { k, x, y: bottom - T.h, w, h: T.h, n, over: !!T.over, gap: rnd(minGap, Math.round(minGap * CFG.maxGapK)) };
    S.obs.push(o); return o;
  }
  // the road ahead is already busy before the first press: the first piece sits about halfway out, the rest at Chrome's spacing
  function fill() {
    let x = Math.max(X0 + 170, W * .5);
    while (x < W) { const o = spawn(x); x = o.x + o.w + o.gap; }
  }
  function boxes(name, x, y, n = 1, step = 0) { const out = []; for (let i = 0; i < n; i++) for (const b of BOX[name]) out.push([x + i * step + b[0], y + b[1], b[2], b[3]]); return out; }
  const hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
  function collides() {
    if (S.fly || S.grace || S.ms < S.safeUntil) return false; // flying, gliding back down after a boost, or just landed
    const v = vanRect(), vb = boxes(v.sp, v.x, v.y);
    for (const o of S.obs) {
      if (o.x > X0 + 50 || o.x + o.w < X0) continue;
      const ob = boxes(o.k, o.x, o.y, o.n, TYPES[o.k].w + 1);
      if (vb.some(a => ob.some(b => hit(a, b)))) return true;
    }
    return false;
  }

  // review hook: ?bot drives by itself (jumps the ground gear, folds the ladder for low beams) so long runs can be checked
  const BOT = new URLSearchParams(location.search).has("bot");
  function autopilot() {
    if (S.fly) return; // the player steers the flight
    const o = S.obs.find(o => o.x + o.w > X0 && (o.over || o.x > X0 + 30));
    const near = o && o.x - (X0 + 46) < S.speed * (o.over ? 6 : 11);
    S.down = !!(near && o.over && o.y + o.h > GROUND - 40);
    if (near && !o.over && !S.jump) startJump();
    const a = S.agents.find(a => a.x > X0);
    if (a && a.x - (X0 + 46) < S.speed * 9 && !S.jump && !(o && o.over && near)) startJump();
  }

  // ---------- step
  function update(dt) {
    const f = dt / (1000 / 60);
    S.ms += dt;
    if (S.mode === "intro" && introT() > INTRO.end) { S.mode = "idle"; introDone = true; }
    if (S.mode !== "run") return;
    if (BOT) autopilot();
    updateVan(f);
    if (S.speed < CFG.max) S.speed = Math.min(CFG.max, S.speed + CFG.accel * f);
    const v = S.speed * CFG.mobile * f * (S.power === "lead" ? 2.2 : 1); // Speed to Lead: turbo
    S.dist += v; S.gx = (S.gx + v) % 30;
    for (const o of S.obs) if (!o.lift) o.x -= v;
    if (S.fly) powers(f, v);
    for (const p of S.fx) { p.x += p.vx * f; p.y += p.vy * f; if (!p.trail) p.vy += .25 * f; }
    S.fx = S.fx.filter(p => S.ms < p.end && p.y < GROUND + 2);
    S.pops = S.pops.filter(p => S.ms < p.end);
    S.obs = S.obs.filter(o => o.x + o.w > -4);
    for (const c of S.clouds) c.x -= .2 * f;
    if (S.clouds[0] && S.clouds[0].x < -30) S.clouds.shift();
    const lc = S.clouds[S.clouds.length - 1];
    if (!lc || lc.x < W - rnd(100, 400)) S.clouds.push({ x: W + 10, y: rnd(14, 52) });
    // agent boxes: every 16-28 s, floating at jump height, never on top of other gear
    for (const a of S.agents) a.x -= v;
    S.agents = S.agents.filter(a => a.x > -20);
    if (S.ms > S.nextAgent && !S.fly) {
      if (!S.obs.some(o => o.x > W - 140)) { S.agents.push({ x: W, y: GROUND - 39 - 44, kind: KINDS[S.nextKind++ % KINDS.length] }); S.nextAgent = S.ms + rnd(16000, 28000); }
    }
    if (!S.fly) {
      const vr = vanRect(), vb = boxes(vr.sp, vr.x, vr.y);
      S.agents = S.agents.filter(a => { const got = vb.some(b => hit(b, [a.x, a.y, 14, 14])); if (got) boost(a.kind); return !got; });
    }
    const lastO = S.obs[S.obs.length - 1]; if (!lastO || lastO.x + lastO.w + lastO.gap < W) spawn();
    const score = Math.round(S.dist * CFG.scoreK) + S.bonus;
    if (score > S.score) {
      if (Math.floor(score / CFG.flashAt) > Math.floor(S.score / CFG.flashAt)) S.flashUntil = S.ms + 1000;
      if (Math.floor(score / CFG.nightAt) > Math.floor(S.score / CFG.nightAt)) { setNight(true); S.nightUntil = S.ms + CFG.nightMs; }
      S.score = score;
    }
    if (S.night && S.ms > S.nightUntil) setNight(false);
    if (collides()) crash();
  }
  // ---------- agent boosts: every box flies the van for six seconds, and each agent adds its own power
  const POWER = {
    out: { name: "Outbound", theme: "N", msg: "Outbound agent. Missiles armed." },          // homing missiles take out the gear ahead
    lead: { name: "Speed to Lead", theme: "B", msg: "Speed to Lead. Turbo for six seconds." },   // double speed, so the miles pile up
    csr: { name: "AI CSR", theme: "D", msg: "AI CSR. Every call gets picked up." },       // a tractor beam lifts the gear off the road
  };
  const KINDS = ["out", "lead", "csr"];
  function boost(kind) {
    S.fly = true; S.flyEnd = S.ms + 6000; S.alt = kind === "lead" ? 14 : 64; S.jump = false; S.vy = 0; S.drop = false; S.power = kind; S.lastShot = S.ms;
    body.classList.add("vr-boost", "vr-p-" + kind); msgEl.textContent = POWER[kind].msg + (TOUCH ? " Hold to climb." : " \u2191 \u2193 to fly.");
    if (agentEl) { agentEl.textContent = POWER[kind].name; fitAgent(); }
  }
  // the agent's name fills the top of the page while its boost runs (the headline steps aside)
  function fitAgent() {
    agentEl.style.fontSize = "100px";
    const w = agentEl.scrollWidth || 1;
    agentEl.style.fontSize = Math.min(innerWidth * .246, 100 * innerWidth * .86 / w) + "px";
  }
  function clearPower() {
    if (S) { S.power = null; S.missiles = []; }
    body.classList.remove("vr-boost", ...KINDS.map(k => "vr-p-" + k));
  }
  const vanBox = () => [X0, S.y + 10, 46, 29];
  function smash(o, pts = 10) { // the gear bursts into flat pixel chunks and the van banks the miles
    S.obs = S.obs.filter(x => x !== o);
    const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
    for (let i = 0; i < 22; i++) S.fx.push({ x: cx, y: cy, vx: (Math.random() - .3) * 6, vy: -1 - Math.random() * 5, s: 2 + (i % 3), c: i % 2 ? "ink" : "pop", end: S.ms + 1000 });
    S.fx.push({ ring: true, x: cx, y: cy, vx: 0, vy: 0, start: S.ms, end: S.ms + 300 });
    S.bonus += pts; S.pops.push({ x: cx - 8, y: cy - 10, t: "+" + pts, start: S.ms, end: S.ms + 700 });
  }
  function fire(target) {
    S.missiles.push({ x: X0 + 30, y: S.y + 24, vx: 7, t: target || null }); S.lastShot = S.ms;
    if (target) target.locked = true;
  }
  function powers(f, v) {
    const vb = vanBox();
    if (S.power === "out") {
      const next = S.obs.find(o => !o.locked && o.x > X0 + 30 && o.x < W - 10);
      if (next && S.ms - S.lastShot > 380) fire(next);
      for (const m of S.missiles) {
        m.vx = Math.min(16, m.vx + .6 * f); m.x += m.vx * f;
        S.fx.push({ trail: true, x: m.x - 2, y: m.y - 1 + Math.random() * 2, vx: -1, vy: 0, s: 2, end: S.ms + 220 });
        if (m.t) { const ty = m.t.y + m.t.h / 2 - 2; m.y += (ty - m.y) * Math.min(1, .18 * f); if (m.x + 22 >= m.t.x) { if (S.obs.includes(m.t)) smash(m.t); m.dead = true; } }
        else { const o = S.obs.find(o => hit([m.x, m.y - 5, 24, 10], [o.x, o.y, o.w, o.h])); if (o) { smash(o); m.dead = true; } }
      }
      S.missiles = S.missiles.filter(m => !m.dead && m.x < W + 20);
    }
    if (S.power === "csr") { // the beam reaches down and ahead; whatever it catches floats up into the van
      for (const o of S.obs) if (!o.lift && o.x < X0 + 92 && o.x + o.w > X0 - 6) o.lift = true;
      for (const o of S.obs.filter(o => o.lift)) {
        o.x += (X0 + 23 - o.w / 2 - o.x) * Math.min(1, .2 * f); o.y -= 2.6 * f;
        if (o.y + o.h < vb[1] + vb[3] + 4) smash(o);
      }
    }
    if (S.power === "lead") {
      if (Math.random() < .5 * f) S.lines.push({ x: W, y: rnd(10, GROUND - 6), w: rnd(16, 60) });
    }
    for (const l of S.lines) l.x -= v * 1.6;
    S.lines = S.lines.filter(l => l.x + l.w > 0);
    // anything left in the van's path gets rammed
    for (const o of S.obs.slice()) if (!o.lift && hit(vb, [o.x, o.y, o.w, o.h])) smash(o, 5);
  }
  function crash() {
    S.mode = "over"; S.crashMs = S.ms; S.crashDuck = S.duck && !S.jump;
    if (S.score > hi) { hi = S.score; try { localStorage.setItem("avoca-van-hi", hi); } catch (e) {} }
    setTimeout(() => { if (S.mode === "over") overEl.hidden = false; }, 700);
  }

  // ---------- intro: the headline 404 drops in block by block (CSS), then the van and the road gear roll in
  const INTRO = { hold: 1300, end: 2100 };
  let t0 = performance.now(), introDone = REDUCE;
  const introT = () => introDone ? Infinity : performance.now() - t0;
  const easeOut = t => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

  // ---------- frame
  const pad = n => String(Math.min(99999, n)).padStart(5, "0");
  function render() {
    ctx.clearRect(0, 0, W, H);
    const night = S.night && !S.fly, th = S.fly && S.power ? POWER[S.power].theme : night ? "N" : "D", dark = th !== "D", ink = dark ? C.cream : C.ink;
    ctx.globalAlpha = dark ? .5 : .55;
    for (const c of S.clouds) draw("cloud", c.x, c.y, th);
    ctx.fillStyle = ink; ctx.globalAlpha = .45; // turbo streaks
    for (const l of S.lines) ctx.fillRect(snap(l.x), snap(l.y), l.w, 1);
    ctx.globalAlpha = 1;
    // the road: a curb line, lane dashes and a little grit
    ctx.fillStyle = ink;
    ctx.fillRect(0, GROUND + 1, W, 1);
    for (let x = -S.gx; x < W; x += 30) ctx.fillRect(snap(x), GROUND + 7, 14, 1);
    for (let i = 0; i < 14; i++) { const x = ((i * 97 + 13) - S.gx * 1.0 % 600 + 1200) % 600; ctx.fillRect(snap(x), GROUND + 3 + (i % 3) * 3, 1 + (i % 2), 1); }
    const intro = S.mode === "intro", rv = intro ? easeOut((introT() - INTRO.hold) / (INTRO.end - INTRO.hold)) : 1;
    ctx.save(); ctx.translate(snap((1 - rv) * W * .6), 0); // intro: the gear slides in from the right
    for (const o of S.obs) {
      if (o.k === "beam") { ctx.fillStyle = ink; for (const cx of [o.x + 3, o.x + 32]) for (let y = 0; y < o.y; y += 3) ctx.fillRect(snap(cx), y, 1, 2); }
      for (let i = 0; i < o.n; i++) draw(o.k, o.x + i * (TYPES[o.k].w + 1), o.y, th);
    }
    ctx.restore();
    if (S.fly && S.power === "csr") { // the tractor beam: a flat, see-through wedge from the van to the road
      const bx = X0, by = S.y + 10 + 27;
      ctx.globalAlpha = .22 + .06 * (Math.floor(S.ms / 90) % 2); ctx.fillStyle = C.blue;
      ctx.beginPath(); ctx.moveTo(bx + 12, by); ctx.lineTo(bx + 34, by); ctx.lineTo(bx + 92, GROUND); ctx.lineTo(bx - 6, GROUND); ctx.fill();
      ctx.globalAlpha = 1;
    }
    for (const m of S.missiles) draw("missile", m.x, m.y - 5, th, 2);
    for (const p of S.fx) {
      if (p.ring) { const r = 6 + (S.ms - p.start) / 10; ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.strokeRect(snap(p.x - r), snap(p.y - r), 2 * r, 2 * r); continue; }
      if (p.trail) { ctx.globalAlpha = .5; ctx.fillStyle = ink; ctx.fillRect(snap(p.x), snap(p.y), p.s, p.s); ctx.globalAlpha = 1; continue; }
      ctx.fillStyle = p.c === "ink" ? ink : dark ? C.glass : C.blue; ctx.fillRect(snap(p.x), snap(p.y), p.s, p.s);
    }
    for (const p of S.pops) text(p.t, snap(p.x), snap(p.y - (S.ms - p.start) / 40), 1, ink);
    for (const a of S.agents) { // flat pixel halo that pulses (no blur)
      const r = Math.floor(S.ms / 160) % 2 ? 3 : 5, x = snap(a.x), y = snap(a.y);
      ctx.fillStyle = dark ? C.glass : C.blue; ctx.globalAlpha = .5;
      ctx.fillRect(x - r, y - r, 14 + 2 * r, 1); ctx.fillRect(x - r, y + 13 + r, 14 + 2 * r, 1); ctx.fillRect(x - r, y - r, 1, 14 + 2 * r); ctx.fillRect(x + 13 + r, y - r, 1, 14 + 2 * r);
      ctx.globalAlpha = 1; draw("agent_" + a.kind, a.x, a.y + (Math.floor(S.ms / 300) % 2), th);
    }
    ctx.save(); ctx.translate(snap(-(1 - rv) * (X0 + 60)), 0); // intro: the van drives in from the left
    // the van, with headlights after hours and hazards when it's over
    const v = S.mode === "over" ? (S.crashDuck ? { sp: "D", x: X0, y: GROUND - 29 } : { sp: "S", x: X0, y: S.y }) : S.fly ? { sp: "D", x: X0, y: S.y + 10 } : vanRect(); // flying: ladder stowed for the wing
    const spin = S.mode === "run" ? Math.floor(S.dist / 7) % 2 : intro && rv < 1 ? Math.floor(S.ms / 60) % 2 : 0;
    if (night && !S.fly) {
      const hy = v.y + (v.sp === "S" ? 25 : 15);
      ctx.globalAlpha = .2; ctx.fillStyle = C.cream;
      ctx.beginPath(); ctx.moveTo(v.x + 45, hy); ctx.lineTo(v.x + 190, hy - 14); ctx.lineTo(v.x + 190, GROUND); ctx.lineTo(v.x + 45, hy + 3); ctx.fill();
      ctx.globalAlpha = 1;
    }
    const ending = S.fly && S.flyEnd - S.ms < 1200 && Math.floor(S.ms / 120) % 2;
    draw("van" + v.sp + (S.mode === "over" ? "x" : spin), v.x, v.y, th);
    ctx.save(); ctx.translate(snap(v.x) + 10.5, snap(v.y) + (v.sp === "S" ? 13 : 3) + 3.5); ctx.scale(14 / 30, 14 / 30); // the logo on the cargo box
    ctx.fillStyle = pal(th).c; for (const p of LOGO) ctx.fill(p); ctx.restore();
    if (S.fly && !ending) draw("wing" + (Math.floor(S.ms / 110) % 2), v.x - 2, v.y - 14, th, 2);
    if (S.mode === "over" && Math.floor((S.ms - S.crashMs) / 260) % 2 === 0) {
      const oy = v.sp === "S" ? 13 : 3;
      ctx.fillStyle = C.warn; ctx.fillRect(v.x - 1, v.y + oy + 11, 2, 3); ctx.fillRect(v.x + 44, v.y + oy + 15, 2, 3); ctx.fillRect(v.x + 43, v.y + oy + 12, 2, 2);
    }
    ctx.restore();
    if (intro) return;
    // counter: HI 00320  MI 00042, flashing at every 100 (hidden until the first drive)
    if (S.mode === "idle" && !hi) return;
    const k = 2, mi = "MI " + pad(S.score), hs = hi ? "HI " + pad(hi) + "  " : "";
    const show = !(S.ms < S.flashUntil && Math.floor(S.ms / 250) % 2 === 1);
    let x = W - 8 - textW(hs + mi, k);
    if (hs) { ctx.globalAlpha = .7; text(hs, x, 8, k, ink); ctx.globalAlpha = 1; x += textW(hs, k) + k; }
    if (show) text(mi, x, 8, k, ink);
  }

  // ---------- loop, pausing when the tab is hidden or the game scrolls away
  let last = null, raf = 0, visible = true;
  function loop(now) {
    raf = 0;
    const dt = last == null ? 16.67 : Math.min(50, now - last); last = now;
    update(dt); render();
    if (visible && !document.hidden) raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf && !REDUCE && visible && !document.hidden) { last = null; raf = requestAnimationFrame(loop); } };
  document.addEventListener("visibilitychange", kick);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; kick(); }).observe(cv);

  // ---------- input: Space / Up / tap starts and jumps, Down folds the ladder
  const onControl = () => { const a = document.activeElement; return a && a.closest && a.closest("a, button, input, textarea, select"); };
  function press() {
    if (S.mode === "idle" || S.mode === "intro") { introDone = true; S.mode = "run"; S.ms = 0; body.classList.add("vr-playing"); startJump(); return; }
    if (S.mode === "run") return S.power === "out" ? fire() : startJump();
    if (S.mode === "over" && S.ms - S.crashMs > 700) { reset(); S.mode = "run"; body.classList.add("vr-playing"); }
  }
  addEventListener("keydown", e => {
    if (REDUCE) return;
    if (e.code === "Space" || e.code === "ArrowUp") {
      if (onControl() && S.mode !== "run") return;
      e.preventDefault(); S.up = true; if (!e.repeat) press();
    } else if (e.code === "ArrowDown" && S.mode === "run") {
      e.preventDefault(); S.down = true;
      if (S.jump) { S.drop = true; S.vy = 1; } else S.duck = true;
    }
  });
  addEventListener("keyup", e => {
    if (e.code === "Space" || e.code === "ArrowUp") { S.up = false; endJump(); }
    else if (e.code === "ArrowDown") { S.down = false; if (!S.jump) S.duck = false; }
  });
  cv.addEventListener("pointerdown", e => { if (REDUCE) return; e.preventDefault(); S.up = true; press(); });
  addEventListener("pointerup", () => { if (S) S.up = false; endJump(); });
  addEventListener("pointercancel", () => { if (S) S.up = false; });
  overEl.querySelector(".vr-restart").addEventListener("click", () => { if (S.mode === "over") { reset(); S.mode = "run"; } });

  // a list of the broken links people actually hit
  (window.dataLayer = window.dataLayer || []).push({ event: "not_found_view", path: location.pathname, referrer: document.referrer });

  readColors(); size(); reset(); if (!REDUCE) { S.mode = "intro"; t0 = performance.now(); } render();
  addEventListener("resize", () => { size(); render(); });
  if (!REDUCE) kick();
})();
