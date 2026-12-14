/* Industry x product pages: the trade / product picker in the hero (open on click, close on outside click or Esc). */
(() => {
  const btn = document.querySelector(".ip-pick-btn"), menu = document.getElementById("ipMenu");
  if (!btn || !menu) return;
  const set = (open) => { btn.setAttribute("aria-expanded", open); menu.hidden = !open; };
  btn.addEventListener("click", (e) => { e.stopPropagation(); set(menu.hidden); if (!menu.hidden) menu.querySelector("[aria-current]")?.focus(); });
  document.addEventListener("click", (e) => { if (!menu.hidden && !menu.contains(e.target)) set(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { set(false); btn.focus(); } });
})();
