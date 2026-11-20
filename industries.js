/* Industries carousel (Legora "Every team" pattern): one large active card centred, smaller cards either side,
 * labels top-centre. Arrows, dots, card click, keyboard and swipe move it; auto-advances while on screen, pauses on hover. */
(() => {
  const sec = document.getElementById("industries");
  if (!sec) return;
  const view = sec.querySelector(".ic-view"), track = sec.querySelector(".ic-track");
  const cards = [...track.children], dots = [...sec.querySelectorAll(".ic-dot")];
  const N = cards.length;
  let cur = Math.floor(N / 2), timer = 0, hover = false, visible = false;

  function go(i) {
    cur = (i + N) % N;
    cards.forEach((c, k) => c.classList.toggle("on", k === cur));
    dots.forEach((d, k) => { d.classList.toggle("on", k === cur); d.setAttribute("aria-current", k === cur ? "true" : "false"); });
    requestAnimationFrame(center);
  }
  // centre the active card using its final (post-transition) width
  function center() {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const probe = document.createElement("div"); probe.className = "ic-card"; probe.style.cssText = "position:absolute;visibility:hidden;transition:none";
    track.appendChild(probe); const small = probe.offsetWidth; probe.classList.add("on"); const big = probe.offsetWidth; probe.remove();
    const left = cur * (small + gap);
    track.style.transform = `translateX(${(view.clientWidth / 2 - left - big / 2).toFixed(1)}px)`;
  }
  function restart() { clearInterval(timer); if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; timer = setInterval(() => { if (!hover && visible) go(cur + 1); }, 4500); }

  sec.querySelector(".prev").addEventListener("click", () => { go(cur - 1); restart(); });
  sec.querySelector(".next").addEventListener("click", () => { go(cur + 1); restart(); });
  dots.forEach((d, k) => d.addEventListener("click", () => { go(k); restart(); }));
  cards.forEach((c, k) => c.addEventListener("click", (e) => { if (k !== cur) { e.preventDefault(); go(k); restart(); } }));
  sec.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") { go(cur - 1); restart(); } if (e.key === "ArrowRight") { go(cur + 1); restart(); } });
  view.addEventListener("pointerenter", () => (hover = true)); view.addEventListener("pointerleave", () => (hover = false));
  let x0 = null;
  view.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  view.addEventListener("touchend", (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); restart(); } x0 = null; });
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: .3 }).observe(sec);
  addEventListener("resize", center);
  go(cur); restart();
})();
