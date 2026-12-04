// Become a Partner: the Strategic and Alliance buttons open the partner application (Google Form) in a dialog, as on the
// live page. careers.js / segments.js handle the hero photo band and nav-edge alignment.
(() => {
  const dlg = document.getElementById("ptModal");
  if (!dlg) return;
  const frame = dlg.querySelector("iframe");
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-form]");
    if (b) {
      if (!dlg.showModal) return window.open(b.dataset.form.replace("embedded=true&", ""), "_blank", "noopener");
      if (frame.src !== b.dataset.form) frame.src = b.dataset.form;
      dlg.showModal();
      return;
    }
    if (e.target.closest("[data-close]") || e.target === dlg) dlg.close(); // the close button, or a click on the backdrop
  });
})();
