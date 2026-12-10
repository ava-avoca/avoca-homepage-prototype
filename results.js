/* Results: once the block is on screen the rows draw their rules and each figure rolls into place like a slot machine.
 * Every digit is a column of 0–9 that starts a few steps short of its value (not from 0) and rolls up to it in 1.25s, ease-out,
 * faded at the top and bottom (top stat only; the others just fade in). Each row is invisible until it scrolls in, then fades up as it rolls; the top stat's row turns brand blue and stays blue. */
(() => {
  const rs = document.querySelector(".rs");
  if (!rs) return;
  const rows = [...rs.querySelectorAll(".rs-row")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = (x, d) => x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const strip = "0123456789".repeat(2).split("").map((c) => `<span>${c}</span>`).join("");
  rows.forEach((r, ri) => {
    const n = r.querySelector(".rs-n"); if (!n) return;
    const txt = fmt(+n.dataset.to, +n.dataset.dec);
    n.setAttribute("aria-label", txt);
    if (ri > 0) { n.textContent = txt; return; } // only the top stat rolls; the rest simply fade in with their row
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
  // each row: invisible until it scrolls in, then fades up as its digits roll (rows arriving together stagger)
  const io = new IntersectionObserver((es) => {
    es.filter((e) => e.isIntersecting).forEach((e, k) => {
      const r = e.target; io.unobserve(r);
      setTimeout(() => { r.classList.add("go"); if (r === rows[0]) r.classList.add("hot"); }, k * 140);
    });
  }, { threshold: .5 });
  rows.forEach((r) => io.observe(r));
  // the A/B visual waits until it's well up the screen, so it plays after the sparkline instead of with it
  const ab = rs.querySelector(".rs-ab");
  if (ab) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => ab.classList.add("ab-go"), 200); } }, { rootMargin: "0px 0px -35% 0px" }).observe(ab);
})();
