/* /events/<slug> (Dec 14): one basic noindex page per event, filled from data/events.js; the form hands off to the demo booking. */
(() => {
  const slug = (location.pathname.match(/^\/events\/([^/]+)\/?$/) || [])[1] || new URLSearchParams(location.search).get("event");
  const E = ((window.AVOCA_EVENTS || {}).events || []).find((x) => x.slug === slug);
  if (!E) { location.replace("/events"); return; }
  const t = E.title || E.name;
  document.title = `${t} | Avoca`;
  document.getElementById("evTitle").textContent = t;
  document.getElementById("evSum").textContent = E.summary || "Find Avoca at this event.";
  document.getElementById("evMeta").textContent = [E.dateRange, E.location].filter(Boolean).join(" · ");
  const f = document.getElementById("evForm"), err = f.querySelector(".rf-err");
  f.addEventListener("submit", (e) => {
    e.preventDefault(); err.hidden = true;
    const em = f.elements.email.value.trim();
    if (!f.elements.name.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { err.textContent = "Add your name and a valid email."; err.hidden = false; return; }
    if (window.avocaBook) window.avocaBook(f, em);
  });
})();
