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
    bg.style.transform = `translate3d(0, ${(t * -8).toFixed(2)}%, 0)`;
  };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(move); }, { passive: true });
  addEventListener("resize", move); move();
})();

// Results numbers: the home page's slot-machine count (results.js): each digit is a 0-9 reel that starts a few steps
// short of its value and rolls up to it, faded top and bottom. Runs once per number as it scrolls in; reduced motion: no roll.
(() => {
  const nums = [...document.querySelectorAll(".pt-nums b")];
  if (!nums.length) return;
  const strip = "0123456789".repeat(2).split("").map((c) => `<span>${c}</span>`).join("");
  let k = 0;
  nums.forEach((b) => {
    const txt = b.textContent;
    b.setAttribute("aria-label", txt);
    b.innerHTML = `<span class="pt-odo" aria-hidden="true">${[...txt].map((c) => {
      if (!/\d/.test(c)) return `<span class="od-c">${c}</span>`;
      const d = +c, to = d + 10, from = to - (2 + ((k++ * 3 + d) % 4)); // 2-5 steps short, varied per column
      return `<span class="od"><span class="od-s" style="--from:${from};--to:${to}">${strip}</span></span>`;
    }).join("")}</span>`;
  });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { nums.forEach((b) => b.classList.add("go")); return; }
  nums[0].closest(".pt-nums").classList.add("odo"); // hidden until each scrolls in
  const io = new IntersectionObserver((es) => es.filter((e) => e.isIntersecting).forEach((e, i) => {
    io.unobserve(e.target);
    setTimeout(() => e.target.classList.add("go"), i * 140); // numbers arriving together stagger
  }), { threshold: .5 });
  nums.forEach((b) => io.observe(b));
})();
