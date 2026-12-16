/* Changelog post (changelog-post.html?slug=…): same UX as the blog post (blog.js) and customer story: title + description + meta,
 * lead image or video, the article with a sticky contents ruler and subscribe form, then "More updates" whose matching tags switch off.
 * Bodies: data/changelog-posts.js (fetch-changelog.py, Portable Text -> HTML). Entries: the #clEntries JSON the build embeds. */
(() => {
  const post = document.getElementById("clPost");
  const ALL = JSON.parse(document.getElementById("clEntries")?.textContent || "[]");
  const BODY = window.AVOCA_CHANGELOG_POSTS || {};
  if (!post || !ALL.length) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const img = (u, w) => (!u ? "" : u.includes("image.mux.com") ? `${u}&width=${w}` : `${u}${u.includes("?") ? "&" : "?"}w=${w}&auto=format`);
  const date = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const url = (p) => `changelog-post.html?slug=${encodeURIComponent(p.slug)}`;
  const ico = (d) => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  const PLAY = '<svg data-lt="play" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/></svg>';

  const slug = (new URLSearchParams(location.search).get("slug") || (location.pathname.match(/^\/changelog\/([^/]+)\/?$/) || [])[1]);
  const p = ALL.find((x) => x.slug === slug) || ALL[0];
  const B = BODY[p.slug] || { html: "", toc: [] };
  document.title = `${p.title} | Avoca`;
  const md = document.querySelector('meta[name="description"]'); if (md && p.desc) md.setAttribute("content", p.desc);

  document.getElementById("csTitle").textContent = p.title;
  const dek = document.getElementById("bpDek"); if (p.desc) dek.textContent = p.desc; else dek.remove();
  // the facts live in the sidebar as icon lists (same as the customer story)
  const I_CAL = ico("M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 2v3M10.5 2v3"), I_TAG = ico("M2 2.5h5.2l6.8 6.8-4.7 4.7L2.5 7.2zM5 5.2h.1");
  const tree = p.path ? `<ol class="cl-tree">${p.path.split(">").map((x, i) => `<li style="--l:${i}">${esc(x.trim())}</li>`).join("")}</ol>` : "";
  const sideFacts = `
      <div class="cs-group"><p class="cs-eb">Released</p><ul><li><span class="ic">${I_CAL}</span>${date(p.date)}</li></ul></div>
      <div class="cs-group"><p class="cs-eb">Type</p><ul><li><span class="ic">${I_TAG}</span>${esc(p.type)}</li>${p.area ? `<li><span class="ic">${ico("M8 1.8l5.6 3v6.4L8 14.2l-5.6-3V4.8zM2.4 4.8L8 7.9l5.6-3.1M8 7.9v6.3")}</span>${esc(p.area)}</li>` : ""}</ul></div>
      ${tree ? `<div class="cs-group"><p class="cs-eb">Where to find it</p>${tree}</div>` : ""}`;

  // lead: the entry's video (plays in place) or its image; the body's own first figure is dropped when it repeats the lead
  const lead = document.getElementById("bpLead");
  if (p.video) lead.innerHTML = `<div class="cl-vid" data-video="${esc(p.video)}"><img src="${img(p.image, 1600)}" alt=""><button type="button" class="cl-play" aria-label="Play the update">${PLAY}</button></div>`;
  else if (p.image) lead.innerHTML = `<img src="${img(p.image, 1600)}" alt="">`;
  else lead.innerHTML = '<div class="cl-thumb" aria-hidden="true"></div>';
  const art = document.getElementById("csBody");
  art.innerHTML = B.html || `<p>${esc(p.desc || "")}</p>`;
  if (p.video) art.querySelector(`.cl-vid[data-video="${CSS.escape(p.video)}"]`)?.remove();
  // the description above already says the opening line: don't repeat it in the body
  const norm = (t) => t.replace(/\s+/g, " ").trim();
  if (p.desc) [...art.querySelectorAll("p")].find((x) => norm(x.textContent) === norm(p.desc))?.remove();
  art.querySelectorAll(".cl-vid .cl-play").forEach((b) => (b.innerHTML = PLAY));

  // Mux videos: tap to play in place (native HLS on Safari, hls.js elsewhere)
  post.addEventListener("click", (e) => {
    const box = e.target.closest(".cl-vid"); if (!box || box.querySelector("video")) return;
    const v = document.createElement("video"), src = `https://stream.mux.com/${box.dataset.video}.m3u8`;
    v.controls = true; v.playsInline = true; v.autoplay = true; v.poster = box.querySelector("img")?.src || "";
    if (window.Hls?.isSupported()) { const h = new Hls({ capLevelToPlayerSize: true }); h.loadSource(src); h.attachMedia(v); } else if (v.canPlayType("application/vnd.apple.mpegurl")) v.src = src; // hls.js first: Chrome now says "maybe" to HLS but fails it
    box.querySelector("img")?.replaceWith(v); box.querySelector(".cl-play")?.remove(); v.play().catch(() => {});
  });

  // side rail: back link, contents, subscribe (same markup as the blog post)
  const toc = B.toc || [];
  document.getElementById("csSide").innerHTML = `
    <a class="cs-back" href="changelog.html"><svg data-lt="arrow-right" data-lt-rot="-135" viewBox="0 0 12 12" aria-hidden="true"><path d="M9 9L3 3M8 3H3v5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>All updates</a>
    ${sideFacts}
    <div class="cs-stick">
      ${toc.length > 1 ? `<nav class="cs-toc" aria-label="On this page">${toc.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join("")}</nav>` : ""}
      <form class="cs-form bp-sub" novalidate>
        <label class="cta-f cs-email"><input type="email" placeholder="Email" aria-label="Email" autocomplete="email"></label>
        <p class="cs-err" hidden>Add in your email.</p>
        <p class="dm-terms">By subscribing, you agree to our <a href="/legal/terms-and-conditions">Terms and Conditions</a>.</p>
        <button type="submit" class="btn" data-variant="shift" data-tone="navy">Get updates</button>
        <p class="cs-done" hidden>You're subscribed. New updates land in your inbox.</p>
      </form>
    </div>`;
  const sub = post.querySelector(".bp-sub");
  sub.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sub.querySelector("input").value.trim());
    sub.querySelector(".cs-err").hidden = ok; if (!ok) return;
    window.avocaSubscribe?.(sub.querySelector("input").value, "Changelog subscribe");
    sub.querySelectorAll(".cs-email, button").forEach((x) => (x.hidden = true)); sub.querySelector(".cs-done").hidden = false;
  });

  // sticky rail level with the article + the tick ruler that magnifies around the reading position (as blog.js)
  const stick = post.querySelector(".cs-stick");
  const align = () => {
    stick.style.marginTop = "0px";
    if (matchMedia("(max-width: 900px)").matches) return;
    // the contents + form start level with the article, below the divider under the hero visual (as on the customer story)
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
    ticks.forEach((t) => { const near = Math.exp(-((t.y - pos) ** 2) / (2 * 11 ** 2)); t.el.style.width = (t.sec ? 20 : 7) + 16 * near + "px"; t.el.classList.toggle("done", t.y <= pos + 1); });
  };
  buildRuler(); addEventListener("resize", () => { buildRuler(); spy(); }); addEventListener("load", () => { buildRuler(); spy(); });
  addEventListener("scroll", spy, { passive: true }); spy();

  // More updates: matching tags (type, area); switch one off and the three closest are re-picked, newest first on ties
  const card = (x) => `<a class="bl-card" href="${url(x)}">
      <span class="bl-card-img">${x.image ? `<img loading="lazy" src="${img(x.image, 720)}" alt="">` : '<span class="cl-thumb" aria-hidden="true"></span>'}</span>
      <span class="bl-card-txt"><b>${esc(x.title)}</b><span class="bl-meta"><span>${esc(x.type)}</span><i aria-hidden="true"></i><span>${date(x.date)}</span></span></span>
    </a>`;
  const tagsOf = (x) => [
    { k: "type", label: x.type, icon: ico("M2 2.5h5.2l6.8 6.8-4.7 4.7L2.5 7.2zM5 5.2h.1") },
    x.area && { k: "area", label: x.area, icon: ico("M8 1.8l5.6 3v6.4L8 14.2l-5.6-3V4.8zM2.4 4.8L8 7.9l5.6-3.1M8 7.9v6.3") },
  ].filter(Boolean);
  const mine = tagsOf(p), on = new Set(mine.map((t) => t.k)), others = ALL.filter((x) => x !== p);
  const tagEl = document.getElementById("bpTags"), rel = document.getElementById("bpRelated");
  function renderRelated() {
    tagEl.innerHTML = mine.filter((t) => on.has(t.k)).map((t) => `<button type="button" class="mc-tag" data-k="${t.k}" aria-label="Remove ${esc(t.label)}">
      <span class="mc-ic">${t.icon}</span><span>${esc(t.label)}</span><span class="mc-x" aria-hidden="true">×</span></button>`).join("");
    tagEl.hidden = !on.size; document.getElementById("bpEmpty").hidden = !!on.size;
    const want = mine.filter((t) => on.has(t.k));
    const score = (x) => { const tx = tagsOf(x); return want.reduce((s, t) => s + (tx.some((u) => u.k === t.k && u.label === t.label) ? (t.k === "type" ? 2 : 3) : 0), 0); };
    const picks = others.map((x, i) => ({ x, s: score(x), i })).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 3).map((o) => o.x);
    rel.classList.add("swap");
    setTimeout(() => { rel.innerHTML = picks.map(card).join(""); rel.classList.remove("swap"); }, rel.children.length ? 180 : 0);
  }
  tagEl.addEventListener("click", (e) => { const b = e.target.closest(".mc-tag"); if (!b) return; on.delete(b.dataset.k); renderRelated(); });
  renderRelated();
})();
