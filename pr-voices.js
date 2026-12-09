/* AI CSR hero: three V3 voices as circles, click one to hear its greeting. One plays at a time; the ring fills as it plays (no times). */
(() => {
  const cards = [...document.querySelectorAll(".pv-card")];
  if (!cards.length) return;
  let cur = null;
  cards.forEach((card) => {
    const a = new Audio();
    a.preload = "none";
    a.src = card.dataset.src;
    const ring = card.querySelector(".pv-ring-on");
    const total = +card.dataset.dur;
    let raf = 0;
    const draw = () => { ring.style.strokeDashoffset = 1 - Math.min(1, a.currentTime / (a.duration || total)); if (!a.paused) raf = requestAnimationFrame(draw); };
    const reset = () => { a.currentTime = 0; ring.style.strokeDashoffset = 1; };
    const stop = () => { a.pause(); cancelAnimationFrame(raf); card.classList.remove("is-on"); card.setAttribute("aria-pressed", "false"); };
    card._stop = stop;
    card.addEventListener("click", () => {
      if (!a.paused) return stop();
      if (cur && cur !== card) cur._stop();
      cur = card;
      card.classList.add("is-on");
      card.setAttribute("aria-pressed", "true");
      a.play().then(() => { raf = requestAnimationFrame(draw); }).catch(stop);
    });
    a.addEventListener("ended", () => { stop(); reset(); });
  });
})();
