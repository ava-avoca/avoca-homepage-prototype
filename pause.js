/* Pause the page while the nav menu is open: hero timeline, CSS/WAAPI animations (except the nav's own),
 * videos and the feature animation iframes. Everything resumes exactly where it stopped. */
(() => {
  const nav = document.querySelector(".nav");
  if (!nav) return;
  let paused = false, held = { anims: [], videos: [] };
  const isNav = (a) => { const t = a.effect && a.effect.target; return t && t.closest && t.closest(".nav, .nav-scrim, .banner"); };
  function set(on) {
    if (on === paused) return;
    paused = on;
    dispatchEvent(new CustomEvent("avoca:pause", { detail: on }));
    if (window.avocaOrbit) (on ? avocaOrbit.pause() : avocaOrbit.resume());
    document.querySelectorAll("iframe.ft-anim").forEach((f) => f.contentWindow && f.contentWindow.postMessage({ avocaPause: on }, "*"));
    if (on) {
      held.anims = document.getAnimations().filter((a) => a.playState === "running" && !isNav(a));
      held.anims.forEach((a) => a.pause());
      held.videos = [...document.querySelectorAll("video")].filter((v) => !v.paused);
      held.videos.forEach((v) => v.pause());
    } else {
      held.anims.forEach((a) => { try { a.play(); } catch (e) {} });
      held.videos.forEach((v) => v.play().catch(() => {}));
      held = { anims: [], videos: [] };
    }
  }
  new MutationObserver(() => set(nav.classList.contains("open"))).observe(nav, { attributes: true, attributeFilter: ["class"] });
})();
