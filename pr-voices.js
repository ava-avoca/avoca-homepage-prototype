/* AI CSR hero: three voices as glass tiles. Click one to hear its greeting; one plays at a time and its waveform fills as it plays. */
(() => {
  const cards = [...document.querySelectorAll(".pv-card")];
  if (!cards.length) return;
  let cur = null;
  cards.forEach((card) => {
    const a = new Audio();
    a.preload = "none";
    a.src = card.dataset.src;
    const total = +card.dataset.dur;
    let raf = 0;
    const draw = () => { card.style.setProperty("--pv", Math.min(1, a.currentTime / (a.duration || total)).toFixed(4)); if (!a.paused) raf = requestAnimationFrame(draw); };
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
    a.addEventListener("ended", () => { stop(); a.currentTime = 0; card.style.setProperty("--pv", 0); });
  });
})();
