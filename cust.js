/* v1 customer sections (Harvey-style).
 * Real Impact: a horizontal rail of story films; the card nearest the centre plays its Mux loop, the rest show stills.
 * Testimonials: auto-advancing quotes with progress bars (click a bar to jump). */
(() => {
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Real Impact rail ----------
  const rail = document.getElementById("riRail");
  if (rail) {
    const cards = [...rail.children];
    const logos = [...document.querySelectorAll("#riLogos button")];
    const centre = (c, smooth) => rail.scrollTo({ left: c.offsetLeft - (rail.clientWidth - c.offsetWidth) / 2, behavior: smooth ? "smooth" : "auto" });
    logos.forEach((l, j) => l.addEventListener("click", () => centre(cards[j], true)));
    // clicking the centred film opens the full story in a lightbox; clicking a side film brings it to the centre
    const lb = document.createElement("div"); lb.className = "st-lightbox"; lb.hidden = true;
    lb.innerHTML = `<div class="st-lb-frame"></div><button type="button" class="st-lb-close" aria-label="Close video"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>`;
    document.body.appendChild(lb);
    const frame = lb.querySelector(".st-lb-frame"); let lbHls = null;
    function openFull(card) {
      const lv = card.querySelector("video"); if (lv) lv.pause();
      if (card.dataset.yt) frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${card.dataset.yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="Customer story" allow="autoplay; encrypted-media; fullscreen" allowfullscreen frameborder="0"></iframe>`;
      else { frame.innerHTML = `<video controls autoplay playsinline></video>`; const v = frame.firstChild, src = `https://stream.mux.com/${card.dataset.full}.m3u8`;
        if (window.Hls && Hls.isSupported()) { lbHls = new Hls(); lbHls.attachMedia(v); lbHls.loadSource(src); } else v.src = src; v.play().catch(() => {}); }
      lb.hidden = false; requestAnimationFrame(() => lb.classList.add("on")); document.body.classList.add("lb-open");
    }
    function closeFull() {
      lb.classList.remove("on"); document.body.classList.remove("lb-open");
      setTimeout(() => { lb.hidden = true; if (lbHls) { lbHls.destroy(); lbHls = null; } frame.innerHTML = ""; if (live) { const v = live.querySelector("video"); if (v) v.play().catch(() => {}); } }, 300);
    }
    lb.querySelector(".st-lb-close").addEventListener("click", closeFull);
    lb.addEventListener("click", (e) => { if (!e.target.closest(".st-lb-frame")) closeFull(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !lb.hidden) closeFull(); });
    cards.forEach((c) => c.addEventListener("click", () => { if (c === live) openFull(c); else centre(c, true); }));
    let live = null;
    const play = (card) => {
      if (live === card) return;
      if (live) { live.classList.remove("live"); const ov = live.querySelector("video"); if (ov) ov.pause(); }
      live = card; card.classList.add("live");
      logos.forEach((l, j) => l.classList.toggle("on", j === cards.indexOf(card)));
      if (REDUCED) return;
      let v = card.querySelector("video");
      if (!v) {
        v = document.createElement("video"); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("aria-hidden", "true");
        const src = `https://stream.mux.com/${card.dataset.mux}.m3u8`;
        if (window.Hls && Hls.isSupported()) { const h = new Hls({ capLevelToPlayerSize: true, maxBufferLength: 8 }); h.loadSource(src); h.attachMedia(v); }
        else v.src = src;
        card.prepend(v);
      }
      v.play().catch(() => {});
    };
    const pick = () => { const mid = rail.scrollLeft + rail.clientWidth / 2; let best = cards[0], d = 1e9;
      cards.forEach((c) => { const cd = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (cd < d) { d = cd; best = c; } }); play(best); };
    let t; rail.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(pick, 120); }, { passive: true });
    // play only while the section is on screen
    new IntersectionObserver(([e]) => { if (e.isIntersecting) pick(); else if (live) { const v = live.querySelector("video"); if (v) v.pause(); } }, { threshold: .35 }).observe(rail);
    // start with the second card centred so there's a peek on both sides
    requestAnimationFrame(() => { const c = cards[1]; if (c) rail.scrollLeft = c.offsetLeft - (rail.clientWidth - c.offsetWidth) / 2; });
  }

  // ---------- Testimonials ----------
  const tq = document.querySelector(".tq");
  if (tq) {
    const slides = [...tq.querySelectorAll(".tq-slide")], bars = [...tq.querySelectorAll(".tq-bar")];
    const DUR = 8000;
    let cur = 0, timer = 0, onScreen = false;
    let dir = 1;
    function show(k) {
      const next = (k + slides.length) % slides.length;
      dir = k > cur || (cur === slides.length - 1 && next === 0 && k !== cur - 1) ? 1 : -1;
      tq.style.setProperty("--tq-dir", dir);
      cur = next;
      slides.forEach((s, j) => { s.hidden = j !== cur; s.classList.remove("in"); });
      void slides[cur].offsetWidth; slides[cur].classList.add("in");
      bars.forEach((b, j) => { b.classList.toggle("done", j < cur); b.classList.remove("on"); b.setAttribute("aria-selected", String(j === cur)); });
      void bars[cur].offsetWidth; if (onScreen) bars[cur].classList.add("on");
      clearTimeout(timer); if (onScreen && !REDUCED) timer = setTimeout(() => show(cur + 1), DUR);
    }
    bars.forEach((b, j) => b.addEventListener("click", () => show(j)));
    tq.querySelectorAll(".tq-arrow").forEach((a) => a.addEventListener("click", () => show(cur + +a.dataset.dir)));
    // swipe left / right on touch and trackpad drag
    let x0 = null;
    tq.addEventListener("pointerdown", (e) => { x0 = e.clientX; }, { passive: true });
    tq.addEventListener("pointerup", (e) => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); }, { passive: true });
    new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) show(cur); else { clearTimeout(timer); bars[cur].classList.remove("on"); } }, { threshold: .4 }).observe(tq);
    tq.style.setProperty("--tq-dur", DUR + "ms");
  }

  // ---------- Results: rows reveal and numbers count up when the section scrolls into view ----------
  const rs = document.querySelector(".rs");
  if (rs) {
    const nums = [...rs.querySelectorAll(".rs-row b")];
    const tpls = nums.map((b) => b.textContent);
    const fmt = (n, tpl) => { const d = tpl.match(/[\d,.]+/)[0], dec = (d.split(".")[1] || "").length;
      let v = dec ? n.toFixed(dec) : Math.round(n).toString(); if (d.includes(",")) v = Number(v).toLocaleString("en-US"); return tpl.replace(d, v); };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect(); rs.classList.add("in");
      if (REDUCED) return;
      nums.forEach((b, k) => { const tpl = tpls[k], to = parseFloat(tpl.replace(/[^\d.]/g, "")); if (!isFinite(to)) return;
        b.textContent = fmt(0, tpl); const t0 = performance.now() + 250 + k * 120, D = 1700;
        const tick = (now) => { const x = Math.max(0, Math.min(1, (now - t0) / D)); b.textContent = fmt(to * (1 - Math.pow(1 - x, 4)), tpl); if (x < 1) requestAnimationFrame(tick); };
        requestAnimationFrame(tick); });
    }, { threshold: .25 });
    io.observe(rs);
  }
})();
