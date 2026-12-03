// Segment pages: edges match the nav, pillar list drives the proof panel, story carousel, problem diagrams animate in.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  // ---- problem diagrams: bars grow in once the cards scroll into view
  const pc = document.querySelector(".sg-pcards");
  if (pc) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { pc.classList.add("in"); io.disconnect(); } }), { rootMargin: "0px 0px -20% 0px" });
    io.observe(pc);
  }

  // ---- pillars: one open at a time; the open one's proof shows in the side panel
  const heads = [...document.querySelectorAll(".sg-pil-head")];
  const panels = [...document.querySelectorAll(".sg-pil-panel")];
  const openPil = (i) => {
    heads.forEach((h, k) => { h.setAttribute("aria-expanded", String(k === i)); h.parentElement.classList.toggle("is-on", k === i); });
    panels.forEach((p, k) => { p.classList.toggle("is-on", k === i); p.toggleAttribute("aria-hidden", k !== i); });
  };
  heads.forEach((h, i) => h.addEventListener("click", () => openPil(i)));

  // ---- story carousel: arrows, dots, swipe; advances on its own (the bar under the stat is the timer) unless reduced motion
  const car = document.getElementById("sgCar");
  if (car) {
    const slides = [...car.querySelectorAll(".sg-slide")], dots = [...car.querySelectorAll(".sg-car-dots button")];
    const DUR = 9000;
    let cur = 0, timer = 0;
    car.style.setProperty("--dur", DUR / 1000 + "s");
    const show = (i) => {
      cur = (i + slides.length) % slides.length;
      slides.forEach((s, k) => {
        s.classList.toggle("is-on", k === cur); s.toggleAttribute("aria-hidden", k !== cur);
        const bar = s.querySelector(".sg-slide-bar i"); if (bar) { bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = ""; }
      });
      dots.forEach((d, k) => d.setAttribute("aria-selected", String(k === cur)));
      arm();
    };
    const arm = () => { clearTimeout(timer); if (!reduce && slides.length > 1 && !car.classList.contains("paused")) timer = setTimeout(() => show(cur + 1), DUR); };
    car.querySelectorAll(".sg-car-btn").forEach((b) => b.addEventListener("click", () => show(cur + +b.dataset.d)));
    dots.forEach((d, k) => d.addEventListener("click", () => show(k)));
    // pause while the pointer or focus is inside, and while off screen
    const pause = (on) => { car.classList.toggle("paused", on); on ? clearTimeout(timer) : arm(); };
    car.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && pause(true));
    car.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && pause(false));
    car.addEventListener("focusin", () => pause(true));
    car.addEventListener("focusout", (e) => !car.contains(e.relatedTarget) && pause(false));
    new IntersectionObserver((es) => es.forEach((e) => pause(!e.isIntersecting))).observe(car);
    let sx = null;
    car.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") sx = e.clientX; });
    car.addEventListener("pointerup", (e) => { if (sx != null && Math.abs(e.clientX - sx) > 40) show(cur + (e.clientX < sx ? 1 : -1)); sx = null; });
    if (reduce) car.classList.add("paused");
  }
})();
