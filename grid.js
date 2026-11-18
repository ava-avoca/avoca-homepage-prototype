/* Customer grid reveal (Listen Labs-style): when the row comes into view the tiles cascade in as one
 * diagonal wave, top-left to bottom-right. Each tile's panel fades up first, then its logo / numbers
 * rise and un-blur a beat later. Plays once. */
(() => {
  const row = document.querySelector(".cust-row");
  if (!row) return;
  const tiles = [...row.querySelectorAll(".feature, .grid > .cell")];
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r0 = row.getBoundingClientRect();
  tiles
    .map((el) => { const r = el.getBoundingClientRect(); return { el, key: (r.left - r0.left) / r0.width + (r.top - r0.top) / r0.height * 0.8 }; })
    .sort((a, b) => a.key - b.key)
    .forEach(({ el }, i) => { el.classList.add("pop"); el.style.setProperty("--d", `${i * 70}ms`); });
  row.classList.add("reveal");
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { row.classList.add("in"); io.disconnect(); } }, { rootMargin: "0px 0px -18% 0px" });
  io.observe(row);
})();
