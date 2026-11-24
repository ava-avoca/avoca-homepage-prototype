/* Industries, grid-system sliders (#industriesG). Five variants, picked by the Industries toggle (?ind=g1…g5):
 *   g1 Index      — Swiss index: huge numeral + full index list on the left 4 cols, image on 8 cols, revealed column by column
 *   g2 Columns    — every industry is a column of the grid; the active one opens to 8 columns
 *   g3 Contact    — wide stage over a 14-up contact sheet; the image tiles in on an 8×4 grid
 *   g4 Blueprint  — one frame with a visible 12×6 grid, crop marks and coordinates; a ruler scrubber drives it
 *   g5 Ledger     — asymmetric 3 / 6 / 3: copy, current, next; a thin progress line runs the grid
 * All share one controller: arrows, keys, swipe, click; auto-advances while on screen, pauses on hover. */
(() => {
  const sec = document.getElementById("industriesG");
  if (!sec) return;
  const box = sec.querySelector(".ig");
  const IND = [["HVAC", "hvac"], ["Plumbing", "plumbing"], ["Electrical", "electrical"], ["Roofing", "roofing"], ["Pest Control", "pest-control"],
    ["Garage Door", "garage-door"], ["Energy & Fuel", "energy"], ["Pools", "pools"], ["Auto Repair", "auto"], ["Movers", "movers"],
    ["Lawn Care", "lawn"], ["Restoration", "restoration"], ["Cleaning", "cleaning"], ["Home Services", "home-services"]];
  const N = IND.length, src = (k) => `assets/industries-lg/${IND[k][1]}.webp`, nn = (k) => String(k + 1).padStart(2, "0");
  const esc = (t) => t.replace(/&/g, "&amp;");
  const ARW = (d) => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d > 0 ? "M3 8h10M9 4l4 4-4 4" : "M13 8H3M7 4L3 8l4 4"}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/></svg>`;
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
  const SWEEP = (c) => c * 45, DIAG = (c, r) => (c + r) * 38, RAND = () => Math.random() * 420, CENTRE = (c, r, C, R) => Math.hypot(c - (C - 1) / 2, (r - (R - 1) / 2) * 1.6) * 60;

  const V = {
    g1: {
      html: () => `<div class="g1">
        <div class="g1-l"><b class="g1-num">01</b><h3 class="g1-name">HVAC</h3>
          <ol class="g1-list">${IND.map(([t], k) => `<li><button type="button" data-k="${k}"><span>${nn(k)}</span>${esc(t)}</button></li>`).join("")}</ol></div>
        <div class="g1-r"><div class="ig-stage"></div>
          <div class="g1-foot"><span class="ig-count"><b>01</b> / ${N}</span><span class="g1-bar">${IND.map(() => "<i></i>").join("")}</span>${arrows}</div></div></div>`,
      mount(root) { this.s = stage(root.querySelector(".ig-stage"), 12, 1, SWEEP); },
      show(root, k) {
        this.s(k);
        root.querySelector(".g1-num").textContent = nn(k); root.querySelector(".g1-name").textContent = IND[k][0];
        root.querySelectorAll(".g1-list button").forEach((b, j) => b.classList.toggle("on", j === k));
        root.querySelectorAll(".g1-bar i").forEach((b, j) => b.classList.toggle("on", j <= k));
        root.querySelector(".ig-count b").textContent = nn(k);
      },
    },
    g2: {
      html: () => `<div class="g2"><div class="g2-row">${IND.map(([t, f], k) => `<button type="button" class="g2-col" data-k="${k}" aria-label="${esc(t)}">
          <img src="${src(k)}" alt="" loading="lazy" /><span class="g2-n">${nn(k)}</span><span class="g2-v">${esc(t)}</span><span class="g2-t"><small>${nn(k)} / ${N}</small>${esc(t)}</span></button>`).join("")}</div>
        <div class="g2-foot"><span class="ig-count"><b>01</b> / ${N}</span>${arrows}</div></div>`,
      mount() {},
      show(root, k) {
        root.querySelectorAll(".g2-col").forEach((b, j) => b.classList.toggle("on", j === k));
        root.querySelector(".ig-count b").textContent = nn(k);
      },
    },
    g3: {
      html: () => `<div class="g3"><div class="g3-stage"><div class="ig-stage"></div>
          <div class="g3-cap"><small>Industry <b class="g3-i">01</b> / ${N}</small><h3 class="g3-name">HVAC</h3></div>${arrows}</div>
        <div class="g3-rule">${IND.map((_, k) => `<span>${nn(k)}</span>`).join("")}</div>
        <div class="g3-sheet">${IND.map(([t], k) => `<button type="button" data-k="${k}" aria-label="${esc(t)}"><img src="${src(k)}" alt="" loading="lazy" /></button>`).join("")}</div></div>`,
      mount(root) { this.s = stage(root.querySelector(".ig-stage"), 8, 4, RAND); },
      show(root, k) {
        this.s(k);
        root.querySelector(".g3-i").textContent = nn(k); root.querySelector(".g3-name").textContent = IND[k][0];
        root.querySelectorAll(".g3-sheet button").forEach((b, j) => b.classList.toggle("on", j === k));
        root.querySelectorAll(".g3-rule span").forEach((b, j) => b.classList.toggle("on", j === k));
      },
    },
    g4: {
      html: () => `<div class="g4">
        <div class="g4-cols">${"ABCDEFGHIJKL".split("").map((x) => `<span>${x}</span>`).join("")}</div>
        <div class="g4-wrap"><div class="g4-rows">${[1, 2, 3, 4, 5, 6].map((x) => `<span>${x}</span>`).join("")}</div>
          <div class="g4-frame"><div class="ig-stage"></div><div class="g4-grid"></div><i class="cm tl"></i><i class="cm tr"></i><i class="cm bl"></i><i class="cm br"></i>
            <div class="g4-cap"><small><b class="g4-i">01</b> / ${N}</small><h3 class="g4-name">HVAC</h3></div></div></div>
        <div class="g4-ruler" role="slider" tabindex="0" aria-label="Industry" aria-valuemin="1" aria-valuemax="${N}">
          <span class="g4-fill"></span>${IND.map(([t], k) => `<button type="button" data-k="${k}" style="left:${(k * 100) / (N - 1)}%"><i></i><span>${esc(t)}</span></button>`).join("")}</div>
        ${arrows}</div>`,
      mount(root) {
        this.s = stage(root.querySelector(".ig-stage"), 12, 6, DIAG);
        const ru = root.querySelector(".g4-ruler");
        const pick = (e) => { const r = ru.getBoundingClientRect(); go(Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (N - 1))); };
        ru.addEventListener("pointerdown", (e) => { ru.setPointerCapture(e.pointerId); pick(e); ru.onpointermove = pick; });
        ru.addEventListener("pointerup", () => { ru.onpointermove = null; });
      },
      show(root, k) {
        this.s(k);
        root.querySelector(".g4-i").textContent = nn(k); root.querySelector(".g4-name").textContent = IND[k][0];
        root.querySelectorAll(".g4-ruler button").forEach((b, j) => b.classList.toggle("on", j === k));
        root.querySelector(".g4-fill").style.width = (k * 100) / (N - 1) + "%";
        root.querySelector(".g4-ruler").setAttribute("aria-valuenow", k + 1);
      },
    },
    g5: {
      html: () => `<div class="g5">
        <div class="g5-txt"><small class="ig-count"><b>01</b> / ${N}</small><h3 class="g5-name">HVAC</h3>
          <p class="g5-p">Avoca answers, books and follows up for <span class="g5-lc">HVAC</span> teams, from the first call to the booked job.</p>
          <a class="g5-a" href="customers.html">See customers ${ARW(1)}</a>${arrows}</div>
        <div class="g5-main"><div class="ig-stage"></div></div>
        <div class="g5-next"><small>Next</small><div class="ig-stage"></div><b class="g5-nn">Plumbing</b></div>
        <div class="g5-prog"><i></i></div></div>`,
      mount(root) { this.s = stage(root.querySelector(".g5-main .ig-stage"), 6, 1, SWEEP); this.t = stage(root.querySelector(".g5-next .ig-stage"), 3, 1, (c) => (2 - c) * 60 + 200); },
      show(root, k) {
        this.s(k); this.t((k + 1) % N);
        root.querySelector(".ig-count b").textContent = nn(k); root.querySelector(".g5-name").textContent = IND[k][0];
        root.querySelector(".g5-lc").textContent = IND[k][0]; root.querySelector(".g5-nn").textContent = IND[(k + 1) % N][0];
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
  box.addEventListener("mouseover", (e) => { if (box.dataset.v === "g2") { const c = e.target.closest(".g2-col"); if (c && +c.dataset.k !== i) go(+c.dataset.k); } });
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
