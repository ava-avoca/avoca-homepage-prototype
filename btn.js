// Buttons: lets authors write <a class="btn" data-variant="stripes">Label</a>; wraps bare text in .btn-label so the label can move on hover.
// The main CTA (data-variant="shift") gets the BLOCK hover (Esteban, Dec 10): a square in the button's second colour grows out of
// its right edge holding the Lottie arrow (buttons.css). Where there's no room on the right (viewport edge, a clipping card, a
// full-width button) the square grows inside the button instead: data-blk="in" (label steps left) or "full" (label stays).
// Nav bar buttons are left alone. Next to another button, the square joins flush with a hairline divider and the neighbour slides over.
(() => {
  const ARROW = '<svg class="btn-blk-ar" data-lt="arrow-right" viewBox="0 0 17 17"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  const fresh = [];
  // the BLOCK arrow is only for moves: a link to another page, or into the book-a-demo flow (Esteban, Dec 11)
  const DEMO = /demo|get started|talk to|call me|contact/i;
  const isCta = (b) => {
    if (b.tagName === "A") { const h = (b.getAttribute("href") || "").trim();
      if (!h || h === "#" || /^javascript:/i.test(h)) return false;
      if (h[0] === "#") return /^#(demo|talk|book|contact)/i.test(h);
      return true; }
    return b.type === "submit" && DEMO.test(b.textContent);
  };
  const wrap = (root) => {
    root.querySelectorAll(".btn:not(:has(> .btn-label))").forEach((b) => {
      const s = document.createElement("span");
      s.className = "btn-label";
      while (b.firstChild) s.appendChild(b.firstChild);
      b.appendChild(s);
    });
    root.querySelectorAll('.btn[data-variant="shift"], .btn[data-variant="block"]:not(:has(> .btn-blk))').forEach((b) => {
      if (b.closest("nav, header, .nav, .m-menu") || b.classList.contains("nav-demo")) return; // nav bar buttons keep the plain shift hover (Esteban, Dec 10)
      if (!isCta(b)) { b.dataset.variant = "shift"; b.dataset.plain = ""; return; } // site controls (load more, play, subscribe…): plain hue change (Dec 11)
      b.dataset.variant = "block";
      if (!b.querySelector(":scope > .btn-blk")) { b.insertAdjacentHTML("beforeend", `<span class="btn-blk" aria-hidden="true">${ARROW}</span>`); fresh.push(b); }
    });
  };
  // the square only grows inside the button in the two-part demo forms; everywhere else it always grows out of the right edge (Dec 11)
  const FORM = "form, .cta-form, .cta-steps, .dm-s1, .dm-s2, [id^='heroStep']"; // any email → Book a Demo form (sidebar cs-f1 too)
  // the square sits on the page ground when it grows out of the button: a dark square on a dark ground (navy on navy) vanishes,
  // and so does a blue square on a blue panel: then it turns white with a navy arrow (navy on light grounds) (Dec 11)
  const rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number);
  const lum = ([r, g, b]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const ground = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c.length && (c[3] ?? 1) > 0.5) return c; } return [255, 255, 255]; };
  const tone = (b) => {
    const sq = b.querySelector(":scope > .btn-blk"); if (!sq) return;
    delete b.dataset.sq;
    if (b.dataset.blk) return; // inside the button: it sits on the button, not the ground
    const s = rgb(getComputedStyle(sq).backgroundColor), g = ground(b);
    const near = Math.hypot(s[0] - g[0], s[1] - g[1], s[2] - g[2]) < 90; // the square would blend into the ground
    if (near || (lum(s) < .3 && lum(g) < .3)) b.dataset.sq = lum(g) < .6 ? "light" : "dark";
  };
  const place = (b) => { placeBlk(b); tone(b); };
  const placeBlk = (b) => {
    if (!b.closest(FORM)) { delete b.dataset.blk; return; }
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
  // nav menu links: hold the pointer on one for .75s and its square grows into a box with the up-right Lottie arrow (Dec 11)
  document.querySelectorAll(".np-link:not(.has-ico):not(:has(.np-lk-sq))").forEach((a) => a.insertAdjacentHTML("beforeend",
    '<span class="np-lk-sq" aria-hidden="true"><svg class="np-lk-ar" data-lt="arrow-right" data-lt-rot="-45" data-lt-delay="990" viewBox="0 0 17 17"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></span>'));
  // the arrow is a Lottie (lottie-icons.js); pages that don't carry it get it here
  // mounts every Lottie arrow not yet swapped (buttons, plus squares other scripts render later: industry tags, story Read more)
  const mount = () => { if (window.LtIcons) { fresh.length = 0; window.LtIcons.mount(); } };
  if (!document.querySelector('script[src*="lottie-icons.js"]')) {
    const add = (src, cb) => { const s = document.createElement("script"); s.src = src; s.onload = cb; document.head.appendChild(s); };
    const go = () => add("lottie-icons.js?v=6", mount);
    window.lottie ? go() : add("https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie_light.min.js", go);
  } else addEventListener("load", mount);
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) { wrap(n.parentNode || document); mount(); } }))).observe(document.body, { childList: true, subtree: true });
})();

/* (Dec 11) Talk to our AI page transition, part 1: clicking any link to talk.html fills the screen with Avoca Blue from
   the bottom up, then navigates; talk.html picks it up (talk.css html.tt-in) and lifts the blue off the top. */
(() => {
  if (window.__ttGo) return; window.__ttGo = 1;
  const isTalk = (a) => { try { const u = new URL(a.href, location.href); return u.origin === location.origin && /\/talk(\.html)?$/.test(u.pathname) && !/\/talk(\.html)?$/.test(location.pathname); } catch { return false; } };
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (a.target && a.target !== "_self") || !isTalk(a)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    const f = document.createElement("div");
    f.setAttribute("aria-hidden", "true");
    f.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#0072ce;transform:scaleY(0);transform-origin:50% 100%;pointer-events:all";
    document.body.appendChild(f);
    try { sessionStorage.setItem("ttIn", "1"); } catch {}
    f.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: 560, easing: "cubic-bezier(.76,0,.24,1)", fill: "forwards" })
      .finished.then(() => { location.href = a.href; });
    addEventListener("pageshow", (ev) => { if (ev.persisted) f.remove(); }, { once: true }); // back button from talk: no stuck blue
  }, true);
})();
