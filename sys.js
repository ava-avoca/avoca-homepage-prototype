/* The Avoca front office as one system, built a layer at a time (v1 product section, Legora aOS-style).
 * One persistent 800×800 schematic: every product adds a layer that plugs into the same agent and the same job board,
 * and earlier layers stay live underneath. window.AvocaSys.set(i) shows layers 0…i (i = active product).
 *   0 Voice     Answer Every Call   inbound call → agent → booked job
 *   1 Channels  Convert Every Lead  forms, LSA, Thumbtack, Yelp, texts → the same agent
 *   2 Outbound  Fill the Board      customer history → agent → open slots fill
 *   3 Demand    Drive More Traffic  AEO / SEO / site / ads feed the inputs; bookings trace back to spend
 *   4 Insight   Coach Your Team     every conversation scored, one view of the whole system
 * Booking rows, stats and counters are illustrative. */
(() => {
  const root = document.getElementById("sys");
  if (!root) return;
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NAMES = ["Voice", "Channels", "Outbound", "Demand", "Insight"];

  // ---------- geometry (stage units) ----------
  const CORE = { x: 344, y: 300, w: 112, h: 140 }, CX = 400, CY = 370;
  const BOARD = { x: 500, y: 196, w: 268 };
  const LEADS = [["Web form", "W", "28s"], ["Google LSA", "G", "12s"], ["Thumbtack", "T", "24s"], ["Yelp", "Y", "19s"], ["Text message", "Tx", "9s"]];
  const DEMAND = [["AEO", "+41%"], ["SEO", "+28%"], ["Website", "+19%"], ["Ads", "6.2×"]];
  // [time, job, source, origin (layer 3), value, layer that books it]
  const ROWS = [
    ["8:00", "AC repair", "Call", "Ads", "$640", 0],
    ["9:00", "Water heater", "Web form", "SEO", "$2,450", 1],
    ["10:00", "Tune-up", "Membership", "Outbound", "$189", 2],
    ["11:00", "Drain clog", "Call", "AEO", "$325", 0],
    ["12:00", "Panel upgrade", "Google LSA", "Google", "$3,200", 1],
    ["1:00", "Heat pump", "Estimate", "Outbound", "$14,500", 2],
    ["2:00", "Duct clean", "Maintenance", "Outbound", "$480", 2],
    ["3:00", "New AC", "Estimate", "Outbound", "$9,800", 2],
  ];

  // wires: [layer, d, kind]; kind "in" flows toward the agent, "out" flows away from it
  const W = [];
  W.push([0, `M262 236 C 303 236, 303 ${CY}, ${CORE.x} ${CY}`, "in"]);
  LEADS.forEach((_, k) => { const y = 318 + k * 44; W.push([1, `M262 ${y} C 303 ${y}, 303 ${CY}, ${CORE.x} ${CY}`, "in"]); });
  W.push([0, `M${CORE.x + CORE.w} ${CY - 16} C 478 ${CY - 16}, 478 ${CY - 16}, ${BOARD.x} ${CY - 16}`, "out"]);
  W.push([2, `M209 576 C 209 536, ${CX - 20} 536, ${CX - 20} ${CORE.y + CORE.h}`, "in"]);
  W.push([2, `M${CORE.x + CORE.w} ${CY + 22} C 478 ${CY + 22}, 478 ${CY + 22}, ${BOARD.x} ${CY + 22}`, "out"]);
  DEMAND.forEach((_, k) => { const x = 84 + k * 116; W.push([3, `M${x} 148 C ${x} 172, 147 168, 147 196`, "in"]); });
  W.push([3, `M634 196 L634 148`, "out"]);
  W.push([4, `M${CX + 20} ${CORE.y + CORE.h} C ${CX + 20} 536, 591 536, 591 576`, "out"]);
  W.push([4, `M634 512 L634 576`, "out"]);

  const I = {
    phone: '<path d="M14.5 11.6v2a1.3 1.3 0 0 1-1.4 1.3 13 13 0 0 1-5.7-2 12.8 12.8 0 0 1-3.9-4A13 13 0 0 1 1.5 3.2 1.3 1.3 0 0 1 2.8 1.8h2a1.3 1.3 0 0 1 1.3 1.1c.1.6.2 1.3.5 1.9a1.3 1.3 0 0 1-.3 1.4l-.8.8a10.4 10.4 0 0 0 3.9 3.9l.8-.8a1.3 1.3 0 0 1 1.4-.3c.6.2 1.3.4 1.9.5a1.3 1.3 0 0 1 1.1 1.3z"/>',
    check: '<path d="M3 8.5 6.5 12 13 4.5"/>',
  };
  const svgI = (p, c = "") => `<svg class="${c}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

  // ---------- build ----------
  root.innerHTML = `
  <div class="sys-stage">
    <svg class="sys-wires" viewBox="0 0 800 800" aria-hidden="true">
      ${W.map(([l, d, k], i) => `<path class="sys-wire" data-l="${l}" data-k="${k}" d="${d}" pathLength="1" id="sysw${i}"/>`).join("")}
      ${W.map(([l], i) => `<circle class="sys-pulse" data-l="${l}" r="2.6"><animateMotion dur="${2.4 + (i % 4) * 0.35}s" begin="${(i % 5) * 0.37}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .55 1"><mpath href="#sysw${i}"/></animateMotion></circle>`).join("")}
    </svg>

    <div class="sys-top"><span>Avoca <i>/</i> Front office</span><span class="sys-status"><b class="sys-dot"></b><span id="sysStatus">Layer 01 · Voice</span></span></div>

    <p class="sys-label" data-l="3" style="left:32px;top:66px">04 · Demand</p>
    ${DEMAND.map(([n, v], k) => `<div class="sys-card sys-src" data-l="3" style="left:${32 + k * 116}px;top:84px;--d:${k * 70}ms"><span class="sys-mono">${n}</span><span class="sys-bars">${[3, 5, 4, 7, 9].map((h, j) => `<i style="--h:${h + k}px;--j:${j}"></i>`).join("")}</span><b>${v}</b></div>`).join("")}
    <div class="sys-card sys-attr" data-l="3" style="left:${BOARD.x}px;top:84px;width:${BOARD.w}px;--d:300ms">
      <span class="sys-mono">Attribution</span><b>Google Ads <i>→</i> $18.4k booked</b><span class="sys-sub">6.2× return this month</span>
    </div>

    <p class="sys-label" data-l="0" style="left:32px;top:180px">01 · Voice</p>
    <div class="sys-card sys-call" data-l="0" style="left:32px;top:196px">
      <span class="sys-ico">${svgI(I.phone)}</span>
      <span class="sys-call-t"><b>Inbound call</b><span class="sys-mono" id="sysTimer">00:00</span></span>
      <span class="sys-wave">${Array.from({ length: 22 }, (_, j) => `<i style="--j:${j}"></i>`).join("")}</span>
      <span class="sys-score" data-l="4">Score 94</span>
    </div>

    <p class="sys-label" data-l="1" style="left:32px;top:284px">02 · Channels</p>
    ${LEADS.map(([n, ab, t], k) => `<div class="sys-card sys-lead" data-l="1" style="left:32px;top:${300 + k * 44}px;--d:${k * 80}ms"><span class="sys-av">${ab}</span><b>${n}</b><span class="sys-mono">Replied ${t}</span></div>`).join("")}

    <div class="sys-core" style="left:${CORE.x}px;top:${CORE.y}px;width:${CORE.w}px;height:${CORE.h}px">
      <span class="sys-ring"></span><span class="sys-ring r2"></span>
      <img src="assets/logo-icon.svg" width="34" height="34" alt="" />
      <span class="sys-mono">Avoca agent</span>
    </div>

    <div class="sys-card sys-board" style="left:${BOARD.x}px;top:${BOARD.y}px;width:${BOARD.w}px">
      <div class="sys-board-h"><span class="sys-mono">Job board · Today</span><span class="sys-mono"><b id="sysFill">0%</b> full</span></div>
      ${ROWS.map(([t, job, src, org, val, l], k) => `<div class="sys-row" data-book="${l}" style="--d:${k * 90}ms"><span class="sys-mono">${t}</span><span class="sys-job"><b>${job}</b><em>Open slot</em></span><span class="sys-src-tag"><span>${src}</span><span class="sys-org">${org}</span></span><span class="sys-val">${val}</span></div>`).join("")}
    </div>

    <div class="sys-card sys-stats sys-hist" data-l="2" style="left:32px;top:576px;width:354px">
      <span class="sys-mono">03 · Customer history</span>
      <div><span><b data-count="1284">0</b>Unsold estimates</span><span><b data-count="3410">0</b>Maintenance due</span><span><b data-count="920">0</b>Memberships</span></div>
    </div>
    <div class="sys-card sys-stats sys-coach" data-l="4" style="left:414px;top:576px;width:354px">
      <span class="sys-mono">05 · Coach</span>
      <div><span><b data-count="94">0</b>Avg call score</span><span><b data-count="12" data-prefix="">0</b>Unbooked: price</span><span><b data-count="8" data-prefix="+" data-suffix="%">0</b>Booking rate</span></div>
    </div>

    <div class="sys-ledger">
      <span data-from="0"><em class="sys-mono">Calls answered</em><b id="sysCalls">—</b></span>
      <span data-from="1"><em class="sys-mono">Leads converted</em><b id="sysLeads">—</b></span>
      <span data-from="0"><em class="sys-mono">Board filled</em><b id="sysBoard">—</b></span>
      <span data-from="3"><em class="sys-mono">Revenue booked</em><b id="sysRev">—</b></span>
    </div>
  </div>`;

  const stage = root.querySelector(".sys-stage");
  const $ = (id) => root.querySelector("#" + id);
  const layered = [...root.querySelectorAll("[data-l]")];
  const rows = [...root.querySelectorAll(".sys-row")];
  const ledger = [...root.querySelectorAll(".sys-ledger > span")];

  // ---------- counters ----------
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  function countUp(el, to, ms = 900) {
    const pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
    if (REDUCED) { el.textContent = pre + fmt(to) + suf; return; }
    const t0 = performance.now();
    const tick = (now) => { const x = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - x, 3); el.textContent = pre + fmt(to * e) + suf; if (x < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  // live tallies once their layer is on: calls and leads keep arriving, revenue follows the board
  const live = { calls: 186, leads: 64 };
  let step = -1, timers = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, REDUCED ? 0 : ms));

  function revenue() {
    let r = 0; rows.forEach((row) => { if (row.classList.contains("booked")) r += +row.querySelector(".sys-val").textContent.replace(/[$,]/g, ""); });
    return r + 16700; // + the earlier part of the day
  }
  function renderLedger() {
    $("sysCalls").textContent = step >= 0 ? fmt(live.calls) : "—";
    $("sysLeads").textContent = step >= 1 ? fmt(live.leads) : "—";
    const booked = rows.filter((r) => r.classList.contains("booked")).length;
    const pct = Math.round((booked / rows.length) * 100);
    $("sysBoard").textContent = step >= 0 ? pct + "%" : "—";
    $("sysFill").textContent = pct + "%";
    $("sysRev").textContent = step >= 3 ? "$" + fmt(revenue()) : "—";
    ledger.forEach((c) => c.classList.toggle("on", step >= +c.dataset.from));
  }
  setInterval(() => {
    if (step < 0 || document.hidden) return;
    if (Math.random() < 0.55) live.calls++;
    if (step >= 1 && Math.random() < 0.3) live.leads++;
    renderLedger();
  }, 1600);

  // call timer ticks while the voice layer is live
  let secs = 0;
  setInterval(() => { if (step >= 0 && !document.hidden) { secs = (secs + 1) % 600; $("sysTimer").textContent = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`; } }, 1000);

  // ---------- state ----------
  function set(i) {
    if (i === step) return;
    const prev = step; step = i;
    timers.forEach(clearTimeout); timers = [];
    stage.dataset.step = i;
    layered.forEach((el) => {
      const l = +el.dataset.l;
      el.classList.toggle("on", l <= i);
      el.classList.toggle("cur", l === i);
    });
    $("sysStatus").textContent = i >= 4 ? "One system · 5 layers" : `Layer 0${i + 1} · ${NAMES[i]}`;
    stage.classList.toggle("whole", i >= 4);

    // rows booked by earlier layers are already on the board; this layer's rows land one by one
    rows.forEach((r) => { const l = +r.dataset.book; if (l < i || (l === i && prev > i)) r.classList.add("booked"); if (l > i) r.classList.remove("booked", "fresh"); });
    const mine = rows.filter((r) => +r.dataset.book === i && !r.classList.contains("booked"));
    mine.forEach((r, k) => later(700 + k * 520, () => { r.classList.add("booked", "fresh"); renderLedger(); later(1400, () => r.classList.remove("fresh")); }));
    stage.classList.toggle("traced", i >= 3);

    if (i >= 0 && prev < 0) secs = 0;
    // stat cards count up when their layer arrives
    root.querySelectorAll(`.sys-stats[data-l="${i}"] [data-count]`).forEach((b) => later(350, () => countUp(b, +b.dataset.count)));
    root.querySelectorAll(".sys-stats").forEach((c) => { if (+c.dataset.l > i) c.querySelectorAll("[data-count]").forEach((b) => (b.textContent = "0")); else if (+c.dataset.l < i) c.querySelectorAll("[data-count]").forEach((b) => { if (b.textContent === "0") b.textContent = (b.dataset.prefix || "") + fmt(+b.dataset.count) + (b.dataset.suffix || ""); }); });
    renderLedger();
  }

  // scale the 800×800 stage to the panel
  const fit = () => { const w = root.clientWidth, h = root.clientHeight || w, s = Math.min(w, h) / 800; stage.style.transform = `translate(${(w - 800 * s) / 2}px, ${(h - 800 * s) / 2}px) scale(${s})`; };
  new ResizeObserver(fit).observe(root);
  fit();

  window.AvocaSys = { set, get step() { return step; } };
  set(0);
})();
