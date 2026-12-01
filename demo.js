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
      s1.hidden = s2.hidden = true; root.querySelector(".dm-done").hidden = false; title.textContent = "You're booked in";
    });
  }

  // ---- customer carousel ----
  const media = document.getElementById("dmMedia"), story = document.getElementById("dmStory");
  const ALL = (window.AVOCA_CUSTOMERS || []).filter((c) => c.hero || c.thumb).map((c) => ({ ...c, name: (c.title || "").split("|")[0].trim() }));
  if (!media || !ALL.length) return;
  let i = 0, timer = 0;
  media.innerHTML = ALL.map((c, k) => `<img class="dm-slide${k ? "" : " on"}" src="${img(c.hero || c.thumb, 1400)}" alt="" ${k ? 'loading="lazy"' : ""}>`).join("") + `
    <button type="button" class="dm-arrow dm-prev" aria-label="Previous story"><svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M200,64V168a8,8,0,0,1-13.66,5.66L140,127.31,69.66,197.66a8,8,0,0,1-11.32-11.32L128.69,116,82.34,69.66A8,8,0,0,1,88,56H192A8,8,0,0,1,200,64Z"/></svg></button>
    <button type="button" class="dm-arrow dm-next" aria-label="Next story"><svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M200,64V168a8,8,0,0,1-13.66,5.66L140,127.31,69.66,197.66a8,8,0,0,1-11.32-11.32L128.69,116,82.34,69.66A8,8,0,0,1,88,56H192A8,8,0,0,1,200,64Z"/></svg></button>
    <div class="dm-dots" role="tablist" aria-label="Stories">${ALL.map((c, k) => `<button type="button" role="tab" aria-label="${esc(c.name)}" aria-selected="${!k}"></button>`).join("")}</div>`;
  const show = (k) => {
    i = (k + ALL.length) % ALL.length; const c = ALL[i];
    media.querySelectorAll(".dm-slide").forEach((s, n) => s.classList.toggle("on", n === i));
    media.querySelectorAll(".dm-dots button").forEach((b, n) => b.setAttribute("aria-selected", String(n === i)));
    story.classList.add("swap");
    setTimeout(() => {
      story.innerHTML = `${c.logo ? `<img class="dm-slogo" src="${img(c.logo, 240)}" alt="${esc(c.name)}">` : `<b class="dm-sname">${esc(c.name)}</b>`}
        <p class="dm-quote">${esc(c.roiSummary || c.excerpt || "")}</p>
        <a class="dm-read" href="customer.html?slug=${encodeURIComponent(c.slug)}">Read the ${esc(c.name)} story<svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M200,64V168a8,8,0,0,1-13.66,5.66L140,127.31,69.66,197.66a8,8,0,0,1-11.32-11.32L128.69,116,82.34,69.66A8,8,0,0,1,88,56H192A8,8,0,0,1,200,64Z"/></svg></a>`;
      story.classList.remove("swap");
    }, story.children.length ? 200 : 0);
  };
  const auto = () => { clearInterval(timer); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => show(i + 1), 7000); };
  media.querySelector(".dm-prev").addEventListener("click", () => { show(i - 1); auto(); });
  media.querySelector(".dm-next").addEventListener("click", () => { show(i + 1); auto(); });
  media.querySelectorAll(".dm-dots button").forEach((b, n) => b.addEventListener("click", () => { show(n); auto(); }));
  show(0); auto();
})();
