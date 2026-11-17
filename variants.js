/* Masthead A/B: variant A = the current animated carousel (untouched); variant B = new design slot.
 * C: B with the three team alerts landing at once (parallel work), each with that person's face.
 * B: same scenes, 3.5s each; job card = total only; 2-line call; customer-side campaign sequence; three team notifications.
 * Choose with the floating toggle (bottom-left), or ?hero=a / ?hero=b. The choice is remembered per browser. */
(() => {
  const KEY = "avoca-hero-variant", VARIANTS = ["a", "b", "c"];
  const fromUrl = new URLSearchParams(location.search).get("hero");
  let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  let cur = VARIANTS.includes(fromUrl) ? fromUrl : VARIANTS.includes(saved) ? saved : "a";

  const ui = document.createElement("div");
  ui.className = "ab-toggle"; ui.setAttribute("role", "group"); ui.setAttribute("aria-label", "Masthead variant");
  ui.innerHTML = '<span class="ab-label">Masthead</span>' + VARIANTS.map((v) => `<button type="button" data-v="${v}">${v.toUpperCase()}</button>`).join("");
  document.body.appendChild(ui);

  function apply(v) {
    cur = v;
    document.body.dataset.hero = v === "c" ? "b" : v; // C builds on B
    document.body.dataset.heroV = v;
    ui.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === v)));
    
    dispatchEvent(new CustomEvent("avoca:hero-pause", { detail: false })); // A and B share the same animation timeline
    try { localStorage.setItem(KEY, v); } catch (e) {}
    const u = new URL(location.href); u.searchParams.set("hero", v); history.replaceState(null, "", u);
  }
  // switching variants reloads, so each masthead runs its own timeline from a clean start
  ui.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && b.dataset.v !== cur) { apply(b.dataset.v); location.reload(); } });
  apply(cur);
})();
