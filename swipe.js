/* (Dec 15) phones: rows of cards that folded into a vertical accordion become one horizontal swiper with page dots (swipe.css).
   The snapped card is "opened" through the component's own control, so its playback and aria state stay in step. */
(() => {
  const REG = [
    { row: ".ch-acc", item: ".ch-pan", on: "open", tab: ".ch-pan-tab", mq: "(max-width: 760px)" },
    { row: ".dm-acc-row", item: ".dm-acc", on: "is-open", tab: ".dm-acc-tag", mq: "(max-width: 860px)" },
    // customer stories already swipe (stories.js): only the pager is added, stories.js follows the scroll
    { row: ".st-swipe", item: ".st-slide", on: "on", mq: "(max-width: 760px)", own: 1 },
  ];
  function setup(R, row) {
    if (row._sw) return; row._sw = 1;
    const mq = matchMedia(R.mq), items = [...row.children].filter((e) => e.matches(R.item));
    if (items.length < 2) return;
    const dots = document.createElement("div"); dots.className = "m-dots"; dots.setAttribute("role", "tablist");
    if (row.closest(".ch-list-dark, .dm-prod, [data-tone='dark']")) dots.classList.add("dark");
    const AR = (d) => `<button type="button" class="m-arw" data-d="${d}" aria-label="${d < 0 ? "Previous" : "Next"} card"><svg data-lt="arrow-right"${d < 0 ? " data-lt-flip" : ""} viewBox="0 0 17 17" aria-hidden="true"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>`;
    dots.innerHTML = AR(-1) + `<span class="m-dot-row">` + items.map((_, i) => `<button type="button" role="tab" aria-label="Card ${i + 1} of ${items.length}"></button>`).join("") + `</span>` + AR(1);
    row.after(dots);
    const btns = [...dots.querySelectorAll(".m-dot-row button")];
    dots.querySelectorAll(".m-arw").forEach((a) => a.addEventListener("click", () => {
      a.classList.add("is-hit"); clearTimeout(a._hit); a._hit = setTimeout(() => a.classList.remove("is-hit"), 600); // navy for a moment, then back to the outline
      go((cur + +a.dataset.d + items.length) % items.length);
    }));
    let cur = -1, lock = 0, t = 0;
    const mark = (i) => { cur = i; btns.forEach((b, j) => b.setAttribute("aria-selected", String(j === i))); };
    const openIt = (i) => { if (!R.tab) return; const it = items[i]; if (!it.classList.contains(R.on)) it.querySelector(R.tab)?.click(); };
    const go = (i) => { lock = 1; row.scrollTo({ left: items[i].offsetLeft - items[0].offsetLeft, behavior: "smooth" }); mark(i); openIt(i); setTimeout(() => (lock = 0), 600); };
    btns.forEach((b, i) => b.addEventListener("click", () => go(i)));
    // (Dec 15) the card nearest the snap point becomes active as soon as it crosses the halfway mark, so its open
    // transition runs while it slides in (not after the scroll has stopped)
    row.addEventListener("scroll", () => {
      if (lock || !mq.matches) return;
      cancelAnimationFrame(t);
      t = requestAnimationFrame(() => {
        const x = row.scrollLeft + items[0].offsetLeft;
        let best = 0, bd = 1e9;
        items.forEach((it, j) => { const d = Math.abs(it.offsetLeft - x); if (d < bd) { bd = d; best = j; } });
        if (best !== cur) { mark(best); openIt(best); }
      });
    }, { passive: true });
    const apply = () => {
      const on = mq.matches;
      if (!R.own) row.classList.toggle("m-swipe", on);
      dots.classList.toggle("on", on);
      if (on) { const i = Math.max(0, items.findIndex((it) => it.classList.contains(R.on))); mark(i); if (!R.own) row.scrollLeft = items[i].offsetLeft - items[0].offsetLeft; }
    };
    mq.addEventListener("change", apply); apply();
  }
  const scan = () => REG.forEach((R) => document.querySelectorAll(R.row).forEach((row) => setup(R, row)));
  let q = 0;
  const run = () => { scan(); new MutationObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(scan); }).observe(document.body, { childList: true, subtree: true }); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", run) : run();
})();
