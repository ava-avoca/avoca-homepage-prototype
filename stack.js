/* v1 product section: the products as glass slabs that stack into one platform (Legora aOS-style).
 * Static blocks, no busy UI: each product is a slab; scrolling to a product drops its slab onto the stack.
 * window.AvocaSys.set(i) shows slabs 0…i; slab i is the lifted, highlighted one. Top of funnel sits at the bottom. */
(() => {
  const root = document.getElementById("sys");
  const items = [...document.querySelectorAll("#features .ft-item")];
  const N = items.length;
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const slabs = items.map((it, i) => ({ title: it.dataset.key || it.querySelector(".ft-title").textContent, icon: it.querySelector(".ft-mark").innerHTML }));

  const rnd = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
  // one real product moment per slab (illustrative data), based on the original feature animations
  const PHONE = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 11.6v2a1.3 1.3 0 0 1-1.4 1.3 13 13 0 0 1-5.7-2 12.8 12.8 0 0 1-3.9-4A13 13 0 0 1 1.5 3.2 1.3 1.3 0 0 1 2.8 1.8h2a1.3 1.3 0 0 1 1.3 1.1c.1.6.2 1.3.5 1.9a1.3 1.3 0 0 1-.3 1.4l-.8.8a10.4 10.4 0 0 0 3.9 3.9l.8-.8a1.3 1.3 0 0 1 1.4-.3c.6.2 1.3.4 1.9.5a1.3 1.3 0 0 1 1.1 1.3z"/></svg>';
  // small product header on each card
  const LABEL = { "Drive More Traffic": "Websites & SEO", "Convert Every Lead": "Speed to Lead", "Answer Every Call": "Responder",
    "Fill the Board": "Web Scheduler", "Coach Your Team": "Coach", "Take the Wheel": "Analytics" };
  const MOMENT = {
    // Drive More Traffic: a site's "Book online" button is generated through a ripple of pixels, then a cursor clicks it
    "Drive More Traffic": `<div class="gx">
        <div class="gx-site"><i class="gx-l w1"></i><i class="gx-l w2"></i><i class="gx-l w3"></i></div>
        <div class="gx-btn"><span class="gx-px">${Array.from({ length: 110 }, (_, n) => { const c = n % 22, r = Math.floor(n / 22); const d = Math.hypot((c - 10.5) / 2.2, r - 2.0); return `<i style="--d:${(d * 55 + rnd(n) * 60).toFixed(0)}ms"></i>`; }).join("")}</span><b>Book online</b></div>
        <div class="gx-done"><i></i>New booking · AC repair</div>
        
      </div>`,
    "Convert Every Lead": `<div class="mf">
        <p class="mf-m in" style="--t:0">Hi, is anyone available for a roof leak this week?</p>
        <p class="mf-m out" style="--t:1">Hi Sharon! We can come out Thursday at 9. Does that work?</p>
        <p class="mf-m in" style="--t:2">Perfect, see you then.</p>
        <p class="mf-m out" style="--t:3">You’re booked ✓</p>
      </div>`,
    "Answer Every Call": `<div class="sk-call"><span class="sk-av"><img src="assets/p-alejandro.jpg" alt=""></span><span class="sk-who"><b>Alejandro A.</b><span>Mobile call</span></span><span class="sk-btn">${PHONE}</span></div>
      <div class="sk-card sk-ticket"><div class="sk-row"><b>AC repair</b><em class="sk-up">Booked</em></div><span class="sk-k">Tomorrow 8–10 AM · $640</span></div>`,
    "Fill the Board": `<div class="fb">${Array.from({ length: 20 }, (_, k) => { const o = [1,4,6,9,11,13,16,18].indexOf(k); return `<i class="${o >= 0 ? "open" : ""}" style="--o:${o}"></i>`; }).join("")}</div>`,
    "Take the Wheel": `<div class="sk-row"><span class="sk-k">Revenue booked · this month</span><em class="sk-up">+31%</em></div><b class="sk-big">$1.24M</b>
      <div class="sk-split">${[["Calls", 46], ["Leads", 27], ["Outbound", 18], ["Web", 9]].map(([n, v]) => `<span style="--w:${v}%"><i></i><em>${n}</em></span>`).join("")}</div>`,
    "Coach Your Team": `<div class="sk-card"><div class="sk-row"><span class="sk-k">Avg call score</span><em class="sk-up">+8%</em></div><b class="sk-big">94</b>
        <div class="sk-bar"><span>Booking rate</span><i style="--w:68%"></i></div><div class="sk-bar"><span>Unbooked reasons</span><i style="--w:24%"></i></div></div>`,
  };
  // shared with other pages (compare product rows show the same moments): window.AvocaMoments.MOMENT["Answer Every Call"] etc.
  window.AvocaMoments = { LABEL, MOMENT };
  if (!root) return;
  // the city: off-white blocks with streets between them, filled with a mix of 3D buildings (houses, townhouses,
  // shops, apartment blocks, trees). On the last layer the cube plugs in, routes run along the streets to booked homes,
  // and the buildings rise. One more scroll and the stack becomes a solid cube with the Avoca mark on top.
  const G = 12, H = G / 2;
  const JOBS = [[2, 3], [9, 2], [3, 9], [9, 8], [7, 10], [1, 6], [10, 5], [5, 1]];
  const isJob = (c, r) => JOBS.some(([jc, jr]) => jc === c && jr === r);
  const u = (v) => `calc(var(--cell) * ${(+v).toFixed(3)})`;
  const WALL = ["#fbfaf8", "#f8f7f4", "#fdfcfb", "#f6f5f2", "#faf9f7"], ROOF = ["#f1efeb", "#ecebe7", "#f4f3f0", "#e9e7e3", "#efeeea"]; // white clay model
  const face = (cls, st) => `<i class="${cls}" style="${st}"></i>`;
  function box(x, y, w, d, h, wc, roof, rc, rh, k, job) {
    let f = "";
    f += face("bw f", `left:0;top:${u(d)};width:${u(w)};height:${u(h)}`);
    f += face("bw b", `left:0;top:0;width:${u(w)};height:${u(h)}`);
    f += face("bs l", `left:0;top:0;width:${u(h)};height:${u(d)}`);
    f += face("bs r", `left:${u(w)};top:0;width:${u(h)};height:${u(d)}`);
    if (roof === "flat") f += face("bt", `left:0;top:0;width:${u(w)};height:${u(d)};transform:translateZ(${u(h)})`);
    else { // gable along x
      const half = d / 2, L = Math.hypot(half, rh), th = Math.atan2(rh, half) * 180 / Math.PI;
      f += face("rp", `left:0;top:${u(d - L)};width:${u(w)};height:${u(L)};transform-origin:bottom;transform:translateZ(${u(h)}) rotateX(${-th}deg)`);
      f += face("rp dk", `left:0;top:0;width:${u(w)};height:${u(L)};transform-origin:top;transform:translateZ(${u(h)}) rotateX(${th}deg)`);
      f += face("rg", `left:0;top:0;width:${u(rh)};height:${u(d)};transform:translateZ(${u(h)}) rotateY(-90deg)`);
      f += face("rg", `left:${u(w)};top:0;width:${u(rh)};height:${u(d)};transform:translateZ(${u(h)}) rotateY(-90deg)`);
    }
    return `<div class="bld${job ? " job" : ""}${CTR ? " ctr" : ""}" style="left:${u(x)};top:${u(y)};width:${u(w)};height:${u(d)};--wc:${wc};--rc:${job ? "#cfe3f7" : rc};--k:${k};--rd:${rnd(k * 7.31 + 3).toFixed(3)}">${f}</div>`;
  }
  const blds = []; let k = 0, CTR = false;
  for (let r = 0; r < G; r++) for (let c = 0; c < G; c++) {
    const dist = Math.hypot(r + .5 - H, c + .5 - H); if (dist > 5.6) continue; const ctr = dist < 2.4; // centre blocks only fill in once the stack is gone
    CTR = ctr; const n = r * G + c, t = rnd(n), wc = WALL[Math.floor(rnd(n + 1) * WALL.length)], rc = ROOF[Math.floor(rnd(n + 2) * ROOF.length)];
    const x = c + .14, y = r + .14, S = .72, job = isJob(c, r);
    if (job || t < .38) { // single house, gable roof, random footprint
      const w = .36 + rnd(n + 3) * .16, d = .3 + rnd(n + 4) * .12; blds.push(box(x + (S - w) / 2, y + (S - d) / 2, w, d, .2 + rnd(n + 5) * .08, wc, "gable", rc, .14, k++, job));
    } else if (t < .58) { // two small houses
      blds.push(box(x + .04, y + .06, .28, .26, .18, wc, "gable", rc, .12, k++));
      blds.push(box(x + .38, y + .4, .28, .26, .2, WALL[(n + 2) % 5], "gable", ROOF[(n + 3) % 5], .12, k++));
    } else if (t < .72) { // row of townhouses
      blds.push(box(x + .04, y + .2, .64, .3, .32, wc, "gable", rc, .12, k++));
    } else if (t < .84) { // shop / garage, flat roof
      blds.push(box(x + .06, y + .1, .6, .5, .2, wc, "flat", rc, 0, k++));
    } else if (t < .93) { // apartment block
      blds.push(box(x + .12, y + .12, .46, .46, .6 + rnd(n + 6) * .35, wc, "flat", rc, 0, k++));
    } else { // park: a few trees
      for (let q = 0; q < 3; q++) blds.push(`<div class="tree${CTR ? " ctr" : ""}" style="left:${u(x + .12 + rnd(n + q) * .45)};top:${u(y + .12 + rnd(n + q + 9) * .45)};--rd:${rnd(k * 7.31 + 3).toFixed(3)};--k:${k++}"><i></i><i></i></div>`);
    }
  }
  // final scene, three tiers: Avoca (small cube, bottom) → service businesses (middle plate) → the city (top).
  // Coordinates in units of --s, centred on the stack.
  const BIZ = [[-.48, -.3], [.38, -.42], [.52, .22], [-.18, .48], [-.56, .22], [.05, -.55]];
  function tiers() {
    const ub = (v) => `calc(var(--s) * ${(+v).toFixed(3)})`;
    const floor = `<svg class="tr-floor" viewBox="-1 -1 2 2" preserveAspectRatio="none">${BIZ.map(([x, y], k) => `<path d="M0 0 L${x} 0 L${x} ${y}" pathLength="1" style="--k:${k}"/><circle cx="${x}" cy="${y}" r=".022"/>`).join("")}</svg>`;
    const bld = BIZ.map(([x, y], k) => { const w = .2 + rnd(k + 40) * .08, d = .14 + rnd(k + 50) * .05, h = .07 + rnd(k + 60) * .06;
      return `<div class="biz" style="left:${ub(x + .7 - w / 2)};top:${ub(y + .7 - d / 2)};width:${ub(w)};height:${ub(d)};--h:${ub(h)};--k:${k}">
        <i class="bw f"></i><i class="bw b"></i><i class="bs l"></i><i class="bs r"></i><i class="bt"></i></div>`; }).join("");
    const beams = [[-.12, -.12], [.12, -.12], [-.12, .12], [.12, .12], [0, 0]].map(([x, y], k) => `<i class="beam" style="left:${ub(x)};top:${ub(y)};--k:${k}"></i>`).join("");
    return `<div class="stk-tiers">${beams}</div>`;
  }
  const route = ([c, r]) => `M${H} ${H} L${c} ${H} L${c} ${r + .5}`;
  const city = `<div class="stk-city"><svg viewBox="0 0 ${G} ${G}" preserveAspectRatio="none">
      <rect class="road" x="0" y="0" width="${G}" height="${G}"/>
      ${Array.from({ length: G * G }, (_, n) => [Math.floor(n / G), n % G]).map(([r, c]) => `<rect class="blk" x="${c + .12}" y="${r + .12}" width=".76" height=".76"/>`).join("")}
      ${JOBS.map((j, k) => `<path class="rt" d="${route(j)}" style="--k:${k}" pathLength="1"/>`).join("")}
    </svg></div>
    <div class="stk-homes">${blds.join("")}</div>
    ${tiers()}
    <div class="stk-cube"><i class="cf top"><img src="assets/logo-icon.svg" alt="" /></i><i class="cf f"></i><i class="cf b"></i><i class="cf l"></i><i class="cf r"></i></div>`;
  root.innerHTML = `<div class="stk-scene">${city}<div class="stk-floor"></div>${slabs.map((s, i) => `
    <div class="stk-slab" data-i="${i}" style="--i:${i}">
      <div class="stk-edge"></div>
      <div class="stk-face"><div class="sk-body"><span class="sk-label">${LABEL[s.title] || ""}</span>${MOMENT[s.title] || ""}</div></div>
    </div>`).join("")}</div>`;
  // the finale is pre-rendered (assets/v1/finale.mp4, stepped frame by frame from this same scene) so it plays smoothly
  const vid = document.createElement("video");
  Object.assign(vid, { muted: true, playsInline: true, preload: "auto", src: "assets/v1/finale.mp4" });
  vid.className = "stk-vid"; vid.setAttribute("aria-hidden", "true"); root.appendChild(vid);
  const els = [...root.querySelectorAll(".stk-slab")];
  let step = -1;

  function set(i) {
    if (i === step) return;
    step = i;
    // the last slab lands, then the scene goes straight to the finale: Avoca underneath the city
    clearTimeout(set._f); root.classList.remove("final", "cube");
    if (i >= N - 1 && !window.__noFinale) set._f = setTimeout(() => {
      root.classList.add("cube", "final");
      if (REDUCED || !vid) return;
      vid.currentTime = 0; vid.play().then(() => root.classList.add("vid-on")).catch(() => {});
    }, REDUCED ? 0 : 1100);
    if (i < N - 1 && vid) { root.classList.remove("vid-on"); vid.pause(); }
    i = Math.min(i, N - 1);
    els.forEach((el, k) => { el.classList.toggle("on", k <= i); el.classList.toggle("cur", k === i); el.classList.toggle("below", k < i); });
    if (typeof runCursor === "function") { if (i === 0 && root.classList.contains("seen")) runCursor(); else hideCursor(); }
    root.style.setProperty("--n", i + 1);
    root.classList.toggle("whole", i === N - 1);
  }
  // glass cursor: drawn flat above the 3D scene so it stays upright and crisp; it glides to the button's real on-screen spot
  const cur = document.createElement("span");
  let curAnim = null;
  function runCursor() {
    if (curAnim) curAnim.cancel();
    return; // cursor removed
    const R = root.getBoundingClientRect();
    // the slab is still dropping at the start, so aim at where the button settles (measure after the fall)
    setTimeout(() => {
      const b = btn.getBoundingClientRect(); if (!b.width) return;
      const tx = b.left + b.width * .52 - R.left, ty = b.top + b.height * .55 - R.top;
      const sx = R.width * .9, sy = R.height * .95;
      curAnim = cur.animate([
        { transform: `translate(${sx}px, ${sy}px) rotate(-6deg) scale(.9)`, opacity: 0, offset: 0 },
        { opacity: 1, offset: .12 },
        { transform: `translate(${tx + 30}px, ${ty + 22}px) rotate(-2deg) scale(1)`, opacity: 1, offset: .78, easing: "cubic-bezier(.3,0,.2,1)" },
        { transform: `translate(${tx}px, ${ty}px) rotate(0deg) scale(1)`, opacity: 1, offset: .9 },
        { transform: `translate(${tx}px, ${ty}px) rotate(0deg) scale(.86)`, opacity: 1, offset: .95 },
        { transform: `translate(${tx}px, ${ty}px) rotate(0deg) scale(1)`, opacity: 1, offset: 1 },
      ], { duration: 2100, delay: 0, fill: "forwards", easing: "cubic-bezier(.45,0,.25,1)" });
    }, 450);
  }
  function hideCursor() { if (curAnim) curAnim.cancel(); curAnim = null; }
  let seen = false;
  new IntersectionObserver(([e]) => { root.classList.toggle("seen", e.isIntersecting); if (e.isIntersecting && !seen && step === 0) runCursor(); seen = e.isIntersecting; if (!seen) hideCursor(); }, { threshold: .35 }).observe(root);
  window.AvocaSys = { set, get step() { return step; } };
  set(0);
})();
