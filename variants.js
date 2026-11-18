/* Masthead A/B: variant A = the current animated carousel (untouched); variant B = new design slot.
 * C: B with the three team alerts landing at once (parallel work), each with that person's face.
 * B: same scenes, 3.5s each; job card = total only; 2-line call; customer-side campaign sequence; three team notifications.
 * Choose with the floating toggle (bottom-left), or ?hero=a / ?hero=b. The choice is remembered per browser. */
(() => {
  const KEY = "avoca-hero-variant", VARIANTS = ["a", "c"]; // B retired from the test; C still builds on B's scenes
  const fix = (v) => (v === "b" ? "c" : v);
  const fromUrl = fix(new URLSearchParams(location.search).get("hero"));
  let saved = null; try { saved = fix(localStorage.getItem(KEY)); } catch (e) {}
  let cur = VARIANTS.includes(fromUrl) ? fromUrl : VARIANTS.includes(saved) ? saved : "a";

  const ui = document.createElement("div");
  ui.className = "ab-toggle"; ui.setAttribute("role", "group"); ui.setAttribute("aria-label", "Masthead variant");
  ui.innerHTML = '<span class="ab-label">Masthead</span>' + VARIANTS.map((v) => `<button type="button" data-v="${v}">${{ a: "More", c: "Less" }[v] || v.toUpperCase()}</button>`).join("");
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
  // Platform section: new "Avo at the centre" vs the old rings (?rings=old)
  const PKEY = "avoca-platform";
  // default is Old (the rings); ?rings=new|old overrides, otherwise the last choice in this browser
  const PQ = new URLSearchParams(location.search).get("rings");
  // the "New" (Avo wheel) variant is retired: always the rings. Its section stays in the page, hidden, and ?rings=new still previews it.
  let plat = PQ === "new" ? "new" : "old";
  const pui = document.createElement("div");
  pui.className = "ab-toggle ab-plat"; pui.setAttribute("role", "group"); pui.setAttribute("aria-label", "Platform section");
  pui.innerHTML = '<span class="ab-label">Platform</span><button type="button" data-p="new">New</button><button type="button" data-p="old">Old</button>';
  // toggle retired with the New variant (kept in code, not shown)
  pui.hidden = true; document.body.appendChild(pui);
  function applyPlat(p) {
    plat = p; document.body.dataset.platform = p;
    pui.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.p === p)));
    try { localStorage.setItem(PKEY, p); } catch (e) {}
    dispatchEvent(new Event("scroll"));
  }
  pui.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) applyPlat(b.dataset.p); });
  applyPlat(plat);

  ui.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && b.dataset.v !== cur) { apply(b.dataset.v); location.reload(); } });
  apply(cur);
})();
