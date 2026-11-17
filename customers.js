/* Customers CMS: home (customers.html) + story (customer.html?slug=…), rendered from Sanity data in data/customers.js
 * (project neepyjvo / production, `customer` docs that have a body + hero image). */
(() => {
  const ALL = (window.AVOCA_CUSTOMERS || []).map((c) => ({
    ...c,
    name: (c.title || "").split("|")[0].trim(),
    headline: (c.caseStudyTitle || c.title || "").trim(),
    products: (c.products || []).filter(Boolean),
  }));
  const esc = (s) => String(s || "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const img = (u, w) => (u ? `${u}${u.includes("?") ? "&" : "?"}w=${w}&auto=format` : "");
  const PRODUCT_NAME = { "Outbound Campaign": "Outbound", "Responder Hybrid": "Responder", "Human-in-the-loop": "Human in the Loop", WebChat: "Web Chat" };
  const pname = (p) => PRODUCT_NAME[p] || p;
  const url = (c) => `customer.html?slug=${encodeURIComponent(c.slug)}`;
  // a headline number pulled from the story ("16.4x", "$100M+", "90%"…) for cards and stat callouts
  const STAT_RE = /(\$?\d[\d,.]*\s?(?:x|%|M\+?|K\+?|\+)|\$\d[\d,.]*)/i;
  function impact(c) {
    const lines = (c.body || "").split("\n").filter((l) => /^\s*-\s*[^"“]/.test(l) && STAT_RE.test(l));
    return lines.map((l) => {
      const t = l.replace(/^\s*-\s*/, "").replace(/\*\*/g, "");
      const m = t.match(/(\d[\d,.]*\s?(?:x|%)|\$\d[\d,.]*\s?[MK]?\+?|\d[\d,]*\+)(?!.*(\d[\d,.]*\s?(?:x|%)))/i) || t.match(STAT_RE);
      return { big: m ? m[0].trim() : "", text: t };
    }).filter((s) => s.big);
  }
  const card = (c) => `<a class="ch-card" href="${url(c)}">
      <span class="ch-card-img"><img loading="lazy" src="${img(c.thumb, 720)}" alt=""></span>
      <span class="ch-card-tags">${c.products.slice(0, 3).map((p) => `<i>${esc(pname(p))}</i>`).join("")}${c.industry ? `<i>${esc(c.industry)}</i>` : ""}</span>
      <b class="ch-card-name">${esc(c.name)}</b>
      <span class="ch-card-sum">${esc(c.roiSummary || c.excerpt || "")}</span>
    </a>`;

  // ---------------- CMS home ----------------
  const home = document.getElementById("cmsHome");
  if (home) {
    const feat = ALL.find((c) => c.featured && c.youtubeId) || ALL.find((c) => c.youtubeId) || ALL[0];
    const tiles = ALL.filter((c) => c !== feat).slice(0, 4);
    const fs = impact(feat)[0];
    document.getElementById("chFeature").innerHTML = `
      <a class="ch-big" href="${url(feat)}">
        <img src="${img(feat.hero, 1400)}" alt="">
        ${feat.logo ? `<span class="ch-logo"><img src="${img(feat.logo, 240)}" alt="${esc(feat.name)}"></span>` : ""}
        <span class="ch-big-copy">${fs ? `<b>${esc(fs.big)}</b>` : ""}<span>${esc(feat.roiSummary || feat.excerpt)}</span></span>
        <span class="ch-play" aria-hidden="true"><svg viewBox="0 0 256 256"><path fill="currentColor" d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/></svg></span>
      </a>
      ${tiles.map((c) => `<a class="ch-tile" href="${url(c)}"><img src="${img(c.thumb, 600)}" alt=""><span class="ch-tile-name">${esc(c.name)}</span></a>`).join("")}`;
    // filters: by product, plus All
    const products = [...new Set(ALL.flatMap((c) => c.products.map(pname)))];
    const fEl = document.getElementById("chFilters"), grid = document.getElementById("chGrid");
    fEl.innerHTML = ["All", ...products].map((p, i) => `<button type="button" role="tab" aria-selected="${!i}" data-p="${esc(p)}">${esc(p)}</button>`).join("");
    const draw = (p) => {
      grid.innerHTML = ALL.filter((c) => p === "All" || c.products.map(pname).includes(p)).map(card).join("");
      fEl.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.p === p)));
    };
    fEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) draw(b.dataset.p); });
    draw("All");
    const TRADES = [["HVAC", "Heating, cooling and air quality"], ["Pest Control", "Recurring service and one-off treatments"], ["Plumbing", "Repairs, installs and emergencies"], ["Garage Door", "Repairs, installs and new builds"], ["Electrical", "Wiring, panels and generators"], ["Energy & Fuel", "Heating oil, propane and delivery"]];
    document.getElementById("chTrades").innerHTML = TRADES.map(([t, d]) => `<a href="#" class="ch-trade"><b>${t}</b><span>${d}</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9L9 3M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></a>`).join("");
  }

  // ---------------- CMS story ----------------
  const story = document.getElementById("cmsStory");
  if (story) {
    const slug = new URLSearchParams(location.search).get("slug");
    const c = ALL.find((x) => x.slug === slug) || ALL[0];
    document.title = `${c.name} | Avoca customer story`;
    document.getElementById("csTitle").textContent = c.headline;
    document.getElementById("csMedia").innerHTML = c.youtubeId
      ? `<div class="cs-video" data-yt="${esc(c.youtubeId)}"><img src="${img(c.hero, 1600)}" alt=""><button type="button" class="ch-play" aria-label="Play the ${esc(c.name)} story"><svg viewBox="0 0 256 256"><path fill="currentColor" d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/></svg></button></div>`
      : `<img src="${img(c.hero, 1600)}" alt="">`;
    const v = story.querySelector(".cs-video");
    if (v) v.addEventListener("click", () => {
      v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.dataset.yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${esc(c.name)} customer story" allow="autoplay; encrypted-media; fullscreen" allowfullscreen frameborder="0"></iframe>`;
    }, { once: true });
    const stats = impact(c).slice(0, 2);
    document.getElementById("csStats").innerHTML = stats.map((s) => `<div class="cs-stat"><b>${esc(s.big)}</b><span>${esc(s.text)}</span></div>`).join("");

    // body: the Sanity field is lightweight markdown (## headings, - bullets, **bold**, quote bullets, [image n] placeholders)
    const inline = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
    const out = [], toc = [];
    let list = null;
    const flush = () => { if (list) { out.push(`<ul>${list.join("")}</ul>`); list = null; } };
    (c.body || "").split("\n").forEach((raw) => {
      const l = raw.trim();
      if (!l || /^\[image \d+\]$/i.test(l)) { flush(); return; }
      const h = l.match(/^##\s+(.*)/);
      if (h) { flush(); const id = "s" + toc.length; toc.push([id, h[1].replace(/[:*]+$/, "")]); out.push(`<h2 id="${id}">${inline(h[1])}</h2>`); return; }
      const q = l.match(/^-\s*["“](.+?)["”]\s*[—–-]?\s*(.*)$/);
      if (q) { flush(); out.push(`<blockquote class="cs-pull"><p>“${inline(q[1])}”</p>${q[2] ? `<cite>${inline(q[2])}</cite>` : ""}</blockquote>`); return; }
      const b = l.match(/^-\s*(?:\d+\.\s*)?(.*)/);
      if (b) { (list = list || []).push(`<li>${inline(b[1])}</li>`); return; }
      flush(); out.push(`<p>${inline(l)}</p>`);
    });
    flush();
    if (c.quote) out.splice(Math.min(out.length, 4), 0, `<blockquote class="cs-quote"><p>“${esc(c.quote.trim())}”</p>${c.quoteAuthorName ? `<cite><b>${esc(c.quoteAuthorName)}</b>${c.quoteAuthorTitle ? `, ${esc(c.quoteAuthorTitle)}` : ""}</cite>` : ""}</blockquote>`);
    document.getElementById("csBody").innerHTML = out.join("");

    document.getElementById("csSide").innerHTML = `
      ${c.logo ? `<div class="cs-logo"><img src="${img(c.logo, 320)}" alt="${esc(c.name)}"></div>` : `<div class="cs-logo cs-logo-txt">${esc(c.name)}</div>`}
      <dl class="cs-facts">
        ${c.industry ? `<dt>Industry</dt><dd>${esc(c.industry)}</dd>` : ""}
        ${c.products.length ? `<dt>Avoca products</dt><dd>${c.products.map((p) => `<span>${esc(pname(p))}</span>`).join("")}</dd>` : ""}
      </dl>
      ${toc.length ? `<nav class="cs-toc" aria-label="On this page">${toc.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join("")}</nav>` : ""}
      <a class="cs-demo" href="#">Book a Demo</a>`;
    // table of contents follows the reading position
    const links = [...story.querySelectorAll(".cs-toc a")];
    const heads = links.map((a) => document.getElementById(a.hash.slice(1)));
    const spy = () => { let k = 0; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 160) k = i; }); links.forEach((a, i) => a.classList.toggle("on", i === k)); };
    addEventListener("scroll", spy, { passive: true }); spy();

    document.getElementById("csMore").innerHTML = ALL.filter((x) => x !== c && x.name !== c.name).slice(0, 3).map(card).join("");
  }
})();
