/* "A New Era" masthead: full-bleed customer footage (Mux HLS) behind a calm, enterprise statement.
 * The retro carousel masthead stays in the page but is hidden and paused; ?era=retro shows it again for reference. */
(() => {
  const retro = new URLSearchParams(location.search).get("era") === "retro";
  document.body.dataset.era = retro ? "retro" : "new";
  if (retro) return;
  // freeze the old carousel's timeline while it's hidden
  dispatchEvent(new CustomEvent("avoca:hero-pause", { detail: true }));
  addEventListener("load", () => dispatchEvent(new CustomEvent("avoca:hero-pause", { detail: true })));

  const v = document.getElementById("eraVideo");
  if (!v) return;
  // local placeholder (reference footage, kept out of git + deploys); falls back to Avoca's own Mux footage
  const PLACEHOLDER = "assets/hero-placeholder.mp4";
  fetch(PLACEHOLDER, { method: "HEAD" }).then((r) => {
    if (!r.ok) return startMux();
    v.removeAttribute("poster"); v.src = PLACEHOLDER; v.play().catch(() => {});
  }).catch(() => startMux());
  function startMux() {
  const src = "https://stream.mux.com/mB02QvuewYlR26fkzu780202R01WQq556fxH016ucXi17gQs.m3u8"; // Brody Pennell b-roll (Avoca's own footage)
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
