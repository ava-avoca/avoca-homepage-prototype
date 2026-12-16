/* Talk to our AI (talk.html): a full-screen takeover. Each voice is a generative object drawn on one canvas, on its own ground:
 *   one orb of particles for every voice; each voice has its own particle shape, colours and ground:
 *   Erin – squares on deep navy · Alex – circles on bright blue · Tucker – plus marks on rust orange
 * Drag / swipe / arrow keys / wheel move between voices; the ground and the ink blend as you go. Listen plays the voice and
 * drives its object from the audio (analysed live: the clips are served locally from assets/talk/). Then the same details form
 * as /try-avoca, then the call, placed through the live site's own routes (api/demo-call.js → www.avoca.ai/api/demo-call). */
(() => {
  const D = window.AVOCA_TALK, root = document.getElementById("vox"), cv = document.getElementById("voxCv");
  if (!D || !root || !cv) return;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- voices + their worlds ----------
  const LOOK = {
    erin:   { shape: "square",  bg: "#0072ce", ink: "#f8f6f2", a: "#f8f6f2", b: "#0b4a9e", tone: "cream" }, // brand blue: the voice you land on
    neal:   { shape: "circle",  bg: "#7fbcf0", ink: "#0d204f", a: "#0d204f", b: "#0b4a9e", tone: "navy" },
    tucker: { shape: "plus",    bg: "#aa3e16" /* --orange-deep */, ink: "#f8f6f2", a: "#f8f6f2", b: "#37241b", tone: "cream" },
    carey:  { shape: "diamond", bg: "#08142f", ink: "#efe8dc", a: "#efe8dc", b: "#0b4a9e", tone: "cream" },
  };
  const SPARE = [LOOK.erin, LOOK.neal, LOOK.tucker, LOOK.carey];
  // PLACEHOLDER: a fourth voice slot for the navy world. Sanity only has three demo voices with recordings, so this has no audio
  // and can't be chosen yet; swap it for the real voice (and drop it from here) once one exists in Sanity.
  const PLACEHOLDERS = []; // (Dec 11) Carey removed from the voices
  // Gender and language per voice. Sanity's voice docs don't carry these yet: CONFIRM before publishing.
  const META = { erin: { gender: "Female", lang: "English" }, neal: { gender: "Male", lang: "English" }, tucker: { gender: "Male", lang: "English" }, carey: { lang: "English" } };
  const ICO = { female: "M208,96a80,80,0,1,0-88,79.6V200H88a8,8,0,0,0,0,16h32v24a8,8,0,0,0,16,0V216h32a8,8,0,0,0,0-16H136V175.6A80.11,80.11,0,0,0,208,96ZM64,96a64,64,0,1,1,64,64A64.07,64.07,0,0,1,64,96Z", male: "M216,32H168a8,8,0,0,0,0,16h28.69L154.62,90.07a80,80,0,1,0,11.31,11.31L208,59.32V88a8,8,0,0,0,16,0V40A8,8,0,0,0,216,32ZM149.24,197.29a64,64,0,1,1,0-90.53A64.1,64.1,0,0,1,149.24,197.29Z", lang: "M128,24h0A104,104,0,1,0,232,128,104.12,104.12,0,0,0,128,24Zm87.62,96H175.79C174,83.49,159.94,57.67,148.41,42.4A88.19,88.19,0,0,1,215.63,120ZM96.23,136h63.54c-2.31,41.61-22.23,67.11-31.77,77C118.45,203.1,98.54,177.6,96.23,136Zm0-16C98.54,78.39,118.46,52.89,128,43c9.55,9.93,29.46,35.43,31.77,77Zm11.36-77.6C96.06,57.67,82,83.49,80.21,120H40.37A88.19,88.19,0,0,1,107.59,42.4ZM40.37,136H80.21c1.82,36.51,15.85,62.33,27.38,77.6A88.19,88.19,0,0,1,40.37,136Zm108,77.6c11.53-15.27,25.56-41.09,27.38-77.6h39.84A88.19,88.19,0,0,1,148.41,213.6Z" }; // Phosphor Regular: gender-female, gender-male, globe-simple
  const ico = (path) => `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`;
  const ORDER = ["erin", "neal", "tucker"]; // blue, navy, baby blue, orange; Erin starts; the strip loops, so every voice has neighbours
  const voices = [...(D.voices || []), ...PLACEHOLDERS].sort((x, y) => (ORDER.indexOf(x.slug) + 99) % 99 - (ORDER.indexOf(y.slug) + 99) % 99)
    .map((v, i) => ({ ...v, look: LOOK[v.slug] || SPARE[i % SPARE.length], src: v.placeholder ? "" : LOOK[v.slug] ? `assets/talk/${v.slug}.mp3` : v.audio }));
  const N = voices.length; if (!N) return;
  const start = Math.max(0, voices.findIndex((v) => v.slug === "erin"));

  // ---------- state ----------
  const S = { step: 1, idx: start, at: start, pos: start, vel: 0, info: {}, level: 0, bands: new Float32Array(64), playing: -1, ring: 0 };
  const wrap = (k) => ((k % N) + N) % N; // the carousel loops: positions run on forever, voices repeat every N
  const lay = { x: .5, y: .47, s: 1, solo: 0, p: 1 }; // eased toward the step's layout each frame

  // ---------- colour ----------
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (c1, c2, t) => { const a = hex(c1), b = hex(c2); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`; };
  // which two voices the stage is blending, and how far: normally the two either side of the strip position; a jump of more
  // than one voice crossfades straight from the old voice to the new one (no flashing through the voices in between)
  function pair() {
    const a = S.anim;
    if (a?.direct && !held) return [a.a, a.b, Math.min(1, (performance.now() - a.t0) / a.dur)];
    const i0 = Math.floor(S.pos); return [wrap(i0), wrap(i0 + 1), S.pos - i0];
  }
  function ground() {
    const [i, j, t] = pair(), p = S.pos;
    const e = t * t * (3 - 2 * t);
    root.style.setProperty("--vox-bg", mix(voices[i].look.bg, voices[j].look.bg, e));
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", voices[wrap(Math.round(p))].look.bg);
  }

  // ---------- audio ----------
  const audio = new Audio(); audio.preload = "none";
  let actx, an, td, fd;
  function hookAudio() {
    if (actx) return;
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      an = actx.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = .7;
      actx.createMediaElementSource(audio).connect(an); an.connect(actx.destination);
      td = new Uint8Array(an.fftSize); fd = new Uint8Array(an.frequencyBinCount);
    } catch (e) { an = null; }
  }
  const listen = $("voxListen"), lp = listen.querySelector(".vox-lp"), ll = listen.querySelector(".vox-ll");
  function stop() { audio.pause(); S.playing = -1; listen.classList.remove("on"); ll.textContent = "Listen"; lp.style.transform = "scaleX(0)"; }
  audio.addEventListener("ended", stop);
  async function play(auto) {
    if (!voices[S.idx].src) return false;
    hookAudio();
    // (Dec 12) sound only starts if the audio context is running: before any click (the on-load play, or a wheel/drag
    // landing on a voice) the browser may keep it suspended, and the clip would then play silently while the orb moves.
    if (actx && actx.state !== "running") await Promise.race([actx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 150))]);
    if (actx && actx.state !== "running") return false;
    const v = voices[S.idx], i = S.idx;
    if (!audio.src.endsWith(v.src)) audio.src = v.src;
    audio.currentTime = 0;
    return audio.play().then(() => { if (S.idx !== i) { stop(); return false; } S.playing = i; listen.classList.add("on"); ll.textContent = "Pause"; return true; }).catch(() => { stop(); return false; });
  }
  listen.addEventListener("click", () => { if (S.playing === S.idx) return stop(); play(); });
  // (Dec 12) the first voice plays once by itself, 0.25 s after the window load event (fonts, images and the orb all in).
  // Its clip is fetched at load so the sound and the orb start together.
  const intro = () => {
    const v = voices[S.idx]; if (v.src) { audio.preload = "auto"; audio.src = v.src; }
    // once per visit: a refresh (or coming back to the page in the same tab session) doesn't play it again
    let seen = false; try { seen = sessionStorage.getItem("avTalkIntro") === "1"; } catch (e) {}
    if (seen) return;
    setTimeout(() => { if (S.playing < 0) play(true).then((ok) => { if (ok) try { sessionStorage.setItem("avTalkIntro", "1"); } catch (e) {} }); }, 250);
  };
  if (document.readyState === "complete") intro(); else addEventListener("load", intro, { once: true });
  // changing voice plays the new one by itself, a beat after it lands (a quick run through several voices only plays the last)
  let autoT = 0;
  const autoPlay = () => { clearTimeout(autoT); autoT = setTimeout(() => { if (S.step === 1 && S.playing !== S.idx) play(); }, 450); };
  function readAudio() {
    let lvl = 0;
    if (S.playing >= 0 && an && !audio.paused) {
      an.getByteTimeDomainData(td); let sum = 0;
      for (let k = 0; k < td.length; k++) { const x = (td[k] - 128) / 128; sum += x * x; }
      lvl = Math.min(1, Math.sqrt(sum / td.length) * 4.2);
      an.getByteFrequencyData(fd);
      for (let k = 0; k < 64; k++) S.bands[k] += ((fd[2 + Math.floor(k * .9)] / 255) - S.bands[k]) * .35;
      if (audio.duration) lp.style.transform = `scaleX(${audio.currentTime / audio.duration})`;
    } else if (S.playing >= 0 && !audio.paused) { lvl = .35 + .18 * Math.sin(performance.now() / 160); } // no analyser: fake it
    else for (let k = 0; k < 64; k++) S.bands[k] *= .9;
    S.level += (lvl - S.level) * (lvl > S.level ? .18 : .07); // eased in and out
  }

  // ---------- the objects ----------
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, DPR = 1;
  function size() { DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; }
  addEventListener("resize", size); size();

  // The orb: one fibonacci sphere of particles for every voice; speech pushes the surface out in waves. Each voice has its
  // own particle shape and colours. Between two voices each particle flips over at its own moment (a stable random
  // threshold), so a swipe dissolves the orb from one voice's shape and colour into the next's.
  const PTS = []; { const n = 760, g = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = g * i; PTS.push([Math.cos(th) * r, y, Math.sin(th) * r, ((i * 2654435761) % 4294967296) / 4294967296]); } }
  const SHAPE = {
    diamond: (x, y, s) => { const r = s * .75; ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); },
    square: (x, y, s) => ctx.rect(x - s / 2, y - s / 2, s, s),
    circle: (x, y, s) => { const r = s * .6; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); },
    plus: (x, y, s) => { const k = s * 1.3, w = Math.max(1, k * .3); ctx.rect(x - k / 2, y - w / 2, k, w); ctx.rect(x - w / 2, y - k / 2, w, k); },
  };
  function orb(t, R, L, from, to, mixT) {
    const ry = t * .22, rx = .38, cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    const looks = [from, to], groups = [[[], []], [[], []]]; // [look][back, front] → flat x, y, size
    for (const [x0, y0, z0, h] of PTS) {
      const w = Math.sin(y0 * 7 + t * 2.5) * Math.sin(x0 * 5 - t * 1.9 + z0 * 4);
      const r = R * (1 + .015 * Math.sin(t * 1.4) + L * .4 * w); // breathes evenly, so the orb never drifts off centre
      let x = x0 * cy + z0 * sy, z = -x0 * sy + z0 * cy, y = y0 * cx - z * sx; z = y0 * sx + z * cx;
      const front = z >= 0, s = (front ? 2 + z * 3.6 * (1 + L * .4) : 1.4 + (z + 1) * 1.4) * lay.p; // lay.p: particle scale (finer on the phone form step)
      groups[h < mixT ? 1 : 0][front ? 1 : 0].push(x * r, y * r, s);
    }
    for (const side of [0, 1]) for (const k of [0, 1]) {
      const g = groups[k][side], lk = looks[k]; if (!g.length) continue;
      ctx.fillStyle = side ? lk.a : lk.b; ctx.beginPath();
      const draw = SHAPE[lk.shape] || SHAPE.square;
      for (let q = 0; q < g.length; q += 3) draw(g[q], g[q + 1], g[q + 2]);
      ctx.fill();
    }
  }

  // ---------- layout per step ----------
  const mobile = () => W < 900;
  function target() {
    if (S.step === 1) return mobile() ? { x: .5, y: .26, s: .85, solo: 0, p: 1 } : { x: .5, y: .48, s: 1, solo: 0, p: 1 };
    // (Dec 16) Esteban: phones: a little bigger orb with finer particles (more texture), its bottom tucked just under the form card
    if (S.step === 2) return mobile() ? { x: .5, y: .16, s: .42, solo: 1, p: .55 } : { x: .3, y: .5, s: .95, solo: 1, p: 1 };
    return mobile() ? { x: .5, y: .3, s: 1.2, solo: 1, p: 1 } : { x: .62, y: .44, s: 1.05, solo: 1, p: 1 };
  }

  // ---------- loop ----------
  let t = 0, spin = 0, spinK = 1, last = performance.now(), held = null;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt * (reduce ? .25 : 1);
    // carousel spring toward the chosen voice unless a finger holds it
    if (!held && S.anim) { // eased tween to the chosen voice (ease-in-out, longer for longer hops)
      const a = S.anim, p = Math.min(1, (now - a.t0) / a.dur);
      if (a.direct) { if (p >= 1) S.anim = null; } else { const e2 = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      S.pos = a.from + (a.to - a.from) * e2; if (p >= 1) S.anim = null; }
    }
    const T = target(), e = 1 - Math.pow(.03, dt);
    for (const key in T) lay[key] += (T[key] - lay[key]) * e;
    // the call: no pulse, the orb just turns, slower and calmer (eased into)
    spinK += ((S.step === 3 ? .35 : 1) - spinK) * e; spin += dt * spinK * (reduce ? .25 : 1);
    readAudio(); ground();

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
    const R = Math.min(W * (mobile() ? .36 : .26), H * .27) * lay.s, gap = W * (mobile() ? .9 : .5);
    { // one orb, always centred; its particles blend between the two voices either side of the swipe position
      const [i, j, f] = pair();
      const L = S.playing >= 0 ? S.level : 0;
      const dip = 1 - .06 * Math.sin(Math.PI * f); // breathes in a touch mid-change
      ctx.save(); ctx.translate(W * lay.x, H * lay.y); ctx.scale(dip, dip);
      orb(spin, R, L, voices[i].look, voices[j].look, f * f * (3 - 2 * f));
      ctx.restore();
    }
    root.style.setProperty("--orb-x", `${W * lay.x}px`); root.style.setProperty("--orb-y", `${H * lay.y}px`); root.style.setProperty("--orb-r", `${R}px`); // Listen sits on the orb's right, its top level with the top of the big name's letters
    { const nm = $("voxName"), r = nm.getBoundingClientRect(); root.style.setProperty("--name-top", `${r.top + .0375 * parseFloat(getComputedStyle(nm).fontSize)}px`); }
    asks.style.left = `${W * lay.x}px`; asks.style.top = `${H * lay.y}px`; // the call's prompts sit in the orb's middle
    requestAnimationFrame(frame);
  }

  // ---------- step 1 copy ----------
  const nameBox = $("voxName").parentNode, dots = $("voxDots"), go = $("voxGo");
  dots.innerHTML = voices.map((v, i) => `<li><button type="button" aria-label="${esc(v.name)}" data-i="${i}"></button></li>`).join("");
  let shown = -1;
  function copy(i) {
    const v = voices[i];
    root.style.setProperty("--vox-ink", v.look.ink);
    go.dataset.tone = v.look.tone; (go.querySelector(".btn-label") || go).textContent = v.placeholder ? "Coming soon" : `Talk to ${v.name}`; // (Dec 11) block hover: keep the arrow block, swap only the label go.disabled = !!v.placeholder; listen.disabled = !v.src;
    const traits = (v.blurb || "").split(/\s+and\s+|,\s*/).filter(Boolean).map((x) => x[0].toUpperCase() + x.slice(1));
    const meta = META[v.slug] || {};
    $("voxBlurb").innerHTML = traits.map((x) => `<li>${esc(x)}</li>`).join("")
      + (meta.gender ? `<li>${ico(meta.gender === "Female" ? ICO.female : ICO.male)}${meta.gender}</li>` : "")
      + (meta.lang ? `<li>${ico(ICO.lang)}${meta.lang}</li>` : "");
    dots.querySelectorAll("li").forEach((li, k) => li.classList.toggle("on", k === i));
    const first = shown === -1; shown = i;
    layoutStack(i, first ? 0 : rollDir);
  }
  // The other voices stack small above the name (30%), in loop order: the next voice sits right on top of the name. Picking one
  // rolls the stack down; the old name rejoins the stack at the far end.
  const stack = document.createElement("ol"); stack.className = "vox-stack"; stack.setAttribute("aria-label", "Other voices");
  nameBox.before(stack);
  // small up / down arrows on top of the voice stack: you can move between voices (up = the voice sitting just above the name)
  // the site's Lottie arrow (lottie-icons.js), turned to point up / down; it plays on hover like every other arrow
  const CHEV = (rot) => `<svg data-lt="arrow-right" data-lt-rot="${rot}" viewBox="0 0 17 17" aria-hidden="true"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
  const arrows = document.createElement("span"); arrows.className = "vox-arrows";
  arrows.innerHTML = `<button type="button" aria-label="Next voice">${CHEV(-90)}</button><button type="button" aria-label="Previous voice">${CHEV(90)}</button>`;
  stack.before(arrows); // on top of all the voices
  arrows.children[0].addEventListener("click", () => pick(S.at + 1));
  arrows.children[1].addEventListener("click", () => pick(S.at - 1));
  const sItems = voices.map((v, k) => {
    const li = document.createElement("li"); li.innerHTML = `<button type="button">${esc(v.name)}</button>`;
    li.firstChild.addEventListener("click", () => pick(S.at + wrap(k - S.idx)));
    return li;
  });
  let rollDir = 1;
  // Changing voice just fades: the big name and the stack fade in with their new names, nothing moves.
  const FADE = { duration: 500, easing: "cubic-bezier(.33, 1, .68, 1)" };
  function layoutStack(i, dir) {
    const big = $("voxName");
    sItems[i].remove();
    for (let d = N - 1; d >= 1; d--) stack.appendChild(sItems[wrap(i + d)]);
    big.textContent = voices[i].name;
    if (!dir || reduce) return;
    for (const el of [big, stack]) el.animate([{ opacity: 0 }, { opacity: 1 }], FADE);
  }
  function pick(at) { // at: a position on the endless strip; the voice is at mod N
    const i = wrap(at); if (at !== S.at) rollDir = at > S.at ? 1 : -1;
    if (i !== S.idx && S.playing >= 0) stop();
    const now = performance.now();
    if (Math.abs(at - S.pos) > 1.01) { // a far jump: crossfade from what's showing straight to the pick
      const [a, b, f] = pair(); S.anim = { direct: true, a: f < .5 ? a : b, b: i, t0: now, dur: 1000 }; S.pos = at;
    } else S.anim = { from: S.pos, to: at, t0: now, dur: 900 + 250 * Math.abs(at - S.pos) };
    const changed = i !== S.idx;
    S.at = at; S.idx = i; copy(i);
    if (changed) autoPlay();
  }
  dots.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; let d = wrap(+b.dataset.i - S.idx); if (d > N / 2) d -= N; pick(S.at + d); }); // the short way round

  // drag / swipe anywhere on the stage
  root.addEventListener("pointerdown", (e) => {
    if (S.step !== 1 || e.button !== 0 || e.target.closest("button, a, input, select")) return;
    held = { x: e.clientX, y: e.clientY, p: S.pos, lx: e.clientX, lt: performance.now(), v: 0, moved: false, id: e.pointerId };
  });
  addEventListener("pointermove", (e) => {
    if (!held || e.pointerId !== held.id) return;
    const dx = e.clientX - held.x;
    if (!held.moved && Math.abs(dx) < 6) return;
    if (!held.moved) { held.moved = true; root.classList.add("dragging"); root.setPointerCapture?.(e.pointerId); }
    const gap = W * (mobile() ? .9 : .5);
    let p = held.p - dx / gap;
    S.pos = p;
    const now = performance.now(); held.v = (e.clientX - held.lx) / Math.max(1, now - held.lt); held.lx = e.clientX; held.lt = now;
    const near = wrap(Math.round(p)); if (near !== shown) copy(near);
  });
  const release = (e) => {
    if (!held || (e && e.pointerId !== held.id)) return;
    const h = held; held = null; root.classList.remove("dragging");
    if (!h.moved) return;
    let i = Math.round(S.pos);
    if (Math.abs(h.v) > .35) i = h.v < 0 ? Math.ceil(S.pos - .15) : Math.floor(S.pos + .15);
    pick(i); if (shown !== S.idx) copy(S.idx);
  };
  addEventListener("pointerup", release); addEventListener("pointercancel", release);
  let wheelLock = 0;
  root.addEventListener("wheel", (e) => {
    if (S.step !== 1) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(d) < 12 || performance.now() < wheelLock) return;
    wheelLock = performance.now() + 650; pick(S.at + Math.sign(d));
  }, { passive: true });
  addEventListener("keydown", (e) => {
    if (e.target.closest?.("input, select, textarea")) return;
    if (S.step === 1 && e.key === "ArrowRight") pick(S.at + 1);
    if (S.step === 1 && e.key === "ArrowLeft") pick(S.at - 1);
    if (S.step === 1 && e.key === "ArrowUp") { e.preventDefault(); pick(S.at + 1); }
    if (S.step === 1 && e.key === "ArrowDown") { e.preventDefault(); pick(S.at - 1); }
    if (S.step === 1 && e.key === " " && !e.target.closest("button")) { e.preventDefault(); listen.click(); }
    if (e.key === "Escape") S.step > 1 ? toStep(S.step - 1) : (location.href = "index.html");
  });

  // ---------- steps ----------
  const stepsEl = $("voxSteps"), form = $("voxForm"), call = $("voxCall");
  stepsEl.addEventListener("click", (e) => { const li = e.target.closest("li.done"); if (li) toStep(+li.dataset.step); });
  let qTimer = 0;
  function toStep(n) {
    stop(); clearInterval(qTimer); askGen++;
    S.step = n; root.dataset.step = n;
    stepsEl.querySelectorAll("li").forEach((li) => { const k = +li.dataset.step; li.classList.toggle("on", k === n); li.classList.toggle("done", k < n); });
    form.hidden = n !== 2; call.hidden = n !== 3;
    if (n === 2) renderForm(); if (n === 3) renderCall();
    if (n === 1 && booted) go.focus({ preventScroll: true });
  }
  go.addEventListener("click", () => toStep(2));

  const FREE = /@(gmail|yahoo|hotmail|outlook|aol|icloud|me|live|msn|proton(mail)?|gmx|yandex|mail)\./i;
  const AUTO = { firstname: "given-name", lastname: "family-name", email: "email", phone: "tel", name: "organization" };
  // The form is built once at load, before cta-form.js runs, so it gets the site's standard fields: floating labels on
  // the inputs and the custom searchable dropdowns (cta-form.js upgrades every .cta-f on the page).
  const QUICK = root.hasAttribute("data-quick"); // (Dec 14) /internal/thank-you + /internal/success: phone number only
  // (Dec 15) the call itself, same as avoca.ai/try-avoca: the lead goes to HubSpot (try-avoca-lead), then demo-call asks
  // app.avoca.ai to dial. Both run through the live site's routes (api/_avoca-forward.js); step 3 shows only once the
  // call is placed, otherwise the error stays on the form. Phone-only pages (QUICK) match /try-avoca-quick: the contact
  // is looked up by number for the greeting, with placeholder email and industry.
  let sending = false;
  async function placeCall(fm, err) {
    if (sending) return; sending = true;
    // (Dec 15) Esteban: while avoca.ai places the call the button reads "Placing call" with a loading shimmer, so it never looks stuck
    const btn = fm.querySelector('button[type="submit"]'), lab = btn && (btn.querySelector(".btn-label") || btn), was = lab ? lab.textContent : "";
    if (btn) { btn.setAttribute("aria-busy", "true"); btn.disabled = true; btn.classList.add("is-placing"); lab.textContent = "Placing call"; }
    const I = S.info, v = voices[S.idx] || {}, C = D.config || {};
    const leadSource = v.leadSource || C.leadSource || "hvac erin lead source";
    const post = (route, body) => fetch("/api/" + route, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    let call;
    if (QUICK) {
      let firstName = "there";
      try { const r = await post("hubspot-try-ai-sync", { phone: I.phone, leadSource, page: location.pathname }); const j = await r.json().catch(() => ({})); if (j.firstName) firstName = j.firstName; } catch (_) {}
      call = { firstName, phone: I.phone, email: `lead+${(I.phone || "").replace(/\D/g, "")}@avoca.ai`, industry: "Other", company: C.company || "Avoca", serviceType: C.serviceType || "HVAC Repair", leadSource, voiceId: v.slug };
    } else {
      const q = new URLSearchParams(location.search), hutk = (document.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/) || [])[1] || "";
      post("try-avoca-lead", { form_id: C.formId || "eb950b5c-9c11-4dae-af1b-98b9f32b3472", first_name: I.firstname, last_name: I.lastname, email: I.email, phone: I.phone,
        company: I.name, industry: I.verticals, crm: I.crm_dropdown, lead_source: leadSource,
        utm_source: q.get("utm_source") || "", utm_medium: q.get("utm_medium") || "", utm_campaign: q.get("utm_campaign") || "", utm_term: q.get("utm_term") || "", utm_content: q.get("utm_content") || "",
        hutk, page_uri: location.href, page_name: document.title }).catch(() => {});
      call = { firstName: I.firstname, lastName: I.lastname, phone: I.phone, email: I.email, industry: I.verticals, company: I.name, serviceType: C.serviceType || "HVAC Repair", leadSource, voiceId: v.slug };
    }
    let msg = "";
    try { const r = await post("demo-call", call); const j = await r.json().catch(() => ({})); console.info("[talk] demo-call", r.status, { sent: call, got: j }); if (!r.ok) msg = j.error || "We couldn't place the call. Try again."; }
    catch (e) { console.error("[talk] demo-call failed", e); msg = "We couldn't place the call. Try again."; }
    sending = false;
    const reset = () => { if (!btn) return; btn.removeAttribute("aria-busy"); btn.disabled = false; btn.classList.remove("is-placing"); lab.textContent = was; };
    if (msg) { reset(); err.textContent = msg; err.hidden = false; return; }
    setTimeout(reset, 900); // reset once step 3 has slid in, so "Call me" is back if they start over
    toStep(3);
  }
  function buildForm() {
    const fields = QUICK ? [{ fieldId: "phone", fieldType: "tel", name: "Phone number" }] : (D.fields || []);
    const f = fields.map((x) => {
      const wide = ["firstname", "lastname"].includes(x.fieldId) ? "" : " cta-wide";
      const ctl = x.fieldType === "select"
        ? `<select name="${esc(x.fieldId)}" aria-label="${esc(x.name)}" required><option value="" selected disabled hidden>${esc(x.name)}</option>${(x.options || []).map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join("")}</select>`
        : `<input name="${esc(x.fieldId)}" type="${x.fieldType === "tel" ? "tel" : x.fieldType === "email" ? "email" : "text"}" placeholder="${esc(x.placeholder || x.name)}" aria-label="${esc(x.name)}" autocomplete="${AUTO[x.fieldId] || "off"}" required>`;
      return `<label class="cta-f vox-f${wide}">${ctl}</label>`;
    }).join("");
    form.innerHTML = `<article class="vox-card"><h2 id="voxFormH"></h2><p>${QUICK ? "Add your number and pick up." : "Tell us where to reach you."}</p>
      <form novalidate class="cta-form"><div class="cta-fields vox-fields">${f}</div><p class="vox-err" hidden></p>
      <div class="vox-row"><button type="button" class="vox-back">Back</button><button type="submit" class="btn" data-variant="shift" data-blk="in" data-blk-lock data-tone="navy" data-size="lg">Call me</button></div></form></article>`;
    const fm = form.querySelector("form"), err = form.querySelector(".vox-err");
    form.querySelector(".vox-back").addEventListener("click", () => toStep(1));
    fm.addEventListener("submit", (e) => {
      e.preventDefault();
      const els = [...fm.elements].filter((x) => x.name);
      els.forEach((x) => (S.info[x.name] = x.value.trim()));
      const empty = els.filter((x) => !x.value.trim());
      els.forEach((x) => x.closest(".vox-f").classList.toggle("bad", empty.includes(x)));
      let msg = empty.length ? "Please complete all fields." : "";
      if (!msg && !QUICK && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(S.info.email || "")) msg = "Add a valid email address.";
      else if (!msg && !QUICK && FREE.test(S.info.email)) msg = "Please use your business email address.";
      else if (!msg && (S.info.phone || "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "").length !== 10) msg = "Add a US or Canadian phone number.";
      err.textContent = msg; err.hidden = !msg;
      if (!msg) placeCall(fm, err);
    });
    fm.addEventListener("change", (e) => e.target.closest(".vox-f")?.classList.remove("bad"));
    fm.addEventListener("input", (e) => e.target.closest(".vox-f")?.classList.remove("bad"));
  }
  function resetForm() {
    form.querySelector("form").reset();
    form.querySelectorAll(".vox-f").forEach((b) => { b.classList.remove("has", "bad"); const v = b.querySelector(".dd-val"); if (v) v.innerHTML = ""; });
    form.querySelector(".vox-err").hidden = true;
  }
  function renderForm() {
    $("voxFormH").textContent = `${voices[S.idx].name} will call you`;
    const card = form.querySelector(".vox-card"); card.style.animation = "none"; card.offsetWidth; card.style.animation = "";
    setTimeout(() => form.querySelector(".vox-f input")?.focus({ preventScroll: true }), 350);
  }

  // [question, Phosphor Regular icon path]
  const QUESTIONS = [
    ["My AC is only blowing cold air. What's going on?", "M233,135a60,60,0,0,0-89.62-35.45l16.39-65.44a8,8,0,0,0-3.45-8.68A60,60,0,1,0,95.69,128.91L30.82,147.44a8,8,0,0,0-5.8,7.32,60,60,0,0,0,44.42,60.66,60.52,60.52,0,0,0,15.62,2.07,60.07,60.07,0,0,0,59.88-62l48.48,46.92a8,8,0,0,0,9.25,1.35A60,60,0,0,0,233,135Zm-121-7a16,16,0,1,1,16,16A16,16,0,0,1,112,128ZM80,76a44,44,0,0,1,62.75-39.82L127.77,96A32,32,0,0,0,99.85,112.8,43.85,43.85,0,0,1,80,76Zm27,119.57a44,44,0,0,1-65.86-34.43l59.31-16.94A32,32,0,0,0,128,160l.91,0A43.82,43.82,0,0,1,107,195.57Zm106.17-23a43.92,43.92,0,0,1-13,14.14l-44.32-42.89a31.91,31.91,0,0,0-.59-32.57,44,44,0,0,1,57.91,61.32Z"], // fan
    ["I need an emergency repair tonight. How soon can you come?", "M120,16V8a8,8,0,0,1,16,0v8a8,8,0,0,1-16,0Zm80,32a8,8,0,0,0,5.66-2.34l8-8a8,8,0,0,0-11.32-11.32l-8,8A8,8,0,0,0,200,48ZM50.34,45.66A8,8,0,0,0,61.66,34.34l-8-8A8,8,0,0,0,42.34,37.66Zm87,26.45a8,8,0,1,0-2.64,15.78C153.67,91.08,168,108.32,168,128a8,8,0,0,0,16,0C184,100.6,163.93,76.57,137.32,72.11ZM232,176v24a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V176a16,16,0,0,1,16-16V128a88,88,0,0,1,88.67-88c48.15.36,87.33,40.29,87.33,89v31A16,16,0,0,1,232,176ZM56,160H200V129c0-40-32.05-72.71-71.45-73H128a72,72,0,0,0-72,72Zm160,40V176H40v24H216Z"], // siren
    ["What does a typical service call cost?", "M152,120H136V56h8a32,32,0,0,1,32,32,8,8,0,0,0,16,0,48.05,48.05,0,0,0-48-48h-8V24a8,8,0,0,0-16,0V40h-8a48,48,0,0,0,0,96h8v64H104a32,32,0,0,1-32-32,8,8,0,0,0-16,0,48.05,48.05,0,0,0,48,48h16v16a8,8,0,0,0,16,0V216h16a48,48,0,0,0,0-96Zm-40,0a32,32,0,0,1,0-64h8v64Zm40,80H136V136h16a32,32,0,0,1,0,64Z"], // currency-dollar
    ["Do you offer annual maintenance plans?", "M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-38.34-85.66a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L116,164.69l42.34-42.35A8,8,0,0,1,169.66,122.34Z"], // calendar-check
    ["Can I get a quote on a new heat pump?", "M72,104a8,8,0,0,1,8-8h96a8,8,0,0,1,0,16H80A8,8,0,0,1,72,104Zm8,40h96a8,8,0,0,0,0-16H80a8,8,0,0,0,0,16ZM232,56V208a8,8,0,0,1-11.58,7.15L192,200.94l-28.42,14.21a8,8,0,0,1-7.16,0L128,200.94,99.58,215.15a8,8,0,0,1-7.16,0L64,200.94,35.58,215.15A8,8,0,0,1,24,208V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56Zm-16,0H40V195.06l20.42-10.22a8,8,0,0,1,7.16,0L96,199.06l28.42-14.22a8,8,0,0,1,7.16,0L160,199.06l28.42-14.22a8,8,0,0,1,7.16,0L216,195.06Z"], // receipt
    ["My thermostat keeps resetting. Is that a bigger problem?", "M136,153V88a8,8,0,0,0-16,0v65a32,32,0,1,0,16,0Zm-8,47a16,16,0,1,1,16-16A16,16,0,0,1,128,200Zm40-66V48a40,40,0,0,0-80,0v86a64,64,0,1,0,80,0Zm-40,98a48,48,0,0,1-27.42-87.4A8,8,0,0,0,104,138V48a24,24,0,0,1,48,0v90a8,8,0,0,0,3.42,6.56A48,48,0,0,1,128,232Z"], // thermometer-simple
  ];
  // "Try asking" prompts: small input-style fields in the middle of the orb. Each types itself in; every few seconds the top one
  // leaves, the rest move up and a new question types in at the bottom.
  const asks = document.createElement("div"); asks.className = "vox-asks"; asks.setAttribute("aria-live", "polite");
  asks.innerHTML = `<p>On your HVAC call, try:</p><ol></ol>`; root.appendChild(asks);
  const askList = asks.querySelector("ol"); let askGen = 0, qn = 0;
  function typeIn([text, icon], gen) {
    const li = document.createElement("li");
    li.innerHTML = `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${icon}"/></svg><span></span><i aria-hidden="true"></i>`;
    askList.appendChild(li);
    const sp = li.querySelector("span"); let k = 0;
    const step = () => { if (gen !== askGen) return; sp.textContent = text.slice(0, ++k); if (k < text.length) setTimeout(step, reduce ? 0 : 24); else li.classList.add("done"); };
    setTimeout(step, 120);
  }
  function startAsks() {
    const gen = ++askGen; askList.innerHTML = ""; qn = 0;
    [0, 1, 2].forEach((k) => setTimeout(() => gen === askGen && typeIn(QUESTIONS[qn++ % QUESTIONS.length], gen), 700 + k * 1500));
    setTimeout(() => { if (gen !== askGen) return; qTimer = setInterval(() => {
      const first = askList.firstElementChild; if (first) { first.classList.add("out"); setTimeout(() => first.remove(), 450); }
      typeIn(QUESTIONS[qn++ % QUESTIONS.length], gen);
    }, 4200); }, 700 + 3 * 1500);
  }
  function renderCall() {
    const v = voices[S.idx];
    call.innerHTML = `<p class="vox-eb">Calling ${esc(S.info.phone || "you")}</p>
      <h2>${esc(v.name)} is<br>ringing you</h2>
      <p class="vox-callto">Pick up and ask anything.</p>
      <div class="vox-ask"><button type="button" class="vox-back">Start over</button></div>`;
    call.querySelector(".vox-back").addEventListener("click", () => { S.info = {}; resetForm(); toStep(1); });
    startAsks();
  }

  buildForm(); let booted = false; copy(S.idx);
  // ?step=2 or ?step=3 opens straight on that step (for design edits); step 3 uses sample details
  const jump = +new URLSearchParams(location.search).get("step");
  if (jump === 3) S.info = { firstname: "Sam", phone: "(415) 555-0134" };
  toStep(jump === 2 || jump === 3 ? jump : 1); booted = true; ground();
  requestAnimationFrame(frame);
})();
