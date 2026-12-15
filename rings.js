/* Channels → Rings. The section pins for ~2 screens.
 *  Frame 1 (constant): the scattered "separate channels" tools are simply there when you arrive.
 *  Scroll a little past the pin → the animation plays once, start to finish (dots → converge → solid rings →
 *  the AI card expands, types its title and the options waterfall in). The header flips to "Now Sing" as the
 *  dots start converging. Scrolling back above the trigger returns to frame 1. */
(() => {
  const sec = document.getElementById("rings");
  if (!sec || !window.AvocaRings) return;
  const scroller = sec.querySelector(".rg-scroll"), copies = [...sec.querySelectorAll(".rg-copy")];
  const FRAME1 = 2200;       // before-screen fully in, each piece already has its channel dot
  const FLIP = 2850 + 400;   // header flips as the dots start to converge (ring timeline offset + travel start)
  const TRIGGER = -0.04;   // a touch before the section pins      // fraction of the pinned scroll that starts the animation
  const PHONE = matchMedia("(max-width: 760px)").matches; // phones: no pin, rings centred, plays on scroll-in, list under the rings
  let step = 0, settled = false;
  const setHead = (i) => copies.forEach((c, j) => c.classList.toggle("on", copies.length === 1 || j === i)); // (Dec 15) one combined header now
  // Cleaner before-screen (Ramp-like): drop the big washed-out backdrop, show the UI pieces crisp as separate floating
  // cards with a soft shadow instead of faint overlapping greys.
  const items = window.AVOCA_INTRO.items;
  items.forEach((c) => (c.opacity = 0)); // background product pieces hidden for now — just the channel dots
  let chaos = null;
  const R = AvocaRings.mount(document.getElementById("ringsMount"), {
    intro: window.AVOCA_INTRO, transparent: true, autoplay: false, speed: 1.4, ringX: PHONE ? 0 : -300, order: "ombre", // outer → inner: light blue, brand blue, deep blue, navy
    onTick: (t, total) => { setHead(t >= FLIP ? 1 : 0); if (t >= total - 1300 && step === 1 && !settled) { settled = true; mount.classList.remove("rg-building"); anchor(); setAct(REST); list.classList.add("in"); logo.classList.add("in"); hot = null; R.focusRing(null); startCycle(); } }, // every ring lit (the build ran dimmed)
  });
  // soft card shadow on each UI piece
  (() => {
    const svg = document.querySelector("#ringsMount svg"), NS = "http://www.w3.org/2000/svg";
    const defs = svg.querySelector("defs") || svg.insertBefore(document.createElementNS(NS, "defs"), svg.firstChild);
    defs.insertAdjacentHTML("beforeend", '<filter id="cxShadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#0D204F" flood-opacity=".10"/></filter>');
    items.forEach((c) => c.g && c.g.setAttribute("filter", "url(#cxShadow)"));
  })();
  R.setShowLabels(true);
  R.seek(FRAME1);
  window.avocaRings = R;

  function setStep(s) {
    if (s === step) return;
    step = s;
    if (s !== 1) { setAct(null); list.classList.remove("in"); logo.classList.remove("in"); mount.classList.remove("rg-building"); setHot(null); settled = false; touched = false; }
    if (s === 1) { R.play(FRAME1); mount.classList.add("rg-building"); R.focusRing("none"); } // everything builds dimmed; blue rises to full when it becomes the default
    else { R.pause(); R.seek(FRAME1); }
  }
  function onScroll() {
    const r = scroller.getBoundingClientRect(), total = scroller.offsetHeight - innerHeight;
    if (step === 1) return; // one-way: once the build has triggered it stays built (scrolling back up never rewinds it)
    if (PHONE) { if (mount.getBoundingClientRect().top < innerHeight * .7) setStep(1); return; }
    if (-r.top / total >= TRIGGER) setStep(1);
  }
  addEventListener("scroll", onScroll, { passive: true });

  // end state: hover a ring → it stays vivid, the rest dim, and the list on the left highlights that ring
  const CARDS = {
    blue: { title: "Here’s what came in overnight", lines: [
      ["responder", "14 after-hours calls answered. 9 booked.", "Responder", "blue"],
      ["scheduler", "3 jobs self-booked from your website.", "Scheduler", "blue"],
      ["phone", "2 emergencies sent to the on-call tech.", "Responder", "blue"]] },
    navy: { title: "Your board has room next week", lines: [
      ["campaigns", "Next week is 62% booked. Run a rehash?", "Outbound", "navy"],
      ["megaphone", "48 memberships renew this month. Remind?", "Outbound", "navy"],
      ["chats", "6 cancelled jobs. Text to reschedule?", "Outbound", "navy"]] },
    orange: { title: "Leads that need you today", lines: [
      ["speed", "5 new Angi leads, all reached in 60s.", "Speed to Lead", "orange"],
      ["coach", "9 callers didn’t book yesterday. Call back?", "Coach", "orange"],
      ["trend", "Booking rate is up 12% this week.", "Coach", "orange"]] },
    gold: { title: "Demand you can create", lines: [
      ["attract", "Water heater searches up 30% near you.", "Attract", "gold"],
      ["mailboxFile", "212 unsold estimates. Mail them a nudge?", "Direct Mail", "gold"],
      ["globe", "Your AC repair page now ranks #3.", "Attract", "gold"]] },
  };
  const RING_INFO = {
    blue: ["Book every job", "Responder answers every call and Simple Scheduler puts the job straight on the board."],
    navy: ["Fill the board", "Outbound Campaigns reach past customers and unsold estimates the moment capacity opens up."],
    orange: ["Win every lead", "Speed-to-Lead reaches new leads in seconds, and Coach scores every call so the team closes more."],
    gold: ["Grow demand", "Attract brings in new searches and AI-Powered Direct Mail reaches homes before they need you."],
  };
  // end state: three value statements beside the rings. No item is active by default; hover (or tap) one to open
  // a small box of key abilities underneath it.
  const PH = (d) => `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  const IC = {"team": "M244.8,150.4a8,8,0,0,1-11.2-1.6A51.6,51.6,0,0,0,192,128a8,8,0,0,1-7.37-4.89,8,8,0,0,1,0-6.22A8,8,0,0,1,192,112a24,24,0,1,0-23.24-30,8,8,0,1,1-15.5-4A40,40,0,1,1,219,117.51a67.94,67.94,0,0,1,27.43,21.68A8,8,0,0,1,244.8,150.4ZM190.92,212a8,8,0,1,1-13.84,8,57,57,0,0,0-98.16,0,8,8,0,1,1-13.84-8,72.06,72.06,0,0,1,33.74-29.92,48,48,0,1,1,58.36,0A72.06,72.06,0,0,1,190.92,212ZM128,176a32,32,0,1,0-32-32A32,32,0,0,0,128,176ZM72,120a8,8,0,0,0-8-8A24,24,0,1,1,87.24,82a8,8,0,1,0,15.5-4A40,40,0,1,0,37,117.51,67.94,67.94,0,0,0,9.6,139.19a8,8,0,1,0,12.8,9.61A51.6,51.6,0,0,1,64,128,8,8,0,0,0,72,120Z", "inbox": "M216,80H184V48a16,16,0,0,0-16-16H40A16,16,0,0,0,24,48V176a8,8,0,0,0,13,6.22L72,154V184a16,16,0,0,0,16,16h93.59L219,230.22a8,8,0,0,0,5,1.78,8,8,0,0,0,8-8V96A16,16,0,0,0,216,80ZM66.55,137.78,40,159.25V48H168v88H71.58A8,8,0,0,0,66.55,137.78ZM216,207.25l-26.55-21.47a8,8,0,0,0-5-1.78H88V152h80a16,16,0,0,0,16-16V96h32Z", "handoff": "M213.66,181.66l-32,32a8,8,0,0,1-11.32-11.32L188.69,184H48a8,8,0,0,1,0-16H188.69l-18.35-18.34a8,8,0,0,1,11.32-11.32l32,32A8,8,0,0,1,213.66,181.66Zm-139.32-64a8,8,0,0,0,11.32-11.32L67.31,88H208a8,8,0,0,0,0-16H67.31L85.66,53.66A8,8,0,0,0,74.34,42.34l-32,32a8,8,0,0,0,0,11.32Z", "chart": "M224,200h-8V40a8,8,0,0,0-8-8H152a8,8,0,0,0-8,8V80H96a8,8,0,0,0-8,8v40H48a8,8,0,0,0-8,8v64H32a8,8,0,0,0,0,16H224a8,8,0,0,0,0-16ZM160,48h40V200H160ZM104,96h40V200H104ZM56,144H88v56H56Z", "revenue": "M152,120H136V56h8a32,32,0,0,1,32,32,8,8,0,0,0,16,0,48.05,48.05,0,0,0-48-48h-8V24a8,8,0,0,0-16,0V40h-8a48,48,0,0,0,0,96h8v64H104a32,32,0,0,1-32-32,8,8,0,0,0-16,0,48.05,48.05,0,0,0,48,48h16v16a8,8,0,0,0,16,0V216h16a48,48,0,0,0,0-96Zm-40,0a32,32,0,0,1,0-64h8v64Zm40,80H136V136h16a32,32,0,0,1,0,64Z", "score": "M239.18,97.26A16.38,16.38,0,0,0,224.92,86l-59-4.76L143.14,26.15a16.36,16.36,0,0,0-30.27,0L90.11,81.23,31.08,86a16.46,16.46,0,0,0-9.37,28.86l45,38.83L53,211.75a16.38,16.38,0,0,0,24.5,17.82L128,198.49l50.53,31.08A16.4,16.4,0,0,0,203,211.75l-13.76-58.07,45-38.83A16.43,16.43,0,0,0,239.18,97.26Zm-15.34,5.47-48.7,42a8,8,0,0,0-2.56,7.91l14.88,62.8a.37.37,0,0,1-.17.48c-.18.14-.23.11-.38,0l-54.72-33.65a8,8,0,0,0-8.38,0L69.09,215.94c-.15.09-.19.12-.38,0a.37.37,0,0,1-.17-.48l14.88-62.8a8,8,0,0,0-2.56-7.91l-48.7-42c-.12-.1-.23-.19-.13-.5s.18-.27.33-.29l63.92-5.16A8,8,0,0,0,103,91.86l24.62-59.61c.08-.17.11-.25.35-.25s.27.08.35.25L153,91.86a8,8,0,0,0,6.75,4.92l63.92,5.16c.15,0,.24,0,.33.29S224,102.63,223.84,102.73Z", "record": "M128,24C74.17,24,32,48.6,32,80v96c0,31.4,42.17,56,96,56s96-24.6,96-56V80C224,48.6,181.83,24,128,24Zm80,104c0,9.62-7.88,19.43-21.61,26.92C170.93,163.35,150.19,168,128,168s-42.93-4.65-58.39-13.08C55.88,147.43,48,137.62,48,128V111.36c17.06,15,46.23,24.64,80,24.64s62.94-9.68,80-24.64ZM69.61,53.08C85.07,44.65,105.81,40,128,40s42.93,4.65,58.39,13.08C200.12,60.57,208,70.38,208,80s-7.88,19.43-21.61,26.92C170.93,115.35,150.19,120,128,120s-42.93-4.65-58.39-13.08C55.88,99.43,48,89.62,48,80S55.88,60.57,69.61,53.08ZM186.39,202.92C170.93,211.35,150.19,216,128,216s-42.93-4.65-58.39-13.08C55.88,195.43,48,185.62,48,176V159.36c17.06,15,46.23,24.64,80,24.64s62.94-9.68,80-24.64V176C208,185.62,200.12,195.43,186.39,202.92Z", "sync": "M224,48V96a8,8,0,0,1-8,8H168a8,8,0,0,1,0-16h28.69L182.06,73.37a79.56,79.56,0,0,0-56.13-23.43h-.45A79.52,79.52,0,0,0,69.59,72.71,8,8,0,0,1,58.41,61.27a96,96,0,0,1,135,.79L208,76.69V48a8,8,0,0,1,16,0ZM186.41,183.29a80,80,0,0,1-112.47-.66L59.31,168H88a8,8,0,0,0,0-16H40a8,8,0,0,0-8,8v48a8,8,0,0,0,16,0V179.31l14.63,14.63A95.43,95.43,0,0,0,130,222.06h.53a95.36,95.36,0,0,0,67.07-27.33,8,8,0,0,0-11.18-11.44Z", "view": "M104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48Z", "locations": "M240,208H224V96a16,16,0,0,0-16-16H144V32a16,16,0,0,0-24.88-13.32L39.12,72A16,16,0,0,0,32,85.34V208H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM208,96V208H144V96ZM48,85.34,128,32V208H48ZM112,112v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm-32,0v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm0,56v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Zm32,0v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Z", "grow": "M240,56v64a8,8,0,0,1-16,0V75.31l-82.34,82.35a8,8,0,0,1-11.32,0L96,123.31,29.66,189.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0L136,140.69,212.69,64H168a8,8,0,0,1,0-16h64A8,8,0,0,1,240,56Z", "connect": "M237.66,66.34a8,8,0,0,0-11.32,0L192,100.69,155.31,64l34.35-34.34a8,8,0,1,0-11.32-11.32L144,52.69,117.66,26.34a8,8,0,0,0-11.32,11.32L112.69,44l-53,53a40,40,0,0,0,0,56.57l15.71,15.71L26.34,218.34a8,8,0,0,0,11.32,11.32l49.09-49.09,15.71,15.71a40,40,0,0,0,56.57,0l53-53,6.34,6.35a8,8,0,0,0,11.32-11.32L203.31,112l34.35-34.34A8,8,0,0,0,237.66,66.34ZM147.72,185a24,24,0,0,1-33.95,0L71,142.23a24,24,0,0,1,0-33.95l53-53L200.69,132Z"};
  // Carey (Slack, 2026-12-09): only these three (shortened, Carey Dec 10), each with its own little visual inside the rings (.rg-viz below)
  const POINTS = [
    ["One place for the whole team", "team"],
    ["One source of truth", "chart"],
    ["Grows with your business", "locations"],
  ];
  const DESC = ["CSRs, dispatchers, and managers work from one AI operating layer.", "Calls, leads, campaigns and revenue in one dashboard.", "Every location side by side, run from one account."];
  const list = document.createElement("aside");
  list.className = "rg-list rg-points";
  list.innerHTML = POINTS.map(([t, ic], i) =>
    `<div class="rg-li" data-i="${i}" tabindex="0"><div class="rg-li-head"><span class="rg-ico">${PH(IC[ic])}</span><h3>${t}</h3></div>` +
    `<div class="rg-box"><div><div class="rg-box-in"><p class="rg-desc">${DESC[i]}</p></div></div></div></div>`).join("");
  let act = null;
  const REST = "0"; // 01 is open once the build settles; the three then take turns until someone hovers the list
  // centre the list on the rings at its open height (one box is always open once settled). Measured from the closed
  // height + one box, so switching between statements never shifts the list under the cursor.
  const anchor = () => {
    const box = list.querySelector(".rg-box-in"); if (PHONE || !list.offsetHeight || !box) return;
    const closed = [...list.children].reduce((h, li) => h + li.querySelector(".rg-li-head").offsetHeight, 0) + 30 * (list.children.length - 1);
    const open = closed + box.offsetHeight + parseFloat(getComputedStyle(box).marginTop);
    list.style.translate = `0 ${-open / 2}px`;
  };
  addEventListener("resize", anchor);
  function setAct(i) {
    act = i;
    list.classList.toggle("has-act", i != null);
    list.querySelectorAll(".rg-li").forEach((li) => li.classList.toggle("act", li.dataset.i === String(i)));
    const v = settled && i != null ? String(i) : "";
    if (v !== mount.dataset.v) { mount.dataset.v = v; runTeam(v === "0"); }
  }
  // the three take turns every few seconds after the build; hovering, focusing or tapping the list hands it to the visitor
  let cycle = 0, took = false;
  const startCycle = () => { clearInterval(cycle); cycle = setInterval(() => { if (!took && settled) setAct(String((+act + 1) % POINTS.length)); }, 6500); };
  const take = () => { took = true; clearInterval(cycle); };
  list.addEventListener("mouseover", (e) => { const li = e.target.closest(".rg-li"); if (li) { take(); setAct(li.dataset.i); } });
  list.addEventListener("focusin", (e) => { const li = e.target.closest(".rg-li"); if (li) { take(); setAct(li.dataset.i); } });
  list.addEventListener("click", (e) => { const li = e.target.closest(".rg-li"); if (li) { take(); setAct(li.dataset.i); } }); // the open statement stays open (its visual stays up)
  const mount = document.getElementById("ringsMount");
  // the list and a spinning Avoca mark live inside the ring stage, so both stay locked to the rings' centre line
  // (finale ring centre = 30% across, 50% down the stage; see ringX)
  const logo = document.createElement("img");
  logo.className = "rg-logo"; logo.src = "assets/avoca-spin-navy.svg"; logo.alt = "";
  const viz = document.createElement("div");
  viz.className = "rg-viz"; viz.setAttribute("aria-hidden", "true");
  // node spots on the finished rings, as % of the rings' outer square (measured at 1440; everything scales with the stage)
  const SPOT = { a: [50, 0], b: [84.4, 22.4], c: [96.9, 60.7], d: [71.6, 94.9], e: [30.7, 89.8], f: [3.1, 60.7], g: [14, 21.1] };
  const TEAM = [
    { name: "Maria · CSR", c: "#0072CE", from: [38, 36], go: [["g", "Booked AC tune-up"], ["e", "Called back"], ["f", "Booked drain repair"]] },
    { name: "Dave · Dispatch", c: "#0B4A9E", from: [58, 66], go: [["d", "Assigned to Mike"], ["c", "Moved to 2 PM"], ["e", "Sent tech ETA"]] },
    { name: "Avo · AI", c: "#0D204F", from: [64, 34], go: [["a", "Texted back in 30s"], ["b", "Booked water heater"], ["g", "Flagged for review"]] },
  ];
  const BARS = [["Calls", 46, "#0072CE"], ["Leads", 27, "#7FBCF0"], ["Campaigns", 18, "#0B4A9E"], ["Web", 9, "#0D204F"]];
  const LOCS = [["Dallas", 72], ["Fort Worth", 68], ["Austin", 64], ["San Antonio", 61]];
  const tick = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3 4.7-4.9" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  viz.innerHTML =
    `<div class="rgv rgv-team">${TEAM.map((m) => `<div class="rgv-cur" style="--c:${m.c};left:${m.from[0]}%;top:${m.from[1]}%"><svg class="rgv-arrow" viewBox="0 0 14 16"><path d="M1 1l12 6.4-5.3 1.4L5.2 14z"/></svg><b>${m.name}</b><i></i></div>`).join("")}</div>` +
    `<div class="rgv rgv-data"><div class="rgv-card"><div class="rgv-row"><span class="rgv-k">Booked revenue · this month</span><em class="rgv-up">+31%</em></div><b class="rgv-big">$1.24M</b>` +
    `<svg class="rgv-spark" viewBox="0 0 200 44" preserveAspectRatio="none"><path class="rgv-area" d="M0 40 L0 34 C20 32 30 30 45 31 S70 24 85 25 S110 20 125 17 S150 14 165 9 S190 6 200 4 L200 44 L0 44Z"/><path class="rgv-line" pathLength="1" d="M0 34 C20 32 30 30 45 31 S70 24 85 25 S110 20 125 17 S150 14 165 9 S190 6 200 4"/></svg>` +
    `<div class="rgv-bars">${BARS.map(([n, v, c], k) => `<div class="rgv-bar" style="--w:${v}%;--c:${c};--k:${k}"><span>${n}</span><i></i><em>${v}%</em></div>`).join("")}</div></div></div>` +
    `<div class="rgv rgv-loc"><div class="rgv-card"><div class="rgv-row"><span class="rgv-k">Booking rate by location</span><span class="rgv-sel">All locations</span></div>` +
    `<div class="rgv-bars">${LOCS.map(([n, v], k) => `<div class="rgv-bar${k === 3 ? " rgv-new" : ""}" style="--w:${v}%;--c:${k === 3 ? "#7FBCF0" : "#0072CE"};--k:${k}"><span>${n}</span><i></i><em>${v}%</em></div>`).join("")}</div>` +
    `<div class="rgv-cfg"><span>Same hours and pricing everywhere</span><i class="rgv-tog"></i></div><div class="rgv-ok">${tick}Synced to 4 locations</div></div></div>`;
  // team: each cursor walks between nodes on the rings, clicks one (a ripple) and says what it did
  let teamTok = 0;
  function runTeam(on) {
    const tok = ++teamTok, curs = [...viz.querySelectorAll(".rgv-cur")];
    curs.forEach((el, k) => { el.classList.remove("say"); el.style.left = TEAM[k].from[0] + "%"; el.style.top = TEAM[k].from[1] + "%"; });
    if (!on) return;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    curs.forEach(async (el, k) => {
      const m = TEAM[k];
      await wait(500 + k * 900);
      for (let n = 0; tok === teamTok; n = (n + 1) % m.go.length) {
        const [spot, said] = m.go[n], [x, y] = SPOT[spot];
        el.classList.remove("say"); el.style.left = x + "%"; el.style.top = y + "%";
        el.classList.toggle("rgv-left", x > 60); // pills hang left of the tip near the right edge
        await wait(1150); if (tok !== teamTok) return;
        const tap = document.createElement("span"); tap.className = "rgv-tap"; tap.style.cssText = `left:${x}%;top:${y}%;--c:${m.c}`;
        viz.firstElementChild.append(tap); setTimeout(() => tap.remove(), 700);
        el.querySelector("i").innerHTML = tick + said; el.classList.add("say");
        await wait(1900);
      }
    });
  }
  mount.append(logo, viz);
  if (PHONE) mount.after(list); else mount.append(list);
  let hot = null;
  function setHot(r, fromList) {
    if (r === hot) return;
    hot = r; R.focusRing(r);
    R.setCard(r ? CARDS[r] : null, r || "blue");
    mount.style.cursor = r ? "pointer" : "";
  }
  // rest state: every ring lit; hovering a ring lights just that one
  let touched = false;
  const rest = () => null;
  mount.addEventListener("mousemove", (e) => {
    if (step !== 1 || R.isPlaying() || !settled || e.target.closest(".rg-list")) return; // the list drives its own ring
    const r = R.ringAt(e.clientX, e.clientY);
    if (r) setHot(r);
  });
  mount.addEventListener("mouseleave", () => { if (settled) setHot(rest()); });
  addEventListener("avoca:pause", (e) => {
    if (e.detail) { sec.dataset.was = R.isPlaying() ? "1" : ""; R.pause(); } else if (sec.dataset.was) R.play();
  });
  // (Dec 15) Esteban: no build animation and no pin: the section opens on the finished rings (the end state), under one
  // combined header. Seeking to the end runs the same settle step the animation used to finish on.
  step = 1; R.seek(1e9);
})();
