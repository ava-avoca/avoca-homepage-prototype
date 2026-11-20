/* Verticals orbit (Scale-style): square industry photos drift on a tilted ring around the headline.
 * Depth comes from the angle: tiles swing large at the front-left and shrink toward the back-right.
 * Hovering or focusing a tile pauses the ring and shows its label. Runs only while the section is on screen. */
(() => {
  const sec = document.getElementById("verticals");
  if (!sec) return;
  const ring = sec.querySelector(".vt-ring");
  const tiles = [...ring.querySelectorAll(".vt-tile")];
  const N = tiles.length;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // per-tile radius jitter so the ring reads as a loose cloud, not a perfect ellipse
  const jitter = [1];
  const FRONT = Math.PI * .95;           // the angle (screen space, y down) that sits nearest the viewer: lower-left
  const PERIOD = 55;                    // seconds per revolution
  let W = 0, H = 0, rx = 0, ry = 0, base = 150, t0 = performance.now(), offset = 0, paused = false, running = false, raf = 0;

  function measure() {
    W = ring.clientWidth; H = ring.clientHeight;
    const phone = W < 760;
    rx = W * (phone ? .40 : .36); ry = H * (phone ? .45 : .36);
    base = phone ? 96 : Math.round(Math.min(136, Math.max(100, W * .084)));
  }
  function place(time) {
    const a0 = offset + (reduce ? 0 : (time - t0) / 1000 / PERIOD * Math.PI * 2);
    for (let i = 0; i < N; i++) {
      const th = a0 + (i / N) * Math.PI * 2;
      const j = jitter[i % jitter.length];
      const x = W / 2 + Math.cos(th) * rx * j;
      const y = H / 2 + Math.sin(th) * ry * j;
      const depth = (1 + Math.cos(th - FRONT)) / 2;        // 0 = back, 1 = front
            const sc = .32 + .68 * depth;
      const el = tiles[i];
      el.style.transform = `translate3d(${(x - base / 2).toFixed(1)}px, ${(y - base / 2).toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
      el.style.zIndex = String(Math.round(depth * 100));
    }
  }
  function frame(now) {
    if (!running) return;
    if (!paused) place(now);
    raf = requestAnimationFrame(frame);
  }
  function setBase() { tiles.forEach((el) => { el.style.width = el.style.height = base + "px"; }); }

  const word = sec.querySelector(".vt-word");
  const names = tiles.map((el) => el.querySelector(".vt-label").dataset.role);
  let wi = 0, held = false, target = "Technicians", swapT = 0, nextColor = "";
  function show(text, color) {
    target = text;
    nextColor = color;
    if (word.textContent === target) return;
    word.classList.add("out");
    clearTimeout(swapT);
    swapT = setTimeout(() => { word.textContent = target; word.style.color = nextColor; word.classList.remove("out"); }, 140);
  }

  tiles.forEach((el, i) => {
    el.addEventListener("pointerenter", () => { held = true; wi = i; show(names[i], getComputedStyle(el).getPropertyValue("--c")); });
    el.addEventListener("focus", () => { held = true; wi = i; show(names[i], getComputedStyle(el).getPropertyValue("--c")); });
    el.addEventListener("pointerleave", () => { held = false; setTimeout(() => { if (!held) show("Technicians", "var(--earth-taupe)"); }, 120); });
    el.addEventListener("blur", () => { held = false; setTimeout(() => { if (!held) show("Technicians", "var(--earth-taupe)"); }, 120); });
    const stop = () => { if (paused) return; paused = true; offset += (performance.now() - t0) / 1000 / PERIOD * Math.PI * 2; t0 = performance.now(); };
    const go = () => { paused = false; t0 = performance.now(); };
    el.addEventListener("pointerenter", stop); el.addEventListener("pointerleave", go);
    el.addEventListener("focus", stop); el.addEventListener("blur", go);
  });
  addEventListener("resize", () => { measure(); setBase(); place(performance.now()); });
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) { running = true; t0 = performance.now(); raf = requestAnimationFrame(frame); }
    else if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); if (!paused) offset += (performance.now() - t0) / 1000 / PERIOD * Math.PI * 2; }
  }, { threshold: 0 }).observe(sec);
  measure(); setBase(); place(performance.now());
  sec.classList.add("vt-ready");
})();
