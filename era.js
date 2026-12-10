/* "A New Era" masthead: full-bleed customer footage (local MP4) behind a calm, enterprise statement.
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
  v.src = "assets/home-hero.mp4?v=2"; v.play().catch(() => {}); // "opening video.mp4", 1080p H.264 (was Mux HLS: startMux() below, unused)
  function startMux() {
  const src = "https://stream.mux.com/nkEWg8sPvAhX7eK5iMjEYecLSuq02i1hiXOfTCnuabIY.m3u8"; // "Home Hero.mp4" on Mux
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
})();
