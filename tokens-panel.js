/* Tweak panel: a Figma-style properties panel docked on every page.
 * Sliders for every text style (size / line height / tracking), colors, shadow, spacing and layout.
 * Changes apply to the page live (and every open tab). Locally, "Save" writes them into tokens.css.
 * Open with the "Tweak" button on the grid pill or Shift+T. */
(async () => {
  // polish tools only in edit mode: add ?edit to any URL (remembered in this browser), ?edit=0 to leave
  const _q = new URLSearchParams(location.search);
  try { if (_q.has("edit")) _q.get("edit") === "0" ? localStorage.removeItem("avoca-edit") : localStorage.setItem("avoca-edit", "1"); } catch (e) {}
  let _edit = _q.has("edit") && _q.get("edit") !== "0"; try { _edit = _edit || localStorage.getItem("avoca-edit") === "1"; } catch (e) {}
  if (!_edit) return;
  const M = window.AvocaTokenModel;
  if (!M || document.getElementById("sgRoot")) return; // styles.html has its own inspector
  const tokens = await M.load();
  let edits = M.getEdits();
  const OPEN_KEY = "avoca-tweak-open";
  let open = false; try { open = localStorage.getItem(OPEN_KEY) === "1"; } catch (e) {}
  let tab = "type", expanded = "Heading / H2";

  const css = document.createElement("style");
  css.textContent = `
  .tw { position: fixed; top: 84px; right: 12px; bottom: 64px; width: 300px; z-index: 2147483002; display: flex; flex-direction: column;
    background: #fff; color: #0d204f; border: 1px solid rgba(13,32,79,.16); box-shadow: 0 18px 50px rgba(13,32,79,.18);
    font: 500 12px/1.35 "Instrument Sans", system-ui, sans-serif; translate: calc(100% + 24px) 0; transition: translate .35s cubic-bezier(.16,1,.3,1); }
  .tw.open { translate: 0 0; }
  .tw * { box-sizing: border-box; }
  .tw button { font: inherit; color: inherit; }
  .tw-h { display: flex; align-items: center; gap: 4px; padding: 8px 8px 8px 12px; border-bottom: 1px solid rgba(13,32,79,.1); }
  .tw-h b { font-weight: 500; font-size: 12.5px; margin-right: auto; }
  .tw-tabs { display: flex; gap: 2px; }
  .tw-tabs button, .tw-x { all: unset; cursor: pointer; padding: 5px 8px; color: rgba(13,32,79,.6); }
  .tw-tabs button[aria-pressed=true] { background: #0d204f; color: #f5f2ed; }
  .tw-x { font-size: 16px; line-height: 1; padding: 4px 8px; } .tw-x:hover { background: #f5f2ed; color: #0d204f; }
  .tw-body { flex: 1; overflow: auto; overscroll-behavior: contain; }
  .tw-sec { padding: 12px 12px 4px; font-size: 10.5px; letter-spacing: .08em; text-transform: uppercase; color: rgba(13,32,79,.5); }
  .tw-item { border-bottom: 1px solid rgba(13,32,79,.07); }
  .tw-row { all: unset; cursor: pointer; display: grid; grid-template-columns: 26px 1fr auto; gap: 8px; align-items: center; width: 100%; padding: 8px 12px; box-sizing: border-box; }
  .tw-row:hover { background: #f8f6f2; }
  .tw-ag { display: grid; place-items: center; width: 26px; height: 26px; background: #f8f6f2; border: 1px solid rgba(13,32,79,.12); font-size: 12px; }
  .tw-row small { font-family: ui-monospace, Menlo, monospace; font-size: 11px; color: rgba(13,32,79,.55); }
  .tw-item.edited .tw-row span::after { content: ""; display: inline-block; width: 5px; height: 5px; margin-left: 6px; vertical-align: middle; background: #f35920; }
  .tw-props { display: none; padding: 2px 12px 12px; }
  .tw-item.x .tw-props { display: block; } .tw-item.x .tw-row { background: #f8f6f2; }
  .tw-p { display: grid; grid-template-columns: 30px 1fr 62px; gap: 8px; align-items: center; margin-top: 8px; }
  .tw-p label { cursor: ew-resize; user-select: none; color: rgba(13,32,79,.55); font-size: 11px; text-align: center; padding: 4px 0; background: #f8f6f2; }
  .tw-p label:hover { color: #0072ce; }
  .tw-p input[type=range] { width: 100%; height: 3px; -webkit-appearance: none; appearance: none; background: linear-gradient(to right, #0072ce var(--f, 50%), rgba(13,32,79,.15) var(--f, 50%)); cursor: pointer; }
  .tw-p input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; background: #fff; border: 1.5px solid #0072ce; border-radius: 50%; }
  .tw-p input[type=range]::-moz-range-thumb { width: 12px; height: 12px; background: #fff; border: 1.5px solid #0072ce; border-radius: 50%; }
  .tw-p input[type=text] { width: 100%; height: 24px; padding: 0 6px; border: 1px solid rgba(13,32,79,.14); font: 500 11px ui-monospace, Menlo, monospace; color: #0d204f; background: #fff; }
  .tw-p input[type=text]:focus { outline: 1.5px solid #0072ce; outline-offset: -1px; }
  .tw-p.shared label::after { content: "•"; color: #f59e0b; margin-left: 2px; }
  .tw-note { margin: 8px 0 0; font-size: 11px; color: rgba(13,32,79,.5); }
  .tw-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 4px 12px 12px; }
  .tw-sw { position: relative; display: grid; grid-template-columns: 22px 1fr; gap: 8px; align-items: center; padding: 6px; border: 1px solid rgba(13,32,79,.1); cursor: pointer; }
  .tw-sw:hover { border-color: rgba(13,32,79,.35); }
  .tw-sw i { width: 22px; height: 22px; border: 1px solid rgba(13,32,79,.15); background: var(--c); }
  .tw-sw span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .tw-sw small { display: block; font: 500 10.5px ui-monospace, Menlo, monospace; color: rgba(13,32,79,.5); }
  .tw-sw input { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; height: 100%; }
  .tw-sw.edited { border-color: #f35920; }
  .tw-f { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4px; padding: 8px; border-top: 1px solid rgba(13,32,79,.1); }
  .tw-f span { grid-column: 1 / -1; padding: 0 4px 4px; color: rgba(13,32,79,.55); } .tw-f span b { color: #f35920; font-weight: 500; }
  .tw-f button { all: unset; cursor: pointer; text-align: center; padding: 7px 0; border: 1px solid rgba(13,32,79,.14); }
  .tw-f button:hover { border-color: #0d204f; } .tw-f button.pri { background: #0072ce; border-color: #0072ce; color: #fff; }
  .tw-f button:disabled { opacity: .4; cursor: default; }
  .tw-insp { all: unset; cursor: pointer; padding: 4px 7px; color: rgba(13,32,79,.6); font-size: 13px; line-height: 1; } .tw-insp[aria-pressed=true] { background: #0072ce; color: #fff; }
  .tw-hover { outline: 1.5px dashed #f35920 !important; outline-offset: 2px !important; cursor: crosshair !important; }
  .tw-pick { margin: 10px 12px 2px; padding: 10px; border: 1px solid rgba(13,32,79,.14); background: #f8f6f2; }
  .tw-pick b { display: block; font-weight: 500; margin-bottom: 6px; }
  .tw-pick dl { display: grid; grid-template-columns: 74px 1fr; gap: 3px 8px; margin: 0; font-size: 11px; }
  .tw-pick dt { color: rgba(13,32,79,.5); } .tw-pick dd { margin: 0; font-family: ui-monospace, Menlo, monospace; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .tw-pick i { display: inline-block; width: 9px; height: 9px; margin-right: 5px; vertical-align: -1px; border: 1px solid rgba(13,32,79,.2); background: var(--c); }
  .tw-pick .warn { margin-top: 8px; color: #b45309; font-size: 11px; }
  .tw-hl { outline: 1.5px solid #0072ce !important; outline-offset: 2px !important; background-color: rgba(0,114,206,.06) !important; }
  .tw-hl-tag { position: absolute; z-index: 2147483001; pointer-events: none; font: 500 10px/1 ui-monospace, Menlo, monospace; color: #fff; background: #0072ce; padding: 3px 5px; }
  `;
  document.head.appendChild(css);

  const el = document.createElement("aside");
  el.className = "tw"; el.setAttribute("aria-label", "Tweak styles");
  el.innerHTML = `<div class="tw-h"><b>Tweak</b><div class="tw-tabs"><button type="button" data-t="type">Type</button><button type="button" data-t="color">Color</button><button type="button" data-t="layout">Layout</button></div><button type="button" class="tw-insp" data-insp aria-pressed="true" title="Click any text on the page to inspect it (Option-click works even when the panel is closed)">⌖</button><button type="button" class="tw-x" data-close aria-label="Close">×</button></div>
    <div class="tw-body"></div>
    <div class="tw-f"><span class="tw-st"></span><button type="button" class="pri" data-a="save">Save</button><button type="button" data-a="copy">Copy CSS</button><button type="button" data-a="reset">Reset</button></div>`;
  document.body.appendChild(el);
  const body = el.querySelector(".tw-body");

  const cur = (n) => edits[n] ?? tokens[n]?.def ?? "";
  const live = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || cur(n);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const probe = document.createElement("i"); probe.style.display = "none"; el.appendChild(probe);
  const toHex = (v) => { probe.style.color = ""; probe.style.color = v; const m = getComputedStyle(probe).color.match(/[\d.]+/g) || [0, 0, 0]; return "#" + m.slice(0, 3).map((x) => (+x).toString(16).padStart(2, "0")).join(""); };
  const usage = Object.fromEntries(Object.keys(tokens).map((n) => [n, M.TEXT.filter((s) => [s.size, s.lh, s.ls].includes(n)).length]));

  function prop(n, label) {
    const x = M.num(cur(n)), r = x && M.range(n, x.u); if (!r || !x) return "";
    const f = ((x.n - r[0]) / (r[1] - r[0])) * 100;
    return `<div class="tw-p ${usage[n] > 1 ? "shared" : ""}" data-n="${n}" title="${n}${usage[n] > 1 ? ` · shared by ${usage[n]} styles` : ""}">
      <label data-scrub="${n}">${label}</label><input type="range" min="${r[0]}" max="${r[1]}" step="${r[2]}" value="${x.n}" style="--f:${f}%" data-n="${n}" aria-label="${n}" />
      <input type="text" value="${esc(cur(n))}" data-n="${n}" spellcheck="false" aria-label="${n} value" /></div>`;
  }
  function render() {
    el.querySelectorAll("[data-t]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.t === tab)));
    if (tab === "type") {
      body.innerHTML = pickCard() + `<div class="tw-sec">Text styles</div>` + M.TEXT.map((s) => {
        const ed = [s.size, s.lh, s.ls].some((k) => k && k in edits);
        return `<div class="tw-item ${expanded === s.id ? "x" : ""} ${ed ? "edited" : ""}" data-s="${s.id}">
          <button type="button" class="tw-row" data-exp="${s.id}"><i class="tw-ag" style="font-family:var(${s.fam});font-style:normal">Ag</i><span>${s.id}</span><small>${M.num(live(s.size))?.n ?? ""}</small></button>
          <div class="tw-props">${prop(s.size, "Size")}${prop(s.lh, "LH")}${s.ls ? prop(s.ls, "LS") : ""}<p class="tw-note">${s.use}. Highlighted on the page. <span style="color:#f59e0b">•</span> = shared with other styles.</p></div></div>`;
      }).join("");
    } else if (tab === "color") {
      const cols = Object.values(tokens).filter((t) => /^Color/.test(t.group) && /^#[0-9a-f]{6}$/i.test(t.def));
      body.innerHTML = [...new Set(cols.map((t) => t.group))].map((g) => `<div class="tw-sec">${esc(g.replace(/^Color:\s*/, ""))}</div><div class="tw-cols">${cols.filter((t) => t.group === g).map((t) =>
        `<label class="tw-sw ${t.name in edits ? "edited" : ""}" style="--c:var(${t.name})" title="${esc(t.note)}"><i></i><span>${t.name.slice(2)}<small>${toHex(live(t.name)).toUpperCase()}</small></span><input type="color" value="${toHex(live(t.name))}" data-n="${t.name}" /></label>`).join("")}</div>`).join("")
        + `<p class="tw-note" style="padding:0 12px 12px">Colors drive every navy, blue, cream and accent on the site, including tints.</p>`;
    } else {
      const L = (n, l) => prop(n, l);
      body.innerHTML = `<div class="tw-sec">Shadow + shape</div><div style="padding:0 12px 8px">${L("--shadow-offset", "Off")}${L("--radius", "Rad")}</div>
        <div class="tw-sec">Grid</div><div style="padding:0 12px 8px">${L("--content", "Col")}${L("--gutter", "Gut")}</div>
        <div class="tw-sec">Space scale</div><div style="padding:0 12px 12px">${Object.keys(tokens).filter((n) => /^--sp-/.test(n)).map((n) => L(n, n.slice(5))).join("")}
        <p class="tw-note">Spacing tokens are defined for new work; most existing sections still use fixed values.</p></div>`;
    }
    footer(); highlight();
  }
  function footer() {
    const n = Object.keys(edits).length;
    el.querySelector(".tw-st").innerHTML = n ? `<b>${n}</b> edited${M.LOCAL ? "" : " · Save works when running locally"}` : "No edits";
    el.querySelector('[data-a="save"]').disabled = !n || !M.LOCAL;
  }
  function sync() { // update values in place (keeps focus/drag)
    el.querySelectorAll(".tw-p").forEach((p) => {
      const n = p.dataset.n, x = M.num(cur(n)), r = M.range(n, x?.u);
      const rg = p.querySelector("input[type=range]"), tx = p.querySelector("input[type=text]");
      if (x && r) [rg.min, rg.max, rg.step] = r;
      if (x && document.activeElement !== rg) rg.value = x.n;
      if (x && r) rg.style.setProperty("--f", ((x.n - r[0]) / (r[1] - r[0])) * 100 + "%");
      if (document.activeElement !== tx) tx.value = cur(n);
    });
    el.querySelectorAll(".tw-item").forEach((it) => { const s = M.TEXT.find((x) => x.id === it.dataset.s); it.classList.toggle("edited", [s.size, s.lh, s.ls].some((k) => k && k in edits)); it.querySelector(".tw-row small").textContent = M.num(live(s.size))?.n ?? ""; });
    el.querySelectorAll(".tw-sw").forEach((sw) => { const n = sw.querySelector("input").dataset.n; sw.classList.toggle("edited", n in edits); sw.querySelector("small").textContent = toHex(live(n)).toUpperCase(); });
    footer(); highlight();
  }
  function set(n, v) {
    v = String(v).trim();
    if (!v || v === tokens[n].def) delete edits[n]; else edits[n] = v;
    M.setEdits(edits); sync();
  }

  // ---- highlight the elements on the page that use the expanded text style
  let hl = [];
  function highlight() {
    hl.forEach((e) => e.classList.remove("tw-hl")); hl = [];
    document.querySelectorAll(".tw-hl-tag").forEach((t) => t.remove());
    if (!open || tab !== "type" || !expanded) return;
    const s = M.TEXT.find((x) => x.id === expanded); const size = parseFloat(live(s.size)); const fam = live(s.fam).split(",")[0].replace(/"/g, "").trim();
    const all = document.querySelectorAll("h1,h2,h3,h4,h5,h6,p,b,strong,span,a,li,blockquote,button,div,em,figcaption,label");
    for (const e of all) {
      if (el.contains(e) || e.closest(".dg, .dg-btn, .ab-toggle")) continue;
      if (![...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) continue;
      const cs = getComputedStyle(e);
      if (Math.abs(parseFloat(cs.fontSize) - size) > .5 || !cs.fontFamily.includes(fam)) continue;
      const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
      e.classList.add("tw-hl"); hl.push(e);
      if (hl.length > 60) break;
    }
  }

  function setOpen(v) {
    open = v; el.classList.toggle("open", v);
    try { localStorage.setItem(OPEN_KEY, v ? "1" : "0"); } catch (e) {}
    document.querySelector('.dg-btn [data-k="tweak"]')?.setAttribute("aria-pressed", String(v));
    if (v) render(); else { highlight(); setHover?.(null); }
  }

  el.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-t]"); if (t) { tab = t.dataset.t; render(); return; }
    const x = e.target.closest("[data-exp]"); if (x) { expanded = expanded === x.dataset.exp ? null : x.dataset.exp; render(); return; }
    if (e.target.closest("[data-close]")) { setOpen(false); return; }
    const a = e.target.closest("[data-a]"); if (!a) return;
    if (a.dataset.a === "reset") { edits = {}; M.setEdits(edits); render(); }
    if (a.dataset.a === "copy") { const c = M.css(edits); navigator.clipboard.writeText(c).then(() => { a.textContent = "Copied"; setTimeout(() => (a.textContent = "Copy CSS"), 1200); }, () => prompt("Copy:", c)); }
    if (a.dataset.a === "save") {
      a.textContent = "Saving…";
      try {
        await M.saveToFile(edits);
        const fresh = await M.load(); Object.assign(tokens, fresh);
        // tokens.css now holds these values: reload its stylesheet, then drop the overrides
        document.querySelectorAll('link[rel=stylesheet][href*="styles.css"]').forEach((l) => { const u = new URL(l.href); u.searchParams.set("t", Date.now()); l.href = u; });
        await new Promise((r) => setTimeout(r, 400));
        edits = {}; M.setEdits(edits); render(); a.textContent = "Saved ✓";
      } catch (err) { a.textContent = "Failed"; console.error(err); }
      setTimeout(() => (a.textContent = "Save"), 1500);
    }
  });
  el.addEventListener("input", (e) => {
    const n = e.target.dataset.n; if (!n) return;
    if (e.target.type === "range") { const u = M.num(cur(n))?.u ?? ""; set(n, (+e.target.value) + u); }
    else set(n, e.target.value);
  });
  el.addEventListener("keydown", (e) => {
    const t = e.target; if (t.type !== "text" || !t.dataset.n || !/^Arrow(Up|Down)$/.test(e.key)) return;
    const x = M.num(t.value), r = x && M.range(t.dataset.n, x.u); if (!x || !r) return;
    e.preventDefault(); const v = +(x.n + r[2] * (e.shiftKey ? 10 : 1) * (e.key === "ArrowUp" ? 1 : -1)).toFixed(3);
    t.value = v + x.u; set(t.dataset.n, t.value);
  });
  // drag a property label to scrub
  el.addEventListener("pointerdown", (e) => {
    const s = e.target.closest("[data-scrub]"); if (!s) return;
    const n = s.dataset.scrub, x0 = e.clientX, start = M.num(cur(n)), r = start && M.range(n, start.u); if (!start || !r) return;
    e.preventDefault(); s.setPointerCapture(e.pointerId);
    const move = (ev) => set(n, Math.min(r[1], Math.max(r[0], +(start.n + Math.round((ev.clientX - x0) / 2) * r[2]).toFixed(3))) + start.u);
    s.addEventListener("pointermove", move);
    s.addEventListener("pointerup", () => s.removeEventListener("pointermove", move), { once: true });
  });
  addEventListener("avoca:tokens", (e) => { edits = { ...e.detail }; if (open) sync(); });
  addEventListener("keydown", (e) => { if (e.shiftKey && e.code === "KeyT" && !e.target.closest?.("input, textarea, select, [contenteditable]")) setOpen(!open); });
  let st = 0; addEventListener("scroll", () => { clearTimeout(st); st = setTimeout(highlight, 150); }, { passive: true });

  // ---- inspect: click text on the page → its style opens here
  let inspecting = true, picked = null, hoverEl = null;
  const pxOf = (n) => { const x = M.num(live(n)); return !x ? NaN : x.u === "rem" ? x.n * 16 : x.n; };
  const famKey = (f) => f.split(",")[0].replace(/["']/g, "").trim();
  function matchStyle(cs) {
    const size = parseFloat(cs.fontSize), fam = famKey(cs.fontFamily);
    const hits = M.TEXT.filter((s) => Math.abs(pxOf(s.size) - size) < 0.6 && famKey(live(s.fam)) === fam);
    // same size in two styles (e.g. H5 and Body / Large): pick the one whose line height matches
    const lh = cs.lineHeight === "normal" ? NaN : parseFloat(cs.lineHeight) / size;
    hits.sort((a, b) => Math.abs((+live(a.lh) || 0) - lh) - Math.abs((+live(b.lh) || 0) - lh));
    return hits[0] || null;
  }
  function colorName(rgb) {
    const hex = toHex(rgb);
    const t = Object.values(tokens).find((t) => /^Color/.test(t.group) && /^#[0-9a-f]{6}$/i.test(live(t.name)) && toHex(live(t.name)) === hex);
    return t ? t.name.slice(2) : hex.toUpperCase();
  }
  function pickCard() {
    if (!picked) return "";
    const { el: pe, cs, style } = picked;
    const tag = pe.tagName.toLowerCase() + (pe.classList.length ? "." + [...pe.classList].filter((c) => !/^tw-/.test(c)).slice(0, 2).join(".") : "");
    return `<div class="tw-pick"><b>${esc(style ? style.id : "Selected text")}</b><dl>
      <dt>Element</dt><dd>${esc(tag)}</dd>
      <dt>Font</dt><dd>${esc(famKey(cs.fontFamily))} · ${cs.fontWeight}</dd>
      <dt>Size / LH</dt><dd>${Math.round(parseFloat(cs.fontSize) * 10) / 10}px / ${cs.lineHeight === "normal" ? "normal" : Math.round(parseFloat(cs.lineHeight)) + "px"}</dd>
      <dt>Tracking</dt><dd>${esc(cs.letterSpacing)}</dd>
      <dt>Color</dt><dd><i style="--c:${cs.color}"></i>${esc(colorName(cs.color))}</dd></dl>
      ${style ? "" : `<p class="warn">Not on a text style yet (fixed size). Tell Claude which style it should use.</p>`}</div>`;
  }
  function inspect(target) {
    const t = target.closest("h1,h2,h3,h4,h5,h6,p,li,a,button,label,blockquote,q,figcaption,span,b,strong,em,small,div") || target;
    const cs = getComputedStyle(t), style = matchStyle(cs);
    picked = { el: t, cs, style };
    tab = "type"; if (style) expanded = style.id;
    if (!open) setOpen(true); else render();
    if (style) body.querySelector(`[data-s="${CSS.escape(style.id)}"]`)?.scrollIntoView({ block: "nearest" });
    else body.scrollTop = 0;
  }
  const skip = (t) => !t || el.contains(t) || t.closest?.(".dg-btn, .ab-toggle, .dg");
  function setHover(t) { if (hoverEl) hoverEl.classList.remove("tw-hover"); hoverEl = t; if (t) t.classList.add("tw-hover"); }
  addEventListener("mouseover", (e) => {
    if (!(open && inspecting) && !e.altKey) return setHover(null);
    if (skip(e.target) || ![...e.target.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) return setHover(null);
    setHover(e.target);
  }, true);
  addEventListener("click", (e) => {
    if (skip(e.target)) return;
    if (!(open && inspecting) && !e.altKey) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    inspect(e.target);
  }, true);
  el.querySelector("[data-insp]").addEventListener("click", (e) => {
    inspecting = !inspecting; e.currentTarget.setAttribute("aria-pressed", String(inspecting)); if (!inspecting) setHover(null);
  });
  window.avocaTweak = { toggle: () => setOpen(!open), isOpen: () => open };
  setOpen(open);
})();
