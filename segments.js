// Segment pages: edges match the nav, hero photo parallax, coloured rows drive the side column, story quotes switch the photo.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const wide = matchMedia("(min-width: 1024px)");

  // (edges and hero parallax come from careers.js, which this page also loads)

  // ---- what Avoca does: hover, focus or click a row and the side column shows it (desktop); tap opens it in place (mobile)
  const rows = [...document.querySelectorAll(".sg-row button")];
  const out = document.getElementById("sgSide");
  if (rows.length && out) {
    // with a default intro (no row pressed at load) the side column shows it until a row is hovered, and goes back to it on leave
    const intro = rows.some((b) => b.getAttribute("aria-pressed") === "true") ? null : out.innerHTML;
    let cur = intro === null ? 0 : -1;
    const show = (i) => {
      if (i === cur) return;
      cur = i;
      rows.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
      out.innerHTML = i < 0 ? intro : rows[i].parentElement.querySelector("template").innerHTML;
      out.style.animation = "none"; void out.offsetWidth; out.style.animation = "";
    };
    if (intro !== null) rows[0].closest("ul").addEventListener("pointerleave", () => wide.matches && show(-1));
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
  // ---- problem -> solution field: no pinning; as the section scrolls past, each dot drifts down its column (a light parallax)
  // from its start to its end, and turns into a solution once it is below the line
  const flow = document.querySelector(".sg-flow");
  if (flow) {
    const dots = [...flow.querySelectorAll(".sg-fl")], LINE = 44;
    const place = (p) => {
      const m = !wide.matches, h = flow.offsetHeight;
      dots.forEach((el) => {
        const src = m ? el.dataset.m : el.dataset.d;
        if (!src) return;
        const [x, a, z] = src.split(",").map(Number), d = +(el.dataset.z || 0);
        // offset parallax: on top of the drift, each dot leads or lags by its depth, centred mid-scroll
        const oy = d * 140 * (p - 0.5), ox = d * 28 * (p - 0.5);
        const y = a + (z - a) * p + (oy / h) * 100;
        el.style.left = x + "%"; el.style.top = a + "%";
        el.style.transform = `translate3d(${ox}px, ${((y - a) / 100) * h}px, 0)`;
        el.classList.toggle("is-sol", y > LINE);
      });
    };
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = flow.getBoundingClientRect();
      // 0 when the line enters at the bottom of the screen, 1 when it reaches the top quarter: the dots cross it mid-screen
      const line = r.top + r.height * LINE / 100;
      place(reduce ? 1 : Math.min(1, Math.max(0, (innerHeight - line) / (innerHeight * 0.75))));
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(tick); };
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", req);
    tick();
  }
})();
