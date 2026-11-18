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
  // start the wave only once every logo in the row has decoded (max 900ms), so nothing pops in mid-cascade
  const ready = Promise.race([
    Promise.all([...row.querySelectorAll("img")].map((i) => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()))),
    new Promise((r) => setTimeout(r, 900)),
  ]);
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); ready.then(() => requestAnimationFrame(() => row.classList.add("in"))); } }, { rootMargin: "0px 0px -18% 0px" });
  io.observe(row);
  // closing CTA sky video: attach + play only when it's close to view
  const cv = document.querySelector(".cta .sky video[data-src]");
  if (cv) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { cv.src = cv.dataset.src; cv.removeAttribute("data-src"); cv.play().catch(() => {}); o.disconnect(); } }, { rootMargin: "600px 0px" }).observe(cv);
})();
