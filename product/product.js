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

  /* ---------------- the six scenes (440 × 400) ---------------- */
  function S0() { // Drive More Traffic: a search, an AI answer that cites you, a booking button, visits climbing
    return html`<div class="psc sc0">
      <div class="sc-search pa" style=${d(0)}><svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg><span class="ptype">ac repair near me</span><i class="caret"></i></div>
      <div class="sc-card pa" style=${d(900)}>
        <${Lab}>✦ AI Overview<//>
        <i class="ln pgrow" style=${{ "--w": "94%", ...d(1100) }}></i><i class="ln pgrow" style=${{ "--w": "82%", ...d(1200) }}></i><i class="ln pgrow" style=${{ "--w": "58%", ...d(1300) }}></i>
        <div class="cite pa" style=${d(1550)}><span class="lg">GC</span><span><b>Granite Comfort</b><small>4.9 ★ · Open now · 12 min away</small></span><span class="btn pa pop" style=${d(1900)}>Book online</span></div>
      </div>
      <div class="sc-card sc-chart pa" style=${d(1300)}>
        <div class="row"><${Lab}>Site visits · 30 days<//><b class="up">+42%</b></div>
        <svg viewBox="0 0 400 96" preserveAspectRatio="none">${[24, 48, 72].map((y) => html`<line class="gl" x1="0" x2="400" y1=${y} y2=${y} />`)}
          <${Draw} dd="M0 84 L40 80 L80 82 L120 72 L160 74 L200 60 L240 62 L280 44 L320 40 L360 24 L400 14" delay=${1500} />
          <circle class="pa pop" cx="400" cy="14" r="3.5" style=${d(2500)} /></svg>
      </div>
    </div>`;
  }
  function S1() { // Convert Every Lead: every lead source into one thread, answered in 28 seconds
    const src = ["Thumbtack", "Yelp", "Google LSA", "Angi", "Web form"];
    return html`<div class="psc sc1">
      <div class="srcs">${src.map((s, k) => html`<span class=${"src pa" + (k === 0 ? " hit" : "")} style=${d(k * 90)}><i>${s[0]}</i>${s}</span>`)}</div>
      <div class="sc-card thread pa" style=${d(500)}>
        <div class="row th-h"><span class="av">SK</span><span><b>Sharon K.</b><small>via Thumbtack · Roof leak</small></span><span class="tmr"><svg viewBox="0 0 20 20"><circle class="trk" cx="10" cy="10" r="8"/><circle class="pdraw ring" cx="10" cy="10" r="8" pathLength="1" style=${d(700)}/></svg>0:28</span></div>
        <p class="pmsg in pa" style=${d(800)}>Hi, is anyone available for a roof leak this week?</p>
        <p class="pmsg out pa" style=${d(1500)}>Hi Sharon! We can come out Thursday at 9. Does that work?</p>
        <p class="pmsg in pa" style=${d(2200)}>Perfect, see you then.</p>
        <div class="row foot pa" style=${d(2700)}><span class="pill blue">✓ Booked · Thu 9:00 AM</span><${Lab}>Replied in 28s<//></div>
      </div>
    </div>`;
  }
  function S2() { // Answer Every Call: live call, transcript, a job ticket builds itself
    const bars = Array.from({ length: 34 }, (_, k) => 4 + Math.round(rnd(k + 3) * 18));
    const rows = [["Service", "AC repair"], ["Window", "Tue · 8–10 AM"], ["Address", "4120 Oak Ln"], ["Est. value", "$640"]];
    return html`<div class="psc sc2">
      <div class="sc-card call pa" style=${d(0)}>
        <span class="av">AA</span><span><b>Alejandro A.</b><small>Mobile call · 0:42</small></span>
        <span class="wave">${bars.map((h, k) => html`<i style=${{ "--h": h + "px", "--k": k }}></i>`)}</span>
      </div>
      <div class="tx">
        <p class="pa" style=${d(400)}><${Lab}>Caller<//>My AC stopped blowing cold air this morning.</p>
        <p class="pa" style=${d(1000)}><${Lab} s=${{ color: "var(--blue)" }}>Avoca<//>I can get a tech out tomorrow between 8 and 10.</p>
      </div>
      <div class="sc-card ticket pa" style=${d(1400)}>
        <div class="row"><${Lab}>Job ticket<//><small class="mut">Creating from call</small></div>
        ${rows.map(([k, v], i) => html`<div class="tr pa" style=${d(1650 + i * 180)}><span>${k}</span><b>${v}</b></div>`)}
        <div class="row pa" style=${d(2500)}><span class="pill blue">✓ Booked</span><small class="mut">Synced to CRM</small></div>
      </div>
    </div>`;
  }
  function S3() { // Fill the Board: open slots fill from estimates, maintenance, memberships
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri"], open = [1, 4, 7, 8, 13, 16, 19, 22, 23, 27];
    const kind = ["Est", "Maint", "Mbr"];
    return html`<div class="psc sc3">
      <div class="row"><span><${Lab}>Web Scheduler · Week of Nov 24<//></span><span class="cap"><${Lab}>Capacity<//><b class="flip"><span>62%</span><span>94%</span></b></span></div>
      <div class="cal">${days.map((x) => html`<span class="dh">${x}</span>`)}
        ${Array.from({ length: 30 }, (_, k) => { const o = open.indexOf(k); return html`<i class=${o >= 0 ? "op" : "bk"} style=${o >= 0 ? d(500 + o * 170) : null}>${o >= 0 ? html`<em>${kind[o % 3]}</em>` : null}</i>`; })}
      </div>
      <div class="legend">${[["Unsold estimates", 14], ["Maintenance jobs", 22], ["Memberships", 9]].map(([n, v], k) => html`<span class="pa" style=${d(2200 + k * 120)}><i class=${"k" + k}></i>${n}<b>+${v}</b></span>`)}</div>
    </div>`;
  }
  function S4() { // Coach Your Team: every call scored, every rep compared
    const rub = [["Objection handling", 92], ["Process adherence", 98], ["Empathetic response", 95], ["Clear pricing", 88], ["Upsell opportunity", 81]];
    const reps = [["Carey", 88], ["Ellie", 94], ["Jackie", 79], ["Sonya", 91], ["Steven", 84]];
    return html`<div class="psc sc4">
      <div class="row"><span><${Lab}>Call score<//><b class="pbig">94</b></span><span class="who pa" style=${d(200)}><span class="av">ER</span><span><b>Ellie R.</b><small>CSR · Austin</small></span></span></div>
      <div class="rub">${rub.map(([n, v], k) => html`<div class="rr pa" style=${d(400 + k * 110)}><span>${n}</span><i><s class="pgrow" style=${{ "--w": v + "%", ...d(500 + k * 110) }}></s></i><b>${v}</b></div>`)}</div>
      <div class="sc-card reps pa" style=${d(1300)}><${Lab}>Team · booking rate<//>
        <div class="rp">${reps.map(([n, v], k) => html`<span class=${k === 1 ? "me" : ""}><i class="pgrowy" style=${{ "--h": (v - 60) * 2.2 + "px", ...d(1500 + k * 120) }}></i><em>${n}</em></span>`)}</div>
      </div>
    </div>`;
  }
  function S5() { // See It All: revenue by channel, one view
    const ch = [["Calls", 46], ["Leads", 27], ["Outbound", 18], ["Web", 9]];
    return html`<div class="psc sc5">
      <div class="row"><${Lab}>Revenue booked · this month<//><span class="pill">+31%</span></div>
      <b class="pbig pa" style=${d(100)}>$1.24M</b>
      <div class="split">${ch.map(([n, v], k) => html`<i class=${"pgrow c" + k} style=${{ "--w": v + "%", flexBasis: v + "%", ...d(400 + k * 140) }}></i>`)}</div>
      <div class="chl">${ch.map(([n, v], k) => html`<span class="pa" style=${d(700 + k * 100)}><i class=${"c" + k}></i>${n}<b>${v}%</b></span>`)}</div>
      <div class="sc-card sc-chart pa" style=${d(900)}>
        <div class="row"><${Lab}>Booked vs. missed<//><small class="mut">Oct – Dec</small></div>
        <svg viewBox="0 0 400 110" preserveAspectRatio="none">${[28, 56, 84].map((y) => html`<line class="gl" x1="0" x2="400" y1=${y} y2=${y} />`)}
          <${Draw} dd="M0 70 L50 66 L100 60 L150 62 L200 48 L250 40 L300 34 L350 22 L400 14" delay=${1100} />
          <${Draw} dd="M0 52 L50 58 L100 62 L150 70 L200 76 L250 84 L300 88 L350 94 L400 98" delay=${1250} cls="dash" w=${1} /></svg>
      </div>
    </div>`;
  }
  const SCENES = [S0, S1, S2, S3, S4, S5];
  const Scene = ({ k, on }) => { const C = SCENES[k]; return html`<div class=${"pd-scene" + (on ? " on" : "")} aria-hidden=${!on}><${C} /></div>`; };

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
  function City({ on }) {
    const [n, setN] = useState(1184);
    useEffect(() => { if (!on) { setN(1184); return; } const t = setInterval(() => setN((v) => v + 1 + Math.floor(Math.random() * 3)), 900); return () => clearInterval(t); }, [on]);
    return html`<div class=${"pd-city" + (on ? " on" : "")} aria-hidden=${!on}>
      <svg viewBox=${`0 0 ${W} ${H}`}>
        <polygon class="c-edge" points=${CITY.edge} />
        ${CITY.ground.map((p) => html`<polygon class="c-gr" points=${p} />`)}
        ${CITY.jobs.map((j) => html`<path class="c-rt" d=${j.d} pathLength="1" style=${{ "--k": j.k }} />`)}
        ${CITY.blds.map((b) => html`<g class=${"c-b" + (b.job >= 0 ? " job" : "")} style=${{ "--d": b.delay + "ms", "--k": b.job }}><polygon class="l" points=${b.left} /><polygon class="r" points=${b.right} /><polygon class="t" points=${b.top} /></g>`)}
        ${CITY.jobs.map((j) => html`<circle class="c-pin" cx=${j.end[0]} cy=${j.end[1]} r="3" style=${{ "--k": j.k }} />`)}
      </svg>
      <div class="c-hub" style=${{ left: CITY.hubTop[0] + "px", top: CITY.hubTop[1] + "px" }}><img src="assets/logo-icon.svg" alt="" /></div>
      <div class="c-hud"><${Lab}>Austin Metro · Live<//><b>${n.toLocaleString()}</b><small>jobs booked today, one system</small></div>
      <div class="c-hud r">${["Search", "Leads", "Calls", "Board", "Coach"].map((x, k) => html`<span style=${{ "--k": k }}><i></i>${x}</span>`)}</div>
    </div>`;
  }

  /* finale timing: the dashboard lands, then (C: the whole board shows) then the city */
  function useFinale(step, phases) {
    const [ph, setPh] = useState(0);
    useEffect(() => {
      setPh(0); if (step !== N - 1) return;
      const ts = []; let acc = 0;
      phases.forEach((ms, i) => { acc += ms; ts.push(setTimeout(() => setPh(i + 1), acc)); });
      return () => ts.forEach(clearTimeout);
    }, [step]);
    return ph;
  }

  /* ---------------- A: one product ----------------
   * 0 Drive More Traffic — scrolling in: five dots rise with parallax (centre leads, edges lag) and land on one line.
   *   Pinned: the dots slant open into frames exactly where the retro "AI sites → live stats" animation
   *   (product/sites-stats.html, from features/tab1) first shows its frames, then hand off to it. The grey box forms around it.
   * 1 Convert Every Lead — the sites fold back into dots, the dots fly up and become the lead sources (Google Guaranteed, Yelp,
   *   Thumbtack, Angi, Facebook), lines run down into "30s outreach", and the stats panel becomes the messages panel.
   * 2 Answer Every Call — the sources become the call: the five dots become the caller, two waiting callers and the two call
   *   buttons; the pill is just a background that fades in behind them; a line drops
   *   into the spinning Avoca core, the Human in the Loop blob extends out of it, and the panel becomes the call transcript.
   * 3 Fill the Board — the dots become a five-touch outbound drip (text, call, direct mail, text, call). The campaign plays
   *   through its touches on a day timeline while the totals count up; hovering a circle pauses it there to explore.
   * 4 Coach Your Team — the circles become locations (each showing its team's score); the panel shows that location's top
   *   scored call. Plays through the locations on its own; hover a circle to pause there.
   * 5 AI Operating System — the five circles drop into the Avoca core at the floor of the box; the city rises above it and
   *   Avoca lights routes up through it to the homes it books (the v1 finale, in the current fine-line style).
   * The grey box is the constant: once formed it stays, and only its inputs (top) and output panel (bottom) change. */
  const LINE = 290;
  const P = {                                   // dot/frame centres per phase (canvas px)
    open: [138, 249, 360, 471, 583].map((x) => [x, LINE]),          // sites-stats.html's spread-out frames
    hug: [192, 276, 360, 444, 528].map((x) => [x, 308]),            // …and where they end up hugged together
    leads: [[168, 120], [312, 120], [408, 120], [504, 120], [600, 120]],
    call: [[75, 91], [122, 49], [178, 140], [474, 140], [546, 140]], // waiting callers, caller, mic, end: left-to-right, so they line up with the outbound circles next
    ob: [144, 252, 360, 468, 576].map((x) => [x, 128]),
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
  const LEADS = [
    { cls: "g", html: `<span class="gw"><b style="color:#4285f4">G</b><b style="color:#ea4335">o</b><b style="color:#fbbc05">o</b><b style="color:#4285f4">g</b><b style="color:#34a853">l</b><b style="color:#ea4335">e</b></span>${SHIELD}` },
    { cls: "c", html: tagIcon("Yelp") },
    { cls: "c", html: '<i class="mk" style="-webkit-mask-image:url(assets/src-2.svg);mask-image:url(assets/src-2.svg)"></i>' },
    { cls: "c", html: '<i class="mk" style="-webkit-mask-image:url(assets/src-3.svg);mask-image:url(assets/src-3.svg)"></i>' },
    { cls: "c", html: FB },
  ];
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
  const SAY = [ // one line at a time; the caller asks for a person, and that's when Human in the Loop appears
    ["Alejandro", "My AC stopped blowing cold air this morning.", "Issue Identified", "id"],
    ["Avoca", "I can get a tech out tomorrow between 8 and 10."],
    ["Alejandro", "Can I talk to a person about pricing?"],
    ["Avoca", "Sure, connecting you with Mike now.", "Human Transfer", "hu"],
  ];
  const IC = {
    text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9.5L5 19.5V16H4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>',
    call: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 16.4v2.6a1.8 1.8 0 0 1-2 1.8 17.6 17.6 0 0 1-7.7-2.7 17.4 17.4 0 0 1-5.3-5.4 17.6 17.6 0 0 1-2.7-7.7A1.8 1.8 0 0 1 4.6 3h2.6a1.8 1.8 0 0 1 1.8 1.5c.1.9.3 1.7.6 2.5a1.8 1.8 0 0 1-.4 1.9l-1.1 1.1a14 14 0 0 0 5.3 5.3l1.1-1.1a1.8 1.8 0 0 1 1.9-.4c.8.3 1.6.5 2.5.6a1.8 1.8 0 0 1 1.5 1.8z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 7h9A4.5 4.5 0 0 1 21 11.5V18H3v-6.5A4.5 4.5 0 0 1 7.5 7z"/><path d="M7.5 7A4.5 4.5 0 0 1 12 11.5V18"/><path d="M5.5 11.5h3M15 11h3.5v2.5"/></svg>',
  };
  // the drip: one touch per dot. stats: contacted, jobs booked, revenue booked
  // the drip: one touch per dot, on a timeline. tot = campaign totals once this touch has gone out (contacted, jobs, revenue)
  // outbound quote campaign (Comfort Air, people, times + numbers in the copy are made up; step types and how people move through them are real).
  // tot = running Contacted / Jobs Booked / Revenue Booked: ends at 12,403 / 54 (0.44%, our real quote-campaign rate) / $1,970 a job
  const DRIP = [
    { k: "text", name: "Check-in Text", day: "Day 1", tot: [2480, 9, 17730] },
    { k: "call", name: "Quote Call", day: "Day 3", tot: [4960, 21, 41370] },
    { k: "mail", name: "Reminder Postcard", day: "Day 7", tot: [9920, 36, 70920] },
    { k: "text", name: "Cold-Snap Text", day: "Day 10", tot: [11160, 45, 88650] },
    { k: "call", name: "Follow-up Call", day: "Day 14", tot: [12403, 54, 106380] },
  ];
  const PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  // coaching: one location per dot. sc = team score in the circle; r = the call's scorecard; tot = calls scored, avg score, booking rate %
  const COACH = [
    { lab: "Austin", name: "Jackie R.", sc: 92, r: [92, 98, 95, 88], tot: [4218, 91, 68] },
    { lab: "Georgetown", name: "Carey L.", sc: 88, r: [86, 94, 90, 82], tot: [2904, 88, 64] },
    { lab: "Kyle", name: "Sonya P.", sc: 95, r: [96, 97, 98, 90], tot: [1876, 93, 71] },
    { lab: "San Marcos", name: "Steven K.", sc: 84, r: [80, 90, 86, 79], tot: [2311, 85, 61] },
    { lab: "Round Rock", name: "Ellie M.", sc: 90, r: [89, 95, 92, 85], tot: [3140, 90, 66] },
  ];
  const RUBRIC = ["Objection handling", "Process adherence", "Empathetic response", "Clear pricing"];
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
  // what each touch looks like in the panel
  function Touch({ i }) {
    const b = (t, cls, ms) => html`<p class=${"bub " + cls} style=${{ "--d": ms + "ms" }}>${t}</p>`;
    // Day 1: Marcus books a visit to compare the two systems on his quote
    if (i === 0) return html`<div class="tv">${b("Hi Marcus, it’s Comfort Air. Still deciding between the two systems we quoted?", "in", 150)}${b("Yeah. Can someone walk me through both?", "out", 1000)}${b("Booked: Thursday at 10 AM to compare them ✓", "in", 1800)}</div>`;
    // Day 10: Priya asks for a discount, so Avo hands her to a person (Dana)
    if (i === 3) return html`<div class="tv">${b("Hi Priya, a cold snap hits this weekend. Want your furnace in before it does?", "in", 150)}${b("Only if you can do better on the price.", "out", 1000)}${b("Let me bring in Dana, she handles pricing.", "in", 1800)}<span class="okp hand" style=${{ "--d": "2500ms" }} dangerouslySetInnerHTML=${{ __html: PEOPLE + "Handed to Dana" }}></span></div>`;
    if (i === 1 || i === 4) {
      // Day 3: Linda balks at the price, then books a financing walkthrough. Day 14: Nina got the postcard and books her install
      const who = i === 1 ? ["Linda R.", null, "LR"] : ["Nina P.", "av4"];
      const lines = i === 1 ? [["Avoca", "Hi Linda, following up on your AC replacement quote."], ["Linda", "Honestly, it’s more than I expected."], ["Avoca", "We offer financing. Want a quick walkthrough?"]]
        : [["Avoca", "Hi Nina, checking in on the furnace quote we sent."], ["Nina", "I got your postcard! Let’s book the install."]];
      return html`<div class="tv cv">
        <div class="cpill" style=${{ "--d": "100ms" }}><span class=${"cav" + (who[1] ? "" : " ini")} style=${who[1] ? { backgroundImage: `url(assets/${who[1]}.webp)` } : null}>${who[2] || ""}</span><b>${who[0]}</b><span class="ring"><i></i><i></i><i></i></span></div>
        ${lines.map(([w, t], j) => html`<p class=${"tl" + (w === "Avoca" ? " av" : "")} style=${{ "--d": 900 + j * 700 + "ms" }}><span>${w}</span>${t}</p>`)}
        <span class="okp" style=${{ "--d": 900 + lines.length * 700 + 100 + "ms" }}>${i === 1 ? "✓ Financing walkthrough booked" : "✓ Install booked"}</span></div>`;
    }
    // Day 7: the reminder postcard Nina gets
    return html`<div class="tv pv"><div class="pc">
      <div class="pc-ph"><i class="sk" style=${{ "--j": 0 }}></i></div>
      <div class="pc-tx"><i class="sk s1" style=${{ "--j": 1 }}></i><i class="sk s2" style=${{ "--j": 2 }}></i><i class="sk s3" style=${{ "--j": 3 }}></i><i class="sk s4" style=${{ "--j": 4 }}></i>
        <span class="pc-b">Comfort Air</span><b class="pc-h">Still thinking it over, Nina?</b><span class="pc-s">Your furnace quote is saved. Lock in this year’s price before the first cold snap. Call <span style=${{ whiteSpace: "nowrap" }}>(512) 555-0142</span>.</span><span class="pc-c">Book your install</span></div>
    </div></div>`;
  }
  const BOLT = '<svg viewBox="0 0 256 256" fill="currentColor"><path d="M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z"/></svg>';

  // phase for this step: dots → open → hand (step 0); hug → leads (step 1); → call (step 2+).
  // Any step can be reached from any other: the five dots always morph directly from wherever they are; leaving the live
  // sites (hand) first snaps placeholders onto the hugged frames (hug) so the morph starts from what's on screen.
  function usePhase(live, step) {
    const [ph, setPh] = useState("dots");
    useEffect(() => {
      const ts = [], at = (ms, p) => ts.push(setTimeout(() => setPh(p), ms));
      if (!live) setPh("dots");
      else if (step === 0) { setPh("open"); at(HANDOFF, "hand"); }
      else if (step === 1) { setPh((cur) => (cur === "leads" || cur === "call" ? cur : "hug")); at(60, "leads"); } // sites (or the call) morph straight into the lead bubbles
      else { const to = step === 2 ? "call" : step === 3 ? "ob" : step === 4 ? "soon" : "os"; /* Coach + AI OS parked for now ("co" / "os" kept below) */ setPh((cur) => (cur === "hand" || cur === "open" ? "hug" : cur)); at(60, to); } // straight from whatever is on screen
      return () => ts.forEach(clearTimeout);
    }, [live, Math.min(step, 5)]);
    return ph;
  }

  function VSites({ live, step }) {
    const frame = useRef(null), ph = usePhase(live, step);
    const send = (msg) => { const f = frame.current; f && f.contentWindow && f.contentWindow.postMessage(msg, "*"); };
    useEffect(() => { if (ph === "hand") send({ play: true }); else if (ph === "dots" || ph === "open") send({ reset: true }); }, [ph]);
    const pos = P[ph] || (ph === "fold" ? P.hug : P.open);
    const sc = ph === "dots" ? "" : step === 1 ? " s1" : step === 2 ? " s2" : step === 3 ? " s3" : ph === "soon" ? " s6" : step === 4 ? " s3 s4" : step >= 5 ? " s5" : "";
    const ring = ph === "ob" || ph === "co";                     // the five circles you can hover
    const D = ph === "co" ? COACH : DRIP;
    // live transcript: lines arrive one by one and stack; the box scrolls to the newest once it runs out of room
    const [said, setSaid] = useState(0), tsc = useRef(null);
    useEffect(() => { setSaid(0); if (ph !== "call") return; const ts = SAY.map((_, j) => setTimeout(() => setSaid(j + 1), 1300 + j * 1400)); return () => ts.forEach(clearTimeout); }, [ph]);
    useEffect(() => { const el = tsc.current; if (el && said) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" }); }, [said]);
    const [act, setAct] = useState(0), [hold, setHold] = useState(false);
    useEffect(() => { setAct(0); setHold(false); }, [ph]);
    // plays through on its own; hovering a circle pauses it there
    useEffect(() => { if (!ring || hold || act >= 4) return; const t = setTimeout(() => setAct((a) => a + 1), TOUCH_MS); return () => clearTimeout(t); }, [ph, hold, act]);
    const look = (i) => ph === "leads" ? ["ld " + LEADS[i].cls, LEADS[i].html] : ph === "call" ? ["cl " + CALL[i].cls, CALL[i].html]
      : ph === "ob" ? ["ob" + (i === act ? " on" : ""), IC[DRIP[i].k]]
      : ph === "co" ? ["ob co" + (i === act ? " on" : ""), `<b>${COACH[i].sc}</b>`] : ph === "os" ? ["os", CUBE[i].svg] : ph === "soon" ? ["sn", ""] : ["", ""];
    const pick = (i) => { if (ring) { setAct(i); setHold(true); } };
    const unpick = () => ring && setHold(false);
    return html`<div class=${"pdA ph-" + ph + (live ? " live" : "") + sc}>
      <div class="deck">
        ${SITES.map((s, i) => html`<div class="dw" data-i=${i} style=${{ left: pos[i][0] + "px", top: pos[i][1] + "px", zIndex: ph === "call" ? i + 1 : 10 - i }}>
          <div class=${"site " + look(i)[0]} style=${ph === "os" ? { "--i": i, "--cp0": CUBE[i].cp0, "--cp1": CUBE[i].cp1, "--cw": CUBE[i].w + "px", "--ch": CUBE[i].h + "px" } : { "--i": i }} dangerouslySetInnerHTML=${{ __html: look(i)[1] }}
            onMouseEnter=${() => pick(i)} onMouseLeave=${unpick} onClick=${() => pick(i)} onFocus=${() => pick(i)} onBlur=${unpick} tabIndex=${ring ? 0 : -1}
            role=${ring ? "button" : null} aria-label=${ring ? (D[i].name + (D[i].lab ? " · " + D[i].lab : "")) : null} aria-pressed=${ring ? String(i === act) : null}></div></div>`)}
        <span class="cpbg" aria-hidden="true"></span>
        <span class="soon">Coming soon</span>
        <iframe class="stats" ref=${frame} src="product/sites-stats.html?v=3" title="Customer sites and their live stats" loading="eager"></iframe>
      </div>
      <svg class="wires" viewBox="0 0 720 752" aria-hidden="true">
        ${[168, 312, 408, 504, 600].map((x, k) => html`<path d=${`M${x} 162 V214`} pathLength="1" style=${{ "--d": 800 + k * 50 + "ms" }} />`)}
        <path d="M168 214 H600" pathLength="1" style=${{ "--d": "1020ms" }} />
        <path d="M360 214 V254" pathLength="1" style=${{ "--d": "1200ms" }} />
        <path d="M360 304 V346" pathLength="1" style=${{ "--d": "1500ms" }} />
      </svg>
      <span class="oc"><i dangerouslySetInnerHTML=${{ __html: BOLT }}></i>30s outreach</span>
      <div class="who2"><b>Alejandro A.</b></div>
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
      <div class="days">${[0, 1, 2, 3].map((i) => html`<i class=${"lk" + (i < act ? " on" : "")} style=${{ left: P.ob[i][0] + 46 + "px", width: P.ob[i + 1][0] - P.ob[i][0] - 92 + "px", top: P.ob[i][1] + "px", "--i": i }} key=${"lk" + i}></i>`)}${D.map((d, i) => html`<span class=${i === act ? "on" : ""} style=${{ left: P.ob[i][0] + "px", "--i": i }} key=${ph + i}>${d.day || d.lab}</span>`)}</div>
      <div class="ocamp">
        <div class="cl1"><span class="pd-lab">${ph === "co" ? "Team Coaching" : "Outbound Campaign"}</span><b key=${ph + "n" + act}><i dangerouslySetInnerHTML=${{ __html: ph === "co" ? PIN : IC[DRIP[act].k] }}></i>${ph === "co" ? COACH[act].lab : DRIP[act].name}</b></div>
        <div class="cst">${(ph === "co" ? ["Calls Scored", "Avg. Score", "Booking Rate"] : ["Contacted", "Jobs Booked", "Revenue Booked"]).map((l, k) => html`<span><${Count} to=${ring ? D[act].tot[k] : 0} pre=${ph === "ob" && k === 2 ? "$" : ""} suf=${ph === "co" && k === 2 ? "%" : ""} />${l}</span>`)}</div>
        <span class="cbar"><i style=${{ width: ((act + 1) / 5) * 100 + "%" }}></i></span>
      </div>
      <div class="msgs">
        <div class="mi">
          <span class="who" style=${{ "--d": "1750ms" }}>Manager</span>
          <p class="bub in" style=${{ "--d": "1750ms" }}>Hey Sharon! Saw the request on Google for the roofing estimate.</p>
          <p class="bub out" style=${{ "--d": "2700ms" }}>Yes! Can someone come look at it this week?</p>
          <p class="bub in" style=${{ "--d": "3600ms" }}>You’re booked for Thursday at 9 AM ✓</p>
        </div>
        <div class="obx">${ph === "ob" ? html`<${Touch} i=${act} key=${"t" + act} />` : ph === "co" ? html`<${CoachCall} i=${act} key=${"c" + act} />` : null}</div>
        <div class="lg">
          <div class="lh"><b>Live transcript</b><span class="crm"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0V7ZM12 17v5"/></svg>Synced to CRM</span></div>
          <div class="tsc" ref=${tsc}>${SAY.slice(0, said).map(([who, t, tag, ic], j) => html`<p key=${j} class=${"tl one" + (who === "Avoca" ? " av" : "")}><span>${who}</span>${t}${tag ? html`<em class="ttag" dangerouslySetInnerHTML=${{ __html: (ic === "hu" ? PEOPLE : SCAN) + tag }}></em>` : null}</p>`)}</div>
        </div>
      </div>
    </div>`;
  }

  /* ---------------- B: Layers ---------------- */
  function VLayers({ step }) {
    const ph = useFinale(step, [2600]);
    const city = ph >= 1;
    return html`<div class=${"pdB" + (city ? " city" : "")} style=${{ "--n": step }}>
      <${City} on=${city} />
      <div class="iso">${LABELS.map((l, k) => html`<div class=${"ppl" + (k === step ? " cur" : k < step ? " below" : " above")} style=${{ "--i": k }}>
          <i class="pg"></i><span class="tag"><i dangerouslySetInnerHTML=${{ __html: ICONS[k] }}></i>${l}</span></div>`)}</div>
      <i class="lead"></i>
      <div class="card"><div class="ch"><span class="ic" dangerouslySetInnerHTML=${{ __html: ICONS[step] }}></span><b>${LABELS[step]}</b><${Lab}>${String(step + 1).padStart(2, "0")} / 06<//></div>
        <div class="cb">${SCENES.map((_, k) => html`<${Scene} k=${k} on=${k === step} />`)}</div></div>
    </div>`;
  }

  /* ---------------- C: Canvas ---------------- */
  const NODES = [[80, 140], [620, 140], [1160, 140], [1160, 820], [620, 820], [80, 820]];
  const BW = 1680, BH = 1360, NW = 440, NH = 400;
  function VCanvas({ step }) {
    const ph = useFinale(step, [2400, 1700]);
    const [x, y] = NODES[step];
    let s = 1.34, tx = W / 2 - s * (x + NW / 2), ty = H / 2 + 18 - s * (y + NH / 2);
    if (ph === 1) { s = .4; tx = W / 2 - s * BW / 2; ty = H / 2 - s * BH / 2; }
    if (ph === 2) { s = .05; tx = CITY.hubTop[0] - s * BW / 2; ty = CITY.hubTop[1] - 6 - s * BH / 2; }
    const edges = NODES.slice(0, -1).map(([ax, ay], k) => {
      const [bx, by] = NODES[k + 1];
      return ay === by ? `M${Math.min(ax, bx) + NW} ${ay + NH / 2} L${Math.max(ax, bx)} ${ay + NH / 2}` : `M${ax + NW / 2} ${ay + NH} L${bx + NW / 2} ${by}`;
    });
    return html`<div class=${"pdC ph" + ph}>
      <${City} on=${ph === 2} />
      <div class="board" style=${{ transform: `translate(${tx}px, ${ty}px) scale(${s})` }}>
        <svg class="wires" viewBox=${`0 0 ${BW} ${BH}`}>
          ${[...Array(15)].map((_, k) => html`<line class="bg" x1=${k * 120} x2=${k * 120} y1="0" y2=${BH} />`)}
          ${[...Array(12)].map((_, k) => html`<line class="bg" y1=${k * 120} y2=${k * 120} x1="0" x2=${BW} />`)}
          ${edges.map((e, k) => html`<path class=${"wire" + (k < step ? " done" : "") + (k === step - 1 ? " hot" : "")} d=${e} pathLength="1" />`)}
          ${edges.map((e, k) => k === step - 1 ? html`<circle class="job" r="7"><animateMotion dur="1.1s" fill="freeze" path=${e} keyPoints=${NODES[k][0] > NODES[k + 1][0] ? "1;0" : "0;1"} keyTimes="0;1" calcMode="linear" /></circle>` : null)}
        </svg>
        ${NODES.map(([nx, ny], k) => html`<div class=${"node" + (k === step ? " on" : k < step ? " past" : "")} style=${{ left: nx + "px", top: ny + "px" }}>
          <div class="nh"><span class="ic" dangerouslySetInnerHTML=${{ __html: ICONS[k] }}></span><${Lab}>${String(k + 1).padStart(2, "0")}<//><b>${TITLES[k]}</b><small>${LABELS[k]}</small></div>
          <${Scene} k=${k} on=${k === step} /></div>`)}
      </div>
    </div>`;
  }

  /* ---------------- stage + scaling + wiring ---------------- */
  const V = { a: VSites, b: VLayers, c: VCanvas };
  function ProductStage({ variant, step, live }) {
    const ref = useRef(null), [k, setK] = useState(1);
    useLayoutEffect(() => {
      const el = ref.current.parentElement;
      const fit = () => setK(Math.min(el.clientWidth / W, el.clientHeight / H) || 1);
      fit(); const ro = new ResizeObserver(fit); ro.observe(el); return () => ro.disconnect();
    }, []);
    const C = V[variant] || VSites;
    return html`<div class="pd-fit" ref=${ref}><div class="pd-cv" style=${{ transform: `translate(-50%, -50%) scale(${k})` }}><${C} step=${step} live=${live} /></div></div>`;
  }

  // toggle: Current (the v1 glass stack) | A | B | C. ?prod=stack|a|b|c, else last choice, else A.
  const KEY = "avoca-product", Q = new URLSearchParams(location.search).get("prod");
  const OK = ["stack", "a", "b", "c"];
  let variant = OK.includes(Q) ? Q : (() => { try { return OK.includes(localStorage.getItem(KEY)) ? localStorage.getItem(KEY) : "a"; } catch (e) { return "a"; } })();
  let step = (window.AvocaSys && window.AvocaSys.step >= 0) ? window.AvocaSys.step : 0;
  const root = ReactDOM.createRoot(mount);
  let live = false;
  const render = () => root.render(html`<${ProductStage} variant=${variant} step=${step} live=${live} />`);

  const ui = document.createElement("div");
  ui.className = "ab-toggle ab-prod"; ui.setAttribute("role", "group"); ui.setAttribute("aria-label", "Product section");
  ui.innerHTML = '<span class="ab-label">Product</span><button type="button" data-v="stack">Current</button><button type="button" data-v="a">A · Window</button><button type="button" data-v="b">B · Layers</button><button type="button" data-v="c">C · Canvas</button>';
  document.body.appendChild(ui);
  function apply(v) {
    variant = v; document.body.dataset.prod = v;
    ui.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.v === v)));
    try { localStorage.setItem(KEY, v); } catch (e) {}
    render(); requestAnimationFrame(() => tick && tick());
  }
  ui.addEventListener("click", (e) => { const x = e.target.closest("button"); if (x) apply(x.dataset.v); });

  const sys = window.AvocaSys;
  window.AvocaSys = { set(i) { sys && sys.set(i); if (i !== step) { step = i; render(); } }, get step() { return step; } };
  // A's opening: scroll progress from "section enters" to "pinned on Drive More Traffic" lifts the dots;
  // once pinned (phones: once the panel is mostly on screen) the frames load.
  const scroller = document.querySelector("#features .ft-scroll"), panel = document.querySelector("#features .ft-panel");
  const phone = matchMedia("(max-width: 760px)");
  let panelSeen = false;
  new IntersectionObserver(([e]) => { panelSeen = e.intersectionRatio > .6; tick(); }, { threshold: [0, .6, 1] }).observe(panel);
  let raf = 0;
  function tick() {
    raf = 0;
    if (variant !== "a") return;
    const r = scroller.getBoundingClientRect();
    const p = phone.matches ? (panelSeen ? 1 : Math.min(1, Math.max(0, (innerHeight - panel.getBoundingClientRect().top) / (innerHeight * .8))))
      : Math.min(1, Math.max(0, 1 - r.top / innerHeight));
    mount.querySelectorAll(".dw").forEach((el) => {
      const i = +el.dataset.i, q = Math.max(0, (p - .12) / .88), e = 1 - Math.pow(1 - q, 1.8 * DOT_POW[i]);
      el.style.transform = `translateY(${((1 - e) * DOT_FROM[i]).toFixed(1)}px)`;
    });
    const now = phone.matches ? panelSeen : (r.top <= 1 || step > 0);
    if (now !== live) { live = now; render(); }
  }
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  addEventListener("resize", () => { if (!raf) raf = requestAnimationFrame(tick); });
  apply(variant);
  requestAnimationFrame(tick);
})();
