// Site index: filter rows by status chip and by search text; groups with nothing left hide.
(() => {
  const rows = [...document.querySelectorAll(".si-row:not(.si-head)")];
  const groups = [...document.querySelectorAll(".si-group")];
  const input = document.querySelector(".si-search input");
  const empty = document.querySelector(".si-empty");
  let f = "all";
  const apply = () => {
    const q = input.value.trim().toLowerCase();
    rows.forEach((r) => { r.hidden = (f !== "all" && r.dataset.status !== f) || (q && !r.dataset.q.includes(q)); });
    let shown = 0;
    groups.forEach((g) => {
      // the matrix has no rows: it shows under All / Not built when the search is empty or names a product or trade
      const vis = g.classList.contains("si-mx-group")
        ? (f === "all" || f === g.dataset.status) && (!q || g.textContent.toLowerCase().includes(q))
        : g.querySelectorAll(".si-row:not(.si-head):not([hidden])").length > 0;
      g.hidden = !vis; if (vis) shown++;
    });
    document.querySelectorAll(".si-part").forEach((p) => {
      let n = p.nextElementSibling, any = false;
      while (n && !n.classList.contains("si-part")) { if (n.classList.contains("si-group") && !n.hidden) any = true; n = n.nextElementSibling; }
      p.hidden = !any;
    });
    empty.hidden = shown > 0;
  };
  document.querySelectorAll(".si-f").forEach((b) => b.addEventListener("click", () => {
    f = b.dataset.f;
    document.querySelectorAll(".si-f").forEach((x) => x.classList.toggle("on", x === b));
    apply();
  }));
  input.addEventListener("input", apply);
})();
