/* AI CSR hero: three V3 voices, click a card to hear its call. One plays at a time; the bar shows how far in it is. */
(() => {
  const cards = [...document.querySelectorAll(".pv-card")];
  if (!cards.length) return;
  let cur = null;
  const clock = (s) => `0:${String(Math.max(0, Math.round(s))).padStart(2, "0")}`;
  cards.forEach((card) => {
    const a = new Audio();
    a.preload = "none";
    a.src = card.dataset.src;
    const bar = card.querySelector(".pv-bar i"), time = card.querySelector(".pv-time");
    const total = +card.dataset.dur;
    const reset = () => { a.currentTime = 0; bar.style.transform = "scaleX(0)"; time.textContent = clock(total); };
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
      time.textContent = clock(d - a.currentTime);
    });
    a.addEventListener("ended", () => { stop(); reset(); });
  });
})();
