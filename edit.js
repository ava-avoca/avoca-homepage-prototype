/* Copy edit mode: open a data-driven page with ?edit (local server only), click any text, type, Save.
 * The page names its copy file in <meta name="avoca-copy">. Every string in that file is matched to the element that shows it;
 * Save posts {old, new, n} to /__copy, which swaps the n-th occurrence in the file and rebuilds the pages, then this reloads.
 * TBC placeholders: typing over one replaces the placeholder with real copy.
 * Hidden sections (data-hidden) appear greyed out with a label so they can still be edited.
 * Delete: hover any outlined text and press the red trash can (or Cmd/Ctrl+Backspace while editing it); Save removes the item it belongs
 * to (a FAQ, a table row, a card, a link) from the copy file, or empties a lone field. Press it again (now an undo arrow) before saving to keep it. */
(() => {
  const _q = new URLSearchParams(location.search);
  if (!_q.has("edit") || _q.get("edit") === "0") return;
  const file = document.querySelector('meta[name="avoca-copy"]')?.content;
  const bar = document.createElement("div"); bar.className = "ed-bar";
  const css = document.createElement("style");
  css.textContent = `
    .ed-bar { position: fixed; z-index: 9999; left: 20px; bottom: 20px; display: flex; align-items: center; gap: 12px; padding: 10px 10px 10px 16px;
      font: 500 14px/1.2 var(--font-sans, system-ui); background: var(--navy, #13214f); color: var(--cream, #efe8dc); }
    .ed-bar b { font-weight: 600; } .ed-bar span { opacity: .7; }
    .ed-bar button { all: unset; cursor: pointer; padding: 9px 14px; background: var(--cream, #efe8dc); color: var(--navy, #13214f); }
    .ed-bar button.ghost { background: transparent; color: inherit; outline: 1px solid rgba(239,232,220,.35); }
    .ed-bar button:disabled { opacity: .4; cursor: default; }
    [data-ed] { outline: 1px dashed transparent; outline-offset: 3px; cursor: text; transition: outline-color .15s; }
    [data-ed]:hover { outline-color: color-mix(in srgb, var(--blue, #2f6fd1) 60%, transparent); }
    [data-ed]:focus { outline: 2px solid var(--blue, #2f6fd1); }
    [data-ed].ed-dirty { outline: 2px solid var(--blue, #2f6fd1); background: color-mix(in srgb, var(--blue, #2f6fd1) 8%, transparent); }
    [data-ed].ed-del { outline: 2px dashed #c62828 !important; background: color-mix(in srgb, #c62828 10%, transparent); text-decoration: line-through; opacity: .55; }
    .ed-x { position: fixed; z-index: 9998; display: none; width: 24px; height: 24px; place-items: center; padding: 0; border: 0; cursor: pointer;
      font: 600 15px/1 system-ui; background: #c62828; color: #fff; }
    .ed-x.on { display: grid; } .ed-x.undo { background: var(--navy, #13214f); }
    .ed-hidden { opacity: .4; filter: grayscale(1); position: relative; }
    .ed-hidden::before { content: "Hidden on the live page"; position: absolute; z-index: 5; top: 16px; left: 50%; transform: translateX(-50%); padding: 6px 12px;
      font: 600 12px/1 var(--font-sans, system-ui); letter-spacing: .04em; text-transform: uppercase; background: var(--navy, #13214f); color: var(--cream, #efe8dc); }`;
  document.head.appendChild(css); document.body.appendChild(bar);
  // sections hidden on the live page (data-hidden) show here, greyed out, so their copy can still be edited
  document.querySelectorAll("[data-hidden]").forEach((el) => { el.hidden = false; el.classList.add("ed-hidden"); });
  const say = (html) => (bar.innerHTML = html);
  if (!file) return say("<b>Edit mode</b><span>This page has no copy file yet.</span>");

  const txt = (el) => [...el.childNodes].map((n) => (n.nodeName === "BR" ? "\n" : n.nodeType === 3 ? n.nodeValue : n.nodeType === 1 && !/^(SVG|svg)$/.test(n.nodeName) ? txt(n) : "")).join("");
  const norm = (s) => String(s).replace(/\s+/g, "").toLowerCase();
  const shown = (v) => (v.startsWith("TBC") ? v.slice(4).trim() || "TBC" : v).replace(/<br\s*\/?>/gi, ""); // what the page renders
  fetch(file + "?t=" + Date.now()).then((r) => r.json()).then((data) => {
    // every string leaf in file order (skip notes, slugs, links and anchors)
    const leaves = [];
    const walk = (x, key) => {
      if (typeof x === "string") { if (!/^(_|slug$|href$)/.test(key || "") && !/^(https?:|#|[\w-]+\.html)/.test(x) && x.length > 1) leaves.push(x); return; }
      if (Array.isArray(x)) x.forEach((y) => walk(y, key)); else if (x && typeof x === "object") Object.entries(x).forEach(([k, y]) => walk(y, k));
    };
    walk(data);
    const seen = {}, pool = {}; // normalized shown text -> queue of {old, n}
    leaves.forEach((v) => { const n = (seen[v] = (seen[v] ?? -1) + 1); (pool[norm(shown(v))] ||= []).push({ old: v, n }); });

    // match deepest elements whose full text is one of those strings, in page order
    const root = document.querySelector("main") || document.body, els = [...root.querySelectorAll("*")];
    let count = 0;
    els.forEach((el) => {
      if (el.closest("[data-ed], .cp-crumb, .cp-menu") || /^(SCRIPT|STYLE|SVG|IMG|UL|OL|TABLE|TBODY|THEAD|TR|NAV|SECTION|DIV|MAIN|DETAILS)$/i.test(el.tagName)) return;
      const k = norm(el.textContent); const q = pool[k];
      if (!k || !q?.length || [...el.children].some((c) => norm(c.textContent) === k && !/^(BR|SVG|I)$/i.test(c.tagName))) return;
      const m = q.shift(); el.dataset.ed = ""; el._ed = m; el._orig = txt(el); count++;
      el.contentEditable = "plaintext-only";
    });

    const dirty = new Set(), doomed = new Set();
    const x = document.createElement("button"); x.type = "button"; x.className = "ed-x"; x.title = "Delete this item"; x.setAttribute("aria-label", "Delete this item");
    const TRASH = '<svg viewBox="0 0 256 256" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M216,48H176V40a24,24,0,0,0-24-24H104A24,24,0,0,0,80,40v8H40a8,8,0,0,0,0,16h8V208a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V64h8a8,8,0,0,0,0-16ZM112,168a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm48,0a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm0-120H96V40a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8Z"/></svg>', UNDO = '<svg viewBox="0 0 256 256" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M224,128a96,96,0,0,1-94.71,96H128A95.38,95.38,0,0,1,62.1,197.8a8,8,0,0,1,11-11.63A80,80,0,1,0,71.43,71.39a3.07,3.07,0,0,1-.26.25L60.63,81.29l17,17A8,8,0,0,1,72,112H24a8,8,0,0,1-8-8V56A8,8,0,0,1,29.66,50.3L49.31,70,60.25,60A96,96,0,0,1,224,128Z"/></svg>'; x.innerHTML = TRASH; document.body.appendChild(x);
    let target = null;
    const placeX = (el) => { target = el; if (!el) return x.classList.remove("on"); const r = el.getBoundingClientRect();
      Object.assign(x.style, { left: Math.min(innerWidth - 26, r.right + 4) + "px", top: Math.max(4, r.top - 11) + "px" });
      x.classList.toggle("undo", doomed.has(el)); x.innerHTML = doomed.has(el) ? UNDO : TRASH; x.title = doomed.has(el) ? "Keep this item" : "Delete this item"; x.setAttribute("aria-label", x.title); x.classList.add("on"); };
    const toggleDel = (el) => { doomed.has(el) ? doomed.delete(el) : doomed.add(el); el.classList.toggle("ed-del", doomed.has(el)); placeX(el); render(); };
    root.addEventListener("mouseover", (e) => { const el = e.target.closest("[data-ed]"); if (el) placeX(el); });
    root.addEventListener("focusin", (e) => { const el = e.target.closest("[data-ed]"); if (el) placeX(el); });
    addEventListener("scroll", () => target && placeX(target), { passive: true });
    x.addEventListener("mousedown", (e) => e.preventDefault());
    x.addEventListener("click", () => target && toggleDel(target));
    const render = () => say(`<b>Edit mode</b><span>${count} fields · click text to edit, trash to delete${doomed.size ? ` · ${doomed.size} to delete` : ""}</span>
      <button type="button" class="ghost" data-a="xray">X-ray${window.avocaXray?.on ? " on" : ""}</button><button type="button" class="ghost" data-a="exit">Exit</button><button type="button" data-a="save"${dirty.size + doomed.size ? "" : " disabled"}>Save${dirty.size + doomed.size ? ` (${dirty.size + doomed.size})` : ""}</button>`);
    render();
    root.addEventListener("input", (e) => { const el = e.target.closest("[data-ed]"); if (!el) return; const now = txt(el); el.classList.toggle("ed-dirty", now !== el._orig); now !== el._orig ? dirty.add(el) : dirty.delete(el); render(); });
    // editing, not navigating: links, accordions and buttons stay put while you type
    root.addEventListener("click", (e) => { if (e.target.closest("[data-ed]")) e.preventDefault(); }, true);
    root.addEventListener("keydown", (e) => { const el = e.target.closest("[data-ed]"); if (!el) return; e.stopPropagation(); if (e.key === "Backspace" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); toggleDel(el); return; } if (e.key === "Enter") { e.preventDefault(); el.blur(); } if (e.key === " " && el.closest("summary")) { e.preventDefault(); document.execCommand("insertText", false, " "); } }, true);
    bar.addEventListener("click", async (e) => {
      const a = e.target.closest("button")?.dataset.a;
      if (a === "xray") { window.avocaXray?.toggle(); render(); return; }
      if (a === "exit") { const u = new URL(location.href); u.searchParams.delete("edit"); location.href = u; }
      if (a !== "save" || !(dirty.size + doomed.size)) return;
      say("<b>Saving…</b><span>rebuilding the page</span>");
      const deletes = [...doomed].map((el) => ({ old: el._ed.old, n: el._ed.n }));
      const edits = [...dirty].filter((el) => !doomed.has(el)).map((el) => ({ old: el._ed.old, n: el._ed.n, new: txt(el).trim().replace(/\s*\n+\s*/g, /<br/i.test(el._ed.old) ? "<br>" : " ") }));
      try {
        const r = await fetch("/__copy", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ file, edits, deletes }) });
        const j = await r.json(); if (!r.ok) throw new Error(j.error || r.status);
        location.reload();
      } catch (err) { say(`<b>Couldn't save</b><span>${String(err.message || err).slice(0, 120)} · is the page served by serve.py?</span>`); setTimeout(render, 5000); }
    });
  }).catch(() => say("<b>Edit mode</b><span>Couldn't load the copy file.</span>"));
})();
