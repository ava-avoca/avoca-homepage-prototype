/* Results: once the block is on screen the rows draw their rules and each figure rolls into place like a slot machine.
 * Every digit is a column of 0–9 that starts a few steps short of its value (not from 0) and rolls up to it in 1.25s, ease-out,
 * faded at the top and bottom (top stat only; the others just fade in). Each row is invisible until it scrolls in, then fades up as it rolls; the top stat's row turns brand blue and stays blue. */
(() => {
  const rs = document.querySelector(".rs");
  if (!rs) return;
  const rows = [...rs.querySelectorAll(".rs-row")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; // (Dec 15) phones animate the blue fill too // (Dec 14) phones: no reveal, everything shows in its final state
  const fmt = (x, d) => x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const strip = "0123456789".repeat(2).split("").map((c) => `<span>${c}</span>`).join("");
  rows.forEach((r, ri) => {
    const n = r.querySelector(".rs-n"); if (!n) return;
    const txt = fmt(+n.dataset.to, +n.dataset.dec);
    n.setAttribute("aria-label", txt);
    n.textContent = txt; return; // (Dec 15) Esteban: no slot-machine roll; every figure is set as plain text (the blue fill is the only motion)
    let k = 0;
    n.innerHTML = [...txt].map((c) => {
      if (!/\d/.test(c)) return `<span class="od-c" aria-hidden="true">${c}</span>`;
      const d = +c, to = d + 10, from = to - (2 + ((k++ * 3 + d) % 4)); // 2–5 steps short, varied per column
      return `<span class="od" aria-hidden="true"><span class="od-s" style="--from:${from};--to:${to}">${strip}</span></span>`;
    }).join("");
  });
  if (reduce) { rs.classList.add("odo-go", "in"); rows.forEach((r) => r.classList.add("go")); rs.querySelector(".rs-ab")?.classList.add("ab-go"); rows[0]?.classList.add("hot"); return; }
  // heading + rules draw once the section arrives
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); rs.classList.add("in"); } }, { threshold: .15 }).observe(rs);
  // each row: invisible until it scrolls in, then fades up as its digits roll. Rows play in order: a row never starts before the one
  // above it, and a row after a slow visual (the sparkline draws for ~2.5s) waits for it. Later rows trigger higher up the screen.
  const GAP = [140, 350]; // (Dec 14) Esteban: the booking-rate sparkline came in too late (was 1100 behind the A/B row) // (Dec 11) sparkline now starts after its figure, so its row runs ~.6s longer // ms after row k starts before row k+1 may start
  const ready = rows.map(() => false), started = rows.map(() => 0);
  const run = () => {
    for (let k = 0; k < rows.length; k++) {
      if (started[k]) continue;
      if (!ready[k]) return;
      if (k > 0) { if (!started[k - 1]) return; const wait = started[k - 1] + (GAP[k - 1] ?? 600) - performance.now(); if (wait > 0) { setTimeout(run, wait); return; } }
      started[k] = performance.now();
      const r = rows[k]; r.classList.add("go"); if (k === 0) r.classList.add("hot");
      const ab = r.querySelector(".rs-ab"); if (ab) setTimeout(() => ab.classList.add("ab-go"), 1200); // (Dec 11) after the figure has landed
    }
  };
  rows.forEach((r, k) => {
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); ready[k] = true; run(); },
      k < 2 ? { threshold: .5 } : { threshold: .2 });
    io.observe(r);
  });
})();
