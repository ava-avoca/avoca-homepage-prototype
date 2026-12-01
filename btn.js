// Buttons: lets authors write <a class="btn" data-variant="stripes">Label</a>; wraps bare text in .btn-label so the label can move on hover.
(() => {
  const wrap = (root) => root.querySelectorAll(".btn:not(:has(> .btn-label))").forEach((b) => {
    const s = document.createElement("span");
    s.className = "btn-label";
    while (b.firstChild) s.appendChild(b.firstChild);
    b.appendChild(s);
  });
  wrap(document);
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && wrap(n.parentNode || document)))).observe(document.body, { childList: true, subtree: true });
})();
