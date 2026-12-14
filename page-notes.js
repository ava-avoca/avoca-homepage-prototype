// (Dec 11) Review notes panel. Open any page with ?notes (remembered for the tab) to load notes/<page>.html.
// The notes are internal: on Vercel, middleware.js keeps notes/* behind the vault password, so the public never gets them.
(() => {
  const q = new URLSearchParams(location.search);
  if (q.has("notes")) sessionStorage.setItem("avNotes", q.get("notes") === "off" ? "" : "1");
  if (!sessionStorage.getItem("avNotes")) return;
  const page = document.querySelector('meta[name="avoca-page"]')?.content || (location.pathname.split("/").pop() || "index").replace(/\.html$/, "") || "index";
  fetch(`notes/${page}.html`, { credentials: "same-origin" }).then((r) => (r.ok ? r.text() : "")).then((t) => {
    if (!t.startsWith("<!--avoca-notes-->")) return; // missing, or the password page came back instead
    const css = document.createElement("style");
    css.textContent = `.pn{position:fixed;left:16px;bottom:16px;z-index:9999;font:500 14px/1.5 "Instrument Sans",sans-serif;color:var(--navy,#0f1e46)}
.pn-btn{display:flex;align-items:center;gap:8px;padding:10px 14px;background:var(--navy,#0f1e46);color:#fff;border:0;cursor:pointer;font:inherit}
.pn-btn b{display:grid;place-items:center;min-width:20px;height:20px;padding:0 4px;background:var(--blue,#0072ce);font-size:12px}
.pn-body{display:none;width:min(440px,calc(100vw - 32px));max-height:min(70vh,640px);overflow:auto;margin-bottom:8px;padding:24px;background:var(--cream-2,#f6f1e8);border:1px solid var(--navy,#0f1e46);box-shadow:6px 6px 0 var(--navy,#0f1e46)}
.pn.open .pn-body{display:block}
.pn h2{font:600 20px/1.2 "Instrument Sans",sans-serif;margin:0}.pn h3{font:600 15px/1.3 "Instrument Sans",sans-serif;margin:20px 0 8px}
.pn-meta{margin:4px 0 16px;color:#5b6478;font-size:13px}.pn ul{margin:0;padding-left:18px;display:grid;gap:10px}`;
    const box = document.createElement("aside");
    box.className = "pn"; box.setAttribute("aria-label", "Review notes");
    box.innerHTML = `<div class="pn-body">${t}</div><button type="button" class="pn-btn" aria-expanded="false">Review notes <b>${(t.match(/<li>/g) || []).length}</b></button>`;
    const btn = box.querySelector(".pn-btn");
    btn.addEventListener("click", () => btn.setAttribute("aria-expanded", String(box.classList.toggle("open"))));
    document.head.append(css); document.body.append(box);
  }).catch(() => {});
})();
