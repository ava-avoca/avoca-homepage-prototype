/* Blog (Newsroom): index (blog.html) + post (blog-post.html?slug=…), rendered from data/blog.js (Sanity, neepyjvo / production).
 * Same UX as the Customers CMS: featured hero, topic filters + search, card grid; post page with the sticky contents ruler,
 * an inline subscribe form, author card and "Related articles" whose matching tags can be switched off. */
(() => {
  const ALL = (window.AVOCA_BLOG || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  if (!ALL.length) return;
  // Thumbnails: one curated Unsplash pack (free Unsplash License; credits in data/unsplash-pack.json) instead of the mixed Sanity
  // covers, so the index reads as one set. Warm, gritty trade work (wood, leather, brick, rust, sparks), hands and tools, no faces to camera; one warm grade + grain in blog.css.
  // Each post keeps the same photo everywhere (assigned in date order); the article page itself still opens on its Sanity image.
  const PACK = ["1650551182991-b07558247564", "1765518440022-10242cc86895", "1646640381839-02748ae8ddf0", "1780445392484-5fb7d5610708",
    "1745448797901-2a4c9d9af1c1", "1785484267229-6d038bfcaf96", "1682345262055-8f95f3c513ea", "1773430273016-630960da6aa7",
    "1607472586893-edb57bdc0e39", "1562259929-b4e1fd3aef09", "1788616051964-19e17fe8e0b3", "1645651964715-d200ce0939cc",
    "1615974679600-665fb9468c4f", "1773430272653-375174373c4f", "1625148230889-8195e85aae6b", "1667923006173-9e0d2251f608",
    "1773432114026-25ee626e9e8a", "1761758674188-2b8e4c89c5e2"];
  // each post's photo is matched to its title (data/blog-thumbs.json, mirrored here); new posts fall back to the warm pack
  // Mux playback ids for posts whose lead story plays a video in the Newsroom hero
  const LEAD_VIDEO = { "avoca-raises-125m-series-b-1b-valuation": "lG01KBOdvm7Egvhb023A3aN6EPoXQj6MZ2W02puurqz02Fw" };
  const BY_SLUG = {"avoca-responder-books-more-than-typical-csr": "1712159018726-4564d92f3ec2", "elitecall-partnership": "1579389248774-07907f421a6b", "launchpad-onboarding-for-operators-who-move-fast": "1665414640900-5c220b907f57", "google-lsa-missed-call-charges-2026": "1642720839525-318432bf1f6d", "how-herrmann-kept-running-during-an-unexpected-outage": "1597502310092-31cdaa35b46d", "five-roofing-best-practices": "1633759593085-1eaeb724fc88", "new-moat": "1788131735090-fa53f5f377bb", "ai-csr-features-that-matter-most-during-busy-season": "1553775282-20af80779df7", "ai-blog-tcmp": "1683921045461-b8dc5ad37740", "why-avoca-has-a-human-in-the-loop-program": "1791481512258-db981df780ae", "avoca-raises-125m-series-b-1b-valuation": "1587582423116-ec07293f0395", "lessons-from-ai-front-office-deployments": "1651195297119-afc97f14a40d", "ai-powered-campaigns-that-actually-book-jobs": "1621905253185-95614217f357", "building-a-customer-centric-team-why-avocas-engineers-sit-with-your-front-office-managers": "1758876020198-bf12be71473f", "home-services-operators-pe-ai-staying-ahead": "1779397144441-63857e244892", "why-i-build-at-avoca": "1648747067002-e0872aae5eac", "ai-workforce-evolution": "1667207591431-0366faabde1a", "ai-powered-advantages-for-home-service-businesses": "1635424824849-1b09bdcc55b1", "starting-and-growing-an-hvac-business-a-guide": "1681042803902-f79c240d8f03", "how-much-does-an-answering-service-cost-a-guide-for-businesses": "1620082691363-8283e2f7bf61", "hvac-business-development-success-coaching": "1506784983877-45594efa4cbe", "smart-businesses-are-winning-with-automation-trends": "1758101755915-462eddc23f57", "hvac-sensors-operations": "1545259741-2ea3ebf61fa3", "ruby-answering-service-details-pricing-alternatives": "1529651737248-dad5e287768e", "mini-duct-hvac-pros-cons": "1558358235-a0a93f68a52c", "hvac-business-plan-guide-template": "1587135991058-8816b028691f", "hvac-contractor-marketing-strategies-generating-leads": "1610472182403-799076977184", "voicenation-answering-service-features-price-alternatives": "1642720839525-318432bf1f6d", "hvac-market-growth-forecast": "1776860153678-b204dccd0f65", "high-velocity-hvac-systems-pros-cons": "1786840671711-bdabee8634cf", "vfd-hvac-advantages": "1660330589693-99889d60181e", "hvac-inventory-management-tracking-parts-consumables": "1794941437452-4abd10d9d58a", "hvac-contractors-and-industry-trends-in-the-us": "1776860155275-eee24bfb1dee", "key-strategies-customer-relations-hvac": "1758798157512-f0a864c696c9", "generate-more-hvac-leads-strategies-tips": "1698479603408-1a66a6d9e80f", "hvac-business-starting-guide": "1780445392462-b7761551820c", "hvac-marketing-strategies-for-generating-leads-in-2025": "1718203862467-c33159fdc504", "choosing-best-answering-services-for-small-businesses-in-2025": "1646227655588-b44f246c04fb", "podcasts-that-help-your-hvac-businesses-grow---part-1": "1767474365536-ef81bfa24c8a", "ai-virtual-assistants-for-customer-services-advantages-statistics": "1791481512258-db981df780ae", "ai-in-hvac-call-centers-benefits-applications-and-future-trends": "1560264280-88b68371db39", "should-you-switch-from-ivr-to-ai-voice-assistants": "1621255457330-7ef4e88ec27f"};
  // (Dec 14) each post uses its live blog image (Sanity mainImage); the Unsplash match is only a fallback for a post without one
  // (Dec 14) Ava's ring-style thumbnails (house style) replace the live images that didn't match it; the top three (featured) keep their photos
  const RING = ["avoca-responder-books-more-than-typical-csr", "elitecall-partnership", "launchpad-onboarding-for-operators-who-move-fast", "how-herrmann-kept-running-during-an-unexpected-outage", "five-roofing-best-practices", "why-i-build-at-avoca", "ai-workforce-evolution", "ai-powered-advantages-for-home-service-businesses", "how-much-does-an-answering-service-cost-a-guide-for-businesses", "smart-businesses-are-winning-with-automation-trends"];
  ALL.forEach((p) => { if (RING.includes(p.slug)) p.img = `/assets/blog-thumbs/${p.slug}.jpg`; });
  ALL.forEach((p, i) => (p.thumb = p.img || `https://images.unsplash.com/photo-${BY_SLUG[p.slug] || PACK[i % PACK.length]}?fit=crop&q=74`));
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const img = (u, w) => (u ? `${u}${u.includes("?") ? "&" : "?"}w=${w}&auto=format` : "");
  const date = (d) => (d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "");
  const url = (p) => `/blog/${encodeURIComponent(p.slug)}`;
  const ico = (d) => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  // the five filter topics (extract-blog.py groups the CMS categories into these)
  const TOPICS = [
    ["AI", ico("M8 1.8l1.5 4.7 4.7 1.5-4.7 1.5L8 14.2 6.5 9.5 1.8 8l4.7-1.5z")],
    ["Insights", ico("M6 13.5h4M6.2 11.3h3.6M8 1.8a4.2 4.2 0 0 0-2.4 7.7v1.8h4.8V9.5A4.2 4.2 0 0 0 8 1.8z")],
    ["Strategy", ico("M8 14.2A6.2 6.2 0 1 1 8 1.8a6.2 6.2 0 0 1 0 12.4zM8 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM8 8.4a.4.4 0 1 1 0-.8.4.4 0 0 1 0 .8z")],
    ["Product", ico("M8 1.8l5.6 3v6.4L8 14.2l-5.6-3V4.8zM2.4 4.8L8 7.9l5.6-3.1M8 7.9v6.3")],
    ["Company", ico("M2.5 14.2V3.2h6.5v11M9 6.6h4.5v7.6M1.2 14.2h13.6M4.6 5.8h2.3M4.6 8.6h2.3M4.6 11.4h2.3")],
  ];
  const topicIco = (t) => (TOPICS.find(([n]) => n === t) || [, ""])[1];
  const meta = (p) => `<span class="bl-meta"><span>${esc(p.category)}</span><i aria-hidden="true"></i><span>${date(p.date)}</span></span>`;
  const card = (p) => `<a class="bl-card" href="${url(p)}">
      <span class="bl-card-img"><img loading="lazy" src="${img(p.thumb, 720)}" alt=""></span>
      <span class="bl-card-txt"><b>${esc(p.title)}</b>${meta(p)}</span>
    </a>`;

  // ================= index =================
  const home = document.getElementById("blogHome");
  if (home) {
    const qs = new URLSearchParams(location.search);
    const feat = ALL.find((p) => p.featured) || ALL[0];
    // hero: the lead story on columns 1-8, two more featured posts stacked on 9-12 (flagged featured first, then the newest with images)
    const side = [...ALL.filter((p) => p !== feat && p.featured), ...ALL.filter((p) => p !== feat && !p.featured)].slice(0, 2);
    const heroSet = new Set([feat, ...side]);
    document.getElementById("blFeature").innerHTML = `<div class="bl-hero-grid">
        <a class="bl-lead" href="${url(feat)}">
          <span class="bl-lead-img">${LEAD_VIDEO[feat.slug] ? `<video class="on" muted loop playsinline autoplay preload="auto" poster="https://image.mux.com/${LEAD_VIDEO[feat.slug]}/thumbnail.webp?width=1600&time=0" aria-hidden="true"></video>` : `<img src="${img(feat.thumb, 1600)}" alt="">`}</span>
          <span class="bl-lead-txt">
            <span class="bl-chips"><i>${topicIco(feat.topic)}${esc(feat.category)}</i><i>${date(feat.date)}</i></span>
            <b>${esc(feat.title)}</b>
            ${feat.excerpt ? `<span class="bl-lead-ex">${esc(feat.excerpt)}</span>` : ""}
          </span>
        </a>
        ${LEAD_VIDEO[feat.slug] ? `<button class="bl-vid-btn" type="button" aria-label="Pause video" data-state="playing"><svg class="vid-pp" data-lt="play-pause" data-lt-toggle="morph-pause" data-lt-watch="data-state=playing" viewBox="0 0 16 16" aria-hidden="true"><path class="i-pause" d="M4 3h3v10H4zM9 3h3v10H9z"/><path class="i-play" d="M5 3l8 5-8 5z"/></svg></button>` : ""}
        <div class="bl-side">
          ${side.map((p) => `<a class="bl-side-item" href="${url(p)}">
            <span class="bl-side-img"><img loading="lazy" src="${img(p.thumb, 640)}" alt=""></span>
            <span class="bl-side-txt"><b>${esc(p.title)}</b><span class="bl-side-date"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Z"/></svg>${date(p.date)}</span></span>
          </a>`).join("")}
        </div>
      </div>`;
    // the lead story sticks under the nav while the side posts scroll past it
    const navEl = document.querySelector(".nav, header nav, header");
    const stickTop = () => document.documentElement.style.setProperty("--bl-stick", Math.max(0, Math.round(navEl?.getBoundingClientRect().bottom || 0)) + 24 + "px");
    stickTop(); addEventListener("scroll", stickTop, { passive: true }); addEventListener("resize", stickTop);
    // (Dec 15) Esteban: the lead is only the video (no photo under it, poster = its first frame), so nothing swaps when it starts
    // lead story video (Mux HLS): plays muted on load, starts on the 1080p rendition; reduced motion waits for the button
    const lv = document.querySelector(".bl-lead-img video");
    if (lv) {
      const src = `https://stream.mux.com/${LEAD_VIDEO[feat.slug]}.m3u8`;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const btn = document.querySelector(".bl-vid-btn");
      const go = () => { if (!still) lv.play().catch(() => {}); };
      if (still) lv.removeAttribute("autoplay");
      if (window.Hls && Hls.isSupported()) {
        const hls = new Hls({ capLevelToPlayerSize: true, startLevel: -1, maxBufferLength: 10, maxMaxBufferLength: 20 });
        hls.on(Hls.Events.MANIFEST_PARSED, (_, d) => { hls.startLevel = hls.nextLevel = d.levels.length - 1; go(); });
        hls.loadSource(src); hls.attachMedia(lv);
      } else if (lv.canPlayType("application/vnd.apple.mpegurl")) { lv.src = src; go(); }
      const sync = () => { const on = !lv.paused; btn.dataset.state = on ? "playing" : "paused"; btn.setAttribute("aria-label", on ? "Pause video" : "Play video"); };
      lv.addEventListener("playing", () => { lv.classList.add("on"); sync(); });
      lv.addEventListener("pause", sync);
      btn.addEventListener("click", () => (lv.paused ? lv.play().catch(() => {}) : lv.pause()));
      sync();
    }
    const PAGE = 9;
    const st = { topic: qs.get("topic") || "", q: "", author: qs.get("author") || "", shown: PAGE };
    const topics = TOPICS.filter(([n]) => ALL.some((p) => p.topic === n));
    const tEl = document.getElementById("blTopics"), grid = document.getElementById("blGrid"), more = document.getElementById("blMore");
    const authorName = st.author && (ALL.flatMap((p) => p.authors).find((a) => a.slug === st.author) || {}).name;
    const renderTopics = () => {
      tEl.innerHTML = (authorName ? `<button type="button" class="bl-topic bl-by" aria-pressed="true" data-author>By ${esc(authorName)}<span aria-hidden="true">×</span></button>` : "")
        + topics.map(([n, i]) => `<button type="button" class="bl-topic" aria-pressed="${st.topic === n}" data-t="${n}">${i}${n}</button>`).join("");
      // (Dec 15) phones: the chips become a Topics button (same UX as Industries on Customers): "All topics" eyebrow, icon per topic
      const tm = document.getElementById("blTopMenu"); if (!tm) return;
      tm.innerHTML = `<button type="button" class="bl-menu-h" role="menuitemradio" aria-checked="${!st.topic}" data-top="">All topics</button>`
        + topics.map(([n, i]) => `<button type="button" role="menuitemradio" aria-checked="${st.topic === n}" data-top="${n}"><span class="bl-mi">${i}${n}</span></button>`).join("");
      document.getElementById("blTopLbl").textContent = st.topic || "Topics"; document.getElementById("blTopBtn").classList.toggle("on", !!st.topic);
    };
    document.getElementById("blTopMenu")?.addEventListener("click", (e) => { const b = e.target.closest("[data-top]"); if (!b) return; st.topic = b.dataset.top; st.shown = PAGE; renderTopics(); draw();
      e.currentTarget.hidden = true; document.getElementById("blTopBtn").setAttribute("aria-expanded", "false"); });
    // sort + view (grid / list) live with the filters; the view is remembered in this browser
    st.sort = "new"; try { st.view = localStorage.getItem("avoca-blog-view") || "grid"; } catch (e) { st.view = "grid"; }
    const SORTS = [["new", "Newest"], ["old", "Oldest"], ["az", "A–Z"]];
    const sorter = { new: (a, b) => String(b.date).localeCompare(String(a.date)), old: (a, b) => String(a.date).localeCompare(String(b.date)), az: (a, b) => a.title.localeCompare(b.title) };
    const list = () => {
      const q = st.q.trim().toLowerCase();
      return ALL.slice().sort(sorter[st.sort]).filter((p) => (!st.topic || p.topic === st.topic)
        && (!st.author || p.authors.some((a) => a.slug === st.author))
        && (!q || `${p.title} ${p.excerpt} ${p.category}`.toLowerCase().includes(q))
        && (st.topic || q || st.author || !heroSet.has(p))); // the four hero posts sit up top until you filter
    };
    const draw = () => {
      const l = list();
      grid.innerHTML = l.slice(0, st.shown).map(card).join("");
      document.getElementById("blEmpty").hidden = !!l.length;
      document.getElementById("blMoreWrap").hidden = l.length <= st.shown;
    };
    tEl.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if ("author" in b.dataset) { st.author = ""; history.replaceState(null, "", location.pathname); renderMenus?.(); }
      else st.topic = st.topic === b.dataset.t ? "" : b.dataset.t;
      st.shown = PAGE; renderTopics(); draw();
    });
    let tmr; document.getElementById("blSearch").addEventListener("input", (e) => { clearTimeout(tmr); tmr = setTimeout(() => { st.q = e.target.value; st.shown = PAGE; draw(); }, 120); });
    more.addEventListener("click", () => { st.shown += PAGE; draw(); });
    // ---- right-hand tools: search (icon that opens), Filter (writers), Sort, Grid / List ----
    const pops = [...home.querySelectorAll(".bl-pop")];
    const closeAll = (except) => pops.forEach((p) => { if (p === except) return; p.querySelector(".bl-menu").hidden = true; p.querySelector(".bl-tool").setAttribute("aria-expanded", "false"); });
    pops.forEach((p) => p.querySelector(".bl-tool").addEventListener("click", (e) => {
      e.stopPropagation(); const m = p.querySelector(".bl-menu"), open = m.hidden; closeAll(p); m.hidden = !open; e.currentTarget.setAttribute("aria-expanded", String(open));
    }));
    document.addEventListener("click", (e) => { if (!e.target.closest(".bl-pop")) closeAll(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });
    const writers = [...new Map(ALL.flatMap((p) => p.authors).filter((a) => a.slug).map((a) => [a.slug, a.name])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
    const fMenu = document.getElementById("blFilterMenu"), sMenu = document.getElementById("blSortMenu"), fBtn = document.getElementById("blFilterBtn");
    const renderMenus = () => {
      fMenu.innerHTML = `<p class="bl-menu-h">Written by</p>` + [["", "Anyone"], ...writers].map(([slug, name]) => `<button type="button" role="menuitemradio" aria-checked="${st.author === slug}" data-author="${slug}">${esc(name)}</button>`).join("");
      sMenu.innerHTML = SORTS.map(([k, l]) => `<button type="button" role="menuitemradio" aria-checked="${st.sort === k}" data-sort="${k}">${l}</button>`).join("");
      document.getElementById("blSortLbl").textContent = st.sort === "new" ? "Sort" : SORTS.find(([k]) => k === st.sort)[1];
      fBtn.classList.toggle("on", !!st.author);
    };
    fMenu.addEventListener("click", (e) => { const b = e.target.closest("[data-author]"); if (!b) return; st.author = b.dataset.author; st.shown = PAGE; renderMenus(); renderTopics(); draw(); closeAll(); });
    sMenu.addEventListener("click", (e) => { const b = e.target.closest("[data-sort]"); if (!b) return; st.sort = b.dataset.sort; st.shown = PAGE; renderMenus(); draw(); closeAll(); });
    const views = [...home.querySelectorAll(".bl-view")];
    const setView = (v) => { st.view = v; grid.dataset.view = v; views.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === v))); try { localStorage.setItem("avoca-blog-view", v); } catch (e) {} };
    views.forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
    const sw = document.getElementById("blSearchWrap"), si = document.getElementById("blSearch");
    sw.addEventListener("click", () => { sw.classList.add("open"); si.focus(); });
    si.addEventListener("blur", () => { if (!si.value) sw.classList.remove("open"); });
    setView(st.view); renderMenus();
    renderTopics(); draw();
  }

  // ================= post =================
  const post = document.getElementById("blogPost");
  if (!post) return;
  const slug = (new URLSearchParams(location.search).get("slug") || (location.pathname.match(/^\/blog\/([^/]+)\/?$/) || [])[1]);  // /blog/<slug> via rewrite, or ?slug=
  const p = ALL.find((x) => x.slug === slug) || ALL[0];
  document.title = `${p.title} | Avoca`;
  const md = document.querySelector('meta[name="description"]'); if (md && p.excerpt) md.setAttribute("content", p.excerpt);
  const ld = document.createElement("script"); ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, datePublished: p.date,
    author: p.authors.map((a) => ({ "@type": "Person", name: a.name })), publisher: { "@type": "Organization", name: "Avoca", url: "https://www.avoca.ai" },
    ...(p.img ? { image: img(p.img, 1400) } : {}) });
  document.head.appendChild(ld);

  document.getElementById("csTitle").textContent = p.title;
  // post titles use the readable sans (the display face is kept for the homepage hero only)
  const dek = document.getElementById("bpDek"); if (p.excerpt) dek.textContent = p.excerpt; else dek.remove();
  const byline = p.authors.length ? p.authors.map((a) => esc(a.name)).join(", ") : "Avoca team";
  // "Written by" at the top of the post, under the title and dek
  // (Dec 11) with named authors, their cards (below) move up here instead of this single line
  if (!p.authors.length) document.querySelector(".bp-actions")?.insertAdjacentHTML("beforebegin", `<p class="bp-by">Written by <b>${byline}</b></p>`);
  // the facts live in the sidebar as icon lists (same as the customer story's Company / Avoca products groups)
  const I_PER = ico("M8 8a2.8 2.8 0 1 0 0-5.6A2.8 2.8 0 0 0 8 8zM2.6 14c.5-2.6 2.7-4.3 5.4-4.3s4.9 1.7 5.4 4.3");
  const I_CAL = ico("M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 2v3M10.5 2v3"), I_CLK = ico("M8 14.2A6.2 6.2 0 1 1 8 1.8a6.2 6.2 0 0 1 0 12.4zM8 4.6V8l2.4 1.6");
  const row = (ic, t) => (t ? `<li><span class="ic">${ic}</span>${t}</li>` : "");
  const sideFacts = `
      <div class="cs-group"><p class="cs-eb">Written by</p><ul>${(p.authors.length ? p.authors : [{ name: "Avoca team" }]).map((a) => row(I_PER, esc(a.name))).join("")}</ul></div>
      <div class="cs-group"><p class="cs-eb">Published</p><ul>${row(I_CAL, date(p.date))}${p.readMin ? row(I_CLK, `${p.readMin} min read`) : ""}</ul></div>
      <div class="cs-group"><p class="cs-eb">Topic</p><ul><li><a class="bp-topic" href="blog.html?topic=${encodeURIComponent(p.topic)}"><span class="ic">${topicIco(p.topic)}</span>${esc(p.category)}</a></li></ul></div>`;
  const lead = document.getElementById("bpLead");
  lead.nextElementSibling?.classList.contains("cs-rule") && lead.nextElementSibling.remove(); // its divider goes too (it would cut through the sidebar facts)
  lead.remove(); // blog posts open straight into the text: no lead image (the Sanity image still feeds the share/JSON-LD tags)
  const art = document.getElementById("csBody");
  art.innerHTML = p.html;
  // a full-page divider (like the customer story) between the intro and the first section; its rail markers line up with the column edges
  const h2a = art.querySelector(":scope > h2");
  if (h2a && h2a !== art.firstElementChild) {
    const rule = document.createElement("div"); rule.className = "cs-rule bp-intro-rule"; rule.setAttribute("aria-hidden", "true"); rule.innerHTML = "<i></i><i></i>";
    art.insertBefore(rule, h2a);
    const col = art.closest(".cs-main");
    const fit = () => { const c = col.getBoundingClientRect(), r = rule.getBoundingClientRect(); rule.style.setProperty("--l", c.left - r.left + "px"); rule.style.setProperty("--r", r.right - c.right + "px"); };
    fit(); addEventListener("resize", fit);
  }

  // authors: the card from the Figma; "More from" filters the index to that writer
  const au = document.getElementById("bpAuthors");
  if (p.authors.length) {
    au.innerHTML = `<p class="bp-eb">Written by</p>` + p.authors.map((a) => `<div class="bp-author">
        ${a.headshot ? `<img src="${img(a.headshot, 160)}" alt="">` : `<span class="bp-ph" aria-hidden="true">${esc(a.name[0])}</span>`}
        <div class="bp-au-txt"><b>${esc(a.name)}</b><span>${esc(a.role)}</span></div>
        ${a.linkedin ? `<a class="btn bp-connect" data-variant="block" data-blk="in" data-blk-lock data-tone="cream" href="${esc(a.linkedin)}" target="_blank" rel="noopener">Connect with ${esc(a.name.split(" ")[0])}</a>` : ""}
      </div>`).join("");
    // (Dec 11) the author cards sit at the top of the post, above the fold, under the title and dek
    const acts = document.querySelector(".bp-actions");
    if (acts) { au.classList.add("bp-authors-top"); acts.before(au); }
    // (Dec 14) with no dek, the intro paragraphs are the description: the authors go under them, above the first divider
    const introRule = art.querySelector(":scope > .bp-intro-rule");
    if (!document.getElementById("bpDek") && introRule) introRule.before(au);
  } else au.remove();

  // side rail: contents ruler + subscribe
  const toc = p.toc || [];
  document.getElementById("csSide").innerHTML = `
    <div class="bp-top"><div class="bp-facts">
    <a class="cs-back" href="blog.html"><svg data-lt="arrow-right" data-lt-rot="-135" viewBox="0 0 12 12" aria-hidden="true"><path d="M9 9L3 3M8 3H3v5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>All articles</a>
    ${sideFacts}
    </div></div>
    <div class="cs-stick">
      ${toc.length > 1 ? `<nav class="cs-toc" aria-label="On this page">${toc.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join("")}</nav>` : ""}
      <form class="cs-form bp-sub" novalidate>
        <label class="cta-f cs-email"><input type="email" placeholder="Email" aria-label="Email" autocomplete="email"></label>
        <p class="cs-err" hidden>Add in your email.</p>
        <p class="dm-terms">By subscribing, you agree to our <a href="/legal/terms-and-conditions">Terms and Conditions</a>.</p>
        <button type="submit" class="btn" data-variant="block" data-blk="in" data-blk-lock data-cta data-tone="navy">Subscribe</button>
        <div class="cs-done bp-sub-done" hidden role="status"><span class="bp-sub-ic" aria-hidden="true"></span><p>You're subscribed. New posts land in your inbox.</p></div>
      </form>
    </div>`;
  const sub = post.querySelector(".bp-sub");
  sub.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sub.querySelector("input").value.trim());
    sub.querySelector(".cs-err").hidden = ok; if (!ok) return;
    window.avocaSubscribe?.(sub.querySelector("input").value, "Blog subscribe", { subscribed_to_newsletter: true });
    sub.querySelectorAll(".cs-email, button").forEach((x) => (x.hidden = true)); sub.querySelector(".cs-done").hidden = false;
    // (Dec 14) success: the Lordicon check-circle draws in (in-reveal) above the message
    const ic = sub.querySelector(".bp-sub-ic");
    if (window.lottie && ic) fetch("/assets/lottie/badge-check.json").then((r) => r.json()).then((d) => {
      const a = lottie.loadAnimation({ container: ic, renderer: "svg", loop: false, autoplay: false, animationData: d });
      const m = (d.markers || []).find((k) => k.cm === "in-reveal") || { tm: 0, dr: 60 };
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) a.goToAndStop(m.tm + m.dr - 1, true); else a.playSegments([m.tm, m.tm + m.dr], true);
    }).catch(() => {});
  });

  // ---- same sticky-rail behaviour as the customer story (customers.js): the rail starts level with the article,
  //      and a tick ruler magnifies around the reading position ----
  const stick = post.querySelector(".cs-stick"), rule = post.querySelector(".cs-rule"), mainEl = post.querySelector(".cs-main");
  const align = () => {
    stick.style.marginTop = "0px";
    const top = post.querySelector(".bp-top"); top.style.height = "";
    if (matchMedia("(max-width: 900px)").matches) return;
    // the back link + facts stay stuck until they reach the intro divider: their track ends 40px above it
    const iRule = art.querySelector(":scope > .bp-intro-rule");
    if (iRule) top.style.height = Math.max(top.offsetHeight, iRule.getBoundingClientRect().top - top.getBoundingClientRect().top - 40) + "px";
    // the contents + subscribe start level with the article, below the divider under the hero visual (as on the customer story)
    // when the intro divider is there, the contents start level with the first section heading below it (flush with the article's sections)
    const anchor = art.querySelector(":scope > .bp-intro-rule + h2") || art;
    stick.style.marginTop = Math.max(0, anchor.getBoundingClientRect().top - stick.getBoundingClientRect().top) + "px";
  };
  addEventListener("load", align); addEventListener("resize", align); align(); document.fonts?.ready.then(align);
  const links = [...post.querySelectorAll(".cs-toc a")];
  const heads = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
  const tocEl = post.querySelector(".cs-toc");
  let ticks = [];
  function buildRuler() {
    if (!tocEl) return;
    tocEl.querySelector(".cs-ticks")?.remove();
    const box = document.createElement("div"); box.className = "cs-ticks"; box.setAttribute("aria-hidden", "true");
    const h = tocEl.offsetHeight, secY = links.map((a) => a.offsetTop + a.offsetHeight / 2);
    ticks = [];
    for (let y = 2; y < h - 1; y += 6) if (secY.every((s) => Math.abs(s - y) > 3)) ticks.push({ y, sec: false });
    secY.forEach((y) => ticks.push({ y, sec: true }));
    ticks.sort((a, b) => a.y - b.y).forEach((t) => { t.el = document.createElement("i"); t.el.className = t.sec ? "sec" : ""; t.el.style.top = t.y + "px"; box.appendChild(t.el); });
    tocEl.prepend(box); tocEl._sec = secY;
  }
  const spy = () => {
    if (!heads.length) return;
    let k = 0; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 160) k = i; });
    links.forEach((a, i) => { a.classList.toggle("on", i === k); a.classList.toggle("past", i < k); });
    if (!ticks.length) return;
    const sec = tocEl._sec, a0 = heads[k].getBoundingClientRect().top, nxt = heads[k + 1];
    const a1 = nxt ? nxt.getBoundingClientRect().top : art.getBoundingClientRect().bottom;
    const f = heads[0].getBoundingClientRect().top > 160 ? 0 : Math.max(0, Math.min(1, (160 - a0) / Math.max(1, a1 - a0)));
    const pos = sec[k] + ((sec[k + 1] ?? tocEl.offsetHeight) - sec[k]) * f;
    ticks.forEach((t) => {
      const near = Math.exp(-((t.y - pos) ** 2) / (2 * 11 ** 2));
      t.el.style.width = (t.sec ? 20 : 7) + 16 * near + "px";
      t.el.classList.toggle("done", t.y <= pos + 1);
    });
  };
  buildRuler(); addEventListener("resize", () => { buildRuler(); spy(); }); addEventListener("load", () => { buildRuler(); spy(); });
  addEventListener("scroll", spy, { passive: true }); spy();

  // ---- Related articles: matching tags (topic, category, writer); switch one off and the three closest are re-picked ----
  const tagsOf = (x) => [
    x.topic && { k: "topic", label: x.topic, icon: topicIco(x.topic) },
    x.category && x.category !== x.topic && x.category !== "Article" && { k: "category", label: x.category, icon: ico("M2 2.5h5.2l6.8 6.8-4.7 4.7L2.5 7.2zM5 5.2h.1") },
    x.authors[0] && { k: "author", label: x.authors[0].name, icon: ico("M8 8a2.8 2.8 0 1 0 0-5.6A2.8 2.8 0 0 0 8 8zM2.6 14c.5-2.6 2.7-4.3 5.4-4.3s4.9 1.7 5.4 4.3") },
  ].filter(Boolean);
  const mine = tagsOf(p), on = new Set(mine.map((t) => t.k));
  const others = ALL.filter((x) => x !== p);
  const tagEl = document.getElementById("bpTags"), rel = document.getElementById("bpRelated");
  function renderRelated() {
    tagEl.innerHTML = mine.filter((t) => on.has(t.k)).map((t) => `<button type="button" class="mc-tag" data-k="${t.k}" aria-label="Remove ${esc(t.label)}">
      <span class="mc-ic">${t.icon}</span><span>${esc(t.label)}</span><span class="mc-x" aria-hidden="true">×</span></button>`).join("");
    tagEl.hidden = !on.size; document.getElementById("bpEmpty").hidden = !!on.size;
    const want = mine.filter((t) => on.has(t.k));
    const score = (x) => { const tx = tagsOf(x); return want.reduce((s, t) => s + (tx.some((u) => u.k === t.k && u.label === t.label) ? (t.k === "topic" ? 3 : t.k === "category" ? 2 : 1) : 0), 0); };
    const picks = others.map((x, i) => ({ x, s: score(x), i })).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 3).map((o) => o.x);
    rel.classList.add("swap");
    setTimeout(() => { rel.innerHTML = picks.map(card).join(""); rel.classList.remove("swap"); }, rel.children.length ? 180 : 0);
  }
  tagEl.addEventListener("click", (e) => { const b = e.target.closest(".mc-tag"); if (!b) return; on.delete(b.dataset.k); renderRelated(); });
  renderRelated();
})();

// topic tags row: mark which edges are clipped so blog.css fades them (the row scrolls instead of squashing the tags)
(() => {
  const t = document.querySelector(".blog-home .bl-topics"); if (!t) return;
  const set = () => { const l = t.scrollLeft > 2, r = t.scrollLeft + t.clientWidth < t.scrollWidth - 2; t.dataset.fade = [l && "l", r && "r"].filter(Boolean).join(" "); };
  t.addEventListener("scroll", set, { passive: true }); addEventListener("resize", set);
  new ResizeObserver(set).observe(t); new MutationObserver(set).observe(t, { childList: true }); set();
})();
