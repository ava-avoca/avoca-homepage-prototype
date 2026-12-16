/* Customers CMS: home (customers.html) + story (customer.html?slug=…), rendered from Sanity data in data/customers.js
 * (project neepyjvo / production, `customer` docs that have a body + hero image). */
(() => {
  // (Dec 15) card thumbnails Ava made (Sanity drafts until published): used here so the cards show them now
  const SAN_IMG = "https://cdn.sanity.io/images/neepyjvo/production/";
  const THUMB = { "aire-serv": SAN_IMG + "d2215dbd32842127ba7ca33b991f8d43672f7f07-1728x1080.jpg", "wilson-companies": SAN_IMG + "9dba0f87ff847f32160bbf7ca68ca3bb16857ed5-1728x1080.jpg" };
  // (Dec 16) Carey: Granite Comfort comes off the site, so its two stories never list here
  const ALL = (window.AVOCA_CUSTOMERS || []).filter((c) => !/^granite-comfort/.test(c.slug || "")).map((c) => ({
    ...c, ...(THUMB[c.slug] ? { thumb: THUMB[c.slug] } : {}),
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
    "Brody Pennell": ["Multi-brand", "HVAC", "Los Angeles, CA"],
    "Sila Services": ["40+ brands", "HVAC, Plumbing & Electrical", "Northeast, Mid-Atlantic & Midwest"],
    "GBI Pools": ["", "Pools", "Ottawa, ON"],
    "Genz-Ryan": ["", "HVAC, Plumbing & Electrical", "Burnsville, MN"],
    "Shipley Energy": ["Multi-division", "Energy & Fuel", "York, PA"],
    "Lodi Garage Door": ["Multi-market", "Garage Door", "Phoenix, AZ"],
    "Viking Pest Control": ["Multi-state", "Pest Control", "NJ, PA, DE & MD"],
    "Milestone": ["Multi-brand", "HVAC, Plumbing & Electrical", "Dallas–Fort Worth, TX"],
    "HL Bowman": ["Full-service", "HVAC & Plumbing", "Pennsylvania"],
    "Granite Comfort": ["9 brands", "HVAC & Plumbing", "TX, PA, IL, GA, NC & NY"],
  };
  const MENTIONS = [["Responder", /Responder|AI CSR|voice agent/i], ["Coach", /\bCoach\b/], ["Speed to Lead", /Speed to Lead/i], ["Outbound", /Outbound/i],
    ["Simple Scheduler", /Simple Scheduler|web schedul/i], ["Web Chat", /Web Chat|\bchat\b/i], ["Human in the Loop", /Human[- ]in[- ]the[- ]Loop/i], ["Direct Mail", /Direct Mail/i], ["Attract", /Avoca Attract/i]];
  const P_ICONS = {"Responder": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M201.89,54.66A103.43,103.43,0,0,0,128.79,24H128A104,104,0,0,0,24,128v56a24,24,0,0,0,24,24H64a24,24,0,0,0,24-24V144a24,24,0,0,0-24-24H40.36A88.12,88.12,0,0,1,190.54,65.93,87.39,87.39,0,0,1,215.65,120H192a24,24,0,0,0-24,24v40a24,24,0,0,0,24,24h24a24,24,0,0,1-24,24H136a8,8,0,0,0,0,16h56a40,40,0,0,0,40-40V128A103.41,103.41,0,0,0,201.89,54.66ZM64,136a8,8,0,0,1,8,8v40a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V136Zm128,56a8,8,0,0,1-8-8V144a8,8,0,0,1,8-8h24v56Z\"/></svg>", "Speed to Lead": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/></svg>", "Simple Scheduler": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-38.34-85.66a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L116,164.69l42.34-42.35A8,8,0,0,1,169.66,122.34Z\"/></svg>", "Outbound": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M248,120a48.05,48.05,0,0,0-48-48H160.2c-2.91-.17-53.62-3.74-101.91-44.24A16,16,0,0,0,32,40V200a16,16,0,0,0,26.29,12.25c37.77-31.68,77-40.76,93.71-43.3v31.72A16,16,0,0,0,159.12,214l11,7.33A16,16,0,0,0,194.5,212l11.77-44.36A48.07,48.07,0,0,0,248,120ZM48,199.93V40h0c42.81,35.91,86.63,45,104,47.24v65.48C134.65,155,90.84,164.07,48,199.93Zm131,8,0,.11-11-7.33V168h21.6ZM200,152H168V88h32a32,32,0,1,1,0,64Z\"/></svg>", "Coach": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M251.76,88.94l-120-64a8,8,0,0,0-7.52,0l-120,64a8,8,0,0,0,0,14.12L32,117.87v48.42a15.91,15.91,0,0,0,4.06,10.65C49.16,191.53,78.51,216,128,216a130,130,0,0,0,48-8.76V240a8,8,0,0,0,16,0V199.51a115.63,115.63,0,0,0,27.94-22.57A15.91,15.91,0,0,0,224,166.29V117.87l27.76-14.81a8,8,0,0,0,0-14.12ZM128,200c-43.27,0-68.72-21.14-80-33.71V126.4l76.24,40.66a8,8,0,0,0,7.52,0L176,143.47v46.34C163.4,195.69,147.52,200,128,200Zm80-33.75a97.83,97.83,0,0,1-16,14.25V134.93l16-8.53ZM188,118.94l-.22-.13-56-29.87a8,8,0,0,0-7.52,14.12L171,128l-43,22.93L25,96,128,41.07,231,96Z\"/></svg>", "Attract": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M207,50.25A87.46,87.46,0,0,0,144.6,24h-.33A87.48,87.48,0,0,0,82,49.81L20.61,112a16,16,0,0,0,.06,22.56l28.66,28.66a15.92,15.92,0,0,0,11.32,4.69h.09a16,16,0,0,0,11.36-4.82L133,100.69a16.08,16.08,0,0,1,22.41-.21,15.6,15.6,0,0,1,4.73,11.19,16.89,16.89,0,0,1-4.85,12L93,183.88a16,16,0,0,0-.17,22.79l28.66,28.66a16.06,16.06,0,0,0,22.52.12L205.81,175C240.26,140.5,240.79,84.56,207,50.25ZM60.65,151.89,32,123.24,55.8,99.12l28.52,28.52ZM132.79,224l-28.68-28.65,24.38-23.57L157,200.32Zm61.76-60.44-26.11,25.54L140,160.68l26.44-25.57.1-.09a33,33,0,0,0,9.57-23.5A31.44,31.44,0,0,0,166.47,89a32.2,32.2,0,0,0-44.9.5L95.49,116.18,67,87.74,93.35,61.09A71.51,71.51,0,0,1,144.27,40h.27a71.55,71.55,0,0,1,51.05,21.48C223.25,89.55,222.75,135.38,194.55,163.58Z\"/></svg>", "Web Chat": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M168,112a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,112Zm-8,24H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16Zm72-8A104,104,0,0,1,79.12,219.82L45.07,231.17a16,16,0,0,1-20.24-20.24l11.35-34.05A104,104,0,1,1,232,128Zm-16,0A88,88,0,1,0,51.81,172.06a8,8,0,0,1,.66,6.54L40,216,77.4,203.53a7.85,7.85,0,0,1,2.53-.42,8,8,0,0,1,4,1.08A88,88,0,0,0,216,128Z\"/></svg>", "Human in the Loop": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M201.89,54.66A103.43,103.43,0,0,0,128.79,24H128A104,104,0,0,0,24,128v56a24,24,0,0,0,24,24H64a24,24,0,0,0,24-24V144a24,24,0,0,0-24-24H40.36A88.12,88.12,0,0,1,190.54,65.93,87.39,87.39,0,0,1,215.65,120H192a24,24,0,0,0-24,24v40a24,24,0,0,0,24,24h24a24,24,0,0,1-24,24H136a8,8,0,0,0,0,16h56a40,40,0,0,0,40-40V128A103.41,103.41,0,0,0,201.89,54.66ZM64,136a8,8,0,0,1,8,8v40a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V136Zm128,56a8,8,0,0,1-8-8V144a8,8,0,0,1,8-8h24v56Z\"/></svg>", "Direct Mail": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M104,152a8,8,0,0,1-8,8H56a8,8,0,0,1,0-16H96A8,8,0,0,1,104,152Zm136-36v60a16,16,0,0,1-16,16H136v32a8,8,0,0,1-16,0V192H32a16,16,0,0,1-16-16V116A60.07,60.07,0,0,1,76,56h76V24a8,8,0,0,1,8-8h32a8,8,0,0,1,0,16H168V56h12A60.07,60.07,0,0,1,240,116ZM120,176V116a44,44,0,0,0-88,0v60Zm104-60a44.05,44.05,0,0,0-44-44H168v72a8,8,0,0,1-16,0V72H116.75A59.84,59.84,0,0,1,136,116v60h88Z\"/></svg>"};
  const productsOf = (c) => [...new Set([...c.products.map(pname), ...MENTIONS.filter(([, r]) => r.test(c.body || "")).map(([n]) => n)])];
  const url = (c) => `/customers/${encodeURIComponent(c.slug)}`;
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
      <span class="ch-card-meta">${(() => { const f = COMPANY[c.name]; return f ? [[I_TRADE, f[1]], [I_BLD, f[0]], [I_PIN, f[2]]].filter(([, t]) => t).map(([i, t]) => `<i>${i}${esc(t)}</i>`).join("") : c.industry ? `<i>${I_TRADE}${esc(c.industry)}</i>` : ""; })()}</span>
      <b class="ch-card-name">${cardName(c)}</b>
      <span class="ch-card-sum">${esc(preview(c.roiSummary || c.excerpt || ""))}</span>
    </a>`;

  // ---------------- CMS home ----------------
  // shared by the customers grid and the story page's More Stories (Dec 11)
  const IND_ICON = {"HVAC":"<path d=\"M233,135a60,60,0,0,0-89.62-35.45l16.39-65.44a8,8,0,0,0-3.45-8.68A60,60,0,1,0,95.69,128.91L30.82,147.44a8,8,0,0,0-5.8,7.32,60,60,0,0,0,44.42,60.66,60.52,60.52,0,0,0,15.62,2.07,60.07,60.07,0,0,0,59.88-62l48.48,46.92a8,8,0,0,0,9.25,1.35A60,60,0,0,0,233,135Zm-121-7a16,16,0,1,1,16,16A16,16,0,0,1,112,128ZM80,76a44,44,0,0,1,62.75-39.82L127.77,96A32,32,0,0,0,99.85,112.8,43.85,43.85,0,0,1,80,76Zm27,119.57a44,44,0,0,1-65.86-34.43l59.31-16.94A32,32,0,0,0,128,160l.91,0A43.82,43.82,0,0,1,107,195.57Zm106.17-23a43.92,43.92,0,0,1-13,14.14l-44.32-42.89a31.91,31.91,0,0,0-.59-32.57,44,44,0,0,1,57.91,61.32Z\"/>","Plumbing":"<path d=\"M226.76,69a8,8,0,0,0-12.84-2.88l-40.3,37.19-17.23-3.7-3.7-17.23,37.19-40.3A8,8,0,0,0,187,29.24,72,72,0,0,0,88,96,72.34,72.34,0,0,0,94,124.94L33.79,177c-.15.12-.29.26-.43.39a32,32,0,0,0,45.26,45.26c.13-.13.27-.28.39-.42L131.06,162A72,72,0,0,0,232,96,71.56,71.56,0,0,0,226.76,69ZM160,152a56.14,56.14,0,0,1-27.07-7,8,8,0,0,0-9.92,1.77L67.11,211.51a16,16,0,0,1-22.62-22.62L109.18,133a8,8,0,0,0,1.77-9.93,56,56,0,0,1,58.36-82.31l-31.2,33.81a8,8,0,0,0-1.94,7.1L141.83,108a8,8,0,0,0,6.14,6.14l26.35,5.66a8,8,0,0,0,7.1-1.94l33.81-31.2A56.06,56.06,0,0,1,160,152Z\"/>","Electrical":"<path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/>","Pest Control":"<path d=\"M144,92a12,12,0,1,1,12,12A12,12,0,0,1,144,92ZM100,80a12,12,0,1,0,12,12A12,12,0,0,0,100,80Zm116,64A87.76,87.76,0,0,1,213,167l22.24,9.72A8,8,0,0,1,232,192a7.89,7.89,0,0,1-3.2-.67L207.38,182a88,88,0,0,1-158.76,0L27.2,191.33A7.89,7.89,0,0,1,24,192a8,8,0,0,1-3.2-15.33L43,167A87.76,87.76,0,0,1,40,144v-8H16a8,8,0,0,1,0-16H40v-8a87.76,87.76,0,0,1,3-23L20.8,79.33a8,8,0,1,1,6.4-14.66L48.62,74a88,88,0,0,1,158.76,0l21.42-9.36a8,8,0,0,1,6.4,14.66L213,89.05a87.76,87.76,0,0,1,3,23v8h24a8,8,0,0,1,0,16H216ZM56,120H200v-8a72,72,0,0,0-144,0Zm64,95.54V136H56v8A72.08,72.08,0,0,0,120,215.54ZM200,144v-8H136v79.54A72.08,72.08,0,0,0,200,144Z\"/>","Garage Door":"<path d=\"M240,192h-8V98.67a16,16,0,0,0-7.12-13.31l-88-58.67a16,16,0,0,0-17.75,0l-88,58.67A16,16,0,0,0,24,98.67V192H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM40,98.67,128,40l88,58.66V192H192V136a8,8,0,0,0-8-8H72a8,8,0,0,0-8,8v56H40ZM176,144v16H136V144Zm-56,16H80V144h40ZM80,176h40v16H80Zm56,0h40v16H136Z\"/>","Energy & Fuel":"<path d=\"M183.89,153.34a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68ZM216,144a88,88,0,0,1-176,0c0-27.92,11-56.47,32.66-84.85a8,8,0,0,1,11.93-.89l24.12,23.41,22-60.41a8,8,0,0,1,12.63-3.41C165.21,36,216,84.55,216,144Zm-16,0c0-46.09-35.79-85.92-58.21-106.33L119.52,98.74a8,8,0,0,1-13.09,3L80.06,76.16C64.09,99.21,56,122,56,144a72,72,0,0,0,144,0Z\"/>","Pools":"<path d=\"M88,149.39a8,8,0,0,0,8-8V128h64v15.29a8,8,0,0,0,16,0V32a8,8,0,0,0-16,0V48H96V32a8,8,0,0,0-16,0V141.39A8,8,0,0,0,88,149.39ZM96,112V96h64v16Zm64-48V80H96V64ZM24,168a8,8,0,0,1,8-8c14.42,0,22.19,5.18,28.44,9.34C66,173.06,70.42,176,80,176s14-2.94,19.56-6.66c6.24-4.16,14-9.34,28.43-9.34s22.2,5.18,28.44,9.34c5.58,3.72,10,6.66,19.57,6.66s14-2.94,19.56-6.66c6.25-4.16,14-9.34,28.44-9.34a8,8,0,0,1,0,16c-9.58,0-14,2.94-19.56,6.66-6.25,4.16-14,9.34-28.44,9.34s-22.2-5.18-28.44-9.34C142,178.94,137.57,176,128,176s-14,2.94-19.56,6.66c-6.24,4.16-14,9.34-28.43,9.34s-22.19-5.18-28.44-9.34C46,178.94,41.58,176,32,176A8,8,0,0,1,24,168Zm208,40a8,8,0,0,1-8,8c-9.58,0-14,2.94-19.56,6.66-6.25,4.16-14,9.34-28.44,9.34s-22.2-5.18-28.44-9.34C142,218.94,137.57,216,128,216s-14,2.94-19.56,6.66c-6.24,4.16-14,9.34-28.43,9.34s-22.19-5.18-28.44-9.34C46,218.94,41.58,216,32,216a8,8,0,0,1,0-16c14.42,0,22.19,5.18,28.44,9.34C66,213.06,70.42,216,80,216s14-2.94,19.56-6.66c6.24-4.16,14-9.34,28.43-9.34s22.2,5.18,28.44,9.34c5.58,3.72,10,6.66,19.57,6.66s14-2.94,19.56-6.66c6.25-4.16,14-9.34,28.44-9.34A8,8,0,0,1,232,208Z\"/>"};
  const indIco = (n) => `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${IND_ICON[n] || ""}</svg>`;
  // (Dec 15) product icons for the Filter menu (Phosphor regular, same family as the industry icons)
  const PROD_ICON = {"Responder": "<path d=\"M144,104V64a8,8,0,0,1,16,0V84.69l34.34-34.35a8,8,0,0,1,11.32,11.32L171.32,96H192a8,8,0,0,1,0,16H152A8,8,0,0,1,144,104Zm79.88,79.08A56.26,56.26,0,0,1,168,232C88.6,232,24,167.4,24,88A56.24,56.24,0,0,1,72.92,32.13a16,16,0,0,1,16.62,9.51l21.12,47.15,0,.12A16,16,0,0,1,109.39,104c-.18.27-.37.52-.57.77L88,129.45c7.49,15.22,23.41,31,38.83,38.51l24.34-20.71a8.12,8.12,0,0,1,.75-.56,16,16,0,0,1,15.17-1.4l.13.06,47.11,21.11A16,16,0,0,1,223.88,183.08Zm-15.88-2s-.07,0-.11,0h0l-47-21.05-24.35,20.71a6.84,6.84,0,0,1-.74.56,16,16,0,0,1-15.75,1.14c-18.73-9.05-37.4-27.58-46.46-46.11a16,16,0,0,1,1-15.7,6.13,6.13,0,0,1,.57-.77L96,95.15l-21-47a.61.61,0,0,1,0-.12A40.2,40.2,0,0,0,40,88,128.14,128.14,0,0,0,168,216,40.21,40.21,0,0,0,208,181.07Z\"/>", "Outbound": "<path d=\"M146.34,109.66a8,8,0,0,1,0-11.32L180.69,64H160a8,8,0,0,1,0-16h40a8,8,0,0,1,8,8V96a8,8,0,0,1-16,0V75.31l-34.34,34.35a8,8,0,0,1-11.32,0Zm77.54,73.42A56.26,56.26,0,0,1,168,232C88.6,232,24,167.4,24,88A56.26,56.26,0,0,1,72.92,32.12a16,16,0,0,1,16.62,9.51l21.12,47.16,0,.12A16,16,0,0,1,109.39,104c-.18.27-.37.52-.57.77L88,129.45c7.49,15.22,23.41,31,38.83,38.51l24.34-20.71a8.12,8.12,0,0,1,.75-.56,15.93,15.93,0,0,1,15.17-1.4l.13.06,47.11,21.11A16,16,0,0,1,223.88,183.08Zm-15.88-2s-.07,0-.11,0h0l-47-21.06-24.35,20.72a8.44,8.44,0,0,1-.74.56,16,16,0,0,1-15.75,1.14c-18.73-9.05-37.4-27.58-46.46-46.11a16,16,0,0,1,1-15.7,6.13,6.13,0,0,1,.57-.77L96,95.15l-21-47a.61.61,0,0,1,0-.12A40.2,40.2,0,0,0,40,88,128.14,128.14,0,0,0,168,216,40.21,40.21,0,0,0,208,181.07Z\"/>", "Speed to Lead": "<path d=\"M128,40a96,96,0,1,0,96,96A96.11,96.11,0,0,0,128,40Zm0,176a80,80,0,1,1,80-80A80.09,80.09,0,0,1,128,216ZM173.66,90.34a8,8,0,0,1,0,11.32l-40,40a8,8,0,0,1-11.32-11.32l40-40A8,8,0,0,1,173.66,90.34ZM96,16a8,8,0,0,1,8-8h48a8,8,0,0,1,0,16H104A8,8,0,0,1,96,16Z\"/>", "Coach": "<path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H53.39a8,8,0,0,0,7.23-4.57,48,48,0,0,1,86.76,0,8,8,0,0,0,7.23,4.57H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM80,144a24,24,0,1,1,24,24A24,24,0,0,1,80,144Zm136,56H159.43a64.39,64.39,0,0,0-28.83-26.16,40,40,0,1,0-53.2,0A64.39,64.39,0,0,0,48.57,200H40V56H216ZM56,96V80a8,8,0,0,1,8-8H192a8,8,0,0,1,8,8v96a8,8,0,0,1-8,8H176a8,8,0,0,1,0-16h8V88H72v8a8,8,0,0,1-16,0Z\"/>", "Simple Scheduler": "<path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-38.34-85.66a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L116,164.69l42.34-42.35A8,8,0,0,1,169.66,122.34Z\"/>", "Web Chat": "<path d=\"M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128ZM84,116a12,12,0,1,0,12,12A12,12,0,0,0,84,116Zm88,0a12,12,0,1,0,12,12A12,12,0,0,0,172,116Zm60,12A104,104,0,0,1,79.12,219.82L45.07,231.17a16,16,0,0,1-20.24-20.24l11.35-34.05A104,104,0,1,1,232,128Zm-16,0A88,88,0,1,0,51.81,172.06a8,8,0,0,1,.66,6.54L40,216,77.4,203.53a7.85,7.85,0,0,1,2.53-.42,8,8,0,0,1,4,1.08A88,88,0,0,0,216,128Z\"/>", "Human in the Loop": "<path d=\"M201.89,54.66A103.43,103.43,0,0,0,128.79,24H128A104,104,0,0,0,24,128v56a24,24,0,0,0,24,24H64a24,24,0,0,0,24-24V144a24,24,0,0,0-24-24H40.36A88.12,88.12,0,0,1,190.54,65.93,87.39,87.39,0,0,1,215.65,120H192a24,24,0,0,0-24,24v40a24,24,0,0,0,24,24h24a24,24,0,0,1-24,24H136a8,8,0,0,0,0,16h56a40,40,0,0,0,40-40V128A103.41,103.41,0,0,0,201.89,54.66ZM64,136a8,8,0,0,1,8,8v40a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V136Zm128,56a8,8,0,0,1-8-8V144a8,8,0,0,1,8-8h24v56Z\"/>"};
  const prodIco = (n) => `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${PROD_ICON[n] || ""}</svg>`;
  const industriesOf = (c) => { const t = (COMPANY[c.name] || [])[1] || c.industry || "";
    return t.replace(/Energy & Fuel( Delivery)?/, "Energy+Fuel").split(/,\s*|\s*&\s*/).map((x) => x.trim().replace("Energy+Fuel", "Energy & Fuel")).filter(Boolean); };
  // one-line card titles (Dec 11); the long story titles stay on the story pages
  const CARD_T = { "milestone-electric-scaling": "Milestone: Start Small, Scale Fast", "hl-bowman": "HL Bowman: The Best Decision",
    "viking-pest-control": "Viking Pest: Deep CRM Integration", "brody-pennell-direct-mail": "Brody Pennell: Direct Mail at Speed",
    "sila-services": "Sila: One Playbook, 40+ Brands", "gbi-pools-outbound": "GBI Pools: $100K in One Weekend",
    "genz-ryan-outbound": "Genz-Ryan: 115 Jobs in Month One", "granite-comfort": "Granite Comfort: From 9 to 1 Contact Centers", "granite-comfort-people": "Granite Comfort: The People Behind the Bot", "aire-serv": "Aire Serv: After-Hours Booking", "shipley-energy-complexity": "Shipley Energy: Fuel Market, Handled",
    "lodi-garage-door-record-months": "Lodi: New-Build Warranty, Done Right", "rescue-air": "Rescue Air & Plumbing: Every Call Answered", "top-flight-electric": "Top Flight Electric: 10x Booking Rate", "call-dad": "Call Dad: Scaled Instantly with AI", "my-plumber-plus": "My Plumber Plus: Hold Times, Eliminated", "brody-pennell-platform-consolidation": "Brody Pennell: Four Platforms to One",
    "brody-pennell-customer-service-legacy": "Brody Pennell: Customer Service Legacy" };
  // white logo shown over the navy hover; local transparent files where Sanity's logo has a solid ground
  const CARD_LOGO = { "Brody Pennell": "assets/customers/brody-white.svg", "GBI Pools": "assets/customers/gbi-logo.png?v=4", "Shipley Energy": "assets/customers/shipley-white.png?v=1", "Lodi Garage Door": "assets/customers/lodi-lg.webp" }; // Lodi: Sanity has the round badge, which whitens to a blank disc
  // (Dec 15) Esteban: the card title is just the customer; what followed the ":" sits under it as the description
  const cardHead = (c) => { const t = CARD_T[c.slug] || c.headline || c.title || c.name, k = t.indexOf(":");
    if (k > 0) return [t.slice(0, k).trim(), t.slice(k + 1).trim()];
    return t === c.name ? [c.name, ""] : [c.name, t]; };
  const blCard = (c) => { const ind = industriesOf(c)[0], co = COMPANY[c.name];
    const logo = CARD_LOGO[c.name] || (c.logo ? img(c.logo, 400) : "");
    return `<a class="bl-card ch-card2" href="${url(c)}"><span class="bl-card-img${c.thumb ? "" : " cr-skel"}">${c.thumb ? `<img loading="lazy" src="${img(c.thumb, 720)}" alt="">` : ""}${logo ? `<span class="ch-card2-lg"><img loading="lazy" src="${logo}" alt=""></span>` : ""}<span class="ch-card2-go" aria-hidden="true">Read more<span class="ch-card2-go-b"><svg data-lt="arrow-right" data-lt-rot="-45" viewBox="0 0 17 17"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></span></span></span>
    <span class="bl-card-txt"><b title="${esc(c.title || c.name)}">${esc(cardHead(c).filter(Boolean).join(": "))}</b><span class="bl-meta ch-card2-tags"><span class="ch-card2-tag">${ind ? indIco(ind) : ""}<span>${esc(ind || "Home services")}</span></span>${co ? `${co[0] ? `<span class="ch-card2-tag">${I_BLD}<span>${esc(co[0])}</span></span>` : ""}<span class="ch-card2-tag">${I_PIN}<span>${esc(co[2])}</span></span>` : ""}</span></span></a>`; };
  // Early adopters film: the PE story card, swiping through customer quotes (Dec 11); wherever #chQuotes is (customers + demo pages)
    {
      const qBox = document.getElementById("chQuotes");
      const Q_SLUGS = ["brody-pennell-customer-service-legacy", "gbi-pools-outbound", "lodi-garage-door-record-months", "shipley-energy-complexity", "hl-bowman"];
      const QS = Q_SLUGS.map((s) => ALL.find((c) => c.slug === s)).filter((c) => c && c.quote && c.quoteAuthorName);
      const QMARK = '<span class="ch-qmark" aria-hidden="true"><svg viewBox="0 0 448 512"><path fill="currentColor" d="M0 216C0 149.7 53.7 96 120 96l8 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-8 0c-30.9 0-56 25.1-56 56l0 8 64 0c35.3 0 64 28.7 64 64l0 64c0 35.3-28.7 64-64 64l-64 0c-35.3 0-64-28.7-64-64L0 216zm256 0c0-66.3 53.7-120 120-120l8 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-8 0c-30.9 0-56 25.1-56 56l0 8 64 0c35.3 0 64 28.7 64 64l0 64c0 35.3-28.7 64-64 64l-64 0c-35.3 0-64-28.7-64-64l0-136z"/></svg></span>';
      const ARR = '<svg data-lt="arrow-right" viewBox="0 0 17 17" aria-hidden="true"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
      // the moment that matters in each quote, highlighted (Dec 11)
      const HI = { "brody-pennell-customer-service-legacy": ["now it's one, flexible system"], "gbi-pools-outbound": ["all the jobs booked on the board"],
        "lodi-garage-door-record-months": ["closing rates are up to 70%"], "shipley-energy-complexity": ["run 39 instances simultaneously"],
        "hl-bowman": ["The best decision I've ever made"] };
      // condensed for the card (Dec 11): the speaker's own words, trimmed with an ellipsis, so the card never runs past ~4 lines
      const SHORT = { "brody-pennell-customer-service-legacy": "We had four platforms that didn't talk to each other, and now it's one, flexible system.",
        "gbi-pools-outbound": "It was just walking into the office on Monday morning and seeing all the jobs booked on the board.",
        "lodi-garage-door-record-months": "We had our best service month in December… Our closing rates are up to 70%.",
        "shipley-energy-complexity": "This past winter… we were able to run 39 instances simultaneously.",
        "hl-bowman": "The best decision I've ever made for the business." };
      const hiQ = (c) => (HI[c.slug] || []).reduce((t, h) => t.replace(esc(h), `<mark>${esc(h)}</mark>`), esc(SHORT[c.slug] || c.quote));
      const who = (c) => esc(c.quoteAuthorName) + (c.quoteAuthorTitle ? ", " + esc(c.quoteAuthorTitle) : "") + ((c.quoteAuthorTitle || "").includes(c.name) ? "" : ", " + esc(c.name));
      if (qBox && QS.length) {
        qBox.innerHTML = `<div class="ch-q-stack">${QS.map((c, i) => `<figure class="ch-q${i ? "" : " is-on"}" role="tabpanel" id="chQ${i}" aria-hidden="${!!i}">
            <blockquote>${QMARK}${hiQ(c)}</blockquote><figcaption>${who(c)}</figcaption>
            <a class="ch-q-link" href="${url(c)}" tabindex="${i ? -1 : 0}">Read the story ${ARR}</a></figure>`).join("")}</div>`
          + (QS.length > 1 ? `<div class="ch-q-tabs" role="tablist" aria-label="Choose a quote">${QS.map((c, i) => `<button type="button" role="tab" aria-selected="${!i}" aria-controls="chQ${i}" aria-label="${esc(c.name)}"></button>`).join("")}</div>` : "");
        const figs = [...qBox.querySelectorAll(".ch-q")], tabs = [...qBox.querySelectorAll(".ch-q-tabs button")];
        let qi = 0, qt = 0;
        const go = (k) => { qi = (k + figs.length) % figs.length;
          figs.forEach((f, j) => { f.classList.toggle("is-on", j === qi); f.setAttribute("aria-hidden", String(j !== qi)); f.querySelector("a").tabIndex = j === qi ? 0 : -1; });
          tabs.forEach((t, j) => t.setAttribute("aria-selected", String(j === qi))); arm(); };
        const arm = () => { clearTimeout(qt); if (figs.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches && !qBox.matches(":hover")) qt = setTimeout(() => go(qi + 1), 8000); };
        tabs.forEach((t, j) => t.addEventListener("click", () => go(j)));
        qBox.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(qi + 1); if (e.key === "ArrowLeft") go(qi - 1); });
        qBox.addEventListener("mouseenter", () => clearTimeout(qt)); qBox.addEventListener("mouseleave", arm);
        let sx = null;
        qBox.addEventListener("pointerdown", (e) => { sx = e.clientX; });
        qBox.addEventListener("pointerup", (e) => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 40) go(qi + (d < 0 ? 1 : -1)); });
        arm();
      }
    }


  const home = document.getElementById("cmsHome");
  if (home) {
    const feat = ALL.find((c) => c.featured && c.youtubeId) || ALL.find((c) => c.youtubeId) || ALL[0];
    const tiles = ALL.filter((c) => c !== feat).slice(0, 4);
    const fs = impact(feat)[0];
    // horizontal accordion (Figma 3821:24487): one panel per company; the open panel shows the photo, logo, headline number and play;
    // the others are narrow portraits. Hover / focus / click opens a panel; play swaps the photo for the story's video in place.
    // the hero's stories, in order (Carey, Dec 10): Sila, Shipley, Brody, Viking, GBI; the first one opens
    // (Dec 15) Esteban: the five title cards are Sila, Brody, Milestone, Shipley and Granite Comfort
    // (Dec 16) Carey: Granite Comfort out; GBI Pools takes the fifth card
    const HERO = ["sila-services", "brody-pennell-platform-consolidation", "milestone-electric-scaling", "shipley-energy-complexity", "gbi-pools-outbound"];
    const panels = HERO.map((s) => ALL.find((c) => c.slug === s)).filter(Boolean);
    // the open panel's button: the Lottie arrow turned up-right (Dec 11); static svg until the Lottie mounts (btn.js / lottie-icons.js)
    // the open panel's tag (Dec 11): "Read More"; on hover the BLOCK square with the Lottie arrow grows out of it (buttons.css .btn-blk)
    const ARR_BLK = '<svg class="btn-blk-ar" data-lt="arrow-right" viewBox="0 0 17 17"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    const acc = document.getElementById("chFeature");
    acc.className = "ch-acc"; acc.setAttribute("role", "list");
    // accordion headline number per company, taken from each story's own ROI summary; companies without one show their summary line
    const ACC_STATS = { "Brody Pennell": ["90%", "booking rate, up from ~70%"],
      "Sila Services": ["$100M+", "revenue booked through Avoca this year"], "GBI Pools": ["<5 min", "response time, down from 24 hrs"],
      "Shipley Energy": ["39 calls", "handled at once on the coldest days"], "Milestone": ["$10M+", "revenue that flowed through Avoca quarterly"],
      "Granite Comfort": ["9 → 1", "contact centers, with a 20% revenue lift at its pilot brand"] };
    // Sanity's Brody logo is an opaque navy square, which the white logo filter turns into a blank box; use the transparent file
    // hero stills picked over the Sanity hero (Dec 11): Sila = the warehouse hand-truck frame from the Sila film
    const PAN_IMG = { "Sila Services": "assets/segments/sila-stock.jpg?v=2", "Brody Pennell": "assets/customers/brody-main.jpg?v=1",
      "Shipley Energy": "assets/customers/shipley-main.jpg?v=1", "GBI Pools": "assets/customers/gbi-main.jpg?v=1", "Milestone": "assets/customers/milestone.jpg" };
    const PAN_LOGO = { "Brody Pennell": "assets/customers/brody-white.svg" };
    const PAN_LOGO_W = { "Shipley Energy": "assets/customers/shipley-white.png?v=1", "Lodi Garage Door": "assets/customers/lodi-lg.webp" }; // Lodi: Sanity has the round badge, which whitens to a blank disc // wide logos pre-whitened with their layers kept
    acc.innerHTML = panels.map((c, i) => { const s = ACC_STATS[c.name] ? { big: ACC_STATS[c.name][0], text: ACC_STATS[c.name][0] + " " + ACC_STATS[c.name][1] } : null;
      return `<div class="ch-pan${i ? "" : " open"}" role="listitem" data-i="${i}">
        <img class="ch-pan-img" src="${PAN_IMG[c.name] || img(c.hero || c.thumb, 1400)}" alt="" ${i ? 'loading="lazy"' : ""}>
        <button type="button" class="ch-pan-tab" aria-expanded="${!i}" aria-label="${esc(c.name)}"></button>
        <a class="ch-pan-body" href="${url(c)}" tabindex="${i ? -1 : 0}">
          ${PAN_LOGO[c.name] ? `<img class="ch-pan-logo sq" src="${PAN_LOGO[c.name]}" alt="${esc(c.name)}">` : PAN_LOGO_W[c.name] ? `<img class="ch-pan-logo" src="${PAN_LOGO_W[c.name]}" alt="${esc(c.name)}">` : c.logo ? `<img class="ch-pan-logo" src="${img(c.logo, 260)}" alt="${esc(c.name)}">` : `<b class="ch-pan-name">${esc(c.name)}</b>`}
          <span class="ch-pan-stat">${s ? `<b>${esc(s.big)}</b><span>${esc(preview(s.text.replace(s.big, "").replace(/^[\s,.:–-]+/, "").split(/\.\s/)[0].replace(/\s*\([^)]*\)?/g, "").replace(/\.$/, ""), 46))}</span>` : `<span>${esc(preview(c.roiSummary || c.excerpt || "", 60))}</span>`}</span>
        </a>
        <a class="ch-pan-more" href="${url(c)}" tabindex="${i ? -1 : 0}" aria-label="Read the ${esc(c.name)} story">Read More<span class="btn-blk" aria-hidden="true">${ARR_BLK}</span></a>
      </div>`; }).join("");
    const open = (p) => { if (p.classList.contains("open")) return; acc.querySelectorAll(".ch-pan").forEach((x) => { const on = x === p; x.classList.toggle("open", on);
      x.querySelector(".ch-pan-tab").setAttribute("aria-expanded", String(on)); x.querySelector(".ch-pan-body").tabIndex = on ? 0 : -1; const m = x.querySelector(".ch-pan-more"); if (m) m.tabIndex = on ? 0 : -1;
      if (!on) x.querySelector("iframe")?.remove(); vidFor(x, on);
      // the Read More block waits until the panel has finished opening, then plays (if the pointer is still on it)
      clearTimeout(x._st); x.classList.remove("settled");
      if (on) x._st = setTimeout(() => { x.classList.add("settled"); if (x.matches(":hover")) x.querySelector(".ch-pan-more")?.dispatchEvent(new PointerEvent("pointerenter")); }, 650); }); };
    // active panel: opens on its still, then the story's loop (Mux) blur-fades in after 1s; closed panels pause and drop back to the still
    const PAN_VID = { "Sila Services": "y6i7zoryusYRIUq00o3n2lfUXuP012GEC583OOOJw3Mm4", "Brody Pennell": "mB02QvuewYlR26fkzu780202R01WQq556fxH016ucXi17gQs" };
    const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // (Dec 15) phones: a card with a loop shows the loop's first frame (blurred) instead of its still; when the swiper brings it
    // into place the blur lifts and it plays, in step with the slide. Leaving cards blur back and pause.
    const MOB = matchMedia("(max-width: 760px)");
    const mkVid = (x, id) => { let v = x.querySelector(".ch-pan-vid"); if (v) return v;
      v = document.createElement("video"); v.className = "ch-pan-vid"; v.muted = true; v.loop = true; v.playsInline = true; v.preload = "auto"; v.setAttribute("aria-hidden", "true");
      x.querySelector(".ch-pan-img").after(v); const src = `https://stream.mux.com/${id}.m3u8`;
      if (window.Hls && Hls.isSupported()) { const h = new Hls({ capLevelToPlayerSize: true, maxBufferLength: 10, maxMaxBufferLength: 20 }); h.attachMedia(v); h.loadSource(src); } else v.src = src;
      v.addEventListener("loadeddata", () => x.classList.add("has-frame"), { once: true }); return v; };
    function vidFor(x, on) {
      clearTimeout(x._vt); const id = PAN_VID[panels[+x.dataset.i]?.name]; if (!id || RM) return;
      if (MOB.matches) { const v = mkVid(x, id);
        if (on) { v.play().catch(() => {}); x.classList.add("vid-live"); }
        else { x.classList.remove("vid-live"); x._vt = setTimeout(() => { if (!x.classList.contains("open")) { v.pause(); v.currentTime = 0; } }, 500); }
        return; }
      let v = x.querySelector(".ch-pan-vid");
      if (!on) { x.classList.remove("vid-on"); if (v) { v.classList.remove("on"); setTimeout(() => { if (!x.classList.contains("open")) v.pause(); }, 2000); } return; }
      x._vt = setTimeout(() => {
        if (!v) { v = document.createElement("video"); v.className = "ch-pan-vid"; v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("aria-hidden", "true");
          x.querySelector(".ch-pan-img").after(v); const src = `https://stream.mux.com/${id}.m3u8`;
          if (window.Hls && Hls.isSupported()) { const h = new Hls({ capLevelToPlayerSize: true, maxBufferLength: 10, maxMaxBufferLength: 20 }); h.attachMedia(v); h.loadSource(src); } else v.src = src; }
        const show = () => { if (x.classList.contains("open")) { v.classList.add("on"); x.classList.add("vid-on"); } };
        v.play().catch(() => {}); if (v.readyState >= 3) show(); else v.addEventListener("playing", show, { once: true });
      }, 500);
    }
    if (MOB.matches && !RM) acc.querySelectorAll(".ch-pan").forEach((x) => { const id = PAN_VID[panels[+x.dataset.i]?.name]; if (id) mkVid(x, id); });
    vidFor(acc.querySelector(".ch-pan.open"), true); acc.querySelector(".ch-pan.open")?.classList.add("settled");
    // (Dec 15) only the open panel's video plays, and only while the row is on screen: it pauses when scrolled away, resumes on return
    new IntersectionObserver(([e]) => { const v = acc.querySelector(".ch-pan.open .ch-pan-vid"); if (!v) return; if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.2 }).observe(acc);
    // hovering anywhere on a panel plays the Read More block + its Lottie arrow (the arrow's own host is the Read More link)
    acc.querySelectorAll(".ch-pan").forEach((p) => {
      const m = p.querySelector(".ch-pan-more"); if (!m) return;
      // the arrow's Lottie starts a beat after the box has begun sliding out
      p.addEventListener("pointerenter", (e) => { if (e.target === p && p.classList.contains("settled")) m.dispatchEvent(new PointerEvent("pointerenter")); });
      p.addEventListener("pointerleave", (e) => { if (e.target === p) { clearTimeout(p._lt); m.dispatchEvent(new PointerEvent("pointerleave")); } });
    });
    acc.addEventListener("mouseover", (e) => { const p = e.target.closest(".ch-pan"); if (p && matchMedia("(hover: hover)").matches) open(p); });
    acc.addEventListener("focusin", (e) => { const p = e.target.closest(".ch-pan"); if (p) open(p); });
    acc.addEventListener("click", (e) => {
      const p = e.target.closest(".ch-pan"); if (!p) return;
      if (e.target.closest(".ch-pan-tab")) { open(p); p.querySelector(".ch-pan-body").focus({ preventScroll: true }); return; }
    });

    // Early adopters video: early.js

    // Early adopters quote card: runs on its own below (also on the demo page)

    // ---- more customers, blog style (Dec 11): industry chips (from each company's trades), search, product filter, sort, grid / list ----
    // Brody Pennell keeps two cards, Platform Consolidation and Direct Mail; its Customer Service story tells the same
    // four-vendors-into-one story, so it stays reachable by link but is off the grid (Carey, Dec 10)
    const GRID_HIDE = ["aire-serv-granbury"];  // (Dec 15, later) Esteban: Wilson Companies and Aire Serv back on the grid, pinned so they show without Load more;  // (Dec 15) Esteban: Wilson Companies and both Aire Serv stories off the grid  // (Dec 15) Esteban: the Brody Customer Service story is back on the grid
    const POOL = ALL.filter((c) => !GRID_HIDE.includes(c.slug));
    const INDS = Object.keys(IND_ICON).filter((n) => POOL.some((c) => industriesOf(c).includes(n)));
    const PRODS = [...new Set(POOL.flatMap((c) => c.products.map(pname)))].sort();
    const PAGE = 9, st = { ind: "", q: "", prod: "", sort: "new", shown: PAGE };
    try { st.view = localStorage.getItem("avoca-customers-view") || "grid"; } catch (e) { st.view = "grid"; }
    const tEl = document.getElementById("blTopics"), bgrid = document.getElementById("blGrid");
    const SORTS = [["new", "Newest"], ["old", "Oldest"], ["az", "A–Z"]];
    // default order leads with Brody Pennell's platform story (Dec 11); the other sorts are untouched
    const PIN = "brody-pennell-platform-consolidation";
    const PINS = [PIN, "aire-serv", "wilson-companies"], pr = (c) => { const i = PINS.indexOf(c.slug); return i < 0 ? 99 : i; }; // (Dec 15) both Granite Comfort stories next, so they show without Load more
    const sorter = { new: (a, b) => pr(a) - pr(b) || String(b._createdAt).localeCompare(String(a._createdAt)), old: (a, b) => String(a._createdAt).localeCompare(String(b._createdAt)), az: (a, b) => a.name.localeCompare(b.name) };
    const listC = () => { const q = st.q.trim().toLowerCase();
      return POOL.slice().sort(sorter[st.sort]).filter((c) => (!st.ind || industriesOf(c).includes(st.ind)) && (!st.prod || c.products.map(pname).includes(st.prod))
        && (!q || `${c.name} ${c.headline || ""} ${c.title || ""} ${c.excerpt || ""} ${industriesOf(c).join(" ")}`.toLowerCase().includes(q))); };
    const drawC = () => { const l = listC(); bgrid.innerHTML = l.slice(0, st.shown).map(blCard).join("");
      document.getElementById("blEmpty").hidden = !!l.length; document.getElementById("blMoreWrap").hidden = l.length <= st.shown; };
    // (Dec 15) phones: the industry chips become an Industries button whose list opens as a bottom sheet (blog.css, sheet.js)
    const iMenu = document.getElementById("blIndMenu");
    const renderInds = () => { tEl.innerHTML = INDS.map((n) => `<button type="button" class="bl-topic" aria-pressed="${st.ind === n}" data-t="${esc(n)}">${indIco(n)}${esc(n)}</button>`).join("");
      if (!iMenu) return;
      // (Dec 15) "All industries" is the eyebrow (still tappable: clears the filter); each trade carries its icon
      iMenu.innerHTML = `<button type="button" class="bl-menu-h" role="menuitemradio" aria-checked="${!st.ind}" data-ind="">All industries</button>` + INDS.map((n) => `<button type="button" role="menuitemradio" aria-checked="${st.ind === n}" data-ind="${esc(n)}"><span class="bl-mi">${indIco(n)}${esc(n)}</span></button>`).join("");
      document.getElementById("blIndLbl").textContent = st.ind || "Industries"; document.getElementById("blIndBtn").classList.toggle("on", !!st.ind); };
    iMenu?.addEventListener("click", (e) => { const b = e.target.closest("[data-ind]"); if (!b) return; st.ind = b.dataset.ind; st.shown = PAGE; renderInds(); drawC();
      iMenu.hidden = true; document.getElementById("blIndBtn").setAttribute("aria-expanded", "false"); });
    tEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; st.ind = st.ind === b.dataset.t ? "" : b.dataset.t; st.shown = PAGE; renderInds(); drawC(); });
    let tmr; document.getElementById("blSearch").addEventListener("input", (e) => { clearTimeout(tmr); tmr = setTimeout(() => { st.q = e.target.value; st.shown = PAGE; drawC(); }, 120); });
    document.getElementById("blMore").addEventListener("click", () => { st.shown += PAGE; drawC(); });
    const sec = document.querySelector(".ch-more"), pops = [...sec.querySelectorAll(".bl-pop")];
    const closeAll = (except) => pops.forEach((p) => { if (p === except) return; p.querySelector(".bl-menu").hidden = true; p.querySelector(".bl-tool").setAttribute("aria-expanded", "false"); });
    pops.forEach((p) => p.querySelector(".bl-tool").addEventListener("click", (e) => { e.stopPropagation(); const m = p.querySelector(".bl-menu"), open = m.hidden; closeAll(p); m.hidden = !open; e.currentTarget.setAttribute("aria-expanded", String(open)); }));
    document.addEventListener("click", (e) => { if (!e.target.closest(".bl-pop")) closeAll(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });
    const fMenu = document.getElementById("blFilterMenu"), sMenu = document.getElementById("blSortMenu"), fBtn = document.getElementById("blFilterBtn");
    const renderMenus = () => {
      fMenu.innerHTML = `<button type="button" class="bl-menu-h" role="menuitemradio" aria-checked="${!st.prod}" data-prod="">All products</button>` + PRODS.map((p) => `<button type="button" role="menuitemradio" aria-checked="${st.prod === p}" data-prod="${esc(p)}"><span class="bl-mi">${prodIco(p)}${esc(p)}</span></button>`).join("");
      sMenu.innerHTML = SORTS.map(([k, l]) => `<button type="button" role="menuitemradio" aria-checked="${st.sort === k}" data-sort="${k}">${l}</button>`).join("");
      document.getElementById("blSortLbl").textContent = st.sort === "new" ? "Sort" : SORTS.find(([k]) => k === st.sort)[1];
      fBtn.classList.toggle("on", !!st.prod); };
    fMenu.addEventListener("click", (e) => { const b = e.target.closest("[data-prod]"); if (!b) return; st.prod = b.dataset.prod; st.shown = PAGE; renderMenus(); drawC(); closeAll(); });
    sMenu.addEventListener("click", (e) => { const b = e.target.closest("[data-sort]"); if (!b) return; st.sort = b.dataset.sort; st.shown = PAGE; renderMenus(); drawC(); closeAll(); });
    const views = [...sec.querySelectorAll(".bl-view")];
    const setView = (v) => { st.view = v; bgrid.dataset.view = v; views.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === v))); try { localStorage.setItem("avoca-customers-view", v); } catch (e) {} };
    views.forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
    const sw = document.getElementById("blSearchWrap"), si = document.getElementById("blSearch");
    sw.addEventListener("click", () => { sw.classList.add("open"); si.focus(); });
    si.addEventListener("blur", () => { if (!si.value) sw.classList.remove("open"); });
    setView(st.view); renderMenus(); renderInds(); drawC();
  }

  // trades list: customers home and blog home
  {
    const TRADES = [["HVAC", "Heating, cooling and air quality"], ["Pest Control", "Recurring service and one-off treatments"], ["Energy & Fuel Delivery", "Heating oil, propane and service plans"], ["Garage Door", "Repairs, installs and new builds"], ["Automotive", "Repairs, maintenance and inspections"], ["Restoration", "Water, fire and mold damage"], ["Home Improvement", "Roofing, windows and remodels"], ["Plumbing", "Drains, leaks and water heaters"]];
    // (Dec 14) each trade opens its industry page (live paths); trades without one go to Home services
    const TRADE_HREF = { "HVAC": "/industries/hvac", "Pest Control": "/industries/pest-control", "Energy & Fuel Delivery": "/industries/energy", "Garage Door": "/industries/garage-door",
      "Automotive": "/industries/automotive", "Restoration": "/industries/restoration-services", "Home Improvement": "/industries/home-services", "Plumbing": "/industries/plumbing",
      "Electrical": "/industries/electrical", "Roofing": "/industries/roofing", "Movers": "/industries/movers", "Junk Removal": "/industries/junk-removal" };
    const trEl = document.getElementById("chTrades"); if (trEl) trEl.innerHTML = TRADES.map(([t, d]) => `<a href="${TRADE_HREF[t] || "/industries/home-services"}" class="ch-trade"><b>${t}</b>${d ? `<span>${d}</span>` : ""}<svg data-lt="arrow-right" data-lt-rot="-45" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9L9 3M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></a>`).join("");
  }

  // ---------------- CMS story ----------------
  const story = document.getElementById("cmsStory");
  if (story) {
    const slug = (new URLSearchParams(location.search).get("slug") || (location.pathname.match(/^\/customers\/([^/]+)\/?$/) || [])[1]);
    const c = ALL.find((x) => x.slug === slug) || ALL[0];
    document.title = `${c.name} | Avoca customer story`;
    document.getElementById("csTitle").textContent = c.headline;
    // one-line description under the title: the story's ROI summary, else the excerpt's first sentence
    const lede = document.getElementById("csLede");
    if (lede) { const t = c.roiSummary || (c.excerpt || "").split(/(?<=\.)\s/)[0]; lede.textContent = t; lede.hidden = !t; }
    document.title = `${c.headline} | ${c.name} case study | Avoca`;
    const ld = document.createElement("script"); ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: c.headline, name: `${c.name} case study`,
      about: { "@type": "Organization", name: c.name }, publisher: { "@type": "Organization", name: "Avoca", url: "https://www.avoca.ai" },
      ...(c.hero ? { image: img(c.hero, 1400) } : {}) });
    document.head.appendChild(ld);
    document.getElementById("csMedia").innerHTML = c.youtubeId
      ? `<div class="cs-video" data-yt="${esc(c.youtubeId)}"><img src="${img(c.hero, 1600)}" alt=""><button type="button" class="ch-play" aria-label="Play the ${esc(c.name)} story"><svg viewBox="0 0 256 256"><path fill="currentColor" d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/></svg></button></div>`
      : c.hero ? `<img src="${img(c.hero, 1600)}" alt="">` : `<div class="cs-ph cr-skel" aria-hidden="true"></div>`; // no photo in Sanity yet: skeleton, never a stand-in
    const v = story.querySelector(".cs-video");
    if (v) v.addEventListener("click", () => {
      v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.dataset.yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${esc(c.name)} customer story" allow="autoplay; encrypted-media; fullscreen" allowfullscreen frameborder="0"></iframe>`;
    }, { once: true });
    // every impact bullet that isn't "label: before → after" still renders as number / label / grey line (Dec 11): the Sanity
    // bullets come in a few shapes ("Label: $10M+ (quarterly)", "100% call answer rate, with …", "From 11–12x to 16.4x return: …",
    // "… with a 24% booking rate over …"); quotes never become a stat, and two bullets with the same number show once
    const cap1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
    const short = (t) => { t = t.replace(/^[\s,;:.–-]+|[\s,;:.–-]+$/g, "").replace(/^\((.*)\)$/, "$1"); if (t.length > 64) t = t.split(/[;,]\s|\.\s/)[0]; return t.length > 64 ? preview(t, 64) : t; };
    const gist = ({ big, text }) => {
      const t = text.trim(), bq = big.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      let m = t.match(/^from\s+(.+?)\s+to\s+(\S+)\s+([^:]{2,40}):/i);
      if (m) return { num: m[2], label: cap1(m[3]), sub: `from ${m[1]}` };
      m = t.match(/^([^:]{2,48}):\s*(.+)$/);
      if (m) { const [, label, rest] = m, ar = rest.split(/\s*(?:→|->)\s*/);
        if (ar.length > 1) return { num: big, label, sub: short(`from ${ar[0].replace(/\s+to\s+/, "–")}`) };
        return { num: big, label, sub: short(rest.replace(new RegExp(`^(up to\\s+)?${bq}`, "i"), "")) }; }
      m = t.match(new RegExp(`^${bq}\\s+([^,;.]+?)(?:\\s+(with|during|over|for)\\s+|[,;.]\\s*|$)(.*)$`, "i"));
      if (m) return { num: big, label: cap1(m[1]), sub: short(((m[2] ? m[2] + " " : "") + m[3]).trim()) };
      m = t.match(new RegExp(`${bq}\\s+([a-z][a-z\\s-]{2,40}?)(?:\\s+(?:over|with|on|for|in|and)\\b|[,;.]|$)`, "i"));
      return { num: big, label: m ? cap1(m[1]) : short(t), sub: "" };
    };
    const seen = new Set();
    const stats = impact(c).filter((x) => !/^["“]/.test(x.text) && !seen.has(x.big) && seen.add(x.big)).slice(0, 2);
    document.getElementById("csStats").insertAdjacentHTML("afterend", `<div class="cs-rule" aria-hidden="true"><i></i><i></i></div>`);
    // "Booking rate: 65 to 70% → 90%, thousands more booked" → label, before, after, note, with a before / after bar pair
    // when both sides are percentages. Anything else keeps the plain number + line.
    const delta = (s) => {
      // the after side may be a range ("~80% → 85-90%", Milestone)
      const m = s.text.match(/^([^:]{2,48}):\s*(.+?)\s*(?:→|->)\s*([~≈]?\d[\d,.]*(?:\s?[-–]\s?\d[\d,.]*)?\s?(?:%|x)?)\s*(?:[,;.]\s*(.*))?$/i);
      if (!m) { const g = gist(s); return `<div class="cs-stat cs-delta"><div class="cs-sv"><b>${esc(g.num)}</b></div><span class="cs-sl">${esc(g.label)}</span>${g.sub ? `<span class="cs-from">${esc(g.sub)}</span>` : ""}</div>`; }
      const [, label, before, after, note] = m;
      const pc = (t) => { const n = t.match(/\d[\d.]*/g); return /%/.test(t) && n ? Math.min(100, +n[0]) : null; };
      const a = pc(before + (/%/.test(before) ? "" : "%")), b = pc(after);
      const bars = a != null && b != null && /%/.test(after)
        ? `<div class="cs-bars" aria-hidden="true"><span><i style="--w:${a}%"></i><em>Before</em></span><span class="is-after"><i style="--w:${b}%"></i><em>With Avoca</em></span></div>` : "";
      // number first, then the label, then "from …" (Dec 11)
      return `<div class="cs-stat cs-delta"><div class="cs-sv"><b${/\d\s?[-–]\s?\d/.test(after) ? ' class="cs-rng"' : ""}>${esc(after.replace(/^[~≈]/, "").replace(/\s?-\s?/, "–"))}</b></div>`
        + `<span class="cs-sl">${esc(label)}</span><span class="cs-from">from ${esc(before.replace(/\s+to\s+/, "–"))}</span>`
        + `</div>`; // bars + note dropped (Dec 11): label, number, "from" only
    };
    document.getElementById("csStats").innerHTML = stats.map(delta).join("");
    // the site's stat counter: each digit is a 0-9 reel that rolls up into place when the stat scrolls into view (as features.js)
    const STRIP = "0123456789".repeat(2).split("").map((d) => `<span>${d}</span>`).join("");
    let rk = 0;
    document.querySelectorAll("#csStats .cs-sv b").forEach((b) => {
      const txt = b.textContent; b.setAttribute("aria-label", txt);
      b.innerHTML = `<span class="lt-odo" aria-hidden="true">${[...txt].map((ch) => {
        if (!/\d/.test(ch)) return `<span class="od-c">${ch}</span>`;
        const d = +ch, to = d + 10, from = to - (4 + ((rk++ * 3 + d) % 4));
        return `<span class="od"><span class="od-w">${ch}</span><span class="od-s" style="--from:${from};--to:${to}">${STRIP}</span></span>`;
      }).join("")}</span>`;
    });
    const sio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); sio.unobserve(e.target); } }), { rootMargin: "0px 0px -15% 0px", threshold: 0 }); // counts once the stat is 15svh up the screen
    document.querySelectorAll("#csStats .cs-delta").forEach((el) => sio.observe(el));
    // (Dec 15) phones: the stats sit side by side when every number fits its half; otherwise they stack (no divider)
    const statFit = () => { const box = document.getElementById("csStats"); if (!box) return; box.classList.remove("cs-stack"); box.style.removeProperty("--cs-fs");
      if (!matchMedia("(max-width: 900px)").matches) return;
      // shrink the numbers (48px down to 28px) until each fits its half; stack only if even 28px overflows
      const over = () => [...box.querySelectorAll(".cs-sv")].some((sv) => { const b = sv.querySelector("b"); return b && b.scrollWidth > sv.clientWidth + 1; });
      let fs = 48; box.style.setProperty("--cs-fs", fs + "px");
      while (over() && fs > 28) { fs -= 2; box.style.setProperty("--cs-fs", fs + "px"); }
      if (over()) { box.style.removeProperty("--cs-fs"); box.classList.add("cs-stack"); } };
    statFit(); addEventListener("resize", statFit); document.fonts?.ready.then(statFit);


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
    // small context line under the band number: "Booking rate, up from 65–70%" (label and starting value from the impact bullet)
    // per-story context where the band number comes from a quote rather than a "label: before → after" bullet
    const BAND_CTX = { "brody-pennell-platform-consolidation": "of call grading done in minutes" };
    const bandCtx = BAND_CTX[c.slug] || (st ? (() => { const [lab, rest = ""] = st.text.split(/:\s*/, 2), from = (rest.split(/→|->/)[0] || "").trim().replace(/\s+to\s+/, "–");
      return /→|->/.test(rest) ? `${lab}, up from ${from}` : lab.length < 60 ? lab : ""; })() : "");
    // the band never repeats itself (team review, Dec 15): number + label on the left, a different supporting line on the
    // right, all taken from the story's own bullets. Stories not listed here show the number + label only.
    const BAND = {
      "milestone-electric-scaling": ["1,000+", "Jobs booked by the AI CSR every month", "Revenue flowing through Avoca tops $10M a quarter."],
      "hl-bowman": ["70%", "Revenue growth, year over year", "Driven by higher capture and conversion across the funnel."],
      "viking-pest-control": ["100%", "Coverage at peak and after hours", "With zero hold time for callers."],
      "brody-pennell-direct-mail": ["16.4x", "Return on new-customer mailers", "Up from 11–12x with long-time vendors."],
      "sila-services": ["1M+", "Minutes of calls handled by AI", "From January to October ’26."],
      "gbi-pools-outbound": ["50%", "Booked by the next day", "From the membership inspection Outbound Campaign."],
      "genz-ryan-outbound": ["24%", "Booking rate on unsold estimates", "With a 36% response rate over two weeks."],
      "brody-pennell-customer-service-legacy": ["90%", "Booking rate, up from 65–70%", "Thousands of additional appointments captured."],
      "shipley-energy-complexity": ["2x", "Calls answered on peak days", "20 to 30 minute holds on the coldest days fell to zero."],
      "lodi-garage-door-record-months": ["70%", "Closing rate", "After back-to-back record months for service and replacement."],
      "rescue-air": ["$250", "Recovered per call", "From calls that would have been missed before."],
      "top-flight-electric": ["7.5x", "Improvement in conversion", "Booking rate rose from 10% to 75%."],
      "call-dad": ["70%+", "Of booked jobs are repair and service", "The highest-margin category."],
      "my-plumber-plus": ["17%", "Higher booking rate on AI-handled calls", "Compared to the previous overflow process."],
      "aire-serv": ["41%", "Of eligible callers joined a plan", "Creating predictable recurring revenue."],
      "granite-comfort": ["9 → 1", "Contact centers", "Each new brand plugs into 1 platform, 1 CSR team and 1 data view."],
    };
    const bd = bandQ ? null : BAND[c.slug] || (st ? [st.big, gist(st).label, ""] : null);
    const statBanner = st || bd ? `<div class="cs-band${bandQ ? " has-q" : ""}${bd && !bd[2] ? " is-solo" : ""}"><div class="cs-band-n"><b>${esc(bd ? bd[0] : st.big)}</b>${(bd ? bd[1] : bandCtx) && !(bd && bd[2] && !bandQ) ? `<span>${esc(bd ? bd[1] : bandCtx)}</span>` : ""}</div>${bandQ
      ? `<figure class="cs-band-q">${QM}<blockquote>${esc(bandQ[1])}</blockquote><figcaption>${caption(bandQ[2].trim(), (bandQ[3] || "").trim())}</figcaption></figure>`
      : bd[2] ? `<i></i><span>${esc(bd[1] ? `${bd[1]}, ${bd[2].charAt(0).toLowerCase()}${bd[2].slice(1)}` : bd[2])}</span>` : ""}<div class="cs-band-stripes"><i></i><i></i><i></i><i></i></div></div>` : "";
    const h2s = out.map((h, k) => (h.startsWith("<h2") ? k : -1)).filter((k) => k >= 0);
    // (Dec 15) Esteban: the call-player card is off every story
    [[h2s[4] ?? out.length, statBanner], [h2s[2] ?? Math.min(out.length, 4), quoteCard]].forEach(([at, html]) => { if (html) out.splice(at, 0, html); });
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

    const SIDE_LOGO = { "Genz-Ryan": "assets/customers/genzryan-lg.png" }; // Sanity's Genz-Ryan logo is white, invisible on the cream tile
    const co = COMPANY[c.name] || [null, c.industry, null];
    const row = (ic, t) => (t ? `<li><span class="ic">${ic}</span>${esc(t)}</li>` : "");
    // (Dec 15) phones: company + product facts as one horizontal row of tags under the stats (the sidebar copy is hidden there)
    { const tags = [[I_BLD, co[0]], [I_TRADE, co[1] || c.industry], [I_PIN, co[2]], ...productsOf(c).map((p) => [P_ICONS[p] || I_PROD, p])].filter(([, t]) => t);
      const sb = document.getElementById("csStats");
      const nCo = tags.length - productsOf(c).length; // company facts first, then products, with a divider between the two groups
      if (sb && tags.length) sb.insertAdjacentHTML("afterend", `<ul class="cs-mtags" aria-label="Company and Avoca products">${tags.map(([ic, t], i) => `${i === nCo && i ? '<li class="cs-mtags-div" aria-hidden="true"></li>' : ""}<li><span class="ic">${ic}</span>${esc(t)}</li>`).join("")}</ul>`); }
    document.getElementById("csSide").innerHTML = `
      <a class="cs-back" href="customers.html"><svg data-lt="arrow-right" data-lt-rot="-135" viewBox="0 0 12 12" aria-hidden="true"><path d="M9 9L3 3M8 3H3v5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>All Customers</a>
      <div class="cs-brand" itemscope itemtype="https://schema.org/Organization">${c.logo ? `<img src="${SIDE_LOGO[c.name] || img(c.logo, 400)}" alt="${esc(c.name)} logo" itemprop="logo">` : ""}<span class="cs-brand-txt"><span class="cs-brand-name" itemprop="name">${esc(c.name)}</span><span class="cs-brand-sub">Case study</span></span></div>
      <div class="cs-group"><p class="cs-eb">Company</p><ul>${row(I_BLD, co[0])}${row(I_TRADE, co[1] || c.industry)}${row(I_PIN, co[2])}</ul></div>
      ${productsOf(c).length ? `<div class="cs-group"><p class="cs-eb">Avoca products</p><ul>${productsOf(c).map((p) => row(P_ICONS[p] || I_PROD, p)).join("")}</ul></div>` : ""}
      <div class="cs-stick">
        ${toc.length ? `<nav class="cs-toc" aria-label="On this page">${toc.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join("")}</nav>` : ""}
        <div class="cs-form" id="csForm">
          <form class="cs-f1" novalidate><label class="cta-f cs-email"><input type="email" placeholder="Business Email" autocomplete="email"></label><p class="cs-err" hidden>Add in your business email.</p><button type="submit" class="btn" data-variant="shift" data-tone="navy">Get Started</button></form>
          <form class="cs-f2" hidden novalidate><div class="cs-fields">${(document.querySelector("#ctaStep2 .cta-fields") || {}).innerHTML || ""}</div><p class="dm-terms">By booking a demo, you agree to our <a href="/legal/terms-and-conditions">Terms and Conditions</a>.</p><button type="submit" class="btn" data-variant="shift" data-tone="navy">Book a Demo</button></form>
          <p class="cs-done" hidden>Thanks, we’ll be in touch shortly.</p>
        </div>
      </div>`;
    // sidebar demo form: email first, then the second step opens below it (one column)
    const sf = document.getElementById("csForm"), f1 = sf.querySelector(".cs-f1"), f2 = sf.querySelector(".cs-f2");
    f1.addEventListener("submit", (e) => {
      e.preventDefault();
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f1.querySelector("input").value.trim());
      sf.querySelector(".cs-err").hidden = ok; if (!ok) return;
      f1.hidden = true; f2.hidden = false; sf.classList.add("open"); // step 2 replaces the email (Dec 14)
    });
    // step 2 hands the lead to Chili Piper's scheduler (cta-form.js), like every other demo form on the site
    f2.addEventListener("submit", (e) => { e.preventDefault(); if (window.avocaCheck && !window.avocaCheck(f2)) return; window.avocaBook?.(f2, f1.querySelector("input").value); f1.hidden = f2.hidden = true; sf.querySelector(".cs-done").hidden = false; });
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
      // measure the block where it sits in the flow, not where it's pinned: run while scrolled, the stuck position pushed the
      // divider far down the page (blank gap under the stats) or left the contents list above it (Dec 11)
      stick.style.position = "static";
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
      stick.style.position = "";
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
      setTimeout(() => { grid.innerHTML = picks.map(blCard).join(""); grid.classList.remove("swap"); }, grid.children.length ? 180 : 0);
    }
    tagEl.addEventListener("click", (e) => { const b = e.target.closest(".mc-tag"); if (!b) return; on.delete(b.dataset.k); renderMore(); });
    renderMore();
  }
})();


// "More customer stories": the frame's top corner squares sit where the rails meet the line under the filter tags
(() => {
  const sec = document.querySelector(".ch-more"), bar = sec && sec.querySelector(".bl-bar");
  if (!sec || !bar) return;
  const place = () => { const y = bar.getBoundingClientRect().bottom - sec.getBoundingClientRect().top - 11.5;
    sec.querySelectorAll(".bp-frame .tl, .bp-frame .tr").forEach((i) => { i.style.top = y + "px"; });
    // the line under the tags runs out to the frame rails
    const f = sec.querySelector(".bp-frame"), fr = (f || sec).getBoundingClientRect(), br = bar.getBoundingClientRect();
    bar.style.setProperty("--to-l", (br.left - fr.left) + "px"); bar.style.setProperty("--to-r", (fr.right - br.right) + "px"); };
  place(); addEventListener("resize", place); document.fonts && document.fonts.ready.then(place);
})();

// topic tags row: mark which edges are clipped so blog.css fades them (the row scrolls instead of squashing the tags)
(() => {
  const t = document.querySelector(".blog-home .bl-topics"); if (!t) return;
  const set = () => { const l = t.scrollLeft > 2, r = t.scrollLeft + t.clientWidth < t.scrollWidth - 2; t.dataset.fade = [l && "l", r && "r"].filter(Boolean).join(" "); };
  t.addEventListener("scroll", set, { passive: true }); addEventListener("resize", set);
  new ResizeObserver(set).observe(t); new MutationObserver(set).observe(t, { childList: true }); set();
})();
