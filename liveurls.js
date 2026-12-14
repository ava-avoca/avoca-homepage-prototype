/* Live URLs at runtime (Dec 14): links that scripts build from file names ("industry-hvac.html", "customers.html") are rewritten to
 * their www.avoca.ai paths, the same map as liveurls.py. <meta name="avoca-page"> carries the page's own file stem. */
(() => {
  const IND = { auto: "automotive", restoration: "restoration-services" };
  const REN = { index: "/", talk: "/try-avoca", podcast: "/media", partners: "/partnership-program", "internal-thank-you": "/internal/thank-you",
    "internal-success": "/internal/success", unqualified: "/internal/unqualified", "raffle-success": "/internal/raffle-success", "field-raffle": "/field/raffle" };
  const PR = ["speed-to-lead", "inbound", "outbound", "web-chat", "simple-scheduler", "google-lsa", "coach", "human-in-the-loop", "direct-mail"];
  const live = (stem) => {
    if (REN[stem]) return REN[stem];
    if (stem.startsWith("industry-")) { const r = stem.slice(9), p = PR.find((x) => r.endsWith("-" + x));
      if (p) { const i = r.slice(0, -p.length - 1); return `/${p}/${IND[i] || i}`; } return `/industries/${IND[r] || r}`; }
    if (stem.startsWith("partner-")) return "/partners/" + stem.slice(8);
    if (stem.startsWith("compare-")) return "/compare/" + stem.slice(8);
    return "/" + stem;
  };
  const fix = (a) => {
    const h = a.getAttribute("href"); if (!h || !h.includes(".html")) return;
    const m = h.match(/^\/?((?:legal\/)?[a-z0-9-]+)\.html(\?(?:slug|event)=([^#&]+))?(#.*)?$/); if (!m) return;
    const [, stem, q, val, frag = ""] = m;
    const QS = { "blog-post": "/blog/", customer: "/customers/", "changelog-post": "/changelog/", events: "/events/" };
    if (q) { if (QS[stem]) a.setAttribute("href", QS[stem] + val + frag); return; }
    a.setAttribute("href", (stem.startsWith("legal/") ? "/" + stem : live(stem)) + frag);
  };
  window.avocaLive = live;
  const run = (root) => root.querySelectorAll && root.querySelectorAll('a[href*=".html"]').forEach(fix);
  run(document);
  new MutationObserver((ms) => ms.forEach((m) => { if (m.type === "attributes") fix(m.target); else m.addedNodes.forEach((n) => { if (n.tagName === "A") fix(n); run(n); }); }))
    .observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["href"] });
})();
