/* Mobile nav: burger opens a parchment sheet. Tapping a section (Who We Serve / Solutions / Explore) shrinks it up into a
 * header with a back arrow, fades the other items out, and reveals that section's links (pulled from the desktop panels). */
(() => {
  const b = document.querySelector(".nav-burger"), m = document.getElementById("mMenu");
  if (!b || !m) return;
  const items = [...m.querySelectorAll(".m-item")], sub = m.querySelector(".m-sub"), links = m.querySelector(".m-links");
  let openKey = null;

  function buildSub(key) {
    const panel = document.getElementById("np-" + key);
    if (!panel) return "";
    let html = "";
    panel.querySelectorAll(".np-col, .np-sub").forEach((col) => {
      if (col.querySelector(".np-sub")) return;
      const eb = col.querySelector(".np-eyebrow"), ls = [...col.querySelectorAll(".np-link")];
      if (!ls.length) return;
      html += `<div class="m-group">${eb ? `<p class="m-eb">${eb.textContent.trim()}</p>` : ""}${ls.map((a) => `<a href="${a.getAttribute("href") || "#"}">${a.textContent.trim()}</a>`).join("")}</div>`;
    });
    return html;
  }
  function openSection(btn) {
    const key = btn.dataset.panel;
    openKey = key;
    const lr = links.getBoundingClientRect(), br = btn.getBoundingClientRect();
    btn.style.setProperty("--up", `${lr.top - br.top}px`);
    m.classList.add("drill"); btn.classList.add("pick");
    sub.innerHTML = buildSub(key);
    [...sub.querySelectorAll(".m-eb, a")].forEach((el, i) => (el.style.animationDelay = 220 + i * 28 + "ms"));
    sub.scrollTop = 0;
  }
  function back() {
    openKey = null;
    m.classList.remove("drill");
    items.forEach((i) => i.classList.remove("pick"));
    setTimeout(() => { if (!openKey) sub.innerHTML = ""; }, 300);
  }
  items.forEach((btn) => btn.addEventListener("click", (e) => {
    if (!btn.dataset.panel) return;
    e.preventDefault();
    btn.classList.contains("pick") ? back() : openSection(btn);
  }));

  const set = (on) => { b.setAttribute("aria-expanded", on); document.body.classList.toggle("m-open", on); m.hidden = !on; if (!on) back(); };
  b.addEventListener("click", () => set(b.getAttribute("aria-expanded") !== "true"));
  m.addEventListener("click", (e) => { const a = e.target.closest("a"); if (a && !a.closest(".m-item[data-panel]")) set(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") openKey ? back() : set(false); });
  matchMedia("(min-width: 761px)").addEventListener("change", (e) => e.matches && set(false));

  /* phone mockup = same width as the email field */
  const vis = document.querySelector(".visual"), form = document.getElementById("heroEmailForm");
  function fitPhone() {
    if (!vis || !form || !matchMedia("(max-width: 760px)").matches) { if (vis) vis.style.cssText = ""; return; }
    // phone a bit narrower than the field and centred, so the people beside it stay in frame (visible ≈ x 110–547)
    const w = form.getBoundingClientRect().width, s = (w * 0.8) / 349.6;
    vis.style.transform = `translateX(${w * 0.1 - 153.7 * s}px) scale(${s})`;
    vis.style.marginBottom = `${562 * (s - 1)}px`;
  }
  addEventListener("resize", fitPhone); fitPhone(); setTimeout(fitPhone, 300);
})();
