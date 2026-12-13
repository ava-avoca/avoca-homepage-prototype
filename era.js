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
  v.src = v.dataset.src || "assets/home-hero.mp4?v=4"; // industry pages can carry their own footage (data-src) v.play().catch(() => {}); // "opening video.mp4", 1080p H.264 (was Mux HLS: startMux() below, unused)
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
  // hero industry tag: cycles trades until the visitor picks one; hover/focus opens the menu
  (() => {
    const tag = document.getElementById("eraTag"); if (!tag) return;
    const btn = tag.querySelector(".era-tag-btn"), txt = tag.querySelector(".era-tag-txt"), menu = tag.querySelector(".era-tag-menu");
    const items = ["service businesses", "HVAC pros", "junk haulers", "plumbers", "movers", "home pros", "garage door pros", "electricians", "auto shops", "restorers", "fuel dealers", "pest pros", "roofers"];
    const ICON = { // Phosphor (same set as the industries ticker), 256 viewBox
      "service businesses": "<path d=\"M104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48Z\"/>",
      "HVAC pros": "<path d=\"M233,135a60,60,0,0,0-89.62-35.45l16.39-65.44a8,8,0,0,0-3.45-8.68A60,60,0,1,0,95.69,128.91L30.82,147.44a8,8,0,0,0-5.8,7.32,60,60,0,0,0,44.42,60.66,60.52,60.52,0,0,0,15.62,2.07,60.07,60.07,0,0,0,59.88-62l48.48,46.92a8,8,0,0,0,9.25,1.35A60,60,0,0,0,233,135Zm-121-7a16,16,0,1,1,16,16A16,16,0,0,1,112,128ZM80,76a44,44,0,0,1,62.75-39.82L127.77,96A32,32,0,0,0,99.85,112.8,43.85,43.85,0,0,1,80,76Zm27,119.57a44,44,0,0,1-65.86-34.43l59.31-16.94A32,32,0,0,0,128,160l.91,0A43.82,43.82,0,0,1,107,195.57Zm106.17-23a43.92,43.92,0,0,1-13,14.14l-44.32-42.89a31.91,31.91,0,0,0-.59-32.57,44,44,0,0,1,57.91,61.32Z\"/>",
      "junk haulers": "<path d=\"M255.42,117l-14-35A15.93,15.93,0,0,0,226.58,72H192V64a8,8,0,0,0-8-8H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H49a32,32,0,0,0,62,0h50a32,32,0,0,0,62,0h17a16,16,0,0,0,16-16V120A7.94,7.94,0,0,0,255.42,117ZM192,88h34.58l9.6,24H192ZM32,72H176v64H32ZM80,208a16,16,0,1,1,16-16A16,16,0,0,1,80,208Zm81-24H111a32,32,0,0,0-62,0H32V152H176v12.31A32.11,32.11,0,0,0,161,184Zm31,24a16,16,0,1,1,16-16A16,16,0,0,1,192,208Zm48-24H223a32.06,32.06,0,0,0-31-24V128h48Z\"/>",
      "plumbers": "<path d=\"M226.76,69a8,8,0,0,0-12.84-2.88l-40.3,37.19-17.23-3.7-3.7-17.23,37.19-40.3A8,8,0,0,0,187,29.24,72,72,0,0,0,88,96,72.34,72.34,0,0,0,94,124.94L33.79,177c-.15.12-.29.26-.43.39a32,32,0,0,0,45.26,45.26c.13-.13.27-.28.39-.42L131.06,162A72,72,0,0,0,232,96,71.56,71.56,0,0,0,226.76,69ZM160,152a56.14,56.14,0,0,1-27.07-7,8,8,0,0,0-9.92,1.77L67.11,211.51a16,16,0,0,1-22.62-22.62L109.18,133a8,8,0,0,0,1.77-9.93,56,56,0,0,1,58.36-82.31l-31.2,33.81a8,8,0,0,0-1.94,7.1L141.83,108a8,8,0,0,0,6.14,6.14l26.35,5.66a8,8,0,0,0,7.1-1.94l33.81-31.2A56.06,56.06,0,0,1,160,152Z\"/>",
      "movers": "<path d=\"M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32l80.34,44-29.77,16.3-80.35-44ZM128,120,47.66,76l33.9-18.56,80.34,44ZM40,90l80,43.78v85.79L40,175.82Zm176,85.78h0l-80,43.79V133.82l32-17.51V152a8,8,0,0,0,16,0V107.55L216,90v85.77Z\"/>",
      "home pros": "<path d=\"M251.34,112,183.88,44.08a96.1,96.1,0,0,0-135.77,0l-.09.09L34.25,58.4A8,8,0,0,0,45.74,69.53L59.47,55.35a79.92,79.92,0,0,1,18.71-13.9L124.68,88l-96,96a16,16,0,0,0,0,22.63l20.69,20.69a16,16,0,0,0,22.63,0l96-96,14.34,14.34h0L200,163.3a16,16,0,0,0,22.63,0l28.69-28.69A16,16,0,0,0,251.34,112ZM60.68,216,40,195.31l68-68L128.68,148ZM162.34,114.32,140,136.67,119.31,116l22.35-22.35a8,8,0,0,0,0-11.32L94.32,35a80,80,0,0,1,78.23,20.41l44.22,44.51L188,128.66l-14.34-14.34A8,8,0,0,0,162.34,114.32Zm49,37.66-12-12L228,111.25l12,12Z\"/>",
      "garage door pros": "<path d=\"M240,192h-8V98.67a16,16,0,0,0-7.12-13.31l-88-58.67a16,16,0,0,0-17.75,0l-88,58.67A16,16,0,0,0,24,98.67V192H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM40,98.67,128,40l88,58.66V192H192V136a8,8,0,0,0-8-8H72a8,8,0,0,0-8,8v56H40ZM176,144v16H136V144Zm-56,16H80V144h40ZM80,176h40v16H80Zm56,0h40v16H136Z\"/>",
      "electricians": "<path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/>",
      "auto shops": "<path d=\"M240,104H229.2L201.42,41.5A16,16,0,0,0,186.8,32H69.2a16,16,0,0,0-14.62,9.5L26.8,104H16a8,8,0,0,0,0,16h8v80a16,16,0,0,0,16,16H64a16,16,0,0,0,16-16V184h96v16a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V120h8a8,8,0,0,0,0-16ZM69.2,48H186.8l24.89,56H44.31ZM64,200H40V184H64Zm128,0V184h24v16Zm24-32H40V120H216ZM56,144a8,8,0,0,1,8-8H80a8,8,0,0,1,0,16H64A8,8,0,0,1,56,144Zm112,0a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H176A8,8,0,0,1,168,144Z\"/>",
      "restorers": "<path d=\"M224,152V136a96.37,96.37,0,0,0-64-90.51V40a16,16,0,0,0-16-16H112A16,16,0,0,0,96,40v5.49A96.37,96.37,0,0,0,32,136v16a16,16,0,0,0-16,16v24a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V168A16,16,0,0,0,224,152Zm-16-16v16H160V62.67A80.36,80.36,0,0,1,208,136ZM144,40V152H112V40ZM48,136A80.36,80.36,0,0,1,96,62.67V152H48Zm176,56H32V168H224v24Z\"/>",
      "fuel dealers": "<path d=\"M183.89,153.34a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68ZM216,144a88,88,0,0,1-176,0c0-27.92,11-56.47,32.66-84.85a8,8,0,0,1,11.93-.89l24.12,23.41,22-60.41a8,8,0,0,1,12.63-3.41C165.21,36,216,84.55,216,144Zm-16,0c0-46.09-35.79-85.92-58.21-106.33L119.52,98.74a8,8,0,0,1-13.09,3L80.06,76.16C64.09,99.21,56,122,56,144a72,72,0,0,0,144,0Z\"/>",
      "pest pros": "<path d=\"M144,92a12,12,0,1,1,12,12A12,12,0,0,1,144,92ZM100,80a12,12,0,1,0,12,12A12,12,0,0,0,100,80Zm116,64A87.76,87.76,0,0,1,213,167l22.24,9.72A8,8,0,0,1,232,192a7.89,7.89,0,0,1-3.2-.67L207.38,182a88,88,0,0,1-158.76,0L27.2,191.33A7.89,7.89,0,0,1,24,192a8,8,0,0,1-3.2-15.33L43,167A87.76,87.76,0,0,1,40,144v-8H16a8,8,0,0,1,0-16H40v-8a87.76,87.76,0,0,1,3-23L20.8,79.33a8,8,0,1,1,6.4-14.66L48.62,74a88,88,0,0,1,158.76,0l21.42-9.36a8,8,0,0,1,6.4,14.66L213,89.05a87.76,87.76,0,0,1,3,23v8h24a8,8,0,0,1,0,16H216ZM56,120H200v-8a72,72,0,0,0-144,0Zm64,95.54V136H56v8A72.08,72.08,0,0,0,120,215.54ZM200,144v-8H136v79.54A72.08,72.08,0,0,0,200,144Z\"/>",
      "roofers": "<path d=\"M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z\"/>",
    };
    // each trade links to its industry page; "service businesses" (the header row) goes home
    const HREF = ["index.html", "industry-hvac.html", "industry-junk-removal.html", "industry-plumbing.html", "industry-movers.html", "industry-home-services.html", "industry-garage-door.html", "industry-electrical.html", "industry-auto.html", "industry-restoration.html", "industry-energy.html", "industry-pest-control.html", "industry-roofing.html"];
    const here = location.pathname.split("/").pop() || "index.html";
    menu.innerHTML = items.map((t, i) => `<a href="${HREF[i]}" role="option" data-i="${i}" aria-selected="${i === (HREF.indexOf(here) > 0 ? HREF.indexOf(here) : 0)}"${HREF[i] === here ? ' aria-current="page"' : ""}${i === 0 ? ' class="era-tag-hd"' : ""}><svg viewBox="0 0 256 256" aria-hidden="true" fill="currentColor">${ICON[t]}</svg><span>${t[0].toUpperCase() + t.slice(1).replace(/^hvac/, "HVAC")}</span></a>`).join("");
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
    // count-up ease), landing on "service businesses"; the line sits centred on its own meanwhile; (2) the dot and Book a Demo
    // then fade in while the whole row glides over so the full content ends up centred.
    let stopIntro = null;
    const intro = () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const side = tag.closest(".era-side"), p = tag.closest("p"), cta = side && side.querySelector(".era-cta");
      const landing = items[0], rows = ["HVAC pros", "plumbers", "electricians", "roofers", landing];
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
        const oneRow = cta.getBoundingClientRect().top < p.getBoundingClientRect().bottom;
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
        if (x < 1) raf = requestAnimationFrame(run); else { cur = 0; setTimeout(() => finish(), 120); }
      };
      const go = () => { if (!stopIntro) return; win.style.height = reel.firstChild.offsetHeight + "px"; raf = requestAnimationFrame(run); };
      setTimeout(() => (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go), Math.max(0, START - performance.now()));
    };
    // hover opens with a mouse only: a tap would fire mouseenter (open) and then click (toggle shut)
    tag.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") open(true); });
    tag.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") closeT = setTimeout(() => open(false), 160); });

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
