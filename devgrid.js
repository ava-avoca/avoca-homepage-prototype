/* Polish-phase layout grid overlay. Sits above everything and never takes clicks.
 * Built on the Figma Home Page frame (1728 wide): rails 1488 apart, content column 1350.
 *   Desktop ≥1181: 12 columns across the 1350 content column, 24px gutters
 *   Tablet 761–1180: 8 columns, 20px gutters
 *   Mobile ≤760: 4 columns, 16px gutters, 20px margins
 * Dashed lines mark the outer rails (--fw). Rows add an 8px baseline (4px minor).
 * Toggle: the "Grid" pill (bottom-right) or Shift+G; Shift+R toggles rows. ?grid=0|1 overrides. */
(() => {
  // polish tools only in edit mode: add ?edit to any URL (remembered in this browser), ?edit=0 to leave
  const _q = new URLSearchParams(location.search);
  try { if (_q.has("edit")) _q.get("edit") === "0" ? localStorage.removeItem("avoca-edit") : localStorage.setItem("avoca-edit", "1"); } catch (e) {}
  let _edit = _q.has("edit") && _q.get("edit") !== "0"; try { _edit = _edit || localStorage.getItem("avoca-edit") === "1"; } catch (e) {}
  if (!_edit) return;
  const KEY = "avoca-devgrid";
  let st = { on: true, rows: false };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  const q = new URLSearchParams(location.search).get("grid");
  if (q === "0" || q === "1") st.on = q === "1";

  const css = document.createElement("style");
  css.textContent = `
  .dg { position: fixed; inset: 0; z-index: 2147483000; pointer-events: none; display: none; }
  .dg.on { display: block; }
  .dg * { pointer-events: none; }
  .dg-rails { position: absolute; top: 0; bottom: 0; left: 50%; translate: -50% 0; width: var(--fw, calc(100% - 48px));
    border-left: 1px dashed rgba(0,114,206,.55); border-right: 1px dashed rgba(0,114,206,.55); }
  .dg-cols { --n: 12; --g: 24px; position: absolute; top: 0; bottom: 0; left: 50%; translate: -50% 0;
    width: min(1350px, calc(var(--fw, 100%) - 138px)); display: grid; grid-template-columns: repeat(var(--n), 1fr); column-gap: var(--g); }
  .dg-cols i { background: rgba(243,89,32,.07); box-shadow: inset 1px 0 rgba(243,89,32,.35), inset -1px 0 rgba(243,89,32,.35); }
  .dg-cols i:nth-child(n+13) { display: none; }
  .dg-rows { position: absolute; inset: 0; display: none;
    background: repeating-linear-gradient(to bottom, rgba(0,114,206,.16) 0 1px, transparent 1px 8px),
                repeating-linear-gradient(to bottom, rgba(0,114,206,.06) 0 1px, transparent 1px 4px); }
  .dg.rows .dg-rows { display: block; }
  .dg-tag { position: absolute; bottom: 56px; right: 16px; font: 500 11px/1 "Instrument Sans", system-ui, sans-serif; letter-spacing: .02em;
    color: #fff; background: rgba(243,89,32,.92); padding: 5px 7px; }
  @media (min-width: 761px) and (max-width: 1180px) {
    .dg-cols { --n: 8; --g: 20px; width: calc(100% - 64px); } .dg-cols i:nth-child(n+9) { display: none; } }
  @media (max-width: 760px) {
    .dg-cols { --n: 4; --g: 16px; width: calc(100% - 40px); } .dg-cols i:nth-child(n+5) { display: none; } }
  .dg-btn { position: fixed; right: 16px; bottom: 16px; z-index: 2147483001; display: flex; gap: 2px; padding: 4px; background: #0D204F;
    font: 500 12px/1 "Instrument Sans", system-ui, sans-serif; }
  .dg-btn button, .dg-btn a { all: unset; cursor: pointer; padding: 6px 9px; color: #f5f2ed; }
  .dg-btn button[aria-pressed="true"] { background: #0072ce; }
  `;
  document.head.appendChild(css);

  const ov = document.createElement("div");
  ov.className = "dg"; ov.setAttribute("aria-hidden", "true");
  ov.innerHTML = '<div class="dg-rows"></div><div class="dg-rails"></div><div class="dg-cols">' + "<i></i>".repeat(12) + '</div><div class="dg-tag"></div>';
  const tag = ov.querySelector(".dg-tag"), cols = ov.querySelector(".dg-cols");

  const ui = document.createElement("div");
  ui.className = "dg-btn"; ui.setAttribute("role", "group"); ui.setAttribute("aria-label", "Layout grid");
  ui.innerHTML = '<button type="button" data-k="on">Grid</button><button type="button" data-k="rows">Rows</button><button type="button" data-k="tweak" aria-pressed="false">Tweak</button><a href="styles.html">Styles</a>';

  function label() {
    const cs = getComputedStyle(cols);
    tag.textContent = `${cs.getPropertyValue("--n").trim()} col · ${Math.round(cols.getBoundingClientRect().width)} · ${cs.getPropertyValue("--g").trim()} gutter · ${innerWidth}w`;
  }
  function render() {
    ov.classList.toggle("on", st.on); ov.classList.toggle("rows", st.rows);
    ui.querySelector('[data-k="on"]').setAttribute("aria-pressed", String(st.on));
    ui.querySelector('[data-k="rows"]').setAttribute("aria-pressed", String(st.on && st.rows));
    ui.querySelector('[data-k="tweak"]').setAttribute("aria-pressed", String(!!window.avocaTweak?.isOpen()));
    try { localStorage.setItem(KEY, JSON.stringify({ on: st.on, rows: st.rows })); } catch (e) {}
    if (st.on) label();
  }
  function flip(k) { if (k === "rows" && !st.on) st.on = true; st[k] = !st[k]; render(); }

  ui.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.k === "tweak") return window.avocaTweak?.toggle(); flip(b.dataset.k); });
  addEventListener("keydown", (e) => {
    if (!e.shiftKey || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    if (e.code === "KeyG") flip("on"); else if (e.code === "KeyR") flip("rows");
  });
  addEventListener("resize", () => st.on && label());

  const mount = () => { document.body.append(ov, ui); render(); };
  document.body ? mount() : addEventListener("DOMContentLoaded", mount);
})();
