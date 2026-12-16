/* Product section, React. One <ProductStage> with six interactive states (one per pillar) + a city finale.
 * The same six product scenes are shared by all three variants, so the product always looks like one system:
 *   A "Window"  — one app shell; the rail/breadcrumb switch and the scene morphs in place.
 *   B "Layers"  — fine-line isometric stack; each pillar adds a plane and its UI lifts out as a card.
 *   C "Canvas"  — one blueprint board of the whole flow; the camera flies node to node.
 * All three end the same way: zoom out until Avoca is the hub a whole city runs on.
 * Driven by the existing scroll logic: features.js calls window.AvocaSys.set(i); we wrap that.
 * Scenes are drawn at their finished state; `.on` plays the build-in (so inactive nodes on the canvas read as done). */
(() => {
  const mount = document.getElementById("prod");
  if (!mount || !window.React || !window.ReactDOM || !window.htm) return;
  const { useState, useEffect, useRef, useLayoutEffect } = React;
  const html = htm.bind(React.createElement);
  const W = 720, H = 752; // design canvas, scaled to the panel

  const items = [...document.querySelectorAll("#features .ft-item")];
  const ICONS = items.map((it) => it.querySelector(".ft-mark").innerHTML);
  const TITLES = items.map((it) => it.querySelector(".ft-title").textContent);
  const LABELS = ["Websites & SEO", "Speed to Lead", "Voice Agent", "Web Scheduler", "Coach", "Analytics"];
  const N = 6;
  const d = (ms) => ({ "--d": ms + "ms" });
  const rnd = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

  /* ---------------- shared bits ---------------- */
  const Lab = ({ children, s }) => html`<span class="pd-lab" style=${s}>${children}</span>`;
  const Draw = ({ dd, delay = 0, cls = "", w = 1.25 }) => html`<path class=${"pdraw " + cls} d=${dd} pathLength="1" style=${{ ...d(delay), strokeWidth: w }} />`;

  /* ---------------- the city: fine-line isometric, Avoca at the hub ---------------- */
  const CITY = (() => {
    const G = 11, P = 1.5, S = 24, cx = W / 2, cy = 412, hub = 5;
    const mid = (G * P - .5) / 2;
    const iso = (x, y, z = 0) => [cx + (x - mid - (y - mid)) * .866 * S, cy + (x - mid + (y - mid)) * .5 * S - z * S];
    const pts = (a) => a.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");
    const ground = [], blds = [], jobs = []; let hubGr = "";
    const JOB = [[2, 3], [8, 2], [3, 8], [9, 8], [7, 9], [1, 6], [9, 5], [5, 1], [4, 9], [6, 3]];
    for (let r = 0; r < G; r++) for (let c = 0; c < G; c++) {
      const x0 = c * P, y0 = r * P, n = r * G + c, dist = Math.hypot(c - hub, r - hub);
      if (dist > 6.1) continue;
      ground.push(pts([iso(x0, y0), iso(x0 + 1, y0), iso(x0 + 1, y0 + 1), iso(x0, y0 + 1)]));
      if (c === hub && r === hub) { hubGr = ground[ground.length - 1]; continue; }
      const isJob = JOB.some(([jc, jr]) => jc === c && jr === r), t = rnd(n);
      const tall = Math.max(.3, 2.6 - dist * .42);
      const list = isJob || t < .35 ? [[.2, .25, .6, .5, .35 + rnd(n + 1) * .15]]
        : t < .6 ? [[.08, .1, .38, .36, .3], [.55, .5, .38, .36, .36]]
        : t < .85 ? [[.15, .15, .7, .7, tall * (.6 + rnd(n + 2) * .5)]]
        : [[.1, .2, .8, .55, .28]];
      list.forEach(([bx, by, w, dd, h], q) => {
        const x = x0 + bx, y = y0 + by;
        const top = pts([iso(x, y, h), iso(x + w, y, h), iso(x + w, y + dd, h), iso(x, y + dd, h)]);
        const left = pts([iso(x, y + dd, 0), iso(x + w, y + dd, 0), iso(x + w, y + dd, h), iso(x, y + dd, h)]);
        const right = pts([iso(x + w, y, 0), iso(x + w, y + dd, 0), iso(x + w, y + dd, h), iso(x + w, y, h)]);
        blds.push({ key: n * 3 + q, z: x + y + w + dd, top, left, right, job: isJob && q === 0 ? JOB.findIndex(([jc, jr]) => jc === c && jr === r) : -1, delay: Math.round(dist * 90 + rnd(n + 7) * 140) });
      });
    }
    blds.sort((a, b) => a.z - b.z);
    // routes from the hub along the streets to each job
    const st = (k) => k * P + 1.25; // street centreline after block k
    const hubC = hub * P + .5;
    JOB.forEach(([c, r], k) => {
      const tx = c * P + .5, ty = r * P + .5, sy = st(hub), sx = c > hub ? st(c - 1) : st(c);
      const path = [iso(hubC, sy), iso(sx, sy), iso(sx, ty), iso(tx, ty)];
      jobs.push({ k, d: "M" + path.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L"), end: iso(tx, ty, .5) });
    });
    const hubTop = iso(hubC, hubC, 0);
    const edge = pts([iso(-.5, -.5), iso(G * P, -.5), iso(G * P, G * P), iso(-.5, G * P)]);
    return { ground, blds, jobs, hubTop, edge, hubGr };
  })();
  // finale city sits in the box at translate(18 -121) scale(.95); CITY_AT maps a city point into box px
  const CITY_AT = ([x, y]) => [18 + x * .95, -121 + y * .95];
  // the five dots land on booked houses 0–4 and morph into them: per house, its box in canvas px, a 12-point circle and the
  // matching 12-point silhouette (clip-path morph), and the three faces drawn inside so the dot becomes the actual cube
  const CUBE = [0, 1, 2, 3, 4].map((k) => {
    const b = CITY.blds.find((q) => q.job === k), P3 = (str) => str.split(" ").map((q) => CITY_AT(q.split(",").map(Number)));
    const all = [...P3(b.top), ...P3(b.left), ...P3(b.right)];
    const x0 = Math.min(...all.map((q) => q[0])), x1 = Math.max(...all.map((q) => q[0])), y0 = Math.min(...all.map((q) => q[1])), y1 = Math.max(...all.map((q) => q[1]));
    const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    // convex hull (monotone chain), clockwise on screen
    const pts = all.map(([x, y]) => [x, y]).sort((a, c) => a[0] - c[0] || a[1] - c[1]), cr = (o, a, c) => (a[0] - o[0]) * (c[1] - o[1]) - (a[1] - o[1]) * (c[0] - o[0]);
    const lo = [], hi = [];
    for (const q of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= .01) lo.pop(); lo.push(q); }
    for (const q of pts.slice().reverse()) { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= .01) hi.pop(); hi.push(q); }
    let hull = lo.slice(0, -1).concat(hi.slice(0, -1));
    while (hull.length < 6) hull.push(hull[hull.length - 1]);
    hull = hull.slice(0, 6);
    const ang = hull.map(([x, y]) => Math.atan2(y - cy, x - cx));
    const pc = (x, y) => (((x - x0) / w) * 100).toFixed(1) + "% " + (((y - y0) / h) * 100).toFixed(1) + "%";
    const cp1 = "polygon(" + hull.flatMap(([x, y]) => [pc(x, y), pc(x, y)]).join(",") + ")";
    const cp0 = "polygon(" + ang.flatMap((a) => [a - .2, a + .2]).map((a) => (50 + 50 * Math.cos(a)).toFixed(1) + "% " + (50 + 50 * Math.sin(a)).toFixed(1) + "%").join(",") + ")";
    const rel = (str) => P3(str).map(([x, y]) => (x - x0).toFixed(1) + "," + (y - y0).toFixed(1)).join(" ");
    const svg = `<svg class="cube" viewBox="0 0 ${w.toFixed(1)} ${h.toFixed(1)}"><polygon class="l" points="${rel(b.left)}"/><polygon class="r" points="${rel(b.right)}"/><polygon class="t" points="${rel(b.top)}"/></svg>`;
    return { pos: [cx, cy], w, h, cp0, cp1, svg };
  });
  // each house rises once the nearest of the five dots reaches it, so the dots read as splitting into the city
  const OS_D = CITY.blds.map((b) => {
    const v = b.top.split(" ").map((q) => q.split(",").map(Number)), c = [v.reduce((a, q) => a + q[0], 0) / v.length, v.reduce((a, q) => a + q[1], 0) / v.length];
    const d = Math.min(...[0, 1, 2, 3, 4].map((k) => Math.hypot(c[0] - CITY.jobs[k].end[0], c[1] - CITY.jobs[k].end[1])));
    return b.job >= 0 ? Math.round(620 + d * 1.2) : Math.round(800 + d * 2); // blue (booked) houses form from the dots first, the rest fill in fast after
  });
  /* ---------------- A: one product ----------------
   * 0 Drive More Traffic — scrolling in: five dots rise with parallax (centre leads, edges lag) and land on one line.
   *   Pinned: the dots slant open into frames exactly where the retro "AI sites → live stats" animation
   *   (product/sites-stats.html, from features/tab1) first shows its frames, then hand off to it. The grey box forms around it.
   * 1 Convert Every Lead — the sites fold back into dots, the dots fly up and become the lead sources (Google Guaranteed, Yelp,
   *   Thumbtack, Angi, Facebook), lines run down into "30s outreach", and the stats panel becomes the messages panel.
   * 2 Answer Every Call — the sources become the call: the five dots become the caller, two waiting callers and the two call
   *   buttons; the pill is just a background that fades in behind them; a line drops
   *   into the spinning Avoca core, the Human in the Loop blob extends out of it, and the panel becomes the call transcript.
   * 3 Fill the Board — four of the dots become Alejandro's own outbound follow-up (text, call, postcard, call on days 1, 3, 7, 10;
   *   the fifth fades out). It plays through its touches on a day timeline; hovering a circle pauses it there to explore.
   * 6 Do the Job (job texts, shown between the call and outbound) — the same four circles become the job day by text to
   *   Alejandro: reminder, on-the-way ETA, wrap-up (membership), happy text.
   * 4 Coach Your Team — the circles become locations (each showing its team's score); the panel shows that location's top
   *   scored call. Plays through the locations on its own; hover a circle to pause there.
   * 5 Take the Wheel — the five circles drop into the Avoca core at the floor of the box; the city rises above it and
   *   Avoca lights routes up through it to the homes it books (the v1 finale, in the current fine-line style).
   * The grey box is the constant: once formed it stays, and only its inputs (top) and output panel (bottom) change. */
  const IND = window.AVOCA_IND || null; // per-industry copy (data/ind-copy/<slug>.json, injected by build-pages.py); the homepage + HVAC keep the defaults below
  const LINE = 290;
  const P = {                                   // dot/frame centres per phase (canvas px)
    open: [138, 249, 360, 471, 583].map((x) => [x, LINE]),          // sites-stats.html's spread-out frames
    hug: [192, 276, 360, 444, 528].map((x) => [x, LINE]),           // (same line: the frames no longer drop as they hug)            // …and where they end up hugged together
    leads: [[192, 120], [318, 120], [402, 120], [486, 120], [570, 120]],
    call: [[75, 91], [122, 49], [178, 140], [474, 140], [546, 140]], // waiting callers, caller, mic, end: left-to-right, so they line up with the outbound circles next
    ob: [150, 360, 570, 570, 570].map((x) => [x, 128]),           // three touches (no Day 3, Carey Dec 11); the last two dots hide on the third
    job: [150, 360, 570, 570, 570].map((x) => [x, 128]),          // three texts (no Job Wrap-Up, Carey Dec 11), lined up with the Reminders / ETA / Happy tags
    co: [144, 252, 360, 468, 576].map((x) => [x, 128]),
    os: [0, 1, 2, 3, 4].map((k) => CUBE[k].pos),          // the five dots fly out across the city, then split into its houses
    soon: [312, 336, 360, 384, 408].map((x) => [x, 352]),           // steps 4–5 for now: the circles gather in the middle
  };
  const SITES = P.open.map(([x]) => ({ x }));
  const DOT_FROM = [520, 470, 420, 470, 520]; // how far below the line each dot starts
  const DOT_POW = [.75, 1.15, 1.7, 1.15, .75];    // parallax: higher = arrives sooner
  const HANDOFF = 700;                        // ms after pinning: the real frames take over
  const tagIcon = (name) => { const t = [...document.querySelectorAll('#features .ft-item[data-i="1"] .ft-tags span')].find((x) => x.textContent.trim() === name); return t ? t.firstElementChild.outerHTML : ""; };
  const SHIELD = '<svg viewBox="0 0 24 24"><path d="M12 2 3.5 5.2v6.1c0 5.2 3.6 9.6 8.5 10.7 4.9-1.1 8.5-5.5 8.5-10.7V5.2Z" fill="#4caf72"/><path d="m8 12.2 2.8 2.8L16.4 9.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const FB = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.6 22v-8.2h2.8l.4-3.3h-3.2V8.4c0-.9.3-1.6 1.6-1.6H17V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.5v3.3h2.8V22Z"/></svg>';
  const LEADS_D = [
    { cls: "g", html: `<span class="gw"><b style="color:#4285f4">G</b><b style="color:#ea4335">o</b><b style="color:#fbbc05">o</b><b style="color:#4285f4">g</b><b style="color:#34a853">l</b><b style="color:#ea4335">e</b></span>${SHIELD}` },
    { cls: "c", html: tagIcon("Yelp") },
    { cls: "c", html: '<i class="mk" style="-webkit-mask-image:url(assets/src-2.svg);mask-image:url(assets/src-2.svg)"></i>' },
    { cls: "c", html: '<i class="mk" style="-webkit-mask-image:url(assets/src-3.svg);mask-image:url(assets/src-3.svg)"></i>' },
    { cls: "c", html: FB },
  ];
  const GW = LEADS_D[0].html, MK = (n) => `<i class="mk" style="-webkit-mask-image:url(assets/src-${n}.svg);mask-image:url(assets/src-${n}.svg)"></i>`;
  // a source we have no logo for (Nextdoor, CARFAX, Houzz…) is an empty circle, never a stand-in logo
  const leadDot = (n) => n === "Google Guaranteed" ? { cls: "g", html: GW } : n === "Google" ? { cls: "g", html: GW.replace(SHIELD, "") } : n === "Yelp" ? { cls: "c", html: tagIcon("Yelp") }
    : n === "Thumbtack" ? { cls: "c", html: MK(2) } : n === "Angi" ? { cls: "c", html: MK(3) } : n === "Facebook" ? { cls: "c", html: FB } : { cls: "c", html: "" };
  const LEADS = IND ? [...IND.leadSources].sort((a, b) => /^Google/.test(b) - /^Google/.test(a)).map(leadDot) : LEADS_D;
  const CALL = [
    { cls: "q", html: "" },      // another call waiting
    { cls: "q sm", html: "" },   // another call waiting
    { cls: "av", html: "" },
    { cls: "bt", html: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="8.6" y="2" width="6.8" height="12.6" rx="3.4"/><path d="M5.6 11.2a6.4 6.4 0 0 0 12.8 0M12 17.6v3.6M9 21.2h6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>' },   // iOS-style mic
    { cls: "bt end", html: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 8.6c-3.9 0-7.4 1.2-9.3 3.1-.8.8-.9 2-.3 2.9l1 1.5c.5.7 1.4 1 2.2.7l2.6-.9c.7-.3 1.2-.9 1.2-1.7v-1.9c1.7-.5 3.5-.5 5.2 0v1.9c0 .8.5 1.4 1.2 1.7l2.6.9c.8.3 1.7 0 2.2-.7l1-1.5c.6-.9.5-2.1-.3-2.9-1.9-1.9-5.4-3.1-9.3-3.1z"/></svg>' },   // iOS-style end call
  ];
  const PEOPLE = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M244.8,150.4a8,8,0,0,1-11.2-1.6A51.6,51.6,0,0,0,192,128a8,8,0,0,1-7.37-4.89,8,8,0,0,1,0-6.22A8,8,0,0,1,192,112a24,24,0,1,0-23.24-30,8,8,0,1,1-15.5-4A40,40,0,1,1,219,117.51a67.94,67.94,0,0,1,27.43,21.68A8,8,0,0,1,244.8,150.4ZM190.92,212a8,8,0,1,1-13.84,8,57,57,0,0,0-98.16,0,8,8,0,1,1-13.84-8,72.06,72.06,0,0,1,33.74-29.92,48,48,0,1,1,58.36,0A72.06,72.06,0,0,1,190.92,212ZM128,176a32,32,0,1,0-32-32A32,32,0,0,0,128,176ZM72,120a8,8,0,0,0-8-8A24,24,0,1,1,87.24,82a8,8,0,1,0,15.5-4A40,40,0,1,0,37,117.51,67.94,67.94,0,0,0,9.6,139.19a8,8,0,1,0,12.8,9.61A51.6,51.6,0,0,1,64,128,8,8,0,0,0,72,120Z"/></svg>';
  // Avo (the assistant) under the city: what it noticed + what it can do about it
  const AVO = [
    ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66L20 8.7"/><path d="M20 3.5v5.2h-5.2"/></svg>', "Rehash campaign"],
    ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L18 19V5L7.5 9.5H4Z"/><path d="M7.5 14.5 9 20h2.6l-1.1-4.6"/></svg>', "Upsell opportunities"],
    ["mail", "Build a direct mail campaign"],
  ];
  const SCAN = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z"/></svg>';
  const SAY_D = [ // one line at a time; the caller asks for a person, and that's when Human in the Loop appears
    ["Alejandro", "My AC stopped blowing cold air this morning.", "Issue Identified", "id"],
    ["Avoca", "I can get a tech out tomorrow between 8 and 10."],
    ["Alejandro", "Can I talk to a person about pricing?"],
    ["Avoca", "Sure, connecting you with Mike now.", "Human Transfer", "hu"],
  ];
  const SAY = IND ? IND.call : SAY_D;
  const IC = {
    text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9.5L5 19.5V16H4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>',
    call: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 16.4v2.6a1.8 1.8 0 0 1-2 1.8 17.6 17.6 0 0 1-7.7-2.7 17.4 17.4 0 0 1-5.3-5.4 17.6 17.6 0 0 1-2.7-7.7A1.8 1.8 0 0 1 4.6 3h2.6a1.8 1.8 0 0 1 1.8 1.5c.1.9.3 1.7.6 2.5a1.8 1.8 0 0 1-.4 1.9l-1.1 1.1a14 14 0 0 0 5.3 5.3l1.1-1.1a1.8 1.8 0 0 1 1.9-.4c.8.3 1.6.5 2.5.6a1.8 1.8 0 0 1 1.5 1.8z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 7h9A4.5 4.5 0 0 1 21 11.5V18H3v-6.5A4.5 4.5 0 0 1 7.5 7z"/><path d="M7.5 7A4.5 4.5 0 0 1 12 11.5V18"/><path d="M5.5 11.5h3M15 11h3.5v2.5"/></svg>',
    prep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4.5H6.5A1.5 1.5 0 0 0 5 6v13.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H15"/><path d="M9 3h6v3H9zM8.5 11h7M8.5 14.5h7M8.5 18h4"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.3 6.2a4.8 4.8 0 0 1-6.2 6.1l-7 7a1.9 1.9 0 0 1-2.7-2.7l7-7a4.8 4.8 0 0 1 6.1-6.2l-3 3 .5 2.3 2.3.5z"/></svg>',
    opts: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="17" height="4.5" rx="1"/><rect x="3.5" y="10" width="17" height="4.5" rx="1"/><rect x="3.5" y="16" width="17" height="4" rx="1"/><path d="m15.5 12.2 1.3 1.2 2-2.3"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4M9 14.6l2.2 2.2 4-4.3"/></svg>',
    eta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.5h11v9h-11z"/><path d="M13.5 9.5h4l3.5 3.5v2.5h-7.5"/><circle cx="6.5" cy="17.5" r="1.9"/><circle cx="17" cy="17.5" r="1.9"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
    done: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="m8.3 12.3 2.5 2.5 5-5.2"/></svg>',
  };
  // Alejandro's own follow-up after the tech flagged his old AC (Comfort Air, times + numbers made up): one touch per circle
  const DRIP_D = [
    { k: "text", name: "Replacement Text", day: "Day 1" },
    { k: "mail", name: "Reminder Postcard", day: "Day 7" },
    { k: "call", name: "Follow-up Call", day: "Day 10" },
  ];
  const DRIP = IND ? IND.outbound.touches.map((t) => ({ k: t.k, name: t.name, day: t.day })) : DRIP_D;
  // the job day, by text to Alejandro (Comfort Air; times made up): reminder, on-the-way ETA, happy text
  const FIELD_D = [
    { k: "cal", name: "Appointment Reminder", day: "Day before" },
    { k: "eta", name: "On-the-Way Text", day: "8:15 AM" },
    { k: "star", name: "Happy Text", day: "2:00 PM" },
  ];
  const FIELD = IND ? IND.job.texts.map((t) => ({ k: t.k, name: t.name, day: t.day })) : FIELD_D;
  const CONVERT_D = [["Hey Alejandro! Saw your request on Google for an AC tune-up.", "in"], ["Yes! Can someone come look at it this week?", "out"], ["You’re booked for Thursday at 9 AM ✓", "in"]];
  const ME = { name: IND ? IND.customer : "Alejandro A.", img: "assets/av3.webp" };
  const OBSTATUS = IND ? IND.outbound.status : "Due for a new AC", JOBSTATUS = IND ? IND.job.status : "AC repair with Dave, your tech";
  const PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  // coaching: one location per dot. sc = team score in the circle; r = the call's scorecard; tot = calls scored, avg score, booking rate %
  const COACH_D = [
    { lab: "Austin", name: "Jackie R.", sc: 92, r: [92, 98, 95, 88], tot: [4218, 91, 68] },
    { lab: "Georgetown", name: "Carey L.", sc: 88, r: [86, 94, 90, 82], tot: [2904, 88, 64] },
    { lab: "Kyle", name: "Sonya P.", sc: 95, r: [96, 97, 98, 90], tot: [1876, 93, 71] },
    { lab: "San Marcos", name: "Steven K.", sc: 84, r: [80, 90, 86, 79], tot: [2311, 85, 61] },
    { lab: "Round Rock", name: "Ellie M.", sc: 90, r: [89, 95, 92, 85], tot: [3140, 90, 66] },
  ];
  const COACH = IND ? IND.coach.locations : COACH_D;
  const RUBRIC_D = ["Objection handling", "Process adherence", "Empathetic response", "Clear pricing"];
  const RUBRIC = IND ? IND.coach.rubric : RUBRIC_D;
  function CoachCall({ i }) {
    const c = COACH[i];
    return html`<div class="tv cov">
      <div class="coh"><span class="lav2">${c.name.split(" ").map((w) => w[0]).join("")}</span><span class="cnm"><b>${c.name}</b><small>Top call this week</small></span><b class="csc">${c.sc}</b></div>
      <p class="cq" style=${{ "--d": "250ms" }}>“Yeah, the unit is pretty old.”<span class="flag">Upsell opportunity</span></p>
      <div class="rub2">${RUBRIC.map((n, k) => html`<div class="rr2" style=${{ "--d": 500 + k * 120 + "ms" }}><span>${n}</span><i><s style=${{ width: c.r[k] + "%" }}></s></i><b>${c.r[k]}</b></div>`)}</div>
    </div>`;
  }
  const TOUCH_MS = 3800; // each touch plays, then the campaign moves on (hovering a circle pauses it)
  function Count({ to, pre = "", suf = "" }) { // counts up (or down) from wherever it was, ease-out
    const [v, setV] = useState(0), from = useRef(0);
    useEffect(() => {
      const a = from.current, t0 = performance.now(); let raf;
      const tick = (now) => { const p = Math.min(1, (now - t0) / 1100), e = 1 - Math.pow(1 - p, 3), x = a + (to - a) * e;
        setV(x); from.current = x; if (p < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
    }, [to]);
    return html`<b>${pre}${Math.round(v).toLocaleString("en-US")}${suf}</b>`;
  }
  // what each touch looks like in the panel: every one is Alejandro, months after the repair, about the new system
  const bubs = (rows) => rows.map(([t, cls, ms]) => html`<p class=${"bub " + cls} style=${{ "--d": ms + "ms" }}>${t}</p>`);
  const talk = (lines, ok) => html`<div class="tv cv">
    ${lines.map(([w, t], j) => html`<p class=${"tl" + (w === "Avoca" || w === "Avo" ? " av" : "")} style=${{ "--d": 200 + j * 700 + "ms" }}><span>${w}</span>${t}</p>`)}
    ${ok ? html`<span class="okp" style=${{ "--d": 200 + lines.length * 700 + 100 + "ms" }}>${ok}</span>` : null}</div>`;
  const PC = IND ? IND.outbound.touches.find((t) => t.postcard).postcard : { brand: "Comfort Air", headline: "Still thinking it over, Alejandro?", body: "Your AC quote is saved. Lock in this year’s price before summer.", phone: "(512) 555-0142", cta: "Book your install" };
  const BUB_MS = [150, 1000, 1800];
  function Touch({ i }) {
    if (IND) { const t = IND.outbound.touches[i]; // trade copy: a text thread, a call, or the postcard (below)
      if (t.bubbles) return html`<div class="tv">${bubs(t.bubbles.map(([x, c], j) => [x, c, BUB_MS[j]]))}</div>`;
      if (t.talk) return talk(t.talk, t.result); }
    // Day 1: the tech flagged his AC on the repair, so the follow-up starts there
    if (i === 0) return html`<div class="tv">${bubs([["Hi Alejandro, it’s Comfort Air. Dave noted your AC is near the end of its life. Want a quote on a new one?", "in", 150], ["Sure, what would that run?", "out", 1000], ["Sent you three options, starting at $8,900 ✓", "in", 1800]])}</div>`;
    // Day 10: the postcard did its job, and he books the install
    if (i === 2) return talk([["Avoca", "Hi Alejandro, checking in on the AC quote we sent."], ["Alejandro", "Good timing. Your postcard’s been on my fridge all week."],
      ["Avoca", "Glad it made the cut! Want it in before summer?"], ["Alejandro", "Yes please. Does Friday morning work?"],
      ["Avoca", "You’re set for Friday at 8 AM. Dave will text when he’s on his way."]], "✓ New system booked · Fri 8 AM");
    // Day 7: the reminder postcard he gets
    return html`<div class="tv pv"><div class="pc">
      <div class="pc-ph"><i class="sk" style=${{ "--j": 0 }}></i></div>
      <div class="pc-tx"><i class="sk s1" style=${{ "--j": 1 }}></i><i class="sk s2" style=${{ "--j": 2 }}></i><i class="sk s3" style=${{ "--j": 3 }}></i><i class="sk s4" style=${{ "--j": 4 }}></i>
        <span class="pc-b">${PC.brand}</span><b class="pc-h">${PC.headline}</b><span class="pc-s">${PC.body} Call <span style=${{ whiteSpace: "nowrap" }}>${PC.phone}</span>.</span><span class="pc-c">${PC.cta}</span></div>
    </div></div>`;
  }
  // the job day: Comfort Air's texts to Alejandro (business on the left, his replies on the right)
  function JobStep({ i }) {
    if (IND) { const t = IND.job.texts[i];
      return html`<div class="tv fv">${bubs(t.bubbles.map(([x, c], j) => [x, c, BUB_MS[j]]))}<span class="okp" style=${{ "--d": (t.bubbles.length > 2 ? 2500 : 1700) + "ms" }}>${t.badge}</span></div>`; }
    if (i === 0) return html`<div class="tv fv">${bubs([["Hi Alejandro, it’s Comfort Air. Reminder: Dave will be there tomorrow between 8 and 10 AM to fix your AC.", "in", 150], ["Perfect, see you then.", "out", 1000]])}<span class="okp" style=${{ "--d": "1700ms" }}>✓ Appointment confirmed</span></div>`;
    if (i === 1) return html`<div class="tv fv">${bubs([["Good morning Alejandro! Dave is on his way and will be there in about 15 minutes.", "in", 150], ["Great, I’ll leave the gate open.", "out", 1000]])}<span class="okp" style=${{ "--d": "1700ms" }}>ETA 8:30 AM</span></div>`;
    return html`<div class="tv fv">${bubs([["Thanks for choosing Comfort Air! How did Dave do today?", "in", 150], ["He was great. Quick, and he explained everything.", "out", 1000], ["So glad to hear it! Would you leave us a quick review?", "in", 1800]])}<span class="okp" style=${{ "--d": "2500ms" }}>★★★★★ New 5-star review</span></div>`;
  }
  const BOLT = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z"/></svg>';

  // phase for this step: dots → open → hand (step 0); hug → leads (step 1); → call (step 2+).
  // Any step can be reached from any other: the five dots always morph directly from wherever they are; leaving the live
  // sites (hand) first snaps placeholders onto the hugged frames (hug) so the morph starts from what's on screen.
  // (Dec 15) Esteban: the timed homepage list (desktop) skips the dots intro: it opens with the box already built ("open"),
  // and plays once the panel is on screen instead of following the scroll
  const BOXED = () => !!document.querySelector("#features.ft-timed") && !matchMedia("(max-width: 760px)").matches;
  const PH_OF = (step) => step === 0 ? "open" : step === 1 ? "leads" : step === 2 ? "call" : step === 3 ? "ob" : step === 6 ? "job" : step === 4 ? "soon" : "os";
  function usePhase(live, step, direct) {
    // (Dec 14) direct (phones, one stage per step): start already in this step's layout, so nothing morphs in from the dots
    const [ph, setPh] = useState(direct ? (step === 0 ? "hand" : PH_OF(step)) : BOXED() ? "open" : "dots"); // (Dec 15) phones: step 0 opens on its filled pages, never the wireframe panes
    useEffect(() => {
      const ts = [], at = (ms, p) => ts.push(setTimeout(() => setPh(p), ms));
      if (direct) return () => ts.forEach(clearTimeout); // step 0 hands off once its sites frame has loaded (VSites)
      if (!live) setPh(BOXED() ? "open" : "dots");
      else if (step === 0) { setPh("open"); at(HANDOFF, "hand"); }
      else if (step === 1) { setPh((cur) => (cur === "leads" || cur === "call" ? cur : "hug")); at(60, "leads"); } // sites (or the call) morph straight into the lead bubbles
      else { const to = step === 2 ? "call" : step === 3 ? "ob" : step === 6 ? "job" : step === 4 ? "soon" : "os"; /* Coach + AI OS parked for now ("co" / "os" kept below) */ setPh((cur) => (cur === "hand" || cur === "open" ? "hug" : cur)); at(60, to); } // straight from whatever is on screen
      return () => ts.forEach(clearTimeout);
    }, [live, step]);
    return [ph, setPh];
  }

  function VSites({ live, step, direct }) {
    const frame = useRef(null), [ph, setPh] = usePhase(live, step, direct), [loaded, setLoaded] = useState(false);
    // (Dec 14) phones: the frame swap waits for the sites iframe, so it never shows half-loaded and then restarts
    useEffect(() => { if (!direct || step !== 0 || !loaded) return; const t = setTimeout(() => send({ play: true, filled: true }), 150); return () => clearTimeout(t); }, [loaded]);
    const send = (msg) => { const f = frame.current; f && f.contentWindow && f.contentWindow.postMessage(msg, "*"); };
    useEffect(() => { if (ph === "hand") send({ play: true }); else if (ph === "dots" || ph === "open") send({ reset: true }); }, [ph]);
    const pos = P[ph] || (ph === "fold" ? P.hug : P.open);
    const sc = ph === "dots" ? "" : step === 1 ? " s1" : step === 2 ? " s2" : step === 3 || step === 6 ? " s3" : ph === "soon" ? " s6" : step === 4 ? " s3 s4" : step === 5 ? " s5" : "";
    const ring = ph === "ob" || ph === "co" || ph === "job";     // the circles you can hover
    const D = ph === "co" ? COACH : ph === "job" ? FIELD : DRIP, last = D.length - 1, R = ph === "ob" ? P.ob : P.job; // where the day labels + links sit
    // live transcript: lines arrive one by one and stack; the box scrolls to the newest once it runs out of room
    const [said, setSaid] = useState(0), tsc = useRef(null);
    useEffect(() => { setSaid(0); if (ph !== "call") return; const ts = SAY.map((_, j) => setTimeout(() => setSaid(j + 1), 1300 + j * 1400)); return () => ts.forEach(clearTimeout); }, [ph]);
    useEffect(() => { const el = tsc.current; if (el && said) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" }); }, [said]);
    const [act, setAct] = useState(0), [hold, setHold] = useState(false);
    useEffect(() => { setAct(0); setHold(false); }, [ph]);
    // plays through on its own; hovering a circle pauses it there
    useEffect(() => { if (!ring || hold || act >= last) return; const t = setTimeout(() => setAct((a) => a + 1), TOUCH_MS); return () => clearTimeout(t); }, [ph, hold, act]);
    const look = (i) => ph === "leads" ? ["ld " + LEADS[i].cls, LEADS[i].html] : ph === "call" ? ["cl " + CALL[i].cls, CALL[i].html]
      : ph === "ob" || ph === "job" ? (i > last ? ["ob x", ""] : ["ob" + (i === act ? " on" : ""), IC[D[i].k]])
      : ph === "co" ? ["ob co" + (i === act ? " on" : ""), `<b>${COACH[i].sc}</b>`] : ph === "os" ? ["os", CUBE[i].svg] : ph === "soon" ? ["sn", ""] : ["", ""];
    const pick = (i) => { if (ring && i <= last) { setAct(i); setHold(true); } };
    const unpick = () => ring && setHold(false);
    return html`<div class=${"pdA ph-" + ph + (live ? " live" : "") + (loaded ? " ld" : "") + sc}>
      <div class="deck">
        ${SITES.map((s, i) => html`<div class="dw" data-i=${i} style=${{ left: pos[i][0] + "px", top: pos[i][1] + "px", zIndex: ph === "call" ? i + 1 : 10 - i }}>
          <div class=${"site " + look(i)[0]} style=${ph === "os" ? { "--i": i, "--cp0": CUBE[i].cp0, "--cp1": CUBE[i].cp1, "--cw": CUBE[i].w + "px", "--ch": CUBE[i].h + "px" } : { "--i": i }} dangerouslySetInnerHTML=${{ __html: look(i)[1] }}
            onMouseEnter=${() => pick(i)} onMouseLeave=${unpick} onClick=${() => pick(i)} onFocus=${() => pick(i)} onBlur=${unpick} tabIndex=${ring && i <= last ? 0 : -1}
            role=${ring && i <= last ? "button" : null} aria-label=${ring && i <= last ? (D[i].name + (D[i].lab ? " · " + D[i].lab : "")) : null} aria-pressed=${ring && i <= last ? String(i === act) : null}></div></div>`)}
        <span class="cpbg" aria-hidden="true"></span>
        <span class="soon">Coming soon</span>
        <iframe class="stats" ref=${frame} src="product/sites-stats.html?v=8" title="Customer landing pages" loading="eager" onLoad=${() => setLoaded(true)}></iframe>
      </div>
      <svg class="wires" viewBox="0 0 720 752" aria-hidden="true">
        ${[192, 318, 402, 486, 570].map((x, k) => html`<path d=${`M${x} 156 V214`} pathLength="1" style=${{ "--d": 800 + k * 50 + "ms" }} />`)}
        <path d="M192 214 H570" pathLength="1" style=${{ "--d": "1020ms" }} />
        <path d="M360 214 V254" pathLength="1" style=${{ "--d": "1200ms" }} />
        <path d="M360 304 V346" pathLength="1" style=${{ "--d": "1500ms" }} />
      </svg>
      <span class="oc"><i dangerouslySetInnerHTML=${{ __html: BOLT }}></i>30s outreach</span>
      <div class="who2"><b>${ME.name}</b></div>
      <svg class="wires2" viewBox="0 0 720 752" aria-hidden="true"><path d="M360 190 V237" pathLength="1" style=${{ "--d": "700ms" }} /><path d="M360 353 V400" pathLength="1" style=${{ "--d": "1250ms" }} /></svg>
      <div class="core">
        <div class="blob"><svg viewBox="0 0 172 116"><path d="M82.5 5.4 C98.8 13 112 20 130 20 L134 20 A38 38 0 0 1 134 96 L130 96 C112 96 98.8 103 82.5 110.6 A58 58 0 1 1 82.5 5.4 Z" /></svg><i dangerouslySetInnerHTML=${{ __html: PEOPLE }}></i></div>
        <span class="orb"><img src="assets/avoca-spin.svg" alt="" /></span>
      </div>
      <div class="hitl"><b>Human in the Loop</b><small>Fallback for complex calls</small></div>
      <div class=${"pd-city osc" + (ph === "os" ? " on" : "")} aria-hidden="true">
        <svg viewBox="0 0 720 752"><path class="beam" d=${"M360 508 V" + CITY_AT(CITY.hubTop)[1].toFixed(1)} pathLength="1" />
          <g transform="translate(18 -121) scale(.95)">
            <polygon class="c-edge" points=${CITY.edge} />
            ${CITY.ground.map((pt) => html`<polygon class="c-gr" points=${pt} />`)}
            <polygon class="c-hubg" points=${CITY.hubGr} />
            ${CITY.jobs.map((j) => html`<path class="c-rt" d=${j.d} pathLength="1" style=${{ "--k": j.k }} />`)}
            ${CITY.blds.map((b, n) => html`<g class=${"c-b" + (b.job >= 0 ? " job" : "") + (b.job >= 0 && b.job < 5 ? " lead" : "")} style=${{ "--d": OS_D[n] + "ms", "--k": b.job }}><polygon class="l" points=${b.left} /><polygon class="r" points=${b.right} /><polygon class="t" points=${b.top} /></g>`)}
            ${CITY.jobs.map((j) => html`<circle class="c-pin" cx=${j.end[0]} cy=${j.end[1]} r="3" style=${{ "--k": j.k }} />`)}
          </g></svg>
      </div>
      <div class="avo">
        <div class="avo-h"><i class="avo-mk"></i><b>Your board looks thin next week</b><i class="caret"></i></div>
        <ul class="avo-l">${AVO.map(([ic, t], j) => html`<li style=${{ "--j": j }}><span dangerouslySetInnerHTML=${{ __html: IC[ic] || ic }}></span>${t}</li>`)}</ul>
      </div>
      <div class="days">${D.slice(1).map((_, i) => html`<i class=${"lk" + (i < act ? " on" : "")} style=${{ left: R[i][0] + 30 + "px", width: R[i + 1][0] - R[i][0] - 60 + "px", top: R[i][1] + "px", "--i": i }} key=${"lk" + i}></i>`)}${D.map((d, i) => html`<span class=${i === act ? "on" : ""} style=${{ left: R[i][0] + "px", "--i": i }} key=${ph + i}>${d.day || d.lab}</span>`)}</div>
      <div class="ocamp">
        <div class="cl1"><span class="pd-lab">${ph === "co" ? "Team Coaching" : ph === "job" ? "Job Texts" : "Outbound Campaign"}</span><b key=${ph + "n" + act}><i dangerouslySetInnerHTML=${{ __html: ph === "co" ? PIN : IC[(D[act] || D[0]).k] }}></i>${ph === "co" ? COACH[act].lab : (D[act] || D[0]).name}</b></div>
        ${ph === "co" ? html`<div class="cst">${["Calls Scored", "Avg. Score", "Booking Rate"].map((l, k) => html`<span><${Count} to=${COACH[act].tot[k]} suf=${k === 2 ? "%" : ""} />${l}</span>`)}</div>`
          : html`<div class="ome"><span class="ome-f"><img src=${ME.img} alt="" /></span><span class="ome-t"><b>${ME.name}</b><small>${ph === "job" ? JOBSTATUS : OBSTATUS}</small></span></div>`}
      </div>
      <div class="msgs">
        <div class="mi">
          <span class="who" style=${{ "--d": "1750ms" }}>Manager</span>
          ${(IND ? IND.convert : CONVERT_D).map(([t, c], j) => html`<p class=${"bub " + c} style=${{ "--d": [1750, 2700, 3600][j] + "ms" }}>${t}</p>`)}
        </div>
        <div class="obx">${ph === "ob" ? html`<${Touch} i=${act} key=${"t" + act} />` : ph === "job" ? html`<${JobStep} i=${act} key=${"j" + act} />` : ph === "co" ? html`<${CoachCall} i=${act} key=${"c" + act} />` : null}</div>
        <div class="lg">
          <div class="lh"><b>Live transcript</b><span class="crm"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0V7ZM12 17v5"/></svg>Synced to CRM</span></div>
          <div class="tsc" ref=${tsc}>${SAY.slice(0, said).map(([who, t, tag, ic], j) => html`<p key=${j} class=${"tl one" + (who === "Avoca" ? " av" : "")}><span>${who}</span>${t}${tag ? html`<em class="ttag" dangerouslySetInnerHTML=${{ __html: (ic === "hu" ? PEOPLE : SCAN) + tag }}></em>` : null}</p>`)}</div>
        </div>
      </div>
    </div>`;
  }

  /* ---------------- stage + scaling + wiring ---------------- */
  function ProductStage({ variant, step, live, direct }) {
    const ref = useRef(null), [k, setK] = useState(1);
    useLayoutEffect(() => {
      const el = ref.current.parentElement;
      const fit = () => {
        const k = Math.min(el.clientWidth / W, el.clientHeight / H) || 1; setK(k);
        // keep the link under the box flush with the box's right edge (the scaled box is centred in the panel)
        const c = document.querySelector("#features .ft-cta"); if (c) c.style.right = Math.max(0, (el.clientWidth - W * k) / 2) + "px";
      };
      fit(); const ro = new ResizeObserver(fit); ro.observe(el); return () => ro.disconnect();
    }, []);
    return html`<div class="pd-fit" ref=${ref}><div class="pd-cv" style=${{ transform: `translate(-50%, -50%) scale(${k})` }}><${VSites} step=${step} live=${live} direct=${direct} /></div></div>`;
  }

  // the product section is variant A ("Window") only; the A/B toggle and variants B/C are gone
  const variant = "a";
  document.body.dataset.prod = "a";
  let step = (window.AvocaSys && window.AvocaSys.step >= 0) ? window.AvocaSys.step : 0;
  const root = ReactDOM.createRoot(mount);
  let live = false;
  const render = () => root.render(html`<${ProductStage} variant=${variant} step=${step} live=${live} />`);

  // the link under the box: one witty line per product, pointing at that product's page (hrefs are placeholders until the pages exist)
  const CTA = [
    ["Be the answer, not a search result", "#website"],      // Drive More Traffic → Website / AEO
    ["Beat everyone to the reply", "#speed-to-lead"],          // Convert Every Lead → Speed to Lead
    ["Let it ring. We’ve got it", "#inbound"],                 // Answer Every Call → Inbound
    ["Turn slow days into booked ones", "#outbound"],          // Fill the Board → Outbound
    ["Clone your best rep’s calls", "#analytics-coach"],       // Coach Your Team → Analytics & Coach
    ["Ask Avo what changed", "#avo"],                          // Take the Wheel → Avo
    ["Every job, texted start to finish", "#outbound"],        // Do the Job → job texts
  ];
  const cta = document.querySelector("#features .ft-cta"), ctaT = cta && cta.querySelector("span");
  let ctaAt = 0, ctaTimer = 0;
  function setCta(i) {
    if (!cta || !CTA[i] || i === ctaAt) return; ctaAt = i;
    cta.classList.add("swap"); clearTimeout(ctaTimer);
    ctaTimer = setTimeout(() => { ctaT.textContent = CTA[i][0]; cta.href = CTA[i][1]; cta.classList.remove("swap"); }, 180);
  }
  if (cta) cta.href = CTA[0][1];
  const sys = window.AvocaSys;
  window.AvocaSys = { set(i) { sys && sys.set(i === 6 ? 2 : i); setCta(i); if (i !== step) { step = i; render(); } }, get step() { return step; } };
  // A's opening: scroll progress from "section enters" to "pinned on Drive More Traffic" lifts the dots;
  // once pinned (phones: once the panel is mostly on screen) the frames load.
  const scroller = document.querySelector("#features .ft-scroll"), panel = document.querySelector("#features .ft-panel");
  const phone = matchMedia("(max-width: 760px)");
  let panelSeen = false;
  let panelIn = false; // (Dec 15) timed desktop list: starts once a third of the panel is on screen, and stays started
  new IntersectionObserver(([e]) => { panelSeen = e.intersectionRatio > .6; if (e.intersectionRatio > .3) panelIn = true; tick(); }, { threshold: [0, .3, .6, 1] }).observe(panel);
  let raf = 0;
  function tick() {
    raf = 0;
    if (variant !== "a") return;
    const r = scroller.getBoundingClientRect();
    const byView = phone.matches || !!scroller.closest(".ft-timed");  // (Dec 11) timed homepage list: no pin, so start when the panel is on screen
    const p = BOXED() ? 1 : byView ? (panelSeen ? 1 : Math.min(1, Math.max(0, (innerHeight - panel.getBoundingClientRect().top) / (innerHeight * .8))))
      : Math.min(1, Math.max(0, 1 - r.top / innerHeight));
    mount.querySelectorAll(".dw").forEach((el) => {
      const i = +el.dataset.i, q = Math.max(0, (p - .12) / .88), e = 1 - Math.pow(1 - q, 1.8 * DOT_POW[i]);
      el.style.transform = `translateY(${((1 - e) * DOT_FROM[i]).toFixed(1)}px)`;
    });
    const now = BOXED() ? (panelIn || step > 0) : byView ? (panelSeen || step > 0) : (r.top <= 1 || step > 0);
    if (now !== live) { live = now; render(); }
  }
  // (Dec 14) phones: no sticky panel. Each visible step gets its own stage, fixed to that step's moment, and plays while it's on screen
  if (phone.matches) {
    [...document.querySelectorAll("#features .ft-item:not([hidden])")].forEach((it) => {
      const st = +(it.dataset.sys || it.dataset.i), box = document.createElement("div"), m = document.createElement("div");
      box.className = "ft-mpanel"; box.setAttribute("aria-hidden", "true"); m.className = "pd-m"; box.appendChild(m); it.appendChild(box);
      const tg = it.querySelector(".ft-tags"); if (tg) box.after(tg); // (Dec 14) tags at the bottom, under the moment
      // mounted the first time it's mostly on screen, already in its final layout: only this step's own content plays
      const io = new IntersectionObserver(([e]) => {
        if (e.intersectionRatio < .35) return; io.disconnect();
        ReactDOM.createRoot(m).render(html`<${ProductStage} variant=${variant} step=${st} live=${true} direct=${true} />`);
      }, { threshold: [0, .35, .7] });
      io.observe(box);
    });
  }
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  addEventListener("resize", () => { if (!raf) raf = requestAnimationFrame(tick); });
  render();
  requestAnimationFrame(tick);
})();
