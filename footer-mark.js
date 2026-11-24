/* Footer AVOCA wordmark: a soft light drifts across the outline on its own and follows the cursor when it moves.
   Builds its own radial gradients (stroke + faint fill) and moves their centre every frame while the mark is on screen. */
(() => {
  const NS = "http://www.w3.org/2000/svg";
  document.querySelectorAll(".bm-svg").forEach((svg) => {
    const path = svg.querySelector("path"), defs = svg.querySelector("defs");
    if (!path || !defs) return;
    const vb = svg.viewBox.baseVal;
    const make = (id, stops) => {
      const g = document.createElementNS(NS, "radialGradient");
      g.setAttribute("id", id); g.setAttribute("gradientUnits", "userSpaceOnUse"); g.setAttribute("r", "26");
      stops.forEach(([o, c, a]) => { const st = document.createElementNS(NS, "stop"); st.setAttribute("offset", o); st.setAttribute("stop-color", c); st.setAttribute("stop-opacity", a); g.appendChild(st); });
      defs.appendChild(g); return g;
    };
    const stroke = make("bmLightStroke", [[0, "#a9c3e8", ".95"], [.55, "#a9c3e8", ".4"], [1, "#a9c3e8", ".12"]]);
    const fill = make("bmLightFill", [[0, "#a9c3e8", ".15"], [1, "#f5f2ed", ".045"]]);
    path.setAttribute("stroke", "url(#bmLightStroke)"); path.setAttribute("fill", "url(#bmLightFill)");
    let x = vb.x + vb.width * .2, y = vb.y + vb.height / 2, tx = x, ty = y, lastMove = -1e9, raf = 0, visible = false;
    const place = () => [stroke, fill].forEach((g) => { g.setAttribute("cx", x.toFixed(2)); g.setAttribute("cy", y.toFixed(2)); });
    place();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    addEventListener("pointermove", (e) => {
      const r = svg.getBoundingClientRect(), k = r.width / vb.width;
      tx = (e.clientX - r.left) / k + vb.x; ty = (e.clientY - r.top) / k + vb.y; lastMove = performance.now();
    }, { passive: true });
    const frame = (now) => {
      raf = 0; if (!visible) return;
      if (now - lastMove > 2500) { // idle: drift around the wordmark
        const t = now / 1000;
        tx = vb.x + vb.width * (.5 + .46 * Math.sin(t * .35)); ty = vb.y + vb.height * (.5 + .42 * Math.sin(t * .53 + 1));
      }
      x += (tx - x) * .08; y += (ty - y) * .08; place();
      raf = requestAnimationFrame(frame);
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); }, { threshold: 0 }).observe(svg);
  });
})();
