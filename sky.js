/* Closing CTA sky: load and loop assets/sky.mp4 when the CTA nears the viewport (same as the homepage, which does it in grid.js).
 * Inner pages (customers, blog, compare, legal…) include this file; reduced motion keeps the still poster. */
(() => {
  const v = document.querySelector(".cta .sky video[data-src]");
  if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { v.src = v.dataset.src; v.removeAttribute("data-src"); v.play().catch(() => {}); o.disconnect(); } }, { rootMargin: "600px 0px" }).observe(v);
})();
