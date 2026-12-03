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
  // ---- problem -> solution field: as the section scrolls, each dot falls at its x and turns into a solution below the line
  const flow = document.querySelector(".sg-flow");
  if (flow) {
    const dots = [...flow.querySelectorAll(".sg-fl")], LINE = 46, n = dots.length;
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const place = (p) => {
      const m = !wide.matches;
      dots.forEach((el, i) => {
        const [x, a, z] = (m ? el.dataset.m : el.dataset.d).split(",").map(Number);
        const t0 = (i / n) * 0.55, t = Math.min(1, Math.max(0, (p - t0) / 0.35));
        const y = a + (z - a) * ease(t);
        el.style.left = x + "%"; el.style.top = y + "%";
        el.classList.toggle("is-sol", y > LINE);
      });
    };
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = flow.getBoundingClientRect(), span = r.height - innerHeight;
      place(reduce ? 1 : Math.min(1, Math.max(0, -r.top / span)));
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(tick); };
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", req);
    tick();
  }
})();
