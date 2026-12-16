/* Podcast (podcast.html), laid out like linear.app/quality:
 *  - the current episode's Mux preview clip (hoverMuxPlaybackId, as on the current /media) loops top right; the copy (episode, title, summary, Play, Follow, date · length) bottom left
 *  - a strip of episode cards along the bottom; picking one (or the arrows / ← →) swaps everything in place
 *  - Season tabs beside the show name switch the strip; a season with no episodes yet shows a skeleton "Coming soon" card
 *  - Play (or P) opens the full YouTube episode over the page; Esc or × closes it
 * ?episode=<slug> opens an episode and stays in sync. Season comes from the slug ("…-s2-e1"), default 1. */
(() => {
  const D = window.AVOCA_PODCAST, page = document.getElementById("podPage");
  if (!D || !page || !D.episodes?.length) return;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const thumb = (e, w) => (e.muxPlaybackId ? `https://image.mux.com/${e.muxPlaybackId}/thumbnail.webp?width=${w}&time=8` : "");
  const date = (d) => (d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : "");
  const two = (n) => String(n).padStart(2, "0");
  const co = (e) => (e.company || e.name || "").split(" | ")[0].trim(); // the company, without the customer story's " | tagline"
  const ico = (k) => { const i = D.icons?.[k]; return i ? `<svg viewBox="${i.vb}" aria-hidden="true"><path fill="currentColor" d="${i.d}"/></svg>` : ""; };
  const CH = [["youtube", "YouTube"], ["spotify", "Spotify"], ["apple", "Apple Podcasts"]];
  const SEASONS = [2, 1]; // (Dec 16) Esteban: newest season first
  const OPEN = { 2: "from-the-ground-up-s2-e2" }; // (Dec 16) Esteban: season 2 opens on episode 2
  const eps = D.episodes.map((e) => ({ ...e, season: e.season ?? +((e.slug || "").match(/-s(\d+)-e\d+/)?.[1] ?? 1) }));
  const $ = (id) => document.getElementById(id);

  // show-level Follow row
  // (Dec 16) Esteban: each icon opens the current episode on that platform (the show page only where the episode has no link yet)
  const subs = (e) => { $("pdSubs").innerHTML = CH.filter(([k]) => e?.links?.[k] || D.show[k]).map(([k, n]) => { const u = e?.links?.[k];
    return `<a class="pd-ch" href="${esc(u || D.show[k])}" target="_blank" rel="noopener" aria-label="${u ? `Listen to this episode on ${n}` : `Follow on ${n}`}">${ico(k)}</a>`; }).join(""); };
  subs(null);

  // ---------- background clip ----------
  const bg = $("pdBg");
  // (Dec 15) Esteban: lazy video. The still paints first; the clip only loads once the page has finished
  // loading and the browser is idle; quick episode switching waits for the picker to settle; nothing loads on Save-Data / 2G;
  // the clip pauses while it's off screen or the tab is hidden.
  // hls.js is a deferred tag in the page (Osano blocks third-party scripts injected later); by the load event it is in
  const loadHls = () => Promise.resolve(window.Hls || null);
  const net = navigator.connection, LITE = !!(net && (net.saveData || /(^|-)2g$/.test(net.effectiveType || "")));
  const loaded$ = new Promise((ok) => (document.readyState === "complete" ? ok() : addEventListener("load", ok, { once: true })))
    .then(() => new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 1500 }) : setTimeout(ok, 200))));
  let hls = null, clipT = 0, clipN = 0, firstClip = true, onScreen = true, inView = true;
  const want = () => onScreen && inView && !document.hidden;
  const sync = () => { const v = bg.querySelector("video"); if (!v || !v.dataset.ready) return; want() ? v.play().catch(() => {}) : v.pause(); };
  new IntersectionObserver(([en]) => { inView = en.isIntersecting; sync(); }).observe(bg);
  document.addEventListener("visibilitychange", sync);
  function heroClip(e) {
    hls?.destroy(); hls = null; clearTimeout(clipT); const n = ++clipN;
    // the short muted preview clip the current site plays on thumbnail hover (/media); the full episode stream if there isn't one
    const clip = e.hoverMuxPlaybackId || e.muxPlaybackId;
    // (Dec 15) Esteban: no jump on load. The still is the clip's own frame at `at` and the clip starts playing from there, so the
    // fade from still to video stays on the same shot (the still was the episode at 8 s while the clip started at 0 s: another shot)
    const at = clip && clip !== e.muxPlaybackId ? 0 : 8;
    const still = clip ? `https://image.mux.com/${clip}/thumbnail.webp?width=1920&time=${at}` : thumb(e, 1920);
    bg.innerHTML = `<img src="${still}" alt=""${firstClip ? ' fetchpriority="high"' : ""} decoding="async">`;
    if (RM || LITE || !clip) return;
    const wait = firstClip ? loaded$ : new Promise((ok) => (clipT = setTimeout(ok, 350)));
    firstClip = false;
    wait.then(loadHls).catch(() => null).then((H) => {
      if (n !== clipN) return; // a newer episode was picked meanwhile
      const v = document.createElement("video"); v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none"; v.setAttribute("playsinline", "");
      bg.append(v);
      const src = `https://stream.mux.com/${clip}.m3u8`;
      // fade in only once it's playing from `at`, never on a frame from the start of the clip
      const show = () => { if (v.currentTime < at - 0.5) return; v.classList.add("on"); v.removeEventListener("playing", show); v.removeEventListener("timeupdate", show); };
      v.addEventListener("playing", show); v.addEventListener("timeupdate", show);
      // hls.js first: desktop Chrome now says it "maybe" plays HLS natively, then fails (MEDIA_ERR_SRC_NOT_SUPPORTED); native only where hls.js can't run (iOS Safari)
      if (H?.isSupported()) { hls = new H({ capLevelToPlayerSize: true, maxBufferLength: 10, maxMaxBufferLength: 20, startPosition: at }); hls.loadSource(src); hls.attachMedia(v); }
      else if (v.canPlayType("application/vnd.apple.mpegurl")) { v.addEventListener("loadedmetadata", () => { if (at && v.duration > at) v.currentTime = at; }, { once: true }); v.src = src; }
      else return;
      v.dataset.ready = "1";
      if (want()) v.play().catch(() => {});
    });
  }
  // the film overlay pauses the clip; it resumes on close
  const setOnScreen = (on) => { onScreen = on; sync(); };

  // description: two lines then …; when it's cut off, clicking it (or Enter / Space) shows the whole thing, again to fold it
  const dek = $("pdDek");
  function fitDek() {
    dek.classList.remove("open");
    const cut = !dek.hidden && dek.scrollHeight > dek.clientHeight + 1;
    dek.classList.toggle("more", cut);
    if (cut) { dek.tabIndex = 0; dek.setAttribute("role", "button"); dek.setAttribute("aria-expanded", "false"); }
    else { dek.removeAttribute("tabindex"); dek.removeAttribute("role"); dek.removeAttribute("aria-expanded"); }
  }
  const toggleDek = () => { if (!dek.classList.contains("more")) return; const open = dek.classList.toggle("open"); dek.setAttribute("aria-expanded", String(open)); };
  dek.addEventListener("click", toggleDek);
  dek.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); toggleDek(); } });
  addEventListener("resize", () => { if (!dek.classList.contains("open")) fitDek(); });
  document.fonts?.ready.then(() => { if (!dek.classList.contains("open")) fitDek(); }); // re-measure once the web font is in

  // ---------- copy ----------
  const copy = $("pdCopy");
  function renderCopy(e, animate) {
    $("pdEpn").textContent = `Season ${e.season} · Episode ${two(e.episodeNumber)}`;
    $("pdTitle").textContent = co(e);
    $("pdDek").textContent = e.summary || "";
    $("pdDek").hidden = !e.summary;
    fitDek();
    // the length sits beside Play episode; the Follow row ends with the date
    $("pdLen").textContent = e.duration || "";
    $("pdMeta").innerHTML = e.publishedDate ? "<i>·</i>" + esc(date(e.publishedDate)) : "";
    $("pdPlay").setAttribute("aria-label", `Play episode ${e.episodeNumber}: ${e.name}`);
    subs(e);
    if (animate && !RM) { copy.classList.remove("swap"); void copy.offsetWidth; copy.classList.add("swap"); }
  }

  // ---------- season tabs + strip ----------
  const tabs = $("pdSeasons"), list = $("pdEps");
  let loaded = false; // the first alignment is instant (no slide on load); after that the strip scrolls smoothly
  let season = 1, cur = 0;
  tabs.innerHTML = SEASONS.map((s) => `<button type="button" class="pd-season" role="tab" data-s="${s}" aria-selected="false">Season ${s}</button>`).join("");
  const inSeason = () => eps.map((e, i) => i).filter((i) => eps[i].season === season);
  function renderStrip() {
    tabs.querySelectorAll(".pd-season").forEach((b) => b.setAttribute("aria-selected", String(+b.dataset.s === season)));
    const idx = inSeason();
    list.innerHTML = idx.length
      ? idx.map((i) => { const e = eps[i]; return `<li><button type="button" class="pd-ep" data-i="${i}" aria-label="Episode ${e.episodeNumber}: ${esc(e.name)}">
          <span class="pd-ep-img"><img src="${thumb(e, 480)}" alt="" loading="lazy"></span>
          <span class="pd-ep-n">Episode ${two(e.episodeNumber)}</span><b>${esc(e.name)}</b></button></li>`; }).join("")
      : `<li><div class="pd-ep soon" aria-label="Season ${season} coming soon"><span class="pd-ep-img">Coming soon</span><span class="pd-ep-n">Season ${season}</span><b>Coming soon</b></div></li>`;
    markOn();
  }
  // the strip's scroll eases on the same curve and timing as the card resize (--pd-move / --pd-ease), instead of the browser's smooth scroll
  let glideRaf = 0;
  function glide(to) {
    cancelAnimationFrame(glideRaf);
    if (RM || !loaded) { list.scrollLeft = to; return; }
    const from = list.scrollLeft, d = to - from, t0 = performance.now(), dur = 600;
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // ease-in-out cubic ~ cubic-bezier(.65, 0, .35, 1)
    const step = (now) => { const t = Math.min(1, (now - t0) / dur); list.scrollLeft = from + d * ease(t); if (t < 1) glideRaf = requestAnimationFrame(step); };
    glideRaf = requestAnimationFrame(step);
  }
  function markOn(flush) {
    let on = null;
    list.querySelectorAll(".pd-ep[data-i]").forEach((b) => { const is = +b.dataset.i === cur; b.classList.toggle("on", is); b.setAttribute("aria-current", is ? "true" : "false"); if (is) on = b; });
    const idx = inSeason(), k = idx.indexOf(cur);
    page.querySelectorAll(".pd-arrow").forEach((b) => { b.disabled = !idx.length || (k < 0 ? false : (+b.dataset.d < 0 ? k === 0 : k === idx.length - 1)); });
    if (on) {
      // card k starts at k x (card + gap) (final widths, not mid-transition); stay at the start while the current card fits, else put it on the inset
      const cs = getComputedStyle(list), card = parseFloat(cs.getPropertyValue("--pd-card")), cardOn = parseFloat(cs.getPropertyValue("--pd-card-on")), gap = parseFloat(cs.getPropertyValue("--pd-gap"));
      const k = [...list.children].indexOf(on.parentElement), pad = parseFloat(cs.paddingLeft);
      // c = how many cards fit between the insets; show the window of c cards that contains the current one, starting on a card edge:
      // from the start while it fits, else the current card on the inset, but never past the last full window (no empty tail)
      const n = list.children.length, c = Math.max(1, Math.floor((list.clientWidth - pad * 2 - cardOn) / (card + gap)) + 1);
      // a picked card (click / arrows / ← →) goes flush with the left arrow; on load the window above, so the strip starts full
      const left = (flush ? k : k <= c - 1 ? 0 : Math.min(k, Math.max(0, n - c))) * (card + gap);
      if (Math.abs(list.scrollLeft - left) > 1) glide(left);
    }
  }

  function select(i, opts = {}) {
    cur = Math.max(0, Math.min(eps.length - 1, i)); const e = eps[cur];
    if (e.season !== season) { season = e.season; renderStrip(); } else markOn(opts.flush);
    heroClip(e); renderCopy(e, opts.animate);
    if (opts.push) { const u = new URL(location.href); u.searchParams.set("episode", e.slug); history.replaceState(null, "", u); }
  }
  function step(d) {
    const idx = inSeason(); if (!idx.length) return;
    const k = idx.indexOf(cur), next = k < 0 ? idx[0] : idx[Math.max(0, Math.min(idx.length - 1, k + d))];
    if (next !== cur || k < 0) select(next, { push: true, animate: true, flush: true });
  }
  list.addEventListener("click", (ev) => { const b = ev.target.closest(".pd-ep[data-i]"); if (b && +b.dataset.i !== cur) select(+b.dataset.i, { push: true, animate: true, flush: true }); });
  page.querySelectorAll(".pd-arrow").forEach((b) => b.addEventListener("click", () => step(+b.dataset.d)));
  tabs.addEventListener("click", (ev) => {
    const b = ev.target.closest(".pd-season"); if (!b || +b.dataset.s === season) return;
    season = +b.dataset.s; renderStrip();
    const o = eps.findIndex((e) => e.slug === OPEN[season]), first = o >= 0 ? o : inSeason()[0]; if (first != null) select(first, { push: true, animate: true, flush: true }); // (Dec 16) the opening episode sits flush with the arrows
  });

  // ---------- film overlay ----------
  const film = $("pdFilm"), player = $("pdPlayer");
  let opener = null;
  function openFilm() {
    const e = eps[cur]; if (!e.youtubeId) return;
    opener = document.activeElement;
    $("pdFilmTitle").innerHTML = `<span>Episode ${two(e.episodeNumber)}</span>${esc(e.name)}`;
    player.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${e.youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${esc(e.title || e.name)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    film.hidden = false; film.classList.remove("in"); void film.offsetWidth; film.classList.add("in");
    document.documentElement.style.overflow = "hidden";
    setOnScreen(false);
    $("pdClose").focus();
  }
  function closeFilm() {
    if (film.hidden) return;
    film.hidden = true; player.innerHTML = ""; document.documentElement.style.overflow = "";
    setOnScreen(true);
    opener?.focus?.();
  }
  $("pdPlay").addEventListener("click", openFilm);
  $("pdClose").addEventListener("click", closeFilm);
  addEventListener("keydown", (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey || ev.target.closest?.("input, textarea, [contenteditable]")) return;
    if (!film.hidden) { if (ev.key === "Escape") closeFilm(); return; }
    if (ev.key === "p" || ev.key === "P") { ev.preventDefault(); openFilm(); }
    else if (ev.key === "ArrowRight") step(1);
    else if (ev.key === "ArrowLeft") step(-1);
  });

  const q = new URLSearchParams(location.search).get("episode");
  const start = Math.max(0, eps.findIndex((e) => e.slug === (q || OPEN[SEASONS[0]])));
  season = eps[start].season; renderStrip(); select(start, { flush: true }); // (Dec 16) Esteban: the active episode lines up with the arrows

  // ---------- cards: after the first (instant) alignment, the ones on screen rise in left to right; the rest just sit there ----------
  loaded = true;
  if (!RM) {
    const vis = [...list.children].filter((li) => { const x = li.offsetLeft - list.offsetLeft - list.scrollLeft; return x + li.offsetWidth > 0 && x < list.clientWidth; });
    vis.forEach((li, k) => { li.style.animationDelay = (0.55 + (document.documentElement.classList.contains("tt-in") ? 0.6 : 0) + k * 0.08).toFixed(2) + "s"; li.classList.add("pd-rise"); li.addEventListener("animationend", () => li.classList.remove("pd-rise"), { once: true }); });
  }

  // ---------- entrance waterfall (from the current /media page): items rise and sharpen, all landing at 1.8s ----------
  const IN = document.documentElement.classList.contains("tt-in") ? 0.6 : 0; // (Dec 11) arriving through the navy wipe: the page builds in once it has lifted
  const END = 1.8 + IN, G = { top: [0, 0, -8], content: [0.18, 0.05, 16] }, n = {};
  page.querySelectorAll(".pd-in").forEach((el) => {
    const g = el.dataset.g, [s0, stp, y] = G[g], k = (n[g] = (n[g] ?? -1) + 1), s = IN + (g === "top" ? 0 : s0 + k * stp);
    el.style.setProperty("--pd-y", y + "px"); el.style.animationDelay = s + "s"; el.style.animationDuration = (g === "top" ? 0.55 : Math.max(0.35, END - s)) + "s";
  });
  page.classList.add("pd-ready");
})();

/* (Dec 14) Subscribe: a small modal next to the close X; email only, sent to HubSpot via avocaSubscribe (cta-form.js), badge-check on success */
(() => {
  const dlg = document.getElementById("pdSubDlg"), open = document.getElementById("pdSubOpen"); if (!dlg || !open) return;
  const f = dlg.querySelector("#pdSubF"), ok = dlg.querySelector(".pd-subok"), err = dlg.querySelector(".pd-suberr"), inp = f.querySelector("input");
  open.addEventListener("click", () => { f.hidden = false; ok.hidden = true; err.hidden = true; dlg.showModal(); setTimeout(() => inp.focus(), 50); });
  dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); });
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const good = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim()); err.hidden = good; if (!good) return;
    window.avocaSubscribe?.(inp.value, "Podcast subscribe", { subscribed_to_newsletter: true });
    f.hidden = true; ok.hidden = false;
    const ic = ok.querySelector(".pd-subok-ic"); ic.innerHTML = "";
    if (window.lottie) fetch("/assets/lottie/badge-check.json").then((r) => r.json()).then((d) => {
      const a = lottie.loadAnimation({ container: ic, renderer: "svg", loop: false, autoplay: false, animationData: d });
      const m = (d.markers || []).find((k) => k.cm === "in-reveal") || { tm: 0, dr: 60 };
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) a.goToAndStop(m.tm + m.dr - 1, true); else a.playSegments([m.tm, m.tm + m.dr], true);
    }).catch(() => {});
  });
})();

/* (Dec 15) Phones: the bar is logo + show name + a menu button + the close X; the menu opens as a bottom sheet (sheet.js) with
   only the seasons. The season rows drive the (hidden) season tabs, so the strip logic stays in one place. */
(() => {
  const btn = document.getElementById("pdMenuBtn"), menu = document.getElementById("pdMenu"), tabs = document.getElementById("pdSeasons");
  if (!btn || !menu || !tabs) return;
  const render = () => {
    const seasons = [...tabs.querySelectorAll(".pd-season")];
    menu.innerHTML = `<p class="bl-menu-h">Seasons</p>`
      + seasons.map((b) => `<button type="button" role="menuitemradio" class="pd-mseason" data-s="${b.dataset.s}" aria-checked="${b.getAttribute("aria-selected")}">${b.textContent}</button>`).join("");
  };
  const close = () => { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); };
  btn.addEventListener("click", (e) => { e.stopPropagation(); if (!menu.hidden) return close(); render(); menu.hidden = false; btn.setAttribute("aria-expanded", "true"); menu.querySelector("button")?.focus({ preventScroll: true }); });
  menu.addEventListener("click", (e) => {
    e.stopPropagation();
    const s = e.target.closest(".pd-mseason"); if (s) { tabs.querySelector(`.pd-season[data-s="${s.dataset.s}"]`)?.click(); close(); }
  });
  document.addEventListener("click", () => { if (!menu.hidden) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { close(); btn.focus(); } });
})();
