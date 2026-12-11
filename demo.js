/* Book a Demo (demo.html): two-step form on the left (email, then the same fields as the closing CTA; prototype, nothing is sent),
 * customer stories on the right (data/customers.js): photo carousel with arrows + dots, the story's result in the card below. */
(() => {
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const img = (u, w) => (u ? `${u}${u.includes("?") ? "&" : "?"}w=${w}&auto=format` : "");

  // ---- form ----
  const root = document.getElementById("dmForm");
  if (root) {
    const s1 = document.getElementById("dmStep1"), s2 = document.getElementById("dmStep2"), title = document.getElementById("dmTitle");
    const email = s1.querySelector("input");
    s1.addEventListener("submit", (e) => {
      e.preventDefault();
      const ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim());
      s1.querySelector(".dm-err").hidden = ok; if (!ok) return email.focus();
      root.dataset.step = "2"; title.textContent = "Tell us about your business";
      s1.querySelector(".btn").hidden = true; s2.hidden = false;
      s2.querySelector("input, select")?.focus({ preventScroll: true });
    });
    s2.addEventListener("change", (e) => e.target.closest(".cta-f")?.classList.toggle("has", !!e.target.value));
    s2.addEventListener("submit", (e) => {
      e.preventDefault();
      window.avocaBook?.(s2, email.value); // Chili Piper scheduler (cta-form.js)
      s1.hidden = s2.hidden = true; root.querySelector(".dm-done").hidden = false; title.textContent = "You're booked in";
    });
  }

  // ---- customer carousel ----
  const media = document.getElementById("dmMedia"), story = document.getElementById("dmStory");
  const ALL = (window.AVOCA_CUSTOMERS || []).filter((c) => c.hero || c.thumb).map((c) => ({ ...c, name: (c.title || "").split("|")[0].trim() }));
  if (!media || !ALL.length) return;
  let i = 0, timer = 0;
  media.innerHTML = ALL.map((c, k) => `<img class="dm-slide${k ? "" : " on"}" src="${img(c.hero || c.thumb, 1400)}" alt="" ${k ? 'loading="lazy"' : ""}>`).join("") + `
    <button type="button" class="dm-arrow dm-prev" aria-label="Previous story"><svg data-lt="arrow-right" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/></svg></button>
    <button type="button" class="dm-arrow dm-next" aria-label="Next story"><svg data-lt="arrow-right" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/></svg></button>
    <div class="dm-dots" role="tablist" aria-label="Stories">${ALL.map((c, k) => `<button type="button" role="tab" aria-label="${esc(c.name)}" aria-selected="${!k}"></button>`).join("")}</div>`;
  const show = (k) => {
    i = (k + ALL.length) % ALL.length; const c = ALL[i];
    media.querySelectorAll(".dm-slide").forEach((s, n) => s.classList.toggle("on", n === i));
    media.querySelectorAll(".dm-dots button").forEach((b, n) => b.setAttribute("aria-selected", String(n === i)));
    story.classList.add("swap");
    setTimeout(() => {
      story.innerHTML = `${c.logo ? `<img class="dm-slogo" src="${img(c.logo, 240)}" alt="${esc(c.name)}">` : `<b class="dm-sname">${esc(c.name)}</b>`}
        <p class="dm-quote">${esc(c.roiSummary || c.excerpt || "")}</p>
        <a class="dm-read" href="customer.html?slug=${encodeURIComponent(c.slug)}">Read the ${esc(c.name)} story<svg data-lt="arrow-right" data-lt-rot="-45" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M200,64V168a8,8,0,0,1-13.66,5.66L140,127.31,69.66,197.66a8,8,0,0,1-11.32-11.32L128.69,116,82.34,69.66A8,8,0,0,1,88,56H192A8,8,0,0,1,200,64Z"/></svg></a>`;
      story.classList.remove("swap");
    }, story.children.length ? 200 : 0);
  };
  const auto = () => { clearInterval(timer); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => show(i + 1), 7000); };
  media.querySelector(".dm-prev").addEventListener("click", () => { show(i - 1); auto(); });
  media.querySelector(".dm-next").addEventListener("click", () => { show(i + 1); auto(); });
  media.querySelectorAll(".dm-dots button").forEach((b, n) => b.addEventListener("click", () => { show(n); auto(); }));
  show(0); auto();
})();

// Long demo page: the closing button returns to the form; call samples play once their recording is in data/demo.json.
(() => {
  document.querySelectorAll("[data-dm-top]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    document.querySelector("#dmStep1 input")?.focus({ preventScroll: true });
  }));
  // call accordion: clicking a folded call opens it (and stops the one playing); play walks the transcript and fills the track
  const accs = [...document.querySelectorAll(".dm-acc")];
  let timer = 0, live = null;
  const stop = () => { clearInterval(timer); timer = 0; if (live) live.classList.remove("playing"); live = null; };
  accs.forEach((acc) => {
    const L = JSON.parse(acc.dataset.lines), line = acc.querySelector(".dm-acc-line"), fill = acc.querySelector(".dm-acc-fill"), dots = acc.querySelectorAll(".dm-acc-track b");
    let k = 0;
    const show = (n) => { k = n; line.textContent = L[k][1]; acc.classList.toggle("ai", L[k][0] === "Avoca");
      fill.style.width = (k / (L.length - 1)) * 100 + "%"; dots.forEach((b, j) => b.classList.toggle("on", j <= k)); };
    acc.querySelector(".dm-acc-tag").addEventListener("click", () => {
      if (acc.classList.contains("is-open")) return;
      stop();
      accs.forEach((a) => { const on = a === acc; a.classList.toggle("is-open", on); a.querySelector(".dm-acc-tag").setAttribute("aria-expanded", String(on)); });
    });
    acc.querySelector(".dm-acc-play").addEventListener("click", () => {
      if (live === acc) return stop();
      stop(); live = acc; acc.classList.add("playing"); if (k >= L.length - 1) show(0);
      timer = setInterval(() => { if (k >= L.length - 1) return stop(); show(k + 1); }, 2000);
    });
    acc.querySelector(".dm-acc-ff").addEventListener("click", () => show((k + 1) % L.length));
    show(0);
  });
})();

// Story band: the customer montage (Mux HLS) loads as it nears the screen, plays muted while on screen; reduced motion keeps the poster.
(() => {
  const v = document.querySelector(".dm-film"); if (!v) return;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches; let loaded = false;
  const load = () => { if (loaded) return; loaded = true; const u = v.dataset.hls;
    if (window.Hls?.isSupported()) { const h = new Hls({ capLevelToPlayerSize: true }); h.loadSource(u); h.attachMedia(v); } else v.src = u; };
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { load(); if (!RM) v.play().catch(() => {}); } else v.pause(); }, { rootMargin: "200px 0px" }).observe(v.closest("section"));
})();
