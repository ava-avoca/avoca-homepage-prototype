/* styles.html: a Figma/Framer-style variables browser for tokens.css.
 * Left: collections. Center: visual canvas (swatches, text styles, spacing, layout, effects, motion).
 * Right: inspector for the selected variable (color picker + alpha, drag-to-scrub numbers).
 * Edits apply to every page in this browser (tokens-live.js) and export as CSS to paste into tokens.css. */
(async () => {
  const root = document.getElementById("sgRoot");
  if (!root) return;
  const KEY = window.avocaTokens?.KEY || "avoca-tokens";
  const src = await fetch("tokens.css?" + Date.now()).then((r) => r.text());

  // ---------- parse tokens.css ----------
  const tokens = {}; let group = "";
  src.split("\n").forEach((line) => {
    const h = line.match(/\/\*\s*-+\s*(.+?)\s*-+\s*\*\//);
    if (h) { group = h[1]; return; }
    if (!group) return;
    const note = (line.match(/\/\*\s*(.+?)\s*\*\//) || [])[1] || "";
    for (const m of line.replace(/\/\*.*?\*\//g, "").matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g))
      tokens[m[1]] = { name: m[1], def: m[2].trim(), note, group };
  });
  const T = Object.values(tokens);
  const inGroup = (re) => T.filter((t) => re.test(t.group));

  // composite text styles (Figma "text styles") built from the type tokens
  const TEXT = window.AvocaTokenModel.TEXT; // shared with the Tweak panel
  const COLLECTIONS = [
    { id: "color", label: "Color", icon: "◐", items: () => inGroup(/^Color/) },
    { id: "type", label: "Typography", icon: "Aa", items: () => TEXT },
    { id: "font", label: "Fonts", icon: "Ag", items: () => inGroup(/families|scale/).filter((t) => !t.name.startsWith("--fs-")) },
    { id: "space", label: "Spacing", icon: "↔", items: () => inGroup(/^Space/) },
    { id: "layout", label: "Layout", icon: "▥", items: () => inGroup(/^Layout/) },
    { id: "effects", label: "Effects", icon: "◫", items: () => inGroup(/^Shape/).filter((t) => t.name !== "--shadow-hard") }, // shadow-hard is derived from shadow-offset
    { id: "motion", label: "Motion", icon: "∿", items: () => inGroup(/^Motion/) },
    { id: "comp", label: "Components", icon: "❖", items: () => [] },
  ];

  // ---------- state ----------
  let edits = {}; try { edits = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
  let col = (location.hash.slice(1) && COLLECTIONS.find((c) => c.id === location.hash.slice(1))?.id) || "color";
  let sel = null, view = "grid", q = "";
  const cur = (n) => edits[n] ?? tokens[n]?.def ?? "";
  const live = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || cur(n);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const short = (n) => (n === "--shadow-offset" ? "shadow" : n.replace(/^--/, ""));
  const alias = (n) => (cur(n).match(/^var\((--[\w-]+)\)$/) || [])[1];
  const probe = document.createElement("i"); probe.style.display = "none"; document.body.appendChild(probe);
  function rgba(v) { probe.style.color = ""; probe.style.color = v; const m = getComputedStyle(probe).color.match(/[\d.]+/g) || [0, 0, 0]; return { r: +m[0], g: +m[1], b: +m[2], a: m[3] == null ? 1 : +m[3] }; }
  const hex = ({ r, g, b }) => "#" + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
  // brand name from the token's note ("Avoca Blue: actions, links…"), so the cards read like the press kit
  const brandName = (t) => (t.note.match(/^([A-Z][\w ]{0,24}?):/) || [])[1] || "";
  const cmyk = ({ r, g, b }) => { r /= 255; g /= 255; b /= 255; const k = 1 - Math.max(r, g, b); if (k >= 1) return "0, 0, 0, 100"; return [(1 - r - k) / (1 - k), (1 - g - k) / (1 - k), (1 - b - k) / (1 - k), k].map((v) => Math.round(v * 100)).join(", "); };
  // filled colour card, like the press kit swatches: the card is the colour, type sits on it
  function colorCard(t) {
    const v = live(t.name), c = rgba(v), nm = brandName(t) || short(t.name), al = alias(t.name);
    const o = { r: c.r * c.a + 255 * (1 - c.a), g: c.g * c.a + 255 * (1 - c.a), b: c.b * c.a + 255 * (1 - c.a) }; // as seen on white
    const lum = (0.2126 * o.r + 0.7152 * o.g + 0.0722 * o.b) / 255, light = lum > 0.6;
    const codes = c.a < 1
      ? `<span class="sg-codes"><span><i>HEX</i>${hex(c).toUpperCase()}</span><span><i>Opacity</i>${Math.round(c.a * 100)}%</span><span><i>Of</i>Navy</span></span>`
      : `<span class="sg-codes"><span><i>HEX</i>${hex(c).toUpperCase()}</span><span><i>RGB</i>${[c.r, c.g, c.b].map(Math.round).join(", ")}</span><span><i>CMYK</i>${cmyk(c)}</span></span>`;
    const same = al ? brandName(tokens[al] || { note: "" }) || short(al) : "";
    return card(t, `<span class="sg-cc-hd"><span class="sg-brand">${esc(nm)}</span><span class="sg-nm">--${short(t.name)}</span></span>${same ? `<span class="sg-same">Same as ${esc(same)}</span>` : ""}${codes}`,
      `sg-cc ${light ? "is-light" : ""} ${t.name === "--blue" ? "is-lead" : ""}`, `--c:var(${t.name})`);
  }
  const colorLabel = (v) => { const c = rgba(v); return hex(c).toUpperCase() + (c.a < 1 ? ` · ${Math.round(c.a * 100)}%` : ""); };
  const num = (v) => { const m = String(v).trim().match(/^(-?[\d.]+)(px|rem|em|ms|s|%)?$/); return m ? { n: +m[1], u: m[2] || "" } : null; };
  const stepOf = (u) => (u === "px" ? 1 : u === "rem" ? 0.0625 : u === "em" ? 0.005 : u === "" ? 0.01 : 1);
  const round = (x, u) => +x.toFixed(u === "px" ? 0 : 4);
  const pxv = (n) => { const x = num(live(n)); return x ? `${x.n}${x.u === "px" ? "" : x.u}` : live(n); };

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(edits)); } catch (e) {}
    window.avocaTokens?.apply();
    const n = Object.keys(edits).length;
    root.querySelector(".sg-edits").innerHTML = n ? `<b>${n}</b> edited` : "No edits";
    root.querySelector(".sg-foot").classList.toggle("dirty", n > 0);
    const sv = root.querySelector('[data-a="save"]'); sv.disabled = !n || !window.AvocaTokenModel.LOCAL; sv.title = window.AvocaTokenModel.LOCAL ? "Write these values into tokens.css" : "Only works when running locally";
  }
  let raf = 0;
  function set(n, v) {
    v = String(v).trim();
    if (!v || v === tokens[n].def) delete edits[n]; else edits[n] = v;
    save();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { renderCanvas(); renderSide(); syncInspector(); });
  }

  // ---------- shell ----------
  root.innerHTML = `
    <aside class="sg-side">
      <div class="sg-side-h">Collections</div>
      <nav class="sg-cols"></nav>
      <div class="sg-foot"><span class="sg-edits"></span><button type="button" data-a="save" class="wide">Save to tokens.css</button><button type="button" data-a="copy">Copy CSS</button><button type="button" data-a="reset">Reset all</button></div>
    </aside>
    <section class="sg-center">
      <header class="sg-top"><div><h1 class="sg-title"></h1><span class="sg-sub"></span></div>
        <div class="sg-tools"><input class="sg-search" type="search" placeholder="Search" aria-label="Search variables" />
          <div class="sg-seg" role="group" aria-label="View"><button type="button" data-v="grid" title="Grid">▦</button><button type="button" data-v="list" title="List">☰</button></div></div></header>
      <div class="sg-canvas"></div>
    </section>
    <aside class="sg-insp"></aside>`;
  const $ = (s) => root.querySelector(s);

  function renderSide() {
    $(".sg-cols").innerHTML = COLLECTIONS.map((c) => {
      const items = c.items(); const ed = items.filter((t) => (t.name ? t.name in edits : [t.size, t.lh, t.ls, t.fam].some((k) => k && k in edits))).length;
      return `<button type="button" class="${c.id === col ? "on" : ""}" data-col="${c.id}"><i>${c.icon}</i><span>${c.label}</span>${ed ? `<em class="dot"></em>` : ""}<small>${items.length || ""}</small></button>`;
    }).join("");
  }

  // ---------- canvas renderers ----------
  const card = (t, inner, cls = "", style = "") => `<button type="button" class="sg-card ${cls} ${sel === t.name ? "sel" : ""} ${t.name in edits ? "edited" : ""}"${style ? ` style="${style}"` : ""} data-sel="${t.name}">${inner}</button>`;
  const meta = (t, val) => `<span class="sg-nm">${short(t.name)}</span><span class="sg-val">${val}</span>${alias(t.name) ? `<span class="sg-alias">→ ${short(alias(t.name))}</span>` : ""}`;

  function colorCanvas(items) {
    const groups = [...new Set(items.map((t) => t.group))];
    return groups.map((g) => {
      const ts = items.filter((t) => t.group === g);
      if (view === "list") return `<div class="sg-sec">${esc(g.replace(/^Color:\s*/, ""))}</div><div class="sg-table">${ts.map((t) =>
        `<button type="button" class="sg-tr ${sel === t.name ? "sel" : ""} ${t.name in edits ? "edited" : ""}" data-sel="${t.name}"><span class="sg-chip" style="--c:var(${t.name})"></span><span class="sg-nm">${short(t.name)}</span><span class="sg-val">${alias(t.name) ? `<span class="sg-alias">${short(alias(t.name))}</span>` : colorLabel(live(t.name))}</span><span class="sg-note">${esc(t.note)}</span></button>`).join("")}</div>`;
      return `<div class="sg-sec">${esc(g.replace(/^Color:\s*/, ""))}</div><div class="sg-grid sw cc" style="--n:${ts.filter((t) => t.name !== "--blue").length}">${ts.map((t) =>
        colorCard(t)).join("")}</div>`;
    }).join("");
  }
  function typeCanvas(items) {
    return `<div class="sg-sec">Text styles</div><div class="sg-styles">${items.map((s) => {
      const st = `font-family:var(${s.fam});font-size:var(${s.size});line-height:var(${s.lh});${s.ls ? `letter-spacing:var(${s.ls});` : ""}${s.upper ? "text-transform:uppercase;" : ""}${s.fam === "--font-sans" ? "font-weight:500;" : "font-weight:400;"}`;
      const famName = live(s.fam).split(",")[0].replace(/"/g, "");
      const lh = num(live(s.lh)); const ls = s.ls ? num(live(s.ls)) : null;
      const edited = [s.size, s.lh, s.ls, s.fam].some((k) => k && k in edits);
      return `<button type="button" class="sg-ts ${sel === s.id ? "sel" : ""} ${edited ? "edited" : ""}" data-sel="${s.id}">
        <span class="sg-ag" style="font-family:var(${s.fam});${s.upper ? "text-transform:uppercase;" : ""}">Ag</span>
        <span class="sg-ts-meta"><span class="sg-nm">${s.id}</span><span class="sg-val">${famName} · ${pxv(s.size)}/${lh ? Math.round(lh.n * 100) + "%" : "auto"}${ls ? ` · ${Math.round(ls.n * 100)}%` : ""}${s.upper ? " · Upper" : ""}</span><span class="sg-note">${s.use}</span></span>
        <span class="sg-spec" style="${st}">${s.sample}</span></button>`;
    }).join("")}</div>`;
  }
  function fontCanvas(items) {
    const fams = items.filter((t) => t.name.startsWith("--font")), rest = items.filter((t) => !t.name.startsWith("--font"));
    return `<div class="sg-sec">Families</div><div class="sg-grid fonts">${fams.map((t) => card(t,
      `<span class="sg-font" style="font-family:var(${t.name});${t.name === "--font-display" ? "text-transform:uppercase;" : ""}${t.name === "--font-sans" ? "font-weight:500" : ""}">Aa</span><span class="sg-glyphs" style="font-family:var(${t.name});${t.name === "--font-sans" ? "font-weight:500" : ""}">ABCDEFGHIJKLM<br>abcdefghijklm<br>0123456789 $%&</span><span class="sg-cap">${meta(t, esc(live(t.name).split(",")[0].replace(/"/g, "")))}</span>`)).join("")}</div>
      <div class="sg-sec">Weight, line height, tracking</div><div class="sg-grid nums">${rest.map((t) => card(t, `<span class="sg-big">${esc(live(t.name))}</span><span class="sg-cap">${meta(t, esc(t.note || ""))}</span>`)).join("")}</div>`;
  }
  function spaceCanvas(items) {
    if (view === "grid") return `<div class="sg-sec">Scale</div><div class="sg-grid space">${items.map((t) => card(t,
      `<span class="sg-sq-wrap"><span class="sg-sq" style="width:var(${t.name});height:var(${t.name})"></span></span><span class="sg-cap">${meta(t, pxv(t.name))}</span>`)).join("")}</div>`;
    return `<div class="sg-sec">Scale</div><div class="sg-table">${items.map((t) =>
      `<button type="button" class="sg-tr ${sel === t.name ? "sel" : ""} ${t.name in edits ? "edited" : ""}" data-sel="${t.name}"><span class="sg-nm">${short(t.name)}</span><span class="sg-val">${pxv(t.name)}</span><span class="sg-bar" style="width:var(${t.name})"></span></button>`).join("")}</div>`;
  }
  function layoutCanvas(items) {
    return `<div class="sg-sec">Frame · 1728</div>
      <div class="sg-frame"><div class="sg-rails"><div class="sg-content">${"<i></i>".repeat(12)}</div></div>
        <span class="sg-lab l1">rails ${esc(tokens["--fw"].def.match(/\d+px/)?.[0] || "")}</span><span class="sg-lab l2">content ${pxv("--content")}</span><span class="sg-lab l3">12 col · ${pxv("--gutter")} gutter</span></div>
      <div class="sg-sec">Variables</div><div class="sg-grid nums">${items.map((t) => card(t, `<span class="sg-big">${esc(t.name === "--fw" ? "1488" : pxv(t.name))}</span><span class="sg-cap">${meta(t, esc(t.note || ""))}</span>`)).join("")}</div>`;
  }
  function effectsCanvas(items) {
    return `<div class="sg-sec">Effects</div><div class="sg-grid fx">${items.map((t) => {
      const pv = t.name === "--stripes" ? `<span class="sg-fx-stripe"></span>` : t.name === "--radius" ? `<span class="sg-fx-box" style="border-radius:var(--radius)"></span>` : `<span class="sg-fx-box" style="box-shadow:var(--shadow-hard)"></span>`;
      const val = t.name === "--shadow-offset" ? `${pxv(t.name)}px offset · no blur · navy` : t.name === "--stripes" ? "amber · orange · navy · blue, equal bands" : esc(t.note || cur(t.name));
      return card(t, `<span class="sg-fx">${pv}</span><span class="sg-cap">${meta(t, val)}</span>`);
    }).join("")}</div>`;
  }
  function curve(v) {
    const m = (v.match(/cubic-bezier\(([^)]+)\)/) || [])[1]; if (!m) return "";
    const [x1, y1, x2, y2] = m.split(",").map(Number); const P = (x, y) => `${8 + x * 104},${112 - y * 96}`;
    return `<svg viewBox="0 0 120 128" class="sg-curve"><path d="M8 112H112M8 16V112" class="ax"/><path d="M${P(0, 0)} L${P(x1, y1)} M${P(1, 1)} L${P(x2, y2)}" class="hd"/><path d="M${P(0, 0)} C${P(x1, y1)} ${P(x2, y2)} ${P(1, 1)}" class="cv"/><circle cx="${P(x1, y1).split(",")[0]}" cy="${P(x1, y1).split(",")[1]}" r="3"/><circle cx="${P(x2, y2).split(",")[0]}" cy="${P(x2, y2).split(",")[1]}" r="3"/></svg>`;
  }
  function motionCanvas(items) {
    return `<div class="sg-sec">Easing · hover to play</div><div class="sg-grid motion">${items.map((t) => card(t,
      `<span class="sg-mo">${curve(live(t.name))}<span class="sg-track"><i style="transition-timing-function:var(${t.name})"></i></span></span><span class="sg-cap">${meta(t, esc(live(t.name).replace("cubic-bezier", "")))}</span>`)).join("")}</div>`;
  }
  function compCanvas() {
    // (Dec 13) the two CTA button components, then the drift audit (data/ui-audit.json, written by `node ui-audit.mjs`)
    const AR = '<span class="btn-blk" aria-hidden="true"><svg class="btn-blk-ar" viewBox="0 0 17 17"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></span>';
    const cta = (tone, label, size, inside) => `<a class="btn" href="#" data-variant="block"${inside ? ' data-blk="in" data-blk-lock' : ""} data-tone="${tone}"${size ? ` data-size="${size}"` : ""} onclick="return false"><span class="btn-label">${label}</span>${AR}</a>`;
    const code = (s) => `<code class="sg-code">${esc(s)}</code>`;
    const TYPES = [
      ["Block · out", false, "The main CTA. At rest a plain fill; on hover a square of the button's height grows out of the right edge with the arrow. Needs room on its right.", '<a class="btn" data-variant="block" data-tone="navy">Book a Demo</a>'],
      ["Block · in", true, "Same component, for buttons with no room on their right (full-width, viewport edge, inside a card): the square grows inside, over the right end, and the label steps left.", '<a class="btn" data-variant="block" data-blk="in" data-blk-lock data-tone="cream">Talk to Tucker</a>'],
    ];
    const types = `<div class="sg-sec">Buttons · the two CTA types · hover to play</div><div class="sg-comps two">${TYPES.map(([name, inside, how, mk]) =>
      `<div class="sg-c"><span class="sg-k">${name}</span><span class="sg-bt">${["navy", "blue", "cream"].map((t) => cta(t, "Book a Demo", "", inside)).join("")}</span>
       <span class="sg-bt sg-dark" data-ground="dark">${cta("cream", "Talk to Tucker", "lg", inside)}</span><span class="sg-how">${how}</span>${code(mk)}</div>`).join("")}
      <div class="sg-c"><span class="sg-k">Sizes · sm 36 / md 44 / lg 56</span><span class="sg-bt">${["sm", "", "lg"].map((z) => cta("navy", z === "sm" ? "Small" : z ? "Large" : "Medium", z, false)).join("")}</span><span class="sg-how">Three heights only. Anything else on the site is drift (see below).</span></div>
      <div class="sg-c"><span class="sg-k">Plain · site controls</span><span class="sg-bt"><a class="btn" href="#" data-variant="shift" data-plain data-tone="navy" onclick="return false"><span class="btn-label">Load more</span></a><a class="btn" href="#" data-variant="shift" data-plain data-tone="cream" onclick="return false"><span class="btn-label">Play episode</span></a></span><span class="sg-how">Not a move to another page: a plain hue change, no arrow. btn.js sets this automatically.</span></div></div>
      <div class="sg-sec">Drift · every button-like element on every page <span class="sg-audit-at"></span></div><div class="sg-drift" id="sgDrift"><p class="sg-how">Loading…</p></div>`;
    queueMicrotask(loadDrift);
    return types;
  }
  let drift = null;
  // (Dec 13) drift as a grid of real buttons: each shape gets Keep or Merge (into sm / md / lg); the bar at the bottom sends the
  // choices to the local server (POST /__decide → data/ui-decisions.json), which Claude watches. Off the local server it copies them instead.
  const DKEY = "avoca-ui-decisions";
  let picks = {}; try { picks = JSON.parse(localStorage.getItem(DKEY) || "{}"); } catch (e) {}
  const SIZES = { sm: 36, md: 44, lg: 56 };
  const nearest = (h) => Object.keys(SIZES).reduce((a, b) => (Math.abs(SIZES[b] - h) < Math.abs(SIZES[a] - h) ? b : a));
  function loadDrift() {
    const el = document.getElementById("sgDrift"); if (!el) return;
    const why = (s) => [!s.isBtn && "not the .btn component", !s.size && `${s.h}px tall (sizes are 36 / 44 / 56)`, s.rad !== "0px" && `rounded ${s.rad}`, s.tt === "uppercase" && "all caps", s.fw !== "500" && `weight ${s.fw}`].filter(Boolean);
    const paint = (d) => {
      const at = root.querySelector(".sg-audit-at"); if (at) at.textContent = `· ${d.pages} pages · measured ${d.at} at 1440px`;
      const off = d.shapes.filter((s) => !s.canon), n = (a) => a.reduce((t, s) => t + s.n, 0);
      el.innerHTML = `<p class="sg-drift-sum"><b>${d.shapes.length}</b> different button shapes in use; <b>${d.shapes.length - off.length}</b> match the system. <b>${n(off)}</b> of ${n(d.shapes)} buttons drift. Pick <b>Keep</b> or <b>Merge</b> on each, then send.</p>
        <div class="sg-dgrid">${d.shapes.map((s) => { const p = picks[s.id] || {}, into = p.into || s.size || nearest(s.h);
          return `<div class="sg-dc ${s.canon ? "ok" : "off"} ${p.action ? "picked" : ""}" data-id="${s.id}">
            <div class="sg-dc-shot">${s.shot ? `<img src="${s.shot}?${d.at}" alt="" loading="lazy">` : ""}</div>
            <div class="sg-dc-b"><div class="sg-dc-top"><b>${s.n}</b> uses · ${s.pages.length} page${s.pages.length > 1 ? "s" : ""}<span class="sg-dc-tag">${s.canon ? `✓ system · ${s.size}` : "drift"}</span></div>
              <div class="sg-dc-spec">${s.h}px · pad ${s.px} · ${s.fs}px / ${s.fw}${s.outlined ? " · outlined" : ""}${s.rad !== "0px" ? " · r" + s.rad : ""}${s.tt === "uppercase" ? " · caps" : ""}</div>
              <div class="sg-dc-cls">${Object.keys(s.cls).slice(0, 3).map((c) => `<code>${esc(c)}</code>`).join(" ")}</div>
              ${s.canon ? "" : `<div class="sg-dc-why">${esc(why(s).join(" · "))}</div>`}
              <div class="sg-dc-pg" title="${esc(s.pages.join(", "))}">${esc(s.txt.slice(0, 2).join(", "))} · ${esc(s.pages.slice(0, 3).map((x) => x.replace(".html", "")).join(", "))}${s.pages.length > 3 ? ` +${s.pages.length - 3}` : ""}</div>
              ${(() => { const w = s.where || (s.sample ? [{ ...s.sample, txt: s.txt[0] }] : []), href = (x) => `${x.page}?uia=${x.i}&t=${encodeURIComponent(x.txt || "")}`;
                return w.length ? `<div class="sg-dc-live"><a href="${href(w[0])}" target="_blank" rel="noopener">See it live ↗</a>${w.length > 1 ? `<details><summary>All ${w.length}</summary><ul>${w.map((x) => `<li><a href="${href(x)}" target="_blank" rel="noopener">${esc(x.page.replace(".html", ""))} · ${esc(x.txt || "")}</a></li>`).join("")}</ul></details>` : ""}</div>` : ""; })()}
              <div class="sg-dc-act" role="group" aria-label="Decision">
                <button type="button" data-act="keep" class="${p.action === "keep" ? "on" : ""}">Keep</button>
                <button type="button" data-act="merge" class="${p.action === "merge" ? "on" : ""}">Merge into</button>
                <span class="sg-dc-into">${Object.keys(SIZES).map((z) => `<button type="button" data-into="${z}" class="${into === z ? "on" : ""}">${z}</button>`).join("")}</span>
              </div></div></div>`; }).join("")}</div>`;
      bar();
    };
    el.onclick = (e) => {
      const c = e.target.closest(".sg-dc"); if (!c) return; const id = c.dataset.id, s = drift.shapes.find((x) => x.id === id);
      const p = picks[id] || {}; p.into = p.into || s.size || nearest(s.h);
      const a = e.target.closest("[data-act]"), z = e.target.closest("[data-into]");
      if (a) { p.action = p.action === a.dataset.act ? undefined : a.dataset.act; }
      if (z) { p.into = z.dataset.into; p.action = "merge"; }
      if (p.action) picks[id] = p; else delete picks[id];
      try { localStorage.setItem(DKEY, JSON.stringify(picks)); } catch (err) {}
      paint(drift);
    };
    if (drift) return paint(drift);
    fetch("data/ui-audit.json?" + Date.now()).then((r) => r.json()).then((d) => { drift = d; paint(d); }).catch(() => { el.innerHTML = '<p class="sg-how">No audit yet: run <code>node ui-audit.mjs</code> with the local server up.</p>'; });
  }
  function bar() {
    let b = document.getElementById("sgDecide");
    const list = Object.entries(picks).map(([id, p]) => ({ id, ...p, shape: drift.shapes.find((s) => s.id === id) })).filter((x) => x.shape);
    if (!list.length || col !== "comp") { if (b) b.remove(); return; }
    if (!b) { b = document.createElement("div"); b.id = "sgDecide"; b.className = "sg-decide"; document.body.appendChild(b); }
    const k = list.filter((x) => x.action === "keep").length, m = list.length - k;
    b.innerHTML = `<span><b>${list.length}</b> of ${drift.shapes.length} decided · ${k} keep · ${m} merge</span><span class="sg-decide-msg"></span>
      <button type="button" data-d="clear">Clear</button><button type="button" data-d="send" class="go">Send to Claude</button>`;
    b.onclick = async (e) => {
      const t = e.target.closest("[data-d]"); if (!t) return;
      if (t.dataset.d === "clear") { picks = {}; try { localStorage.removeItem(DKEY); } catch (err) {} return paint2(); }
      const payload = { at: new Date().toISOString(), audit: drift.at, decisions: list.map((x) => ({ id: x.id, action: x.action, into: x.action === "merge" ? x.into : null,
        shape: `${x.shape.h}px pad ${x.shape.px} ${x.shape.fs}/${x.shape.fw}${x.shape.outlined ? " outlined" : ""}${x.shape.rad !== "0px" ? " r" + x.shape.rad : ""}`, from: Object.keys(x.shape.cls), pages: x.shape.pages, uses: x.shape.n })) };
      const msg = b.querySelector(".sg-decide-msg");
      try { const r = await fetch("/__decide", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }); if (!r.ok) throw 0; msg.textContent = "Sent. Claude has it."; }
      catch (err) { const txt = "Button drift decisions:\n" + payload.decisions.map((x) => `- ${x.action === "keep" ? "KEEP" : "MERGE into " + x.into}: ${x.shape} (${x.from.join(", ")}) · ${x.uses} uses`).join("\n");
        try { await navigator.clipboard.writeText(txt); msg.textContent = "Not on the local server: copied, paste it to Claude."; } catch (e2) { msg.textContent = "Couldn't send or copy."; } }
    };
  }
  const paint2 = () => { const el = document.getElementById("sgDrift"); if (el && drift) { drift = { ...drift }; loadDrift(); } };
  const RENDER = { color: colorCanvas, type: typeCanvas, font: fontCanvas, space: spaceCanvas, layout: layoutCanvas, effects: effectsCanvas, motion: motionCanvas, comp: compCanvas };

  function renderCanvas() {
    if (col !== "comp") document.getElementById("sgDecide")?.remove();
    const c = COLLECTIONS.find((x) => x.id === col);
    let items = c.items();
    if (q) items = items.filter((t) => (t.name || t.id).toLowerCase().includes(q) || (t.note || t.use || "").toLowerCase().includes(q));
    $(".sg-title").textContent = c.label;
    $(".sg-sub").textContent = col === "comp" ? "Preview" : `${items.length} ${col === "type" ? "styles" : "variables"}`;
    $(".sg-seg").hidden = !["color", "space"].includes(col);
    $(".sg-seg").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === view)));
    $(".sg-canvas").innerHTML = RENDER[col](items) || "";
  }

  // ---------- inspector ----------
  function field(n, label) {
    const v = cur(n), x = num(v);
    const isColor = /^Color/.test(tokens[n].group) && !alias(n);
    let ctl;
    if (isColor) {
      const c = rgba(live(n));
      ctl = `<div class="sg-colorrow"><label class="sg-pick" style="--c:${live(n)}"><input type="color" value="${hex(c)}" data-pick="${n}" /></label>
        <input class="sg-in" data-n="${n}" value="${esc(v)}" spellcheck="false" /></div>
        <div class="sg-alpha"><span>Opacity</span><input type="range" min="0" max="100" value="${Math.round(c.a * 100)}" data-alpha="${n}" style="--c:${hex(c)}" /><b>${Math.round(c.a * 100)}%</b></div>`;
    } else if (x) {
      const r = window.AvocaTokenModel.range(n, x.u);
      ctl = `<div class="sg-numrow"><span class="sg-scrub" data-scrub="${n}" title="Drag to change">${label ? esc(label) : "↔"}</span><input class="sg-in" data-n="${n}" value="${esc(v)}" spellcheck="false" /></div>`
        + (r ? `<input class="sg-range" type="range" min="${r[0]}" max="${r[1]}" step="${r[2]}" value="${x.n}" data-rng="${n}" style="--f:${((x.n - r[0]) / (r[1] - r[0])) * 100}%" aria-label="${n} slider" />` : "");
    } else ctl = `<textarea class="sg-in area" data-n="${n}" spellcheck="false" rows="2">${esc(v)}</textarea>`;
    return `<div class="sg-field ${n in edits ? "edited" : ""}" data-f="${n}"><div class="sg-fh"><code>${short(n)}</code>${n in edits ? `<button type="button" class="sg-rs" data-r="${n}">Reset</button>` : ""}</div>${ctl}${tokens[n].note ? `<p>${esc(tokens[n].note)}</p>` : ""}</div>`;
  }
  function renderInspector() {
    const el = $(".sg-insp");
    root.classList.toggle("has-sel", !!sel); // inspector only appears once something is selected
    if (!sel) { el.innerHTML = ""; return; }
    const s = TEXT.find((x) => x.id === sel);
    if (s) {
      const st = `font-family:var(${s.fam});font-size:var(${s.size});line-height:var(${s.lh});${s.ls ? `letter-spacing:var(${s.ls});` : ""}${s.upper ? "text-transform:uppercase;" : ""}font-weight:${s.fam === "--font-sans" ? 500 : 400}`;
      el.innerHTML = `<div class="sg-ih"><button type="button" class="sg-x" data-close aria-label="Close">×</button><span class="sg-k">Text style</span><h2>${s.id}</h2><span class="sg-note">${s.use}</span></div>
        <div class="sg-ipv text"><span style="${st}">${s.sample}</span></div>
        <div class="sg-k pad">Properties</div>${field(s.size, "Size")}${field(s.lh, "LH")}${s.ls ? field(s.ls, "LS") : ""}${field(s.fam)}
        <p class="sg-hint">Line height, tracking and family are shared with other styles.</p>`;
      return;
    }
    const t = tokens[sel], isColor = /^Color/.test(t.group);
    const pv = isColor ? `<div class="sg-ipv sw"><span style="background:var(${t.name})"></span></div>`
      : /^Space/.test(t.group) ? `<div class="sg-ipv"><span class="sg-sq" style="width:var(${t.name});height:var(${t.name})"></span></div>`
      : /^Shape/.test(t.group) ? `<div class="sg-ipv">${t.name === "--stripes" ? `<span class="sg-fx-stripe"></span>` : `<span class="sg-fx-box" style="${t.name === "--radius" ? "border-radius:var(--radius)" : "box-shadow:var(--shadow-hard)"}"></span>`}</div>`
      : /^Motion/.test(t.group) ? `<div class="sg-ipv">${curve(live(t.name))}</div>`
      : t.name.startsWith("--font") ? `<div class="sg-ipv text"><span style="font-family:var(${t.name});font-size:40px;${t.name === "--font-sans" ? "font-weight:500" : ""}">Aa Bb 0123</span></div>` : "";
    el.innerHTML = `<div class="sg-ih"><button type="button" class="sg-x" data-close aria-label="Close">×</button><span class="sg-k">${esc(t.group)}</span><h2>${short(t.name)}</h2>${alias(t.name) ? `<span class="sg-alias">→ ${short(alias(t.name))}</span>` : ""}</div>${pv}<div class="sg-k pad">Value</div>${field(t.name)}`;
  }
  function syncInspector() {
    // refresh values without stealing focus from the field being typed in
    $(".sg-insp").querySelectorAll("[data-f]").forEach((f) => {
      const n = f.dataset.f; f.classList.toggle("edited", n in edits);
      const fh = f.querySelector(".sg-fh"); const rs = fh.querySelector(".sg-rs");
      if (n in edits && !rs) fh.insertAdjacentHTML("beforeend", `<button type="button" class="sg-rs" data-r="${n}">Reset</button>`); else if (!(n in edits) && rs) rs.remove();
      const inp = f.querySelector("[data-n]"); if (inp && document.activeElement !== inp) inp.value = cur(n);
      const rg = f.querySelector("[data-rng]"), xx = num(cur(n)), rr = xx && window.AvocaTokenModel.range(n, xx.u);
      if (rg && xx && rr) { [rg.min, rg.max, rg.step] = rr; if (document.activeElement !== rg) rg.value = xx.n; rg.style.setProperty("--f", ((xx.n - rr[0]) / (rr[1] - rr[0])) * 100 + "%"); }
      const pick = f.querySelector("[data-pick]"), al = f.querySelector("[data-alpha]");
      if (pick) { const c = rgba(live(n)); if (document.activeElement !== pick) pick.value = hex(c); pick.parentElement.style.setProperty("--c", live(n));
        if (al && document.activeElement !== al) al.value = Math.round(c.a * 100); if (al) { al.style.setProperty("--c", hex(c)); al.nextElementSibling.textContent = Math.round(c.a * 100) + "%"; } }
    });
  }

  // ---------- events ----------
  root.addEventListener("click", async (e) => {
    const c = e.target.closest("[data-col]");
    if (c) { col = c.dataset.col; sel = null; q = ""; $(".sg-search").value = ""; history.replaceState(null, "", "#" + col); renderSide(); renderCanvas(); renderInspector(); $(".sg-canvas").scrollTop = 0; return; }
    const v = e.target.closest("[data-v]"); if (v) { view = v.dataset.v; renderCanvas(); return; }
    const r = e.target.closest("[data-r]"); if (r) { set(r.dataset.r, tokens[r.dataset.r].def); return; }
    const s = e.target.closest("[data-sel]"); if (s) { sel = s.dataset.sel; renderCanvas(); renderInspector(); return; }
    if (sel && (e.target.closest("[data-close]") || (e.target.closest(".sg-canvas") && !e.target.closest(".sg-c")))) { sel = null; renderCanvas(); renderInspector(); return; }
    const a = e.target.closest("[data-a]")?.dataset.a;
    if (a === "reset") { edits = {}; save(); renderSide(); renderCanvas(); renderInspector(); }
    if (a === "save") {
      const b = e.target.closest("button"); b.textContent = "Saving…";
      try {
        await window.AvocaTokenModel.saveToFile(edits);
        Object.assign(tokens, await window.AvocaTokenModel.load());
        document.querySelectorAll('link[rel=stylesheet][href*="styles.css"]').forEach((l) => { const u = new URL(l.href); u.searchParams.set("t", Date.now()); l.href = u; });
        await new Promise((r) => setTimeout(r, 400));
        edits = {}; save(); renderSide(); renderCanvas(); renderInspector(); b.textContent = "Saved ✓";
      } catch (err) { b.textContent = "Save failed"; console.error(err); }
      setTimeout(() => (b.textContent = "Save to tokens.css"), 1500);
    }
    if (a === "copy") {
      const css = Object.keys(edits).length ? ":root {\n" + Object.entries(edits).map(([k, v]) => `  ${k}: ${v};`).join("\n") + "\n}" : "/* no edits */";
      const b = e.target.closest("button");
      navigator.clipboard.writeText(css).then(() => { b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy CSS"), 1400); }, () => prompt("Copy:", css));
    }
  });
  root.addEventListener("input", (e) => {
    const t = e.target;
    if (t.classList.contains("sg-search")) { q = t.value.trim().toLowerCase(); renderCanvas(); return; }
    if (t.dataset.n) set(t.dataset.n, t.value);
    if (t.dataset.rng) set(t.dataset.rng, +t.value + (num(cur(t.dataset.rng))?.u ?? ""));
    if (t.dataset.pick) { const a = rgba(live(t.dataset.pick)).a; set(t.dataset.pick, a < 1 ? withAlpha(t.value, a) : t.value); }
    if (t.dataset.alpha) { const n = t.dataset.alpha, c = rgba(live(n)), a = +t.value / 100; set(n, a < 1 ? withAlpha(hex(c), a) : hex(c)); }
  });
  function withAlpha(h, a) { const c = rgba(h); return `rgba(${c.r}, ${c.g}, ${c.b}, ${+a.toFixed(2)})`; }
  // arrow keys nudge numbers (shift = ×10), like Figma
  root.addEventListener("keydown", (e) => {
    const t = e.target; if (!t.dataset?.n || !/^Arrow(Up|Down)$/.test(e.key)) return;
    const x = num(t.value.trim()); if (!x) return;
    e.preventDefault(); const d = stepOf(x.u) * (e.shiftKey ? 10 : 1) * (e.key === "ArrowUp" ? 1 : -1);
    t.value = round(x.n + d, x.u) + x.u; set(t.dataset.n, t.value);
  });
  // drag the label to scrub a number
  root.addEventListener("pointerdown", (e) => {
    const s = e.target.closest("[data-scrub]"); if (!s) return;
    const n = s.dataset.scrub, x0 = e.clientX, start = num(cur(n)); if (!start) return;
    e.preventDefault(); s.setPointerCapture(e.pointerId); document.body.classList.add("sg-scrubbing");
    const move = (ev) => { const v = round(start.n + Math.round((ev.clientX - x0) / 2) * stepOf(start.u), start.u) + start.u; set(n, v); };
    const up = () => { s.removeEventListener("pointermove", move); document.body.classList.remove("sg-scrubbing"); };
    s.addEventListener("pointermove", move); s.addEventListener("pointerup", up, { once: true }); s.addEventListener("pointercancel", up, { once: true });
  });

  addEventListener("avoca:tokens", (e) => { if (JSON.stringify(e.detail) === JSON.stringify(edits)) return; edits = { ...e.detail }; save(); renderSide(); renderCanvas(); syncInspector(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && sel && !e.target.closest?.("input, textarea")) { sel = null; renderCanvas(); renderInspector(); } });
  renderSide(); renderCanvas(); renderInspector(); save();
})();
