/* "Listen to this article" with Avoca / ElevenLabs voices.
 *
 * - Voice chip → a picker pops up over a dimmed, blurred page: each voice has a sample button (the opening of this
 *   article in that voice when it's been generated, else the voice's ElevenLabs preview, else a system-voice stand-in).
 * - Choosing a voice opens a docked player (ElevenLabs-style): back 10s / play / forward 10s, scrubbable progress,
 *   speed, voice, close. The paragraph being read is highlighted.
 * - Audio is generated once per article + voice by the local server (POST /__tts, ElevenLabs key in .env.local) and
 *   cached in assets/audio/<slug>/<voiceId>/ with a manifest, so the deployed site just plays files.
 * - Voices: data/voices.json (Avoca's names) merged with data/voices-el.json (the ElevenLabs workspace, refreshed via
 *   GET /__voices). An Avoca voice with no voiceId picks up the workspace voice of the same name. */
(async () => {
  const body = document.getElementById("csBody");
  if (!body) return;
  // parked for now: only shows with ?listen=1 (remembered per browser; ?listen=0 turns it off again)
  const qs = new URLSearchParams(location.search).get("listen");
  try { if (qs === "1") localStorage.setItem("avoca-listen", "1"); if (qs === "0") localStorage.removeItem("avoca-listen"); } catch (e) {}
  let on = false; try { on = localStorage.getItem("avoca-listen") === "1"; } catch (e) {}
  if (!on) return;
  const LOCAL = /^(127\.0\.0\.1|localhost|0\.0\.0\.0)$/.test(location.hostname);
  const slug = new URLSearchParams(location.search).get("slug") || "story";
  const title = () => (document.getElementById("csTitle")?.textContent || document.title.split("|")[0]).trim();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const PH = (d) => `<svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
  const PLAY = PH("M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z");
  const PAUSE = PH("M216,48V208a16,16,0,0,1-16,16H160a16,16,0,0,1-16-16V48a16,16,0,0,1,16-16h40A16,16,0,0,1,216,48ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Z");
  const BACK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4 3.5V7h3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><text x="12" y="15.2" text-anchor="middle" font-size="7" font-family="Instrument Sans, sans-serif" font-weight="600" fill="currentColor">10</text></svg>`;
  const FWD = BACK.replace('<path d="M4 12a8 8 0 1 0 2.4-5.7"', '<path d="M20 12a8 8 0 1 1-2.4-5.7"').replace('<path d="M4 3.5V7h3.5"', '<path d="M20 3.5V7h-3.5"');
  const CHEV = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5L6 7.5L9 4.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
  const X = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>';
  const SPEEDS = [1, 1.25, 1.5, 2, 0.75];

  // ---------- voices ----------
  const getJSON = (u) => fetch(u + (u.includes("?") ? "&" : "?") + "t=" + Date.now()).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  let avoca = (await getJSON("data/voices.json")) || [];
  let workspace = (await getJSON("data/voices-el.json")) || [];
  const GRAD = [["#0072ce", "#7cc4ff", "#f5f2ed"], ["#0d204f", "#3b4fd8", "#9fb3ff"], ["#f35920", "#f59e0b", "#ffe1b8"], ["#0b8fcc", "#5b7fa6", "#dbe9f5"], ["#3b4fd8", "#0b8fcc", "#e6ecff"]];
  let voices = [];
  function mergeVoices() {
    const byName = (n) => workspace.find((w) => w.name.split(/[\s-]/)[0].toLowerCase() === n.toLowerCase());
    const mine = avoca.map((v) => { const w = !v.voiceId && byName(v.name); return { ...v, voiceId: v.voiceId || (w && w.id) || null, previewUrl: v.previewUrl || (w && w.previewUrl) || null, group: "Avoca voices" }; });
    const used = new Set(mine.map((v) => v.voiceId).filter(Boolean));
    const rest = workspace.filter((w) => !used.has(w.id)).map((w, i) => ({ key: w.id, name: w.name, role: [w.labels?.accent, w.labels?.description || w.labels?.use_case].filter(Boolean).join(" · ") || w.category || "ElevenLabs",
      voiceId: w.id, previewUrl: w.previewUrl, colors: GRAD[i % GRAD.length], group: "ElevenLabs workspace" }));
    voices = [...mine, ...rest];
  }
  mergeVoices();
  const manifests = {}; // voiceId → manifest | null
  const manifestFor = async (v) => { if (!v.voiceId) return null; if (!(v.voiceId in manifests)) manifests[v.voiceId] = await getJSON(`assets/audio/${encodeURIComponent(slug)}/${v.voiceId}/manifest.json`); return manifests[v.voiceId]; };
  const orb = (v, cls = "") => `<span class="vx-orb ${cls}" style="--a:${v.colors?.[0] || "#0072ce"};--b:${v.colors?.[1] || "#7cc4ff"};--c:${v.colors?.[2] || "#f5f2ed"}"></span>`;

  // ---------- article blocks ----------
  let blocks = [];
  const collect = () => (blocks = [...body.querySelectorAll("h2, p, li, blockquote")].filter((el) => !el.closest(".cs-call, .cs-band, .vx-skip") && (!el.closest("blockquote") || el.tagName === "BLOCKQUOTE") && el.textContent.trim()));
  const textOf = (el) => el.textContent.replace(/[“”"]/g, "").replace(/\s+/g, " ").trim();

  // ---------- inline bar ----------
  let cur = voices[0] || { name: "Sarah", role: "AI CSR", colors: GRAD[0] };
  const bar = document.createElement("div");
  bar.className = "ls-bar vx-bar";
  bar.innerHTML = `<button type="button" class="ls-play" aria-label="Listen to this article">${PLAY}</button>
    <div class="ls-txt"><b>Listen to this article</b><button type="button" class="vx-chip" aria-haspopup="dialog">${orb(cur, "sm")}<span class="vx-name"></span>${CHEV}</button></div>`;
  const slot = document.getElementById("lsSlot"); if (slot) slot.appendChild(bar); else body.before(bar);

  // ---------- picker (modal) ----------
  const scrim = document.createElement("div");
  scrim.className = "vx-scrim"; scrim.hidden = true;
  scrim.innerHTML = `<div class="vx-modal" role="dialog" aria-modal="true" aria-labelledby="vxTitle">
      <header><div><h3 id="vxTitle">Choose a voice</h3><p>Preview the opening of this story in each voice.</p></div><button type="button" class="vx-close" aria-label="Close">${X}</button></header>
      <div class="vx-list"></div>
      <footer><span class="vx-note"></span><div class="vx-actions">${LOCAL ? '<button type="button" class="vx-sync">Sync ElevenLabs voices</button><button type="button" class="vx-gen" hidden>Generate article audio</button>' : ""}<button type="button" class="vx-go">Listen</button></div></footer>
    </div>`;
  document.body.appendChild(scrim);
  const list = scrim.querySelector(".vx-list");
  let pick = cur, sampleAudio = null, sampling = null;

  async function status(v) {
    if (await manifestFor(v)) return ["ready", "Ready"];
    if (v.voiceId && LOCAL) return ["gen", "Not generated"];
    if (v.voiceId) return ["prev", "Preview only"];
    return ["sys", "Stand-in voice"];
  }
  async function renderList() {
    const groups = [...new Set(voices.map((v) => v.group))];
    const rows = await Promise.all(voices.map(async (v) => [v, await status(v)]));
    list.innerHTML = groups.map((g) => `<div class="vx-group">${esc(g)}</div>` + rows.filter(([v]) => v.group === g).map(([v, [k, label]], i) => `
      <div class="vx-row${v === pick ? " on" : ""}" data-k="${esc(v.key)}" role="option" aria-selected="${v === pick}" tabindex="0">
        ${orb(v)}
        <span class="vx-meta"><b>${esc(v.name)}</b><span>${esc(v.role || "")}</span></span>
        <span class="vx-st ${k}">${label}</span>
        <button type="button" class="vx-sample${sampling === v.key ? " playing" : ""}" data-k="${esc(v.key)}" aria-label="Play a sample of ${esc(v.name)}">${sampling === v.key ? PAUSE : PLAY}</button>
      </div>`).join("")).join("");
    const [k] = await status(pick);
    scrim.querySelector(".vx-go").textContent = `Listen with ${pick.name}`;
    const gen = scrim.querySelector(".vx-gen"); if (gen) gen.hidden = k !== "gen";
    scrim.querySelector(".vx-note").textContent = k === "ready" ? "ElevenLabs audio, cached for this story" : k === "gen" ? "Generate once to cache this story in this voice" : k === "prev" ? "Run the local server to generate this story" : workspace.length ? "No ElevenLabs voice matched; using a stand-in" : (LOCAL ? "Add ELEVENLABS_API_KEY to .env.local, then sync" : "Stand-in browser voice until audio is generated");
  }
  function openPicker() { pick = cur; scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add("on")); document.documentElement.classList.add("vx-lock"); renderList(); }
  function closePicker() { stopSample(); scrim.classList.remove("on"); document.documentElement.classList.remove("vx-lock"); setTimeout(() => (scrim.hidden = true), 280); }
  function stopSample() { if (sampleAudio) { sampleAudio.pause(); sampleAudio = null; } speechSynthesis?.cancel(); sampling = null; }
  async function playSample(v) {
    const was = sampling; stopSample(); renderList(); if (was === v.key) return;
    sampling = v.key; renderList();
    const done = () => { if (sampling === v.key) { sampling = null; renderList(); } };
    const m = await manifestFor(v);
    if (!blocks.length) collect();
    if (m && m.blocks[0]) { // the actual opening of this article, first ~2 blocks
      const files = m.blocks.slice(0, 2).map((b) => `assets/audio/${encodeURIComponent(slug)}/${v.voiceId}/${b.file}`);
      let n = 0; const next = () => { if (sampling !== v.key || n >= files.length) return done(); sampleAudio = new Audio(files[n++]); sampleAudio.onended = next; sampleAudio.play().catch(done); };
      return next();
    }
    if (v.previewUrl) { sampleAudio = new Audio(v.previewUrl); sampleAudio.onended = done; return sampleAudio.play().catch(done); }
    sysSpeak(blocks.slice(0, 2).map(textOf).join(" ").split(/(?<=[.!?])\s/).slice(0, 2).join(" "), v, done);
  }
  list.addEventListener("click", (e) => {
    const s = e.target.closest(".vx-sample"); const row = e.target.closest(".vx-row");
    const v = voices.find((x) => x.key === (s || row)?.dataset.k); if (!v) return;
    if (s) return playSample(v);
    pick = v; renderList();
  });
  list.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { const row = e.target.closest(".vx-row"); if (row) { e.preventDefault(); pick = voices.find((x) => x.key === row.dataset.k); renderList(); } } });
  scrim.addEventListener("click", (e) => { if (e.target === scrim || e.target.closest(".vx-close")) closePicker(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !scrim.hidden) closePicker(); });
  scrim.querySelector(".vx-go").addEventListener("click", () => { closePicker(); setVoice(pick, true); });
  scrim.querySelector(".vx-sync")?.addEventListener("click", async (e) => {
    const b = e.currentTarget; b.textContent = "Syncing…";
    const r = await fetch("/__voices").then((x) => x.json().then((j) => [x.ok, j])).catch((err) => [false, { error: String(err) }]);
    if (r[0]) { workspace = r[1]; mergeVoices(); pick = voices.find((v) => v.key === pick.key) || voices[0]; b.textContent = `Synced ${workspace.length} voices`; renderList(); }
    else { b.textContent = "Sync failed"; scrim.querySelector(".vx-note").textContent = r[1].error || "Sync failed"; }
  });
  scrim.querySelector(".vx-gen")?.addEventListener("click", async (e) => {
    const b = e.currentTarget, v = pick; if (!blocks.length) collect();
    b.disabled = true; b.textContent = `Generating ${blocks.length} sections…`;
    const r = await fetch("/__tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, voiceId: v.voiceId, model: v.model, blocks: blocks.map(textOf) }) })
      .then((x) => x.json().then((j) => [x.ok, j])).catch((err) => [false, { error: String(err) }]);
    b.disabled = false; b.textContent = "Generate article audio";
    if (r[0]) { manifests[v.voiceId] = r[1]; renderList(); } else scrim.querySelector(".vx-note").textContent = r[1].error || "Generation failed";
  });

  // ---------- docked player ----------
  const dock = document.createElement("div");
  dock.className = "vx-dock"; dock.setAttribute("role", "region"); dock.setAttribute("aria-label", "Article player");
  dock.innerHTML = `<div class="vx-track" role="slider" aria-label="Seek" tabindex="0"><i></i></div>
    <div class="vx-drow">
      <div class="vx-now">${orb(cur)}<span><b></b><button type="button" class="vx-dvoice"></button></span></div>
      <div class="vx-ctl"><button type="button" class="vx-back" aria-label="Back 10 seconds">${BACK}</button><button type="button" class="vx-pp" aria-label="Pause">${PAUSE}</button><button type="button" class="vx-fwd" aria-label="Forward 10 seconds">${FWD}</button></div>
      <div class="vx-right"><span class="vx-time">0:00 / 0:00</span><button type="button" class="vx-speed" aria-label="Playback speed">1×</button><button type="button" class="vx-x" aria-label="Close player">${X}</button></div>
    </div>`;
  document.body.appendChild(dock);
  const main = document.querySelector(".cs-main");
  const fit = () => { if (!main) return; const r = main.getBoundingClientRect(); const w = Math.min(r.width - 32, 920); dock.style.width = w + "px"; dock.style.left = r.left + (r.width - w) / 2 + "px"; };
  addEventListener("resize", fit);

  // engine state
  let mode = "sys", man = null, auds = [], durs = [], i = 0, playing = false, speed = 1, token = 0;
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const total = () => durs.reduce((a, b) => a + (b || 0), 0);
  const elapsed = () => durs.slice(0, i).reduce((a, b) => a + (b || 0), 0) + (auds[i]?.currentTime || 0);
  function ui() {
    const pp = dock.querySelector(".vx-pp"); pp.innerHTML = playing ? PAUSE : PLAY; pp.setAttribute("aria-label", playing ? "Pause" : "Play");
    bar.querySelector(".ls-play").innerHTML = playing ? PAUSE : PLAY;
    bar.querySelector(".vx-chip .vx-name").textContent = `${cur.name}${cur.role ? ", " + cur.role : ""}`;
    bar.querySelector(".vx-chip .vx-orb").replaceWith(document.createRange().createContextualFragment(orb(cur, "sm")));
    dock.querySelector(".vx-now .vx-orb").replaceWith(document.createRange().createContextualFragment(orb(cur)));
    dock.querySelector(".vx-now b").textContent = title();
    dock.querySelector(".vx-dvoice").innerHTML = `${esc(cur.name)}${mode === "sys" ? " · stand-in" : ""} ${CHEV}`;
    dock.querySelector(".vx-speed").textContent = speed + "×";
    const p = mode === "el" && total() ? elapsed() / total() : blocks.length ? i / blocks.length : 0;
    dock.querySelector(".vx-track i").style.width = p * 100 + "%";
    dock.querySelector(".vx-time").textContent = mode === "el" ? `${fmt(elapsed())} / ${fmt(total())}` : `${Math.min(i + 1, blocks.length)} / ${blocks.length}`;
    dock.querySelector(".vx-back").setAttribute("aria-label", mode === "el" ? "Back 10 seconds" : "Previous paragraph");
    dock.querySelector(".vx-fwd").setAttribute("aria-label", mode === "el" ? "Forward 10 seconds" : "Next paragraph");
    blocks.forEach((b, k) => b.classList.toggle("ls-on", playing && k === i));
  }
  function follow() { const el = blocks[i]; if (!el) return; const r = el.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 160) scrollTo({ top: scrollY + r.top - innerHeight / 3, behavior: "smooth" }); }
  // ElevenLabs audio: one file per block
  function loadEL(m) {
    auds.forEach((a) => a.pause());
    auds = m.blocks.map((b) => { const a = new Audio(`assets/audio/${encodeURIComponent(slug)}/${m.voiceId}/${b.file}`); a.preload = "metadata"; return a; });
    durs = auds.map(() => 0);
    auds.forEach((a, k) => { a.addEventListener("loadedmetadata", () => { durs[k] = a.duration; ui(); }); a.addEventListener("timeupdate", () => k === i && ui()); a.addEventListener("ended", () => { if (k !== i || !playing) return; i++; if (i >= auds.length) { playing = false; i = 0; ui(); return; } startEL(0); }); });
  }
  function startEL(at) { auds.forEach((a, k) => k !== i && a.pause()); const a = auds[i]; if (!a) return; a.playbackRate = speed; a.currentTime = at || 0; a.play().catch(() => {}); follow(); ui(); }
  function seekTo(sec) { sec = Math.max(0, Math.min(total() - 0.1, sec)); let k = 0, acc = 0; while (k < durs.length - 1 && acc + durs[k] <= sec) acc += durs[k++]; auds[i]?.pause(); i = k; if (playing) startEL(sec - acc); else { auds[i].currentTime = sec - acc; ui(); } }
  // stand-in: the browser's speech engine
  function sysSpeak(text, v, onend) {
    if (!("speechSynthesis" in window)) return onend?.();
    const u = new SpeechSynthesisUtterance(text); u.rate = speed;
    const sys = speechSynthesis.getVoices().filter((x) => /^en/i.test(x.lang));
    const prefs = { sarah: ["Samantha", "Ava", "Allison"], alex: ["Alex", "Aaron", "Daniel"], tucker: ["Fred", "Tom", "Evan"], erin: ["Karen", "Moira", "Tessa"] }[v?.key] || [];
    u.voice = prefs.map((p) => sys.find((s) => s.name.includes(p))).find(Boolean) || sys[0] || null;
    u.onend = onend; speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  function speakSys() {
    const tok = ++token;
    if (i >= blocks.length) { playing = false; i = 0; ui(); return; }
    sysSpeak(textOf(blocks[i]), cur, () => { if (tok !== token || !playing) return; i++; speakSys(); });
    follow(); ui();
  }
  async function setVoice(v, autoplay) {
    const wasPlaying = playing; pause();
    cur = v; collect();
    man = await manifestFor(v);
    mode = man && man.blocks.length === blocks.length ? "el" : "sys";
    if (mode === "el") loadEL(man); else { auds = []; durs = []; }
    i = Math.min(i, blocks.length - 1);
    if (autoplay || wasPlaying) play(); else ui();
  }
  function play() { if (!blocks.length) collect(); fit(); playing = true; dock.classList.add("on"); document.body.classList.add("ls-open"); mode === "el" ? startEL(auds[i]?.currentTime || 0) : speakSys(); }
  function pause() { playing = false; token++; auds.forEach((a) => a.pause()); speechSynthesis?.cancel(); ui(); }
  const toggle = () => (playing ? pause() : play());
  bar.querySelector(".ls-play").addEventListener("click", () => (dock.classList.contains("on") ? toggle() : setVoice(cur, true)));
  bar.querySelector(".vx-chip").addEventListener("click", openPicker);
  dock.querySelector(".vx-dvoice").addEventListener("click", openPicker);
  dock.querySelector(".vx-pp").addEventListener("click", toggle);
  dock.querySelector(".vx-back").addEventListener("click", () => { if (mode === "el") seekTo(elapsed() - 10); else { i = Math.max(0, i - 1); playing ? speakSys() : ui(); } });
  dock.querySelector(".vx-fwd").addEventListener("click", () => { if (mode === "el") seekTo(elapsed() + 10); else { i = Math.min(blocks.length - 1, i + 1); playing ? speakSys() : ui(); } });
  dock.querySelector(".vx-speed").addEventListener("click", () => { speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; auds.forEach((a) => (a.playbackRate = speed)); if (mode === "sys" && playing) speakSys(); ui(); });
  const track = dock.querySelector(".vx-track");
  const scrub = (e) => { const r = track.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); if (mode === "el" && total()) seekTo(f * total()); else { i = Math.floor(f * (blocks.length - 1)); playing ? speakSys() : ui(); } };
  track.addEventListener("pointerdown", (e) => { scrub(e); const mv = (ev) => scrub(ev); track.setPointerCapture(e.pointerId); track.addEventListener("pointermove", mv); track.addEventListener("pointerup", () => track.removeEventListener("pointermove", mv), { once: true }); });
  track.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") dock.querySelector(".vx-fwd").click(); if (e.key === "ArrowLeft") dock.querySelector(".vx-back").click(); });
  dock.querySelector(".vx-x").addEventListener("click", () => { pause(); dock.classList.remove("on"); document.body.classList.remove("ls-open"); blocks.forEach((b) => b.classList.remove("ls-on")); });
  // clicking a paragraph while the player is open jumps there
  body.addEventListener("click", (e) => { if (!dock.classList.contains("on")) return; const el = e.target.closest("h2, p, li, blockquote"); const k = blocks.indexOf(el); if (k < 0) return; auds[i]?.pause(); i = k; playing ? (mode === "el" ? startEL(0) : speakSys()) : ui(); });
  addEventListener("beforeunload", () => speechSynthesis?.cancel());
  window.avocaListen = { voices: () => voices, setVoice: (k) => setVoice(voices.find((v) => v.key === k) || cur) };
  ui();
})();
