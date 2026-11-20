/* Industries carousel (Legora "Every team" pattern): one large active card centred, smaller cards either side,
 * labels top-centre. Loops infinitely: the cards are cloned on both sides, and after each move the track snaps
 * (without animating) back into the middle copy, so it never rewinds to the start.
 * Arrows, dots, card click, keyboard and swipe move it; auto-advances while on screen, pauses on hover. */
(() => {
  const sec = document.getElementById("industries");
  if (!sec) return;
  const view = sec.querySelector(".ic-view"), track = sec.querySelector(".ic-track");
  const orig = [...track.children], dots = [...sec.querySelectorAll(".ic-dot")];
  const N = orig.length;
  // three copies: [clones][originals][clones]
  const before = orig.map((c) => { const k = c.cloneNode(true); k.setAttribute("aria-hidden", "true"); k.tabIndex = -1; return k; });
  const after = orig.map((c) => { const k = c.cloneNode(true); k.setAttribute("aria-hidden", "true"); k.tabIndex = -1; return k; });
  track.prepend(...before); track.append(...after);
  const cards = [...track.children];
  let pos = N + Math.floor(N / 2), timer = 0, hover = false, visible = false, small = 0, big = 0, gap = 0;

  function measure() {
    gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const probe = document.createElement("div"); probe.className = "ic-card"; probe.style.cssText = "position:absolute;visibility:hidden;transition:none";
    track.appendChild(probe); small = probe.offsetWidth; probe.classList.add("on"); big = probe.offsetWidth; probe.remove();
  }
  const x = (p) => view.clientWidth / 2 - p * (small + gap) - big / 2;
  function paint(animate) {
    if (!animate) { track.style.transition = "none"; cards.forEach((c) => (c.style.transition = "none")); }
    cards.forEach((c, k) => c.classList.toggle("on", k === pos));
    const i = ((pos % N) + N) % N;
    dots.forEach((d, k) => { d.classList.toggle("on", k === i); d.setAttribute("aria-current", k === i ? "true" : "false"); });
    track.style.transform = `translateX(${x(pos).toFixed(1)}px)`;
    if (!animate) { void track.offsetWidth; track.style.transition = ""; cards.forEach((c) => (c.style.transition = "")); }
  }
  function go(p) { pos = p; paint(true); }
  // once a move settles, hop back into the middle copy (same card, no visible change)
  track.addEventListener("transitionend", (e) => {
    if (e.target !== track || e.propertyName !== "transform") return;
    if (pos < N || pos >= 2 * N) { pos = ((pos % N) + N) % N + N; paint(false); }
  });
  function restart() { clearInterval(timer); if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; timer = setInterval(() => { if (!hover && visible) go(pos + 1); }, 4500); }

  sec.querySelector(".prev").addEventListener("click", () => { go(pos - 1); restart(); });
  sec.querySelector(".next").addEventListener("click", () => { go(pos + 1); restart(); });
  dots.forEach((d, k) => d.addEventListener("click", () => {
    const cur = ((pos % N) + N) % N; let delta = k - cur;
    if (delta > N / 2) delta -= N; if (delta < -N / 2) delta += N;   // shortest way round
    go(pos + delta); restart();
  }));
  cards.forEach((c, k) => c.addEventListener("click", (e) => { if (k !== pos) { e.preventDefault(); go(k); restart(); } }));
  sec.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") { go(pos - 1); restart(); } if (e.key === "ArrowRight") { go(pos + 1); restart(); } });
  view.addEventListener("pointerenter", () => (hover = true)); view.addEventListener("pointerleave", () => (hover = false));
  let x0 = null;
  view.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  view.addEventListener("touchend", (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { go(pos + (dx < 0 ? 1 : -1)); restart(); } x0 = null; });
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: .3 }).observe(sec);
  addEventListener("resize", () => { measure(); paint(false); });
  measure(); paint(false); restart();
})();
