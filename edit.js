/* Copy edit mode: open a data-driven page with ?edit (local server only), click any text, type, Save.
 * The page names its copy file in <meta name="avoca-copy">. Every string in that file is matched to the element that shows it;
 * Save posts {old, new, n} to /__copy, which swaps the n-th occurrence in the file and rebuilds the pages, then this reloads.
 * TBC placeholders: typing over one replaces the placeholder with real copy. */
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
    [data-ed].ed-dirty { outline: 2px solid var(--blue, #2f6fd1); background: color-mix(in srgb, var(--blue, #2f6fd1) 8%, transparent); }`;
  document.head.appendChild(css); document.body.appendChild(bar);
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

    const dirty = new Set();
    const render = () => say(`<b>Edit mode</b><span>${count} fields · click any outlined text</span>
      <button type="button" class="ghost" data-a="xray">X-ray${window.avocaXray?.on ? " on" : ""}</button><button type="button" class="ghost" data-a="exit">Exit</button><button type="button" data-a="save"${dirty.size ? "" : " disabled"}>Save${dirty.size ? ` (${dirty.size})` : ""}</button>`);
    render();
    root.addEventListener("input", (e) => { const el = e.target.closest("[data-ed]"); if (!el) return; const now = txt(el); el.classList.toggle("ed-dirty", now !== el._orig); now !== el._orig ? dirty.add(el) : dirty.delete(el); render(); });
    // editing, not navigating: links, accordions and buttons stay put while you type
    root.addEventListener("click", (e) => { if (e.target.closest("[data-ed]")) e.preventDefault(); }, true);
    root.addEventListener("keydown", (e) => { const el = e.target.closest("[data-ed]"); if (!el) return; e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); el.blur(); } if (e.key === " " && el.closest("summary")) { e.preventDefault(); document.execCommand("insertText", false, " "); } }, true);
    bar.addEventListener("click", async (e) => {
      const a = e.target.closest("button")?.dataset.a;
      if (a === "xray") { window.avocaXray?.toggle(); render(); return; }
      if (a === "exit") { const u = new URL(location.href); u.searchParams.delete("edit"); location.href = u; }
      if (a !== "save" || !dirty.size) return;
      say("<b>Saving…</b><span>rebuilding the page</span>");
      const edits = [...dirty].map((el) => ({ old: el._ed.old, n: el._ed.n, new: txt(el).trim().replace(/\s*\n+\s*/g, /<br/i.test(el._ed.old) ? "<br>" : " ") }));
      try {
        const r = await fetch("/__copy", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ file, edits }) });
        const j = await r.json(); if (!r.ok) throw new Error(j.error || r.status);
        location.reload();
      } catch (err) { say(`<b>Couldn't save</b><span>${String(err.message || err).slice(0, 120)} · is the page served by serve.py?</span>`); setTimeout(render, 5000); }
    });
  }).catch(() => say("<b>Edit mode</b><span>Couldn't load the copy file.</span>"));
})();
