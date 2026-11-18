/* Applies token edits made on styles.html to every page (per browser, via localStorage).
 * Loaded in <head> so there's no flash; other open tabs update live through the storage event. */
(() => {
  const KEY = "avoca-tokens";
  let applied = [];
  function apply() {
    let o = {}; try { o = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
    const r = document.documentElement.style;
    applied.forEach((k) => { if (!(k in o)) r.removeProperty(k); });
    Object.entries(o).forEach(([k, v]) => r.setProperty(k, v));
    applied = Object.keys(o);
    document.documentElement.toggleAttribute("data-tokens-edited", applied.length > 0);
  }
  apply();
  addEventListener("storage", (e) => { if (e.key === KEY || e.key === null) apply(); });
  window.avocaTokens = { KEY, apply };
})();
