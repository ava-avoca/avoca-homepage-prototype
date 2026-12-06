// Referral program: the two-step referral form (about you, then who you're referring). Prototype like the demo form:
// nothing is submitted. Required fields are checked before each step moves on.
(() => {
  const card = document.querySelector(".rf-card");
  if (!card) return;
  const [s1, s2] = card.querySelectorAll(".rf-step"), done = card.querySelector(".rf-done");
  const ok = (f) => f.value.trim() && (f.type !== "email" || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value));
  const check = (form) => {
    const bad = [...form.querySelectorAll("input[required]")].filter((f) => !ok(f));
    form.querySelectorAll(".cta-f").forEach((l) => l.classList.toggle("bad", bad.includes(l.querySelector("input"))));
    form.querySelector(".rf-err").hidden = !bad.length;
    if (bad.length) bad[0].focus();
    return !bad.length;
  };
  const go = (n) => {
    card.dataset.step = n;
    s1.hidden = n !== 1; s2.hidden = n !== 2; done.hidden = n !== 3;
    const first = n === 1 ? s1 : n === 2 ? s2 : null;
    if (first) first.querySelector("input").focus({ preventScroll: true });
  };
  s1.addEventListener("submit", (e) => { e.preventDefault(); if (check(s1)) go(2); });
  s2.addEventListener("submit", (e) => { e.preventDefault(); if (check(s2)) go(3); });
  card.querySelector(".rf-back").addEventListener("click", () => go(1));
  card.addEventListener("input", (e) => { const l = e.target.closest(".cta-f"); if (l && ok(e.target)) l.classList.remove("bad"); });
})();
