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

  function activate(i) {
    if (i === cur) return;
    cur = i;
    items.forEach((it, j) => { it.classList.toggle("on", j === i); it.classList.toggle("past", j < i); });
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
    if (k < 0 || k >= N) return;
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
  const clickOnly = sec.classList.contains("sg-feat3");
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

  // phones: everything open; the diagram steps through the layers on its own while it's on screen
  let auto = 0;
  const mio = new IntersectionObserver(([e]) => {
    clearInterval(auto);
    if (!mobile.matches || !e.isIntersecting) return;
    let k = 0; window.AvocaSys && window.AvocaSys.set(stage(0));
    auto = setInterval(() => { k = (k + 1) % (N + 2); window.AvocaSys && window.AvocaSys.set(stage(Math.min(k, N - 1))); }, 3200);
  }, { threshold: 0.4 });
  mio.observe(panel);
  mobile.addEventListener("change", () => { sizePanel(); onScroll(); });

  sizePanel();
  activate(0);
  if (clickOnly) show(0);
  onScroll();
})();
