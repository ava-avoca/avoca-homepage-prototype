/* Events (events.html), the podcast's linear.app/quality layout:
 *  - the current event's photo sits top right and fades into the ground; the copy (type, name, summary, Subscribe, details) bottom left
 *  - a strip of event cards along the bottom, oldest to newest within the year; cards, arrows and ← → swap everything in place
 *  - year tabs beside the name switch the strip
 *  - Subscribe opens an email field beside it; the second press submits (to HubSpot via avocaSubscribe in cta-form.js)
 * Opens on the next upcoming event, else the most recent. ?event=<slug> opens one and stays in sync. */
(() => {
  const D = window.AVOCA_EVENTS, page = document.getElementById("evPage");
  if (!D || !page || !D.events?.length) return;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const img = (e, w) => (!e.thumb ? "" : e.local ? (w > 600 && e.poster) || e.thumb : `${e.thumb}?w=${w}&auto=format&fit=max`);
  const when = (e) => (e.startDate ? e.dateRange || short(e.startDate) : "");
  const short = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const today = new Date(); today.setUTCHours(0, 0, 0, 0);
  const evs = D.events.map((e) => ({ ...e, upcoming: !!e.startDate && new Date(e.endDate || e.startDate) >= today }));
  const YEARS = [...new Set(evs.map((e) => e.year))].sort((a, b) => b - a);
  const $ = (id) => document.getElementById(id);
  const ARR = '<svg viewBox="0 0 12 12" aria-hidden="true" data-lt="arrow-right" data-lt-rot="-45"><path d="M3 9L9 3M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';

  // ---------- background photo ----------
  const bg = $("pdBg");
  function heroImg(e) {
    bg.classList.toggle("ev-skel", !e.thumb);
    bg.innerHTML = (e.thumb ? `<img src="${img(e, 1920)}" alt="">` : "") + (e.video && !RM ? `<video src="${esc(e.video)}" muted loop playsinline autoplay preload="auto"></video>` : "");
    const v = bg.querySelector("video");
    if (v) { v.addEventListener("playing", () => v.classList.add("on"), { once: true }); v.play().catch(() => {}); }
  }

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
    $("pdEpn").textContent = [e.upcoming ? "Upcoming" : String(e.year), e.eventType].filter(Boolean).join(" · ");
    $("pdTitle").textContent = e.name || e.title;
    $("pdDek").textContent = e.summary || "";
    $("pdDek").hidden = !e.summary;
    fitDek();
    $("pdMeta").innerHTML = [when(e), e.location].filter(Boolean).map(esc).join("<i>·</i>");
    const more = $("evMore");
    if (e.upcoming && e.registrationUrl) { more.href = e.registrationUrl; more.innerHTML = `Register${ARR}`; }
    else if (e.slug && !e.local) { more.href = `https://www.avoca.ai/events/${encodeURIComponent(e.slug)}`; more.innerHTML = `Event details${ARR}`; }
    else { more.removeAttribute("href"); more.innerHTML = ""; }
    window.LtIcons?.mount(more); // the hover Lottie arrow
    $("evRecap").hidden = !e.recap; // "Watch the recap" only where there is one; Subscribe stays either way
    if (animate && !RM) { copy.classList.remove("swap"); void copy.offsetWidth; copy.classList.add("swap"); }
  }

  // ---------- year tabs + strip ----------
  const tabs = $("pdSeasons"), list = $("pdEps");
  let loaded = false; // the first alignment is instant (no slide on load); after that the strip scrolls smoothly
  let year = YEARS[0], cur = 0;
  tabs.innerHTML = YEARS.map((y) => `<button type="button" class="pd-season" role="tab" data-s="${y}" aria-selected="false">${y}</button>`).join("");
  const inYear = () => evs.map((e, i) => i).filter((i) => evs[i].year === year);
  function renderStrip() {
    tabs.querySelectorAll(".pd-season").forEach((b) => b.setAttribute("aria-selected", String(+b.dataset.s === year)));
    list.innerHTML = inYear().map((i) => { const e = evs[i]; return `<li><button type="button" class="pd-ep" data-i="${i}" aria-label="${esc([e.name || e.title, when(e)].filter(Boolean).join(", "))}">
        <span class="pd-ep-img${e.thumb ? "" : " ev-skel"}">${e.thumb ? `<img src="${img(e, 480)}" alt="" loading="lazy">` : ""}${e.upcoming ? '<span class="ev-tag">Upcoming</span>' : ""}</span>
        <span class="pd-ep-n">${esc(e.startDate ? short(e.startDate) : String(e.year))}</span><b>${esc(e.name || e.title)}</b></button></li>`; }).join("");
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
    list.querySelectorAll(".pd-ep").forEach((b) => { const is = +b.dataset.i === cur; b.classList.toggle("on", is); b.setAttribute("aria-current", is ? "true" : "false"); if (is) on = b; });
    const idx = inYear(), k = idx.indexOf(cur);
    page.querySelectorAll(".pd-arrow").forEach((b) => { b.disabled = !idx.length || (k >= 0 && (+b.dataset.d < 0 ? k === 0 : k === idx.length - 1)); });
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
    cur = Math.max(0, Math.min(evs.length - 1, i)); const e = evs[cur];
    if (e.year !== year) { year = e.year; renderStrip(); } else markOn(opts.flush);
    heroImg(e); renderCopy(e, opts.animate);
    if (opts.push) { const u = new URL(location.href); u.searchParams.set("event", e.slug); history.replaceState(null, "", u); }
  }
  function step(d) {
    const idx = inYear(); if (!idx.length) return;
    const k = idx.indexOf(cur), next = k < 0 ? idx[0] : idx[Math.max(0, Math.min(idx.length - 1, k + d))];
    if (next !== cur || k < 0) select(next, { push: true, animate: true, flush: true });
  }
  list.addEventListener("click", (ev) => { const b = ev.target.closest(".pd-ep"); if (b && +b.dataset.i !== cur) select(+b.dataset.i, { push: true, animate: true, flush: true }); });
  page.querySelectorAll(".pd-arrow").forEach((b) => b.addEventListener("click", () => step(+b.dataset.d)));
  tabs.addEventListener("click", (ev) => {
    const b = ev.target.closest(".pd-season"); if (!b || +b.dataset.s === year) return;
    year = +b.dataset.s; renderStrip();
    const idx = inYear(), pick = idx.find((i) => evs[i].upcoming) ?? idx[idx.length - 1];
    if (pick != null) select(pick, { push: true, animate: true });
  });
  addEventListener("keydown", (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey || ev.target.closest?.("input, textarea, [contenteditable]")) return;
    if (!$("pdFilm").hidden) return;
    if (ev.key === "ArrowRight") step(1); else if (ev.key === "ArrowLeft") step(-1);
  });

  // ---------- recap: the event's video, with sound, over the page (Esc / × closes) ----------
  const film = $("pdFilm"), player = $("pdPlayer");
  let opener = null;
  function openRecap() {
    const e = evs[cur]; if (!e.recap) return;
    opener = document.activeElement;
    $("pdFilmTitle").innerHTML = `<span>Recap</span>${esc(e.name || e.title)}`;
    player.innerHTML = `<video src="${esc(e.recap)}" controls autoplay playsinline${e.poster ? ` poster="${esc(e.poster)}"` : ""}></video>`;
    film.hidden = false; film.classList.remove("in"); void film.offsetWidth; film.classList.add("in");
    document.documentElement.style.overflow = "hidden";
    bg.querySelector("video")?.pause();
    $("pdClose").focus();
  }
  function closeRecap() {
    if (film.hidden) return;
    film.hidden = true; player.innerHTML = ""; document.documentElement.style.overflow = "";
    bg.querySelector("video")?.play().catch(() => {});
    opener?.focus?.();
  }
  $("evRecap").addEventListener("click", openRecap);
  $("pdClose").addEventListener("click", closeRecap);
  addEventListener("keydown", (ev) => { if (ev.key === "Escape") closeRecap(); });

  // ---------- Subscribe: open the field, then submit ----------
  const sub = $("evSub"), field = sub.querySelector(".ev-email"), input = field.querySelector("input"), msg = sub.querySelector(".ev-msg");
  sub.addEventListener("submit", (ev) => {
    ev.preventDefault();
    if (field.hidden) { field.hidden = false; sub.querySelector(".ev-terms").hidden = false; input.focus(); return; }
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
    sub.classList.toggle("bad", !ok);
    msg.hidden = false;
    if (!ok) { msg.textContent = "Add your email."; input.focus(); return; }
    window.avocaSubscribe?.(input.value, "Events subscribe");
    sub.classList.add("done"); field.hidden = true; sub.querySelector(".ev-terms").hidden = true; sub.querySelector("button").hidden = true;
    msg.textContent = "You're subscribed. We'll email you before each event.";
  });

  const q = new URLSearchParams(location.search).get("event");
  let start = evs.findIndex((e) => e.slug === q);
  if (start < 0) { start = evs.findIndex((e) => e.upcoming); if (start < 0) start = evs.length - 1; }
  year = evs[start].year; renderStrip(); select(start);

  // ---------- cards: after the first (instant) alignment, the ones on screen rise in left to right; the rest just sit there ----------
  loaded = true;
  if (!RM) {
    const vis = [...list.children].filter((li) => { const x = li.offsetLeft - list.offsetLeft - list.scrollLeft; return x + li.offsetWidth > 0 && x < list.clientWidth; });
    vis.forEach((li, k) => { li.style.animationDelay = (0.55 + k * 0.08).toFixed(2) + "s"; li.classList.add("pd-rise"); li.addEventListener("animationend", () => li.classList.remove("pd-rise"), { once: true }); });
  }

  // ---------- entrance waterfall (same as the podcast page) ----------
  const END = 1.8, G = { top: [0, 0, -8], content: [0.18, 0.05, 16] }, n = {};
  page.querySelectorAll(".pd-in").forEach((el) => {
    const g = el.dataset.g, [s0, stp, y] = G[g], k = (n[g] = (n[g] ?? -1) + 1), s = g === "top" ? 0 : s0 + k * stp;
    el.style.setProperty("--pd-y", y + "px"); el.style.animationDelay = s + "s"; el.style.animationDuration = (g === "top" ? 0.55 : Math.max(0.35, END - s)) + "s";
  });
  page.classList.add("pd-ready");
})();
