/* Lottie icons: the animated state of an icon (Lordicon "system" pack). Styling lives with the icon component in buttons.css (.lt-ico).
 *   <svg data-lt="play" …>                    -> swapped for assets/lottie/play.json
 *   <svg data-lt="arrow-right" data-lt-flip>  -> mirrored (a left arrow)
 *   <svg data-lt="arrow-right" data-lt-rot="-45"> -> rotated (an up-right arrow)
 * The Lottie keeps the svg's classes (e.g. .btn-ico) and its rendered box, so it lays out exactly like the static icon it replaces;
 * the static svg stays until the Lottie is ready (and if it can't load). Hover / focus on the parent link or button plays to the
 * halfway frame and holds there (the hover state); leaving snaps straight back to rest (frame 0).
 * Content rendered later calls window.LtIcons.mount(el). Needs lottie-web (lottie_light) on the page.
 * (Dec 13) Multi-state Lordicon files (all states in one JSON, split by markers) also work:
 *   data-lt-hover="hover-slide"        which state hover plays (default: the file's default state). morph-* states play to their
 *                                      midpoint and hold; hover-* / in-* states play once through.
 *   data-lt-toggle="morph-direction"   plays to the state's midpoint while the control is on, back to rest when it's off.
 *   data-lt-watch="aria-expanded"      what "on" means: an attribute on the host ("true" or present), "open" (the enclosing
 *                                      <details>), "class:is-open", or "data-state=playing"; a leading "!" inverts ("!hidden"). Default aria-expanded. data-lt-scope picks the element to watch.
 *                                      morph-* and hover-rotation hold their midpoint while on (+ → ×); in-* / hover-pinch toggles
 *                                      (e.g. in-reveal on a tab) replay the whole state each time it turns on.
 *   data-lt-click="morph-check"        plays to the midpoint on click, holds 1.4s, then goes back (copy / download done). */
(() => {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cache = {};
  const load = (name) => (cache[name] ??= fetch(`/assets/lottie/${name}.json`).then((r) => { if (!r.ok) throw r.status; return r.json(); }));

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
      // states: marker name → [first, last] frame ("default:hover-pinch", "morph-select:0.5" → "hover-pinch", "morph-select")
      const seg = {}; (data.markers || []).forEach((k) => { const n = String(k.cm), f = [k.tm, k.tm + k.dr]; seg[n.replace(/^default:/, "").replace(/:[\d.]+$/, "")] = f; if (/^default:/.test(n)) seg.default = f; });
      const last = Math.max(0, Math.round(anim.totalFrames) - 1);
      const hoverName = svg.dataset.ltHover || (data.markers || []).map((k) => String(k.cm)).find((n) => /^default:/.test(n))?.replace(/^default:/, "").replace(/:[\d.]+$/, "") || "";
      const H = seg[svg.dataset.ltHover] || seg.default || [0, last];
      const holdMid = /^morph/.test(hoverName) || !(data.markers || []).length;
      const tgName = svg.dataset.ltToggle, T = tgName && seg[tgName];
      const replay = T && !/^morph-|^hover-rotat/.test(tgName); // morph-* / hover-rotation hold their midpoint while on; in-* / hover-pinch replay
      const rest = T ? (replay ? T[1] : T[0]) : H[0];
      const mid = (f) => Math.round((f[0] + f[1]) / 2);
      anim.addEventListener("DOMLoaded", () => { anim.goToAndStop(rest, true); svg.replaceWith(box); if (T) sync(true); });
      const host = svg.closest("a, button, label, summary, [data-lt-host]"); // data-lt-host: a non-link parent that should play it on hover; label: a form field (plays on focus)
      const still = svg.closest("[data-lt-still]"); // e.g. the compare rows on phones: arrows stay put
      // toggles: follow the control's open / pressed / playing state
      let on = null;
      const W = svg.dataset.ltWatch || "aria-expanded";
      const watchEl = T ? ((svg.dataset.ltScope && svg.closest(svg.dataset.ltScope)) || (W === "open" ? svg.closest("details") : host) || svg.parentElement) : null; // found while the svg is still in the page
      function sync(first) {
        const neg = W.startsWith("!"), w = neg ? W.slice(1) : W, el = watchEl;
        if (!el) return;
        let now = w.startsWith("class:") ? el.classList.contains(w.slice(6)) : w === "open" ? el.hasAttribute("open")
          : w.includes("=") ? el.getAttribute(w.split("=")[0]) === w.split("=")[1] : (el.getAttribute(w) === "true" || el.getAttribute(w) === "");
        if (neg) now = !now; // "!hidden": on once the element is shown
        if (now === on) return; on = now;
        if (replay) { if (now && !first && !RM) anim.playSegments([T[0], T[1]], true); else anim.goToAndStop(T[1], true); return; }
        if (first || RM) { anim.goToAndStop(now ? mid(T) : T[0], true); return; }
        anim.playSegments(now ? [T[0], mid(T)] : [mid(T), T[0]], true);
      }
      if (T) {
        if (watchEl) new MutationObserver(() => sync(false)).observe(watchEl, { attributes: true, attributeFilter: W.replace(/^!/, "").startsWith("class:") ? ["class"] : [W.replace(/^!/, "").split("=")[0]] });
        if (!svg.dataset.ltHover) return; // a toggle icon only moves with its state, unless it also asks for a hover
      }
      const C = svg.dataset.ltClick && seg[svg.dataset.ltClick];
      if (C && host && !RM) { let busy = 0; host.addEventListener("click", () => { clearTimeout(busy); anim.playSegments([C[0], mid(C)], true); busy = setTimeout(() => anim.playSegments([mid(C), C[0]], true), 1400); }); }
      if (!host || RM || (still && matchMedia(still.dataset.ltStill).matches)) return;
      const MID = holdMid ? mid(H) : H[1];
      let over = false, t = 0;
      // arrows inside a growing box (button BLOCK square, nav spotlight square) wait until the box is nearly open; data-lt-delay overrides (ms)
      const delay = svg.dataset.ltDelay != null ? +svg.dataset.ltDelay : (svg.closest(".btn-blk, .np-sq, .ch-card2-go") ? 240 : 0);
      const busyT = () => T && on; // a toggled icon that's "on" keeps its state
      const enter = () => { if (host.disabled || over || busyT()) return; over = true; clearTimeout(t); t = setTimeout(() => { if (over) anim.playSegments([H[0], MID], true); }, delay); };
      // morph hovers snap back to rest on leave; hover-* / in-* states finish on their own
      const leave = () => { if (!over) return; over = false; clearTimeout(t); if (busyT()) return; if (holdMid) { anim.stop(); anim.goToAndStop(T ? T[0] : H[0], true); } };
      if (host.tagName === "LABEL") { // fields: focus plays the whole hover state once (no hover); leaving the field resets it
        let f = false;
        host.addEventListener("focusin", () => { if (f) return; f = true; anim.playSegments([H[0], H[1]], true); });
        host.addEventListener("focusout", (e) => { if (host.contains(e.relatedTarget)) return; f = false; anim.stop(); anim.goToAndStop(H[0], true); });
        return; }
      host.addEventListener("pointerenter", enter); host.addEventListener("pointerleave", leave);
      host.addEventListener("focus", enter); host.addEventListener("blur", leave);
    }).catch(() => { delete svg.dataset.ltDone; });
  }
  const mount = (root = document) => root.querySelectorAll("svg[data-lt]").forEach(swap);
  window.LtIcons = { mount };
  mount();
})();
