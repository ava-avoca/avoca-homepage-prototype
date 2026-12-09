/* AI CSR "Built for the hard calls": one call plays out line by line for the average AI CSR and for Avoca. Each line comes in,
   then lands (check or cross); after the last one, "How the call ends" shows. Holds, then plays again while on screen. */
(() => {
  const vs = document.querySelector("[data-vs]");
  if (!vs) return;
  const cols = [...vs.querySelectorAll(".vs-col")].map((c) => ({ rows: [...c.querySelectorAll(".vs-row")], end: c.querySelector(".vs-end") }));
  const n = cols[0].rows.length;
  const end = () => cols.forEach((c) => { c.rows.forEach((r) => r.classList.add("is-in", "is-done")); c.end.classList.add("is-done"); });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return end();
  vs.classList.add("vs-anim");
  let timers = [], on = false;
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const play = () => {
    timers.forEach(clearTimeout); timers = [];
    cols.forEach((c) => { c.rows.forEach((r) => r.classList.remove("is-in", "is-done")); c.end.classList.remove("is-done"); });
    for (let i = 0; i < n; i++) {
      at(400 + i * 1800, () => cols.forEach((c) => c.rows[i].classList.add("is-in")));
      at(1300 + i * 1800, () => cols.forEach((c) => c.rows[i].classList.add("is-done")));
    }
    at(600 + n * 1800, () => cols.forEach((c) => c.end.classList.add("is-done")));
    at(600 + n * 1800 + 5000, () => on && play());
  };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !on) { on = true; play(); }
    else if (!e.isIntersecting && on) { on = false; timers.forEach(clearTimeout); end(); }
  }, { threshold: 0.35 }).observe(vs);
})();
