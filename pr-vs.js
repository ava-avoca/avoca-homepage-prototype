/* AI CSR "Built for the hard calls" (and Web Chat's chatbot comparison): what Dana asks | what the average AI CSR answers | what Avoca answers, played row by row.
   Dana's line comes in with both answers ringing, then the cross and the check land; after the last row, "How the call ends"
   shows. Holds, then plays again while on screen.
   Off for now: the pages show every row already there (Carey, Dec 9: "too animated"). build-pages.py only loads this
   script when the vs data has "play": true. */
(() => {
  const vs = document.querySelector("[data-vs]");
  if (!vs) return;
  const cells = [...vs.querySelectorAll("[data-r]")], ends = [...vs.querySelectorAll(".vs-end")];
  const n = Math.max(...cells.map((c) => +c.dataset.r)) + 1;
  const row = (i) => cells.filter((c) => +c.dataset.r === i);
  const end = () => { cells.forEach((c) => c.classList.add("is-in", "is-done")); ends.forEach((e) => e.classList.add("is-done")); };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return end();
  vs.classList.add("vs-anim");
  let timers = [], on = false;
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const play = () => {
    timers.forEach(clearTimeout); timers = [];
    cells.forEach((c) => c.classList.remove("is-in", "is-done")); ends.forEach((e) => e.classList.remove("is-done"));
    for (let i = 0; i < n; i++) {
      at(250 + i * 1200, () => row(i).forEach((c) => c.classList.add("is-in")));
      at(850 + i * 1200, () => row(i).forEach((c) => c.classList.add("is-done")));
    }
    const hold = vs.querySelector(".vs-slots") ? 700 : 0;  // Web Chat: let the slot get picked before the ending shows
    at(350 + n * 1200 + hold, () => ends.forEach((e) => e.classList.add("is-done")));
    at(350 + n * 1200 + hold + 4000, () => on && play());
  };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !on) { on = true; play(); }
    else if (!e.isIntersecting && on) { on = false; timers.forEach(clearTimeout); end(); }
  }, { threshold: 0.35 }).observe(vs);
})();
