/* press-kit.html: anything with data-copy copies its value to the clipboard and says so for a moment.
   Logo tiles with data-copy-src fetch the SVG file and copy its markup; data-copy-png copies the PNG as an image. */
(() => {
  const flash = (el, label) => {
    const t = el.querySelector("[data-copy-label]") || el;
    const was = t.dataset.was ?? (t.dataset.was = t.textContent);
    t.textContent = label;
    el.classList.add("is-copied");
    clearTimeout(el._t);
    el._t = setTimeout(() => { t.textContent = was; el.classList.remove("is-copied"); }, 1400);
  };
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      const a = document.createElement("textarea"); a.value = text; a.style.position = "fixed"; a.style.opacity = "0";
      document.body.appendChild(a); a.select(); const ok = document.execCommand("copy"); a.remove(); return ok;
    }
  };
  // copy a PNG as an image (pastes straight into Slides, Figma, Docs); falls back to downloading it
  const copyPng = async (el) => {
    try {
      const blob = fetch(el.dataset.copyPng).then((r) => r.blob());
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      return flash(el, "Copied");
    } catch (err) {
      const a = document.createElement("a"); a.href = el.dataset.copyPng; a.download = ""; a.click();
      flash(el, "Saved");
    }
  };
  document.addEventListener("click", async (e) => {
    const png = e.target.closest("[data-copy-png]");
    if (png) { e.preventDefault(); return copyPng(png); }
    const el = e.target.closest("[data-copy], [data-copy-src]");
    if (!el) return;
    e.preventDefault();
    const text = el.dataset.copy ?? (await fetch(el.dataset.copySrc).then((r) => r.text()));
    flash(el, (await copy(text)) ? "Copied" : "Press ⌘C");
  });
})();
