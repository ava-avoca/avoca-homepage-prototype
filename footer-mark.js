/* Footer AVOCA wordmark: a trim-path light. Every letter outline (each closed contour of the wordmark) gets a short
   lit stroke that travels along the outline itself. When the cursor moves, each lit stroke eases along its outline
   toward the point nearest the cursor (the short way round), brightest on the letters closest to it; when the cursor
   is still, the strokes keep tracing their outlines on their own. Three stacked dashes (short/bright, longer/fainter)
   give the head a soft falloff. Runs only while the mark is on screen; reduced motion keeps a quiet static outline. */
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const LIGHT = "#a9c3e8";
  const LAYERS = [[3, 1], [8, .5], [18, .2]]; // [dash length in viewBox units, opacity]
  const PX = 1.5; // outline and light are 1.5 screen px wide at any footer width
  document.querySelectorAll(".bm-svg").forEach((svg) => {
    const base = svg.querySelector("path"); if (!base) return;
    const vb = svg.viewBox.baseVal;
    base.setAttribute("stroke", LIGHT); base.setAttribute("stroke-opacity", ".16");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { base.setAttribute("stroke-opacity", ".35"); const w = svg.getBoundingClientRect().width; if (w) base.setAttribute("stroke-width", (PX * vb.width / w).toFixed(4)); return; }

    // one entry per closed contour: its own path, length, sampled points and lit dashes
    const parts = base.getAttribute("d").split(/(?=M)/).map((s) => s.trim()).filter(Boolean);
    const g = document.createElementNS(NS, "g"); g.setAttribute("fill", "none"); g.setAttribute("stroke-linecap", "round"); g.setAttribute("stroke-linejoin", "round");
    svg.appendChild(g);
    const contours = parts.map((d, i) => {
      const probe = document.createElementNS(NS, "path"); probe.setAttribute("d", d); g.appendChild(probe);
      const len = probe.getTotalLength();
      const N = Math.max(48, Math.round(len * 6)), pts = [];
      for (let k = 0; k < N; k++) { const p = probe.getPointAtLength((k / N) * len); pts.push([p.x, p.y, (k / N) * len]); }
      probe.remove();
      const dashes = LAYERS.map(([dl, op]) => {
        const p = document.createElementNS(NS, "path"); p.setAttribute("d", d);
        p.setAttribute("stroke", LIGHT); p.setAttribute("stroke-opacity", "0");
        p.setAttribute("stroke-dasharray", `${Math.min(dl, len * .45)} ${len - Math.min(dl, len * .45)}`);
        g.appendChild(p); return { p, dl: Math.min(dl, len * .45), op };
      });
      // idle speed and start point vary per contour so they don't move in lockstep
      return { len, pts, dashes, c: len * ((i * .37) % 1), a: 0, ta: .55, speed: 4 + (i % 3) * 1.5 };
    });

    // keep every stroke at 1.5px on screen: convert to viewBox units for the current rendered width
    const size = () => { const w = svg.getBoundingClientRect().width; if (!w) return; const sw = (PX * vb.width / w).toFixed(4); base.setAttribute("stroke-width", sw); g.setAttribute("stroke-width", sw); };
    size(); new ResizeObserver(size).observe(svg);

    let cx = 0, cy = 0, lastMove = -1e9, raf = 0, visible = false, prev = performance.now();
    addEventListener("pointermove", (e) => {
      const r = svg.getBoundingClientRect(), k = r.width / vb.width;
      cx = (e.clientX - r.left) / k + vb.x; cy = (e.clientY - r.top) / k + vb.y; lastMove = performance.now();
    }, { passive: true });

    const wrap = (v, L) => ((v % L) + L) % L;
    const frame = (now) => {
      raf = 0; if (!visible) return;
      const dt = Math.min(.05, (now - prev) / 1000); prev = now;
      const following = now - lastMove < 2200;
      for (const ct of contours) {
        if (following) {
          // nearest point on this outline to the cursor, then ease toward it the short way round
          let best = Infinity, at = ct.c;
          for (const [x, y, l] of ct.pts) { const dd = (x - cx) ** 2 + (y - cy) ** 2; if (dd < best) { best = dd; at = l; } }
          let delta = wrap(at - ct.c, ct.len); if (delta > ct.len / 2) delta -= ct.len;
          ct.c = wrap(ct.c + delta * (1 - Math.exp(-dt * 7)), ct.len);
          ct.ta = .12 + .88 * Math.exp(-best / 60); // brightest on the letters nearest the cursor
        } else {
          ct.c = wrap(ct.c + ct.speed * dt, ct.len); // idle: keep tracing the outline
          ct.ta = .55;
        }
        ct.a += (ct.ta - ct.a) * (1 - Math.exp(-dt * 5));
        for (const { p, dl, op } of ct.dashes) {
          p.setAttribute("stroke-dashoffset", (-(ct.c - dl / 2)).toFixed(3));
          p.setAttribute("stroke-opacity", (op * ct.a).toFixed(3));
        }
      }
      raf = requestAnimationFrame(frame);
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { prev = performance.now(); raf = requestAnimationFrame(frame); } }, { threshold: 0 }).observe(svg);
  });
})();
