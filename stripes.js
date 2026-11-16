/* draw each brand stripe band in once, when it scrolls into view */
(() => {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .6 });
  document.querySelectorAll(".stripes").forEach((s) => io.observe(s));
})();
