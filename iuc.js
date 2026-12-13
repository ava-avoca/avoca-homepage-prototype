/* Industry-Specific Use Cases: accordion of Ava's demos (Call, Speed to Lead, Outbound, Coach AI).
 * Content comes from Sanity (industryDemo documents, fetched into the page by build-pages.py as .iuc-data JSON);
 * the players (iuc/dist/players.js, built by iuc-src from Ava's components) load when the section nears the viewport.
 * Only the open panel has a live demo; opening another unmounts it (so its audio stops). */
(() => {
  const sec = document.querySelector(".iuc");
  if (!sec) return;
  const ver = sec.dataset.v || "1", demos = JSON.parse(sec.querySelector(".iuc-data").textContent);
  const panels = [...sec.querySelectorAll(".iuc-p")];
  let mod = null, unmount = null, loading = null;

  const load = () => loading || (loading = import(`./iuc/dist/players.js?v=${ver}`).then((m) => (mod = m)));

  function show(p, autoPlay) {
    if (unmount) { unmount(); unmount = null; }
    panels.forEach((q) => {
      const on = q === p;
      q.classList.toggle("is-open", on);
      q.querySelector(".iuc-cover").setAttribute("aria-expanded", on);
    });
    const stage = p.querySelector(".iuc-stage");
    stage.classList.add("is-loading");
    load().then(() => {
      if (!p.classList.contains("is-open")) return;
      stage.classList.remove("is-loading");
      const d = demos[+p.dataset.i];
      const props = { data: d.data, layout: "auto", autoPlay, endCard: true };
      if (d.audio) props.audio = d.audio;
      if (d.label) props[d.kind === "call" ? "voiceLabel" : "agentLabel"] = d.label;
      unmount = mod.mount(stage, p.dataset.kind, props);
    });
  }

  panels.forEach((p) => p.querySelector(".iuc-cover").addEventListener("click", () => { if (!p.classList.contains("is-open")) show(p, true); }));

  // first panel opens when the section comes near; it waits for a click to play (a call has sound)
  const io = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    io.disconnect();
    show(sec.querySelector(".iuc-p.is-open") || panels[0], false);
  }, { rootMargin: "600px 0px" });
  io.observe(sec);
})();
