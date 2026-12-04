// Compare pages: the revenue calculator in the navy band. Extra jobs a month = calls x bookable share x lift, rounded
// (as on staging), times the ticket; a year is twelve months of that. Illustrative only.
(() => {
  const box = document.querySelector(".cp-calc");
  if (!box) return;
  const bookable = +box.dataset.bookable, lift = +box.dataset.lift;
  const calls = box.querySelector('[name="calls"]'), ticket = box.querySelector('[name="ticket"]');
  const yr = box.querySelector(".cp-calc-out b"), mo = box.querySelector(".cp-calc-out em");
  const fmt = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const run = () => {
    const c = Math.max(0, +calls.value || 0), t = Math.max(0, +ticket.value || 0);
    const m = Math.round(c * bookable * lift) * t;
    yr.textContent = "+" + fmt(m * 12);
    mo.textContent = fmt(m);
  };
  [calls, ticket].forEach((i) => i.addEventListener("input", run));
})();
