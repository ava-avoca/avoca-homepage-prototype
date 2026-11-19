/* v1 masthead: mute toggle for the hero footage, and the "Latest bookings" list that rotates through sets
 * (Mercor's "Latest roles" pattern). Booking rows are illustrative placeholder data. */
(() => {
  const v = document.getElementById("eraVideo"), mute = document.getElementById("mxMute");
  if (v && mute) mute.addEventListener("click", () => {
    v.muted = !v.muted;
    if (!v.muted) { v.volume = 1; v.play().catch(() => {}); }
    mute.setAttribute("aria-pressed", String(!v.muted));
    mute.setAttribute("aria-label", v.muted ? "Unmute video" : "Mute video");
  });

  const SETS = [
    [["AC replacement", "$9,800", "Booked 2 min ago · Worcester, MA"], ["Water heater install", "$2,450", "Booked 4 min ago · Providence, RI"], ["Panel upgrade", "$3,200", "Booked 7 min ago · Hartford, CT"]],
    [["Furnace tune-up", "$189", "Booked 1 min ago · Nashua, NH"], ["Drain cleaning", "$325", "Booked 3 min ago · Quincy, MA"], ["Heat pump estimate", "$14,500", "Booked 6 min ago · Portland, ME"]],
    [["Sump pump repair", "$640", "Booked 2 min ago · Stamford, CT"], ["EV charger install", "$1,850", "Booked 5 min ago · Burlington, VT"], ["Ductless mini-split", "$7,200", "Booked 8 min ago · Lowell, MA"]],
  ];
  const list = document.getElementById("mxList"), dots = document.querySelector(".mx-dots");
  if (!list || !dots) return;
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const render = (k) => { list.innerHTML = SETS[k].map(([t, val, sub]) => `<li><div class="mx-row"><b>${t}</b><span>${val}</span></div><small>${sub}</small></li>`).join(""); };
  dots.innerHTML = SETS.map((_, k) => `<button type="button" role="tab" aria-label="Set ${k + 1}"></button>`).join("");
  const btns = [...dots.children];
  let cur = 0, timer;
  const mark = () => btns.forEach((b, k) => b.setAttribute("aria-selected", String(k === cur)));
  function show(k) {
    if (k === cur) return;
    cur = k; mark();
    if (REDUCED) return render(k);
    list.classList.add("out");
    setTimeout(() => {
      render(k); list.classList.remove("out"); list.classList.add("in");
      void list.offsetWidth; list.classList.remove("in");
    }, 380);
  }
  const loop = () => { clearInterval(timer); timer = setInterval(() => show((cur + 1) % SETS.length), 5000); };
  btns.forEach((b, k) => b.addEventListener("click", () => { show(k); loop(); }));
  render(0); mark(); loop();
})();

/* Legibility: much of the Home Hero cut is bright UI footage, so the overlay ink follows the frame.
 * Every 250ms the area under the overlay is sampled (tiny canvas); bright frames switch the overlay to navy. */
(() => {
  const v = document.getElementById("eraVideo"), stage = document.querySelector(".mx-stage");
  if (!v || !stage) return;
  const c = document.createElement("canvas"); c.width = 32; c.height = 18;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  let light = false, broken = false;
  function sample() {
    if (broken || v.readyState < 2 || document.hidden) return;
    try {
      ctx.drawImage(v, 0, 0, 32, 18);
      const d = ctx.getImageData(0, 0, 32, 18).data;
      let sum = 0, n = 0;
      for (let y = 0; y < 18; y++) for (let x = 0; x < 32; x++) {
        if (y > 3 && y < 10) continue;            // the overlay lives in the top band and the bottom ~45%
        const i = (y * 32 + x) * 4; sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; n++;
      }
      const lum = sum / n;                         // hysteresis so mid-tone frames don't flicker
      const next = light ? lum > 140 : lum > 165;
      if (next !== light) { light = next; stage.classList.toggle("mx-light", light); }
    } catch (e) { broken = true; }                 // canvas tainted (e.g. Safari native HLS): keep white ink + scrim
  }
  setInterval(sample, 250);
})();
