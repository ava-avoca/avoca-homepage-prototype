/* Full-screen film sections (.ch-early: customers "Early adopters", compare "short answer"):
 * the video loads when the section nears the screen, plays muted on a loop while it's on screen, pauses when it leaves;
 * pause / play buttons win over the auto-play, and reduced motion never auto-plays. */
document.querySelectorAll(".ch-early").forEach((ea) => {
  const v = ea.querySelector("video"); if (!v) return;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches; let user = null;
  const load = () => { if (!v.src) v.src = v.dataset.src; };
  const sync = () => ea.querySelectorAll("[data-v]").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.v === "play") === !v.paused)));
  v.addEventListener("play", sync); v.addEventListener("pause", sync);
  new IntersectionObserver(([e]) => { load(); if (e.isIntersecting && !RM && user !== "pause") v.play().catch(() => {}); else if (!e.isIntersecting) v.pause(); }, { threshold: .35 }).observe(ea);
  ea.addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (!b) return; user = b.dataset.v; load(); user === "play" ? v.play().catch(() => {}) : v.pause(); });
});
