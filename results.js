/* Results (from v1): rows draw their rules and the figures rise in once the block is on screen */
(() => {
  const rs = document.querySelector(".rs");
  if (!rs) return;
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { rs.classList.add("in"); io.disconnect(); } }, { threshold: .25 }).observe(rs);
})();
