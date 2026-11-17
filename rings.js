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
  const FLIP = 3200 + 350;   // header flips as the dots start to converge (ring timeline offset + travel start)
  const TRIGGER = 0.12;      // fraction of the pinned scroll that starts the animation
  let step = 0;
  const setHead = (i) => copies.forEach((c, j) => c.classList.toggle("on", j === i));
  // Cleaner before-screen (Ramp-like): drop the big washed-out backdrop, show the UI pieces crisp as separate floating
  // cards with a soft shadow instead of faint overlapping greys.
  const items = window.AVOCA_INTRO.items;
  items.forEach((c) => (c.opacity = 0)); // background product pieces hidden for now — just the channel dots
  let chaos = null;
  const R = AvocaRings.mount(document.getElementById("ringsMount"), {
    intro: window.AVOCA_INTRO, transparent: true, autoplay: false,
    onTick: (t) => setHead(t >= FLIP ? 1 : 0),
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
    if (s !== 1) setHot(null);
    if (s === 1) R.play(FRAME1);
    else { R.pause(); R.seek(FRAME1); }
  }
  function onScroll() {
    const r = scroller.getBoundingClientRect(), total = scroller.offsetHeight - innerHeight;
    setStep(-r.top / total >= TRIGGER ? 1 : 0);
  }
  addEventListener("scroll", onScroll, { passive: true });

  // end state: hover a ring → it stays vivid, the rest dim, and a short note explains that ring (bottom right)
  const RING_INFO = {
    blue: ["Book every job", "Responder answers every call and Simple Scheduler puts the job straight on the board."],
    navy: ["Fill the board", "Outbound Campaigns reach past customers and unsold estimates the moment capacity opens up."],
    orange: ["Win every lead", "Speed-to-Lead reaches new leads in seconds, and Coach scores every call so the team closes more."],
    gold: ["Grow demand", "Attract brings in new searches and AI-Powered Direct Mail reaches homes before they need you."],
  };
  const note = document.createElement("aside");
  note.className = "rg-note"; note.setAttribute("aria-live", "polite");
  note.innerHTML = '<i class="rg-note-dot"></i><h3></h3><p></p>';
  sec.querySelector(".rg-sticky").appendChild(note);
  const mount = document.getElementById("ringsMount");
  let hot = null;
  function setHot(r) {
    if (r === hot) return;
    hot = r; R.focusRing(r);
    if (r) {
      note.querySelector("h3").textContent = RING_INFO[r][0];
      note.querySelector("p").textContent = RING_INFO[r][1];
      note.style.setProperty("--c", AvocaRings.colors[r]);
    }
    note.classList.toggle("on", !!r);
    mount.style.cursor = r ? "pointer" : "";
  }
  mount.addEventListener("mousemove", (e) => setHot(step === 1 && !R.isPlaying() ? R.ringAt(e.clientX, e.clientY) : null));
  mount.addEventListener("mouseleave", () => setHot(null));
  addEventListener("avoca:pause", (e) => {
    if (e.detail) { sec.dataset.was = R.isPlaying() ? "1" : ""; R.pause(); } else if (sec.dataset.was) R.play();
  });
  onScroll();
})();
