/* Podcast (podcast.html), laid out like avoca.ai/media and rebuilt in the new system:
 *  1. hero: the current episode's Mux preview loops behind the show intro; arrows step through episodes
 *  2. film: the full YouTube episode, inset between the rails, grows to fill the screen as it scrolls up (as on /attract)
 *     and starts playing (muted, YouTube's own controls for sound) once it's full screen; pauses when it leaves
 *  3. the episode's details, then every episode; picking one swaps everything and brings the film up
 * ?episode=<slug> opens an episode and stays in sync (as /media). Entrance: /media's on-load waterfall, in CSS. */
(() => {
  const D = window.AVOCA_PODCAST, page = document.getElementById("podPage");
  if (!D || !page || !D.episodes?.length) return;
  const eps = D.episodes, RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const thumb = (e, w) => (e.muxPlaybackId ? `https://image.mux.com/${e.muxPlaybackId}/thumbnail.webp?width=${w}&time=8` : "");
  const date = (d) => (d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : "");
  const meta = (e) => [date(e.publishedDate), e.duration].filter(Boolean).join(" · ");
  const ico = (k) => { const i = D.icons?.[k]; return i ? `<svg viewBox="${i.vb}" aria-hidden="true"><path fill="currentColor" d="${i.d}"/></svg>` : ""; };
  const CH = [["youtube", "YouTube"], ["spotify", "Spotify"], ["apple", "Apple Podcasts"]];
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" fill="currentColor"/></svg>';

  // show-level subscribe row (hero)
  document.getElementById("pdSubs").innerHTML = `<a class="btn" data-variant="square-fill" data-tone="cream" data-size="lg" href="${esc(D.show.youtube)}" target="_blank" rel="noopener">Like &amp; Subscribe</a>`
    + CH.filter(([k]) => D.show[k]).map(([k, n]) => `<a class="pd-ch" href="${esc(D.show[k])}" target="_blank" rel="noopener" aria-label="Listen on ${n}">${ico(k)}</a>`).join("");
  document.getElementById("pdCount").textContent = `${eps.length} episodes`;

  // ---------- 1. hero background: the episode's preview clip ----------
  const bg = document.getElementById("pdBg");
  let hls = null;
  function heroClip(e) {
    hls?.destroy(); hls = null;
    bg.innerHTML = `<img src="${thumb(e, 1920)}" alt="">${RM ? "" : '<video muted loop playsinline preload="none"></video>'}`;
    const v = bg.querySelector("video"); if (!v || !e.muxPlaybackId) return;
    const src = `https://stream.mux.com/${e.muxPlaybackId}.m3u8`;
    v.addEventListener("playing", () => v.classList.add("on"), { once: true });
    if (v.canPlayType("application/vnd.apple.mpegurl")) v.src = src;
    else if (window.Hls?.isSupported()) { hls = new Hls({ capLevelToPlayerSize: true }); hls.loadSource(src); hls.attachMedia(v); }
    v.play().catch(() => {});
  }

  // ---------- 2. film: grows with scroll, plays when full ----------
  const film = document.getElementById("pdFilm"), player = document.getElementById("pdPlayer");
  let cur = 0, full = false;
  const yt = (cmd) => player.querySelector("iframe")?.contentWindow?.postMessage(JSON.stringify({ event: "command", func: cmd, args: [] }), "*");
  function filmFor(e) {
    full = false;
    player.innerHTML = `<img class="pd-poster" src="${thumb(e, 1920)}" alt="">
      <button type="button" class="pd-play" aria-label="Play episode ${e.episodeNumber}: ${esc(e.name)}">${PLAY}</button>`;
    player.querySelector(".pd-play").addEventListener("click", () => startFilm(true));
  }
  function startFilm(sound) {
    const e = eps[cur];
    if (!e.youtubeId) return;
    if (!player.querySelector("iframe")) {
      player.insertAdjacentHTML("beforeend", `<iframe src="https://www.youtube-nocookie.com/embed/${e.youtubeId}?enablejsapi=1&autoplay=1&mute=${sound ? 0 : 1}&rel=0&modestbranding=1&playsinline=1" title="${esc(e.title)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`);
      player.classList.add("live");
    } else yt("playVideo");
  }
  let frame = 0;
  function track() {
    frame = 0;
    const r = film.getBoundingClientRect(), small = matchMedia("(max-width: 760px)").matches;
    // grows over the scroll from "film top at the bottom of the screen" to "film top at the top"; full for the sticky stretch after
    const p = small || RM ? 1 : Math.min(1, Math.max(0, 1 - r.top / innerHeight));
    const eased = p * p * (3 - 2 * p);
    film.style.setProperty("--pd-film-p", eased.toFixed(4));
    const onScreen = r.top < innerHeight * 0.1 && r.bottom > innerHeight * 0.9;
    const isFull = small ? r.top > -r.height * 0.1 && r.bottom < innerHeight * 1.1 && r.top < innerHeight * 0.4 : eased > 0.985 && onScreen;
    if (isFull && !full) { full = true; startFilm(false); }
    else if (!isFull && full && (r.bottom < innerHeight * 0.35 || r.top > innerHeight * 0.65)) { full = false; yt("pauseVideo"); }
  }
  addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(track); }, { passive: true });
  addEventListener("resize", () => { if (!frame) frame = requestAnimationFrame(track); });

  // ---------- 3. episode details + picker ----------
  const info = document.getElementById("pdInfo"), list = document.getElementById("pdEps");
  function renderInfo(e) {
    const who = [e.guestName, e.company !== e.name && e.company].filter(Boolean).map(esc).join(", ");
    info.innerHTML = `<div class="pd-info-l"><p class="pd-epn">Episode ${e.episodeNumber}</p><h2>${esc(e.name)}</h2>
        <p class="pd-meta">${who}${meta(e) ? `<span>${esc(meta(e))}</span>` : ""}</p></div>
      <div class="pd-info-r">${e.summary ? `<p class="pd-sum">${esc(e.summary)}</p>` : ""}
        <div class="pd-also"><span>Also listen on</span><nav>${CH.filter(([k]) => e.links?.[k]).map(([k, n]) => `<a href="${esc(e.links[k])}" target="_blank" rel="noopener">${ico(k)}${n}</a>`).join("")}</nav></div></div>`;
  }
  list.innerHTML = eps.map((e, i) => `<li><button type="button" class="pd-ep" data-i="${i}">
      <span class="pd-ep-img"><img src="${thumb(e, 640)}" alt="" loading="lazy"><span class="pd-num">${String(e.episodeNumber).padStart(2, "0")}</span><span class="pd-live">Now playing</span></span>
      <b>${esc(e.name)}</b><span class="pd-ep-meta">${esc([e.guestName, e.duration].filter(Boolean).join(" · "))}</span></button></li>`).join("");
  function select(i, opts = {}) {
    cur = (i + eps.length) % eps.length; const e = eps[cur];
    list.querySelectorAll(".pd-ep").forEach((b) => { const on = +b.dataset.i === cur; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "true" : "false"); });
    document.getElementById("pdNow").innerHTML = `<span>Episode ${e.episodeNumber}</span>${esc(e.name)}`;
    heroClip(e); filmFor(e); renderInfo(e);
    if (opts.push) { const u = new URL(location.href); u.searchParams.set("episode", e.slug); history.replaceState(null, "", u); }
    if (opts.watch) {
      // bring the film up to its full-screen spot; it starts once it's there
      const top = film.getBoundingClientRect().top + scrollY;
      scrollTo({ top: matchMedia("(max-width: 760px)").matches ? top - 24 : top, behavior: RM ? "auto" : "smooth" });
    }
    track();
  }
  list.addEventListener("click", (ev) => { const b = ev.target.closest(".pd-ep"); if (b) select(+b.dataset.i, { push: true, watch: true }); });
  page.querySelectorAll(".pd-arrow").forEach((b) => b.addEventListener("click", () => select(cur + +b.dataset.d, { push: true })));
  const q = new URLSearchParams(location.search).get("episode");
  select(Math.max(0, eps.findIndex((e) => e.slug === q)));

  // ---------- entrance waterfall (from the current /media page): items rise and sharpen, all landing at 1.8s ----------
  const END = 1.8, G = { top: [0, 0, -8], content: [0.18, 0.05, 16] }, n = {};
  page.querySelectorAll(".pd-in").forEach((el) => {
    const g = el.dataset.g, [start, step, y] = G[g], k = (n[g] = (n[g] ?? -1) + 1), s = g === "top" ? 0 : start + k * step;
    el.style.setProperty("--pd-y", y + "px"); el.style.animationDelay = s + "s"; el.style.animationDuration = (g === "top" ? 0.55 : Math.max(0.35, END - s)) + "s";
  });
  page.classList.add("pd-ready");
})();
