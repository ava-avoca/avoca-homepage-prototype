/* Customer grid: tiles pop in one by one as the section scrolls into view
 * (faint ghost → solid), roughly top-left to bottom-right with a little jitter.
 * Once a tile is in, it stays in. */
(() => {
  const row = document.querySelector(".cust-row");
  if (!row) return;
  const tiles = [...row.querySelectorAll(".feature, .grid > .cell")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  // Order by on-screen position (row-major), then jitter so it feels organic, not a sweep.
  let seed = 7;
  const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const r0 = row.getBoundingClientRect();
  const ranked = tiles
    .map((el) => {
      const r = el.getBoundingClientRect();
      const key = (r.top - r0.top) / r0.height * 0.55 + (r.left - r0.left) / r0.width * 0.45 + (rand() - 0.5) * 0.22;
      return { el, key };
    })
    .sort((a, b) => a.key - b.key);
  ranked.forEach(({ el }, i) => {
    el.classList.add("pop");
    el.dataset.at = (0.04 + (i / (ranked.length - 1)) * 0.78).toFixed(3);
  });

  let ticking = false;
  function update() {
    ticking = false;
    const r = row.getBoundingClientRect(), vh = innerHeight;
    // 0 when the row's top is near the bottom of the viewport, 1 once it's ~30% from the top
    const p = Math.min(1, Math.max(0, (vh * 0.95 - r.top) / (vh * 0.65)));
    tiles.forEach((el) => { if (p >= +el.dataset.at) el.classList.add("in"); }); // animate in once, never out
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update);
  update();
})();
