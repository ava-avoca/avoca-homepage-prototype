/* Industries, grid-system slider (#industriesG), "Ledger" (?ind=g5): asymmetric 3 / 6 / 3 on the 12-column grid
 * (copy, current, next); images assemble column by column; a thin progress line runs the grid.
 * Controller: arrows, keys, swipe, click; auto-advances while on screen, pauses on hover. */
(() => {
  const sec = document.getElementById("industriesG");
  if (!sec) return;
  const box = sec.querySelector(".ig");
  const IND = [["HVAC", "hvac"], ["Plumbing", "plumbing"], ["Electrical", "electrical"], ["Roofing", "roofing"], ["Pest Control", "pest-control"],
    ["Garage Door", "garage-door"], ["Energy & Fuel", "energy"], ["Pools", "pools"], ["Auto Repair", "auto"], ["Movers", "movers"],
    ["Lawn Care", "lawn"], ["Restoration", "restoration"], ["Cleaning", "cleaning"], ["Home Services", "home-services"]];
  const N = IND.length, src = (k) => `assets/industries-lg/${IND[k][1]}.webp`, nn = (k) => String(k + 1).padStart(2, "0");
  const esc = (t) => t.replace(/&/g, "&amp;");
  const ARW = (d) => `<svg data-lt="arrow-right"${d > 0 ? "" : " data-lt-flip"} viewBox="0 0 16 16" aria-hidden="true"><path d="${d > 0 ? "M3 8h10M9 4l4 4-4 4" : "M13 8H3M7 4L3 8l4 4"}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/></svg>`;
  const arrows = `<div class="ig-arr"><button type="button" class="prev" aria-label="Previous industry">${ARW(-1)}</button><button type="button" class="next" aria-label="Next industry">${ARW(1)}</button></div>`;
  const AUTO = 5200;

  /* stage: each change lays a new layer of cols × rows cells over the old one; every cell holds the full image offset
     into place, and the cells animate in on a variant-specific stagger, so the picture assembles on the grid */
  function stage(el, cols, rows, order) {
    let n = 0;
    return (k) => {
      const lay = document.createElement("div"); lay.className = "ig-lay";
      let h = "";
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        h += `<i style="left:${(c * 100) / cols}%;top:${(r * 100) / rows}%;width:${100 / cols}%;height:${100 / rows}%;--t:${Math.round(order(c, r, cols, rows))}ms">` +
          `<img src="${src(k)}" alt="" style="left:${-c * 100}%;top:${-r * 100}%;width:${cols * 100}%;height:${rows * 100}%" /></i>`;
      }
      lay.innerHTML = h;
      if (n++ === 0) lay.classList.add("now");
      el.appendChild(lay);
      const old = [...el.children].slice(0, -2); old.forEach((x) => x.remove());
    };
  }
  const SWEEP = (c) => c * 45;

  const V = {
    g5: {
      html: () => `<div class="g5">
        <div class="g5-txt"><small class="ig-count"><b>01</b> / ${N}</small><h3 class="g5-name">HVAC</h3>
          <p class="g5-p">Avoca answers, books and follows up for <span class="g5-lc">HVAC</span> teams, from the first call to the booked job.</p>
          <a class="g5-a" href="industry-hvac.html">See HVAC ${ARW(1)}</a>${arrows}</div>
        <div class="g5-main"><div class="ig-stage"></div></div>
        <div class="g5-next"><small>Next</small><div class="ig-stage"></div><b class="g5-nn">Plumbing</b></div>
        <div class="g5-prog"><i></i></div></div>`,
      mount(root) { this.s = stage(root.querySelector(".g5-main .ig-stage"), 6, 1, SWEEP); this.t = stage(root.querySelector(".g5-next .ig-stage"), 3, 1, (c) => (2 - c) * 60 + 200); },
      show(root, k) {
        this.s(k); this.t((k + 1) % N);
        root.querySelector(".ig-count b").textContent = nn(k); root.querySelector(".g5-name").textContent = IND[k][0];
        root.querySelector(".g5-lc").textContent = IND[k][0]; { const a = root.querySelector(".g5-a"), has = ["pools", "lawn", "cleaning"].indexOf(IND[k][1]) < 0; a.href = has ? `industry-${IND[k][1]}.html` : "customers.html"; a.firstChild.textContent = has ? `See ${IND[k][0]} ` : "See customers "; } // (Dec 14) the industry page root.querySelector(".g5-nn").textContent = IND[(k + 1) % N][0];
        const p = root.querySelector(".g5-prog i"); p.style.animation = "none"; p.offsetWidth; p.style.animation = "";
      },
    },
  };

  let cur = null, i = 0, timer = 0, hover = false, seen = false;
  function go(k) {
    k = ((k % N) + N) % N;
    if (!cur) return;
    i = k; cur.show(box, i); arm();
  }
  function arm() { clearTimeout(timer); if (seen && !hover && cur) timer = setTimeout(() => go(i + 1), AUTO); }
  function build(v) {
    clearTimeout(timer);
    if (!V[v]) { cur = null; box.innerHTML = ""; return; }
    cur = V[v]; box.dataset.v = v; box.innerHTML = cur.html(); cur.mount(box); cur.show(box, i); arm();
  }
  box.addEventListener("click", (e) => {
    const a = e.target.closest("button"); if (!a) return;
    if (a.classList.contains("prev")) go(i - 1); else if (a.classList.contains("next")) go(i + 1); else if (a.dataset.k) go(+a.dataset.k);
  });
  sec.addEventListener("pointerenter", () => { hover = true; clearTimeout(timer); });
  sec.addEventListener("pointerleave", () => { hover = false; arm(); });
  sec.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { go(i + 1); e.preventDefault(); } if (e.key === "ArrowLeft") { go(i - 1); e.preventDefault(); } });
  let sx = null;
  box.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", (e) => { if (sx === null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) go(i + (d < 0 ? 1 : -1)); sx = null; });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; arm(); }, { threshold: .35 }).observe(sec);

  const sync = () => { const v = document.body.dataset.ind; if (v !== box.dataset.v) build(v); };
  addEventListener("indchange", sync);
  sync();
})();
