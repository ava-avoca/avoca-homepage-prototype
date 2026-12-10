/* Customers CMS: home (customers.html) + story (customer.html?slug=…), rendered from Sanity data in data/customers.js
 * (project neepyjvo / production, `customer` docs that have a body + hero image). */
(() => {
  const ALL = (window.AVOCA_CUSTOMERS || []).map((c) => ({
    ...c,
    name: (c.title || "").split("|")[0].trim(),
    headline: (c.caseStudyTitle || c.title || "").trim(),
    products: (c.products || []).filter(Boolean),
  }));
  const esc = (s) => String(s || "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const img = (u, w) => (u ? `${u}${u.includes("?") ? "&" : "?"}w=${w}&auto=format` : "");
  const PRODUCT_NAME = { "Outbound Campaign": "Outbound", "Responder Hybrid": "Responder", "Human-in-the-loop": "Human in the Loop", WebChat: "Web Chat" };
  const pname = (p) => PRODUCT_NAME[p] || p;
  // company facts per customer (from each story) + the Avoca products it runs (Sanity field, plus any named in the story)
  const PH = (d) => `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  const I_BLD = PH("M240,208H224V96a16,16,0,0,0-16-16H144V32a16,16,0,0,0-24.88-13.32L39.12,72A16,16,0,0,0,32,85.34V208H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM208,96V208H144V96ZM48,85.34,128,32V208H48ZM112,112v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm-32,0v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm0,56v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Zm32,0v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Z");
  const I_TRADE = PH("M226.76,69a8,8,0,0,0-12.84-2.88l-40.3,37.19-17.23-3.7-3.7-17.23,37.19-40.3A8,8,0,0,0,187,29.24,72,72,0,0,0,88,96,72.34,72.34,0,0,0,94,124.94L33.79,177c-.15.12-.29.26-.43.39a32,32,0,0,0,45.26,45.26c.13-.13.27-.28.39-.42L131.06,162A72,72,0,0,0,232,96,71.56,71.56,0,0,0,226.76,69ZM160,152a56.14,56.14,0,0,1-27.07-7,8,8,0,0,0-9.92,1.77L67.11,211.51a16,16,0,0,1-22.62-22.62L109.18,133a8,8,0,0,0,1.77-9.93,56,56,0,0,1,58.36-82.31l-31.2,33.81a8,8,0,0,0-1.94,7.1L141.83,108a8,8,0,0,0,6.14,6.14l26.35,5.66a8,8,0,0,0,7.1-1.94l33.81-31.2A56.06,56.06,0,0,1,160,152Z");
  const I_PIN = PH("M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z");
  const I_PROD = PH("M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H40V56H216V200ZM176,88a48,48,0,0,1-96,0,8,8,0,0,1,16,0,32,32,0,0,0,64,0,8,8,0,0,1,16,0Z");
  const COMPANY = {
    "Brody Pennell": ["200+ employees", "HVAC", "Los Angeles, CA"],
    "Sila Services": ["40+ brands", "HVAC, Plumbing & Electrical", "Northeast, Mid-Atlantic & Midwest"],
    "GBI Pools": ["15 trucks", "Pools", "Ottawa, ON"],
    "Genz-Ryan": ["Single location", "HVAC, Plumbing & Electrical", "Burnsville, MN"],
    "Shipley Energy": ["Multi-division", "Energy & Fuel", "York, PA"],
    "Lodi Garage Door": ["3 markets", "Garage Door", "Phoenix, AZ"],
    "Viking Pest Control": ["Multi-state", "Pest Control", "NJ, PA, DE & MD"],
    "Milestone": ["Founded 2004", "HVAC, Plumbing & Electrical", "Dallas–Fort Worth, TX"],
    "HL Bowman": ["Full-service", "HVAC & Plumbing", "Pennsylvania"],
  };
  const MENTIONS = [["Responder", /Responder|AI CSR|voice agent/i], ["Coach", /\bCoach\b/], ["Speed to Lead", /Speed to Lead/i], ["Outbound", /Outbound/i],
    ["Simple Scheduler", /Simple Scheduler|web schedul/i], ["Web Chat", /Web Chat|\bchat\b/i], ["Human in the Loop", /Human[- ]in[- ]the[- ]Loop/i], ["Direct Mail", /Direct Mail/i], ["Attract", /Avoca Attract/i]];
  const P_ICONS = {"Responder": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M201.89,54.66A103.43,103.43,0,0,0,128.79,24H128A104,104,0,0,0,24,128v56a24,24,0,0,0,24,24H64a24,24,0,0,0,24-24V144a24,24,0,0,0-24-24H40.36A88.12,88.12,0,0,1,190.54,65.93,87.39,87.39,0,0,1,215.65,120H192a24,24,0,0,0-24,24v40a24,24,0,0,0,24,24h24a24,24,0,0,1-24,24H136a8,8,0,0,0,0,16h56a40,40,0,0,0,40-40V128A103.41,103.41,0,0,0,201.89,54.66ZM64,136a8,8,0,0,1,8,8v40a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V136Zm128,56a8,8,0,0,1-8-8V144a8,8,0,0,1,8-8h24v56Z\"/></svg>", "Speed to Lead": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/></svg>", "Simple Scheduler": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-38.34-85.66a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L116,164.69l42.34-42.35A8,8,0,0,1,169.66,122.34Z\"/></svg>", "Outbound": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M248,120a48.05,48.05,0,0,0-48-48H160.2c-2.91-.17-53.62-3.74-101.91-44.24A16,16,0,0,0,32,40V200a16,16,0,0,0,26.29,12.25c37.77-31.68,77-40.76,93.71-43.3v31.72A16,16,0,0,0,159.12,214l11,7.33A16,16,0,0,0,194.5,212l11.77-44.36A48.07,48.07,0,0,0,248,120ZM48,199.93V40h0c42.81,35.91,86.63,45,104,47.24v65.48C134.65,155,90.84,164.07,48,199.93Zm131,8,0,.11-11-7.33V168h21.6ZM200,152H168V88h32a32,32,0,1,1,0,64Z\"/></svg>", "Coach": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M251.76,88.94l-120-64a8,8,0,0,0-7.52,0l-120,64a8,8,0,0,0,0,14.12L32,117.87v48.42a15.91,15.91,0,0,0,4.06,10.65C49.16,191.53,78.51,216,128,216a130,130,0,0,0,48-8.76V240a8,8,0,0,0,16,0V199.51a115.63,115.63,0,0,0,27.94-22.57A15.91,15.91,0,0,0,224,166.29V117.87l27.76-14.81a8,8,0,0,0,0-14.12ZM128,200c-43.27,0-68.72-21.14-80-33.71V126.4l76.24,40.66a8,8,0,0,0,7.52,0L176,143.47v46.34C163.4,195.69,147.52,200,128,200Zm80-33.75a97.83,97.83,0,0,1-16,14.25V134.93l16-8.53ZM188,118.94l-.22-.13-56-29.87a8,8,0,0,0-7.52,14.12L171,128l-43,22.93L25,96,128,41.07,231,96Z\"/></svg>", "Attract": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M207,50.25A87.46,87.46,0,0,0,144.6,24h-.33A87.48,87.48,0,0,0,82,49.81L20.61,112a16,16,0,0,0,.06,22.56l28.66,28.66a15.92,15.92,0,0,0,11.32,4.69h.09a16,16,0,0,0,11.36-4.82L133,100.69a16.08,16.08,0,0,1,22.41-.21,15.6,15.6,0,0,1,4.73,11.19,16.89,16.89,0,0,1-4.85,12L93,183.88a16,16,0,0,0-.17,22.79l28.66,28.66a16.06,16.06,0,0,0,22.52.12L205.81,175C240.26,140.5,240.79,84.56,207,50.25ZM60.65,151.89,32,123.24,55.8,99.12l28.52,28.52ZM132.79,224l-28.68-28.65,24.38-23.57L157,200.32Zm61.76-60.44-26.11,25.54L140,160.68l26.44-25.57.1-.09a33,33,0,0,0,9.57-23.5A31.44,31.44,0,0,0,166.47,89a32.2,32.2,0,0,0-44.9.5L95.49,116.18,67,87.74,93.35,61.09A71.51,71.51,0,0,1,144.27,40h.27a71.55,71.55,0,0,1,51.05,21.48C223.25,89.55,222.75,135.38,194.55,163.58Z\"/></svg>", "Web Chat": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M168,112a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,112Zm-8,24H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16Zm72-8A104,104,0,0,1,79.12,219.82L45.07,231.17a16,16,0,0,1-20.24-20.24l11.35-34.05A104,104,0,1,1,232,128Zm-16,0A88,88,0,1,0,51.81,172.06a8,8,0,0,1,.66,6.54L40,216,77.4,203.53a7.85,7.85,0,0,1,2.53-.42,8,8,0,0,1,4,1.08A88,88,0,0,0,216,128Z\"/></svg>", "Human in the Loop": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M201.89,54.66A103.43,103.43,0,0,0,128.79,24H128A104,104,0,0,0,24,128v56a24,24,0,0,0,24,24H64a24,24,0,0,0,24-24V144a24,24,0,0,0-24-24H40.36A88.12,88.12,0,0,1,190.54,65.93,87.39,87.39,0,0,1,215.65,120H192a24,24,0,0,0-24,24v40a24,24,0,0,0,24,24h24a24,24,0,0,1-24,24H136a8,8,0,0,0,0,16h56a40,40,0,0,0,40-40V128A103.41,103.41,0,0,0,201.89,54.66ZM64,136a8,8,0,0,1,8,8v40a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V136Zm128,56a8,8,0,0,1-8-8V144a8,8,0,0,1,8-8h24v56Z\"/></svg>", "Direct Mail": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M104,152a8,8,0,0,1-8,8H56a8,8,0,0,1,0-16H96A8,8,0,0,1,104,152Zm136-36v60a16,16,0,0,1-16,16H136v32a8,8,0,0,1-16,0V192H32a16,16,0,0,1-16-16V116A60.07,60.07,0,0,1,76,56h76V24a8,8,0,0,1,8-8h32a8,8,0,0,1,0,16H168V56h12A60.07,60.07,0,0,1,240,116ZM120,176V116a44,44,0,0,0-88,0v60Zm104-60a44.05,44.05,0,0,0-44-44H168v72a8,8,0,0,1-16,0V72H116.75A59.84,59.84,0,0,1,136,116v60h88Z\"/></svg>"};
  const productsOf = (c) => [...new Set([...c.products.map(pname), ...MENTIONS.filter(([, r]) => r.test(c.body || "")).map(([n]) => n)])];
  const url = (c) => `customer.html?slug=${encodeURIComponent(c.slug)}`;
  // a headline number pulled from the story ("16.4x", "$100M+", "90%"…) for cards and stat callouts
  const STAT_RE = /(\$?\d[\d,.]*\s?(?:x|%|M\+?|K\+?|\+)|\$\d[\d,.]*)/i;
  // bullets under a "## Before…" heading are the problem, not results: skip them (HL Bowman's "$350 cost per conversion")
  function impact(c) {
    let before = false;
    const lines = (c.body || "").split("\n").filter((l) => { if (/^\s*##/.test(l)) before = /^\s*##\s*Before\b/i.test(l);
      return !before && /^\s*-\s*[^"“]/.test(l) && STAT_RE.test(l); });
    return lines.map((l) => {
      const t = l.replace(/^\s*-\s*/, "").replace(/\*\*/g, "");
      const m = t.match(/(\d[\d,.]*\s?(?:x|%)|\$\d[\d,.]*\s?[MK]?\+?|\d[\d,]*\+)(?!.*(\d[\d,.]*\s?(?:x|%)))/i) || t.match(STAT_RE);
      return { big: m ? m[0].trim() : "", text: t };
    }).filter((s) => s.big);
  }
  // card previews: one consistent length (~110 characters, cut on a word)
  const preview = (t, n = 110) => { t = String(t).replace(/\s+/g, " ").trim(); if (t.length <= n) return t; return t.slice(0, n).replace(/[\s,;:.–-]+\S*$/, "") + "…"; };
  // a company with more than one story gets a short tag on its card title so the cards tell apart: the part of its
  // Sanity title after "|", or a shorter name here when that part is long (Carey, Dec 10)
  const TAG = { "brody-pennell-customer-service-legacy": "Customer Service" };
  const cardName = (c) => { const t = ALL.filter((x) => x.name === c.name).length > 1
    && (TAG[c.slug] || (c.title || "").split("|").slice(1).join("|").trim() || pname(c.products[0] || ""));
    return esc(c.name) + (t ? ` · <span class="ch-card-prod">${esc(t)}</span>` : ""); };
  const card = (c) => `<a class="ch-card" href="${url(c)}">
      <span class="ch-card-img"><img loading="lazy" src="${img(c.thumb, 720)}" alt=""></span>
      <span class="ch-card-tags">${c.products.slice(0, 3).map((p) => `<i>${esc(pname(p))}</i>`).join("")}${c.industry ? `<i>${esc(c.industry)}</i>` : ""}</span>
      <span class="ch-card-meta">${(() => { const f = COMPANY[c.name]; return f ? [[I_TRADE, f[1]], [I_BLD, f[0]], [I_PIN, f[2]]].map(([i, t]) => `<i>${i}${esc(t)}</i>`).join("") : c.industry ? `<i>${I_TRADE}${esc(c.industry)}</i>` : ""; })()}</span>
      <b class="ch-card-name">${cardName(c)}</b>
      <span class="ch-card-sum">${esc(preview(c.roiSummary || c.excerpt || ""))}</span>
    </a>`;

  // ---------------- CMS home ----------------
  const home = document.getElementById("cmsHome");
  if (home) {
    const feat = ALL.find((c) => c.featured && c.youtubeId) || ALL.find((c) => c.youtubeId) || ALL[0];
    const tiles = ALL.filter((c) => c !== feat).slice(0, 4);
    const fs = impact(feat)[0];
    // horizontal accordion (Figma 3821:24487): one panel per company; the open panel shows the photo, logo, headline number and play;
    // the others are narrow portraits. Hover / focus / click opens a panel; play swaps the photo for the story's video in place.
    // the hero's stories, in order (Carey, Dec 10): Sila, Shipley, Brody, Viking, GBI; the first one opens
    const HERO = ["sila-services", "shipley-energy-complexity", "brody-pennell-platform-consolidation", "viking-pest-control", "gbi-pools-outbound"];
    const panels = HERO.map((s) => ALL.find((c) => c.slug === s)).filter(Boolean);
    const PLAY = '<svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/></svg>';
    const acc = document.getElementById("chFeature");
    acc.className = "ch-acc"; acc.setAttribute("role", "list");
    // accordion headline number per company, taken from each story's own ROI summary; companies without one show their summary line
    const ACC_STATS = { "Brody Pennell": ["90%", "booking rate, up from ~70%"],
      "Sila Services": ["$100M+", "revenue booked through Avoca this year"], "GBI Pools": ["<5 min", "response time, down from 24 hrs"],
      "Shipley Energy": ["39", "calls handled at once on the coldest days"] };
    // Sanity's Brody logo is an opaque navy square, which the white logo filter turns into a blank box; use the transparent file
    const PAN_LOGO = { "Brody Pennell": "assets/customers/brody-light.svg" };
    acc.innerHTML = panels.map((c, i) => { const s = ACC_STATS[c.name] ? { big: ACC_STATS[c.name][0], text: ACC_STATS[c.name][0] + " " + ACC_STATS[c.name][1] } : null;
      return `<div class="ch-pan${i ? "" : " open"}" role="listitem" data-i="${i}">
        <img class="ch-pan-img" src="${img(c.hero || c.thumb, 1400)}" alt="" ${i ? 'loading="lazy"' : ""}>
        <button type="button" class="ch-pan-tab" aria-expanded="${!i}" aria-label="${esc(c.name)}"></button>
        <a class="ch-pan-body" href="${url(c)}" tabindex="${i ? -1 : 0}">
          ${PAN_LOGO[c.name] ? `<img class="ch-pan-logo sq" src="${PAN_LOGO[c.name]}" alt="${esc(c.name)}">` : c.logo ? `<img class="ch-pan-logo" src="${img(c.logo, 260)}" alt="${esc(c.name)}">` : `<b class="ch-pan-name">${esc(c.name)}</b>`}
          <span class="ch-pan-stat">${s ? `<b>${esc(s.big)}</b><span>${esc(preview(s.text.replace(s.big, "").replace(/^[\s,.:–-]+/, "").split(/\.\s/)[0].replace(/\s*\([^)]*\)?/g, "").replace(/\.$/, ""), 46))}</span>` : `<span>${esc(preview(c.roiSummary || c.excerpt || "", 60))}</span>`}</span>
        </a>
        ${c.youtubeId ? `<button type="button" class="ch-pan-play" aria-label="Play ${esc(c.name)} video">${PLAY}</button>` : ""}
      </div>`; }).join("");
    const open = (p) => { if (p.classList.contains("open")) return; acc.querySelectorAll(".ch-pan").forEach((x) => { const on = x === p; x.classList.toggle("open", on);
      x.querySelector(".ch-pan-tab").setAttribute("aria-expanded", String(on)); x.querySelector(".ch-pan-body").tabIndex = on ? 0 : -1;
      if (!on) x.querySelector("iframe")?.remove(); }); };
    acc.addEventListener("mouseover", (e) => { const p = e.target.closest(".ch-pan"); if (p && matchMedia("(hover: hover)").matches) open(p); });
    acc.addEventListener("focusin", (e) => { const p = e.target.closest(".ch-pan"); if (p) open(p); });
    acc.addEventListener("click", (e) => {
      const p = e.target.closest(".ch-pan"); if (!p) return;
      if (e.target.closest(".ch-pan-tab")) { open(p); p.querySelector(".ch-pan-body").focus({ preventScroll: true }); return; }
      if (e.target.closest(".ch-pan-play")) { const c = panels[+p.dataset.i]; open(p);
        p.insertAdjacentHTML("beforeend", `<iframe src="https://www.youtube-nocookie.com/embed/${c.youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${esc(c.name)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`); }
    });

    // Early adopters video: early.js

    // filters: by product, plus All
    const products = [...new Set(ALL.flatMap((c) => c.products.map(pname)))];
    const fEl = document.getElementById("chFilters"), grid = document.getElementById("chGrid");
    const I_ALL = PH("M104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48Z"); // Phosphor squares-four
    fEl.innerHTML = ["All", ...products].map((p, i) => `<button type="button" role="tab" aria-selected="${!i}" data-p="${esc(p)}">${i ? P_ICONS[p] || I_PROD : I_ALL}${esc(p)}</button>`).join("");
    // Brody Pennell keeps two cards in the grid, Platform Consolidation and Direct Mail; its Customer Service story tells
    // the same four-vendors-into-one story, so it stays reachable by link but is off the grid (Carey, Dec 10)
    const GRID_HIDE = ["brody-pennell-customer-service-legacy"];
    const draw = (p) => {
      grid.innerHTML = ALL.filter((c) => !GRID_HIDE.includes(c.slug) && (p === "All" || c.products.map(pname).includes(p))).map(card).join("");
      fEl.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.p === p)));
    };
    fEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) draw(b.dataset.p); });
    draw("All");
  }

  // trades list: customers home and blog home
  {
    const TRADES = [["HVAC", "Heating, cooling and air quality"], ["Pest Control", "Recurring service and one-off treatments"], ["Energy & Fuel Delivery", "Heating oil, propane and service plans"], ["Garage Door", "Repairs, installs and new builds"], ["Automotive", "Repairs, maintenance and inspections"], ["Restoration", "Water, fire and mold damage"], ["Home Improvement", "Roofing, windows and remodels"], ["And more", ""]];
    const trEl = document.getElementById("chTrades"); if (trEl) trEl.innerHTML = TRADES.map(([t, d]) => `<a href="#" class="ch-trade"><b>${t}</b>${d ? `<span>${d}</span>` : ""}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9L9 3M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></a>`).join("");
  }

  // ---------------- CMS story ----------------
  const story = document.getElementById("cmsStory");
  if (story) {
    const slug = new URLSearchParams(location.search).get("slug");
    const c = ALL.find((x) => x.slug === slug) || ALL[0];
    document.title = `${c.name} | Avoca customer story`;
    document.getElementById("csTitle").textContent = c.headline;
    document.title = `${c.headline} | ${c.name} case study | Avoca`;
    const ld = document.createElement("script"); ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: c.headline, name: `${c.name} case study`,
      about: { "@type": "Organization", name: c.name }, publisher: { "@type": "Organization", name: "Avoca", url: "https://www.avoca.ai" },
      ...(c.hero ? { image: img(c.hero, 1400) } : {}) });
    document.head.appendChild(ld);
    document.getElementById("csMedia").innerHTML = c.youtubeId
      ? `<div class="cs-video" data-yt="${esc(c.youtubeId)}"><img src="${img(c.hero, 1600)}" alt=""><button type="button" class="ch-play" aria-label="Play the ${esc(c.name)} story"><svg viewBox="0 0 256 256"><path fill="currentColor" d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/></svg></button></div>`
      : `<img src="${img(c.hero, 1600)}" alt="">`;
    const v = story.querySelector(".cs-video");
    if (v) v.addEventListener("click", () => {
      v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.dataset.yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${esc(c.name)} customer story" allow="autoplay; encrypted-media; fullscreen" allowfullscreen frameborder="0"></iframe>`;
    }, { once: true });
    const stats = impact(c).slice(0, 2);
    document.getElementById("csStats").insertAdjacentHTML("afterend", `<div class="cs-rule" aria-hidden="true"><i></i><i></i></div>`);
    // "Booking rate: 65 to 70% → 90%, thousands more booked" → label, before, after, note, with a before / after bar pair
    // when both sides are percentages. Anything else keeps the plain number + line.
    const delta = (s) => {
      // the after side may be a range ("~80% → 85-90%", Milestone)
      const m = s.text.match(/^([^:]{2,48}):\s*(.+?)\s*(?:→|->)\s*([~≈]?\d[\d,.]*(?:\s?[-–]\s?\d[\d,.]*)?\s?(?:%|x)?)\s*(?:[,;.]\s*(.*))?$/i);
      if (!m) return `<div class="cs-stat"><b>${esc(s.big)}</b><span>${esc(s.text)}</span></div>`;
      const [, label, before, after, note] = m;
      const pc = (t) => { const n = t.match(/\d[\d.]*/g); return /%/.test(t) && n ? Math.min(100, +n[0]) : null; };
      const a = pc(before + (/%/.test(before) ? "" : "%")), b = pc(after);
      const bars = a != null && b != null && /%/.test(after)
        ? `<div class="cs-bars" aria-hidden="true"><span><i style="--w:${a}%"></i><em>Before</em></span><span class="is-after"><i style="--w:${b}%"></i><em>With Avoca</em></span></div>` : "";
      return `<div class="cs-stat cs-delta"><span class="cs-sl">${esc(label)}</span>`
        + `<div class="cs-sv"><b${/\d\s?[-–]\s?\d/.test(after) ? ' class="cs-rng"' : ""}>${esc(after.replace(/^[~≈]/, "").replace(/\s?-\s?/, "–"))}</b><span class="cs-from">from ${esc(before.replace(/\s+to\s+/, "–"))}</span></div>`
        + bars + (note ? `<small>${esc(note.charAt(0).toUpperCase() + note.slice(1))}</small>` : "") + `</div>`;
    };
    document.getElementById("csStats").innerHTML = stats.map(delta).join("");
    const sio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); sio.unobserve(e.target); } }), { threshold: .4 });
    document.querySelectorAll("#csStats .cs-delta").forEach((el) => sio.observe(el));

    // body: the Sanity field is lightweight markdown (## headings, - bullets, **bold**, quote bullets, [image n] placeholders)
    const inline = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
    const out = [], toc = [];
    let list = null;
    const flush = () => { if (list) { out.push(`<ul>${list.join("")}</ul>`); list = null; } };
    const pulls = [];
    (c.body || "").split("\n").forEach((raw) => {
      const l = raw.trim();
      if (!l || /^\[image \d+\]$/i.test(l)) { flush(); return; }
      const h = l.match(/^##\s+(.*)/);
      if (h) { flush(); const id = "s" + toc.length; toc.push([id, h[1].replace(/[:*]+$/, "")]); out.push(`<h2 id="${id}">${inline(h[1])}</h2>`); return; }
      const q = l.match(/^-\s*["“](.+?)["”]\s*[—–-]?\s*(.*)$/);
      if (q) { flush(); pulls.push([q[1].replace(/\*\*/g, ""), q[2].replace(/\*\*/g, "")]); out.push(`\u0000PULL${pulls.length - 1}\u0000`); return; } // becomes a portrait quote card below
      const b = l.match(/^-\s*(?:\d+\.\s*)?(.*)/);
      if (b) { (list = list || []).push(`<li>${inline(b[1])}</li>`); return; }
      flush(); out.push(`<p>${inline(l)}</p>`);
    });
    flush();
    // rich blocks (direction from the Figma): portrait quote card, call player, stat banner — slotted between sections
    const PORTRAIT = { "Brody Pennell": "brody", "Sila Services": "sila", "Genz-Ryan": "genzryan", "Lodi Garage Door": "lodi" };
    // who each portrait actually shows. A quote only gets the real portrait when that person is the speaker;
    // anyone else gets a greyed-out skeleton of it (Brody's when the company has no portrait yet) until their photo exists.
    const PERSON = { brody: "Lawrence Castillo", sila: "Keith Chisholm", genzryan: "Autumn Brekke", hlbowman: "Bryan Enders", lodi: "Sam Sciotto" };
    const pkey = PORTRAIT[c.name] || "brody";
    // A New Era: no illustrated portraits — every quote card shows the company's real photo (Sanity)
    const faceImg = () => `<img class="cs-qface cs-qphoto" src="${img(c.thumb || c.hero, 700)}" alt="">`;
    const faceImgRetro = (speaker) => {
      const real = PORTRAIT[c.name] && speaker && new RegExp(PERSON[pkey].split(" ").pop(), "i").test(speaker);
      return `<img class="cs-qface${real ? "" : " skel"}" src="assets/customers/${pkey}-portrait.webp" alt="${real ? esc(PERSON[pkey]) : ""}">`;
    };
    const hl = (q) => { // highlight up to two key phrases (numbers first, else the clause after "Avoca")
      let n = 0, t = esc(q.trim());
      t = t.replace(/(\$?\d[\d,.]*\s?(?:%|x|\+)?(?:\s+[A-Za-z’'-]+){1,4})/g, (m) => (n++ < 2 ? `<mark>${m}</mark>` : m));
      if (!n) t = t.replace(/(Avoca(?:’s)?(?:\s+[A-Za-z’'-]+){1,5})/, "<mark>$1</mark>");
      if (!/<mark>/.test(t)) t = t.replace(/^((?:\S+\s+){2})((?:\S+\s+){4}\S+)/, "$1<mark>$2</mark>");
      return t;
    };
    const QM = '<svg class="cs-qmark" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" transform="rotate(180 128 128)" d="M116,72v88a48.05,48.05,0,0,1-48,48,8,8,0,0,1,0-16,32,32,0,0,0,32-32v-8H40a16,16,0,0,1-16-16V72A16,16,0,0,1,40,56h60A16,16,0,0,1,116,72ZM216,56H156a16,16,0,0,0-16,16v64a16,16,0,0,0,16,16h60v8a32,32,0,0,1-32,32,8,8,0,0,0,0,16,48.05,48.05,0,0,0,48-48V72A16,16,0,0,0,216,56Z"/></svg>'; // slab quote (Phosphor quotes, fill), turned to read as an opening mark
    // one speaker per caption: name, then title on its own line. A headline quote with no author in Sanity is
    // attributed to the person in the company's portrait (e.g. Lawrence Castillo for Brody Pennell).
    const ROLE = { brody: "President and Operating Partner", sila: "CTO, Sila Services", genzryan: "", hlbowman: "President, HL Bowman", lodi: "President, Lodi Garage Door" };
    const caption = (name, title) => name ? `<span class="cs-qwho">${esc(name)}</span>${title ? `<span class="cs-qrole">${esc(title)}</span>` : ""}` : `<span class="cs-qwho">${esc(c.name)}</span>`;
    const split = (by) => { const m = String(by || "").match(/^([^,]+?)\s*,\s*(.+)$/); return m ? [m[1], m[2]] : [by || "", ""]; };
    const headName = c.quoteAuthorName || (PORTRAIT[c.name] ? PERSON[pkey] : "");
    const headTitle = c.quoteAuthorName ? (c.quoteAuthorTitle || "").replace(/\s*\(.*\)/, "") : (PORTRAIT[c.name] ? ROLE[pkey] : "");
    // every pull quote in the story uses the same portrait card as the headline quote (portrait, quote, highlighted key phrase)
    const pullCard = ([text, by]) => `<figure class="cs-qcard"><div class="cs-qtext">${QM}<blockquote>${hl(text)}</blockquote><figcaption>${caption(...split(by))}</figcaption></div>${faceImg(by)}</figure>`;
    for (let k = 0; k < out.length; k++) out[k] = out[k].replace(/\u0000PULL(\d+)\u0000/, (_, n) => pullCard(pulls[+n]));
    const quoteCard = c.quote ? `<figure class="cs-qcard"><div class="cs-qtext">${QM}<blockquote>${hl(c.quote)}</blockquote><figcaption>${caption(headName, headTitle)}</figcaption></div>${faceImg(headName)}</figure>` : "";
    const CALL = [["Customer", "Hi, my AC stopped blowing cold this morning."], ["Avoca", "Sorry to hear that. I can get a tech out today."], ["Customer", "Could you get me in before 5?"], ["Avoca", "You're booked for 2 to 4 PM. See you then."]];
    const callCard = `<div class="cs-call" data-k="0"><span class="cs-call-tag"><svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M230.47,67.5a12,12,0,0,0-19.26-4.32L172.43,99l-12.68-2.72L157,83.57l35.79-38.78a12,12,0,0,0-4.32-19.26A76.07,76.07,0,0,0,88.41,121.64L30.92,174.18a4.68,4.68,0,0,0-.39.38,36,36,0,0,0,50.91,50.91l.38-.39,52.54-57.49A76.05,76.05,0,0,0,230.47,67.5ZM160,148a51.5,51.5,0,0,1-23.35-5.52,12,12,0,0,0-14.26,2.62L64.31,208.66a12,12,0,0,1-17-17l63.55-58.07a12,12,0,0,0,2.62-14.26A51.5,51.5,0,0,1,108,96a52.06,52.06,0,0,1,52-52h.89L135.17,71.87a12,12,0,0,0-2.91,10.65l5.66,26.35a12,12,0,0,0,9.21,9.21l26.35,5.66a12,12,0,0,0,10.65-2.91L212,95.12c0,.3,0,.59,0,.89A52.06,52.06,0,0,1,160,148Z"/></svg>Maintenance Call</span>
      <div class="cs-call-top"><button type="button" class="cs-call-play" aria-label="Play the call"><svg viewBox="0 0 256 256"><path fill="none" stroke="currentColor" stroke-width="18" stroke-linejoin="round" d="M80 48v160l128-80z"/></svg></button><p class="cs-call-line">${esc(CALL[0][1])}</p><button type="button" class="cs-call-ff" aria-label="Next line"><svg viewBox="0 0 256 256"><path fill="none" stroke="currentColor" stroke-width="18" stroke-linejoin="round" d="M32 64v128l96-64zM128 64v128l96-64z"/></svg></button></div>
      <div class="cs-call-track"><i class="cs-call-fill"></i>${CALL.map((_, k) => `<b style="left:${(k / (CALL.length - 1)) * 100}%"></b>`).join("")}</div>
      <dl class="cs-call-meta"><div><dt><svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z"/></svg>Customer</dt><dd>Dana Whitfield</dd></div><div><dt><svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm-8-80V80a8,8,0,0,1,16,0v56a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,172Z"/></svg>Issue</dt><dd>AC not cooling</dd></div><div><dt><svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-38.34-85.66a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L116,164.69l42.34-42.35A8,8,0,0,1,169.66,122.34Z"/></svg>Booked</dt><dd>Today, 2–4 PM</dd></div></dl></div>`;
    const st = impact(c)[2] || impact(c)[0];
    // stat banner: big number, then (when the stat is a quote) the quote with its speaker and title on their own lines,
    // set against a full-height line with the slab quote mark sitting in a break at its top
    const bandQ = st && st.text.match(/^["“](.+?)["”]\s*[—–-]\s*([^,]+)(?:,\s*(.+))?$/);
    const statBanner = st ? `<div class="cs-band${bandQ ? " has-q" : ""}"><b>${esc(st.big)}</b>${bandQ
      ? `<figure class="cs-band-q">${QM}<blockquote>${esc(bandQ[1])}</blockquote><figcaption>${caption(bandQ[2].trim(), (bandQ[3] || "").trim())}</figcaption></figure>`
      : `<i></i><span>${esc(st.text)}</span>`}<div class="cs-band-stripes"><i></i><i></i><i></i><i></i></div></div>` : "";
    const h2s = out.map((h, k) => (h.startsWith("<h2") ? k : -1)).filter((k) => k >= 0);
    [[h2s[4] ?? out.length, statBanner], [h2s[3] ?? out.length, callCard], [h2s[2] ?? Math.min(out.length, 4), quoteCard]].forEach(([at, html]) => { if (html) out.splice(at, 0, html); });
    document.getElementById("csBody").innerHTML = out.join("");
    // call card: play walks the transcript and fills the track; skip jumps a line
    const call = story.querySelector(".cs-call");
    if (call) {
      let k = 0, timer = 0;
      const show = (n) => { k = n; call.querySelector(".cs-call-line").textContent = CALL[k][1]; call.classList.toggle("ai", CALL[k][0] === "Avoca");
        call.querySelector(".cs-call-fill").style.width = (k / (CALL.length - 1)) * 100 + "%"; call.querySelectorAll(".cs-call-track b").forEach((b, j) => b.classList.toggle("on", j <= k)); };
      const stop = () => { clearInterval(timer); timer = 0; call.classList.remove("playing"); };
      call.querySelector(".cs-call-play").addEventListener("click", () => { if (timer) return stop(); call.classList.add("playing"); if (k >= CALL.length - 1) show(0); timer = setInterval(() => { if (k >= CALL.length - 1) return stop(); show(k + 1); }, 1800); });
      call.querySelector(".cs-call-ff").addEventListener("click", () => show((k + 1) % CALL.length));
      show(0);
    }

    const co = COMPANY[c.name] || [null, c.industry, null];
    const row = (ic, t) => (t ? `<li><span class="ic">${ic}</span>${esc(t)}</li>` : "");
    document.getElementById("csSide").innerHTML = `
      <a class="cs-back" href="customers.html"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M9 9L3 3M8 3H3v5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>All Customers</a>
      <div class="cs-brand" itemscope itemtype="https://schema.org/Organization">${c.logo ? `<img src="${img(c.logo, 160)}" alt="${esc(c.name)} logo" itemprop="logo">` : ""}<span class="cs-brand-txt"><span class="cs-brand-name" itemprop="name">${esc(c.name)}</span><span class="cs-brand-sub">Case study</span></span></div>
      <div class="cs-group"><p class="cs-eb">Company</p><ul>${row(I_BLD, co[0])}${row(I_TRADE, co[1] || c.industry)}${row(I_PIN, co[2])}</ul></div>
      ${productsOf(c).length ? `<div class="cs-group"><p class="cs-eb">Avoca products</p><ul>${productsOf(c).map((p) => row(P_ICONS[p] || I_PROD, p)).join("")}</ul></div>` : ""}
      <div class="cs-stick">
        ${toc.length ? `<nav class="cs-toc" aria-label="On this page">${toc.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join("")}</nav>` : ""}
        <div class="cs-form" id="csForm">
          <form class="cs-f1" novalidate><label class="cta-f cs-email"><input type="email" placeholder="Work Email" autocomplete="email"></label><p class="cs-err" hidden>Add in your work email.</p><button type="submit" class="btn" data-variant="shift" data-tone="navy">Book a Demo</button></form>
          <form class="cs-f2" hidden novalidate><div class="cs-fields">${(document.querySelector("#ctaStep2 .cta-fields") || {}).innerHTML || ""}</div><button type="submit" class="btn" data-variant="shift" data-tone="navy">Book a Demo</button></form>
          <p class="cs-done" hidden>Thanks, we’ll be in touch shortly.</p>
        </div>
      </div>`;
    // sidebar demo form: email first, then the second step opens below it (one column)
    const sf = document.getElementById("csForm"), f1 = sf.querySelector(".cs-f1"), f2 = sf.querySelector(".cs-f2");
    f1.addEventListener("submit", (e) => {
      e.preventDefault();
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f1.querySelector("input").value.trim());
      sf.querySelector(".cs-err").hidden = ok; if (!ok) return;
      f1.querySelector("button").hidden = true; f2.hidden = false; sf.classList.add("open");
    });
    f2.addEventListener("submit", (e) => { e.preventDefault(); f1.hidden = f2.hidden = true; sf.querySelector(".cs-done").hidden = false; });
    // the pinned block starts level with the article (below the divider under the stats)
    // quote highlights wipe in once the card is 20% up into the viewport
    const qio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); qio.unobserve(e.target); } }), { rootMargin: "0px 0px -20% 0px" });
    story.querySelectorAll(".cs-qcard, .cs-band").forEach((q) => qio.observe(q));
    const stick = story.querySelector(".cs-stick"), rule = story.querySelector(".cs-rule");
    // If the sidebar above it (brand, company, products) runs past the divider, the divider moves down so the
    // contents list always starts cleanly below the line.
    const align = () => {
      stick.style.marginTop = "0px"; rule.style.marginTop = "";
      if (matchMedia("(max-width: 900px)").matches) return;
      const over = stick.getBoundingClientRect().top + 40 - rule.getBoundingClientRect().top;
      if (over > 0) rule.style.marginTop = parseFloat(getComputedStyle(rule).marginTop) + over + "px";
      // the article starts as far below the divider as it sits in from the left rail (equal top / side spacing)
      const art = document.getElementById("csBody"), mainEl = story.querySelector(".cs-main");
      art.style.marginTop = "";
      const gapX = art.getBoundingClientRect().left - mainEl.getBoundingClientRect().left;
      const gapY = art.getBoundingClientRect().top - rule.getBoundingClientRect().top;
      art.style.marginTop = parseFloat(getComputedStyle(art).marginTop) + (gapX - gapY) + "px";
      const d = art.getBoundingClientRect().top - stick.getBoundingClientRect().top;
      stick.style.marginTop = Math.max(0, d) + "px";
    };
    addEventListener("load", align); addEventListener("resize", align); align();
    document.fonts?.ready.then(align);
    // table of contents follows the reading position
    const links = [...story.querySelectorAll(".cs-toc a")];
    const heads = links.map((a) => document.getElementById(a.hash.slice(1)));
    const tocEl = story.querySelector(".cs-toc");
    // ruler: real tick elements; one tick sits exactly on each heading's label, the rest every 6px.
    // the reading position glides down the ruler and the ticks around it grow (a magnifier); passed ticks turn navy.
    let ticks = [];
    function buildRuler() {
      if (!tocEl) return;
      tocEl.querySelector(".cs-ticks")?.remove();
      const box = document.createElement("div"); box.className = "cs-ticks"; box.setAttribute("aria-hidden", "true");
      const h = tocEl.offsetHeight, secY = links.map((a) => a.offsetTop + a.offsetHeight / 2);
      ticks = [];
      for (let y = 2; y < h - 1; y += 6) if (secY.every((s) => Math.abs(s - y) > 3)) ticks.push({ y, sec: false });
      secY.forEach((y) => ticks.push({ y, sec: true }));
      ticks.sort((a, b) => a.y - b.y).forEach((t) => { t.el = document.createElement("i"); t.el.className = t.sec ? "sec" : ""; t.el.style.top = t.y + "px"; box.appendChild(t.el); });
      tocEl.prepend(box);
      tocEl._sec = secY;
    }
    const spy = () => {
      let k = 0; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 160) k = i; });
      links.forEach((a, i) => { a.classList.toggle("on", i === k); a.classList.toggle("past", i < k); });
      if (!tocEl || !ticks.length) return;
      const sec = tocEl._sec, cur = heads[k], nxt = heads[k + 1];
      const a0 = cur.getBoundingClientRect().top, a1 = nxt ? nxt.getBoundingClientRect().top : document.getElementById("csBody").getBoundingClientRect().bottom;
      const f = heads[0].getBoundingClientRect().top > 160 ? 0 : Math.max(0, Math.min(1, (160 - a0) / Math.max(1, a1 - a0)));
      const pos = sec[k] + ((sec[k + 1] ?? tocEl.offsetHeight) - sec[k]) * f;
      ticks.forEach((t) => {
        const near = Math.exp(-((t.y - pos) ** 2) / (2 * 11 ** 2));
        t.el.style.width = (t.sec ? 20 : 7) + 16 * near + "px";
        t.el.classList.toggle("done", t.y <= pos + 1);
      });
    };
    buildRuler(); addEventListener("resize", () => { buildRuler(); spy(); }); addEventListener("load", () => { buildRuler(); spy(); });
    addEventListener("scroll", spy, { passive: true }); spy();

    // More stories: tags from this story (size, trade, country, main product). Toggle a tag and the three closest
    // other customers are re-picked from whatever tags are still on.
    const BIG = /200\+|brands|multi|9 brands|40\+/i;
    const tagsOf = (x) => {
      const co = COMPANY[x.name] || [];
      const trade = (co[1] || x.industry || "").split(/,|&/)[0].trim();
      const country = /,\s*(ON|BC|AB|QC)\b/.test(co[2] || "") ? "Canada" : co[2] || x.industry ? "USA" : "";
      return [
        co[0] && { k: "size", label: BIG.test(co[0]) ? "Enterprise" : "Growing business", icon: I_BLD },
        trade && { k: "trade", label: trade, icon: I_TRADE },
        country && { k: "country", label: country, icon: I_PIN },
        productsOf(x)[0] && { k: "product", label: productsOf(x)[0], icon: P_ICONS[productsOf(x)[0]] || I_PROD },
      ].filter(Boolean);
    };
    const mine = tagsOf(c), on = new Set(mine.map((t) => t.k));
    const others = ALL.filter((x) => x !== c && x.name !== c.name);
    const tagEl = document.getElementById("csMoreTags"), grid = document.getElementById("csMore");
    function renderMore() {
      // tags read as plain labels; hovering one shows its outline and an × to remove it. Removed tags drop out.
      tagEl.innerHTML = mine.filter((t) => on.has(t.k)).map((t) => `<button type="button" class="mc-tag" data-k="${t.k}" aria-label="Remove ${esc(t.label)}">
        <span class="mc-ic">${t.icon}</span><span>${esc(t.label)}</span><span class="mc-x" aria-hidden="true">×</span></button>`).join("");
      tagEl.hidden = !on.size; document.getElementById("csMoreEmpty").hidden = !!on.size;
      const want = mine.filter((t) => on.has(t.k));
      const score = (x) => { const tx = tagsOf(x); return want.reduce((s, t) => s + (tx.some((u) => u.k === t.k && u.label === t.label) ? (t.k === "trade" ? 3 : t.k === "product" ? 2 : 1) : 0), 0); };
      const picks = others.map((x, i) => ({ x, s: score(x), i })).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 3).map((o) => o.x);
      grid.classList.add("swap");
      setTimeout(() => { grid.innerHTML = picks.map((x) => `<div class="mc-card">${card(x)}</div>`).join(""); grid.classList.remove("swap"); }, grid.children.length ? 180 : 0);
    }
    tagEl.addEventListener("click", (e) => { const b = e.target.closest(".mc-tag"); if (!b) return; on.delete(b.dataset.k); renderMore(); });
    renderMore();
  }
})();

