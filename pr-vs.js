/* AI CSR "Built for the hard calls": the same calls ring in to the average AI CSR and to Avoca, one row at a time. Each row
   rings, then lands (check or cross) and the "Calls handled" line grows. Holds, then plays again while on screen. */
(() => {
  const vs = document.querySelector("[data-vs]");
  if (!vs) return;
  const cols = [...vs.querySelectorAll(".vs-col")].map((c) => ({ rows: [...c.querySelectorAll(".vs-row")], bar: c.querySelector(".vs-bar i") }));
  const n = cols[0].rows.length;
  const end = () => cols.forEach((c) => { c.rows.forEach((r) => r.classList.add("is-in", "is-done")); c.bar.style.setProperty("--f", c.rows.filter((r) => r.dataset.ok === "1").length / n); });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return end();
  vs.classList.add("vs-anim");
  let timers = [], on = false;
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const play = () => {
    timers.forEach(clearTimeout); timers = [];
    cols.forEach((c) => { c.rows.forEach((r) => r.classList.remove("is-in", "is-done")); c.bar.style.setProperty("--f", 0); });
    for (let i = 0; i < n; i++) {
      at(400 + i * 1500, () => cols.forEach((c) => c.rows[i].classList.add("is-in")));
      at(1200 + i * 1500, () => cols.forEach((c) => {
        c.rows[i].classList.add("is-done");
        c.bar.style.setProperty("--f", c.rows.slice(0, i + 1).filter((r) => r.dataset.ok === "1").length / n);
      }));
    }
    at(1200 + n * 1500 + 5000, () => on && play());
  };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !on) { on = true; play(); }
    else if (!e.isIntersecting && on) { on = false; timers.forEach(clearTimeout); end(); }
  }, { threshold: 0.35 }).observe(vs);
})();
