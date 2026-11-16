/* Orbit Fingerprint — vanilla port of the Framer component (Tab: "Sounds like your company").
 * Six icons orbit a fingerprint, contract into it, the ridges retract and the Avoca mark lands. Plays once in view.
 * window.AvocaOrbit.mount(el) → { play, pause, resume } */
(() => {
  const W = 214, H = 216, C = { x: 105.5, y: 108.5 };
  const R0 = 89.7, D0 = 37.76, R1 = 58, D1 = 20, RC0 = 31.47, RC1 = RC0 * 1.14;
  const T = { orbitA: .3, orbitB: 2.6, glyphA: .7, glyphB: 1.4, morphA: .8, morphB: 1.5, contractA: .9, contractB: 2.0,
    ringA: 1.4, ringB: 2.1, printA: 1.4, printDur: .42, printStagger: .07, discA: 1.7, discB: 2.3, logoA: 1.85, logoB: 2.45, end: 3.0 };
  const ROT = 180;
  function bez(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = (t) => ((ax * t + bx) * t + cx) * t, sy = (t) => ((ay * t + by) * t + cy) * t;
    return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, t = x;
      for (let i = 0; i < 40; i++) { const v = sx(t); if (Math.abs(v - x) < 1e-6) break; if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; }
      return sy(t); };
  }
  const eOrbit = bez(.3, 0, .25, 1), eContract = bez(.65, 0, .35, 1), eHug = bez(.34, 1.25, .42, 1), eRetract = bez(.55, 0, .45, 1);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  const prog = (t, a, b) => clamp((t - a) / (b - a)), smooth = (x) => x * x * (3 - 2 * x), f2 = (v) => v.toFixed(2);
  const DOT = (x, y, r = .95) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="none"/>`;
  const GLYPHS = {
    clap: '<path d="M8 13V6.6a1.3 1.3 0 0 1 2.6 0V11M10.6 10.6V5a1.3 1.3 0 0 1 2.6 0v5.6M13.2 10.2V6.2a1.3 1.3 0 0 1 2.6 0v7.3c0 4-2.4 6.9-6 6.9-2.5 0-4-1.3-5.4-3.4L3.1 13.6a1.3 1.3 0 0 1 2.1-1.5L8 15"/><path d="M17.6 3.6l1.4-1.4M19 6.6h2M4 21h.01M17 21h3"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
    gauge: '<circle cx="12" cy="12" r="9"/><path d="M12 13.5V7.5"/>' + DOT(12, 14.6, 1.7) + DOT(7.3, 12.6) + DOT(16.7, 12.6) + DOT(8.6, 8.6) + DOT(15.4, 8.6),
    party: '<path d="M4 20.5l3.6-10.2 6.6 6.6z"/><path d="M6 15.6l2.4 2.4"/><path d="M13.4 3.5c1.1 1.5-.9 2.6.1 4.2M16 10c1.6-.9 2.6.2 4.2-.6M15 14c1.3-.6 2.4.4 3.6-.2"/>' + DOT(8.6, 4.2) + DOT(19.2, 4.6) + DOT(19.6, 17.4),
    masks: '<path d="M13 6.4V5.3c-3-1.6-6.8-1.6-9.8 0v5.6c0 3.1 1.6 5.4 4.3 5.9"/><path d="M10.2 9.2c3.1-1.6 7-1.6 10.1 0v5.6c0 3.4-2.2 5.9-5 5.9s-5.1-2.5-5.1-5.9z"/><path d="M12.8 12.6h1.4M16.4 12.6h1.4M13 16.2c1.3 1 3 1 4.3 0M5.4 8.8h1.4"/>',
    flag: '<path d="M5 3v18"/><path d="M5 4.6c3-1.4 5 .9 8 0s4.6-.9 6.2 0v9.6c-1.6-.9-3.2-.9-6.2 0s-5-1.4-8 0"/><path d="M10.6 9.6c2.4.5 3.6-.4 8.6-.2M10.6 12.2c2.4.5 3.6-.4 8.6-.2M7.6 20.6h11.6"/>' + DOT(7.4, 6.6, .7) + DOT(9.4, 6.4, .7) + DOT(7.4, 8.8, .7) + DOT(9.4, 8.6, .7),
  };
  const NODE_DEFS = [["clap", 0], ["heart", 60], ["gauge", 120], ["party", 180], ["masks", 240], ["flag", 300]];
  const RIDGES = [[12.6, 212, 328], [10.2, 188, 335], [10.2, 18, 62], [7.6, 160, 345], [7.6, 25, 95], [5.0, 128, 382], [2.4, 150, 420]];
  function ridgePath([r, a0, a1]) {
    const rx = r, ry = r * 1.15, oy = 1.5, p = (a) => [C.x + rx * Math.cos(a * Math.PI / 180), C.y + oy + ry * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${f2(x0)} ${f2(y0)} A${rx} ${ry} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f2(x1)} ${f2(y1)}`;
  }
  const LOGO = ["M20.6027 9.10858L20.3455 9.08881C14.9108 8.84478 9.50254 7.93462 4.27234 6.38469C6.19821 8.56779 11.6725 15.0379 14.7196 21.4421L14.7921 21.5938C17.1071 26.1447 18.9077 30.9528 20.108 35.9389C21.2754 32.5687 23.9268 25.5906 27.5279 20.3275L27.673 20.1098C30.5157 15.6381 33.886 11.5027 37.7377 7.82906C34.1959 8.4886 26.9014 9.61643 20.6093 9.10858H20.6027Z",
    "M27.6332 23.2164C24.8235 27.9123 22.7262 33.3997 21.6643 36.4798L21.2686 37.6209C21.8094 38.7883 23.3462 39.1774 24.3619 38.287C26.4329 36.4865 28.4972 34.6859 30.5682 32.8787C31.142 32.3775 31.3794 31.5992 31.1816 30.8671C30.3505 27.7739 29.5195 24.6806 28.6885 21.5873L27.6398 23.2362L27.6266 23.2164H27.6332Z",
    "M1.75284 6.01549C0.657993 6.1474 -0.192805 7.18949 0.0380358 8.37008C0.565673 11.061 1.09328 13.7586 1.61432 16.4495C1.75942 17.1948 2.32007 17.795 3.05217 17.9863C6.15863 18.8173 9.27166 19.6483 12.3781 20.4794C9.27825 14.7347 4.52294 9.15494 3.03896 7.4665L1.75284 6.00893V6.01549Z",
    "M23.1682 7.57876C28.5567 7.67109 34.2684 6.79388 37.4276 6.20689L38.9709 5.92329C39.8547 4.87461 39.4392 3.23233 38.1069 2.77724C35.5149 1.88685 32.9163 0.996475 30.3243 0.106088C29.6054 -0.137944 28.8073 0.0467091 28.2731 0.580941C25.9779 2.88276 23.676 5.17799 21.3808 7.47981L23.188 7.55895L23.1748 7.58532L23.1682 7.57876Z"];

  window.AvocaOrbit = { mount(el) {
    const ridgeSvg = RIDGES.map((rd) => `<path d="${ridgePath(rd)}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="0"/>`).join("");
    const nodeSvg = NODE_DEFS.map(([id, a]) => `<g class="on"><circle r="${D0 / 2}" fill="rgba(13,32,79,1)" stroke-width="1"/>` +
      `<g class="gl" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${GLYPHS[id]}</g></g>`).join("");
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="display:block;width:100%;height:100%;overflow:visible" role="img" aria-label="Icons orbit a fingerprint, which resolves into the Avoca logo">
      <circle class="ring" cx="${C.x}" cy="${C.y}" r="${R0}" fill="none" stroke="#0072CE" stroke-width="1"/>
      <g>${nodeSvg}</g>
      <circle class="disc" cx="${C.x}" cy="${C.y}" r="${RC0}" fill="#0072CE"/>
      <g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round">${ridgeSvg}</g>
      <g class="logo" fill="#fff" opacity="0"><g transform="translate(-20 -19.5)">${LOGO.map((d) => `<path d="${d}"/>`).join("")}</g></g></svg>`;
    const q = (s) => el.querySelector(s), ring = q(".ring"), disc = q(".disc"), logo = q(".logo");
    const nodes = [...el.querySelectorAll("g.on")], ridges = [...el.querySelectorAll("path[pathLength]")];
    function render(t) {
      const ang = ROT * eOrbit(prog(t, T.orbitA, T.orbitB)), pc = eContract(prog(t, T.contractA, T.contractB));
      const orbitR = lerp(R0, R1, pc), D = lerp(D0, D1, pc), gl = 1 - smooth(prog(t, T.glyphA, T.glyphB)), mo = smooth(prog(t, T.morphA, T.morphB));
      const fill = `rgba(${Math.round(lerp(13, 0, mo))},${Math.round(lerp(32, 114, mo))},${Math.round(lerp(79, 206, mo))},${lerp(1, .14, mo).toFixed(3)})`;
      const stroke = `rgba(0,114,206,${(.6 * mo).toFixed(3)})`;
      NODE_DEFS.forEach(([, a0], i) => {
        const g = nodes[i], c = g.firstChild, gg = g.lastChild, a = (a0 + ang) * Math.PI / 180;
        g.setAttribute("transform", `translate(${f2(C.x + orbitR * Math.sin(a))} ${f2(C.y - orbitR * Math.cos(a))})`);
        c.setAttribute("r", f2(D / 2)); c.setAttribute("fill", fill); c.setAttribute("stroke", stroke);
        gg.setAttribute("transform", `scale(${((D / D0) * (14 / 24)).toFixed(4)}) translate(-12 -12)`); gg.setAttribute("opacity", gl.toFixed(3));
      });
      ring.setAttribute("r", f2(orbitR)); ring.setAttribute("opacity", (1 - smooth(prog(t, T.ringA, T.ringB))).toFixed(3));
      disc.setAttribute("r", f2(lerp(RC0, RC1, eHug(prog(t, T.discA, T.discB)))));
      ridges.forEach((p, i) => { const a = T.printA + i * T.printStagger, k = eRetract(prog(t, a, a + T.printDur));
        p.setAttribute("stroke-dashoffset", (-k).toFixed(4)); p.setAttribute("opacity", k >= 1 ? "0" : "1"); });
      const pl = prog(t, T.logoA, T.logoB);
      logo.setAttribute("transform", `translate(${C.x} ${C.y}) scale(${(.65 * lerp(.5, 1, eHug(pl))).toFixed(3)})`);
      logo.setAttribute("opacity", smooth(prog(t, T.logoA, T.logoA + .25)).toFixed(3));
    }
    let raf = 0, last = 0, t = 0, paused = false, done = false;
    const tick = (now) => { const dt = Math.min(.05, (now - last) / 1000); last = now; if (!paused) t += dt;
      if (t >= T.end) { render(T.end); done = true; raf = 0; el.dispatchEvent(new CustomEvent("avoca:done", { bubbles: true })); return; }
      render(t); raf = requestAnimationFrame(tick); };
    const play = () => { cancelAnimationFrame(raf); t = 0; done = false; paused = false; last = performance.now(); raf = requestAnimationFrame(tick); };
    render(0);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) render(T.end);
    else { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); play(); } }, { threshold: .4 }); io.observe(el); }
    return { play, pause: () => (paused = true), resume: () => { paused = false; last = performance.now(); } };
  } };
})();
