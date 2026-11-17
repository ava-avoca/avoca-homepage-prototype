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
  // company facts per customer (from each story) + the Avoca products it runs (Sanity field, plus any named in the story)
  const PH = (d) => `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  const I_BLD = PH("M240,208H224V96a16,16,0,0,0-16-16H144V32a16,16,0,0,0-24.88-13.32L39.12,72A16,16,0,0,0,32,85.34V208H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM208,96V208H144V96ZM48,85.34,128,32V208H48ZM112,112v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm-32,0v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm0,56v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Zm32,0v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Z");
  const I_TRADE = PH("M226.76,69a8,8,0,0,0-12.84-2.88l-40.3,37.19-17.23-3.7-3.7-17.23,37.19-40.3A8,8,0,0,0,187,29.24,72,72,0,0,0,88,96,72.34,72.34,0,0,0,94,124.94L33.79,177c-.15.12-.29.26-.43.39a32,32,0,0,0,45.26,45.26c.13-.13.27-.28.39-.42L131.06,162A72,72,0,0,0,232,96,71.56,71.56,0,0,0,226.76,69ZM160,152a56.14,56.14,0,0,1-27.07-7,8,8,0,0,0-9.92,1.77L67.11,211.51a16,16,0,0,1-22.62-22.62L109.18,133a8,8,0,0,0,1.77-9.93,56,56,0,0,1,58.36-82.31l-31.2,33.81a8,8,0,0,0-1.94,7.1L141.83,108a8,8,0,0,0,6.14,6.14l26.35,5.66a8,8,0,0,0,7.1-1.94l33.81-31.2A56.06,56.06,0,0,1,160,152Z");
  const I_PIN = PH("M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z");
  const I_PROD = PH("M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H40V56H216V200ZM176,88a48,48,0,0,1-96,0,8,8,0,0,1,16,0,32,32,0,0,0,64,0,8,8,0,0,1,16,0Z");
  const COMPANY = {
    "Brody Pennell": ["200+ employees", "HVAC", "Los Angeles, CA"],
    "Sila Services": ["40+ brands", "HVAC, Plumbing & Electrical", "Northeast, Mid-Atlantic & Midwest"],
    "GBI Pools": ["15 trucks", "Pools", "Ottawa, ON"],
    "Genz-Ryan": ["Single location", "HVAC, Plumbing & Electrical", "Burnsville, MN"],
    "Shipley Energy": ["Multi-division", "Energy & Fuel", "York, PA"],
    "Lodi Garage Door": ["3 markets", "Garage Door", "Phoenix, AZ"],
    "Granite Comfort": ["9 brands", "HVAC & Plumbing", "6 states"],
    "Viking Pest Control": ["Multi-state", "Pest Control", "NJ, PA, DE & MD"],
  };
  const MENTIONS = [["Responder", /Responder|AI CSR|voice agent/i], ["Coach", /\bCoach\b/], ["Speed to Lead", /Speed to Lead/i], ["Outbound", /Outbound/i],
    ["Simple Scheduler", /Simple Scheduler|web schedul/i], ["Web Chat", /Web Chat|\bchat\b/i], ["Human in the Loop", /Human[- ]in[- ]the[- ]Loop/i], ["Direct Mail", /Direct Mail/i], ["Attract", /Avoca Attract/i]];
  const productsOf = (c) => [...new Set([...c.products.map(pname), ...MENTIONS.filter(([, r]) => r.test(c.body || "")).map(([n]) => n)])];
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
    document.getElementById("csStats").insertAdjacentHTML("afterend", `<div class="cs-rule" aria-hidden="true"><i></i><i></i></div>`);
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

    const co = COMPANY[c.name] || [null, c.industry, null];
    const row = (ic, t) => (t ? `<li><span class="ic">${ic}</span>${esc(t)}</li>` : "");
    document.getElementById("csSide").innerHTML = `
      <a class="cs-back" href="customers.html"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M9 9L3 3M8 3H3v5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>All Customers</a>
      <div class="cs-brand">${c.logo ? `<img src="${img(c.logo, 160)}" alt="">` : ""}<b>${esc(c.name)}</b></div>
      <div class="cs-group"><p class="cs-eb">Company</p><ul>${row(I_BLD, co[0])}${row(I_TRADE, co[1] || c.industry)}${row(I_PIN, co[2])}</ul></div>
      ${productsOf(c).length ? `<div class="cs-group"><p class="cs-eb">Avoca products</p><ul>${productsOf(c).map((p) => row(I_PROD, p)).join("")}</ul></div>` : ""}
      <div class="cs-stick">
        ${toc.length ? `<nav class="cs-toc" aria-label="On this page">${toc.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join("")}</nav>` : ""}
        <form class="cs-form" onsubmit="event.preventDefault(); location.href='index.html#cta'"><input type="email" placeholder="Work Email" aria-label="Work email"><button type="submit">Book a Demo</button></form>
      </div>`;
    // the pinned block starts level with the article (below the divider under the stats)
    const stick = story.querySelector(".cs-stick"), rule = story.querySelector(".cs-rule");
    const align = () => {
      stick.style.marginTop = "0px";
      const d = rule.getBoundingClientRect().top - stick.getBoundingClientRect().top + 72;
      stick.style.marginTop = Math.max(0, d) + "px";
    };
    addEventListener("load", align); addEventListener("resize", align); align();
    // table of contents follows the reading position
    const links = [...story.querySelectorAll(".cs-toc a")];
    const heads = links.map((a) => document.getElementById(a.hash.slice(1)));
    const spy = () => { let k = 0; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 160) k = i; }); links.forEach((a, i) => a.classList.toggle("on", i === k)); };
    addEventListener("scroll", spy, { passive: true }); spy();

    document.getElementById("csMore").innerHTML = ALL.filter((x) => x !== c && x.name !== c.name).slice(0, 3).map(card).join("");
  }
})();
