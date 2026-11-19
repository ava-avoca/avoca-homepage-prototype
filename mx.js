/* v1 masthead: mute toggle for the hero footage, and the "Latest bookings" list that rotates through sets
 * (Mercor's "Latest roles" pattern), synced to which customer is on screen. */
(() => {
  const v = document.getElementById("eraVideo"), mute = document.getElementById("mxMute");
  if (v && mute) mute.addEventListener("click", () => {
    v.muted = !v.muted;
    if (!v.muted) { v.volume = 1; v.play().catch(() => {}); }
    mute.setAttribute("aria-pressed", String(!v.muted));
    mute.setAttribute("aria-label", v.muted ? "Unmute video" : "Mute video");
  });

  // The hero loop is 9 sections of 7s: Sila, Genz-Ryan, Four Seasons, three times over. The logo, proof stats and
  // latest bookings follow whichever customer is on screen. Stats are from each customer's story film; bookings are illustrative.
  const A = "assets/";
  const CUST = [
    { name: "Sila Services", logo: A + "v1/image938.png", w: 69, h: 32, story: "customer.html?slug=sila-services", btn: "Read Sila’s story",
      stats: [["$100M+", "Revenue: $100M+ booked through Avoca (Jan. to Oct. ‘26)"], ["100,000+", "Jobs booked: 100,000+ by Avoca (Jan. to Oct. ‘26)"]],
      rows: [["AC repair", "$640", "Booked 2 min ago · King of Prussia, PA"], ["Water heater install", "$2,450", "Booked 4 min ago · Cherry Hill, NJ"], ["Panel upgrade", "$3,200", "Booked 7 min ago · Wilmington, DE"]] },
    { name: "Genz-Ryan", logo: A + "customers/genzryan-logo.svg", w: 96, h: 32, white: true, story: "customer.html?slug=genz-ryan-outbound", btn: "Read Genz-Ryan’s story",
      stats: [["+25%", "Conversion rate since turning on the Avoca AI CSR"], ["100%", "Of incoming calls answered by Avoca AI"]],
      rows: [["Furnace repair", "$480", "Booked 1 min ago · Burnsville, MN"], ["Drain cleaning", "$325", "Booked 3 min ago · Eagan, MN"], ["AC replacement", "$9,800", "Booked 6 min ago · Lakeville, MN"]] },
    { name: "Four Seasons", text: "Four Seasons", story: "customers.html", btn: "See all customer stories",
      stats: [["150,000+", "Talk minutes handled by Avoca"], ["50%", "Of inbound calls handled by Avoca AI"]],
      rows: [["Furnace tune-up", "$189", "Booked 2 min ago · Naperville, IL"], ["Sump pump repair", "$640", "Booked 5 min ago · Oak Lawn, IL"], ["Heat pump estimate", "$14,500", "Booked 8 min ago · Schaumburg, IL"]] },
  ];
  const list = document.getElementById("mxList"), dots = document.querySelector(".mx-dots"), stage = document.querySelector(".mx-stage");
  if (!list || !dots || !stage || !v) return;
  const logo = stage.querySelector(".mx-logo"), stats = [...stage.querySelectorAll(".mx-stat")], more = stage.querySelector(".mx-more");
  const brand = document.createElement("span"); brand.className = "mx-logo-text"; logo.after(brand);
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fade = [list, ...stats, logo, brand];
  const render = (c) => {
    list.innerHTML = c.rows.map(([t, val, sub]) => `<li><div class="mx-row"><b>${t}</b><span>${val}</span></div><small>${sub}</small></li>`).join("");
    stats.forEach((st, k) => { st.querySelector("dt").textContent = c.stats[k][0]; st.querySelector("dd").textContent = c.stats[k][1]; });
    if (c.logo) { logo.hidden = false; brand.hidden = true; logo.src = c.logo; logo.width = c.w; logo.height = c.h; logo.alt = c.name; logo.classList.toggle("mx-logo-white", !!c.white); logo.style.width = c.w + "px"; }
    else { logo.hidden = true; brand.hidden = false; brand.textContent = c.text; }
    more.textContent = c.btn; more.href = c.story;
  };
  dots.innerHTML = CUST.map((c, k) => `<button type="button" role="tab" aria-label="${c.name}"></button>`).join("");
  const btns = [...dots.children];
  let cur = -1;
  const mark = () => btns.forEach((b, k) => b.setAttribute("aria-selected", String(k === cur)));
  function show(k) {
    if (k === cur) return;
    const first = cur < 0; cur = k; mark();
    if (first || REDUCED) return render(CUST[k]);
    fade.forEach((el) => el.classList.add("mx-out"));
    setTimeout(() => { render(CUST[k]); fade.forEach((el) => { el.classList.remove("mx-out"); el.classList.add("mx-in"); }); void list.offsetWidth; fade.forEach((el) => el.classList.remove("mx-in")); }, 380);
  }
  const SECTIONS = 9;
  const sectionLen = () => (v.duration && isFinite(v.duration) ? v.duration / SECTIONS : 7);
  const sync = () => show(Math.floor(v.currentTime / sectionLen()) % 3);
  v.addEventListener("timeupdate", sync);
  // dots jump the film to that customer's next section
  btns.forEach((b, k) => b.addEventListener("click", () => {
    const L = sectionLen(), sec = Math.floor(v.currentTime / L);
    let n = sec + 1; while (n % 3 !== k) n++;
    v.currentTime = (n % SECTIONS) * L + 0.05; show(k);
  }));
  show(0);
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
