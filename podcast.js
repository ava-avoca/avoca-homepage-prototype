/* Podcast (podcast.html): Trade Secrets, from data/podcast.js (Sanity mediaItem, isTradeSecrets).
 * Player on the left (the episode's Mux clip loops muted; Play swaps in the full YouTube episode), all episodes on the right.
 * ?episode=<slug> opens that episode and stays in sync, like /media. Entrance: the current site's on-load waterfall
 * (rise + blur clear, staggered starts that all land together at 1.8s), redone in CSS. */
(() => {
  const D = window.AVOCA_PODCAST, page = document.getElementById("podPage");
  if (!D || !page || !D.episodes?.length) return;
  const eps = D.episodes;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const thumb = (e, w) => (e.muxPlaybackId ? `https://image.mux.com/${e.muxPlaybackId}/thumbnail.webp?width=${w}&time=8` : "");
  const date = (d) => (d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : "");
  const meta = (e) => [date(e.publishedDate), e.duration].filter(Boolean).join(" · ");
  const PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.8v10.4L13 8z" fill="currentColor"/></svg>';
  const ARR = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9L9 3M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
  const CH = [["youtube", "YouTube"], ["spotify", "Spotify"], ["apple", "Apple Podcasts"]];
  const links = (l) => CH.filter(([k]) => l?.[k]).map(([k, n]) => `<a href="${esc(l[k])}" target="_blank" rel="noopener">${n}</a>`).join("");

  document.getElementById("pdShow").innerHTML = links(D.show);
  document.getElementById("pdCount").textContent = `${eps.length} episodes`;
  const q = new URLSearchParams(location.search).get("episode");
  let cur = Math.max(0, eps.findIndex((e) => e.slug === q));

  // ---- player ----
  const vid = document.getElementById("pdVideo"), now = document.getElementById("pdNow");
  let hls = null;
  function loadClip(e, box) {
    const v = box.querySelector("video"); if (!v || !e.muxPlaybackId) return;
    const src = `https://stream.mux.com/${e.muxPlaybackId}.m3u8`;
    if (v.canPlayType("application/vnd.apple.mpegurl")) v.src = src;
    else if (window.Hls?.isSupported()) { hls?.destroy(); hls = new Hls({ capLevelToPlayerSize: true }); hls.loadSource(src); hls.attachMedia(v); }
    v.play().catch(() => {});
  }
  function renderPlayer(e) {
    hls?.destroy(); hls = null;
    vid.innerHTML = `<img class="pd-poster" src="${thumb(e, 1280)}" alt="">
      ${matchMedia("(prefers-reduced-motion: reduce)").matches ? "" : `<video muted loop playsinline preload="none" aria-hidden="true"></video>`}
      ${e.youtubeId ? `<button type="button" class="pd-play" aria-label="Play episode ${e.episodeNumber}: ${esc(e.name)}">${PLAY}</button>` : ""}`;
    loadClip(e, vid);
    vid.querySelector(".pd-play")?.addEventListener("click", () => {
      hls?.destroy(); hls = null;
      vid.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${e.youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${esc(e.title)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
      vid.classList.add("on");
    }, { once: true });
    vid.classList.remove("on");
    now.innerHTML = `<p class="pd-epn">Episode ${e.episodeNumber}</p>
      <h2>${esc(e.name)}</h2>
      <p class="pd-meta">${[e.guestName, e.company !== e.name && e.company].filter(Boolean).map(esc).join(", ")}${meta(e) ? `<span>${esc(meta(e))}</span>` : ""}</p>
      ${e.summary ? `<p class="pd-sum">${esc(e.summary)}</p>` : ""}
      <div class="pd-also"><span>Also listen on</span><nav>${links(e.links)}</nav></div>`;
  }

  // ---- episode list ----
  const list = document.getElementById("pdEps");
  list.innerHTML = eps.map((e, i) => `<li class="pd-in" data-g="list"><button type="button" class="pd-ep" data-i="${i}">
      <span class="pd-n">${String(e.episodeNumber).padStart(2, "0")}</span>
      <span class="pd-th"><img src="${thumb(e, 240)}" alt="" loading="lazy"></span>
      <span class="pd-ep-txt"><small>Episode ${e.episodeNumber}</small><b>${esc(e.name)}</b></span>
      <span class="pd-ep-r"><em class="pd-live" aria-hidden="true">${PLAY}Now playing</em><span class="pd-dur">${esc(e.duration || "")}</span></span>
    </button></li>`).join("");
  function select(i, push) {
    cur = i; const e = eps[i];
    list.querySelectorAll(".pd-ep").forEach((b) => { const on = +b.dataset.i === i; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "true" : "false"); });
    page.querySelector(".pd-player").classList.add("swap");
    setTimeout(() => { renderPlayer(e); page.querySelector(".pd-player").classList.remove("swap"); }, push ? 200 : 0);
    if (push) { const u = new URL(location.href); u.searchParams.set("episode", e.slug); history.replaceState(null, "", u); }
  }
  list.addEventListener("click", (ev) => { const b = ev.target.closest(".pd-ep"); if (b && +b.dataset.i !== cur) select(+b.dataset.i, true); });
  select(cur, false);

  // ---- entrance waterfall (from the current /media page's GSAP timeline): every item lands at END ----
  const END = 1.8, G = { top: [0, 0, -8], content: [0.18, 0.05, 16], list: [0.3, 0.1, 22] };
  const count = {};
  page.querySelectorAll(".pd-in").forEach((el) => {
    const g = el.dataset.g, [start, step, y] = G[g]; const k = (count[g] = (count[g] ?? -1) + 1);
    const s = g === "top" ? 0 : start + k * step;
    el.style.setProperty("--pd-y", y + "px");
    el.style.animationDelay = s + "s";
    el.style.animationDuration = (g === "top" ? 0.55 : Math.max(0.35, END - s)) + "s";
  });
  page.classList.add("pd-ready");
})();
