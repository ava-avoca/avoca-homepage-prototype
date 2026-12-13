/* Industry-Specific Use Cases: accordion of Ava's demos (Call, Speed to Lead, Outbound, Coach AI).
 * The industry's bundle (iuc/dist/<slug>.js, built by iuc-src) loads when the section nears the viewport.
 * Only the open panel has a live demo; opening another unmounts it (so its audio stops). */
(() => {
  const sec = document.querySelector(".iuc[data-slug]");
  if (!sec) return;
  const slug = sec.dataset.slug, ver = sec.dataset.v || "1";
  const panels = [...sec.querySelectorAll(".iuc-p")];
  let mod = null, unmount = null, loading = null;

  const load = () => loading || (loading = import(`./iuc/dist/${slug}.js?v=${ver}`).then((m) => (mod = m)));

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
      const props = { layout: "auto", autoPlay, endCard: true };
      if (p.dataset.audio) props.audio = p.dataset.audio;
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
