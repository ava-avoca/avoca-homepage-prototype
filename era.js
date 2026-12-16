/* "A New Era" masthead: full-bleed customer footage (local MP4) behind a calm, enterprise statement.
 * The retro carousel masthead stays in the page but is hidden and paused; ?era=retro shows it again for reference. */
(() => {
  const retro = false; // (Dec 14) the retro carousel masthead is in the vault (archive/home-retro-masthead.html)
  document.body.dataset.era = retro ? "retro" : "new";
  if (retro) { const sv = document.querySelector(".hero .sky video"); if (sv && sv.dataset.src) { sv.src = sv.dataset.src; sv.play().catch(() => {}); } return; }
  // freeze the old carousel's timeline while it's hidden
  dispatchEvent(new CustomEvent("avoca:hero-pause", { detail: true }));
  addEventListener("load", () => dispatchEvent(new CustomEvent("avoca:hero-pause", { detail: true })));

  const v = document.getElementById("eraVideo");
  if (!v) return;
  // (Dec 13) each page plays its own hero cut from ~/Desktop/Hero Videos, streamed from Mux (HLS, adaptive up to 1080p)
  // (Dec 14) phones (<=760px) play the 9:16 cut (data-mux-m) with its own poster
  const mob = !!v.dataset.muxM && matchMedia("(max-width: 760px)").matches;
  // (Dec 15) the first frame is a <picture class="era-poster"> under the video (index.html), shown from the first paint
  const pid = (mob && v.dataset.muxM) || v.dataset.mux || "WFhFEADn97alnK3kTUPp3pQraP9vpYb3S1qixU6e7K00"; // index.html sets the home cut; build-pages.py swaps in each industry's (data/industries.json hero_mux)
  // (Dec 15) reveal on quality, not on a timer: the sharp poster stays up while the stream opens on its light rendition,
  // and the video fades in (styles.css .is-in) once the frames on screen are HD: short side >= 720px, or the stream's
  // best rendition if that's lower. A connection that never gets there still shows motion after 6 s of real playback.
  let hls = null, shown = false, t0 = -1;
  const target = () => { const ls = hls && hls.levels && hls.levels.length ? hls.levels.map((l) => Math.min(l.width || 0, l.height || 0)).filter(Boolean) : [];
    return ls.length ? Math.min(720, Math.max(...ls)) : 720; };
  const check = () => {
    if (shown || v.paused || !v.videoWidth) return;
    if (t0 < 0) t0 = v.currentTime;
    if (Math.min(v.videoWidth, v.videoHeight) >= target() || v.currentTime - t0 >= 6) { shown = true; v.classList.add("is-in"); ["resize", "timeupdate", "playing"].forEach((e) => v.removeEventListener(e, check)); }
  };
  ["resize", "timeupdate", "playing"].forEach((e) => v.addEventListener(e, check));
  // (Dec 15) best practice for a muted looping hero: one progressive MP4 (Mux static rendition) plays sharp from the
  // first frame, with no player library and no quality ramp. Cuts with MP4s enabled in Mux are listed here; anything
  // else, Save-Data, or an MP4 that fails falls back to the adaptive HLS stream.
  const MP4 = new Set(["WFhFEADn97alnK3kTUPp3pQraP9vpYb3S1qixU6e7K00", "02bg5JT02zXcM19B00wkrKM00kG01LeR024600RYg7vEABTf02M"]);
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  if (MP4.has(pid) && !saveData) {
    const big = !mob && innerWidth * (devicePixelRatio || 1) > 1400;
    const fail = () => { if (shown) return; v.removeAttribute("src"); v.load(); startMux(); };
    v.addEventListener("error", fail, { once: true });
    v.preload = "auto"; v.src = `https://stream.mux.com/${pid}/${big ? "1080p" : "720p"}.mp4`;
    v.play().catch(() => {});
  } else startMux();
  function startMux() {
  const src = `https://stream.mux.com/${pid}.m3u8`;
  const attach = () => {
    if (window.Hls && Hls.isSupported()) { const h = hls = new Hls({ capLevelToPlayerSize: true, abrEwmaDefaultEstimate: 3e6, /* (Dec 15) assume a normal connection until the first segment is measured */ maxBufferLength: 10, maxMaxBufferLength: 20 });
      // (Dec 15) open straight on 720p (or the best the player size allows) so the first frame is already HD; ABR then steps up or down from real measurements
      h.once(Hls.Events.MANIFEST_PARSED, () => { const lv = h.levels; let i = lv.findIndex((l) => Math.min(l.width, l.height) >= 720); if (i < 0) i = lv.length - 1; h.startLevel = i; });
      h.attachMedia(v); h.loadSource(src); }
    else if (v.canPlayType("application/vnd.apple.mpegurl")) v.src = src;
    v.play().catch(() => {});
  };
  // hls.js is an async script later in the page: wait for it (Safari plays HLS natively and doesn't need it)
  const ready = () => { if (window.Hls) return attach(); const hs = document.getElementById("hlsjs"); if (hs) hs.addEventListener("load", attach, { once: true }); else attach(); };
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", ready, { once: true }) : ready();
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) v.removeAttribute("autoplay");
  // hero industry tag: cycles trades until the visitor picks one; hover/focus opens the menu
  (() => {
    const tag = document.getElementById("eraTag"); if (!tag) return;
    const btn = tag.querySelector(".era-tag-btn"), txt = tag.querySelector(".era-tag-txt"), menu = tag.querySelector(".era-tag-menu");
    let items = ["every trade", "HVAC & Plumbing", "Junk Removal", "Movers", "Home Services", "Garage Door", "Electrical", "Auto", "Restoration", "Energy & Fuel", "Pest Control", "Roofing"] // (Dec 14) the nav's Industries copy, same order;
    const ICON = { // Phosphor (same set as the industries ticker), 256 viewBox
      "every trade": "<path d=\"M104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48Z\"/>",
      "HVAC & Plumbing": "<path d=\"M233,135a60,60,0,0,0-89.62-35.45l16.39-65.44a8,8,0,0,0-3.45-8.68A60,60,0,1,0,95.69,128.91L30.82,147.44a8,8,0,0,0-5.8,7.32,60,60,0,0,0,44.42,60.66,60.52,60.52,0,0,0,15.62,2.07,60.07,60.07,0,0,0,59.88-62l48.48,46.92a8,8,0,0,0,9.25,1.35A60,60,0,0,0,233,135Zm-121-7a16,16,0,1,1,16,16A16,16,0,0,1,112,128ZM80,76a44,44,0,0,1,62.75-39.82L127.77,96A32,32,0,0,0,99.85,112.8,43.85,43.85,0,0,1,80,76Zm27,119.57a44,44,0,0,1-65.86-34.43l59.31-16.94A32,32,0,0,0,128,160l.91,0A43.82,43.82,0,0,1,107,195.57Zm106.17-23a43.92,43.92,0,0,1-13,14.14l-44.32-42.89a31.91,31.91,0,0,0-.59-32.57,44,44,0,0,1,57.91,61.32Z\"/>",
      "Junk Removal": "<path d=\"M255.42,117l-14-35A15.93,15.93,0,0,0,226.58,72H192V64a8,8,0,0,0-8-8H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H49a32,32,0,0,0,62,0h50a32,32,0,0,0,62,0h17a16,16,0,0,0,16-16V120A7.94,7.94,0,0,0,255.42,117ZM192,88h34.58l9.6,24H192ZM32,72H176v64H32ZM80,208a16,16,0,1,1,16-16A16,16,0,0,1,80,208Zm81-24H111a32,32,0,0,0-62,0H32V152H176v12.31A32.11,32.11,0,0,0,161,184Zm31,24a16,16,0,1,1,16-16A16,16,0,0,1,192,208Zm48-24H223a32.06,32.06,0,0,0-31-24V128h48Z\"/>",
      "Movers": "<path d=\"M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32l80.34,44-29.77,16.3-80.35-44ZM128,120,47.66,76l33.9-18.56,80.34,44ZM40,90l80,43.78v85.79L40,175.82Zm176,85.78h0l-80,43.79V133.82l32-17.51V152a8,8,0,0,0,16,0V107.55L216,90v85.77Z\"/>",
      "Home Services": "<path d=\"M251.34,112,183.88,44.08a96.1,96.1,0,0,0-135.77,0l-.09.09L34.25,58.4A8,8,0,0,0,45.74,69.53L59.47,55.35a79.92,79.92,0,0,1,18.71-13.9L124.68,88l-96,96a16,16,0,0,0,0,22.63l20.69,20.69a16,16,0,0,0,22.63,0l96-96,14.34,14.34h0L200,163.3a16,16,0,0,0,22.63,0l28.69-28.69A16,16,0,0,0,251.34,112ZM60.68,216,40,195.31l68-68L128.68,148ZM162.34,114.32,140,136.67,119.31,116l22.35-22.35a8,8,0,0,0,0-11.32L94.32,35a80,80,0,0,1,78.23,20.41l44.22,44.51L188,128.66l-14.34-14.34A8,8,0,0,0,162.34,114.32Zm49,37.66-12-12L228,111.25l12,12Z\"/>",
      "Garage Door": "<path d=\"M240,192h-8V98.67a16,16,0,0,0-7.12-13.31l-88-58.67a16,16,0,0,0-17.75,0l-88,58.67A16,16,0,0,0,24,98.67V192H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM40,98.67,128,40l88,58.66V192H192V136a8,8,0,0,0-8-8H72a8,8,0,0,0-8,8v56H40ZM176,144v16H136V144Zm-56,16H80V144h40ZM80,176h40v16H80Zm56,0h40v16H136Z\"/>",
      "Electrical": "<path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/>",
      "Auto": "<path d=\"M240,104H229.2L201.42,41.5A16,16,0,0,0,186.8,32H69.2a16,16,0,0,0-14.62,9.5L26.8,104H16a8,8,0,0,0,0,16h8v80a16,16,0,0,0,16,16H64a16,16,0,0,0,16-16V184h96v16a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V120h8a8,8,0,0,0,0-16ZM69.2,48H186.8l24.89,56H44.31ZM64,200H40V184H64Zm128,0V184h24v16Zm24-32H40V120H216ZM56,144a8,8,0,0,1,8-8H80a8,8,0,0,1,0,16H64A8,8,0,0,1,56,144Zm112,0a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H176A8,8,0,0,1,168,144Z\"/>",
      "Restoration": "<path d=\"M224,152V136a96.37,96.37,0,0,0-64-90.51V40a16,16,0,0,0-16-16H112A16,16,0,0,0,96,40v5.49A96.37,96.37,0,0,0,32,136v16a16,16,0,0,0-16,16v24a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V168A16,16,0,0,0,224,152Zm-16-16v16H160V62.67A80.36,80.36,0,0,1,208,136ZM144,40V152H112V40ZM48,136A80.36,80.36,0,0,1,96,62.67V152H48Zm176,56H32V168H224v24Z\"/>",
      "Energy & Fuel": "<path d=\"M183.89,153.34a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68ZM216,144a88,88,0,0,1-176,0c0-27.92,11-56.47,32.66-84.85a8,8,0,0,1,11.93-.89l24.12,23.41,22-60.41a8,8,0,0,1,12.63-3.41C165.21,36,216,84.55,216,144Zm-16,0c0-46.09-35.79-85.92-58.21-106.33L119.52,98.74a8,8,0,0,1-13.09,3L80.06,76.16C64.09,99.21,56,122,56,144a72,72,0,0,0,144,0Z\"/>",
      "Pest Control": "<path d=\"M144,92a12,12,0,1,1,12,12A12,12,0,0,1,144,92ZM100,80a12,12,0,1,0,12,12A12,12,0,0,0,100,80Zm116,64A87.76,87.76,0,0,1,213,167l22.24,9.72A8,8,0,0,1,232,192a7.89,7.89,0,0,1-3.2-.67L207.38,182a88,88,0,0,1-158.76,0L27.2,191.33A7.89,7.89,0,0,1,24,192a8,8,0,0,1-3.2-15.33L43,167A87.76,87.76,0,0,1,40,144v-8H16a8,8,0,0,1,0-16H40v-8a87.76,87.76,0,0,1,3-23L20.8,79.33a8,8,0,1,1,6.4-14.66L48.62,74a88,88,0,0,1,158.76,0l21.42-9.36a8,8,0,0,1,6.4,14.66L213,89.05a87.76,87.76,0,0,1,3,23v8h24a8,8,0,0,1,0,16H216ZM56,120H200v-8a72,72,0,0,0-144,0Zm64,95.54V136H56v8A72.08,72.08,0,0,0,120,215.54ZM200,144v-8H136v79.54A72.08,72.08,0,0,0,200,144Z\"/>",
      "Roofing": "<path d=\"M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z\"/>",
    };
    // each trade links to its industry page; "every trade" (the header row) goes home
    let HREF = ["index.html", "industry-hvac.html", "industry-junk-removal.html", "industry-movers.html", "industry-home-services.html", "industry-garage-door.html", "industry-electrical.html", "industry-auto.html", "industry-restoration.html", "industry-energy.html", "industry-pest-control.html", "industry-roofing.html"];
    const here = (document.querySelector('meta[name="avoca-page"]')?.content || location.pathname.split("/").pop() || "index").replace(/\.html$/, "") + ".html"; // (Dec 14) file stem: pages live at /industries/<slug> now
    // (Dec 13) industry pages: "The AI front office for every moment", and the menu lists our products instead of trades
    const PRODUCTS = /^industry-/.test(here); // industry-<trade>[.html] (clean URLs in production)
    if (PRODUCTS) {
      items = ["every moment", "AI CSR", "Outbound", "Speed to Lead", "Web Chat", "Simple Scheduler", "Human in the Loop", "Coach", "Direct Mail", "Google LSA", "Attract"];
      const ip = (p) => here.replace(/\.html$/, "") + "-" + p + ".html"; // (Dec 14) this trade's own product page (industry-<trade>-<product>.html)
      HREF = [here, ip("inbound"), ip("outbound"), ip("speed-to-lead"), ip("web-chat"), ip("simple-scheduler"), ip("human-in-the-loop"), ip("coach"), ip("direct-mail"), ip("google-lsa"), "attract.html"];
      Object.assign(ICON, { // Phosphor regular, 256 viewBox
      "every moment": "<path d=\"M104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48Z\"/>",
      "AI CSR": "<path d=\"M201.89,54.66A103.43,103.43,0,0,0,128.79,24H128A104,104,0,0,0,24,128v56a24,24,0,0,0,24,24H64a24,24,0,0,0,24-24V144a24,24,0,0,0-24-24H40.36A88.12,88.12,0,0,1,190.54,65.93,87.39,87.39,0,0,1,215.65,120H192a24,24,0,0,0-24,24v40a24,24,0,0,0,24,24h24a24,24,0,0,1-24,24H136a8,8,0,0,0,0,16h56a40,40,0,0,0,40-40V128A103.41,103.41,0,0,0,201.89,54.66ZM64,136a8,8,0,0,1,8,8v40a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V136Zm128,56a8,8,0,0,1-8-8V144a8,8,0,0,1,8-8h24v56Z\"/>",
      "Outbound": "<path d=\"M146.34,109.66a8,8,0,0,1,0-11.32L180.69,64H160a8,8,0,0,1,0-16h40a8,8,0,0,1,8,8V96a8,8,0,0,1-16,0V75.31l-34.34,34.35a8,8,0,0,1-11.32,0Zm77.54,73.42A56.26,56.26,0,0,1,168,232C88.6,232,24,167.4,24,88A56.26,56.26,0,0,1,72.92,32.12a16,16,0,0,1,16.62,9.51l21.12,47.16,0,.12A16,16,0,0,1,109.39,104c-.18.27-.37.52-.57.77L88,129.45c7.49,15.22,23.41,31,38.83,38.51l24.34-20.71a8.12,8.12,0,0,1,.75-.56,15.93,15.93,0,0,1,15.17-1.4l.13.06,47.11,21.11A16,16,0,0,1,223.88,183.08Zm-15.88-2s-.07,0-.11,0h0l-47-21.06-24.35,20.72a8.44,8.44,0,0,1-.74.56,16,16,0,0,1-15.75,1.14c-18.73-9.05-37.4-27.58-46.46-46.11a16,16,0,0,1,1-15.7,6.13,6.13,0,0,1,.57-.77L96,95.15l-21-47a.61.61,0,0,1,0-.12A40.2,40.2,0,0,0,40,88,128.14,128.14,0,0,0,168,216,40.21,40.21,0,0,0,208,181.07Z\"/>",
      "Speed to Lead": "<path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/>",
      "Web Chat": "<path d=\"M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128ZM84,116a12,12,0,1,0,12,12A12,12,0,0,0,84,116Zm88,0a12,12,0,1,0,12,12A12,12,0,0,0,172,116Zm60,12A104,104,0,0,1,79.12,219.82L45.07,231.17a16,16,0,0,1-20.24-20.24l11.35-34.05A104,104,0,1,1,232,128Zm-16,0A88,88,0,1,0,51.81,172.06a8,8,0,0,1,.66,6.54L40,216,77.4,203.53a7.85,7.85,0,0,1,2.53-.42,8,8,0,0,1,4,1.08A88,88,0,0,0,216,128Z\"/>",
      "Simple Scheduler": "<path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-38.34-85.66a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L116,164.69l42.34-42.35A8,8,0,0,1,169.66,122.34Z\"/>",
      "Human in the Loop": "<path d=\"M254.3,107.91,228.78,56.85a16,16,0,0,0-21.47-7.15L182.44,62.13,130.05,48.27a8.14,8.14,0,0,0-4.1,0L73.56,62.13,48.69,49.7a16,16,0,0,0-21.47,7.15L1.7,107.9a16,16,0,0,0,7.15,21.47l27,13.51,55.49,39.63a8.06,8.06,0,0,0,2.71,1.25l64,16a8,8,0,0,0,7.6-2.1l55.07-55.08,26.42-13.21a16,16,0,0,0,7.15-21.46Zm-54.89,33.37L165,113.72a8,8,0,0,0-10.68.61C136.51,132.27,116.66,130,104,122L147.24,80h31.81l27.21,54.41ZM41.53,64,62,74.22,36.43,125.27,16,115.06Zm116,119.13L99.42,168.61l-49.2-35.14,28-56L128,64.28l9.8,2.59-45,43.68-.08.09a16,16,0,0,0,2.72,24.81c20.56,13.13,45.37,11,64.91-5L188,152.66Zm62-57.87-25.52-51L214.47,64,240,115.06Zm-87.75,92.67a8,8,0,0,1-7.75,6.06,8.13,8.13,0,0,1-1.95-.24L80.41,213.33a7.89,7.89,0,0,1-2.71-1.25L51.35,193.26a8,8,0,0,1,9.3-13l25.11,17.94L126,208.24A8,8,0,0,1,131.82,217.94Z\"/>",
      "Coach": "<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H53.39a8,8,0,0,0,7.23-4.57,48,48,0,0,1,86.76,0,8,8,0,0,0,7.23,4.57H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM80,144a24,24,0,1,1,24,24A24,24,0,0,1,80,144Zm136,56H159.43a64.39,64.39,0,0,0-28.83-26.16,40,40,0,1,0-53.2,0A64.39,64.39,0,0,0,48.57,200H40V56H216ZM56,96V80a8,8,0,0,1,8-8H192a8,8,0,0,1,8,8v96a8,8,0,0,1-8,8H176a8,8,0,0,1,0-16h8V88H72v8a8,8,0,0,1-16,0Z\"/>",
      "Direct Mail": "<path d=\"M104,152a8,8,0,0,1-8,8H56a8,8,0,0,1,0-16H96A8,8,0,0,1,104,152Zm136-36v60a16,16,0,0,1-16,16H136v32a8,8,0,0,1-16,0V192H32a16,16,0,0,1-16-16V116A60.07,60.07,0,0,1,76,56h76V24a8,8,0,0,1,8-8h32a8,8,0,0,1,0,16H168V56h12A60.07,60.07,0,0,1,240,116ZM120,176V116a44,44,0,0,0-88,0v60Zm104-60a44.05,44.05,0,0,0-44-44H168v72a8,8,0,0,1-16,0V72H116.75A59.86,59.86,0,0,1,136,116v60h88Z\"/>",
      "Google LSA": "<path d=\"M224,128a96,96,0,1,1-21.95-61.09,8,8,0,1,1-12.33,10.18A80,80,0,1,0,207.6,136H128a8,8,0,0,1,0-16h88A8,8,0,0,1,224,128Z\"/>",
      "Attract": "<path d=\"M200,40H160a16,16,0,0,0-16,16v88a16,16,0,0,1-32,0V56A16,16,0,0,0,96,40H56A16,16,0,0,0,40,56v88a88,88,0,0,0,88,88h.67c48.15-.36,87.33-40.29,87.33-89V56A16,16,0,0,0,200,40Zm0,16V88H160V56ZM96,56V88H56V56Zm32.55,160A72,72,0,0,1,56,144V104H96v40a32,32,0,0,0,64,0V104h40v39C200,183,168,215.71,128.55,216Z\"/>"
      });
    }
    menu.innerHTML = items.map((t, i) => `<a href="${HREF[i]}" role="option" data-i="${i}" aria-selected="${i === (!PRODUCTS && HREF.indexOf(here) > 0 ? HREF.indexOf(here) : 0)}"${HREF[i] === here ? ' aria-current="page"' : ""}${i === 0 ? ' class="era-tag-hd"' : ""}><svg viewBox="0 0 256 256" aria-hidden="true" fill="currentColor">${ICON[t]}</svg><span>${t[0].toUpperCase() + t.slice(1).replace(/^hvac/, "HVAC")}</span></a>`).join("");
    let cur = 0, picked = false, closeT = 0;
    const set = (i, instant) => {
      cur = i; menu.querySelectorAll("[role=option]").forEach((b, k) => b.setAttribute("aria-selected", k === i));
      if (instant) { txt.textContent = items[i]; return; }
      txt.classList.add("out");
      setTimeout(() => { txt.textContent = items[i]; txt.classList.remove("out"); }, 250);
    };
    // phones: the menu is a full-width sheet from the bottom. .era-copy is transformed (which would pin a fixed menu inside it), so the
    // sheet moves to <body> while open, over its own dimmed backdrop; tapping the backdrop closes it
    const mq = matchMedia("(max-width: 760px)"), scrim = document.createElement("div");
    scrim.className = "era-tag-scrim"; scrim.hidden = true; document.body.appendChild(scrim); scrim.addEventListener("click", () => open(false));
    function open(o) { clearTimeout(closeT); tag.classList.toggle("open", o); btn.setAttribute("aria-expanded", o); menu.hidden = !o;
      const sheet = o && mq.matches; scrim.hidden = !sheet;
      if (sheet && menu.parentNode !== document.body) document.body.appendChild(menu);
      if (!sheet && menu.parentNode !== tag) tag.appendChild(menu); }
    // intro, part of the page-load sequence: (1) the word fades in and scrolls a short reel of trades on one eased curve (the
    // count-up ease), landing on "every trade"; the line sits centred on its own meanwhile; (2) the dot and Book a Demo
    // then fade in while the whole row glides over so the full content ends up centred.
    let stopIntro = null;
    const intro = () => {
      if (matchMedia("(prefers-reduced-motion: reduce), (max-width: 1180px)").matches) return; // (Dec 14) phones: no reel, the word is just there; (Dec 16) Esteban: tablets too, the reel is desktop only
      const side = tag.closest(".era-side"), p = tag.closest("p"), cta = side && side.querySelector(".era-cta");
      const landing = items[0], rows = PRODUCTS ? ["AI CSR", "Outbound", "Speed to Lead", "Coach", landing] : ["HVAC & Plumbing", "Electrical", "Roofing", "Garage Door", landing];
      const win = document.createElement("span"), reel = document.createElement("span");
      win.className = "era-reel-win"; reel.className = "era-reel";
      reel.innerHTML = rows.map(t => `<span>${t}</span>`).join("");
      win.appendChild(reel); txt.textContent = ""; txt.appendChild(win);  // swapped before the line is visible: no static flash
      win.style.opacity = 0;
      // dot + button wait; centre the text alone by shifting the row right by half of what's hidden
      let sx = 0;
      if (side && cta) {
        side.dataset.seq = "pre";
        const cs = getComputedStyle(side), dot = p.querySelector(".era-dot"), ps = getComputedStyle(dot || p, dot ? null : "::after"); // the dot is .era-dot now (was p::after)
        const oneRow = cta.offsetParent !== null && cta.getBoundingClientRect().top < p.getBoundingClientRect().bottom; // (Dec 14) phones hide the CTA: no shift
        if (oneRow) { sx = ((parseFloat(ps.width) || 0) + (parseFloat(ps.marginLeft) || 0) + (parseFloat(cs.columnGap) || 0) + cta.getBoundingClientRect().width) / 2; side.style.transform = `translateX(${sx}px)`; }
      }
      const reveal = () => {
        if (!side) return;
        side.style.transition = "transform 1.1s cubic-bezier(.16, 1, .3, 1)"; side.style.transform = "none";
        side.dataset.seq = "go"; setTimeout(() => { side.dataset.seq = "done"; side.style.transition = ""; side.style.transform = ""; }, 1300);
      };
      const DUR = 1900, START = 650, ease = x => 1 - Math.pow(1 - x, 4);
      let raf = 0, t0 = 0;
      const finish = (instant) => { cancelAnimationFrame(raf); stopIntro = null; txt.textContent = items[cur]; if (instant && side) { side.dataset.seq = "done"; side.style.transform = ""; side.style.transition = ""; } else reveal(); };
      stopIntro = finish;
      const run = now => {
        t0 = t0 || now;
        const x = Math.min(1, (now - t0) / DUR), rh = reel.firstChild.offsetHeight;
        win.style.opacity = Math.min(1, x / .3);
        reel.style.transform = `translate3d(0, ${-(rows.length - 1) * rh * ease(x)}px, 0)`;
        // (Dec 14) the window tracks the width of the word passing through it, so it lands exactly on "every trade" (no gap, no jump)
        // (Dec 16) Esteban: one width (the widest trade) while the names flip, then it eases to hug "every trade" on the last step
        const f = (rows.length - 1) * ease(x), k = Math.min(rows.length - 2, Math.floor(f)), ws = [...reel.children].map(e => e.scrollWidth);
        const wMax = Math.max(...ws.slice(0, -1)), last = rows.length - 2, u = k < last ? 0 : f - last, sm = u * u * (3 - 2 * u);
        win.style.width = (wMax + (ws[rows.length - 1] - wMax) * sm) + "px";
        if (x < 1) raf = requestAnimationFrame(run); else { cur = 0; setTimeout(() => finish(), 120); }
      };
      const go = () => { if (!stopIntro) return; win.style.height = reel.firstChild.offsetHeight + "px"; win.style.width = Math.max(...[...reel.children].slice(0, -1).map(e => e.scrollWidth)) + "px"; raf = requestAnimationFrame(run); };
      setTimeout(() => (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go), Math.max(0, START - performance.now()));
    };
    // hover opens with a mouse only: a tap would fire mouseenter (open) and then click (toggle shut)
    // (Dec 15) real mice only (tap-hover.js sends synthetic mouse pointerenter on taps), and phone widths open on click/tap only
    const PHONE_W = matchMedia("(max-width: 760px)");
    tag.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && e.isTrusted && !PHONE_W.matches) open(true); });
    tag.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && e.isTrusted && !PHONE_W.matches) closeT = setTimeout(() => open(false), 160); });

    btn.addEventListener("click", () => open(menu.hidden));
    tag.addEventListener("focusout", e => { if (!tag.contains(e.relatedTarget) && !menu.contains(e.relatedTarget)) open(false); });
    menu.addEventListener("focusout", e => { if (!tag.contains(e.relatedTarget) && !menu.contains(e.relatedTarget)) open(false); });
    menu.addEventListener("keydown", e => { if (e.key === "Escape") { open(false); btn.focus(); } });
    tag.addEventListener("keydown", e => { if (e.key === "Escape") { open(false); btn.focus(); } });
    // picking a trade follows its link to that industry page (the word updates first, for the moment before the page changes)
    menu.addEventListener("click", e => { const b = e.target.closest("[role=option]"); if (!b) return; picked = true; if (stopIntro) stopIntro(true); set(+b.dataset.i, true); });
    intro();
  })();
})();
