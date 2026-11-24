/* "Then Win Them Again.": 30% opaque by default, fills to full opacity left → right as the header scrolls into view. */
(() => {
  const el = document.querySelector(".ft-h2-b");
  if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  el.classList.add("ft-h2-scrub");
  let raf = 0;
  const update = () => {
    raf = 0;
    const r = el.getBoundingClientRect(), vh = innerHeight;
    // 0 when the line enters at 88% of the viewport, 1 once it has risen to 45%
    const p = Math.min(1, Math.max(0, (vh * 0.88 - r.top) / (vh * 0.43)));
    el.style.setProperty("--p", (p * 100).toFixed(1));
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  update();
})();
