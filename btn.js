// Buttons: lets authors write <a class="btn" data-variant="stripes">Label</a>; wraps bare text in .btn-label so the label can move on hover.
// The main CTA (data-variant="shift") gets the BLOCK hover (Esteban, Dec 10): a square in the button's second colour grows out of
// its right edge holding the Lottie arrow (buttons.css). Where there's no room on the right (viewport edge, a clipping card, a
// full-width button) the square grows inside the button instead: data-blk="in" (label steps left) or "full" (label stays).
// Nav bar buttons are left alone. Next to another button, the square joins flush with a hairline divider and the neighbour slides over.
(() => {
  const ARROW = '<svg class="btn-blk-ar" data-lt="arrow-right" viewBox="0 0 17 17"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  const fresh = [];
  const wrap = (root) => {
    root.querySelectorAll(".btn:not(:has(> .btn-label))").forEach((b) => {
      const s = document.createElement("span");
      s.className = "btn-label";
      while (b.firstChild) s.appendChild(b.firstChild);
      b.appendChild(s);
    });
    root.querySelectorAll('.btn[data-variant="shift"], .btn[data-variant="block"]:not(:has(> .btn-blk))').forEach((b) => {
      if (b.closest("nav, header, .nav, .m-menu") || b.classList.contains("nav-demo")) return; // nav bar buttons keep the plain shift hover (Esteban, Dec 10)
      b.dataset.variant = "block";
      if (!b.querySelector(":scope > .btn-blk")) { b.insertAdjacentHTML("beforeend", `<span class="btn-blk" aria-hidden="true">${ARROW}</span>`); fresh.push(b); }
    });
  };
  const place = (b) => {
    const r = b.getBoundingClientRect(), need = r.right + r.height;
    let room = need <= document.documentElement.clientWidth - 4;
    for (let p = b.parentElement, k = 0; room && p && k < 6; p = p.parentElement, k++) {
      const cs = getComputedStyle(p);
      if (cs.overflowX !== "visible" && p.getBoundingClientRect().right < need) room = false;
    }
    const full = b.parentElement && r.width >= b.parentElement.clientWidth - 2;
    if (full) b.dataset.blk = "full"; else if (!room) b.dataset.blk = "in"; else delete b.dataset.blk;
  };
  const hover = (e) => { const b = e.target.closest?.('.btn[data-variant="block"]'); if (b) place(b); };
  document.addEventListener("pointerover", hover, true);
  document.addEventListener("focusin", hover, true);
  wrap(document);
  // the arrow is a Lottie (lottie-icons.js); pages that don't carry it get it here
  const mount = () => { if (window.LtIcons) fresh.splice(0).forEach((b) => window.LtIcons.mount(b)); };
  if (!document.querySelector('script[src*="lottie-icons.js"]')) {
    const add = (src, cb) => { const s = document.createElement("script"); s.src = src; s.onload = cb; document.head.appendChild(s); };
    const go = () => add("lottie-icons.js?v=2", mount);
    window.lottie ? go() : add("https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie_light.min.js", go);
  } else addEventListener("load", mount);
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) { wrap(n.parentNode || document); mount(); } }))).observe(document.body, { childList: true, subtree: true });
})();
