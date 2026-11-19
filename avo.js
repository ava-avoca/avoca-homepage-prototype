/* "Avo at the centre" section (replaces the rings; old rings kept behind the Platform toggle / ?rings=old).
 * Planhat-style: circle of Avoca products on the left, copy on the right. Scroll-jacked:
 *  step 0  tools scattered ("Jobs slip between tools") → step 1  they snap onto the circle around Avo
 *  → then scrolling walks the active product round the circle; the detail block on the right follows. */
(() => {
  const sec = document.getElementById("avo");
  if (!sec) return;
  const ICONS = {"responder": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M201.89,54.66A103.43,103.43,0,0,0,128.79,24H128A104,104,0,0,0,24,128v56a24,24,0,0,0,24,24H64a24,24,0,0,0,24-24V144a24,24,0,0,0-24-24H40.36A88.12,88.12,0,0,1,190.54,65.93,87.39,87.39,0,0,1,215.65,120H192a24,24,0,0,0-24,24v40a24,24,0,0,0,24,24h24a24,24,0,0,1-24,24H136a8,8,0,0,0,0,16h56a40,40,0,0,0,40-40V128A103.41,103.41,0,0,0,201.89,54.66ZM64,136a8,8,0,0,1,8,8v40a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V136Zm128,56a8,8,0,0,1-8-8V144a8,8,0,0,1,8-8h24v56Z\"/></svg>", "speed": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/></svg>", "scheduler": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-38.34-85.66a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L116,164.69l42.34-42.35A8,8,0,0,1,169.66,122.34Z\"/></svg>", "outbound": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M248,120a48.05,48.05,0,0,0-48-48H160.2c-2.91-.17-53.62-3.74-101.91-44.24A16,16,0,0,0,32,40V200a16,16,0,0,0,26.29,12.25c37.77-31.68,77-40.76,93.71-43.3v31.72A16,16,0,0,0,159.12,214l11,7.33A16,16,0,0,0,194.5,212l11.77-44.36A48.07,48.07,0,0,0,248,120ZM48,199.93V40h0c42.81,35.91,86.63,45,104,47.24v65.48C134.65,155,90.84,164.07,48,199.93Zm131,8,0,.11-11-7.33V168h21.6ZM200,152H168V88h32a32,32,0,1,1,0,64Z\"/></svg>", "coach": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M251.76,88.94l-120-64a8,8,0,0,0-7.52,0l-120,64a8,8,0,0,0,0,14.12L32,117.87v48.42a15.91,15.91,0,0,0,4.06,10.65C49.16,191.53,78.51,216,128,216a130,130,0,0,0,48-8.76V240a8,8,0,0,0,16,0V199.51a115.63,115.63,0,0,0,27.94-22.57A15.91,15.91,0,0,0,224,166.29V117.87l27.76-14.81a8,8,0,0,0,0-14.12ZM128,200c-43.27,0-68.72-21.14-80-33.71V126.4l76.24,40.66a8,8,0,0,0,7.52,0L176,143.47v46.34C163.4,195.69,147.52,200,128,200Zm80-33.75a97.83,97.83,0,0,1-16,14.25V134.93l16-8.53ZM188,118.94l-.22-.13-56-29.87a8,8,0,0,0-7.52,14.12L171,128l-43,22.93L25,96,128,41.07,231,96Z\"/></svg>", "attract": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M207,50.25A87.46,87.46,0,0,0,144.6,24h-.33A87.48,87.48,0,0,0,82,49.81L20.61,112a16,16,0,0,0,.06,22.56l28.66,28.66a15.92,15.92,0,0,0,11.32,4.69h.09a16,16,0,0,0,11.36-4.82L133,100.69a16.08,16.08,0,0,1,22.41-.21,15.6,15.6,0,0,1,4.73,11.19,16.89,16.89,0,0,1-4.85,12L93,183.88a16,16,0,0,0-.17,22.79l28.66,28.66a16.06,16.06,0,0,0,22.52.12L205.81,175C240.26,140.5,240.79,84.56,207,50.25ZM60.65,151.89,32,123.24,55.8,99.12l28.52,28.52ZM132.79,224l-28.68-28.65,24.38-23.57L157,200.32Zm61.76-60.44-26.11,25.54L140,160.68l26.44-25.57.1-.09a33,33,0,0,0,9.57-23.5A31.44,31.44,0,0,0,166.47,89a32.2,32.2,0,0,0-44.9.5L95.49,116.18,67,87.74,93.35,61.09A71.51,71.51,0,0,1,144.27,40h.27a71.55,71.55,0,0,1,51.05,21.48C223.25,89.55,222.75,135.38,194.55,163.58Z\"/></svg>", "avo": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M197.58,129.06,146,110l-19-51.62a15.92,15.92,0,0,0-29.88,0L78,110l-51.62,19a15.92,15.92,0,0,0,0,29.88L78,178l19,51.62a15.92,15.92,0,0,0,29.88,0L146,178l51.62-19a15.92,15.92,0,0,0,0-29.88ZM137,164.22a8,8,0,0,0-4.74,4.74L112,223.85,91.78,169A8,8,0,0,0,87,164.22L32.15,144,87,123.78A8,8,0,0,0,91.78,119L112,64.15,132.22,119a8,8,0,0,0,4.74,4.74L191.85,144ZM144,40a8,8,0,0,1,8-8h16V16a8,8,0,0,1,16,0V32h16a8,8,0,0,1,0,16H184V64a8,8,0,0,1-16,0V48H152A8,8,0,0,1,144,40ZM248,88a8,8,0,0,1-8,8h-8v8a8,8,0,0,1-16,0V96h-8a8,8,0,0,1,0-16h8V72a8,8,0,0,1,16,0v8h8A8,8,0,0,1,248,88Z\"/></svg>"};
  const NODES = [
    ["responder", "AI CSR", "#0072CE", "Answers every call, day or night, and books the job while the customer is still on the line."],
    ["speed", "Speed to Lead", "#0B4A9E", "Reaches every new lead in seconds, from Google, Angi, Thumbtack or your own website."],
    ["scheduler", "Simple Scheduler", "#0072CE", "Lets customers book themselves, straight onto your board with the right tech and time."],
    ["outbound", "Outbound", "#0D204F", "Fills open capacity with rehash, maintenance and membership campaigns by text, call and mail."],
    ["coach", "Coach", "#0B4A9E", "Scores every call and shows each CSR exactly what to change to book more."],
    ["attract", "Attract", "#0B4A9E", "Brings in new demand from search and direct mail before customers go looking elsewhere."],
  ];
  // scattered "before" positions (fractions of the radius, relative to the circle centre)
  const SCATTER = [[-0.55, -0.42], [0.18, -0.62], [0.62, -0.05], [0.12, 0.5], [-0.38, 0.28], [-0.82, 0.12]];
  const N = NODES.length;
  // Avo card per product: what the agent would surface for you right now (first row = its pick)
  const AVO = [
    ["14 calls answered overnight", [["responder", "Booked while you slept", "9"], ["scheduler", "Callbacks scheduled", "3"], ["coach", "Sent to the on-call tech", "2"]]],
    ["5 new leads in the last hour", [["speed", "Reached in under 60 seconds", "5"], ["responder", "Qualified on the phone", "4"], ["scheduler", "Booked onto the board", "3"]]],
    ["Tomorrow\u2019s board is filling up", [["scheduler", "Self-booked online", "7"], ["responder", "Booked by phone", "12"], ["outbound", "Open slots left", "3"]]],
    ["Your board is looking thin", [["outbound", "Rehash campaign", "5,203"], ["attract", "Upsell opportunities", "12,450"], ["speed", "Build a direct mail campaign", "8,293"]]],
    ["2 CSRs are booking less", [["coach", "Calls to review", "18"], ["responder", "Missed booking moments", "6"], ["scheduler", "Coaching sessions to set", "2"]]],
    ["Demand you can create", [["attract", "Water heater searches nearby", "+30%"], ["outbound", "Unsold estimates to mail", "212"], ["speed", "New leads this week", "48"]]],
  ];
  const scroller = sec.querySelector(".avo-scroll"), wheel = sec.querySelector(".avo-wheel"), copies = [...sec.querySelectorAll(".avo-copy")];
  const det = sec.querySelector(".avo-detail");
  wheel.insertAdjacentHTML("beforeend",
    `<svg class="avo-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49.6"/><circle class="avo-arc" cx="50" cy="50" r="49.6" pathLength="100"/></svg>
     <div class="avo-comet"></div>
     <div class="avo-core"><img class="avo-logo" src="assets/avoca-spin-navy.svg" alt="Avoca" width="72" height="72"></div>` +
    NODES.map(([k, name, c], i) => `<div class="avo-node" data-i="${i}" style="--c:${c}"><span class="avo-dot">${ICONS[k]}</span><span class="avo-lbl">${name}</span></div>`).join(""));
  const nodes = [...wheel.querySelectorAll(".avo-node")], arc = wheel.querySelector(".avo-arc");
  const ang = (i) => (i / N) * 2 * Math.PI - Math.PI / 2;
  let state = { formed: null, active: null };
  function place(formed) {
    nodes.forEach((n, i) => {
      const [x, y] = formed ? [Math.cos(ang(i)), Math.sin(ang(i))] : SCATTER[i];
      n.style.setProperty("--x", x); n.style.setProperty("--y", y);
      const right = formed ? Math.cos(ang(i)) > 0.2 : true, left = formed && Math.cos(ang(i)) < -0.2;
      n.classList.toggle("lbl-l", left); n.classList.toggle("lbl-c", formed && !left && !right);
    });
    wheel.classList.toggle("formed", formed);
    copies.forEach((c, j) => c.classList.toggle("on", j === (formed ? 1 : 0)));
  }
  function activate(a) {
    nodes.forEach((n, i) => n.classList.toggle("on", i === a));
    if (a == null) { det.classList.remove("on"); return; }
    det.classList.add("swap");
    setTimeout(() => {
      const [, name, c, d] = NODES[a];
      det.querySelector("h3").textContent = name; det.querySelector("p").textContent = d; det.style.setProperty("--c", c);
      const [t, rows] = AVO[a];
      det.querySelector(".avo-card").innerHTML = `<div class="avo-card-hd"><img src="assets/logo-navy.svg" width="22" height="21" alt=""><span>${t}</span></div>` +
        `<div class="avo-card-rows">${rows.map(([ic, l, n], k) => `<div class="avo-card-r${k ? "" : " pick"}"><span class="ic">${ICONS[ic]}</span><span class="l">${l}</span><span class="n">${n}</span></div>`).join("")}</div>`;
      det.classList.remove("swap"); det.classList.add("on");
    }, 300);
  }
  // no scroll-jacking: the tools gather onto the circle once the section is in view; hover a product to read about it
  let formedOnce = false;
  function setActive(a) {
    if (a === state.active) return;
    state.active = a; activate(a);
    arc.style.strokeDasharray = `${(a / N) * 100} 100`;
  }
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || formedOnce) return;
    formedOnce = true;
    setTimeout(() => { state.formed = true; place(true); setTimeout(() => setActive(0), 700); }, 700);
  }, { threshold: 0.55 }).observe(wheel);
  nodes.forEach((n, i) => n.addEventListener("mouseenter", () => { if (state.formed) setActive(i); }));
  // start already gathered (no scattered "tools" state)
  formedOnce = true; state.formed = true; place(true);
  // the comet sweeps the circle (one lap / 14s); each square lights up as the comet reaches it, and the detail follows.
  // hovering the circle pauses the sweep so you can read; leaving resumes it.
  const comet = wheel.querySelector(".avo-comet"), logo = wheel.querySelector(".avo-logo"), LAP = 24000;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let deg = 0, last = performance.now(), paused = false, seen = false, target = null;
  // hovering a square holds it and glides the line to it (shortest way round)
  nodes.forEach((n, i) => n.addEventListener("mouseenter", () => { target = (i * 360) / N; }));
  wheel.addEventListener("mouseenter", () => (paused = true));
  wheel.addEventListener("mouseleave", () => { paused = false; target = null; });
  let running = false;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !running) { running = true; last = performance.now(); requestAnimationFrame(tick); } }).observe(wheel);
  function tick(now) {
    if (!seen) { running = false; return; } // stop the loop while off screen (or hidden)
    if (paused && target != null) {
      if (deg !== target) { deg = target; comet.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: "ease-out" }); } // jump, fade in
    } else if (!paused && seen && !RM) deg = (deg + ((now - last) / LAP) * 360) % 360;
    last = now;
    comet.style.rotate = deg + "deg"; if (logo) logo.style.rotate = deg + "deg";
    const at = Math.floor((deg + 0.5) / (360 / N)) % N;
    if (!paused && at !== state.active) setActive(at);
    requestAnimationFrame(tick);
  }
  setActive(0);
})();
