/* Mega-menu nav (Planhat-style).
 * Hover/focus/click opens; leaving the bar + menu content closes almost immediately;
 * Escape and clicks outside close. Items fade in staggered, top-to-bottom per column.
 */
(() => {
  const nav = document.getElementById("siteNav");
  if (!nav) return;
  const bar = nav.querySelector(".nav-bar");
  const zone = nav.querySelector(".nav-panels");
  const triggers = [...nav.querySelectorAll(".nav-trigger")];
  const panels = [...nav.querySelectorAll(".nav-panel")];
  const hero = nav.closest(".hero");
  const narrow = matchMedia("(max-width: 1180px)");
  const CLOSE_DELAY = 110;

  // Panels stay in the layout so they can transition; visibility/inert handle hiding.
  panels.forEach((p) => {
    p.removeAttribute("hidden");
    p.setAttribute("aria-hidden", "true");
    p.inert = true;
  });

  // ---- stagger indexes: each column animates top-to-bottom in parallel ----
  const mark = (el, i) => { el.classList.add("np-st"); el.style.setProperty("--i", i); };
  panels.forEach((p) => {
    p.querySelectorAll(".np-eyebrow").forEach((e) => mark(e, 0));
    p.querySelectorAll(".np-list").forEach((list) =>
      [...list.children].forEach((a, k) => mark(a, k + 1)));
    p.querySelectorAll(".np-grid").forEach((grid) =>
      [...grid.children].forEach((a, k) => mark(a, Math.floor(k / 2) + 1 + (k % 2) * 0.5)));
    p.querySelectorAll(".np-cards").forEach((row) => [...row.children].forEach((a, k) => mark(a, 1 + k * 0.6)));
    p.querySelectorAll(".np-all").forEach((e) => mark(e, 1));
    p.querySelectorAll(".np-spot-label, .np-spot-title").forEach((e) => mark(e, 0));
    p.querySelectorAll(".np-spot-body").forEach((e) => mark(e, 0.5));
    p.querySelectorAll(".np-spot-img").forEach((e) => mark(e, 1));
    p.querySelectorAll(".np-about").forEach((e) => mark(e, 0));
    // waterfall: each column starts a beat after the one to its left
    const cols = [...p.querySelectorAll(".np-col, .np-sub, .np-about")].filter((c) => !c.querySelector(".np-sub"));
    cols.sort((a, b) => parseFloat(getComputedStyle(a).left || 0) - parseFloat(getComputedStyle(b).left || 0));
    p.querySelectorAll(".np-st").forEach((el) => {
      const col = el.closest(".np-sub") || el.closest(".np-col") || el.closest(".np-about") || el;
      let c = Math.max(0, cols.indexOf(col));
      if (el.parentElement && el.parentElement.classList.contains("np-grid")) c += [...el.parentElement.children].indexOf(el) % 2;
      el.style.setProperty("--c", c);
    });
  });

  // ---- scrim covering whatever is visible below the hero ----
  const scrim = document.createElement("div");
  scrim.className = "nav-scrim";
  scrim.setAttribute("aria-hidden", "true");
  document.body.appendChild(scrim);
  const clipScrim = () => {
    const bottom = hero ? Math.max(0, Math.round(hero.getBoundingClientRect().bottom)) : 0;
    scrim.style.clipPath = `inset(${bottom}px 0 0 0)`;
  };

  let current = null;
  let closeTimer = 0;
  let openTimer = 0;
  const OPEN_DELAY = 180;
  let openedAt = 0;

  function open(key) {
    if (narrow.matches) return;
    clearTimeout(closeTimer); clearTimeout(openTimer);
    if (current === key) return;
    current = key;
    openedAt = performance.now();
    clipScrim();
    nav.classList.add("open");
    scrim.classList.add("open");
    nav.dataset.open = key;
    triggers.forEach((t) => t.setAttribute("aria-expanded", String(t.dataset.menu === key)));
    panels.forEach((p) => {
      const on = p.dataset.panel === key;
      p.classList.toggle("active", on);
      p.setAttribute("aria-hidden", String(!on));
      p.inert = !on;
    });
  }

  function close() {
    clearTimeout(closeTimer);
    if (!current) return;
    current = null;
    nav.classList.remove("open");
    scrim.classList.remove("open");
    delete nav.dataset.open;
    triggers.forEach((t) => t.setAttribute("aria-expanded", "false"));
    panels.forEach((p) => {
      p.classList.remove("active");
      p.setAttribute("aria-hidden", "true");
      p.inert = true;
    });
  }

  const scheduleClose = () => {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(close, CLOSE_DELAY);
  };

  triggers.forEach((t) => {
    const key = t.dataset.menu;
    // hover intent: a closed menu opens only if the pointer rests on the trigger for OPEN_DELAY ms (a mouse passing over
    // the bar no longer pops it open); once a menu is open, moving between triggers switches instantly
    t.addEventListener("mouseenter", () => { clearTimeout(openTimer); if (current) open(key); else openTimer = setTimeout(() => open(key), OPEN_DELAY); });
    t.addEventListener("mouseleave", () => clearTimeout(openTimer));
    t.addEventListener("focus", () => open(key));
    t.addEventListener("click", (e) => {
      // Customers is a real link: once its menu is showing, a click goes to the page
      if (t.tagName === "A" && current === key) return;
      e.preventDefault();
      // Hover/focus already opened it; a deliberate click on the open trigger closes it.
      if (current === key && performance.now() - openedAt > 400) close();
      else open(key);
    });
  });


  // Customers link (no dropdown for now): hovering it while a menu is open closes the menu.
  nav.querySelector(".nav-customers:not(.nav-trigger)")?.addEventListener("mouseenter", () => current && scheduleClose());

  // Leaving the bar + menu content (including onto the dark overlay) closes.
  [bar, zone].forEach((el) => {
    el.addEventListener("mouseenter", () => clearTimeout(closeTimer));
    el.addEventListener("mouseleave", (e) => {
      if (bar.contains(e.relatedTarget) || zone.contains(e.relatedTarget)) return;
      scheduleClose();
    });
  });

  nav.querySelector(".nav-backdrop").addEventListener("click", close);
  scrim.addEventListener("click", close);

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !current) return;
    const t = triggers.find((x) => x.dataset.menu === current);
    close();
    t && t.focus({ preventScroll: true });
    close(); // focusing the trigger re-opens it; keep it closed
  });

  document.addEventListener("pointerdown", (e) => {
    if (current && !bar.contains(e.target) && !zone.contains(e.target)) close();
  });

  nav.addEventListener("focusout", (e) => {
    if (!nav.contains(e.relatedTarget)) scheduleClose();
  });

  addEventListener("scroll", () => current && clipScrim(), { passive: true });
  addEventListener("resize", () => current && clipScrim());
  narrow.addEventListener("change", () => narrow.matches && close());
})();

// mark the nav once it has been opened, so closing can play the fade-swap (but page load doesn't)
(() => {
  const nav = document.querySelector(".nav");
  if (!nav) return;
  // .inking: set for the ~0.45s colour swap whenever a menu opens or closes (nav.css snaps bar colours only then)
  let wasOpenNow = nav.classList.contains("open"), inkT = 0;
  new MutationObserver(() => {
    const o = nav.classList.contains("open");
    if (o !== wasOpenNow) { wasOpenNow = o; nav.classList.add("inking"); clearTimeout(inkT); inkT = setTimeout(() => nav.classList.remove("inking"), 450); }
  }).observe(nav, { attributes: true, attributeFilter: ["class"] });
  new MutationObserver(() => { if (nav.classList.contains("open") && !nav.classList.contains("was-open")) nav.classList.add("was-open"); })
    .observe(nav, { attributes: true, attributeFilter: ["class"] });
})();

// floating nav: once past the hero, scrolling up brings the bar back (fixed, cream); scrolling down tucks it away
(() => {
  const nav = document.querySelector(".nav"), hero = document.querySelector(".hero");
  if (!nav || !hero) return;
  const PHONE = matchMedia("(max-width: 760px)"); // (Dec 15) Esteban: on phones the bar never tucks away on scroll down
  // inner pages (customers): the standard cream bar is always pinned at the top
  if (document.body.classList.contains("cms")) {
    // content pages: the bar tucks away while you scroll down and comes straight back the moment you scroll up
    nav.classList.add("float", "show", "on-dark");
    // the blue announcement banner sits above the bar at the top of the page; the bar slides up over it as you scroll
    const ban = document.querySelector(".hero-slim .banner");
    // banner and bar are both fixed and move together from one scroll value, so they can't come apart
    // (an in-flow banner + fixed bar drifted apart on macOS overscroll and fast scrolls)
    if (ban) Object.assign(ban.style, { position: "fixed", top: "0", left: "0", right: "0", zIndex: "71", willChange: "transform" });
    const pin = () => {
      if (!ban) { nav.style.top = ""; return; }
      const h = ban.offsetHeight, off = Math.min(h, Math.max(0, scrollY));
      hero.style.paddingTop = h + "px";
      ban.style.transform = `translateY(${-off}px)`; nav.style.top = h - off + "px";
    };
    pin(); addEventListener("scroll", pin, { passive: true }); addEventListener("resize", pin);
    let lastY = scrollY;
    addEventListener("scroll", () => {
      const y = scrollY, dy = y - lastY;
      if (Math.abs(dy) < 4) return;
      if (!nav.classList.contains("open")) nav.classList.toggle("show", PHONE.matches || dy < 0 || y < 80);
      lastY = y;
    }, { passive: true });
    return;
  }
  let lastY = scrollY, floating = false;
  // while floating, the bar lives directly under <body> (no hero stacking context can paint over it); a spacer holds its place
  const spacer = document.createElement("div"); spacer.className = "nav-spacer"; spacer.setAttribute("aria-hidden", "true");
  function lift(on) {
    if (on) { spacer.style.height = getComputedStyle(nav).position === "absolute" ? "0px" : nav.offsetHeight + "px"; nav.before(spacer); document.body.appendChild(nav); }
    else if (spacer.parentNode) spacer.replaceWith(nav);
  }
  // floating bar is always the navy variant (same as the customer pages), over light and dark sections alike
  function theme() { nav.classList.toggle("on-dark", nav.classList.contains("float")); }
  function update() {
    const y = scrollY, past = hero.getBoundingClientRect().bottom < 0 || (PHONE.matches && y > 0), dy = y - lastY;
    if (Math.abs(dy) < 4 && floating === past) return;
    if (past && !floating) {
      floating = true; lift(true);
      nav.classList.add("float", "snap"); if (PHONE.matches) nav.classList.add("show"); hero.classList.add("nav-floating"); // (Dec 15) phones: pinned at once, no slide-out/slide-in
      void nav.offsetWidth; nav.classList.remove("snap");
    } else if (!past && floating && y <= 0 + hero.offsetTop) {
      floating = false; nav.classList.remove("float", "show"); hero.classList.remove("nav-floating"); lift(false);
    }
    if (floating && !nav.classList.contains("open")) nav.classList.toggle("show", PHONE.matches || dy < 0);
    // back inside the hero: once the original bar position is in view, drop the float
    if (floating && !past && (PHONE.matches || hero.getBoundingClientRect().top > -40)) { floating = false; nav.classList.remove("float", "show"); hero.classList.remove("nav-floating"); lift(false); }
    theme(); lastY = y;
  }
  addEventListener("scroll", update, { passive: true });
})();

// navy copy of the logo for the open state; nav.css crossfades it with the bar's own logo
(() => {
  const set = document.querySelector(".nav .brand-set");
  if (!set || set.parentElement.querySelector(".brand-ink")) return;
  const ink = set.cloneNode(true);
  ink.classList.add("brand-ink"); ink.setAttribute("aria-hidden", "true");
  set.after(ink);
})();

/* smooth scrolling (in-page links) switches on only after the page has loaded and restored its scroll position,
   so a refresh lands where you were instead of animating there */
addEventListener("load", () => setTimeout(() => document.documentElement.classList.add("scroll-ready"), 300));
