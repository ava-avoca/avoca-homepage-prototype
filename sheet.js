/* (Dec 15) Bottom sheet component (motion in sheet.css). To make a new sheet: add it to SHEETS with the selector for its
   rows, the things that waterfall in, in reading order. Rows are re-marked every time a sheet opens, so steps that swap
   content still waterfall. */
(() => {
  const SHEETS = [
    // demo form sheet: heading, then each field, the terms line and the button
    ["dialog.dm", ".dm-head > *, .cta-step2:not([hidden]) > .cta-email, .cta-step2:not([hidden]) .cta-fields > :not([aria-hidden=true]), .cta-step2:not([hidden]) > .dm-terms, .cta-step2:not([hidden]) > .btn, .dm-s2:not([hidden]) .cta-fields > *, .dm-s2:not([hidden]) > .dm-terms, .dm-s2:not([hidden]) > .btn"],
    // industry menu sheet: the pinned header, then each trade
    [".era-tag-menu", ":scope > *"],
    // (Dec 15) podcast Subscribe: heading, line, email, button (or the success state)
    ["dialog.pd-subdlg", ".pd-subf:not([hidden]) > :not([hidden]), .pd-subok:not([hidden]) > *"],
    // (Dec 15) toolbar menus (customers, blog): phones show them as sheets with a backdrop
    [".bl-menu", ":scope > *", 1],
    // (Dec 15, later) Esteban: form dropdowns are NOT sheets; they open as a list under the field
  ];
  const PHONE = matchMedia("(max-width: 760px)");
  let bd = null, cur = null;
  const isOpen = (s) => s.classList.contains("dd-list") ? !!s.closest(".dd.open") || (s.classList.contains("dd-float") && !s.hidden && s.offsetParent !== null) : !s.hidden;
  const shut = () => { if (bd) { bd.remove(); bd = null; } const s = cur; cur = null; if (!s || !isOpen(s)) return;
    // close through the component's own handlers: Escape, then an outside click
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    if (isOpen(s)) document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    if (isOpen(s) && !s.classList.contains("dd-list")) s.hidden = true; };
  const backdrop = (s) => { if (!PHONE.matches) return; cur = s; if (bd) return;
    bd = document.createElement("div"); bd.className = "m-sheet-bd";
    bd.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); shut(); });
    s.before(bd); };  // a sibling of the sheet, so it shares the sheet's (lifted) stacking context and still dims the rest
  // a sheet inside a stacking context (a section with a z-index or a transform) would sit under the backdrop: lift those
  // ancestors above it while the sheet is open
  const lift = (s, on) => {
    if (!on) { (s._lifted || []).forEach(([el, z]) => (el.style.zIndex = z)); s._lifted = null; return; }
    s._lifted = [];
    for (let el = s.parentElement; el && el !== document.body; el = el.parentElement) {
      const cs = getComputedStyle(el);
      if (cs.zIndex !== "auto" || cs.transform !== "none" || cs.filter !== "none" || cs.isolation === "isolate" || cs.contain.includes("paint")) {
        s._lifted.push([el, el.style.zIndex]); el.style.zIndex = "1001"; if (cs.position === "static") el.style.position = "relative"; }
    }
  };
  setInterval(() => { if (cur && !isOpen(cur)) { bd?.remove(); bd = null; cur = null; } }, 250);
  const mark = (sheet, rowSel) => {
    if (!sheet.classList.contains("m-sheet")) sheet.classList.add("m-sheet");
    sheet.querySelectorAll(".m-sheet-row").forEach((r) => r.classList.remove("m-sheet-row"));
    const rows = [...sheet.querySelectorAll(rowSel)];
    // cap the stagger so a long list still starts within ~.3s
    sheet.style.setProperty("--row-step", Math.min(40, 300 / Math.max(1, rows.length - 1)).toFixed(1) + "ms");
    rows.forEach((r, i) => { r.classList.add("m-sheet-row"); r.style.setProperty("--i", i); });
  };
  const watch = () => SHEETS.forEach(([sel, rows, pop]) => document.querySelectorAll(sel).forEach((s) => {
    if (s.dataset.sheet) return; s.dataset.sheet = "1";
    if (pop) {  // phone-only sheets: marked while on a phone, re-marked (and given a backdrop) whenever they open
      const sync = () => {
        if (!PHONE.matches) { if (s.classList.contains("m-sheet")) s.classList.remove("m-sheet"); s._on = false; return; }
        if (!s.classList.contains("m-sheet")) s.classList.add("m-sheet");
        const on = isOpen(s); if (on === s._on) return; s._on = on;  // act on open/close edges only (mark() touches the class list)
        if (on) { mark(s, rows); backdrop(s); lift(s, true); } else lift(s, false); };
      const host = s.closest(".dd") || s;
      new MutationObserver(sync).observe(host, { attributes: true, attributeFilter: ["hidden", "class"] });
      if (host !== s) new MutationObserver(sync).observe(s, { attributes: true, attributeFilter: ["hidden", "class"] });
      PHONE.addEventListener("change", sync); sync(); return;
    }
    mark(s, rows);
    // re-mark on every open (dialog [open], menus un-hidden) so the waterfall always matches what's shown
    new MutationObserver(() => { if (s.open || !s.hidden) mark(s, rows); }).observe(s, { attributes: true, attributeFilter: ["open", "hidden"] });
  }));
  new MutationObserver(() => { cancelAnimationFrame(watch._q); watch._q = requestAnimationFrame(watch); }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", watch); else watch();
  addEventListener("load", watch);
})();
