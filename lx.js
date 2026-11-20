/* Layers masthead (v2, Scale-style, refracted glass).
 * One cascade of planes, front → back:  web · leads · board · VIDEO · camp · coach
 *   01 Drive more traffic  (web)    an AI-built website generates, a visitor clicks Book online; variants below
 *   02 Convert every lead  (leads)  LSA / web form / Angi / inbound land in one inbox; the AI replies and books
 *   03 Answer every call   (board)  the job drops onto a ServiceTitan board
 *   — the footage —
 *   04 Fill the board      (camp)   campaigns: text, AI call, mail; the daily back-and-forth
 *   05 Coach your team     (coach)  every CSR scored; metrics per rep
 * Planes are glass: each paints a blurred, shifted view of the footage behind it (refraction), with sheen + edges.
 * The camera moves down/through the cascade as you scroll; connectors chain each layer to the next. */
(() => {
  const sec = document.getElementById("layers");
  if (!sec) return;
  const $ = (s, el = sec) => el.querySelector(s);
  const stack = $(".lx-stack"), core = $(".lx-core"), vid = $(".lx-core video");
  const KEYS_P = ["web", "leads", "board", "core", "camp", "coach"], VIDEO = 3;
  const PL = KEYS_P.map((k) => $(`[data-plane="${k}"]`));
  const T = Object.fromEntries(["hero", "intro", "c0", "c1", "c2", "c3", "c4", "rail"].map((k) => [k, $(`[data-txt="${k}"]`)]));
  const railBars = [];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CH_PLANE = [0, 1, 2, 4, 5];                       // chapter → plane
  const CH_A = [2.5, 3.95, 5.45, 6.95, 8.45], CH_B = [3.45, 4.95, 6.45, 7.95, 9.45];   // chapter start / end (screens)
  let RISE = 300;

  const endPanel = $(".lx-end"), endWords = [];
  { const h = endPanel.querySelector("h2"); h.innerHTML = h.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(" "); endWords.push(...h.querySelectorAll("span")); }

  /* ---------- footage ---------- */
  const PLAYBACK = "8001VQjDLB01dnWHFLSFy1j021LB5i01FVkfSAD9PFhYsSc"; // "Hero loop v2: wide opener (v1)" on Mux
  const SRC = `https://stream.mux.com/${PLAYBACK}.m3u8`;
  vid.crossOrigin = "anonymous";                         // lets the glass panes read frames
  vid.poster = `https://image.mux.com/${PLAYBACK}/thumbnail.webp?time=2&width=1920`;
  const attach = () => {
    if (window.Hls && Hls.isSupported()) { const h = new Hls({ capLevelToPlayerSize: true }); h.attachMedia(vid); h.loadSource(SRC); }
    else if (vid.canPlayType("application/vnd.apple.mpegurl")) vid.src = SRC;
    vid.play().catch(() => {});
  };
  const ready = () => { if (window.Hls) return attach(); const hs = document.getElementById("hlsjs"); if (hs) hs.addEventListener("load", attach, { once: true }); else attach(); };
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", ready, { once: true }) : ready();

  /* ---------- helpers (plane space 1600 × 900) ---------- */
  const NS = "http://www.w3.org/2000/svg";
  const svg = (el, inner) => { const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 1600 900"); s.setAttribute("preserveAspectRatio", "none"); s.setAttribute("aria-hidden", "true"); s.innerHTML = inner; el.append(s); return s; };
  const tok = (el, t, x, y, cls = "", style = "") => el.insertAdjacentHTML("beforeend", `<span class="lx-tok ${cls}" style="left:${(x / 16).toFixed(2)}%;top:${(y / 9).toFixed(2)}%;${style}">${t}</span>`);
  const box = (x, y, w, h, cls = "ol", i = 0) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" style="--i:${i}"/>`;
  const bar = (x, y, w, i = 0, h = 12) => `<rect class="sk" x="${x}" y="${y}" width="${w}" height="${h}" style="--i:${i}"/>`;

  // glass layer inside each plane: refracted footage + sheen
  const GLASS = PL.map((el, k) => {
    if (k === VIDEO) return null;
    const c = document.createElement("canvas"); c.className = "lx-refract"; c.width = 320; c.height = 180; c.setAttribute("aria-hidden", "true");
    const sheen = document.createElement("i"); sheen.className = "lx-sheen";
    el.prepend(sheen); el.prepend(c);
    return c.getContext("2d");
  });

  /* ---------- 01 website: generates, gets clicked, variants below ---------- */
  (() => {
    const el = PL[0];
    svg(el, `<path class="ln faint" d="M0 56 H1600"/>
      <circle class="ol" cx="30" cy="28" r="6"/><circle class="ol" cx="52" cy="28" r="6"/><circle class="ol" cx="74" cy="28" r="6"/>
      ${box(560, 14, 480, 28, "ol")}
      ${bar(60, 96, 120, 0, 18)}${bar(1060, 100, 80, 1)}${bar(1170, 100, 80, 2)}${bar(1280, 100, 80, 3)}${box(1390, 86, 150, 40, "ol")}
      ${bar(60, 330, 520, 6)}${bar(60, 362, 380, 7)}
      <rect class="hit" x="60" y="410" width="210" height="56"/>${box(60, 410, 210, 56, "ol")}${box(290, 410, 170, 56, "ol")}
      ${box(860, 150, 680, 400, "ol")}<path class="ln faint" d="M860 150 L1540 550 M1540 150 L860 550"/>
      ${[60, 560, 1060].map((x, i) => box(x, 590, 480, 120, "ol") + bar(x + 24, 624, 200, 9 + i) + bar(x + 24, 656, 320, 10 + i)).join("")}

      <g transform="translate(165 438)"><circle class="rip" r="34"/><g class="cur"><path d="M0 0 L0 30 L8 22 L14 36 L20 33 L14 20 L25 20 Z"/></g></g>`);
    tok(el, "northlineplumbing.com", 800, 28, "s c");
    tok(el, "Same-day plumbing,<br>done right.", 60, 236, "h");
    tok(el, "Book online", 165, 438, "btn c"); tok(el, "Call now", 375, 438, "btn c");
    tok(el, "Drive more traffic", 1540, 800, "tag r solid");
    // transparency: the site's live numbers sit right under it
    const spark = (pts) => `<svg viewBox="0 0 100 30" preserveAspectRatio="none"><path d="M${pts.map((v, i) => `${(i * 100 / (pts.length - 1)).toFixed(1)} ${(30 - v * 28).toFixed(1)}`).join(" L")}"/></svg>`;
    const STATS = [["Visitors", "12,480", "+18%", [.3, .35, .32, .45, .42, .55, .6, .58, .72, .8]], ["Calls from site", "642", "+24%", [.2, .28, .3, .26, .4, .45, .5, .62, .6, .74]],
      ["Jobs booked", "384", "+21%", [.25, .3, .28, .38, .41, .4, .52, .58, .66, .7]], ["Conversion", "6.2%", "+0.9 pts", [.4, .42, .38, .45, .5, .48, .55, .58, .6, .64]],
      ["Top source", "google.com", "48%", [.5, .55, .5, .6, .58, .62, .6, .64, .66, .68]]];
    const vars = document.createElement("div"); vars.className = "lx-vars";
    vars.innerHTML = STATS.map(([k, v, d, p], i) => `<i style="--i:${i}"><small>${k}</small><strong>${v}</strong><em>${d}</em>${spark(p)}</i>`).join("");
    el.append(vars);
  })();

  /* ---------- 02 leads: every source lands in one inbox; the AI answers and books ---------- */
  (() => {
    const el = PL[1], src = [["Google LSA", "now"], ["Web form", "now"], ["Angi", "1m"], ["Inbound call", "3m"], ["Web chat", "6m"]];
    svg(el, `${box(40, 90, 660, 600, "ol panel")}${src.map((_, i) => box(60, 110 + i * 112, 620, 96, i === 1 ? "ol sel row card" : "ol row card", i)).join("")}
      ${box(740, 90, 820, 696, "ol panel")}<path class="ln faint" d="M740 166 H1560"/>
      `);
    const det = ["Drain clog · Plumbing", "Water heater leak · Plumbing", "AC not cooling · HVAC", "No heat · HVAC", "Panel upgrade quote"];
    src.forEach(([s, t], i) => { tok(el, s, 90, 140 + i * 112, i === 1 ? "k blue row" : "k row", `--i:${i}`); tok(el, det[i], 90, 178 + i * 112, "det row", `--i:${i}`); tok(el, t, 650, 140 + i * 112, "s r row", `--i:${i}`); });
    tok(el, "Web form · Plumbing", 770, 128, "k"); tok(el, "Answered · 00:05", 1530, 128, "s r blue");
    [["Hi, my water heater is leaking.", 790, 241], ["We can send a tech out Thursday,<br>9 am or 2 pm?", 1010, 348], ["Thursday 9 works.", 790, 455], ["You’re booked for Thursday.", 1130, 549]]
      .forEach(([t, x, y], i) => tok(el, t, x - 20, y, i % 2 ? "lmsg bub bx out" : "lmsg bub bx", `--i:${i}`));
    tok(el, "Convert every lead", 60, 60, "tag solid");
  })();

  /* ---------- 03 capacity: Avoca books only into slots the board can take ---------- */
  (() => {
    const el = PL[2], x0 = 330, cw = 238, rh = 150, y0 = 210;
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri"], rows = [["Repair", "8–12"], ["Repair", "12–4"], ["Maintenance", "All day"], ["Install", "All day"]];
    // [used, cap] per cell; Thu repair 8–12 is the one being booked (2 → 3 of 4)
    const cap = [[[4, 4], [3, 4], [4, 4], [2, 4], [1, 4]], [[3, 4], [4, 4], [2, 4], [3, 4], [2, 4]], [[6, 6], [5, 6], [3, 6], [4, 6], [2, 6]], [[1, 1], [1, 1], [0, 1], [1, 1], [0, 1]]];
    let art = "";
    rows.forEach((_, r) => days.forEach((_, c) => {
      const [u, k] = cap[r][c], x = x0 + c * cw + 14, y = y0 + r * rh + 14, w = cw - 28, h = rh - 28, full = u >= k, live = r === 0 && c === 3;
      art += box(x, y, w, h, full ? "ol dim" : live ? "ol live" : "ol", r * 5 + c);
      const sw = (w - 32 - (k - 1) * 6) / k;
      for (let i = 0; i < k; i++) art += `<rect class="${i < u ? "slot on" : live && i === u ? "slot nw" : "slot"}" x="${(x + 16 + i * (sw + 6)).toFixed(1)}" y="${y + h - 34}" width="${sw.toFixed(1)}" height="16"/>`;
    }));
    svg(el, `<path class="ln faint" d="M60 ${y0 - 10} H1540"/>${art}`);
    tok(el, "Capacity · next 5 days", 60, 60, "k"); tok(el, "Synced with ServiceTitan", 1540, 60, "s r blue");
    days.forEach((d, c) => tok(el, d, x0 + c * cw + 14, 170, "k"));
    rows.forEach(([t, w], r) => { tok(el, t, 60, y0 + r * rh + 54, "v2"); tok(el, w, 60, y0 + r * rh + 100, "src"); });
    rows.forEach((_, r) => days.forEach((_, c) => {
      const [u, k] = cap[r][c], live = r === 0 && c === 3;
      tok(el, u >= k ? "Full" : live ? `<span class="cnt-a">${u}</span><span class="cnt-b">${u + 1}</span> / ${k}` : `${u} / ${k}`, x0 + c * cw + 36, y0 + r * rh + 56, u >= k ? "s" : live ? "q2 blue" : "q2");
    }));
    tok(el, "Book every call", 1540, 850, "tag r solid");
  })();

  /* ---------- intro: ServiceTitan job board, the one layer shown with the footage ---------- */
  const JB = $('[data-plane="jb"]');
  const GH = [...sec.querySelectorAll(".lx-ghost")];
  (() => {
    const el = JB, x0 = 260, cw = 142, techs = 5;
    let g = "";
    for (let c = 0; c <= 9; c++) g += `M${x0 + c * cw} 130 V${150 + techs * 130}`;
    const jobs = [[0, 0, 2], [0, 4, 3], [1, 5, 2], [2, 1, 2], [2, 6, 2], [3, 0, 3], [3, 4, 2], [4, 2, 2], [4, 6, 3]];
    svg(el, `<rect class="ol" x="0" y="0" width="1600" height="900"/><path class="ln faint" d="${g}"/>${[...Array(techs)].map((_, r) => `<circle class="ol" cx="84" cy="${205 + r * 130}" r="18"/><path class="ln faint" d="M60 ${150 + (r + 1) * 130} H1540"/>`).join("")}
      ${jobs.map(([r, c, w], i) => box(x0 + c * cw + 8, 160 + r * 130, w * cw - 16, 110, "ol", i)).join("")}
      <g class="nj">${box(x0 + 2 * cw + 8, 290, 2 * cw - 16, 110, "fillb")}</g>`);
    ["Mike R.", "Dana L.", "Chris P.", "Ana G.", "Tom B."].forEach((n, r) => tok(el, n, 116, 205 + r * 130, "src"));
    ["8a", "9a", "10a", "11a", "12p", "1p", "2p", "3p", "4p"].forEach((h, c) => tok(el, h, x0 + c * cw + 12, 112, "s"));
    tok(el, "Job board · ServiceTitan", 60, 60, "k"); tok(el, "Thursday", 1540, 60, "s r");
    tok(el, "AC repair · Thu 9–11", x0 + 2 * cw + 26, 326, "nj-t"); tok(el, "New · booked by AI", x0 + 2 * cw + 26, 362, "s nj-t blue");
  })();

  /* ---------- 04 campaigns: fill the board ---------- */
  (() => {
    const el = PL[4];
    svg(el, `${[110, 290, 470].map((y, i) => box(60, y, 500, 150, i ? "ol" : "ol live", i) + bar(90, y + 82, 260, i) + bar(90, y + 110, 180, i + 1)).join("")}
      <path class="ln dash" d="M700 190 V590"/>${[190, 390, 590].map((y, i) => `<rect class="node" x="692" y="${y - 8}" width="16" height="16" style="--i:${i}"/>`).join("")}
      ${box(1020, 90, 540, 720, "ol panel")}
      `);
    [["Unsold estimates", "Live"], ["Membership renewals", "Scheduled"], ["Declined services", "Draft"]]
      .forEach(([t, s], i) => { tok(el, t, 90, [110, 290, 470][i] + 40, "k"); tok(el, s, 530, [110, 290, 470][i] + 40, i ? "s r" : "s r blue"); });
    [["Day 1 · Text", 190], ["Day 3 · AI call", 390], ["Day 10 · Mail", 590]].forEach(([t, y]) => tok(el, t, 728, y, "src"));
    [["Hi Dana, still thinking about that<br>AC quote? Thursday is open.", 1070, 198], ["Yes, Thursday works.", 1070, 305], ["Booked: Thu 9–11 AM.", 1170, 399],
     ["Your tune-up is due. Want us to<br>hold a slot next week?", 1070, 518], ["Tuesday please.", 1070, 625]]
      .forEach(([t, x, y], i) => tok(el, t, x - 20, y, [0, 2, 3].includes(i) ? "lmsg bub bx out" : "lmsg bub bx", `--i:${i}`));   // Avoca = blue, customer = white
    tok(el, "Fill the board", 60, 60, "tag solid"); tok(el, "Campaigns", 1540, 60, "k r");
  })();

  /* ---------- 05 coach: every call scored, metrics per rep ---------- */
  (() => {
    const el = PL[5], reps = [["Jackie", 72], ["Sonya", 64], ["Ellie", 81], ["Steven", 58], ["Marco", 69]];
    const mets = [["Booking rate", 68], ["Empathy", 84], ["Clear pricing", 61], ["Objection handling", 47], ["Process adherence", 77]];
    svg(el, `${reps.map(([, v], i) => box(60, 120 + i * 112, 620, 92, i ? "ol" : "ol sel", i) + `<rect class="trk" x="300" y="${162 + i * 112}" width="300" height="8"/><rect class="fill" x="300" y="${162 + i * 112}" width="${3 * v}" height="8" style="--i:${i}"/>`).join("")}
      ${box(740, 120, 800, 668, "ol")}<path class="ln faint" d="M740 190 H1540"/>
      ${mets.map(([, v], i) => `<rect class="trk" x="1060" y="${236 + i * 70}" width="430" height="8"/><rect class="fill" x="1060" y="${236 + i * 70}" width="${4.3 * v}" height="8" style="--i:${i + 5}"/>`).join("")}
      ${box(770, 600, 740, 150, "ol")}`);
    reps.forEach(([n, v], i) => { tok(el, n, 90, 166 + i * 112, "src"); tok(el, String(v), 650, 166 + i * 112, "s r"); });
    tok(el, "Jackie · this week", 770, 155, "k"); tok(el, "Every call scored", 1510, 155, "s r");
    mets.forEach(([n, v], i) => { tok(el, n, 770, 240 + i * 70, "src"); tok(el, v + "%", 1040, 240 + i * 70, "s r"); });
    tok(el, "“Yeah, the unit is pretty old.”", 800, 650, "lmsg"); tok(el, "Upsell opportunity · 0:32", 800, 705, "s blue");
    tok(el, "Coach your team", 60, 60, "tag solid");
  })();

  PL.forEach((el, k) => {
    if (k === VIDEO) return;
    const w = document.createElement("div"); w.className = "lx-cnt";
    [...el.children].filter((c) => !c.matches(".lx-refract, .lx-sheen")).forEach((c) => w.append(c));
    el.append(w);
  });

  /* ---------- connectors: each layer chains to the next ---------- */
  const over = $(".lx-links");
  const CHAIN = [[0, [270, 438], 1, [60, 274]], [1, [1510, 549], 2, [544, 345]], [2, [828, 345], 3, [800, 450]], [3, [800, 450], 4, [60, 185]], [4, [1430, 518], 5, [60, 166]]];
  const LINKS = CHAIN.flatMap(([a, pa, b, pb]) => [-1, 0, 1].map((s) => ({ a, b, pa: [pa[0], pa[1] + s * 14], pb: [pb[0], pb[1] + s * 22], s })));
  over.innerHTML = LINKS.map((l) => `<path class="lk${l.s === 0 ? " strong" : ""}" pathLength="1"/>`).join("") + LINKS.map(() => `<rect class="pulse" width="5" height="5"/>`).join("");
  const links = [...over.querySelectorAll(".lk")], pulses = [...over.querySelectorAll(".pulse")];

  /* ---------- choreography ---------- */
  let vw, vh, W0, H0, KEYS, END = 12.3, PO, PERSP = 3800, CROP = 0;
  const P = (cx, cy, w, rx, ry, rz, gap, spread) => ({ cx, cy, w, rx, ry, rz, gap, spread });
  // camera focus (which plane sits at the centre), by scroll
  const FOCUS = [[0, 3], [1.95, 3], [2.5, 2], [9.45, 2], [10.2, 3], [99, 3]];   // one camera position for every chapter   // camera holds at the Book Every Call position for the last two chapters
  function measure() {
    vw = innerWidth; vh = innerHeight; W0 = stack.offsetWidth; H0 = stack.offsetHeight;
    RISE = H0 * .45;
    PO = [vw * .5, vh * .5];
    const n = vw < 900;
    const A = P(.5, (stack.offsetTop + H0 / 2) / vh, W0 / vw, 0, 0, 0, 0, 0);
    const B = P(n ? .5 : .44, n ? .36 : .47, n ? .6 : .48, 4, -30, 0, .16, 1);
    const C = P(n ? .5 : .29, n ? .33 : .47, n ? .5 : .42, 4, -42, 0, .13, 1);   // flipped: near edge on the right   // Scale pose: near edge on the left (bleeds off), stack recedes toward the copy   // Scale pose: planes aligned, spaced only in depth, turned ~38°
    const tileH = n ? vh * .3 : Math.min(vh * .5, 560), tileW = tileH * .68;
    CROP = n ? 0 : Math.max(0, (1 - tileW / tileH * H0 / W0) / 2);
    const gut = n ? 12 : 24, s0 = tileH / H0;
    const O = P((gut + tileW / 2) / vw, (vh - gut - tileH / 2) / vh, s0 * W0 / vw, 0, 0, 0, 0, 0);
    sec.style.setProperty("--end-left", `${n ? gut : gut * 2 + tileW}px`);
    sec.style.setProperty("--end-gut", `${gut}px`);
    KEYS = [[0, A], [.06, A], [1.15, B], [1.95, B], [2.5, C], [9.5, C], [10.35, O], [END, O]];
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
  function focusAt(u) {
    let i = 0; while (i < FOCUS.length - 2 && u > FOCUS[i + 1][0]) i++;
    const [u0, f0] = FOCUS[i], [u1, f1] = FOCUS[i + 1];
    return lerp(f0, f1, ease(clamp((u - u0) / (u1 - u0))));
  }
  const show = (el, v, dy = 14) => {
    if (!el) return;
    el.style.opacity = v.toFixed(3);
    el.style.transform = `translateY(${((1 - v) * dy).toFixed(1)}px)`;
    el.style.filter = v > .98 ? "none" : `blur(${((1 - v) * 5).toFixed(2)}px)`;
    el.style.visibility = v < .01 ? "hidden" : "visible";
  };

  // cascade offsets in stack space: each plane steps down, right and back
  let X = 0, Y = 0, G = 0, M = null;
  const offOf = (k) => [(k - VIDEO) * X, (k - VIDEO) * Y, (VIDEO - k) * G];
  function project(k, x, y) {
    const [ox, oy, oz] = offOf(k);
    const q = M.transformPoint(new DOMPoint(x / 1600 * W0 - W0 / 2 + ox, y / 900 * H0 - H0 / 2 + oy, oz));
    const sx = q.x + W0 / 2 + stack.offsetLeft, sy = q.y + H0 / 2 + stack.offsetTop, k2 = PERSP / (PERSP - q.z);
    return [PO[0] + (sx - PO[0]) * k2, PO[1] + (sy - PO[1]) * k2];
  }

  const op = Array(6).fill(0);
  let chapterness = 0, focus = 3;
  function render(u) {
    const p = at(u); focus = focusAt(u);
    const s = (p.w * vw) / W0;
    X = 0; Y = 0; G = p.gap * W0;   // each plane behind steps right, so its frame clears the one in front
    const cam = [X * (focus - VIDEO), Y * (focus - VIDEO), G * (VIDEO - focus)];
    const tx = p.cx * vw - vw / 2, ty = p.cy * vh - H0 / 2 - stack.offsetTop;
    const tf = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${s.toFixed(4)}) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) rotateZ(${p.rz.toFixed(2)}deg) translate3d(${(-cam[0]).toFixed(1)}px, ${(-cam[1]).toFixed(1)}px, ${(-cam[2]).toFixed(1)}px)`;
    stack.style.transform = tf;
    M = new DOMMatrix(tf);

    const dark = ss(.1, .42, u), fold = 1 - ss(9.55, 10.05, u);
    sec.style.setProperty("--dark", dark.toFixed(3));
    sec.style.setProperty("--spec", `${(30 + (focus - 2.5) * 14).toFixed(1)}%`);  // specular highlight drifts as the camera moves
    chapterness = ss(2.2, 2.5, u) * (1 - ss(9.45, 9.75, u));
    const appear = ss(.5, 1.15, u) * fold;
    const lit = [win(u, 2.5, 3.45), win(u, 3.95, 4.95), win(u, 5.45, 6.45), win(u, 6.95, 7.95), win(u, 8.45, 9.45)];

    PL.forEach((el, k) => {
      const d = k - focus, [ox, oy, oz] = offOf(k);
      const depth = d < 0 ? .75 * (1 - ss(-3.2, -2.2, d)) + .25 * ss(-1, -.2, d) : 1 - .55 * ss(1, 4, d);   // planes in front stay as frames (Scale: frames cross the video)   // frames behind stay visible, receding
      const fc = chapterness * (1 - clamp(Math.abs(d) * 1.4));   // intro: every layer is an empty frame; content fills in per chapter   // only the focused pane shows its content
      el.style.setProperty("--fc", fc.toFixed(3));
      op[k] = k === VIDEO ? 1 : appear * lerp(.9, depth, chapterness) * ss(2.15, 2.55, u);   // intro: only the job board + video; the rest arrive next
      el.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, ${oz.toFixed(1)}px)`;
      if (k !== VIDEO) { el.style.opacity = op[k].toFixed(3); el.style.visibility = op[k] < .005 ? "hidden" : "visible"; }
      const ci = CH_PLANE.indexOf(k);
      el.classList.toggle("run", ci >= 0 && lit[ci] > .5);
    });
    // every chapter: the active layer in the front slot, one empty frame between it and the footage, one empty frame behind
    if (u > 2.15) {
      PL.forEach((el, k) => {
        if (k === VIDEO) return;
        const c = CH_PLANE.indexOf(k), w = c < 0 ? 0 : ss(CH_A[c] - .5, CH_A[c] - .1, u) * (1 - ss(CH_B[c] + .1, CH_B[c] + .5, u));   // overlapping hand-offs: one layer is always rising through
        op[k] = appear * w * ss(2.15, 2.55, u);
        // layers rise: come in from below, leave upward
        const y = c < 0 ? 0 : (1 - ss(CH_A[c] - .45, CH_A[c], u)) * RISE - ss(CH_B[c], CH_B[c] + .45, u) * RISE;
        el.style.transform = `translate3d(0, ${y.toFixed(1)}px, ${G.toFixed(1)}px)`;
        el.style.opacity = op[k].toFixed(3); el.style.visibility = op[k] < .005 ? "hidden" : "visible";
        el.style.setProperty("--fc", lit[c] != null ? lit[c].toFixed(3) : "0");
      });
    }
    // empty frames ride the same upward motion during each hand-off, recycling from below while invisible
    let tr = 0; for (let i = 0; i < 4; i++) { const t = clamp((u - CH_B[i]) / (CH_A[i + 1] - CH_B[i])); if (t > 0 && t < 1) tr = t; }
    const gy = tr < .5 ? -tr * RISE * .9 : (1 - tr) * RISE * .9, gFade = 1 - Math.sin(Math.PI * tr) * .7;
    const gOp = appear * ss(2.15, 2.55, u);
    GH[0].style.transform = `translate3d(0, ${gy.toFixed(1)}px, ${(.5 * G).toFixed(1)}px)`;
    GH[1].style.transform = `translate3d(0, ${gy.toFixed(1)}px, ${(-G).toFixed(1)}px)`;
    GH.forEach((el) => { el.style.opacity = (gOp * gFade).toFixed(3); el.style.visibility = gOp < .005 ? "hidden" : "visible"; });
    // intro layer: the job board sits just in front of the footage, then hands over to the full stack
    const jbOp = appear * (1 - ss(2.15, 2.5, u));
    JB.style.transform = `translate3d(0, 0, ${(1.1 * G).toFixed(1)}px)`;
    JB.style.opacity = jbOp.toFixed(3); JB.style.visibility = jbOp < .005 ? "hidden" : "visible";
    JB.classList.toggle("run", jbOp > .5);
    // footage: dims while it's behind the glass; fades as the camera passes in front of it
    const dv = VIDEO - focus;
    core.style.setProperty("--dim", (ss(1.0, 1.8, u) * fold * (.35 + .3 * clamp(Math.abs(dv)))).toFixed(3));
    core.style.opacity = (dv < 0 ? 1 - .95 * ss(.3, 1.2, -dv) : 1).toFixed(3);
    core.style.setProperty("--crop", (ss(9.65, 10.35, u) * CROP).toFixed(4));

    const lineIn = ss(1.1, 1.8, u) * fold;
    over.style.opacity = lineIn.toFixed(3);
    LINKS.forEach((l, k) => {
      const a = l.a === VIDEO ? +core.style.opacity : op[l.a], b = l.b === VIDEO ? +core.style.opacity : op[l.b];
      const near = 1 - clamp(Math.min(Math.abs(l.a - focus), Math.abs(l.b - focus)) - .1);
      const v = Math.min(1, (a + b) / 2 * 1.3) * (.5 + .5 * near);
      const el = links[k];
      el.style.opacity = clamp(v * (l.s === 0 ? .95 : .45)).toFixed(3);
      if (v < .01 || lineIn < .005) return;
      const A = project(l.a, ...l.pa), B = project(l.b, ...l.pb), dy = B[1] - A[1], wob = l.s * 30;
      el.setAttribute("d", `M${A[0].toFixed(1)} ${A[1].toFixed(1)} C ${(A[0] + 60 + wob).toFixed(1)} ${(A[1] + dy * .35).toFixed(1)}, ${(B[0] - 60 - wob).toFixed(1)} ${(B[1] - dy * .35).toFixed(1)}, ${B[0].toFixed(1)} ${B[1].toFixed(1)}`);
      el.style.strokeDashoffset = (1 - ss(1.1, 1.9, u)).toFixed(3);
    });

    show(T.hero, 1 - ss(0, .2, u), -12);
    show(T.intro, win(u, 1.2, 1.95));
    lit.forEach((v, i) => show(T["c" + i], v));
    show(T.rail, win(u, 2.4, 9.45, .25), 8);
    railBars.forEach((b, i) => b.style.transform = `scaleX(${ss(2.4 + i * 1.45, 3.45 + i * 1.5, u).toFixed(3)})`);

    const rise = ease(clamp((u - 9.75) / .8));
    endPanel.style.transform = `translate3d(0, ${((1 - rise) * 105).toFixed(2)}%, 0)`;
    endPanel.style.visibility = rise < .001 ? "hidden" : "visible";
    const lw = clamp((u - 10.5) / 1.25) * (endWords.length + 1);
    endWords.forEach((el, i) => el.style.opacity = (.32 + .68 * clamp(lw - i)).toFixed(3));
    sec.style.setProperty("--logos", clamp((u - 11.35) / .7).toFixed(3));      // logos settle in after the tagline
  }

  /* ---------- refraction: blurred, shifted, magnified footage inside each glass pane ---------- */
  const srcC = document.createElement("canvas"); srcC.width = 320; srcC.height = 180;
  const sctx = srcC.getContext("2d");
  let refrOK = true, lastRefr = 0;
  function refract(now) {
    if (!refrOK || now - lastRefr < 40 || vid.readyState < 2) return;
    lastRefr = now;
    try {
      sctx.filter = "blur(7px) saturate(1.15)"; sctx.drawImage(vid, -12, -8, 344, 196); sctx.filter = "none";
      GLASS.forEach((ctx, k) => {
        if (!ctx || op[k] < .02) return;
        const d = k - VIDEO, z = 1.06 + Math.abs(d) * .04, w = 320 * z, h = 180 * z;
        ctx.drawImage(srcC, (320 - w) / 2 - d * 22, (180 - h) / 2 - d * 30, w, h);   // the pane bends the image it sits over
      });
    } catch (e) { refrOK = false; sec.classList.add("no-refract"); }
  }

  /* ---------- loops ---------- */
  const uNow = () => clamp(-sec.getBoundingClientRect().top / vh, 0, END);
  let target = 0, cur = 0, last = 0, active = false, raf = 0;
  function loop(now) {
    raf = 0;
    const dt = Math.min(64, now - (last || now)); last = now;
    cur += (target - cur) * (reduce ? 1 : 1 - Math.exp(-dt / 110));
    if (Math.abs(target - cur) < .0004) cur = target;
    render(cur);
    pulses.forEach((el, k) => {
      const v = +links[k].style.opacity;
      if (reduce || v < .2 || !links[k].getAttribute("d")) { el.style.opacity = 0; return; }
      const path = links[k], L = path.getTotalLength(), f = ((now / 1000) * (.22 + (k % 3) * .03) + k * .29) % 1, pt = path.getPointAtLength(f * L);
      el.setAttribute("x", (pt.x - 2.5).toFixed(1)); el.setAttribute("y", (pt.y - 2.5).toFixed(1));
      el.style.opacity = (Math.sin(f * Math.PI) * v).toFixed(3);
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
