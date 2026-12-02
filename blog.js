/* Blog (Newsroom): index (blog.html) + post (blog-post.html?slug=…), rendered from data/blog.js (Sanity, neepyjvo / production).
 * Same UX as the Customers CMS: featured hero, topic filters + search, card grid; post page with the sticky contents ruler,
 * an inline subscribe form, author card and "Related articles" whose matching tags can be switched off. */
(() => {
  const ALL = (window.AVOCA_BLOG || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  if (!ALL.length) return;
  // Thumbnails: one curated Unsplash pack (free Unsplash License; credits in data/unsplash-pack.json) instead of the mixed Sanity
  // covers, so the index reads as one set. Daylight trade work, hands and tools, no faces to camera; graded alike in blog.css.
  // Each post keeps the same photo everywhere (assigned in date order); the article page itself still opens on its Sanity image.
  const PACK = ["1676210134050-6f12c6898395", "1682345262055-8f95f3c513ea", "1633759593085-1eaeb724fc88", "1615974679600-665fb9468c4f",
    "1758101755915-462eddc23f57", "1780445392484-5fb7d5610708", "1650551182991-b07558247564", "1765518440022-10242cc86895",
    "1660330589693-99889d60181e", "1788616051964-19e17fe8e0b3", "1620653713380-7a34b773fef8", "1643509867448-57001e0c333d",
    "1646640381839-02748ae8ddf0", "1785484267229-6d038bfcaf96", "1761758674188-2b8e4c89c5e2", "1773430273016-630960da6aa7",
    "1635424824849-1b09bdcc55b1", "1625148230889-8195e85aae6b", "1667923006173-9e0d2251f608", "1562259929-b4e1fd3aef09"];
  ALL.forEach((p, i) => (p.thumb = `https://images.unsplash.com/photo-${PACK[i % PACK.length]}?fit=crop&q=74`));
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const img = (u, w) => (u ? `${u}${u.includes("?") ? "&" : "?"}w=${w}&auto=format` : "");
  const date = (d) => (d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "");
  const url = (p) => `blog-post.html?slug=${encodeURIComponent(p.slug)}`;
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
          <span class="bl-lead-img"><img src="${img(feat.thumb, 1600)}" alt=""></span>
          <span class="bl-lead-txt">
            <span class="bl-chips"><i>${topicIco(feat.topic)}${esc(feat.category)}</i><i>${date(feat.date)}</i></span>
            <b>${esc(feat.title)}</b>
            ${feat.excerpt ? `<span class="bl-lead-ex">${esc(feat.excerpt)}</span>` : ""}
          </span>
        </a>
        <div class="bl-side">
          ${side.map((p) => `<a class="bl-side-item" href="${url(p)}">
            <span class="bl-side-img"><img loading="lazy" src="${img(p.thumb, 640)}" alt=""></span>
            <span class="bl-side-txt"><b>${esc(p.title)}</b>${meta(p)}</span>
          </a>`).join("")}
        </div>
      </div>`;
    const PAGE = 9;
    const st = { topic: qs.get("topic") || "", q: "", author: qs.get("author") || "", shown: PAGE };
    const topics = TOPICS.filter(([n]) => ALL.some((p) => p.topic === n));
    const tEl = document.getElementById("blTopics"), grid = document.getElementById("blGrid"), more = document.getElementById("blMore");
    const authorName = st.author && (ALL.flatMap((p) => p.authors).find((a) => a.slug === st.author) || {}).name;
    const renderTopics = () => {
      tEl.innerHTML = (authorName ? `<button type="button" class="bl-topic bl-by" aria-pressed="true" data-author>By ${esc(authorName)}<span aria-hidden="true">×</span></button>` : "")
        + topics.map(([n, i]) => `<button type="button" class="bl-topic" aria-pressed="${st.topic === n}" data-t="${n}">${i}${n}</button>`).join("");
    };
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
  const slug = new URLSearchParams(location.search).get("slug");
  const p = ALL.find((x) => x.slug === slug) || ALL[0];
  document.title = `${p.title} | Avoca`;
  const md = document.querySelector('meta[name="description"]'); if (md && p.excerpt) md.setAttribute("content", p.excerpt);
  const ld = document.createElement("script"); ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, datePublished: p.date,
    author: p.authors.map((a) => ({ "@type": "Person", name: a.name })), publisher: { "@type": "Organization", name: "Avoca", url: "https://www.avoca.ai" },
    ...(p.img ? { image: img(p.img, 1400) } : {}) });
  document.head.appendChild(ld);

  document.getElementById("csTitle").textContent = p.title;
  const dek = document.getElementById("bpDek"); if (p.excerpt) dek.textContent = p.excerpt; else dek.remove();
  const byline = p.authors.length ? p.authors.map((a) => esc(a.name)).join(", ") : "Avoca team";
  // the facts live in the sidebar as icon lists (same as the customer story's Company / Avoca products groups)
  const I_PER = ico("M8 8a2.8 2.8 0 1 0 0-5.6A2.8 2.8 0 0 0 8 8zM2.6 14c.5-2.6 2.7-4.3 5.4-4.3s4.9 1.7 5.4 4.3");
  const I_CAL = ico("M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 2v3M10.5 2v3"), I_CLK = ico("M8 14.2A6.2 6.2 0 1 1 8 1.8a6.2 6.2 0 0 1 0 12.4zM8 4.6V8l2.4 1.6");
  const row = (ic, t) => (t ? `<li><span class="ic">${ic}</span>${t}</li>` : "");
  const sideFacts = `
      <div class="cs-group"><p class="cs-eb">Written by</p><ul>${(p.authors.length ? p.authors : [{ name: "Avoca team" }]).map((a) => row(I_PER, esc(a.name))).join("")}</ul></div>
      <div class="cs-group"><p class="cs-eb">Published</p><ul>${row(I_CAL, date(p.date))}${p.readMin ? row(I_CLK, `${p.readMin} min read`) : ""}</ul></div>
      <div class="cs-group"><p class="cs-eb">Topic</p><ul><li><a class="bp-topic" href="blog.html?topic=${encodeURIComponent(p.topic)}"><span class="ic">${topicIco(p.topic)}</span>${esc(p.category)}</a></li></ul></div>`;
  const lead = document.getElementById("bpLead");
  if (p.img) lead.innerHTML = `<img src="${img(p.img, 1600)}" alt="" width="${p.imgW || 1600}" height="${p.imgH || 900}">`; else lead.remove();
  const art = document.getElementById("csBody");
  art.innerHTML = p.html;

  // authors: the card from the Figma; "More from" filters the index to that writer
  const LI = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M13.6 1H2.4A1.4 1.4 0 0 0 1 2.4v11.2A1.4 1.4 0 0 0 2.4 15h11.2a1.4 1.4 0 0 0 1.4-1.4V2.4A1.4 1.4 0 0 0 13.6 1zM5.2 12.9H3.1V6.2h2.1v6.7zM4.1 5.3a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4zm8.8 7.6h-2.1V9.6c0-.8 0-1.8-1.1-1.8s-1.3.9-1.3 1.8v3.3H6.3V6.2h2v.9a2.2 2.2 0 0 1 2-1.1c2.1 0 2.5 1.4 2.5 3.2v3.7z"/></svg>';
  const au = document.getElementById("bpAuthors");
  if (p.authors.length) {
    au.innerHTML = `<p class="bp-eb">Written by</p>` + p.authors.map((a) => `<div class="bp-author">
        ${a.headshot ? `<img src="${img(a.headshot, 160)}" alt="">` : `<span class="bp-ph" aria-hidden="true">${esc(a.name[0])}</span>`}
        <div class="bp-au-txt"><b>${esc(a.name)}</b><span>${esc(a.role)}</span>${a.linkedin ? `<a class="bp-li" href="${esc(a.linkedin)}" target="_blank" rel="noopener" aria-label="${esc(a.name)} on LinkedIn">${LI}</a>` : ""}</div>
        ${a.slug ? `<a class="btn" data-variant="shift" data-tone="blue" data-size="sm" href="blog.html?author=${encodeURIComponent(a.slug)}">More from ${esc(a.name.split(" ")[0])}</a>` : ""}
      </div>`).join("");
  } else au.remove();

  // side rail: contents ruler + subscribe
  const toc = p.toc || [];
  document.getElementById("csSide").innerHTML = `
    <a class="cs-back" href="blog.html"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M9 9L3 3M8 3H3v5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>All articles</a>
    ${sideFacts}
    <div class="cs-stick">
      ${toc.length > 1 ? `<nav class="cs-toc" aria-label="On this page">${toc.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join("")}</nav>` : ""}
      <form class="cs-form bp-sub" novalidate>
        <label class="cta-f cs-email"><input type="email" placeholder="Work Email" aria-label="Work email" autocomplete="email"></label>
        <p class="cs-err" hidden>Add in your work email.</p>
        <button type="submit" class="btn" data-variant="shift" data-tone="navy">Subscribe</button>
        <p class="cs-done" hidden>You're subscribed. New posts land in your inbox.</p>
      </form>
    </div>`;
  const sub = post.querySelector(".bp-sub");
  sub.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sub.querySelector("input").value.trim());
    sub.querySelector(".cs-err").hidden = ok; if (!ok) return;
    sub.querySelectorAll(".cs-email, button").forEach((x) => (x.hidden = true)); sub.querySelector(".cs-done").hidden = false;
  });

  // ---- same sticky-rail behaviour as the customer story (customers.js): the rail starts level with the article,
  //      and a tick ruler magnifies around the reading position ----
  const stick = post.querySelector(".cs-stick"), rule = post.querySelector(".cs-rule"), mainEl = post.querySelector(".cs-main");
  const align = () => {
    stick.style.marginTop = "0px";
    if (matchMedia("(max-width: 900px)").matches) return;
    // the contents + subscribe start level with the article, below the divider under the hero visual (as on the customer story)
    stick.style.marginTop = Math.max(0, art.getBoundingClientRect().top - stick.getBoundingClientRect().top) + "px";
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
