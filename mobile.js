/* Mobile: hamburger opens a parchment menu sheet */
(() => {
  const b = document.querySelector(".nav-burger"), m = document.getElementById("mMenu");
  if (!b || !m) return;
  const set = (on) => { b.setAttribute("aria-expanded", on); document.body.classList.toggle("m-open", on); m.hidden = !on; };
  b.addEventListener("click", () => set(b.getAttribute("aria-expanded") !== "true"));
  m.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  addEventListener("keydown", (e) => e.key === "Escape" && set(false));
  matchMedia("(min-width: 761px)").addEventListener("change", (e) => e.matches && set(false));
})();
