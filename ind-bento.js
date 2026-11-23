/* Industries, variant B: bento grid. Renders the tiles, fades them into place as they scroll in (staggered per
 * batch, reading order), and plays the video tiles (Mux HLS loops) only while they're on screen.
 * Company names marked ph: true are placeholders until we pick a real customer for that industry. */
(() => {
  const sec = document.getElementById("industriesB");
  if (!sec) return;
  const grid = sec.querySelector(".ib-grid");
  const I = "assets/industries-lg/", C = "assets/customers/";
  // area letter → placement in ind-bento.css
  const TILES = [
    { a: "a", ind: "HVAC", co: "Brody Pennell", mux: "mB02QvuewYlR26fkzu780202R01WQq556fxH016ucXi17gQs" },
    { a: "b", ind: "Pest Control", co: "Viking Pest Control", img: I + "pest-control.webp" },
    { a: "c", ind: "Energy & Fuel", co: "Shipley Energy", img: I + "energy.webp" },
    { a: "d", ind: "Garage Door", co: "Lodi Garage Door", mux: "2GLqJ02Z201CCJ4jsyGKfYInMiivDs7LdehquMY6yyFUI" },
    { a: "e", ind: "Plumbing", co: "Genz-Ryan", img: I + "plumbing.webp" },
    { a: "f", ind: "Roofing", co: "Roofing customer", ph: true, img: I + "roofing.webp" },
    { a: "g", ind: "Electrical", co: "Electrical customer", ph: true, img: I + "electrical.webp" },
    { a: "h", ind: "Home Services", co: "Sila Services", mux: "y6i7zoryusYRIUq00o3n2lfUXuP012GEC583OOOJw3Mm4" },
    { a: "k", ind: "Restoration", co: "Restoration customer", ph: true, img: I + "restoration.webp" },
    { a: "m", ind: "HVAC", co: "HL Bowman", mux: "00lKnUJMDHQPkgptyXsPlf4oPXP8CponyA2Ut01UQVBFA" },
    { a: "i", ind: "Pools", co: "GBI Pools", img: I + "pools.webp" },
    { a: "j", ind: "HVAC", co: "Granite Comfort", img: C + "granite-poster.webp" },
  ];
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const arrow = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/></svg>';
  grid.innerHTML = TILES.map((t) => {
    const media = t.mux
      ? `<img src="https://image.mux.com/${t.mux}/thumbnail.webp?time=2&width=1200" alt="" loading="lazy" decoding="async"><video muted loop playsinline preload="none" aria-hidden="true" data-mux="${t.mux}"></video>`
      : `<img src="${t.img}" alt="" loading="lazy" decoding="async">`;
    return `<a class="ib-tile${t.mux ? " is-video" : ""}" style="grid-area:${t.a}" href="customers.html" aria-label="${esc(t.co)}, ${esc(t.ind)}">
      ${media}<span class="ib-tag">${esc(t.ind)}</span>
      <span class="ib-card"><b${t.ph ? ' class="ph"' : ""}>${esc(t.co)}</b><small>${esc(t.ind)}</small>${arrow}</span></a>`;
  }).join("");
  const tiles = [...grid.children];

  // fade into place: tiles arriving together stagger in reading order (top, then left)
  const reveal = new IntersectionObserver((entries) => {
    const now = entries.filter((e) => e.isIntersecting).map((e) => e.target)
      .sort((p, q) => { const a = p.getBoundingClientRect(), b = q.getBoundingClientRect(); return Math.abs(a.top - b.top) > 40 ? a.top - b.top : a.left - b.left; });
    now.forEach((t, k) => { t.style.setProperty("--ib-d", `${k * 90}ms`); t.classList.add("in"); reveal.unobserve(t); });
  }, { threshold: .15, rootMargin: "0px 0px -6% 0px" });
  tiles.forEach((t) => reveal.observe(t));
  // drop the stagger once revealed so hover isn't delayed
  tiles.forEach((t) => t.addEventListener("transitionend", (e) => { if (e.propertyName === "translate") t.style.removeProperty("--ib-d"); }));

  // video tiles: attach + play while visible, pause off screen
  const hlsOf = new Map();
  function attach(v) {
    if (v.dataset.on) return; v.dataset.on = "1";
    const src = `https://stream.mux.com/${v.dataset.mux}.m3u8`;
    const go = () => {
      if (v.canPlayType("application/vnd.apple.mpegurl")) v.src = src;
      else if (window.Hls && Hls.isSupported()) { const h = new Hls({ capLevelToPlayerSize: true, maxBufferLength: 10 }); h.attachMedia(v); h.loadSource(src); hlsOf.set(v, h); }
    };
    const hs = document.getElementById("hlsjs");
    if (!window.Hls && hs && !v.canPlayType("application/vnd.apple.mpegurl")) hs.addEventListener("load", go, { once: true }); else go();
    v.addEventListener("playing", () => v.classList.add("live"), { once: true });
    v.addEventListener("loadedmetadata", () => { if (v.dataset.vis) v.play?.().catch(() => {}); }, { once: true });
  }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const play = new IntersectionObserver((entries) => entries.forEach((e) => {
    const v = e.target.querySelector("video"); if (!v) return;
    if (e.isIntersecting && !reduce) { v.dataset.vis = "1"; attach(v); v.play?.().catch(() => {}); } else { delete v.dataset.vis; v.pause(); }
  }), { threshold: .25 });
  tiles.filter((t) => t.classList.contains("is-video")).forEach((t) => play.observe(t));
})();
