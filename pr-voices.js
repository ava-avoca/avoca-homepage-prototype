/* AI CSR hero: three V3 voices, click a card to hear its call. One plays at a time; the line shows how far in it is (no times). */
(() => {
  const cards = [...document.querySelectorAll(".pv-card")];
  if (!cards.length) return;
  let cur = null;
  cards.forEach((card) => {
    const a = new Audio();
    a.preload = "none";
    a.src = card.dataset.src;
    const bar = card.querySelector(".pv-bar i");
    const total = +card.dataset.dur;
    const reset = () => { a.currentTime = 0; bar.style.transform = "scaleX(0)"; };
    const stop = () => { a.pause(); card.classList.remove("is-on"); card.setAttribute("aria-pressed", "false"); };
    card._stop = stop;
    card.addEventListener("click", () => {
      if (!a.paused) return stop();
      if (cur && cur !== card) cur._stop();
      cur = card;
      card.classList.add("is-on");
      card.setAttribute("aria-pressed", "true");
      a.play().catch(stop);
    });
    a.addEventListener("timeupdate", () => {
      const d = a.duration || total;
      bar.style.transform = `scaleX(${Math.min(1, a.currentTime / d)})`;
    });
    a.addEventListener("ended", () => { stop(); reset(); });
  });
})();
