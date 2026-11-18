/* styles.html: renders tokens.css as a living style guide and lets you edit any token.
 * Edits apply to every page in this browser (tokens-live.js) and export as CSS to paste into tokens.css. */
(async () => {
  const root = document.getElementById("sgRoot");
  if (!root) return;
  const KEY = window.avocaTokens?.KEY || "avoca-tokens";
  const src = await fetch("tokens.css?" + Date.now()).then((r) => r.text());

  // ---- parse tokens.css into groups: "/* ---------- Group: name ---------- */" then "--x: value; /* note */"
  const groups = []; let g = null;
  src.split("\n").forEach((line) => {
    const h = line.match(/\/\*\s*-+\s*(.+?)\s*-+\s*\*\//);
    if (h) { g = { name: h[1], tokens: [] }; groups.push(g); return; }
    if (!g) return;
    const note = (line.match(/\/\*\s*(.+?)\s*\*\//) || [])[1] || "";
    for (const m of line.replace(/\/\*.*?\*\//g, "").matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) g.tokens.push({ name: m[1], def: m[2].trim(), note });
  });

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
  let edits = load();
  const cur = (t) => edits[t.name] ?? t.def;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const isHex = (v) => /^#[0-9a-f]{6}$/i.test(v);

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(edits)); } catch (e) {}
    window.avocaTokens?.apply();
    const n = Object.keys(edits).length;
    bar.querySelector(".sg-count").textContent = n ? `${n} edited token${n > 1 ? "s" : ""}` : "No edits";
    bar.classList.toggle("dirty", n > 0);
    root.querySelectorAll("[data-tok]").forEach((row) => row.classList.toggle("edited", row.dataset.tok in edits));
  }
  function set(name, v, def) {
    v = v.trim();
    if (!v || v === def) delete edits[name]; else edits[name] = v;
    save();
  }

  // ---- previews per group
  const swatch = (t) => `<span class="sg-sw" style="background:var(${t.name})"></span>`;
  function typeSample(t) {
    const n = t.name, disp = /h1$/.test(n) && n === "--fs-h1" || n === "--fs-h1-page";
    const fam = disp ? "var(--font-display)" : n === "--fs-stat" ? "var(--font-num)" : "var(--font-sans)";
    const text = n === "--fs-stat" ? "$8,495" : disp ? "Growth lives in every call" : /h\d/.test(n) ? "The AI partner for every trade" : "Answer every call, follow up on every lead and fill the board.";
    const extra = disp ? "text-transform:uppercase;line-height:var(--lh-display);letter-spacing:var(--ls-display)" : /h\d|stat/.test(n) ? "line-height:var(--lh-heading);letter-spacing:var(--ls-heading)" : "line-height:var(--lh-body)";
    return `<div class="sg-type" style="font-family:${fam};font-size:var(${n});${extra}">${text}</div>`;
  }
  function preview(gname, t) {
    if (/^Color/.test(gname)) return swatch(t);
    if (/scale/.test(gname)) return typeSample(t);
    if (/families/.test(gname) && t.name.startsWith("--font")) return `<div class="sg-type" style="font-family:var(${t.name});font-size:28px;${t.name === "--font-display" ? "text-transform:uppercase" : ""}">Aa Bb 0123 Avoca</div>`;
    if (/Space/.test(gname)) return `<span class="sg-space" style="width:var(${t.name})"></span>`;
    if (/Shape/.test(gname)) return t.name === "--stripes" ? `<span class="sg-stripe"></span>` : t.name === "--radius" ? `<span class="sg-box" style="border-radius:var(--radius)"></span>` : `<span class="sg-box" style="box-shadow:var(${t.name})"></span>`;
    if (/Motion/.test(gname)) return `<span class="sg-ease"><i style="transition-timing-function:var(${t.name})"></i></span>`;
    return "";
  }
  function control(t) {
    const v = cur(t);
    const color = isHex(v) ? `<input type="color" value="${v}" data-c="${t.name}" aria-label="${t.name} color" />` : "";
    return `${color}<input class="sg-in" type="text" value="${esc(v)}" data-n="${t.name}" spellcheck="false" aria-label="${t.name}" />`;
  }

  const nav = groups.map((g, i) => `<a href="#sg-${i}">${esc(g.name)}</a>`).join("");
  root.innerHTML = `
    <aside class="sg-nav"><div class="sg-eyebrow">Styles</div>${nav}<a href="#sg-comp">Components</a></aside>
    <div class="sg-main">
      <header class="sg-head"><h1>Styles</h1>
        <p>Every key style on the site, read straight from <code>tokens.css</code>. Edit a value and it applies to every page in this browser (open the homepage in another tab to watch). When it's right, copy the CSS and paste it into <code>tokens.css</code>.</p></header>
      ${groups.map((g, i) => `
        <section class="sg-group" id="sg-${i}"><h2>${esc(g.name)}</h2>
          ${g.tokens.map((t) => `
            <div class="sg-row ${/scale/.test(g.name) ? "is-type" : ""}" data-tok="${t.name}">
              <div class="sg-meta"><code>${t.name}</code>${t.note ? `<span>${esc(t.note)}</span>` : ""}</div>
              <div class="sg-prev">${preview(g.name, t)}</div>
              <div class="sg-ctl">${control(t)}<button type="button" class="sg-reset" data-r="${t.name}" title="Reset to tokens.css">Reset</button></div>
            </div>`).join("")}
        </section>`).join("")}
      <section class="sg-group" id="sg-comp"><h2>Components</h2>
        <div class="sg-comps">
          <div class="sg-c"><span class="sg-cap">Primary button</span><button class="sg-btn">Book a Demo</button></div>
          <div class="sg-c"><span class="sg-cap">Navy button</span><button class="sg-btn navy">Book a Demo</button></div>
          <div class="sg-c"><span class="sg-cap">Outline (on navy)</span><div class="sg-dark"><button class="sg-btn ghost">Log in</button></div></div>
          <div class="sg-c wide"><span class="sg-cap">Email CTA (hard shadow)</span><div class="sg-email"><span>Work Email</span><b>Get Started ↗</b></div></div>
          <div class="sg-c"><span class="sg-cap">Stat</span><div class="sg-stat"><b>115</b><span>Unsold estimates sold in month one</span></div></div>
          <div class="sg-c"><span class="sg-cap">Chips</span><div class="sg-chips"><span class="on">All</span><span>AI CSR</span><span>Coach</span></div></div>
          <div class="sg-c wide"><span class="sg-cap">Brand stripes</span><span class="sg-stripe big"></span></div>
          <div class="sg-c wide"><span class="sg-cap">Quote card</span><blockquote class="sg-quote">“We doubled our booked calls <mark>without adding a CSR</mark>.”<cite>Owner, Coolpoint HVAC</cite></blockquote></div>
        </div>
      </section>
    </div>`;

  const bar = document.createElement("div");
  bar.className = "sg-bar";
  bar.innerHTML = '<span class="sg-count"></span><button type="button" data-a="copy">Copy CSS</button><button type="button" data-a="reset">Reset all</button>';
  document.body.appendChild(bar);

  const defs = Object.fromEntries(groups.flatMap((g) => g.tokens.map((t) => [t.name, t.def])));
  root.addEventListener("input", (e) => {
    const n = e.target.dataset.n || e.target.dataset.c; if (!n) return;
    const row = e.target.closest(".sg-row");
    if (e.target.dataset.c) row.querySelector(".sg-in").value = e.target.value;
    else { const c = row.querySelector("[data-c]"); if (c && isHex(e.target.value.trim())) c.value = e.target.value.trim(); }
    set(n, e.target.dataset.c ? e.target.value : e.target.value, defs[n]);
  });
  root.addEventListener("click", (e) => {
    const r = e.target.closest("[data-r]"); if (!r) return;
    const row = r.closest(".sg-row"), d = defs[r.dataset.r];
    row.querySelector(".sg-in").value = d; const c = row.querySelector("[data-c]"); if (c && isHex(d)) c.value = d;
    set(r.dataset.r, d, d);
  });
  bar.addEventListener("click", async (e) => {
    const a = e.target.closest("button")?.dataset.a;
    if (a === "reset") { edits = {}; save(); root.querySelectorAll(".sg-row").forEach((row) => { const n = row.dataset.tok; row.querySelector(".sg-in").value = defs[n]; const c = row.querySelector("[data-c]"); if (c && isHex(defs[n])) c.value = defs[n]; }); }
    if (a === "copy") {
      const css = ":root {\n" + Object.entries(edits).map(([k, v]) => `  ${k}: ${v};`).join("\n") + "\n}";
      try { await navigator.clipboard.writeText(css); e.target.textContent = "Copied"; } catch (err) { prompt("Copy:", css); }
      setTimeout(() => (e.target.textContent = "Copy CSS"), 1400);
    }
  });
  save();
})();
