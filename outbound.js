// Outbound Messaging: ROI count-up and the 775-square field (760 lit by the AI call, the rest replied to the text).
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const once = (el, fn) => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.disconnect(); fn(); } }), { rootMargin: "0px 0px -25% 0px" });
    io.observe(el);
  };

  // count-up: "44,457" and "760" run up from zero once, keeping their formatting
  document.querySelectorAll(".ob-roi [data-count]").forEach((el) => {
    const end = +el.dataset.count.replace(/,/g, "");
    if (!end || reduce) return;
    const fmt = (n) => Math.round(n).toLocaleString("en-US");
    el.textContent = fmt(0);
    once(el, () => {
      const t0 = performance.now(), dur = 1600;
      const tick = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = fmt(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
  });

  // square field: one square per booking; the AI-call ones fill blue in a sweep, the text replies are orange
  const f = document.getElementById("obField");
  if (f) {
    const of = +f.dataset.of, total = +f.dataset.total;
    f.innerHTML = "<i></i>".repeat(total);
    const sq = [...f.children];
    const txt = new Set(Array.from({ length: total - of }, (_, k) => Math.round(((k + 0.5) * total) / (total - of)) % total)); // spread evenly
    const paint = (i) => sq[i].classList.add(txt.has(i) ? "txt" : "on");
    if (reduce) sq.forEach((_, i) => paint(i));
    else once(f, () => { let i = 0; const step = () => { for (let n = 0; n < 18 && i < total; n++) paint(i++); if (i < total) requestAnimationFrame(step); }; requestAnimationFrame(step); });
  }
})();

// story films: "Watch the story" swaps the muted background loop for the same film with sound and controls
document.querySelectorAll("[data-yt-play]").forEach((b) => b.addEventListener("click", () => {
  const box = b.parentElement.querySelector(".ob-st-yt"), f = box && box.querySelector("iframe");
  if (!f) return;
  f.src = `https://www.youtube-nocookie.com/embed/${box.dataset.yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
  f.removeAttribute("tabindex"); box.classList.add("is-live"); b.remove(); f.focus();
}));

// ---- Four plays: each phone plays its sequence while in view, the step rail lights up with it, then it loops
(() => {
  const box = document.querySelector(".obp-one:not(.obp-feat)");
  if (!box) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const WAIT = { biz: 1500, me: 1100, gap: 1100, post: 1850, call: 1000, book: 4200 };
  const items = [...box.querySelectorAll(".obp-it")], sets = [...box.querySelectorAll(".obp-set")];
  let cur = 0, timers = [], live = false;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const lineMs = (e) => 900 + e.querySelectorAll(".obp-b").length * 1500 + 300;
  const waitOf = (e) => { const tp = e.dataset.t; return tp === "post" ? WAIT.post : tp === "book" ? WAIT.book : tp === "call" ? lineMs(e)
    : e.classList.contains("obp-g") ? WAIT.gap : e.classList.contains("obp-me") ? WAIT.me : WAIT.biz; };
  const evsOf = (n) => [...sets[n].querySelectorAll("[data-e]")].sort((a, b) => a.dataset.e - b.dataset.e);
  const mark = (n, s) => [...sets[n].querySelectorAll(".obp-steps li"), ...items[n].querySelectorAll(".obp-steps li")].forEach((li, k) => { li.classList.toggle("on", k <= s); li.classList.toggle("cur", k === s); });
  const clear = () => { timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); timers = [];
    sets.forEach((st, n) => { st.classList.remove("fade", "ph-in", "on"); st.querySelectorAll("[data-e]").forEach((e) => e.classList.remove("in", "out")); st.querySelectorAll(".obp-call .obp-b").forEach((b) => b.classList.remove("on")); mark(n, -1); });
    items.forEach((it) => it.classList.remove("on")); };
  // FLIP: bubbles already in the thread glide up to make room instead of jumping
  const glide = (e) => {
    const sibs = [...e.parentElement.children].filter((c) => c !== e && c.offsetParent && getComputedStyle(c).position !== "absolute");
    const y0 = sibs.map((c) => c.getBoundingClientRect().top);
    e.classList.add("in");
    sibs.forEach((c, k) => { const d = y0[k] - c.getBoundingClientRect().top;
      if (Math.abs(d) > .5) c.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 720, easing: "cubic-bezier(.22, 1, .36, 1)" }); });
  };
  const show = (n, e) => {
    glide(e); mark(n, +e.dataset.s);
    if (e.dataset.t !== "call") return;
    const lines = e.querySelectorAll(".obp-b"), tick = e.querySelector(".obp-call-id span"), t0 = parseInt(tick.dataset.t0 ??= tick.textContent.split(":")[1], 10) || 0;
    let sec = t0; tick.textContent = `0:${String(sec).padStart(2, "0")}`;
    const clock = setInterval(() => { sec++; tick.textContent = `0:${String(sec).padStart(2, "0")}`; }, 1000); timers.push(clock);
    later(() => clearInterval(clock), lineMs(e) + 500);
    lines.forEach((l, k) => later(() => { const sibs = [...l.parentElement.children].filter((c) => c !== l && c.offsetParent); const y0 = sibs.map((c) => c.getBoundingClientRect().top); l.classList.add("on"); sibs.forEach((c, j) => { const d = y0[j] - c.getBoundingClientRect().top; if (Math.abs(d) > .5) c.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 720, easing: "cubic-bezier(.22, 1, .36, 1)" }); }); }, 900 + k * 1500));
  };
  const play = (n) => {
    clear(); cur = n; const st = sets[n], it = items[n], evs = evsOf(n);
    const total = 500 + evs.reduce((a, e) => a + waitOf(e), 0) + 600;
    st.classList.add("on"); it.style.setProperty("--dur", `${total + 500}ms`); void it.offsetWidth; it.classList.add("on");
    let t = 500;
    evs.forEach((e) => {
      later(() => show(n, e), t);
      if (e.dataset.t === "post") later(() => { e.classList.add("out"); st.classList.add("ph-in"); }, t + 1600);
      t += waitOf(e);
    });
    later(() => st.classList.add("fade"), t + 600);
    later(() => { if (live) play((n + 1) % sets.length); }, t + 1100);
  };
  items.forEach((it, n) => it.querySelector(".obp-tab").addEventListener("click", () => { live = true; play(n); }));
  if (reduce) { // end state of the first play, no auto-advance; tabs still switch
    const still = (n) => { clear(); sets[n].classList.add("on", "ph-in"); items[n].classList.add("on"); sets[n].querySelectorAll("[data-e]").forEach((e) => e.classList.add("in", "out")); sets[n].querySelectorAll(".obp-call .obp-b").forEach((b) => b.classList.add("on")); mark(n, 99); };
    items.forEach((it, n) => it.querySelector(".obp-tab").addEventListener("click", (ev) => { ev.stopImmediatePropagation(); still(n); }, true));
    still(0); return;
  }
  sets[0].classList.add("on"); items[0].classList.add("on");
  new IntersectionObserver(([en]) => {
    if (en.isIntersecting && !live) { live = true; box.classList.add("is-live"); play(cur); }
    else if (!en.isIntersecting && live) { live = false; box.classList.remove("is-live"); const c = cur; clear(); sets[c].classList.add("on"); items[c].classList.add("on"); }
  }, { threshold: 0.35 }).observe(box);
})();

// ---- hero film: size the campaign animation to the frame (it reads w/h/s once at load, so reload on resize)
(() => {
  const PHONE = matchMedia("(max-width: 767px)");
  const f = document.querySelector(".ob-film-anim");
  if (!f) return;
  const box = f.parentElement;
  // (Dec 15) phone heights of each hero animation (m=1, measured at 390 wide); see the reserve in set()
  const ANIM_H = { "analytics": 399, "coach": 603, "direct-mail": 631, "google-lsa": 694, "human-in-the-loop": 531, "inbound": 761,
    "outbound": 511, "simple-scheduler": 516, "speed-to-lead": 673, "web-chat": 513 };
  let last = "";
  const set = () => {
    const w = Math.round(box.clientWidth), h = Math.round(box.clientHeight);
    if (!w || !h) return;
    const fill = box.closest(".ob-page:not(.pr-page)") ? 0.8 : 0.69; // Outbound: shorter frame, the card fills more of it (less empty sky above and below)
    // (Dec 14) phones: the desktop formula gave ~0.22 at 390 px (5 px text). Size the 840-px card to the screen width
    // instead (~0.44 at 390); the square phone frame (outbound.css) gives it the height, and fitPhone() shrinks wider scenes
    const s = (PHONE.matches ? Math.min(0.5, (w - 24) / 840) : Math.min(fill * h / 560, 0.48 * w / 864)).toFixed(3); // legible: ~0.71 at 1440x900: between the old .62 (text too small) and .80 (modals too big)
    // data-ext: the animation runs this much taller than the frame (clipped by it), so content meant to touch the
    // bottom edge still does while the parallax holds it high on load
    const ext = +(f.dataset.ext || 0), hh = Math.round(h * (1 + ext)); f.style.height = hh + "px";
    let q = `${f.dataset.src}?bg=0&w=${w}&h=${hh}&s=${s}&vh=${h}`; // vh: the visible frame height (h runs taller by data-ext) // source card widths (the ?cw= full-width option was too wide)
    // (Dec 15) phones: the animation's own phone layout (m=1): a narrower card it scales to the screen width itself, so the type
    // is legible; it reads its height live and posts the height it needs ({animH}), which sizes the frame (no reload on height)
    if (PHONE.matches) { f.style.height = "100%"; q = `${f.dataset.src}?bg=0&m=1&w=${w}`;
      // reserve the height up front: last measured on this device, else the animation's known phone height (the card tracks the
      // screen width, so it barely changes between phones); the posted {animH} corrects it if needed
      let c = 0; try { c = +localStorage.getItem(hkey()); } catch (_) {}
      if (!(c > 100)) { const m = (f.dataset.src || "").match(/assets\/([^/]+)\/hero\//); c = m ? ANIM_H[m[1]] || 0 : 0; }
      if (c > 100) { box.style.aspectRatio = "auto"; box.style.height = c + "px"; } }
    if (q !== last) { last = q;
      f.classList.add("fade-wait"); f.classList.remove("is-in"); clearTimeout(f.__fadeT); f.__fadeT = setTimeout(() => f.classList.add("is-in"), 3000); // entrance; never left hidden
      f.src = q; }
  };
  // phones: the dashboards and site scenes run wider than the 840-px card (up to 1,200). The frame is same-origin, so
  // wrap its render(t) and scale the stage down just enough to keep the card (#glass) inside the screen, with 12 px a side
  const fitPhone = () => {
    if (!PHONE.matches) return;
    const cw = f.contentWindow, d = f.contentDocument;
    if (!cw || !d || typeof cw.render !== "function" || cw.render.__fit) return;
    const st = d.getElementById("stage"), gl = d.getElementById("glass");
    if (!st || !gl) return;
    const r0 = cw.render, W = box.clientWidth; let k = 1;
    st.style.transformOrigin = `${W / 2}px ${box.clientHeight / 2}px`;
    st.style.overflow = "visible"; // the stage clips at its own edge before the scale; the iframe still clips at the frame
    cw.render = (t) => {
      r0(t);
      const nw = gl.getBoundingClientRect().width / k, nk = nw ? Math.min(1, (W - 24) / nw) : 1;
      if (Math.abs(nk - k) > 0.002) { k = nk; st.style.transform = k < 1 ? `scale(${k.toFixed(4)})` : ""; }
    };
    cw.render.__fit = true;
  };
  f.addEventListener("load", fitPhone);
  // (Dec 15) phones: the frame stays hidden until the animation is ready (fonts in, sizes measured, first frame drawn), then
  // fades in; the height it asks for is remembered per animation + width, so a return visit reserves the space up front
  const hkey = () => `animH:${f.dataset.src}:${Math.round(box.clientWidth)}`;
  f.addEventListener("load", () => {
    const t0 = performance.now();
    const wait = () => { const cw = f.contentWindow;
      let ok = performance.now() - t0 > 2500; try { ok = ok || !!(cw && cw.__ready); } catch (_) { ok = true; }
      if (ok) requestAnimationFrame(() => requestAnimationFrame(() => f.classList.add("is-in")));
      else requestAnimationFrame(wait); };
    wait();
  });
  addEventListener("message", (e) => { const d = e.data || {};
    if (e.source === f.contentWindow && d.animH && PHONE.matches) { const hh = Math.round(d.animH); box.style.aspectRatio = "auto"; box.style.height = hh + "px";
      try { localStorage.setItem(hkey(), hh); } catch (_) {} } });
  // (Dec 15) phones: the film sits below the hero, so its 24 s loop starts only once the frame is 35% on screen
  let seen = !PHONE.matches || !("IntersectionObserver" in window);
  if (!seen) { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); seen = true; set(); } }, { threshold: .35 }); io.observe(box); }
  const set0 = set;
  let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => seen && set0(), 200); }).observe(box);
  if (seen) set();
})();

// ---- hero film parallax: the campaign animation starts high in the frame and settles to centre as the frame scrolls to mid-screen.
// Eased: the card chases its scroll target with a soft lerp, so it glides instead of tracking the wheel 1:1.
(() => {
  const f = document.querySelector(".ob-film-anim");
  if (!f || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = f.parentElement, PH = matchMedia("(max-width: 760px)");
  const target = () => {
    if (PH.matches) return 0; // (Dec 15) phones: no parallax; the card is top-aligned in a frame sized to it, a lift would crop its top
    const r = box.getBoundingClientRect(), vh = innerHeight;
    const d = r.top + r.height / 2 - vh / 2;              // frame centre below screen centre
    const p = Math.min(1, Math.max(0, 1 - d / (vh * .35))); // 0 at page load, 1 once the frame is centred
    const e = p * p * (3 - 2 * p);                          // smoothstep: soft start and soft landing
    return -(1 - e) * r.height * .11;
  };
  let y = target(), raf = 0;
  const step = () => {
    const t = target(); y += (t - y) * .08;
    if (Math.abs(t - y) < .1) y = t;
    f.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
    raf = y === t ? 0 : requestAnimationFrame(step);
  };
  const on = () => { if (!raf) raf = requestAnimationFrame(step); };
  addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
  f.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
})();

// ---- Product pages: the features accordion. Each feature holds the stage for a set time (its section animation, a
// skeleton for now), its progress bar fills, then the next one opens; a click jumps to that feature.
(() => {
  const box = document.querySelector(".obp-feat");
  if (!box) return;
  const HOLD = 8500; // the storyboard's section animations run 8-10 s
  const items = [...box.querySelectorAll(".obp-it")], sets = [...box.querySelectorAll(".obp-set")];
  // demo modules (assets/demo/*): the stage is an iframe in ?stage mode; each play runs for its own length,
  // the frame reports which step it is on, and the AI CSR's calls can be heard with the sound button
  const fr = box.querySelector(".obp-stage iframe"), post = (m) => fr && fr.contentWindow && fr.contentWindow.postMessage(m, "*");
  if (fr && matchMedia("(max-width: 599px)").matches) { try { const h = +localStorage.getItem("demoH:" + fr.getAttribute("src").split("?")[0] + ":" + Math.round(fr.parentElement.clientWidth)); // last size seen: no jump on load
    if (h) { fr.parentElement.style.aspectRatio = "auto"; fr.parentElement.style.height = h + "px"; } } catch (_) {} }
  const hold = (n) => (+items[n].dataset.dur || 0) * 1000 || HOLD;
  const snd = box.querySelector(".obp-snd"), au = snd ? new Audio() : null;
  let cur = 0, timer = 0, live = false, sound = false, began = 0;
  const steps = (n, k) => items[n].querySelectorAll(".obp-steps li").forEach((li) => { const s = +li.dataset.s; li.classList.toggle("on", li.classList.contains("obp-gap") ? s <= k : s <= k); li.classList.toggle("cur", !li.classList.contains("obp-gap") && s === k); });
  const voice = (n) => {
    if (!au) return;
    const it = items[n];
    if (!sound || !live || !it.dataset.audio) { au.pause(); return; }
    const at = (performance.now() - began) / 1000 - (+it.dataset.off || 0);
    if (!au.src.endsWith(it.dataset.audio)) au.src = it.dataset.audio;
    au.currentTime = Math.max(0, at); setTimeout(() => au.play().catch(() => {}), Math.max(0, -at * 1000));
  };
  const show = (n) => { items.forEach((it, k) => it.classList.toggle("on", k === n)); sets.forEach((st, k) => st.classList.toggle("on", k === n)); };
  const play = (n) => {
    clearTimeout(timer); cur = n; items.forEach((it) => it.classList.remove("on"));
    items.forEach((it, k) => k !== n && steps(k, -1));
    items[n].style.setProperty("--dur", `${hold(n)}ms`); void items[n].offsetWidth; show(n);
    began = performance.now(); post({ demo: "play", n }); voice(n);
    timer = setTimeout(() => { if (live) play((n + 1) % items.length); }, hold(n));
  };
  const rest = (n) => { show(n); post({ demo: "show", n }); steps(n, 99); if (au) au.pause(); };
  addEventListener("message", (e) => { if (!fr || e.source !== fr.contentWindow) return; const d = e.data || {};
    if (d.demo === "size" && matchMedia("(max-width: 599px)").matches) { const st = fr.parentElement; st.style.aspectRatio = "auto"; st.style.height = d.h + "px";
      try { localStorage.setItem("demoH:" + fr.getAttribute("src").split("?")[0] + ":" + d.w, d.h); } catch (_) {} } // phones: the panel reflows, the stage takes its height
    if (d.demo === "step" && live) steps(d.n, d.k);
    if (d.demo === "ready") live ? post({ demo: "play", n: cur, lt: (performance.now() - began) / 1000 }) : post({ demo: "show", n: cur }); });
  if (snd) snd.addEventListener("click", () => { sound = !sound; snd.setAttribute("aria-pressed", sound); snd.querySelector("span").textContent = sound ? "Sound on" : "Play with sound";
    if (sound && live) play(cur); else voice(cur); });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { rest(0); items.forEach((it, n) => it.querySelector(".obp-tab").addEventListener("click", () => rest(n))); return; }
  items.forEach((it, n) => it.querySelector(".obp-tab").addEventListener("click", () => { live = true; play(n); }));
  show(0); steps(0, 99);
  new IntersectionObserver(([en]) => {
    if (en.isIntersecting && !live) { live = true; box.classList.add("is-live"); play(cur); }
    else if (!en.isIntersecting && live) { live = false; box.classList.remove("is-live"); clearTimeout(timer); rest(cur); }
  }, { threshold: 0.35 }).observe(box);
})();

// ---- How it works: the drawings play on hover (CSS). Touch screens have no hover, so each card plays once it is
// mostly on screen and rests again when it leaves.
(() => {
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const cards = document.querySelectorAll(".ob-why .hw-card");
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("is-play", e.intersectionRatio >= .55)), { threshold: [0, .55] });
  cards.forEach((c) => io.observe(c));
})();

// ---- Product pages: one sky behind the nav, the headline and the product film. The film's looping sky video moves to a layer that
// starts at the top of the page and ends where the film ends; the hero text sits on it (body.has-sky styles it in outbound.css).
(() => {
  const frame = document.querySelector(".ob-film-frame");
  const vid = frame && frame.querySelector(".ob-film-bg");
  if (!frame || !vid || frame.closest(".ob-film-vid")) return; // video-only pages (direct mail): the sky stays inside its own frame under the parchment headline
  const sky = document.createElement("div"); sky.className = "pr-sky"; sky.setAttribute("aria-hidden", "true");
  sky.appendChild(vid); document.body.insertBefore(sky, document.body.firstChild);
  document.body.classList.add("has-sky");
  const fit = () => { sky.style.height = (frame.getBoundingClientRect().bottom + window.scrollY) + "px"; };
  // the rails hang from the bottom of the nav bar: offset the frame by the nav's height minus where the frame's wrapper starts
  const bp = document.querySelector(".ob-bp"), nav = document.getElementById("siteNav");
  const hang = () => { if (!bp || !nav) return; const top = nav.offsetHeight - (bp.getBoundingClientRect().top + window.scrollY), film = bp.querySelector(".ob-film");
    bp.style.setProperty("--nav-h", top + "px");
    if (film) {
      const cross = film.offsetTop - top, H = bp.offsetHeight - top, vw = document.documentElement.clientWidth;
      const fw = Math.min(1488, vw - 48), draw = .7, at = .1;
      bp.style.setProperty("--cross", cross + "px");
      // rail reaches the rule at cross/H of its run, the rule reaches the rail at fw/vw of its run (both start together, linear): the later one is the meeting
      bp.style.setProperty("--cross-at", (at + draw * Math.max(cross / H, fw / vw)).toFixed(3) + "s");
    } };
  fit(); hang(); addEventListener("resize", () => { fit(); hang(); }); addEventListener("load", () => { fit(); hang(); });
  if (window.ResizeObserver) new ResizeObserver(fit).observe(document.body);
  // the navy nav bar steps aside while the page is at the top, so the sky reaches the very top; it comes back once you scroll
  const top = () => document.body.classList.toggle("at-top", window.scrollY < 8);
  top(); addEventListener("scroll", top, { passive: true });
})();

// ---- Simple Scheduler Google band (.gb-flow): a cursor taps Book online, a time picker opens, it taps a slot (blue), then the booked card.
// Class steps on .pr-gb-art drive CSS transitions; plays while in view, loops every 9 s. Reduced motion: CSS shows the booked card only.
(() => {
  const sec = document.querySelector(".gb-flow");
  if (!sec || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const art = sec.querySelector(".pr-gb-art"), cur = art.querySelector(".gb-cur"), book = art.querySelector(".gb-book"), slot = art.querySelector(".gb-slot.is-pick");
  if (!cur || !book || !slot) return;
  const at = (el, fx = .5, fy = .55) => { const a = art.getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left - a.left + r.width * fx, r.top - a.top + r.height * fy]; };
  const go = ([x, y], instant) => { if (instant) cur.style.transition = "none"; cur.style.setProperty("--cx", x - 4 + "px"); cur.style.setProperty("--cy", y - 3 + "px");
    if (instant) { cur.getBoundingClientRect(); cur.style.transition = ""; } };
  const S = ["is-cur", "is-tap", "is-pick", "is-chosen", "is-done", "is-out"];
  let timers = [], on = false;
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  const tap = (ms, after) => { later(ms, () => art.classList.add("is-tap")); later(ms + 160, () => { art.classList.remove("is-tap"); after && after(); }); };
  function play() {
    timers.forEach(clearTimeout); timers = [];
    art.classList.remove(...S); book.classList.remove("is-press");
    const a = art.getBoundingClientRect(); go([a.width * .92, a.height + 40], true);
    later(300, () => { art.classList.add("is-cur"); go(at(book, .42)); });                        // glide in to Book online
    later(1350, () => book.classList.add("is-press")); tap(1350, () => book.classList.remove("is-press"));
    later(1650, () => art.classList.add("is-pick"));                                              // picker opens, slots waterfall in
    later(2400, () => go(at(slot, .38)));                                                          // to the open slot
    tap(3450, () => art.classList.add("is-chosen"));                                               // slot turns blue
    later(4050, () => art.classList.remove("is-cur"));
    later(4250, () => art.classList.add("is-done"));                                               // booked card
    later(8100, () => art.classList.add("is-out"));
    later(9000, () => on && play());
  }
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; play(); } else if (!e.isIntersecting && on) { on = false; timers.forEach(clearTimeout); } }, { threshold: .4 }).observe(art);
})();

// ---- "Our data backs it up" (product pages, .pr-nums): the partners page's slot-machine count (partners.js). Each digit is a 0-9 reel
// that starts a few steps short and rolls up to its value as the number scrolls in; reduced motion: no roll.
(() => {
  const nums = [...document.querySelectorAll(".pr-nums .pt-nums b")];
  if (!nums.length) return;
  const strip = "0123456789".repeat(2).split("").map((c) => `<span>${c}</span>`).join("");
  let k = 0;
  nums.forEach((b) => {
    const txt = b.textContent;
    b.setAttribute("aria-label", txt);
    b.innerHTML = `<span class="pt-odo" aria-hidden="true">${[...txt].map((c) => {
      if (!/\d/.test(c)) return `<span class="od-c">${c}</span>`;
      const d = +c, to = d + 10, from = to - (2 + ((k++ * 3 + d) % 4));
      return `<span class="od"><span class="od-w">${c}</span><span class="od-s" style="--from:${from};--to:${to}">${strip}</span></span>`; // od-w (hidden) sizes the reel to its final digit, so the spacing never changes
    }).join("")}</span>`;
  });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { nums.forEach((b) => b.classList.add("go")); return; }
  nums[0].closest(".pt-nums").classList.add("odo");
  const io = new IntersectionObserver((es) => es.filter((e) => e.isIntersecting).forEach((e, i) => {
    io.unobserve(e.target);
    setTimeout(() => { e.target.classList.add("go"); setTimeout(() => { e.target.innerHTML = `<span class="pt-odo pt-done" aria-hidden="true">${e.target.getAttribute("aria-label")}</span>`; }, 1350); }, i * 140); // settle to plain text: the reels are as wide as their widest digit
  }), { threshold: .5 });
  nums.forEach((b) => io.observe(b));
})();

// (Dec 12) logo bar: riding (glass strip, white logos) until it reaches its slot under the film, then it lands (solid cream,
// colour logos). A switch with a short CSS transition, not a scroll scrub: on tall screens the slot sits just under the fold
// and a scrub left the bar stuck half way between the two looks.
(() => {
  const bar = document.querySelector(".ob-page > .ob-logos"), film = document.querySelector(".ob-film");
  if (!bar || !film) return;
  let raf = 0;
  const upd = () => { raf = 0; bar.classList.toggle("is-landed", film.getBoundingClientRect().bottom - bar.getBoundingClientRect().top <= 2); };
  const req = () => { if (!raf) raf = requestAnimationFrame(upd); };
  addEventListener("scroll", req, { passive: true }); addEventListener("resize", req); upd();
  requestAnimationFrame(() => requestAnimationFrame(() => bar.classList.add("is-ready"))); // transitions only after the first state is set
})();

// (Dec 13) logo carousel: add copies of the row until the loop covers the (150%-wide, scalable) carousel at any
// screen width. Every row animates translateX(-100%) in step, so the loop is seamless once (rows - 1) × row ≥ carousel.
(() => {
  const m = document.querySelector(".ob-page > .ob-logos .ob-marq");
  if (!m) return;
  const fill = () => {
    const rows = m.querySelectorAll(".ob-marq-row"), rw = rows[0] && rows[0].offsetWidth;
    if (!rw) return;
    for (let n = rows.length; (n - 1) * rw < m.offsetWidth && n < 12; n++) {
      const c = rows[rows.length - 1].cloneNode(true); c.setAttribute("aria-hidden", "true"); m.appendChild(c);
    }
  };
  fill(); addEventListener("load", fill, { once: true }); addEventListener("resize", fill);
})();
