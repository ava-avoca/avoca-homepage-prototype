/* X-ray: outlines every box on the page so spacing and alignment can be checked against the grid.
 * Toggle with ?xray (remembered), Shift+X, or the X-ray button in the edit bar. Colours step by nesting depth;
 * hover any box for its selector, size and the gap to its next sibling. Pairs with devgrid.js (Shift+G, 12-col overlay). */
(() => {
  const KEY = "avoca-xray", q = new URLSearchParams(location.search);
  try { if (q.has("xray")) q.get("xray") === "0" ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, "1"); } catch (e) {}
  const css = document.createElement("style");
  const C = ["#e5484d", "#2f6fd1", "#30a46c", "#f76b15", "#8e4ec6", "#12a594", "#d6409f", "#978365"];
  css.textContent = C.map((c, i) => `html.xray main ${"* ".repeat(i + 1).trim()} { outline: 1px solid ${c}b3 !important; outline-offset: -1px; }`).join("\n") + `
    html.xray main *:hover { background-color: rgba(47,111,209,.06) !important; }
    .xr-tip { position: fixed; z-index: 10000; pointer-events: none; padding: 6px 8px; font: 500 11px/1.4 ui-monospace, Menlo, monospace; background: #111; color: #fff; white-space: pre; display: none; }
    html.xray .xr-tip { display: block; }`;
  document.head.appendChild(css);
  const tip = document.createElement("div"); tip.className = "xr-tip"; document.body.appendChild(tip);
  let on = false; try { on = localStorage.getItem(KEY) === "1"; } catch (e) {}
  const set = (v) => { on = v; document.documentElement.classList.toggle("xray", on); try { on ? localStorage.setItem(KEY, "1") : localStorage.removeItem(KEY); } catch (e) {} document.dispatchEvent(new CustomEvent("xray", { detail: on })); };
  window.avocaXray = { toggle: () => set(!on), get on() { return on; } };
  set(on);
  addEventListener("keydown", (e) => { if (e.shiftKey && e.key.toLowerCase() === "x" && !e.target.closest("input, textarea, [contenteditable='true'], [contenteditable='plaintext-only']")) set(!on); });
  addEventListener("mousemove", (e) => {
    if (!on) return; const el = e.target.closest("main *"); if (!el) { tip.style.display = "none"; return; } tip.style.display = "";
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el), nx = el.nextElementSibling?.getBoundingClientRect();
    const name = el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : "");
    const pad = [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(parseFloat).join(" ");
    tip.textContent = `${name}\n${Math.round(r.width)} × ${Math.round(r.height)}   padding ${pad}` + (cs.display.includes("grid") || cs.display.includes("flex") ? `   gap ${cs.rowGap} / ${cs.columnGap}` : "") + (nx ? `\n→ next sibling ${Math.round(nx.top - r.bottom)}px below` : "");
    tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + "px"; tip.style.top = Math.min(e.clientY + 14, innerHeight - tip.offsetHeight - 8) + "px";
  }, { passive: true });
})();
