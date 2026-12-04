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

// Results numbers: count up from zero the first time they scroll into view (reduced motion: shown as written).
(() => {
  const nums = [...document.querySelectorAll(".pt-nums b")];
  if (!nums.length || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const parts = nums.map((b) => {
    const m = b.textContent.match(/^(\D*)(\d+)(.*)$/);
    if (!m) return null;
    b.setAttribute("aria-label", b.textContent);
    b.style.display = "inline-block"; b.style.minWidth = b.getBoundingClientRect().width + "px"; // no reflow while counting
    b.textContent = m[1] + "0" + m[3];
    return { b, pre: m[1], n: +m[2], post: m[3] };
  });
  const run = (p) => {
    const t0 = performance.now(), dur = 1400;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      p.b.textContent = p.pre + Math.round(p.n * e) + p.post;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const p = parts.find((x) => x && x.b === e.target);
    if (p) run(p);
  }), { threshold: .6 });
  parts.forEach((p) => p && io.observe(p.b));
})();
