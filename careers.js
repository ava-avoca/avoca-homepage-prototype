// Careers: hero photo parallax + values rings (hover/focus/tap a ring to read that value).
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // parallax: flagged photos start lifted 30% and sink at a tenth of scroll speed (as on the reference)
  const par = [...document.querySelectorAll(".cr-ph-in[data-par]")];
  if (par.length && !reduce) {
    let raf = 0;
    const set = () => { raf = 0; const y = Math.min(scrollY, innerHeight * 2) * 0.1; par.forEach((el) => (el.style.transform = `translate3d(0, calc(-30% + ${y}px), 0)`)); };
    addEventListener("scroll", () => raf || (raf = requestAnimationFrame(set)), { passive: true });
    set();
  }

  // values: swap the right column to the active value; back to the intro when the pointer leaves
  const rings = document.querySelector(".cr-rings");
  const out = document.getElementById("crVText");
  if (!rings || !out) return;
  const intro = out.innerHTML;
  const tpl = [...document.querySelectorAll(".cr-vcopy template")];
  let cur = -1;
  const show = (i) => {
    if (i === cur) return;
    cur = i;
    rings.classList.toggle("has-active", i > -1);
    rings.querySelectorAll(".cr-ring").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.i === i)));
    out.innerHTML = i > -1 ? tpl[i].innerHTML : intro;
    out.style.animation = "none"; void out.offsetWidth; out.style.animation = "";
  };
  rings.querySelectorAll(".cr-ring").forEach((b) => {
    const i = +b.dataset.i;
    b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && show(i));
    b.addEventListener("focus", () => show(i));
    b.addEventListener("click", () => show(cur === i && !matchMedia("(hover: hover)").matches ? -1 : i));
  });
  rings.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && !rings.contains(document.activeElement) && show(-1));
  rings.addEventListener("focusout", (e) => !rings.contains(e.relatedTarget) && show(-1));
})();
