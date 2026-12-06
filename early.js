/* Full-screen film sections (.ch-early: customers "Early adopters", compare "short answer"; .ch-film: the compare operator quotes):
 * the video (a Mux HLS stream in data-hls, or a file in data-src) loads when the section nears the screen, plays muted on a loop while it's on screen, pauses when it leaves;
 * pause / play buttons win over the auto-play, and reduced motion never auto-plays. */
document.querySelectorAll(".ch-early, .ch-film").forEach((ea) => {
  const v = ea.querySelector("video"); if (!v) return;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches; let user = null;
  // Mux customer montage over HLS (Safari plays it natively, others through hls.js); a plain data-src still works
  let loaded = false;
  const load = () => {
    if (loaded) return; loaded = true;
    const hls = v.dataset.hls;
    if (!hls) { v.src = v.dataset.src; return; }
    // hls.js first (some Chromes claim native HLS but can't play it); native HLS where MSE is missing (iPhone Safari)
    if (window.Hls?.isSupported()) { const h = new Hls({ capLevelToPlayerSize: true }); h.loadSource(hls); h.attachMedia(v); }
    else v.src = hls;
  };
  const sync = () => ea.querySelectorAll("[data-v]").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.v === "play") === !v.paused)));
  v.addEventListener("play", sync); v.addEventListener("pause", sync);
  new IntersectionObserver(([e]) => { load(); if (e.isIntersecting && !RM && user !== "pause") v.play().catch(() => {}); else if (!e.isIntersecting) v.pause(); }, { threshold: .35 }).observe(ea);
  ea.addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; user = b.dataset.v; load(); user === "play" ? v.play().catch(() => {}) : v.pause(); });
});

/* Navy bands under the films (.cp-band, .ch-list-dark): a black veil covers the gradient and lifts as the band scrolls in,
 * so the navy appears from the bottom up, like the bottom of the page arriving. --veil runs 100% → 0%. */
(() => {
  const bands = [...document.querySelectorAll(".cp-band, .ch-list-dark")]; if (!bands.length) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let raf = 0;
  const tick = () => { raf = 0; bands.forEach((b) => {
    const top = b.getBoundingClientRect().top, p = Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight * 1.3)));
    const e = p * p * (3 - 2 * p); b.style.setProperty("--veil", ((1 - e) * 100).toFixed(1) + "%");
  }); };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  addEventListener("resize", tick); tick();
})();
