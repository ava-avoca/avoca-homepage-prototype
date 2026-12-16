/* Industry-Specific Use Cases: accordion of Ava's demos (Call, Speed to Lead, Outbound, Coach AI).
 * Content comes from Sanity (industryDemo documents, fetched into the page by build-pages.py as .iuc-data JSON);
 * the players (iuc/dist/players.js, built by iuc-src from Ava's components) load when the section nears the viewport.
 * Only the open panel has a live demo; opening another unmounts it (so its audio stops). */
(() => {
  const sec = document.querySelector(".iuc");
  if (!sec) return;
  const ver = sec.dataset.v || "1", demos = JSON.parse(sec.querySelector(".iuc-data").textContent);
  const panels = [...sec.querySelectorAll(".iuc-p")];
  let mod = null, unmount = null, loading = null;

  const load = () => loading || (loading = import(`./iuc/dist/players.js?v=${ver}`).then((m) => (mod = m)));

  // (Dec 14) Esteban: the call autoplays, so its audio starts muted and a sound button next to pause offers "unmute".
  // Muted media may autoplay without a click; the players make their own new Audio(), so wrap it to reach that element.
  let muted = true, audio = null;
  const A = window.Audio;
  // a muted <video> may autoplay before any click (a muted Audio() may not), so the call's audio plays through one; Unmute then
  // just unmutes it in place, mid-call (the click is the gesture the browser needs)
  window.Audio = function (src) {
    const a = document.createElement("video");
    a.muted = muted; a.playsInline = true; a.preload = "auto"; if (src) a.src = src;
    audio = a; return a;
  };
  window.Audio.prototype = A.prototype;
  const SPK = {
    off: '<svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M56.88,31.93A12,12,0,1,0,39.12,48.07L64.51,76H32A20,20,0,0,0,12,96v64a20,20,0,0,0,20,20H75.88l68.75,53.47A12,12,0,0,0,164,224V185.44l35.12,38.63a12,12,0,0,0,17.76-16.14ZM36,100H68v56H36Zm104,99.46L92,162.13V106.24L140,159Zm-31-134a12,12,0,0,1,2.11-16.84l33.51-26.07A12,12,0,0,1,164,32V94.94a12,12,0,0,1-24,0V56.54l-14.15,11A12,12,0,0,1,109,65.44Zm74,49.35a12,12,0,0,1,18-15.85,44,44,0,0,1,5.55,50.21,12,12,0,0,1-21-11.55A19.67,19.67,0,0,0,188,128,20,20,0,0,0,183,114.79ZM252,128a84.18,84.18,0,0,1-19.11,53.35,12,12,0,1,1-18.53-15.25A60,60,0,0,0,212.73,88a12,12,0,1,1,17.88-16A83.87,83.87,0,0,1,252,128Z"/></svg>',
    on: '<svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M157.27,21.22a12,12,0,0,0-12.64,1.31L75.88,76H32A20,20,0,0,0,12,96v64a20,20,0,0,0,20,20H75.88l68.75,53.47A12,12,0,0,0,164,224V32A12,12,0,0,0,157.27,21.22ZM36,100H68v56H36Zm104,99.46L92,162.13V93.87l48-37.33ZM212,128a44,44,0,0,1-11,29.11,12,12,0,1,1-18-15.88,20,20,0,0,0,0-26.43,12,12,0,0,1,18-15.86A43.94,43.94,0,0,1,212,128Zm40,0a83.87,83.87,0,0,1-21.39,56,12,12,0,0,1-17.89-16,60,60,0,0,0,0-80,12,12,0,1,1,17.88-16A83.87,83.87,0,0,1,252,128Z"/></svg>',
  };
  function soundBtn(stage) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "iuc-sound";
    const paint = () => { b.innerHTML = muted ? SPK.off : SPK.on; b.setAttribute("aria-label", muted ? "Unmute" : "Mute"); };
    b.addEventListener("click", () => {
      muted = !muted; paint();
      if (audio) audio.muted = muted;
    });
    paint();
    const place = () => {  // just right of the player's play/pause slab, same size
      const k = stage.querySelector('button[aria-label="Pause"], button[aria-label="Play"]');
      if (!k) return requestAnimationFrame(place);
      const s = stage.getBoundingClientRect();
      // (Dec 16) Esteban: phones: only pause + sound, pushed to either side of the card (the player's side margin is 52 of its 1080 canvas)
      if (matchMedia("(max-width: 760px)").matches && k.closest("div") !== stage) {
        const row = k.parentElement; // inside the player's 1080px canvas (scaled), so the margin is in canvas px
        Object.assign(row.style, { justifyContent: "space-between", padding: "0 52px", boxSizing: "border-box" });
        [...row.children].forEach((c) => { if (c !== k) c.style.display = "none"; });
        const r = k.getBoundingClientRect(), inset = r.left - s.left; // the sound button mirrors pause on the right
        Object.assign(b.style, { left: s.width - inset - r.width + "px", top: r.top - s.top + "px", width: r.width + "px", height: r.height + "px" });
        return;
      }
      const r = k.getBoundingClientRect();
      Object.assign(b.style, { left: r.right - s.left + r.width * .3 + "px", top: r.top - s.top + "px", width: r.width + "px", height: r.height + "px" });
    };
    stage.parentElement.appendChild(b);  // beside the stage (React owns the stage's children)
    // the player scales its 1920px canvas after mount and the panel is still expanding: re-place until it settles
    [0, 300, 700, 1200, 1800].forEach((t) => setTimeout(place, t));
    new ResizeObserver(place).observe(stage);
  }
  // (Dec 14) Esteban: opening a panel, the demo starts once the tile is ~75% open (the .55s ease-in-out expand reaches 75% at ~340ms),
  // not while it's still narrow and resizing
  const OPEN_AT = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 340;
  let pend = 0;
  function show(p, autoPlay, wait = 0) {
    clearTimeout(pend);
    if (unmount) { unmount(); unmount = null; }
    sec.querySelectorAll(".iuc-sound").forEach((x) => x.remove());
    panels.forEach((q) => {
      const on = q === p;
      q.classList.toggle("is-open", on);
      q.querySelector(".iuc-cover").setAttribute("aria-expanded", on);
    });
    const stage = p.querySelector(".iuc-stage");
    if (!mod) stage.classList.add("is-loading");  // skeleton only while the players are still downloading
    const ready = Promise.all([load(), new Promise((r) => { pend = setTimeout(r, wait); })]);
    ready.then(() => {
      if (!p.classList.contains("is-open")) return;
      stage.classList.remove("is-loading");
      const d = demos[+p.dataset.i];
      const props = { data: d.data, layout: "auto", autoPlay, endCard: true };
      if (d.audio) props.audio = d.audio;
      if (d.label) props[d.kind === "call" ? "voiceLabel" : "agentLabel"] = d.label;
      stage.classList.remove("is-enter"); void stage.offsetWidth; stage.classList.add("is-enter");  // restart the blur-in
      unmount = mod.mount(stage, p.dataset.kind, props);
      sec.querySelectorAll(".iuc-sound").forEach((x) => x.remove());
      if (d.audio) soundBtn(stage);
      clearTimeout(stage._t); stage._t = setTimeout(() => stage.classList.remove("is-enter"), 1400);
    });
  }

  panels.forEach((p) => p.querySelector(".iuc-cover").addEventListener("click", () => { if (!p.classList.contains("is-open")) show(p, true, OPEN_AT); }));

  // (Dec 14) Esteban: play on scroll in. Players load when the section comes near; the open panel starts playing once
  // the section is in view (muted; the sound button unmutes).
  const near = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { near.disconnect(); load(); } }, { rootMargin: "600px 0px" });
  near.observe(sec);
  const seen = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    seen.disconnect();
    show(sec.querySelector(".iuc-p.is-open") || panels[0], true);
  }, { threshold: 0.35 });
  seen.observe(sec.querySelector(".iuc-row") || sec);
})();
