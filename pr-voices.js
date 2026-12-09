/* AI CSR hero: three V3 voices, click a card to hear its call. One plays at a time; the caption follows the call
 * (cue times from assets/inbound/voices/<name>.json, written with the mp3s) and the bar shows how far in it is. */
(() => {
  const cards = [...document.querySelectorAll(".pv-card")];
  if (!cards.length) return;
  let cur = null;
  const clock = (s) => `0:${String(Math.max(0, Math.round(s))).padStart(2, "0")}`;
  cards.forEach((card) => {
    const a = new Audio();
    a.preload = "none";
    a.src = card.dataset.src;
    const cues = JSON.parse(card.dataset.cues || "[]");
    const cap = card.querySelector(".pv-cap"), bar = card.querySelector(".pv-bar i"), time = card.querySelector(".pv-time");
    const note = cap.textContent, total = +card.dataset.dur;
    let shown = -1;
    const say = (i) => {
      if (i === shown) return;
      shown = i;
      cap.textContent = "";
      if (i < 0) { cap.textContent = note; return; }
      const b = document.createElement("b");
      b.textContent = cues[i].who === "a" ? card.dataset.name : "Caller";
      cap.append(b, " " + cues[i].text);
    };
    const reset = () => { a.currentTime = 0; bar.style.transform = "scaleX(0)"; time.textContent = clock(total); say(-1); };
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
      let i = -1;
      cues.forEach((q, n) => { if (q.t <= a.currentTime + 0.05) i = n; });
      say(i);
    });
    a.addEventListener("ended", () => { stop(); reset(); });
  });
})();
