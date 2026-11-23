/* Results: once the block is on screen the rows draw their rules and each figure rolls into place like a slot machine.
 * Every digit is a column of 0–9 that starts a few steps short of its value (not from 0) and rolls up to it in 1.25s, ease-out,
 * faded at the top and bottom. Rows go one after another; the top stat's row turns brand blue as it rolls and stays blue. */
(() => {
  const rs = document.querySelector(".rs");
  if (!rs) return;
  const rows = [...rs.querySelectorAll(".rs-row")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = (x, d) => x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const strip = "0123456789".repeat(2).split("").map((c) => `<span>${c}</span>`).join("");
  rows.forEach((r) => {
    const n = r.querySelector(".rs-n"); if (!n) return;
    const txt = fmt(+n.dataset.to, +n.dataset.dec);
    n.setAttribute("aria-label", txt);
    let k = 0;
    n.innerHTML = [...txt].map((c) => {
      if (!/\d/.test(c)) return `<span class="od-c" aria-hidden="true">${c}</span>`;
      const d = +c, to = d + 10, from = to - (2 + ((k++ * 3 + d) % 4)); // 2–5 steps short, varied per column
      return `<span class="od" aria-hidden="true"><span class="od-s" style="--from:${from};--to:${to}">${strip}</span></span>`;
    }).join("");
  });
  if (reduce) rs.classList.add("odo-go");
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect(); rs.classList.add("in");
    if (reduce) { rows[0]?.classList.add("hot"); return; }
    rows.forEach((r, k) => setTimeout(() => { r.classList.add("go"); if (k === 0) r.classList.add("hot"); }, 450 + k * 160));
  }, { threshold: .25 }).observe(rs);
})();
