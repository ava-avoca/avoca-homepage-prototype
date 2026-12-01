/* Talk to AI (talk.html): pick a voice, add your info, receive a call. Same three steps as /try-avoca on the current site,
 * with its live voices + form fields (data/talk.js from Sanity). The call itself is placed by the current site's
 * Speed-to-Lead API, which this static prototype can't reach, so step 3 says so and links to the live page. */
(() => {
  const D = window.AVOCA_TALK; const panel = document.getElementById("tkPanel");
  if (!D || !panel) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const img = (u, w) => (u ? `${u}?w=${w}&auto=format` : "");
  const PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.8v10.4L13 8z" fill="currentColor"/></svg>';
  const PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.8h2.8v10.4H4zM9.2 2.8H12v10.4H9.2z" fill="currentColor"/></svg>';
  const voices = D.voices || [];
  let vi = Math.max(0, voices.findIndex((v) => v.slug === "erin")); // Erin first, as on the current site
  const st = { step: 1, info: {} };
  const audio = new Audio(); audio.preload = "none";
  const stopAudio = () => { audio.pause(); panel.querySelector(".tk-play")?.classList.remove("on"); const b = panel.querySelector(".tk-play"); if (b) b.querySelector(".tk-pi").innerHTML = PLAY; };
  audio.addEventListener("ended", stopAudio);

  // ---- step list on the left ----
  const stepsEl = document.getElementById("tkSteps");
  const markSteps = () => stepsEl.querySelectorAll(".tk-step").forEach((li) => {
    const n = +li.dataset.step;
    li.classList.toggle("on", n === st.step); li.classList.toggle("done", n < st.step);
    li.setAttribute("aria-current", n === st.step ? "step" : "false");
  });
  stepsEl.addEventListener("click", (e) => { const li = e.target.closest(".tk-step.done"); if (li) go(+li.dataset.step); });

  // ---- 1. voice picker: big card in the middle, the other voices either side ----
  function voiceStep() {
    const n = voices.length, v = voices[vi];
    const side = (k) => { const s = voices[(vi + k + n) % n]; return `<button type="button" class="tk-side tk-side-${k < 0 ? "l" : "r"}" data-k="${k}" aria-label="Show ${esc(s.name)}"><span class="tk-side-img"><img src="${img(s.img, 360)}" alt=""></span><span>${esc(s.name)}</span></button>`; };
    return `<div class="tk-voices">
      ${n > 1 ? side(-1) : ""}
      <article class="tk-card tk-vcard">
        <div class="tk-vimg"><img src="${img(v.img, 900)}" alt="${esc(v.name)}"></div>
        <div class="tk-vbody">
          <h2>${esc(v.name)}</h2><p>${esc(v.blurb)}</p>
          <button type="button" class="tk-play"${v.audio ? "" : " disabled"}><span class="tk-pi">${PLAY}</span>Listen to ${esc(v.name)}</button>
          <button type="button" class="btn tk-go" data-variant="square-fill" data-tone="navy" data-size="lg">Select Voice</button>
        </div>
      </article>
      ${n > 2 ? side(1) : ""}
    </div>`;
  }
  // ---- 2. your info: the same fields, order and options as the current form ----
  const FREE = /@(gmail|yahoo|hotmail|outlook|aol|icloud|me|live|msn|proton(mail)?|gmx|yandex|mail)\./i;
  function infoStep() {
    const v = voices[vi];
    const f = (D.fields || []).map((x) => {
      const half = ["firstname", "lastname"].includes(x.fieldId) ? " half" : "";
      const ctl = x.fieldType === "select"
        ? `<select name="${esc(x.fieldId)}" required><option value="" selected disabled hidden>${esc(x.name)}</option>${(x.options || []).map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join("")}</select>`
        : `<input name="${esc(x.fieldId)}" type="${x.fieldType === "tel" ? "tel" : x.fieldType === "email" ? "email" : "text"}" placeholder="${esc(x.placeholder || x.name)}" aria-label="${esc(x.name)}" autocomplete="${{ firstname: "given-name", lastname: "family-name", email: "email", phone: "tel", name: "organization" }[x.fieldId] || "off"}" value="${esc(st.info[x.fieldId] || "")}" required>`;
      return `<label class="tk-f${half}${x.fieldType === "select" ? " sel" : ""}">${ctl}</label>`;
    }).join("");
    return `<article class="tk-card tk-form">
      <div class="tk-fhead"><span class="tk-mini"><img src="${img(v.img, 120)}" alt=""></span><div><b>${esc(v.name)} will call you</b><span>Tell us where to reach you.</span></div></div>
      <form novalidate><div class="tk-fields">${f}</div>
        <p class="tk-err" hidden></p>
        <div class="tk-actions"><button type="button" class="tk-back">Back</button><button type="submit" class="btn" data-variant="square-fill" data-tone="navy" data-size="lg">Call Me</button></div>
      </form>
    </article>`;
  }
  // ---- 3. receive a call: what to ask while it rings ----
  const QUESTIONS = ["My AC is only blowing out cold air. Can you help me understand what's going on?", "I need an emergency repair tonight. How soon can someone come out?",
    "What does a typical service call cost?", "Do you offer annual maintenance plans?", "Can you give me a quote for installing a new heat pump?", "My thermostat keeps resetting itself. Is that a bigger problem?"];
  function callStep() {
    const v = voices[vi];
    return `<article class="tk-card tk-call">
      <div class="tk-ring"><span class="tk-mini"><img src="${img(v.img, 120)}" alt=""></span><i></i><i></i></div>
      <h2>We will be calling you shortly</h2>
      <p class="tk-callto">${esc(v.name)} will ring ${esc(st.info.phone || "your phone")}. Turn off Do Not Disturb.</p>
      <div class="tk-ask"><span class="tk-eb">Ask anything, like</span><p id="tkQ">“${esc(QUESTIONS[0])}”</p></div>
      <p class="tk-note">Prototype: calls are placed from the live page, <a href="https://www.avoca.ai/try-avoca">avoca.ai/try-avoca</a>.</p>
      <button type="button" class="tk-back">Start over</button>
    </article>`;
  }

  let qTimer = 0;
  function go(step) {
    stopAudio(); clearInterval(qTimer);
    st.step = step; markSteps();
    panel.classList.add("swap");
    setTimeout(() => {
      panel.innerHTML = step === 1 ? voiceStep() : step === 2 ? infoStep() : callStep();
      panel.dataset.step = step; panel.classList.remove("swap");
      wire(step);
    }, panel.children.length ? 180 : 0);
  }
  function wire(step) {
    if (step === 1) {
      panel.querySelectorAll(".tk-side").forEach((b) => b.addEventListener("click", () => { vi = (vi + +b.dataset.k + voices.length) % voices.length; go(1); }));
      const play = panel.querySelector(".tk-play");
      play.addEventListener("click", () => {
        if (!audio.paused) return stopAudio();
        audio.src = voices[vi].audio; audio.play().catch(() => {});
        play.classList.add("on"); play.querySelector(".tk-pi").innerHTML = PAUSE;
      });
      panel.querySelector(".tk-go").addEventListener("click", () => go(2));
    }
    if (step === 2) {
      const form = panel.querySelector("form"), err = panel.querySelector(".tk-err");
      panel.querySelector(".tk-back").addEventListener("click", () => go(1));
      form.addEventListener("input", (e) => { if (e.target.name) st.info[e.target.name] = e.target.value; });
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const els = [...form.elements].filter((x) => x.name);
        els.forEach((x) => (st.info[x.name] = x.value.trim()));
        const empty = els.filter((x) => !x.value.trim());
        els.forEach((x) => x.closest(".tk-f").classList.toggle("bad", empty.includes(x)));
        let msg = empty.length ? "Please complete all fields." : "";
        if (!msg && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(st.info.email || "")) msg = "Add a valid email address.";
        else if (!msg && FREE.test(st.info.email)) msg = "Please use your work email address.";
        else if (!msg && (st.info.phone || "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "").length !== 10) msg = "Add a US or Canadian phone number.";
        err.textContent = msg; err.hidden = !msg;
        if (!msg) go(3);
      });
      panel.querySelector("input")?.focus({ preventScroll: true });
    }
    if (step === 3) {
      panel.querySelector(".tk-back").addEventListener("click", () => { st.info = {}; go(1); });
      let q = 0; const el = document.getElementById("tkQ");
      qTimer = setInterval(() => { q = (q + 1) % QUESTIONS.length; el.classList.add("out"); setTimeout(() => { el.textContent = `“${QUESTIONS[q]}”`; el.classList.remove("out"); }, 250); }, 3600);
    }
  }
  go(1);
})();
