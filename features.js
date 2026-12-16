/* v1 product section: scroll-pinned list on the left, one live system diagram on the right (sys.js).
 * While .ft-scroll passes through the viewport the block stays pinned; scroll progress picks the active product
 * and the diagram shows every layer up to it. Phones: the list stacks open and the diagram steps itself when in view. */
(() => {
  const sec = document.getElementById("features");
  if (!sec) return;
  const scroller = sec.querySelector(".ft-scroll");
  // a page can show fewer products (hidden items stay for product.js); data-sys says which stage of the animation each one drives
  const items = [...sec.querySelectorAll(".ft-item:not([hidden])")];
  const stage = (k) => (items[k] && items[k].dataset.sys !== undefined ? +items[k].dataset.sys : k);
  const panel = sec.querySelector(".ft-panel");
  const N = items.length;
  const mobile = matchMedia("(max-width: 760px)");
  let cur = -1;

  let journey = null, chips = null;
  function activate(i) {
    if (i === cur) return;
    cur = i;
    items.forEach((it, j) => { it.classList.toggle("on", j === i); it.classList.toggle("past", j < i); });
    if (journey) journey(i);
    if (chips) chips(i);
  }

  // the diagram panel is as tall as the list with its tallest product open
  function sizePanel() {
    if (mobile.matches) { panel.style.height = ""; return; }
    const list = sec.querySelector(".ft-list"), keep = cur;
    let max = 0;
    items.forEach((_, j) => { items.forEach((x, k) => x.classList.toggle("on", k === j)); sec.classList.add("measuring"); max = Math.max(max, list.offsetHeight); sec.classList.remove("measuring"); });
    items.forEach((x, k) => x.classList.toggle("on", k === keep));
    panel.style.setProperty("--list-h", max + "px");
  }

  /* Scroll stops at each product. A scroll (however fast) moves at most one step: when the step changes the page is held
   * at the start of that step's band until the gesture (incl. trackpad momentum) has died down, so the next product needs
   * a fresh scroll. Steps run -1 (above the section) … N (below it); only 0…N-1 hold. Clicking a product jumps straight there. */
  // a short beat at each step: held at least MIN_HOLD, released once input goes quiet, and never longer than MAX_HOLD,
  // so a long trackpad glide pauses on the step and then carries on instead of feeling stuck
  const MIN_HOLD = 280, QUIET = 120, MAX_HOLD = 520;
  let ticking = false, shown = null, lockY = null, lockAt = 0, quiet = 0, jumping = false;
  const band = () => { const top = scroller.getBoundingClientRect().top + scrollY; return { top, total: scroller.offsetHeight - innerHeight }; };
  function stageNow() {
    const r = scroller.getBoundingClientRect(), total = scroller.offsetHeight - innerHeight;
    if (r.top > 0) return -1;
    if (-r.top >= total) return N;
    return Math.min(N - 1, Math.floor((-r.top / total) * N));
  }
  function show(k) {
    shown = k;
    // above the section (the intro dots): the journey rests empty (no node, no tag, no chips or fade) until step 1 opens
    if (k < 0) { if (journey) journey(-1); cur = -1; return; }
    if (k >= N) return;
    activate(k);
    window.AvocaSys && window.AvocaSys.set(stage(k));
  }
  function release() {
    clearTimeout(quiet);
    quiet = setTimeout(() => {
      const left = MIN_HOLD - (performance.now() - lockAt);
      if (left > 0) { quiet = setTimeout(release, left); return; }
      lockY = null; onScroll();
    }, QUIET);
  }
  // a section with its own short product list (.sg-feat3) doesn't pin or step with the scroll: clicking a title opens it
  // (Dec 11) the homepage list (data-timed) doesn't scroll-jack either: each step plays on a timer, the rail line on the left
  // filling down the open step as the countdown; clicking a step jumps there and restarts its timer
  const timed = sec.hasAttribute("data-timed") && !sec.classList.contains("sg-feat3");
  if (timed) sec.classList.add("ft-timed");
  const clickOnly = sec.classList.contains("sg-feat3") || timed;
  function onScroll() {
    ticking = false;
    if (mobile.matches || clickOnly) return;
    if (lockY !== null) return;                       // held: wheel input is swallowed below, so nothing fights the scroll
    const want = stageNow();
    // only hold for hand scrolling (wheel / trackpad / touch / keys); a jump (nav link, scrollTo) passes straight through
    if (shown === null || jumping || performance.now() - lastInput > 400) { if (want !== shown) show(want); return; }
    if (want === shown) return;
    const dir = Math.sign(want - shown), next = shown + dir;
    show(next);
    if (next < 0 || next >= N) return;               // leaving the section: no hold
    const { top, total } = band();
    lockY = Math.round(dir > 0 ? top + total * next / N + 2 : top + total * (next + 1) / N - 2);
    lockAt = performance.now();
    scrollTo({ top: lockY, behavior: "instant" });
    release();
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  // while a step is held, eat wheel / trackpad momentum (instead of scrolling back, which jitters); each event restarts the quiet timer
  let lastInput = -1e9;
  const swallow = (e) => {
    lastInput = performance.now();
    if (lockY === null || mobile.matches) return;
    if (lastInput - lockAt > MAX_HOLD) { clearTimeout(quiet); lockY = null; return; }   // held long enough: let this input scroll on
    e.preventDefault(); release();
  };
  addEventListener("keydown", (e) => { if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"].includes(e.key)) lastInput = performance.now(); });
  addEventListener("wheel", swallow, { passive: false });
  addEventListener("touchmove", swallow, { passive: false });
  addEventListener("resize", () => { sizePanel(); onScroll(); });

  // clicking a product goes straight to it (one transition, no walking through the steps in between)
  items.forEach((it, i) => it.querySelector(".ft-head").addEventListener("click", () => {
    if (clickOnly) { show(i); return; }
    if (mobile.matches) return;
    const { top, total } = band();
    lockY = null; clearTimeout(quiet); jumping = true;
    show(i);
    scrollTo({ top: Math.round(top + total * ((i + .5) / N)), behavior: "instant" });
    requestAnimationFrame(() => requestAnimationFrame(() => { jumping = false; }));
  }));

  /* One customer through the whole journey (homepage + industry pages: their list carries data-journey).
   * Beside the product scene (desktop: a vertical track; tablet: a band under it), Alejandro (the caller in the call scene)
   * moves to the open step and his lifetime revenue counts up; only the total shows, no per-step amount (Carey, Dec 10).
   * The track has no step line above it (Carey, Dec 10: "remove this"); phones keep it in each step's row.
   * On phones each step ends with his total so far. Illustrative numbers.
   * Five stops: search, reach out, call, the job itself (job texts), due again.
 * Desktop: the column sits to the right of the scene (Carey, Dec 10: "move the lifetime revenue and customer journey to the right"). */
  const JOURNEY_D = [
    { lab: "Search", ev: "Alejandro finds you on Google", add: 0 },
    { lab: "Reach out", ev: "Alejandro books a tune-up by text", add: 129 },
    { lab: "Call", ev: "Alejandro calls and books an AC repair", add: 640 },
    { lab: "The job", ev: "Alejandro joins as a member after the job", add: 199 },
    { lab: "Due again", ev: "Alejandro books a new AC", add: 10800 },
  ];
  const JOURNEY = (window.AVOCA_IND && window.AVOCA_IND.journey) || JOURNEY_D; // the trade's own customer (data/ind-copy/<slug>.json)
  if (sec.querySelector(".ft-list[data-journey]") && (!clickOnly || timed)) {
    // (Dec 11) kept independent of the saved LTV track: each step's tags live in the scene now, as chips over its foot that fade in one by one, instead of boxes under
    // the copy (Carey, Dec 10: "all these boxes removed and maybe incorporated a little bit more into the animation")
    const fx = document.createElement("div");
    fx.className = "ft-fx"; fx.setAttribute("aria-hidden", "true");
    const sets = items.map((it) => {
      const g = document.createElement("div"), t = it.querySelector(".ft-tags");
      g.className = "fx-set";
      if (t) g.innerHTML = t.innerHTML;
      [...g.children].forEach((c, j) => c.style.setProperty("--d", 250 + j * 110 + "ms"));
      fx.appendChild(g);
      return g;
    });
    panel.appendChild(fx); sec.classList.add("has-fx");
    // (Dec 14) Esteban: the chip strip stays inside the product moment's box (the scaled .pd-cv), not the wider panel
    const fit = () => {
      const c = panel.querySelector("#prod .pd-cv");
      if (!c || !c.offsetWidth) { fx.style.left = fx.style.right = ""; return; }
      const p = panel.getBoundingClientRect(), r = c.getBoundingClientRect();
      fx.style.left = Math.max(0, r.left - p.left) + "px"; fx.style.right = Math.max(0, p.right - r.right) + "px";
    };
    new ResizeObserver(fit).observe(panel); addEventListener("load", fit);
    chips = (k) => { fit(); sets.forEach((g, j) => g.classList.toggle("on", j === k)); };
  }
  /* SAVED COMPONENT: "LTV track" (lifetime-value journey column). Turned off Dec 11 (Esteban: "remove the LTV section but tag it
   * as a component to save"). Everything below is intact; set LTV_TRACK = true to bring it back. */
  const LTV_TRACK = false;
  if (LTV_TRACK && sec.querySelector(".ft-list[data-journey]") && (!clickOnly || timed) && N === JOURNEY.length) {
    const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const money = (v) => "$" + v.toLocaleString("en-US");
    const tot = JOURNEY.map((_, k) => JOURNEY.slice(0, k + 1).reduce((a, x) => a + x.add, 0));
    const pct = (k) => (k / (N - 1)) * 100 + "%";
    const face = '<span class="lt-me"><img src="assets/av3.webp" alt="" /></span>';
    const dots = (k) => '<span class="lt-dots">' + JOURNEY.map((_, j) => `<i class="${j <= k ? "on" : ""}"></i>`).join("") + "</span>";
    items.forEach((it, k) => {
      const inner = it.querySelector(".ft-inner"); if (!inner) return;
      const row = document.createElement("div");
      row.className = "ft-ltv-m"; row.setAttribute("aria-hidden", "true");
      row.innerHTML = `${face}<span class="lt-ev">${JOURNEY[k].ev}${dots(k)}</span><span class="lt-sum"><small>Lifetime value</small><b class="lt-n">${money(tot[k])}</b></span>`;
      inner.insertBefore(row, inner.querySelector(".ft-go"));
    });
    const band = document.createElement("div");
    band.className = "ft-ltv"; band.setAttribute("aria-hidden", "true");
    // Dec 10: no profile photo on the track; the column is a blue panel headed "Lifetime value", centred track, the open step's
    // label opens out of its node as a tag, and the total rolls in like the site's other stat counters (digit reels)
    band.innerHTML = `<div class="lt-row"><span class="lt-sum"><small>Lifetime value</small><b class="lt-n">$0</b></span></div>
      <div class="lt-track"><i class="lt-line"></i><i class="lt-fill"></i>${JOURNEY.map((x, j) => `<i class="lt-stop" style="--x:${pct(j)}"></i><span class="lt-lab" style="--x:${pct(j)}">${x.lab}</span>`).join("")}</div>`;
    panel.appendChild(band); panel.classList.add("has-ltv");
    // the track is a control too: clicking near a node opens that step on the left (same as clicking its heading)
    const trk = band.querySelector(".lt-track");
    trk.addEventListener("click", (e) => {
      const r = trk.getBoundingClientRect(), vert = r.height > r.width;
      const f = vert ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width;
      const k = Math.max(0, Math.min(N - 1, Math.round(f * (N - 1))));
      const h = items[k] && items[k].querySelector(".ft-head"); if (h) h.click();
    });
    const num = band.querySelector(".lt-n"), stops = [...band.querySelectorAll(".lt-stop")], labs = [...band.querySelectorAll(".lt-lab")];
    // the total changes in one move (the new figure rises into place) instead of counting up through every number
    // (Carey, Dec 10: "have the dollar ticker be one fell swoop instead of each number going up")
    let val = 0, rk = 0;
    const STRIP = "0123456789".repeat(2).split("").map((c) => `<span>${c}</span>`).join("");
    const roll = (v) => {   // each digit is a 0-9 reel that starts a few steps short and rolls up to its value
      const txt = money(v); num.setAttribute("aria-label", txt);
      num.innerHTML = `<span class="lt-odo">${[...txt].map((c) => {
        if (!/\d/.test(c)) return `<span class="od-c">${c}</span>`;
        const d = +c, to = d + 10, from = to - (2 + ((rk++ * 3 + d) % 4));
        return `<span class="od"><span class="od-w">${c}</span><span class="od-s" style="--from:${from};--to:${to}">${STRIP}</span></span>`;
      }).join("")}</span>`;
      void num.offsetWidth; num.classList.add("go");
    };
    journey = (k) => {
      chips(k);
      band.style.setProperty("--ltp", k < 0 ? "0%" : pct(k));
      stops.forEach((s, j) => s.classList.toggle("on", j <= k));
      labs.forEach((s, j) => s.classList.toggle("on", j === k));
      const nv = k < 0 ? 0 : tot[k];
      if (nv === val) return;
      val = nv;
      if (REDUCED) { num.textContent = money(val); return; }
      num.classList.remove("go"); roll(val);
    };
  }

  // phones: everything open; the diagram steps through the layers on its own while it's on screen
  let auto = 0;
  const mio = new IntersectionObserver(([e]) => {
    clearInterval(auto);
    if (!mobile.matches || !e.isIntersecting) return;
    let k = 0; window.AvocaSys && window.AvocaSys.set(stage(0)); if (chips) chips(0);
    auto = setInterval(() => { k = (k + 1) % (N + 2); window.AvocaSys && window.AvocaSys.set(stage(Math.min(k, N - 1))); if (chips) chips(Math.min(k, N - 1)); }, 3200);
  }, { threshold: 0.4 });
  mio.observe(panel);
  mobile.addEventListener("change", () => { sizePanel(); onScroll(); });

  if (timed) {
    // each step carries a tick on the rail; its CSS fill (--ft-t long) ending is the timer, so pause and resume stay in sync
    items.forEach((it, i) => {
      const tk = document.createElement("i"); tk.className = "ft-tick"; tk.setAttribute("aria-hidden", "true"); it.appendChild(tk);
      tk.addEventListener("animationend", () => { if (cur === i) show((i + 1) % N); });
    });
    new IntersectionObserver(([e]) => sec.classList.toggle("ft-idle", !e.isIntersecting), { threshold: 0.35 }).observe(sec.querySelector(".ft-list") || sec);
    const list = sec.querySelector(".ft-list");
    list.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") sec.classList.add("ft-hold"); });
    list.addEventListener("pointerleave", () => sec.classList.remove("ft-hold"));
  }
  sizePanel();
  activate(0);
  if (clickOnly) show(0);
  onScroll();
})();
