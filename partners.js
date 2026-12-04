// Become a Partner: the Strategic and Alliance buttons open the partner application (Google Form) in a dialog, as on the
// live page. careers.js / segments.js handle the hero photo band and nav-edge alignment.
(() => {
  const dlg = document.getElementById("ptModal");
  if (!dlg) return;
  const frame = dlg.querySelector("iframe");
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-form]");
    if (b) {
      if (!dlg.showModal) return window.open(b.dataset.form.replace("embedded=true&", ""), "_blank", "noopener");
      if (frame.src !== b.dataset.form) frame.src = b.dataset.form;
      dlg.showModal();
      return;
    }
    if (e.target.closest("[data-close]") || e.target === dlg) dlg.close(); // the close button, or a click on the backdrop
  });
})();

// Partner quote: the background photo drifts at a slower rate than the page (parallax), off for reduced motion.
(() => {
  const sec = document.querySelector(".pt-page .sg-story"), bg = sec && sec.querySelector(".sg-st-bg");
  if (!bg || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let raf = 0;
  const move = () => {
    raf = 0;
    const r = sec.getBoundingClientRect(), h = innerHeight;
    if (r.bottom < 0 || r.top > h) return;
    const t = (h - r.top) / (h + r.height) - .5; // -.5 entering, .5 leaving
    bg.style.transform = `translate3d(0, ${(t * -20).toFixed(2)}%, 0)`;
  };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(move); }, { passive: true });
  addEventListener("resize", move); move();
})();
