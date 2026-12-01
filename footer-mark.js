/* Footer AVOCA wordmark: one light source moving over the outline (after grok.ai's footer).
   A single radial gradient paints the whole wordmark's 1.5px outline: bright where the light is, fading gradually
   (many stops, eased falloff) to a faint base line everywhere else. The fill is a flat faint tint, never lit.
   The light eases after the cursor while it is over the footer; elsewhere it drifts slowly across the letters on its own.
   Runs only while the mark is on screen; reduced motion keeps the light parked on the left. */
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const LIGHT = "#cfe0f7", PX = 1.5, R = 17; // light colour, outline width in screen px, light radius in viewBox units
  // gradual falloff: opacity = base + (peak - base) * (1 - t)^2.2, sampled into stops
  const falloff = (peak, base, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [t, base + (peak - base) * Math.pow(1 - t, 2.2)]; });
  document.querySelectorAll(".bm-svg").forEach((svg) => {
    const path = svg.querySelector("path"); if (!path) return;
    const vb = svg.viewBox.baseVal;
    let defs = svg.querySelector("defs"); if (!defs) { defs = document.createElementNS(NS, "defs"); svg.prepend(defs); }
    const make = (id, stops) => {
      const g = document.createElementNS(NS, "radialGradient");
      g.setAttribute("id", id); g.setAttribute("gradientUnits", "userSpaceOnUse"); g.setAttribute("r", R);
      stops.forEach(([o, a]) => { const st = document.createElementNS(NS, "stop"); st.setAttribute("offset", o.toFixed(3)); st.setAttribute("stop-color", LIGHT); st.setAttribute("stop-opacity", a.toFixed(3)); g.appendChild(st); });
      defs.appendChild(g); return g;
    };
    const stroke = make("bmLightStroke", falloff(1, .1));
    // the light lives on the outline only: the fill stays a flat, faint tint so nothing reads as a backlight
    path.setAttribute("stroke", "url(#bmLightStroke)"); path.setAttribute("fill", "rgba(245,242,237,.035)");

    // keep the outline 1.5px on screen at any footer width
    const size = () => { const w = svg.getBoundingClientRect().width; if (w) path.setAttribute("stroke-width", (PX * vb.width / w).toFixed(4)); };
    size(); new ResizeObserver(size).observe(svg);

    let x = vb.x + vb.width * .2, y = vb.y + vb.height * .3, tx = x, ty = y, inside = false, raf = 0, visible = false, prev = 0;
    const place = () => [stroke].forEach((g) => { g.setAttribute("cx", x.toFixed(2)); g.setAttribute("cy", y.toFixed(2)); });
    place();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // the light chases the cursor only while it's over the footer; anywhere else it goes back to its own drift
    const zone = svg.closest("footer") || svg.closest(".bm") || svg;
    zone.addEventListener("pointermove", (e) => {
      const r = svg.getBoundingClientRect(), k = r.width / vb.width;
      tx = (e.clientX - r.left) / k + vb.x; ty = (e.clientY - r.top) / k + vb.y; inside = true;
    }, { passive: true });
    zone.addEventListener("pointerleave", () => { inside = false; });
    const frame = (now) => {
      raf = 0; if (!visible) return;
      const dt = Math.min(.05, (now - prev) / 1000); prev = now;
      if (!inside) { // cursor outside the footer: a slow drift across the letters
        const t = now / 1000;
        tx = vb.x + vb.width * (.5 + .45 * Math.sin(t * .3)); ty = vb.y + vb.height * (.5 + .45 * Math.sin(t * .47 + 1));
      }
      const k = 1 - Math.exp(-dt * 1.6); // eased follow with a lag (~0.6s to close most of the gap), frame-rate independent
      x += (tx - x) * k; y += (ty - y) * k; place();
      raf = requestAnimationFrame(frame);
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { prev = performance.now(); raf = requestAnimationFrame(frame); } }, { threshold: 0 }).observe(svg);
  });
})();
