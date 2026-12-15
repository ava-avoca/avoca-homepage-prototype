/* (Dec 15) Esteban: on touch screens, hover animations run on tap.
 * 1. CSS: every :hover rule in the site's own stylesheets is copied with :hover swapped for .tap-on (rules inside
 *    @media (hover: hover) / (pointer: fine) are unwrapped so they apply on touch too).
 * 2. A tap puts .tap-on on the tapped element and its ancestors, and sends them a mouse-type pointerenter so the
 *    JS-driven hovers (Lottie icons, list previews, ring highlights) play too. Tapping somewhere else ends it
 *    (pointerleave + class removed). Desktop (a real hover) is untouched. */
(() => {
  if (!matchMedia("(hover: none)").matches) return;
  const TAP = "tap-on";
  const swap = (sel) => sel.replace(/:hover/g, "." + TAP);
  const hoverOnly = (m) => /\(\s*hover\s*:\s*hover\s*\)|\(\s*pointer\s*:\s*fine\s*\)|\(\s*any-hover\s*:\s*hover\s*\)/.test(m);
  function collect(rules, out) {
    for (const r of rules) {
      if (r.type === 1) { // style rule
        // (Dec 15) Esteban: no button hover states on touch: .btn rules are never copied (also kills :focus-visible
        // showing the BLOCK arrow when focus returns to the button after the demo modal closes)
        if (r.selectorText && r.selectorText.includes(":hover") && !/\.btn\b|\.btn-/.test(r.selectorText)) out.push(`${swap(r.selectorText)} { ${r.style.cssText} }`);
      } else if (r.type === 4) { // @media
        const inner = []; collect(r.cssRules, inner);
        if (!inner.length) continue;
        const m = r.conditionText || r.media.mediaText;
        if (hoverOnly(m)) {
          const rest = m.split(/\band\b/).map((s) => s.trim()).filter((s) => s && !hoverOnly(s)).join(" and ");
          out.push(rest ? `@media ${rest} { ${inner.join("\n")} }` : inner.join("\n"));
        } else out.push(`@media ${m} { ${inner.join("\n")} }`);
      } else if (r.cssRules) collect(r.cssRules, out); // @supports, @layer
    }
  }
  function build() {
    const out = [];
    for (const s of document.styleSheets) {
      if (s.ownerNode && s.ownerNode.id === "tapHoverCss") continue;
      try { collect(s.cssRules, out); } catch (e) { /* cross-origin sheet (fonts): skip */ }
    }
    let st = document.getElementById("tapHoverCss");
    if (!st) { st = document.createElement("style"); st.id = "tapHoverCss"; document.head.appendChild(st); }
    st.textContent = out.join("\n");
  }
  if (document.readyState === "complete") build(); else addEventListener("load", build);

  let chain = [];
  const send = (el, type) => { try { el.dispatchEvent(new PointerEvent(type, { pointerType: "mouse", bubbles: false })); } catch (e) {} };
  function setChain(next) {
    chain.filter((el) => !next.includes(el)).forEach((el) => { el.classList.remove(TAP); send(el, "pointerleave"); });
    next.filter((el) => !chain.includes(el)).forEach((el) => { el.classList.add(TAP); send(el, "pointerenter"); });
    chain = next;
  }
  // click fires after the touch's own pointerup/pointerleave, so the tap state is set last and sticks
  document.addEventListener("click", (e) => {
    // (Dec 15) Esteban: CTA buttons keep their flat rest state on touch: no BLOCK square / arrow sliding out on tap
    const next = [];
    const btn = e.target.closest && e.target.closest(".btn");
    for (let el = btn ? btn.parentElement : e.target; el && el !== document.body && el.nodeType === 1; el = el.parentElement) next.push(el);
    setChain(next);
  }, true);
})();
