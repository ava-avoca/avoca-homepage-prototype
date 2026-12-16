/* Book-a-demo modal (PE): the hero CTA and the closing form open it; carousel auto-advances with a progress dot */
((run) => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", run) : run())(() => {
  const dm = document.getElementById("demoModal");  // the modal is printed after the scripts, so wait for the DOM
  if (!dm) return;
  const slides = [...dm.querySelectorAll(".dm-slide")], dots = [...dm.querySelectorAll(".dm-dots i")];
  let i = 0, t;
  const go = (n) => {
    if (!slides.length) return;  // the simple (no carousel) version
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("is-on", k === i));
    dots.forEach((d, k) => { d.classList.remove("is-on"); if (k === i) { void d.offsetWidth; d.classList.add("is-on"); } });
    clearTimeout(t); if (dm.open) t = setTimeout(() => go(i + 1), 5000);
  };
  dm.querySelectorAll(".dm-arw").forEach((b) => b.addEventListener("click", () => go(i + +b.dataset.d)));
  const open = (email) => {
    if (!dm.open) dm.showModal();
    document.documentElement.style.overflow = "hidden";
    const inp = dm.querySelector('.cta-step1 input[type="email"], .cta-steps[data-one] input[type="email"], .pe-form input[type="email"]');
    if (email && inp) { inp.value = email; inp.dispatchEvent(new Event("input")); }
    stage(PH2.matches && !emOk(inp ? inp.value : ""));
    go(0);
    // (Dec 15) Esteban: phones don't auto-focus (the keyboard opened over the field); showModal's own focus is dropped too
    // (Dec 15, later) Esteban: the industry pages' one-step form does focus its email field on phones too
    const one = inp && inp.closest(".cta-steps[data-one]");
    if (matchMedia("(max-width: 760px)").matches && !one) document.activeElement?.blur(); else inp?.focus({ preventScroll: true });
  };
  const shut = () => dm.close();
  // (Dec 16) Esteban: on phones the sheet is always full height, sized to the visible area (the keyboard shrinks the visual viewport),
  // so the form steps are never covered by the keyboard; the focused field scrolls into view inside the sheet
  {
    const vv = window.visualViewport, PH = matchMedia("(max-width: 760px)");
    const fit = () => {
      if (!PH.matches || !dm.open || !vv) { dm.style.removeProperty("--dm-vh"); dm.style.removeProperty("--dm-top"); return; }
      dm.style.setProperty("--dm-vh", vv.height + "px"); dm.style.setProperty("--dm-top", vv.offsetTop + "px");
    };
    vv?.addEventListener("resize", fit); vv?.addEventListener("scroll", fit); PH.addEventListener("change", fit);
    dm.addEventListener("close", fit); dm.addEventListener("toggle", fit);
    dm.addEventListener("focusin", (e) => { if (!PH.matches || !e.target.matches("input, select, textarea")) return; fit(); setTimeout(() => e.target.scrollIntoView({ block: "center", behavior: "smooth" }), 320); });
    new MutationObserver(fit).observe(dm, { attributes: true, attributeFilter: ["open"] });
  }
  // (Dec 16) Esteban: phones: the one-step form asks for the business email first (Continue), then shows the rest
  const PH2 = matchMedia("(max-width: 760px)"), emOk = (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
  const f1 = dm.querySelector(".cta-steps[data-one] .cta-step2"), btnL = f1?.querySelector('button[type="submit"] .btn-label'), lbl0 = btnL?.textContent;
  function stage(first) { if (!f1) return; f1.classList.toggle("dm-e1", first); if (btnL) btnL.textContent = first ? "Continue" : lbl0; }
  dm.addEventListener("submit", (e) => {
    if (e.target !== f1 || !f1.classList.contains("dm-e1")) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const em = f1.querySelector('input[type="email"]'), err = f1.closest(".cta-steps").querySelector(".cta-err");
    const eMsg = window.avocaEmailErr ? window.avocaEmailErr(em.value) : (emOk(em.value) ? "" : "Add in your business email."); if (eMsg) { if (err) { err.textContent = eMsg; err.hidden = false; } em.focus(); return; }
    if (err) err.hidden = true;
    em.blur(); stage(false);
  }, true);
  PH2.addEventListener("change", (e) => { if (!e.matches) stage(false); });
  // (Dec 15) Esteban: phones have no X; a grab bar on top of the sheet, and dragging the sheet down closes it
  {
    const PHONE = matchMedia("(max-width: 760px)");
    const grab = document.createElement("div"); grab.className = "dm-grab"; grab.setAttribute("aria-hidden", "true"); dm.prepend(grab);
    const side = dm.querySelector(".dm-side");
    let y0 = null, dy = 0, t0 = 0, dragging = false;
    dm.addEventListener("touchstart", (e) => {
      if (!PHONE.matches || e.touches.length !== 1 || e.target.closest(".dd-list, input, select, textarea")) { y0 = null; return; }
      y0 = e.touches[0].clientY; dy = 0; t0 = performance.now(); dragging = false;
    }, { passive: true });
    dm.addEventListener("touchmove", (e) => {
      if (y0 === null) return;
      const d = e.touches[0].clientY - y0;
      // only a downward pull, and only when the sheet's content is scrolled to its top
      if (!dragging) { if (d < 6 || (side && side.scrollTop > 0) || dm.scrollTop > 0) { if (d < -6) y0 = null; return; } dragging = true; dm.style.transition = "none"; }
      dy = Math.max(0, d); dm.style.translate = `0 ${dy}px`; e.preventDefault();
    }, { passive: false });
    const end = () => {
      if (y0 === null) return; y0 = null; if (!dragging) return; dragging = false;
      const fast = dy / Math.max(1, performance.now() - t0) > 0.6;
      dm.style.transition = ""; dm.style.translate = "";
      if (dy > Math.min(140, dm.offsetHeight * 0.3) || (fast && dy > 40)) shut();
    };
    dm.addEventListener("touchend", end); dm.addEventListener("touchcancel", end);
  }
  dm.addEventListener("close", () => { clearTimeout(t); document.documentElement.style.overflow = "";
    // (Dec 15) phones: the dialog hands focus back to the button that opened it; drop it so no focus/hover state shows
    if (matchMedia("(max-width: 760px)").matches) setTimeout(() => document.activeElement?.blur?.(), 0); });
  dm.querySelector(".dm-x").addEventListener("click", shut);
  dm.addEventListener("click", (e) => { if (e.target === dm) shut(); });
  document.querySelectorAll('.cta-m-demo, .sg-hero a[href="#talk"], .nav-demo[href="#talk"], .m-actions a[href="#talk"], .pf-more, [data-page-modal] .nav-demo, [data-page-modal] .m-demo, [data-page-modal] a[href$="demo.html"], [data-page-modal] a[href="/demo"], [data-page-modal] a[href="#demo"], [data-page-modal] a[href="#talk"]').forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); open(); }));
  // (Dec 15) Esteban: on phones only, the fixed Book a Demo buttons (header, sticky bar, menu) open the modal instead of going to /demo
  document.addEventListener("click", (e) => {
    const a = e.target.closest(".nav-demo, .m-sticky-cta, .m-actions .m-demo");
    if (!a || !matchMedia("(max-width: 760px)").matches || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); open();
  });
  // the closing CTA's email + button: open the modal carrying the email instead of stepping in place
  window.addEventListener("submit", (e) => {
    const f = e.target;
    if (!f.closest("#talk") || !f.classList.contains("cta-step1")) return;
    e.preventDefault(); e.stopImmediatePropagation();
    open(f.querySelector('input[type="email"]')?.value || "");
  }, true);
});
