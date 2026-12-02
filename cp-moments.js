/* Compare "why" rows: each row's visual plays the homepage product animation for that product (stack.js shares them
 * as window.AvocaMoments). Built as a single flat slab; it replays each time the row scrolls back into view. */
(() => {
  const M = window.AvocaMoments; if (!M) return;
  document.querySelectorAll(".cp-visual[data-moment]").forEach((box) => {
    const moment = M.MOMENT[box.dataset.moment]; if (!moment) return;
    box.innerHTML = `<div class="stk cp-mo"><div class="stk-slab on cur"><div class="stk-face"><div class="sk-body"><span class="sk-label">${box.dataset.label || M.LABEL[box.dataset.moment] || ""}</span>${moment}</div></div></div></div>`;
    const stk = box.firstElementChild;
    new IntersectionObserver(([e]) => stk.classList.toggle("seen", e.isIntersecting), { threshold: .45 }).observe(box);
  });
})();
