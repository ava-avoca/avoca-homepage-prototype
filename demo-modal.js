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
    go(0); inp?.focus({ preventScroll: true });
  };
  const shut = () => dm.close();
  dm.addEventListener("close", () => { clearTimeout(t); document.documentElement.style.overflow = ""; });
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
