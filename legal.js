// Legal + utility pages: contents scroll-spy, DataSubject iframe auto-height, redirect countdown.
(() => {
  // ---- legal documents: same side rail as a blog post (blog.js). The back link + directory stay stuck until they
  //      reach the divider; the contents start level with the document and a tick ruler tracks the reading position ----
  const doc = document.querySelector(".legal-doc");
  if (doc) {
    const top = doc.querySelector(".bp-top"), stick = doc.querySelector(".cs-stick"), rule = doc.querySelector(".cs-rule"), art = doc.querySelector(".lg-body");
    const align = () => {
      const head = doc.querySelector(".bp-head");
      stick.style.marginTop = "0px"; top.style.height = ""; rule.style.marginTop = ""; head.style.paddingTop = "";
      if (matchMedia("(max-width: 900px)").matches) return;
      // the rail can run taller than the title: push the divider down so it never cuts through it. With no
      // description under the title, the title rides down with it and sits on the divider (bottom-aligned)
      const need = top.querySelector(".bp-facts").getBoundingClientRect().bottom + 56 - rule.getBoundingClientRect().top;
      if (need > 0) {
        if (head.querySelector(".bp-dek")) rule.style.marginTop = parseFloat(getComputedStyle(rule).marginTop) + need + "px";
        else head.style.paddingTop = need + "px";
      }
      top.style.height = Math.max(top.offsetHeight, rule.getBoundingClientRect().top - top.getBoundingClientRect().top - 40) + "px";
      stick.style.marginTop = Math.max(0, art.getBoundingClientRect().top - stick.getBoundingClientRect().top) + "px";
    };
    addEventListener("load", align); addEventListener("resize", align); align(); document.fonts?.ready.then(align);
    const links = [...doc.querySelectorAll(".cs-toc a")];
    const heads = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
    const tocEl = doc.querySelector(".cs-toc");
    let ticks = [];
    const buildRuler = () => {
      if (!tocEl) return;
      tocEl.querySelector(".cs-ticks")?.remove();
      const box = document.createElement("div"); box.className = "cs-ticks"; box.setAttribute("aria-hidden", "true");
      const h = tocEl.offsetHeight, secY = links.map((a) => a.offsetTop + a.offsetHeight / 2);
      ticks = [];
      for (let y = 2; y < h - 1; y += 6) if (secY.every((s) => Math.abs(s - y) > 3)) ticks.push({ y, sec: false });
      secY.forEach((y) => ticks.push({ y, sec: true }));
      ticks.sort((a, b) => a.y - b.y).forEach((t) => { t.el = document.createElement("i"); t.el.className = t.sec ? "sec" : ""; t.el.style.top = t.y + "px"; box.appendChild(t.el); });
      tocEl.prepend(box); tocEl._sec = secY;
    };
    const spy = () => {
      if (!heads.length) return;
      let k = 0; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 160) k = i; });
      links.forEach((a, i) => { a.classList.toggle("on", i === k); a.classList.toggle("past", i < k); });
      if (!ticks.length) return;
      const sec = tocEl._sec, a0 = heads[k].getBoundingClientRect().top, nxt = heads[k + 1];
      const a1 = nxt ? nxt.getBoundingClientRect().top : art.getBoundingClientRect().bottom;
      const f = heads[0].getBoundingClientRect().top > 160 ? 0 : Math.max(0, Math.min(1, (160 - a0) / Math.max(1, a1 - a0)));
      const pos = sec[k] + ((sec[k + 1] ?? tocEl.offsetHeight) - sec[k]) * f;
      ticks.forEach((t) => {
        const near = Math.exp(-((t.y - pos) ** 2) / (2 * 11 ** 2));
        t.el.style.width = (t.sec ? 20 : 7) + 16 * near + "px";
        t.el.classList.toggle("done", t.y <= pos + 1);
      });
    };
    buildRuler(); addEventListener("resize", () => { buildRuler(); spy(); }); addEventListener("load", () => { buildRuler(); spy(); });
    addEventListener("scroll", spy, { passive: true }); spy();
  }

  // ---- site index: contents rail highlights the section in view ----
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
