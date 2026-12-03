// Legal + utility pages: contents scroll-spy, DataSubject iframe auto-height, redirect countdown.
(() => {
  // ---- contents rail: highlight the section in view ----
  const links = [...document.querySelectorAll(".lg-toc a[href^='#']")];
  if (links.length) {
    const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.remove("on"));
        byId.get(e.target.id)?.classList.add("on");
      });
    }, { rootMargin: "-80px 0px -60% 0px" });
    byId.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  }

  // ---- Subject Rights: the DataSubject form posts its height so the iframe never scrolls ----
  const dsar = document.querySelector(".lg-dsar");
  if (dsar) {
    setTimeout(() => dsar.parentElement.classList.add("is-loaded"), 8000); // never leave the skeleton up if the form stays silent
    addEventListener("message", (e) => {
      if (e.origin !== "https://my.datasubject.com" || e.source !== dsar.contentWindow) return;
      const h = Number(e.data);
      if (Number.isFinite(h) && h > 0) { dsar.style.height = h + "px"; dsar.parentElement.classList.add("is-loaded"); }
    });
  }

  // ---- thank-you / success: count down, then go home ----
  const r = document.querySelector(".ux-redirect[data-redirect]");
  if (r) {
    let n = Number(r.dataset.seconds) || 10;
    const b = r.querySelector("b");
    const t = setInterval(() => {
      n -= 1;
      if (n <= 0) { clearInterval(t); location.href = r.dataset.redirect; return; }
      b.textContent = n;
      r.lastChild.textContent = ` second${n === 1 ? "" : "s"}...`;
    }, 1000);
  }
})();
