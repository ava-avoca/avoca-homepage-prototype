/* v1 product section: scroll-pinned list on the left, one live system diagram on the right (sys.js).
 * While .ft-scroll passes through the viewport the block stays pinned; scroll progress picks the active product
 * and the diagram shows every layer up to it. Phones: the list stacks open and the diagram steps itself when in view. */
(() => {
  const sec = document.getElementById("features");
  if (!sec) return;
  const scroller = sec.querySelector(".ft-scroll");
  const items = [...sec.querySelectorAll(".ft-item")];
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

  let ticking = false;
  function onScroll() {
    ticking = false;
    if (mobile.matches) return;
    const r = scroller.getBoundingClientRect();
    const total = scroller.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    want = Math.min(N - 1, Math.floor(p * N));
    step();
  }
  // scroll easing: a fast flick never skips animations. The shown step walks toward the scrolled-to one a single step
  // at a time and holds each for DWELL ms, so every morph gets to play (list + diagram stay in sync).
  const DWELL = 1100;
  let want = 0, shown = -1, hold = 0;
  function step() {
    if (hold || want === shown) return;
    shown = shown < 0 ? want : shown + Math.sign(want - shown);
    activate(shown);
    window.AvocaSys && window.AvocaSys.set(shown);
    hold = setTimeout(() => { hold = 0; step(); }, DWELL);
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", () => { sizePanel(); onScroll(); });

  items.forEach((it, i) => it.querySelector(".ft-head").addEventListener("click", () => {
    if (mobile.matches) return;
    const top = scroller.getBoundingClientRect().top + scrollY;
    const total = scroller.offsetHeight - innerHeight;
    scrollTo({ top: top + total * ((i + .5) / N), behavior: "smooth" });
  }));

  // phones: everything open; the diagram steps through the layers on its own while it's on screen
  let auto = 0;
  const mio = new IntersectionObserver(([e]) => {
    clearInterval(auto);
    if (!mobile.matches || !e.isIntersecting) return;
    let k = 0; window.AvocaSys && window.AvocaSys.set(0);
    auto = setInterval(() => { k = (k + 1) % (N + 2); window.AvocaSys && window.AvocaSys.set(Math.min(k, N - 1)); }, 3200);
  }, { threshold: 0.4 });
  mio.observe(panel);
  mobile.addEventListener("change", () => { sizePanel(); onScroll(); });

  sizePanel();
  activate(0);
  onScroll();
})();
