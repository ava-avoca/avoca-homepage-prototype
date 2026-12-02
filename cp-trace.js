/* Compare hero card: one light travelling slowly around the card's edge (trim-path style).
 * It's a single stroke of the card outline painted with a conic gradient: transparent everywhere except a tail that fades
 * up to a bright head, and the gradient rotates. A vertical mask then dims it toward the top edge, so the light fades out
 * as it climbs and comes back down the side. Canvas, drawn only while the card is on screen. */
(() => {
  const cv = document.querySelector(".cp-trace"); if (!cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = cv.getContext("2d"); if (!ctx.createConicGradient) return;
  const LAP = 14000, SPAN = .3; // ms per lap; tail length as a share of the full turn
  const rgb = (() => { const t = document.createElement("i"); t.style.color = getComputedStyle(document.documentElement).getPropertyValue("--blue").trim() || "#2f6fd1";
    document.body.appendChild(t); const c = getComputedStyle(t).color.match(/\d+/g).slice(0, 3).join(","); t.remove(); return c; })();
  let W = 0, H = 0, dpr = 1, on = false, raf = 0;
  const size = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };
  const draw = (t) => {
    raf = 0; if (!on) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.clearRect(0, 0, W, H);
    const head = (t % LAP) / LAP * Math.PI * 2;
    const g = ctx.createConicGradient(head - SPAN * Math.PI * 2, W / 2, H / 2);
    for (let k = 0; k <= 12; k++) { const a = k / 12; g.addColorStop(a * SPAN, `rgba(${rgb},${Math.pow(a, 2).toFixed(3)})`); } // tail → head
    g.addColorStop(Math.min(1, SPAN + .004), `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.strokeStyle = g; ctx.lineWidth = 1.5; ctx.strokeRect(.75, .75, W - 1.5, H - 1.5);
    // dim toward the top edge
    const m = ctx.createLinearGradient(0, 0, 0, H); m.addColorStop(0, "rgba(0,0,0,.12)"); m.addColorStop(.55, "rgba(0,0,0,1)"); m.addColorStop(1, "rgba(0,0,0,1)");
    ctx.globalCompositeOperation = "destination-in"; ctx.fillStyle = m; ctx.fillRect(0, 0, W, H);
    raf = requestAnimationFrame(draw);
  };
  size(); new ResizeObserver(size).observe(cv);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(draw); }).observe(cv);
})();
