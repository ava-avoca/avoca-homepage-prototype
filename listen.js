/* "Listen to this article": reads the customer story aloud with the browser's speech engine, under Avoca's voice names.
 * Starting playback opens a player docked at the bottom: play/pause, previous/next section, speed, voice, progress, close.
 * The paragraph being read is highlighted in the article. (Prototype: system voices stand in for Avoca's V3 voices.) */
(() => {
  const body = document.getElementById("csBody");
  if (!body || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  const VOICES = [["Sarah", "AI CSR", ["Samantha", "Ava", "Allison", "Google US English", "Female"]], ["Alex", "V3 voice", ["Alex", "Aaron", "Google UK English Male", "Daniel", "Male"]],
    ["Tucker", "V3 voice", ["Fred", "Tom", "Evan", "Nathan", "Male"]], ["Erin", "V3 voice", ["Karen", "Moira", "Tessa", "Susan", "Female"]]];
  const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
  const PLAY = '<svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/></svg>';
  const PAUSE = '<svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M216,48V208a16,16,0,0,1-16,16H160a16,16,0,0,1-16-16V48a16,16,0,0,1,16-16h40A16,16,0,0,1,216,48ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Z"/></svg>';
  const PREV = '<svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M208,47.88V208.12a16,16,0,0,1-24.43,13.43L64,146.77V216a8,8,0,0,1-16,0V40a8,8,0,0,1,16,0v69.23L183.57,34.45A15.95,15.95,0,0,1,208,47.88Z"/></svg>';
  const NEXT = PREV.replace('<path', '<path transform="matrix(-1 0 0 1 256 0)"');
  const CHEV = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5L6 7.5L9 4.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';

  let voiceIdx = 0, speed = 1, i = 0, playing = false, blocks = [], sys = [], token = 0;
  const loadSys = () => (sys = synth.getVoices().filter((v) => /^en/i.test(v.lang)));
  loadSys(); synth.addEventListener?.("voiceschanged", loadSys);
  const sysVoice = (k) => { const prefs = VOICES[k][2]; for (const p of prefs) { const v = sys.find((s) => s.name.includes(p)); if (v) return v; } return sys[k % Math.max(1, sys.length)] || null; };

  // the inline bar, placed right after the divider (before the article)
  const bar = document.createElement("div");
  bar.className = "ls-bar";
  bar.innerHTML = `<button type="button" class="ls-play" aria-label="Listen to this article">${PLAY}</button>
    <div class="ls-txt"><b>Listen to this article</b><button type="button" class="ls-voice"><span>${VOICES[0][0]}, ${VOICES[0][1]}</span>${CHEV}</button></div>
    <ul class="ls-menu" hidden>${VOICES.map(([n, r], k) => `<li><button type="button" data-v="${k}">${n}<span>${r}</span></button></li>`).join("")}</ul>`;
  body.before(bar);

  // the docked player
  const dock = document.createElement("div");
  dock.className = "ls-dock"; dock.setAttribute("role", "region"); dock.setAttribute("aria-label", "Article player");
  dock.innerHTML = `<div class="ls-prog"><i></i></div>
    <div class="ls-row">
      <div class="ls-now"><b>${document.title.split("|")[0].trim()}</b><span class="ls-sec"></span></div>
      <div class="ls-ctrls"><button type="button" class="ls-prev" aria-label="Previous section">${PREV}</button><button type="button" class="ls-pp" aria-label="Pause">${PAUSE}</button><button type="button" class="ls-next" aria-label="Next section">${NEXT}</button></div>
      <div class="ls-opts">
        <div class="ls-speeds" role="group" aria-label="Speed">${SPEEDS.map((s) => `<button type="button" data-s="${s}" aria-pressed="${s === 1}">${s}×</button>`).join("")}</div>
        <select class="ls-vsel" aria-label="Voice">${VOICES.map(([n, r], k) => `<option value="${k}">${n} · ${r}</option>`).join("")}</select>
        <button type="button" class="ls-x" aria-label="Close player"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.6" fill="none"/></svg></button>
      </div>
    </div>`;
  document.body.appendChild(dock);

  const collect = () => (blocks = [...body.querySelectorAll("h2, p, li, blockquote")].filter((el) => !el.closest("blockquote") || el.tagName === "BLOCKQUOTE"));
  const sectionOf = (k) => { for (let j = k; j >= 0; j--) if (blocks[j].tagName === "H2") return blocks[j].textContent; return ""; };
  function ui() {
    dock.querySelector(".ls-pp").innerHTML = playing ? PAUSE : PLAY;
    dock.querySelector(".ls-pp").setAttribute("aria-label", playing ? "Pause" : "Play");
    bar.querySelector(".ls-play").innerHTML = playing ? PAUSE : PLAY;
    dock.querySelector(".ls-prog i").style.width = `${(i / Math.max(1, blocks.length)) * 100}%`;
    dock.querySelector(".ls-sec").textContent = sectionOf(i);
    blocks.forEach((b, k) => b.classList.toggle("ls-on", playing && k === i));
    bar.querySelector(".ls-voice span").textContent = `${VOICES[voiceIdx][0]}, ${VOICES[voiceIdx][1]}`;
    dock.querySelector(".ls-vsel").value = voiceIdx;
    dock.querySelectorAll(".ls-speeds button").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.s === speed)));
  }
  function speak() {
    const tok = ++token;
    synth.cancel();
    if (i >= blocks.length) { playing = false; i = 0; ui(); return; }
    const u = new SpeechSynthesisUtterance(blocks[i].textContent.replace(/[“”]/g, ""));
    u.rate = speed; u.voice = sysVoice(voiceIdx);
    u.onend = () => { if (tok !== token || !playing) return; i++; speak(); };
    synth.speak(u);
    const el = blocks[i], r = el.getBoundingClientRect();
    if (r.top < 90 || r.bottom > innerHeight - 140) scrollTo({ top: scrollY + r.top - innerHeight / 3, behavior: "smooth" });
    ui();
  }
  // the docked player spans exactly the article column (between its blueprint rails)
  const main = document.querySelector(".cs-main");
  const fit = () => { if (!main) return; const r = main.getBoundingClientRect(); dock.style.left = r.left + 16 + "px"; dock.style.width = r.width - 32 + "px"; };
  addEventListener("resize", fit); fit();
  function play() { fit(); if (!blocks.length) collect(); playing = true; dock.classList.add("on"); document.body.classList.add("ls-open"); speak(); }
  function pause() { playing = false; token++; synth.cancel(); ui(); }
  const toggle = () => (playing ? pause() : play());
  const jump = (dir) => { // previous / next section heading
    let j = i + dir;
    while (j > 0 && j < blocks.length && blocks[j].tagName !== "H2") j += dir;
    i = Math.max(0, Math.min(blocks.length - 1, j)); if (playing) speak(); else ui();
  };
  bar.querySelector(".ls-play").addEventListener("click", toggle);
  dock.querySelector(".ls-pp").addEventListener("click", toggle);
  dock.querySelector(".ls-prev").addEventListener("click", () => jump(-1));
  dock.querySelector(".ls-next").addEventListener("click", () => jump(1));
  dock.querySelector(".ls-speeds").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; speed = +b.dataset.s; if (playing) speak(); else ui(); });
  const setVoice = (k) => { voiceIdx = k; if (playing) speak(); else ui(); };
  dock.querySelector(".ls-vsel").addEventListener("change", (e) => setVoice(+e.target.value));
  const menu = bar.querySelector(".ls-menu");
  bar.querySelector(".ls-voice").addEventListener("click", () => (menu.hidden = !menu.hidden));
  menu.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; menu.hidden = true; setVoice(+b.dataset.v); });
  document.addEventListener("click", (e) => { if (!bar.contains(e.target)) menu.hidden = true; });
  dock.querySelector(".ls-x").addEventListener("click", () => { pause(); dock.classList.remove("on"); document.body.classList.remove("ls-open"); blocks.forEach((b) => b.classList.remove("ls-on")); });
  // clicking a paragraph while the player is open jumps there
  body.addEventListener("click", (e) => { if (!dock.classList.contains("on")) return; const el = e.target.closest("h2, p, li, blockquote"); if (!el) return; collect(); const k = blocks.indexOf(el); if (k >= 0) { i = k; if (playing) speak(); else ui(); } });
  addEventListener("beforeunload", () => synth.cancel());
})();
