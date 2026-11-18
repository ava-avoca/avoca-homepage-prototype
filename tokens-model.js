/* Shared model for the token tools (styles.html + the Tweak panel on every page):
 * parses tokens.css, defines the composite text styles, slider ranges, and edit storage. */
window.AvocaTokenModel = (() => {
  const KEY = "avoca-tokens";
  const LOCAL = /^(127\.0\.0\.1|localhost|0\.0\.0\.0)$/.test(location.hostname);

  async function load() {
    const src = await fetch("tokens.css?" + Date.now()).then((r) => r.text());
    const tokens = {}; let group = "";
    src.split("\n").forEach((line) => {
      const h = line.match(/\/\*\s*-+\s*(.+?)\s*-+\s*\*\//);
      if (h) { group = h[1]; return; }
      if (!group) return;
      const note = (line.match(/\/\*\s*(.+?)\s*\*\//) || [])[1] || "";
      for (const m of line.replace(/\/\*.*?\*\//g, "").matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g))
        tokens[m[1]] = { name: m[1], def: m[2].trim(), note, group };
    });
    return tokens;
  }

  const TEXT = [
    { id: "Display / H1", fam: "--font-display", size: "--fs-h1", lh: "--lh-display", ls: "--ls-display", upper: 1, use: "Homepage hero", sample: "Growth lives in every call" },
    { id: "Display / Page H1", fam: "--font-display", size: "--fs-h1-page", lh: "--lh-display", ls: "--ls-display", upper: 1, use: "Customers page", sample: "Our customers, their words" },
    { id: "Heading / Article H1", fam: "--font-sans", size: "--fs-h1-article", lh: "--lh-heading", ls: "--ls-heading", use: "Story titles", sample: "How Viking Pest covered every after-hours call" },
    { id: "Heading / H2", fam: "--font-sans", size: "--fs-h2", lh: "--lh-heading", ls: "--ls-heading", use: "Section headings", sample: "The AI partner for every trade" },
    { id: "Heading / H3", fam: "--font-sans", size: "--fs-h3", lh: "--lh-heading", ls: "--ls-heading", use: "Feature titles, story H2s", sample: "Answer every call" },
    { id: "Heading / H4", fam: "--font-sans", size: "--fs-h4", lh: "--lh-heading", ls: "--ls-heading", use: "Card titles", sample: "Speed to Lead" },
    { id: "Heading / H5", fam: "--font-sans", size: "--fs-h5", lh: "--lh-heading", ls: "--ls-heading", use: "List + detail titles", sample: "AI CSR" },
    { id: "Body / Large", fam: "--font-sans", size: "--fs-body-lg", lh: "--lh-body", use: "Intros", sample: "Answer every call, follow up on every lead and fill the board." },
    { id: "Body / Default", fam: "--font-sans", size: "--fs-body", lh: "--lh-body", use: "Paragraphs", sample: "Answer every call, follow up on every lead and fill the board." },
    { id: "Body / Small", fam: "--font-sans", size: "--fs-sm", lh: "--lh-body", use: "Meta, labels", sample: "Answer every call, follow up on every lead and fill the board." },
    { id: "Body / Caption", fam: "--font-sans", size: "--fs-xs", lh: "--lh-body", use: "Eyebrows, captions", sample: "ANSWER EVERY CALL · FILL THE BOARD" },
    { id: "Number / Stat", fam: "--font-num", size: "--fs-stat", lh: "--lh-heading", ls: "--ls-display", use: "Big numbers", sample: "$8,495" },
  ];

  // slider ranges per token (min, max, step); unit comes from the value
  // ranges are written in px; for rem values they're converted at 16px = 1rem
  function range(n, unit) {
    const r = baseRange(n);
    return r && unit === "rem" ? [r[0] / 16, r[1] / 16, 0.0625] : r;
  }
  function baseRange(n) {
    if (/^--fs-/.test(n)) return [8, 120, 1];
    if (/^--lh-/.test(n)) return [0.6, 2, 0.01];
    if (/^--ls-/.test(n)) return [-0.1, 0.1, 0.005];
    if (/^--sp-/.test(n)) return [0, 200, 1];
    if (n === "--shadow-offset") return [0, 24, 1];
    if (n === "--gutter") return [0, 64, 1];
    if (n === "--content") return [800, 1600, 2];
    if (n === "--radius") return [0, 32, 1];
    if (n === "--fw-medium") return [400, 700, 100];
    return null;
  }
  const num = (v) => { const m = String(v).trim().match(/^(-?[\d.]+)(px|rem|em|ms|s|%)?$/); return m ? { n: +m[1], u: m[2] || "" } : null; };

  const getEdits = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
  function setEdits(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} window.avocaTokens?.apply(); dispatchEvent(new CustomEvent("avoca:tokens", { detail: o })); }
  // other tabs/panels: re-broadcast storage changes as the same event
  addEventListener("storage", (e) => { if (e.key === KEY) dispatchEvent(new CustomEvent("avoca:tokens", { detail: getEdits() })); });

  const css = (o) => Object.keys(o).length ? ":root {\n" + Object.entries(o).map(([k, v]) => `  ${k}: ${v};`).join("\n") + "\n}" : "/* no edits */";
  // local dev only: serve.py writes the edits into tokens.css
  async function saveToFile(o) {
    const r = await fetch("/__tokens", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) });
    if (!r.ok) throw new Error(await r.text());
    return r.json();
  }
  return { KEY, LOCAL, load, TEXT, range, num, getEdits, setEdits, css, saveToFile };
})();
