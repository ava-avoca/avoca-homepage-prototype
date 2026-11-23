/* Results: once the block is on screen the rows draw their rules and the figures count up from 0
 * (top row first, the rest staggered). The top stat's row turns brand blue while it counts and stays blue. */
(() => {
  const rs = document.querySelector(".rs");
  if (!rs) return;
  const rows = [...rs.querySelectorAll(".rs-row")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = (x, d) => x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  rows.forEach((r) => { const n = r.querySelector(".rs-n"); if (n && !reduce) n.textContent = fmt(0, +n.dataset.dec); });
  function count(n, delay, dur) {
    const to = +n.dataset.to, d = +n.dataset.dec, ease = (t) => 1 - Math.pow(2, -10 * t);
    setTimeout(() => {
      const t0 = performance.now();
      const step = (now) => { const t = Math.min(1, (now - t0) / dur); n.textContent = fmt(t >= 1 ? to : to * ease(t), d); if (t < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, delay);
  }
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect(); rs.classList.add("in");
    if (reduce) { rows[0]?.classList.add("hot"); return; }
    rows.forEach((r, k) => {
      const n = r.querySelector(".rs-n"); if (!n) return;
      const delay = 350 + k * 150;
      if (k === 0) setTimeout(() => r.classList.add("hot"), delay);
      count(n, delay, k === 0 ? 2200 : 1800);
    });
  }, { threshold: .25 }).observe(rs);
})();
