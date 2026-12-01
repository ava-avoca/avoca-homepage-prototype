/* Two-step demo form (closing CTA, and any copy of it such as the compare hero) — prototype, nothing is submitted.
 * Mirrors /demo's DemoStepForm: left rule fills when the email field is focused/filled; step 2's fields stagger in;
 * right rule fills as each field gets a value. Every .cta-steps block runs on its own (scoped queries, no ids). */
document.querySelectorAll(".cta-steps").forEach((root) => {
  const s1 = root.querySelector(".cta-step1"), s2 = root.querySelector(".cta-step2"), email = s1?.querySelector('input[type="email"]');
  if (!s1 || !s2 || !email) return;
  const [segL, segR] = root.querySelectorAll(".cta-seg i"), title = root.querySelector(".cta-title"), err = root.querySelector(".cta-err");
  const fields = [...s2.querySelectorAll("input, select")];
  const setL = () => segL && (segL.style.width = root.dataset.step === "2" || document.activeElement === email || email.value ? "100%" : "0%");
  email.addEventListener("focus", setL); email.addEventListener("blur", setL); email.addEventListener("input", setL);
  const swapTitle = (t) => { if (!title) return; title.classList.add("out"); setTimeout(() => { title.textContent = t; title.classList.remove("out"); }, 220); };
  s1.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) { if (err) err.hidden = false; email.focus(); return; }
    if (err) err.hidden = true;
    root.dataset.step = "2"; setL();
    swapTitle("Tell us about yourself");
    s1.hidden = true; s2.hidden = false; s2.classList.add("entering");
  });
  const fill = () => {
    const n = fields.filter((f) => f.value.trim()).length;
    if (segR) segR.style.width = (n / fields.length) * 100 + "%";
    fields.forEach((f) => f.closest(".cta-f")?.classList.toggle("has", !!f.value));
  };
  fields.forEach((f) => { f.addEventListener("input", fill); f.addEventListener("change", fill); });
  s2.addEventListener("submit", (e) => {
    e.preventDefault();
    s2.hidden = true; root.querySelector(".cta-done").hidden = false; if (segR) segR.style.width = "100%";
  });
});

/* Hero: step 2 opens out of the same email box (one form, two steps). A valid work email + Book a Demo → the box
 * grows downward to reveal the rest of the fields, the pillar tabs step aside, and the carousel finishes its current
 * stage then holds. */
(() => {
  const f = document.getElementById("heroEmailForm"), wrap = document.getElementById("heroStep2");
  if (!f || !wrap) return;
  const email = f.querySelector('input[type="email"]'), s2 = wrap.querySelector("#heroStep2Form");
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    if (f.classList.contains("open")) {          // step 2 submit
      // submitted: form leaves, pillar tabs come back; the carousel stays paused on its current stage
      f.classList.add("sent");
      document.querySelector(".hero").classList.remove("demo-open");
      setTimeout(() => (f.style.display = "none"), 500);
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) { f.classList.remove("shake"); void f.offsetWidth; f.classList.add("shake"); email.focus(); return; }
    window.avocaHeroHold = true;
    document.querySelector(".hero").classList.add("demo-open");
    // widen the box a little as it becomes step 2
    if (!matchMedia("(max-width: 760px)").matches) { f.style.width = f.offsetWidth + "px"; void f.offsetWidth; f.style.width = f.offsetWidth + 64 + "px"; }
    f.classList.add("open"); s2.classList.add("entering");
  });
  // back: fold step 2 away, bring the email row and the pillar tabs back, let the carousel carry on
  f.querySelector(".hs2-back").addEventListener("click", () => {
    f.classList.remove("open", "opened"); s2.classList.remove("entering");
    f.style.width = f.offsetWidth + "px"; void f.offsetWidth; f.style.width = f.offsetWidth - 64 + "px";
    setTimeout(() => (f.style.width = ""), 650);
    document.querySelector(".hero").classList.remove("demo-open");
    window.avocaHeroHold = false;
    if (window.avocaHeroPending) { const p = window.avocaHeroPending; window.avocaHeroPending = null; p(); }
    setTimeout(() => email.focus({ preventScroll: true }), 300);
  });
})();

const AVOCA_INDUSTRY_ICONS = {"HVAC": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M233,135a60,60,0,0,0-89.62-35.45l16.39-65.44a8,8,0,0,0-3.45-8.68A60,60,0,1,0,95.69,128.91L30.82,147.44a8,8,0,0,0-5.8,7.32,60,60,0,0,0,44.42,60.66,60.52,60.52,0,0,0,15.62,2.07,60.07,60.07,0,0,0,59.88-62l48.48,46.92a8,8,0,0,0,9.25,1.35A60,60,0,0,0,233,135Zm-121-7a16,16,0,1,1,16,16A16,16,0,0,1,112,128ZM80,76a44,44,0,0,1,62.75-39.82L127.77,96A32,32,0,0,0,99.85,112.8,43.85,43.85,0,0,1,80,76Zm27,119.57a44,44,0,0,1-65.86-34.43l59.31-16.94A32,32,0,0,0,128,160l.91,0A43.82,43.82,0,0,1,107,195.57Zm106.17-23a43.92,43.92,0,0,1-13,14.14l-44.32-42.89a31.91,31.91,0,0,0-.59-32.57,44,44,0,0,1,57.91,61.32Z\"/></svg>", "Plumbing": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M226.76,69a8,8,0,0,0-12.84-2.88l-40.3,37.19-17.23-3.7-3.7-17.23,37.19-40.3A8,8,0,0,0,187,29.24,72,72,0,0,0,88,96,72.34,72.34,0,0,0,94,124.94L33.79,177c-.15.12-.29.26-.43.39a32,32,0,0,0,45.26,45.26c.13-.13.27-.28.39-.42L131.06,162A72,72,0,0,0,232,96,71.56,71.56,0,0,0,226.76,69ZM160,152a56.14,56.14,0,0,1-27.07-7,8,8,0,0,0-9.92,1.77L67.11,211.51a16,16,0,0,1-22.62-22.62L109.18,133a8,8,0,0,0,1.77-9.93,56,56,0,0,1,58.36-82.31l-31.2,33.81a8,8,0,0,0-1.94,7.1L141.83,108a8,8,0,0,0,6.14,6.14l26.35,5.66a8,8,0,0,0,7.1-1.94l33.81-31.2A56.06,56.06,0,0,1,160,152Z\"/></svg>", "Electrical": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/></svg>", "Roofing": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z\"/></svg>", "Pest Control": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M144,92a12,12,0,1,1,12,12A12,12,0,0,1,144,92ZM100,80a12,12,0,1,0,12,12A12,12,0,0,0,100,80Zm116,64A87.76,87.76,0,0,1,213,167l22.24,9.72A8,8,0,0,1,232,192a7.89,7.89,0,0,1-3.2-.67L207.38,182a88,88,0,0,1-158.76,0L27.2,191.33A7.89,7.89,0,0,1,24,192a8,8,0,0,1-3.2-15.33L43,167A87.76,87.76,0,0,1,40,144v-8H16a8,8,0,0,1,0-16H40v-8a87.76,87.76,0,0,1,3-23L20.8,79.33a8,8,0,1,1,6.4-14.66L48.62,74a88,88,0,0,1,158.76,0l21.42-9.36a8,8,0,0,1,6.4,14.66L213,89.05a87.76,87.76,0,0,1,3,23v8h24a8,8,0,0,1,0,16H216ZM56,120H200v-8a72,72,0,0,0-144,0Zm64,95.54V136H56v8A72.08,72.08,0,0,0,120,215.54ZM200,144v-8H136v79.54A72.08,72.08,0,0,0,200,144Z\"/></svg>", "Restoration": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M224,152V136a96.37,96.37,0,0,0-64-90.51V40a16,16,0,0,0-16-16H112A16,16,0,0,0,96,40v5.49A96.37,96.37,0,0,0,32,136v16a16,16,0,0,0-16,16v24a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V168A16,16,0,0,0,224,152Zm-16-16v16H160V62.67A80.36,80.36,0,0,1,208,136ZM144,40V152H112V40ZM48,136A80.36,80.36,0,0,1,96,62.67V152H48Zm176,56H32V168H224v24Z\"/></svg>", "Garage Doors & Access": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M240,192h-8V98.67a16,16,0,0,0-7.12-13.31l-88-58.67a16,16,0,0,0-17.75,0l-88,58.67A16,16,0,0,0,24,98.67V192H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM40,98.67,128,40l88,58.66V192H192V136a8,8,0,0,0-8-8H72a8,8,0,0,0-8,8v56H40ZM176,144v16H136V144Zm-56,16H80V144h40ZM80,176h40v16H80Zm56,0h40v16H136Z\"/></svg>", "Energy (Oil & Gas)": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M183.89,153.34a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68ZM216,144a88,88,0,0,1-176,0c0-27.92,11-56.47,32.66-84.85a8,8,0,0,1,11.93-.89l24.12,23.41,22-60.41a8,8,0,0,1,12.63-3.41C165.21,36,216,84.55,216,144Zm-16,0c0-46.09-35.79-85.92-58.21-106.33L119.52,98.74a8,8,0,0,1-13.09,3L80.06,76.16C64.09,99.21,56,122,56,144a72,72,0,0,0,144,0Z\"/></svg>", "Auto": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M240,104H229.2L201.42,41.5A16,16,0,0,0,186.8,32H69.2a16,16,0,0,0-14.62,9.5L26.8,104H16a8,8,0,0,0,0,16h8v80a16,16,0,0,0,16,16H64a16,16,0,0,0,16-16V184h96v16a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V120h8a8,8,0,0,0,0-16ZM69.2,48H186.8l24.89,56H44.31ZM64,200H40V184H64Zm128,0V184h24v16Zm24-32H40V120H216ZM56,144a8,8,0,0,1,8-8H80a8,8,0,0,1,0,16H64A8,8,0,0,1,56,144Zm112,0a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H176A8,8,0,0,1,168,144Z\"/></svg>", "Home Services (General)": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M251.34,112,183.88,44.08a96.1,96.1,0,0,0-135.77,0l-.09.09L34.25,58.4A8,8,0,0,0,45.74,69.53L59.47,55.35a79.92,79.92,0,0,1,18.71-13.9L124.68,88l-96,96a16,16,0,0,0,0,22.63l20.69,20.69a16,16,0,0,0,22.63,0l96-96,14.34,14.34h0L200,163.3a16,16,0,0,0,22.63,0l28.69-28.69A16,16,0,0,0,251.34,112ZM60.68,216,40,195.31l68-68L128.68,148ZM162.34,114.32,140,136.67,119.31,116l22.35-22.35a8,8,0,0,0,0-11.32L94.32,35a80,80,0,0,1,78.23,20.41l44.22,44.51L188,128.66l-14.34-14.34A8,8,0,0,0,162.34,114.32Zm49,37.66-12-12L228,111.25l12,12Z\"/></svg>", "Other": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm12-88a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm44,0a12,12,0,1,1-12-12A12,12,0,0,1,184,128Zm-88,0a12,12,0,1,1-12-12A12,12,0,0,1,96,128Z\"/></svg>"};
/* Custom dropdowns for every .cta-f <select> (hero + closing form). The native select stays (hidden) as the value store,
 * so the forms' progress/validation code keeps working via its change events. */
(() => {
  const CHEV = '<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  let openDd = null;
  const close = (dd) => { if (!dd) return; dd.classList.remove("open", "up");
    const l = dd._list; if (l) { l.classList.remove("show"); setTimeout(() => { if (!dd.classList.contains("open")) dd.appendChild(l); }, 220); } dd.querySelector(".dd-btn").setAttribute("aria-expanded", "false"); if (openDd === dd) openDd = null; };
  document.querySelectorAll(".cta-f select").forEach((sel) => {
    const field = sel.closest(".cta-f"), ph = sel.options[0].textContent;
    const opts = [...sel.options].slice(1).map((o) => o.textContent);
    field.querySelectorAll(":scope > svg").forEach((s) => s.remove());
    // the field is a <label>; turn it into a plain div so clicks don't bounce focus to the hidden select
    const box = document.createElement("div"); box.className = field.className + " dd";
    field.replaceWith(box); box.appendChild(sel);
    box.insertAdjacentHTML("beforeend", `<button type="button" class="dd-btn" aria-haspopup="listbox" aria-expanded="false"><span class="dd-lab">${ph}</span><span class="dd-val"></span>${CHEV}</button>` +
      `<div class="dd-list" role="listbox">${opts.length > 5 ? `<div class="dd-search"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 11l3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><input type="text" placeholder="Search" aria-label="Search options"></div>` : ""}<div class="dd-none" hidden>No matches</div>${opts.map((o, i) => `<div class="dd-opt" role="option" data-i="${i}">${AVOCA_INDUSTRY_ICONS[o] ? `<i class="dd-ic">${AVOCA_INDUSTRY_ICONS[o]}</i>` : ""}<span>${o}</span></div>`).join("")}</div>`);
    const btn = box.querySelector(".dd-btn"), list = box.querySelector(".dd-list"), items = [...list.querySelectorAll(".dd-opt")], val = box.querySelector(".dd-val");
    const q = list.querySelector(".dd-search input"), none = list.querySelector(".dd-none");
    const visible = () => items.filter((it) => !it.hidden);
    box._list = list; list.classList.add("dd-float");
    let act = -1;
    const setAct = (i, kb) => { act = i; items.forEach((it, j) => it.classList.toggle("act", j === i)); if (kb && items[i]) items[i].scrollIntoView({ block: "nearest" }); };
    const moveAct = (d) => { const v = visible(); if (!v.length) return; const k = v.indexOf(items[act]); setAct(+v[(k + d + v.length) % v.length].dataset.i, true); };
    const filter = () => {
      const t = q.value.trim().toLowerCase();
      items.forEach((it) => (it.hidden = !!t && !opts[+it.dataset.i].toLowerCase().includes(t)));
      none.hidden = visible().length > 0;
      const v = visible(); if (v.length && (!items[act] || items[act].hidden)) setAct(+v[0].dataset.i, true);
    };
    if (q) {
      q.addEventListener("input", filter);
      q.addEventListener("keydown", (e) => {
        if (["ArrowDown", "ArrowUp"].includes(e.key)) { e.preventDefault(); moveAct(e.key === "ArrowDown" ? 1 : -1); }
        else if (e.key === "Enter") { e.preventDefault(); if (items[act] && !items[act].hidden) choose(act); }
        else if (e.key === "Escape") { close(box); btn.focus(); }
        else if (e.key === "Tab") close(box);
      });
    }
    const choose = (i) => {
      sel.value = opts[i]; val.innerHTML = (AVOCA_INDUSTRY_ICONS[opts[i]] ? `<i class="dd-ic">${AVOCA_INDUSTRY_ICONS[opts[i]]}</i>` : "") + `<span>${opts[i]}</span>`; box.classList.add("has");
      items.forEach((it, j) => it.setAttribute("aria-selected", j === i));
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      close(box); btn.focus();
    };
    const open = () => {
      if (openDd && openDd !== box) close(openDd);
      box.classList.add("open"); btn.setAttribute("aria-expanded", "true"); openDd = box;
      const r = box.getBoundingClientRect();
      document.body.appendChild(list);
      Object.assign(list.style, { left: r.left - 1 + "px", top: r.bottom + 6 + "px", width: r.width + 2 + "px" });
      requestAnimationFrame(() => list.classList.add("show"));
      if (q) { q.value = ""; filter(); setTimeout(() => q.focus({ preventScroll: true }), 30); }
      setAct(Math.max(0, opts.indexOf(sel.value)), true);
    };
    btn.addEventListener("click", (e) => { e.preventDefault(); box.classList.contains("open") ? close(box) : open(); });
    list.addEventListener("mousedown", (e) => { if (!e.target.closest(".dd-search")) e.preventDefault(); }); // keep focus (no blur flicker), except in search
    items.forEach((it, i) => { it.addEventListener("click", () => choose(i)); it.addEventListener("mousemove", () => act !== i && setAct(i)); });
    btn.addEventListener("keydown", (e) => {
      const isOpen = box.classList.contains("open");
      if (["ArrowDown", "ArrowUp"].includes(e.key)) { e.preventDefault(); if (!isOpen) return open(); moveAct(e.key === "ArrowDown" ? 1 : -1); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); isOpen && act >= 0 ? choose(act) : open(); }
      else if (e.key === "Escape") { close(box); }
      else if (e.key === "Tab") close(box);
    });
  });
  document.addEventListener("mousedown", (e) => { if (openDd && !openDd.contains(e.target) && !openDd._list.contains(e.target)) close(openDd); });
  addEventListener("scroll", () => openDd && close(openDd), { passive: true });
  addEventListener("resize", () => openDd && close(openDd));
  // once the hero box has finished growing, let lists escape its clip
  const hf = document.getElementById("heroEmailForm");
  if (hf) new MutationObserver(() => { if (hf.classList.contains("open") && !hf.classList.contains("opened") && !hf._opT) hf._opT = setTimeout(() => { hf._opT = 0; if (hf.classList.contains("open")) hf.classList.add("opened"); }, 650); }).observe(hf, { attributes: true, attributeFilter: ["class"] });
})();

/* Floating labels for the text inputs in both forms (closing email, Phone, Company name): the placeholder becomes a
 * label that lifts into a small header on focus / when filled — same behaviour as the hero's Work Email. */
(() => {
  document.querySelectorAll(".cta-email input, .cta-f input").forEach((inp) => {
    if (inp.closest(".dd-search")) return; // dropdown search keeps a plain placeholder
    const wrap = inp.parentElement, text = inp.getAttribute("placeholder");
    if (!text || text === " ") return;
    inp.setAttribute("placeholder", " ");
    if (!inp.getAttribute("aria-label")) inp.setAttribute("aria-label", text);
    wrap.classList.add("fl-wrap");
    const lab = document.createElement("span"); lab.className = "fl-lab"; lab.textContent = text;
    inp.after(lab);
  });
})();
