// Bundles each industry's demos into iuc/dist/<slug>.js (ES module, shared React chunk).
// Run: cd iuc-src && npm install && npm run build   (then python3 build-pages.py in the repo root)
import { build } from "esbuild"
import fs from "node:fs"
import path from "node:path"

// site slug (data/industries.json) -> Ava's folder in demos/
const MAP = {
  "hvac": "HVAC", "plumbing": "Plumbing", "electrical": "Electrical", "roofing": "Roofing",
  "garage-door": "Garage-Door", "pest-control": "Pest-Control", "restoration": "Restoration",
  "home-services": "Home-Improvement", "energy": "Energy", "auto": "Automotive",
  "junk-removal": "Junk-Removal", "movers": "Movers",
}
const KINDS = { call: "Call", stl: "SpeedToLead", out: "OutboundText", coach: "Coach" }

fs.rmSync("entries", { recursive: true, force: true }); fs.mkdirSync("entries")
const manifest = {}
for (const [slug, dir] of Object.entries(MAP)) {
  const base = dir.replace(/-/g, "")
  const have = {}, lines = [`import { createElement } from "react"`, `import { createRoot } from "react-dom/client"`]
  for (const [k, suf] of Object.entries(KINDS)) {
    const f = `demos/${dir}/${base}${suf}.tsx`
    if (!fs.existsSync(f)) continue
    const src = fs.readFileSync(f, "utf8"), tag = (src.match(/"tag":"([^"]*)"/) || [])[1] || ""
    have[k] = { tag }
    lines.push(`import ${k} from "../${f}"`)
  }
  const ks = Object.keys(have)
  lines.push(`const C = { ${ks.join(", ")} }`)
  lines.push(`export function mount(el, kind, props) { const r = createRoot(el); r.render(createElement(C[kind], props)); return () => r.unmount() }`)
  fs.writeFileSync(`entries/${slug}.tsx`, lines.join("\n") + "\n")
  manifest[slug] = have
}

await build({
  entryPoints: Object.keys(MAP).map((s) => `entries/${s}.tsx`),
  outdir: "../iuc/dist", bundle: true, splitting: true, format: "esm", minify: true,
  jsx: "automatic", target: "es2020", alias: { framer: "./framer-shim.ts" },
  define: { "process.env.NODE_ENV": '"production"' }, logLevel: "info",
})
fs.writeFileSync("../data/iuc-demos.json", JSON.stringify(manifest, null, 1) + "\n")
console.log("wrote data/iuc-demos.json")
