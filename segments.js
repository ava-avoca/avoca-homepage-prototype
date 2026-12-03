// Segment pages: edges match the nav, hero photo parallax, coloured rows drive the side column, story quotes switch the photo.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const wide = matchMedia("(min-width: 1024px)");

  // ---- line the page's edges up with the nav: logo's left edge, the rightmost nav control's right edge
  const page = document.querySelector(".sg-page");
  const align = () => {
    const brand = document.querySelector(".nav .brand");
    if (!page || !brand) return;
    const top = brand.getBoundingClientRect();
    const edge = [...document.querySelectorAll(".nav a, .nav button")].reduce((m, a) => {
      const r = a.getBoundingClientRect();
      return r.width && r.height && r.top < top.bottom + 20 && r.bottom > top.top - 20 && r.right <= innerWidth ? Math.max(m, r.right) : m;
    }, 0);
    page.style.setProperty("--nav-l", Math.round(top.left) + "px");
    if (edge) page.style.setProperty("--nav-r", Math.max(16, Math.round(innerWidth - edge)) + "px");
  };
  align();
  addEventListener("resize", align);
  document.fonts && document.fonts.ready.then(align);

  // ---- hero photos drift at different speeds as the strip scrolls past
  const par = [...document.querySelectorAll(".sg-ph-in[data-par]")];
  if (par.length && !reduce) {
    const strip = document.querySelector(".sg-strip");
    let raf = 0;
    const set = () => {
      raf = 0;
      const r = strip.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, (innerHeight - r.top) / (r.height + innerHeight)));
      par.forEach((el) => (el.style.transform = `translate3d(0, ${(-k * +el.dataset.par * 100).toFixed(2)}%, 0)`));
    };
    addEventListener("scroll", () => raf || (raf = requestAnimationFrame(set)), { passive: true });
    addEventListener("resize", set);
    set();
  }

  // ---- what Avoca does: hover, focus or click a row and the side column shows it (desktop); tap opens it in place (mobile)
  const rows = [...document.querySelectorAll(".sg-row button")];
  const out = document.getElementById("sgSide");
  if (rows.length && out) {
    let cur = 0;
    const show = (i) => {
      if (i === cur) return;
      cur = i;
      rows.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
      out.innerHTML = rows[i].parentElement.querySelector("template").innerHTML;
      out.style.animation = "none"; void out.offsetWidth; out.style.animation = "";
    };
    rows.forEach((b, i) => {
      b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && wide.matches && show(i));
      b.addEventListener("focus", () => wide.matches && show(i));
      b.addEventListener("click", () => {
        if (wide.matches) return show(i);
        const li = b.parentElement, open = !li.classList.contains("is-open");
        li.classList.toggle("is-open", open);
        b.setAttribute("aria-expanded", String(open));
      });
    });
  }

  // ---- featured story: tabs under the card switch the quote and the photo behind it; arrow keys and swipe too
  const box = document.getElementById("sgQuotes");
  if (box) {
    const qs = [...box.querySelectorAll(".sg-q")], tabs = [...box.querySelectorAll('[role="tab"]')];
    const bgs = [...document.querySelectorAll(".sg-st-bg")];
    let qi = 0;
    const showQ = (i, focus) => {
      qi = (i + qs.length) % qs.length;
      qs.forEach((q, k) => { q.classList.toggle("is-on", k === qi); q.toggleAttribute("aria-hidden", k !== qi); });
      bgs.forEach((b, k) => b.classList.toggle("is-on", k === qi));
      tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === qi)); t.tabIndex = k === qi ? 0 : -1; });
      if (focus) tabs[qi].focus();
    };
    tabs.forEach((t, k) => {
      t.addEventListener("click", () => showQ(k));
      t.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); showQ(qi + (e.key === "ArrowRight" ? 1 : -1), true); } });
    });
    let sx = null;
    box.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") sx = e.clientX; });
    box.addEventListener("pointerup", (e) => { if (sx != null && Math.abs(e.clientX - sx) > 40) showQ(qi + (e.clientX < sx ? 1 : -1)); sx = null; });
    if (tabs.length) showQ(0);
  }
})();
