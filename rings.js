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
  let step = 0, settled = false;
  const setHead = (i) => copies.forEach((c, j) => c.classList.toggle("on", j === i));
  // Cleaner before-screen (Ramp-like): drop the big washed-out backdrop, show the UI pieces crisp as separate floating
  // cards with a soft shadow instead of faint overlapping greys.
  const items = window.AVOCA_INTRO.items;
  items.forEach((c) => (c.opacity = 0)); // background product pieces hidden for now — just the channel dots
  let chaos = null;
  const R = AvocaRings.mount(document.getElementById("ringsMount"), {
    intro: window.AVOCA_INTRO, transparent: true, autoplay: false, ringX: -300,
    onTick: (t, total) => { setHead(t >= FLIP ? 1 : 0); if (t >= total - 1300 && step === 1 && !settled) { settled = true; mount.classList.remove("rg-building"); list.classList.add("in"); logo.classList.add("in"); setHot("blue"); } },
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
    if (s !== 1) { list.classList.remove("in"); logo.classList.remove("in"); mount.classList.remove("rg-building"); setHot(null); settled = false; touched = false; }
    if (s === 1) { R.play(FRAME1); mount.classList.add("rg-building"); R.focusRing("none"); } // everything builds dimmed; blue rises to full when it becomes the default
    else { R.pause(); R.seek(FRAME1); }
  }
  function onScroll() {
    const r = scroller.getBoundingClientRect(), total = scroller.offsetHeight - innerHeight;
    setStep(-r.top / total >= TRIGGER ? 1 : 0);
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
  // end state: three value statements beside the rings (static: not tied to a single ring)
  const POINTS = [
    "A place for all of your team to work from.",
    "A single source of truth from a data and analytics perspective.",
    "A single source of truth.",
  ];
  const list = document.createElement("aside");
  list.className = "rg-list rg-points";
  list.innerHTML = POINTS.map((t, i) =>
    `<div class="rg-li on"><div class="rg-li-head"><b>${String(i + 1).padStart(2, "0")}</b><h3>${t}</h3></div></div>`).join("");
  const mount = document.getElementById("ringsMount");
  // the list and a spinning Avoca mark live inside the ring stage, so both stay locked to the rings' centre line
  // (finale ring centre = 30% across, 50% down the stage; see ringX)
  const logo = document.createElement("img");
  logo.className = "rg-logo"; logo.src = "assets/avoca-spin-navy.svg"; logo.alt = "";
  mount.append(logo, list);
  let hot = null;
  function setHot(r) {
    if (r === hot) return;
    hot = r; R.focusRing(r);
    R.setCard(r ? CARDS[r] : null, r || "blue");
    mount.style.cursor = r ? "pointer" : "";
  }
  // blue stays the default until another ring is hovered; only after that does hovering out show all rings together
  let touched = false;
  const rest = () => (touched ? null : "blue");
  mount.addEventListener("mousemove", (e) => {
    if (step !== 1 || R.isPlaying() || !settled) return;
    const r = R.ringAt(e.clientX, e.clientY);
    if (r && r !== "blue") touched = true;
    setHot(r || rest());
  });
  mount.addEventListener("mouseleave", () => { if (settled) setHot(rest()); });
  addEventListener("avoca:pause", (e) => {
    if (e.detail) { sec.dataset.was = R.isPlaying() ? "1" : ""; R.pause(); } else if (sec.dataset.was) R.play();
  });
  onScroll();
})();
