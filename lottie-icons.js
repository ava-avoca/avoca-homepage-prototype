/* Lottie icons: the animated state of an icon (Lordicon "system" pack). Styling lives with the icon component in buttons.css (.lt-ico).
 *   <svg data-lt="play" …>                    -> swapped for assets/lottie/play.json
 *   <svg data-lt="arrow-right" data-lt-flip>  -> mirrored (a left arrow)
 *   <svg data-lt="arrow-right" data-lt-rot="-45"> -> rotated (an up-right arrow)
 * The Lottie keeps the svg's classes (e.g. .btn-ico) and its rendered box, so it lays out exactly like the static icon it replaces;
 * the static svg stays until the Lottie is ready (and if it can't load). Hover / focus on the parent link or button plays to the
 * halfway frame and holds there (the hover state); leaving snaps straight back to rest (frame 0).
 * Content rendered later calls window.LtIcons.mount(el). Needs lottie-web (lottie_light) on the page. */
(() => {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cache = {};
  const load = (name) => (cache[name] ??= fetch(`assets/lottie/${name}.json`).then((r) => { if (!r.ok) throw r.status; return r.json(); }));

  function swap(svg) {
    if (!window.lottie || svg.dataset.ltDone) return;
    svg.dataset.ltDone = "1";
    const name = svg.dataset.lt;
    load(name).then((data) => {
      const box = document.createElement("span");
      box.className = `${svg.getAttribute("class") || ""} lt-ico`.trim();
      box.dataset.lt = name;
      if ("ltFlip" in svg.dataset) box.dataset.ltFlip = "";
      if (svg.dataset.ltRot) box.style.rotate = `${svg.dataset.ltRot}deg`;
      if (!svg.classList.contains("btn-ico")) { // outside a button, take the static icon's rendered size
        const r = svg.getBoundingClientRect();
        if (r.width) { box.style.width = `${r.width}px`; box.style.height = `${r.height}px`; }
      }
      box.setAttribute("aria-hidden", "true");
      const anim = lottie.loadAnimation({ container: box, renderer: "svg", loop: false, autoplay: false, animationData: JSON.parse(JSON.stringify(data)) });
      anim.addEventListener("DOMLoaded", () => { anim.goToAndStop(0, true); svg.replaceWith(box); });
      const host = svg.closest("a, button, label, [data-lt-host]"); // data-lt-host: a non-link parent that should play it on hover; label: a form field (plays on focus)
      const still = svg.closest("[data-lt-still]"); // e.g. the compare rows on phones: arrows stay put
      if (!host || RM || (still && matchMedia(still.dataset.ltStill).matches)) return;
      const MID = Math.round((anim.totalFrames - 1) / 2);
      let over = false, t = 0;
      // arrows inside a growing box (button BLOCK square, nav spotlight square) wait until the box is nearly open; data-lt-delay overrides (ms)
      const delay = svg.dataset.ltDelay != null ? +svg.dataset.ltDelay : (svg.closest(".btn-blk, .np-sq, .ch-card2-go") ? 240 : 0);
      const enter = () => { if (host.disabled || over) return; over = true; clearTimeout(t); t = setTimeout(() => { if (over) anim.playSegments([0, MID], true); }, delay); };
      // leaving snaps back to rest, no return animation
      const leave = () => { if (!over) return; over = false; clearTimeout(t); anim.stop(); anim.goToAndStop(0, true); };
      if (host.tagName === "LABEL") { // fields: focus plays the whole pinch once (no hover); leaving the field resets it
        let on = false;
        host.addEventListener("focusin", () => { if (on) return; on = true; anim.playSegments([0, anim.totalFrames - 1], true); });
        host.addEventListener("focusout", (e) => { if (host.contains(e.relatedTarget)) return; on = false; anim.stop(); anim.goToAndStop(0, true); });
        return; }
      host.addEventListener("pointerenter", enter); host.addEventListener("pointerleave", leave);
      host.addEventListener("focus", enter); host.addEventListener("blur", leave);
    }).catch(() => { delete svg.dataset.ltDone; });
  }
  const mount = (root = document) => root.querySelectorAll("svg[data-lt]").forEach(swap);
  window.LtIcons = { mount };
  mount();
})();
