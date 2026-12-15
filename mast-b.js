/* Masthead B: ?mast=b turns it on (remembered in this browser), ?mast=a turns it off. The Book a Demo link becomes a work-email
 * field; a valid email carries into the closing demo form, opens its second step and scrolls there (prototype, nothing is sent). */
(() => {
  const root = document.documentElement;
  if (root.dataset.mast !== "b") return;
  const side = document.querySelector(".era-side");
  if (!side || side.querySelector(".mast-email")) return;
  const f = document.createElement("form");
  f.className = "mast-email"; f.noValidate = true;
  f.innerHTML = `<input type="email" placeholder="Business Email" aria-label="Business email" autocomplete="email">
    <button type="submit" class="btn" data-variant="shift" data-tone="blue">Book a Demo</button>
    <p class="mast-err" hidden>Add in your business email.</p>`;
  side.appendChild(f);
  const input = f.querySelector("input");
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.value.trim());
    f.querySelector(".mast-err").hidden = ok;
    if (!ok) { input.focus(); return; }
    const email = document.getElementById("ctaEmail"), s1 = document.getElementById("ctaStep1");
    if (email && s1) {
      email.value = input.value.trim(); email.dispatchEvent(new Event("input"));
      s1.requestSubmit();
      document.getElementById("ctaForm").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    }
  });
})();
