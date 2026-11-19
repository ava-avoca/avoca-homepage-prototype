/* "A New Era" masthead: full-bleed customer footage (Mux HLS) behind a calm, enterprise statement.
 * The retro carousel masthead stays in the page but is hidden and paused; ?era=retro shows it again for reference. */
(() => {
  const retro = new URLSearchParams(location.search).get("era") === "retro";
  document.body.dataset.era = retro ? "retro" : "new";
  if (retro) { const sv = document.querySelector(".hero .sky video"); if (sv && sv.dataset.src) { sv.src = sv.dataset.src; sv.play().catch(() => {}); } return; }
  // freeze the old carousel's timeline while it's hidden
  dispatchEvent(new CustomEvent("avoca:hero-pause", { detail: true }));
  addEventListener("load", () => dispatchEvent(new CustomEvent("avoca:hero-pause", { detail: true })));

  const v = document.getElementById("eraVideo");
  if (!v) return;
  startMux(); // v1: Avoca's "Home Hero" cut (Sila footage) on Mux
  function startMux() {
  const src = "https://stream.mux.com/8001VQjDLB01dnWHFLSFy1j021LB5i01FVkfSAD9PFhYsSc.m3u8"; // customer loop: Sila, Genz-Ryan, Four Seasons (9 x 7s)
  const attach = () => {
    if (window.Hls && Hls.isSupported()) { const h = new Hls({ capLevelToPlayerSize: true }); h.attachMedia(v); h.loadSource(src); }
    else if (v.canPlayType("application/vnd.apple.mpegurl")) v.src = src;
    v.play().catch(() => {});
  };
  // hls.js is an async script later in the page: wait for it (Safari plays HLS natively and doesn't need it)
  const ready = () => { if (window.Hls) return attach(); const hs = document.getElementById("hlsjs"); if (hs) hs.addEventListener("load", attach, { once: true }); else attach(); };
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", ready, { once: true }) : ready();
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) v.removeAttribute("autoplay");
  new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }).observe(v);
})();
