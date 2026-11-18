/* Photo layout editor (polish tool).
 * Right-click any photo → drag to move, drag a corner to resize (keeps proportions; Shift = free), arrows nudge
 * (Shift = 10px), F flips. Save writes the position into layout.css (local server), scoped to the current masthead
 * variant and screen size (desktop ≥1181 / tablet 761–1180 / phone ≤760). Esc cancels. Works on photos that sit
 * under other layers too (the click looks through to the image). */
(() => {
  // polish tools only in edit mode: add ?edit to any URL (remembered in this browser), ?edit=0 to leave
  const _q = new URLSearchParams(location.search);
  try { if (_q.has("edit")) _q.get("edit") === "0" ? localStorage.removeItem("avoca-edit") : localStorage.setItem("avoca-edit", "1"); } catch (e) {}
  let _edit = _q.has("edit") && _q.get("edit") !== "0"; try { _edit = _edit || localStorage.getItem("avoca-edit") === "1"; } catch (e) {}
  if (!_edit) return;
  const LOCAL = /^(127\.0\.0\.1|localhost|0\.0\.0\.0)$/.test(location.hostname);
  const BUCKETS = [
    { id: "desktop", media: "(min-width: 1181px)", test: () => innerWidth >= 1181 },
    { id: "tablet", media: "(min-width: 761px) and (max-width: 1180px)", test: () => innerWidth >= 761 && innerWidth <= 1180 },
    { id: "phone", media: "(max-width: 760px)", test: () => innerWidth <= 760 },
  ];
  const css = document.createElement("style");
  css.textContent = `
  .le-box { position: fixed; z-index: 2147483003; border: 1.5px solid #0072ce; box-shadow: 0 0 0 9999px rgba(13,32,79,.18); cursor: move; touch-action: none; }
  .le-box i { position: absolute; width: 10px; height: 10px; background: #fff; border: 1.5px solid #0072ce; }
  .le-box i[data-h=nw] { left: -6px; top: -6px; cursor: nwse-resize; } .le-box i[data-h=ne] { right: -6px; top: -6px; cursor: nesw-resize; }
  .le-box i[data-h=sw] { left: -6px; bottom: -6px; cursor: nesw-resize; } .le-box i[data-h=se] { right: -6px; bottom: -6px; cursor: nwse-resize; }
  .le-bar { position: fixed; z-index: 2147483004; display: flex; align-items: center; gap: 2px; padding: 4px 4px 4px 10px; background: #0d204f; color: #f5f2ed;
    font: 500 12px/1 "Instrument Sans", system-ui, sans-serif; white-space: nowrap; }
  .le-bar code { font: 500 11px ui-monospace, Menlo, monospace; color: rgba(245,242,237,.75); margin-right: 6px; }
  .le-bar button { all: unset; cursor: pointer; padding: 7px 9px; } .le-bar button:hover { background: rgba(255,255,255,.1); }
  .le-bar button.pri { background: #0072ce; } .le-bar button:disabled { opacity: .4; cursor: default; }
  .le-tip { position: fixed; z-index: 2147483004; left: 50%; bottom: 72px; translate: -50% 0; padding: 8px 12px; background: #0d204f; color: #f5f2ed;
    font: 500 12px "Instrument Sans", system-ui, sans-serif; }
  `;
  document.head.appendChild(css);

  let cur = null; // { img, abs, k, start:{...}, v:{...}, box, bar }
  const px = (n) => Math.round(n) + "px";
  const fileOf = (img) => (img.getAttribute("src") || "").split("?")[0].split("/").pop();
  function selectorFor(img) {
    const f = fileOf(img), attr = "img" + `[src*="${f}"]`.repeat(3); // repeated attribute = enough specificity to beat existing overrides
    const scope = img.closest("[id]");
    const inHero = !!img.closest(".hero, .visual");
    const variant = inHero ? `body[data-hero="${document.body.dataset.hero || "a"}"] ` : "";
    return `${variant}${scope ? "#" + scope.id + " " : ""}${attr}`;
  }
  const bucket = () => BUCKETS.find((b) => b.test());

  function startEdit(img) {
    stop(false);
    dispatchEvent(new CustomEvent("avoca:pause", { detail: true })); // freeze the masthead so the scene doesn't move on
    const cs = getComputedStyle(img), r = img.getBoundingClientRect();
    const abs = cs.position === "absolute" || cs.position === "fixed";
    const k = r.width / (parseFloat(cs.width) || r.width) || 1; // stage scale (the masthead is scaled at some widths)
    const v = abs
      ? { left: parseFloat(cs.left), top: parseFloat(cs.top), width: parseFloat(cs.width), height: parseFloat(cs.height), flip: /^-1/.test(cs.scale) }
      : { dx: parseFloat((cs.translate.split(" ")[0]) || 0) || 0, dy: parseFloat(cs.translate.split(" ")[1] || 0) || 0, width: parseFloat(cs.width), height: parseFloat(cs.height), flip: /^-1/.test(cs.scale) };
    const box = document.createElement("div"); box.className = "le-box"; box.innerHTML = "<i data-h=nw></i><i data-h=ne></i><i data-h=sw></i><i data-h=se></i>";
    const bar = document.createElement("div"); bar.className = "le-bar";
    bar.innerHTML = `<code></code><button type="button" data-a="flip" title="Flip horizontally (F)">Flip</button><button type="button" data-a="reset">Reset</button><button type="button" data-a="cancel">Cancel</button><button type="button" class="pri" data-a="save">${LOCAL ? "Save" : "Copy CSS"}</button>`;
    document.body.append(box, bar);
    cur = { img, abs, k, start: { ...v, style: img.getAttribute("style") || "" }, v, box, bar, aspect: v.width / v.height };
    apply(); place();
  }
  function apply() {
    const { img, abs, v } = cur;
    if (abs) { img.style.setProperty("left", px(v.left), "important"); img.style.setProperty("top", px(v.top), "important"); }
    else img.style.setProperty("translate", `${px(v.dx)} ${px(v.dy)}`, "important");
    img.style.setProperty("width", px(v.width), "important"); img.style.setProperty("height", px(v.height), "important");
    img.style.setProperty("scale", v.flip ? "-1 1" : "1 1", "important");
    place();
  }
  function place() {
    if (!cur) return;
    const r = cur.img.getBoundingClientRect();
    Object.assign(cur.box.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    const b = cur.bar; b.querySelector("code").textContent = `${fileOf(cur.img)} · ${bucket().id} · ${cur.abs ? `${Math.round(cur.v.left)}, ${Math.round(cur.v.top)}` : `${Math.round(cur.v.dx)}, ${Math.round(cur.v.dy)}`} · ${Math.round(cur.v.width)}×${Math.round(cur.v.height)}`;
    b.style.left = Math.max(8, Math.min(innerWidth - b.offsetWidth - 8, r.left)) + "px";
    b.style.top = (r.top > 52 ? r.top - 44 : Math.min(innerHeight - 44, r.bottom + 8)) + "px";
  }
  function stop(restore) {
    if (!cur) return;
    if (restore) cur.img.setAttribute("style", cur.start.style);
    cur.box.remove(); cur.bar.remove(); cur = null;
    dispatchEvent(new CustomEvent("avoca:pause", { detail: false }));
  }
  function rule() {
    const { abs, v } = cur;
    const props = abs ? { left: px(v.left), top: px(v.top), width: px(v.width), height: px(v.height) } : { translate: `${px(v.dx)} ${px(v.dy)}`, width: px(v.width), height: px(v.height) };
    props.scale = v.flip ? "-1 1" : "1 1";
    return { selector: selectorFor(cur.img), media: bucket().media, bucket: bucket().id, props };
  }
  async function save() {
    const r = rule();
    const text = `@media ${r.media} { ${r.selector} { ${Object.entries(r.props).map(([p, x]) => `${p}: ${x} !important;`).join(" ")} } }`;
    const btn = cur.bar.querySelector('[data-a="save"]');
    if (!LOCAL) { navigator.clipboard.writeText(text).then(() => (btn.textContent = "Copied"), () => prompt("Copy:", text)); return; }
    btn.textContent = "Saving…";
    try {
      const res = await fetch("/__layout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r) });
      if (!res.ok) throw new Error(await res.text());
      // reload layout.css so the saved rule takes over, then drop the temporary inline values
      const link = document.querySelector('link[href*="layout.css"]');
      if (link) { const u = new URL(link.href); u.searchParams.set("t", Date.now()); link.href = u; await new Promise((ok) => { link.onload = ok; setTimeout(ok, 800); }); }
      const img = cur.img, start = cur.start.style;
      stop(false); img.setAttribute("style", start);
      tip(`Saved to layout.css (${r.bucket}${r.selector.startsWith("body[") ? ", masthead " + document.body.dataset.heroV?.toUpperCase() : ""})`);
    } catch (err) { btn.textContent = "Failed"; console.error(err); }
  }
  function tip(t) { const d = document.createElement("div"); d.className = "le-tip"; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2200); }

  // right-click: look through overlapping layers for a photo under the cursor
  addEventListener("contextmenu", (e) => {
    if (e.target.closest?.(".le-box, .le-bar, .tw, .dg-btn")) return;
    // photos often have pointer-events: none, so hit-test by geometry: smallest visible photo under the cursor
    const img = [...document.images].filter((n) => {
      if (n.offsetWidth < 40 || n.closest(".tw, .dg-btn, .nav, .le-bar")) return false;
      const r = n.getBoundingClientRect(), cs = getComputedStyle(n);
      return cs.visibility !== "hidden" && +cs.opacity > 0.05 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    }).sort((a, b) => a.offsetWidth * a.offsetHeight - b.offsetWidth * b.offsetHeight)[0];
    if (!img) return;
    e.preventDefault(); startEdit(img);
  });
  // drag / resize
  addEventListener("pointerdown", (e) => {
    if (!cur || !e.target.closest(".le-box")) return;
    e.preventDefault();
    const h = e.target.dataset?.h, x0 = e.clientX, y0 = e.clientY, s = { ...cur.v };
    const move = (ev) => {
      const dx = (ev.clientX - x0) / cur.k, dy = (ev.clientY - y0) / cur.k, v = cur.v;
      if (!h) { if (cur.abs) { v.left = s.left + dx; v.top = s.top + dy; } else { v.dx = s.dx + dx; v.dy = s.dy + dy; } }
      else {
        const sx = h.includes("w") ? -1 : 1, sy = h.includes("n") ? -1 : 1;
        let w = Math.max(30, s.width + dx * sx), hh = Math.max(30, s.height + dy * sy);
        if (!ev.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) hh = w / cur.aspect; else w = hh * cur.aspect; }
        v.width = w; v.height = hh;
        if (cur.abs) { if (sx < 0) v.left = s.left + (s.width - w); if (sy < 0) v.top = s.top + (s.height - hh); }
        else { if (sx < 0) v.dx = s.dx + (s.width - w); if (sy < 0) v.dy = s.dy + (s.height - hh); }
      }
      apply();
    };
    const up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); };
    addEventListener("pointermove", move); addEventListener("pointerup", up);
  });
  addEventListener("click", (e) => {
    if (!cur) return;
    const a = e.target.closest?.(".le-bar [data-a]")?.dataset.a;
    if (a === "flip") { cur.v.flip = !cur.v.flip; apply(); }
    if (a === "reset") { Object.assign(cur.v, cur.start); apply(); }
    if (a === "cancel") stop(true);
    if (a === "save") save();
  }, true);
  addEventListener("keydown", (e) => {
    if (!cur || e.target.closest?.("input, textarea")) return;
    const d = e.shiftKey ? 10 : 1, v = cur.v, key = cur.abs ? ["left", "top"] : ["dx", "dy"];
    if (e.key === "Escape") stop(true);
    else if (e.key === "Enter") save();
    else if (e.key === "f" || e.key === "F") { v.flip = !v.flip; apply(); }
    else if (e.key === "ArrowLeft") v[key[0]] -= d; else if (e.key === "ArrowRight") v[key[0]] += d;
    else if (e.key === "ArrowUp") v[key[1]] -= d; else if (e.key === "ArrowDown") v[key[1]] += d;
    else return;
    e.preventDefault(); apply();
  });
  addEventListener("scroll", place, { passive: true }); addEventListener("resize", place);
})();
