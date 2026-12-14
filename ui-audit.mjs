import { spawn } from "node:child_process";
import { readdirSync, writeFileSync, mkdirSync } from "node:fs";
// Button drift audit for the styles page (Components tab). Needs the local server on :5176.
// Usage: node ui-audit.mjs  → writes data/ui-audit.json (every visible button-like element on every page, grouped by shape)
// and assets/ui-audit/<id>.png, a 2x shot of one real instance of each shape (local only: *.png is vercelignored).
import { mkdtempSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, dirname } from "node:path"; import { fileURLToPath } from "node:url";
const ROOT = dirname(fileURLToPath(import.meta.url)), OUT = join(ROOT, "data/ui-audit.json");
const pages = readdirSync(ROOT).filter((f) => f.endsWith(".html") && !/^(styles|site-index|press-kit)\.html$/.test(f) && !/^google/.test(f));
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--remote-debugging-port=9337", "--window-size=1440,900", "--user-data-dir=" + mkdtempSync(join(tmpdir(), "uia-")), "--autoplay-policy=user-gesture-required", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let tabs; for (let i = 0; i < 40; i++) { try { tabs = await (await fetch("http://127.0.0.1:9337/json")).json(); break; } catch { await sleep(250); } }
const ws = new WebSocket(tabs.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = {};
ws.addEventListener("message", (m) => { const d = JSON.parse(m.data); if (pend[d.id]) { pend[d.id](d); delete pend[d.id]; } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
const EXPR = `(() => { const out = [];
  const tr = (c) => !c || c === "rgba(0, 0, 0, 0)" || c === "transparent";
  document.querySelectorAll("a, button, input[type=submit]").forEach((e, i) => {
    if (e.closest(".nav-mega, .m-menu, footer, .ft, [hidden]")) return;
    const r = e.getBoundingClientRect(); if (r.width < 40 || r.height < 26 || r.height > 90 || r.width > 520) return;
    const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden") return;
    const bw = parseFloat(s.borderTopWidth) || 0, hasBg = !tr(s.backgroundColor), hasBd = bw > 0 && !tr(s.borderTopColor) && s.borderTopStyle !== "none";
    if (!hasBg && !hasBd) return;
    const txt = (e.innerText || e.value || "").trim().replace(/\\s+/g, " "); if (!txt || txt.length > 40) return;
    const lab = e.querySelector(".btn-label") || e, ls = getComputedStyle(lab);
    const cls = e.classList.contains("btn") ? ".btn[" + [e.dataset.variant, e.dataset.tone || "", e.dataset.size || ""].join("/") + "]" : (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\\s+/).slice(0, 2).join(".") : e.tagName.toLowerCase());
    out.push({ i, cls, txt, h: Math.round(r.height), px: Math.round(parseFloat(s.paddingLeft)), fs: parseFloat(ls.fontSize), fw: ls.fontWeight, ff: ls.fontFamily.split(",")[0].replace(/"/g, ""), rad: s.borderTopLeftRadius, bg: s.backgroundColor, fg: ls.color, bd: hasBd ? s.borderTopWidth + " " + s.borderTopColor : "", tt: ls.textTransform, ls: ls.letterSpacing });
  }); return out; })()`;
const all = {};
for (const p of pages) {
  await send("Page.navigate", { url: "http://localhost:5176/" + p }); await sleep(1600);
  const r = await send("Runtime.evaluate", { expression: EXPR, returnByValue: true });
  all[p] = r.result.result?.value || [];
}
// group by visible shape: height, side padding, font size/weight/family, corner radius, case, outlined
const CANON = { 36: "sm", 44: "md", 56: "lg" }, groups = {};
for (const [page, els] of Object.entries(all)) for (const e of els) {
  const k = [e.h, e.px, e.fs, e.fw, e.ff, e.rad, e.tt, e.bd ? 1 : 0].join("|");
  const g = groups[k] ||= { id: "s" + [...k].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36), h: e.h, px: e.px, fs: e.fs, fw: e.fw, ff: e.ff, rad: e.rad, tt: e.tt, outlined: !!e.bd, n: 0, pages: {}, cls: {}, txt: {}, sample: { page, i: e.i } };
  g.n++; g.pages[page] = 1; g.cls[e.cls] = (g.cls[e.cls] || 0) + 1; g.txt[e.txt] = 1;
  (g.where ||= []).push({ page, i: e.i, txt: e.txt }); // every instance, for the "see it live" links
}
const shapes = Object.values(groups).map((g) => {
  const isBtn = Object.keys(g.cls).every((c) => c.startsWith(".btn["));
  const size = CANON[g.h]; const canon = !!(isBtn && size && g.rad === "0px" && g.tt === "none");
  return { ...g, pages: Object.keys(g.pages), txt: Object.keys(g.txt).slice(0, 4), size: size || null, canon, isBtn };
}).sort((a, b) => b.n - a.n);
// one real instance of each shape, shot in place (2x, with a little of its ground around it)
const SHOTS = join(ROOT, "assets/ui-audit"); mkdirSync(SHOTS, { recursive: true });
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
for (const g of shapes) {
  await send("Page.navigate", { url: "http://localhost:5176/" + g.sample.page }); await sleep(1600);
  const r = (await send("Runtime.evaluate", { returnByValue: true, expression: `(() => { const e = document.querySelectorAll("a, button, input[type=submit]")[${g.sample.i}]; if (!e) return null;
    e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, vx: r.left + r.width / 2, vy: r.top + r.height / 2 }; })()` })).result.result?.value;
  if (!r) continue; await sleep(1500); // let scroll reveals finish
  // shown only on hover (tags on photo tiles): hover it, so the shot shows the button and not the photo
  const hidden = (await send("Runtime.evaluate", { returnByValue: true, expression: `(() => { let o = 1; for (let e = document.querySelectorAll("a, button, input[type=submit]")[${g.sample.i}]; e && e.nodeType === 1; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o < .5; })()` })).result.result?.value;
  if (hidden) { await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: r.vx, y: r.vy }); await sleep(800); }
  const P = 16, shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false, clip: { x: Math.max(0, r.x - P), y: Math.max(0, r.y - P), width: r.w + P * 2, height: r.h + P * 2, scale: 1 } });
  if (shot.result?.data) { writeFileSync(join(SHOTS, g.id + ".png"), Buffer.from(shot.result.data, "base64")); g.shot = "assets/ui-audit/" + g.id + ".png"; }
}
writeFileSync(OUT, JSON.stringify({ at: new Date().toISOString().slice(0, 10), pages: Object.keys(all).length, shapes }, null, 1)); ws.close(); chrome.kill(); console.log(pages.length, "pages");
