/* Avoca hero carousel — 4 scenes sharing a phone frame, a glass panel and a header row
 * of "chips" (circles/pills) that morph position, width, color and content between scenes.
 * ?speed=0.5 slows everything down for timing review.
 */
(() => {
  const A = "assets/";
  const SPEED = Math.max(0.1, parseFloat(new URLSearchParams(location.search).get("speed")) || 1);
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Masthead variant B (A/B test): shorter 3.5s stages, 2-line call, customer-side campaign sequence, team notifications
  const HB = document.body.dataset.hero === "b";
  const HC = document.body.dataset.heroV === "c"; // variant C = B, but the team alerts land together (parallel work)

  // ---------- icons: Font Awesome 7 Utility ----------
  // Paste Avoca's Font Awesome Pro kit ID here (kit.fontawesome.com/<ID>.js). Until then the
  // inline SVG fallbacks render, so the page still works without the kit.
  const FA_KIT = "";
  const FA_STYLE = "fa-utility fa-semibold";
  if (FA_KIT) {
    const k = document.createElement("script");
    k.src = `https://kit.fontawesome.com/${FA_KIT}.js`; k.crossOrigin = "anonymous";
    document.head.appendChild(k);
  }
  const fa = (name, fallback, cls = "") => (FA_KIT ? `<i class="${FA_STYLE} fa-${name} ${cls}" aria-hidden="true"></i>` : fallback);
  const PHONE = '<svg class="glyph" viewBox="0 0 24 24"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1z"/></svg>';
  const HANGUP = PHONE.replace('class="glyph"', 'class="glyph" style="rotate:135deg"');
  const USERS = '<svg viewBox="0 0 20 16"><path fill="currentColor" d="M7 8a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm-2.5 1.2A4.5 4.5 0 0 0 0 13.7V15h14v-1.3a4.5 4.5 0 0 0-4.5-4.5zM14.5 8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6zm.8 1.2h-1a5.6 5.6 0 0 1 1.7 4.5V15H20v-1.4a4.4 4.4 0 0 0-4.7-4.4z"/></svg>';
  const ICON_SVG = {
    redo: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M13.5 8A5.5 5.5 0 1 1 11.9 4.1"/><path d="M13.5 2.5v3.2h-3.2"/></svg>',
    megaphone: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M2 6.5h2.5L11 3v10L4.5 9.5H2z"/><path d="M4.5 9.5l1 4h2l-.8-3.2M13.5 6.5v3"/></svg>',
    mailbox: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M4.5 4h7a3 3 0 0 1 3 3v5h-13V7a3 3 0 0 1 3-3z"/><path d="M4.5 4a3 3 0 0 1 3 3v5M10 7h2.5"/></svg>',
  };

  const ICON = {
    redo: fa("arrow-rotate-right", ICON_SVG.redo),
    megaphone: fa("megaphone", ICON_SVG.megaphone),
    mailbox: fa("mailbox", ICON_SVG.mailbox),
  };
  const I_USERS = fa("users", USERS);
  const I_PHONE = fa("phone", PHONE, "glyph");
  const I_HANGUP = fa("phone-hangup", HANGUP, "glyph");
  const I_TEXT = fa("message-arrow-up-right", '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M3 4.5A1.5 1.5 0 0 1 4.5 3h11A1.5 1.5 0 0 1 17 4.5v8a1.5 1.5 0 0 1-1.5 1.5H8l-4 3v-3h0A1 1 0 0 1 3 13z"/><path d="M8 10.5l4-4M8.8 6.5H12v3.2" stroke-linecap="round"/></svg>');
  const I_CALL = fa("phone-arrow-up-right", '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M4 3.5h3l1.5 3.5-2 1.3a9 9 0 0 0 5.2 5.2l1.3-2 3.5 1.5v3a1.5 1.5 0 0 1-1.6 1.5A14 14 0 0 1 2.5 5.1 1.5 1.5 0 0 1 4 3.5z"/><path d="M12 8l5-5M13.5 3H17v3.5" stroke-linecap="round"/></svg>');
  const I_MAIL = fa("mailbox", '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M6 5h8.5A3.5 3.5 0 0 1 18 8.5V15H2V9a4 4 0 0 1 4-4z"/><path d="M6 5a4 4 0 0 1 4 4v6M12.5 9H15"/></svg>');
  const I_CHECK = fa("square-check", `<img src="${A}check.svg" width="15" height="15" alt="">`, "i-check");
  const I_PROBLEM = fa("triangle-exclamation", `<img src="${A}icon-problem.svg" width="14" height="14" alt="">`, "i-muted");
  const I_APPT = fa("calendar", `<img src="${A}icon-appt.svg" width="14" height="14" alt="">`, "i-muted");

  // ---------- header chips: 5 per scene, [x, width, bg, face]; face null = hidden ----------
  const GREY = "rgba(217,217,217,.3)", CREAM = "#f5f2ec";
  const FACES = {
    joseph: `<img class="cover" src="${A}avatar.webp" alt="">`,
    // Apple SF Symbols from the Figma (phone.down.circle.fill / phone.circle.fill)
    decline: `<img class="sf" src="${A}phone-decline.svg" width="52" height="51" alt="Decline">`,
    accept: `<img class="sf" src="${A}phone-accept.svg" width="51" height="51" alt="Accept">`,
    google: `<img src="${A}google.svg" width="105" height="32" alt="Google">`,
    yelp: `<img src="${A}src-1.svg" width="51" height="51" alt="Yelp">`,
    thumbtack: `<img src="${A}src-2.svg" width="51" height="51" alt="Thumbtack">`,
    angi: `<img src="${A}src-3.svg" width="51" height="51" alt="Angi">`,
    avocaSpin: `<img class="spin" src="${A}avoca-spin.svg" width="32" height="31" alt="Avoca">`,
    rehash: `<div class="rehash-pill"><img class="spin" src="${A}avoca-spin-blue.svg" width="26" height="26" alt="Avoca"><b>Rehash</b></div>`,
    // Font Awesome 7 (message / phone / envelope), inlined as SVG
    stepText: `<div class="step-pill"><svg class="fa ic-r" viewBox="0 0 256 256"><path fill="currentColor" d="M216,48H40A16,16,0,0,0,24,64V224a15.85,15.85,0,0,0,9.24,14.5A16.13,16.13,0,0,0,40,240a15.89,15.89,0,0,0,10.25-3.78l.09-.07L83,208H216a16,16,0,0,0,16-16V64A16,16,0,0,0,216,48ZM216,192H80a8,8,0,0,0-5.23,1.95L40,224V64H216Z"/></svg><svg class="fa ic-f" viewBox="0 0 256 256"><path fill="currentColor" d="M232,64V192a16,16,0,0,1-16,16H83l-32.6,28.16-.09.07A15.89,15.89,0,0,1,40,240a16.13,16.13,0,0,1-6.8-1.52A15.85,15.85,0,0,1,24,224V64A16,16,0,0,1,40,48H216A16,16,0,0,1,232,64Z"/></svg></div>`,
    stepCall: `<div class="step-pill"><svg class="fa ic-r" viewBox="0 0 256 256"><path fill="currentColor" d="M222.37,158.46l-47.11-21.11-.13-.06a16,16,0,0,0-15.17,1.4,8.12,8.12,0,0,0-.75.56L134.87,160c-15.42-7.49-31.34-23.29-38.83-38.51l20.78-24.71c.2-.25.39-.5.57-.77a16,16,0,0,0,1.32-15.06l0-.12L97.54,33.64a16,16,0,0,0-16.62-9.52A56.26,56.26,0,0,0,32,80c0,79.4,64.6,144,144,144a56.26,56.26,0,0,0,55.88-48.92A16,16,0,0,0,222.37,158.46ZM176,208A128.14,128.14,0,0,1,48,80,40.2,40.2,0,0,1,82.87,40a.61.61,0,0,0,0,.12l21,47L83.2,111.86a6.13,6.13,0,0,0-.57.77,16,16,0,0,0-1,15.7c9.06,18.53,27.73,37.06,46.46,46.11a16,16,0,0,0,15.75-1.14,8.44,8.44,0,0,0,.74-.56L168.89,152l47,21.05h0s.08,0,.11,0A40.21,40.21,0,0,1,176,208Z"/></svg><svg class="fa ic-f" viewBox="0 0 256 256"><path fill="currentColor" d="M231.88,175.08A56.26,56.26,0,0,1,176,224C96.6,224,32,159.4,32,80A56.26,56.26,0,0,1,80.92,24.12a16,16,0,0,1,16.62,9.52l21.12,47.15,0,.12A16,16,0,0,1,117.39,96c-.18.27-.37.52-.57.77L96,121.45c7.49,15.22,23.41,31,38.83,38.51l24.34-20.71a8.12,8.12,0,0,1,.75-.56,16,16,0,0,1,15.17-1.4l.13.06,47.11,21.11A16,16,0,0,1,231.88,175.08Z"/></svg></div>`,
    // mailbox (FA's is Pro-only): drawn to match FA regular weight
    stepMail: `<div class="step-pill"><svg class="fa ic-r" viewBox="0 0 512 512" fill="none" stroke="currentColor" stroke-width="40" stroke-linejoin="round" stroke-linecap="round"><path d="M144 112h224a112 112 0 0 1 112 112v176H32V224a112 112 0 0 1 112-112z"/><path d="M144 112a112 112 0 0 1 112 112v176"/><path d="M336 256V176h64"/></svg><svg class="fa ic-f" viewBox="0 0 512 512" stroke-linejoin="round" stroke-linecap="round"><path fill="currentColor" stroke="currentColor" stroke-width="40" d="M144 112h224a112 112 0 0 1 112 112v176H32V224a112 112 0 0 1 112-112z"/><path fill="none" stroke="#7DB5EC" stroke-width="32" d="M144 152a80 80 0 0 1 80 80v150M336 256V176h64"/></svg></div>`,
    campaign: `<div class="camp-pill"><small>${I_USERS}<span>Rehash Campaign · pulled from your CRM</span></small><b>655 Declined Services</b></div>`,
    acme: `<img src="${A}acme.webp" width="63" height="23.6" style="margin-left:-6px" alt="ACME">`,
    av1: `<img class="cover" src="${A}av1.webp" alt="">`,
    av2: `<img class="cover" src="${A}av2.webp" alt="">`,
    av3: `<img class="cover" src="${A}av3.webp" alt="">`,
    av4: `<img class="cover" src="${A}av4.webp" alt="">`,
  };
  const CHIPS = [
    [[5, 52, "#fff", "joseph"], [65, 51, GREY, null], [192, 52, "#0B4A9E", "decline"], [252, 51, "#0072CE", "accept"], [252, 51, GREY, null]],
    [[0, 137.7, "#fff", "google"], [141.7, 51.1, GREY, "yelp"], [196.8, 51.1, GREY, "thumbtack"], [251.9, 51.1, GREY, "angi"], [251.9, 51.1, GREY, null]],
    [[0, 137.7, "#fff", "rehash"], [141.7, 51.1, GREY, "stepText"], [196.8, 51.1, GREY, "stepCall"], [251.9, 51.1, GREY, "stepMail"], [251.9, 51.1, GREY, null]],
    HB ? [[3.8, 112, "#fff", "acme"], [177.9, 51.1, GREY, "av1"], [212.9, 51.1, GREY, "av2"], [247.9, 51.1, GREY, "av3"], [247.9, 51.1, GREY, null]]   // B: three people, matching the three notifications
       : [[3.8, 112, "#fff", "acme"], [142.9, 51.1, GREY, "av1"], [177.9, 51.1, GREY, "av2"], [212.9, 51.1, GREY, "av3"], [247.9, 51.1, GREY, "av4"]],
  ];
  // B/C: one glass box size for every scene and a steady phone outline, so only the product content changes
  const GLASS = HB ? Array(4).fill([174, 93.72, 303, 248.56, 14.38]) : [
    [174, 93.72, 303, 248.56, 14.38],
    [178, 96, 295, 242, 14],
    [174, 93.72, 303, 248.56, 14.38],
    [178, 96, 295, 221, 14],
  ];
  const FRAME_OPACITY = HB ? [1, 1, 1, 1] : [1, 1, 0.3, 1];

  // ---------- scene content ----------
  const TRANSCRIPT = HB ? [
    ["a", "Sorry to hear your AC is broken! Would 8 AM tomorrow work?"],
    ["c", "Yes, that's perfect. Book it."],
  ] : [
    ["c", "My AC just died. It's 18 years old, so I think it's time for a new one."],
    ["a", "Sorry about that, Joseph! A comfort advisor can come quote a new system. How does 8–10 AM tomorrow work?"],
    ["c", "Tomorrow at 8 is perfect."],
    ["a", "You're booked ✓ Tomorrow, 8–10 AM. We'll text you when we're on the way."],
  ];
  const SMS = HB ? [
    ["a", "Hi Mark! Got your propane request. Running low?", 250],
    ["me", "Yeah.. basically empty.<br>Can someone come today?", 800],
    ["a", "How’s 8-10am looking for you?", 1650],
  ] : [
    ["a", "Hi Mark! Got your propane request. Running low?", 300],
    ["me", "Yeah.. basically empty.<br>Would you be able to bring someone over right away?", 1450],
    ["a", "How’s 8-10am looking for you?", 2800],
  ];
  // Rehash funnel: people who book, reply or opt out drop off before the next touch.
  const AUD = (() => {
    const COLS = 18, ROWS = 8, n = COLS * ROWS;
    let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const order = [...Array(n).keys()].sort(() => rnd() - 0.5);
    const roles = Array(n).fill("");
    // per touch: [booked, dropped]  → 8 booked total; ~35% gone by the end (replied, booked elsewhere, opted out)
    [[3, 26], [3, 12], [2, 9]].reduce((p, [b, d], k) => {
      order.slice(p, p + b).forEach((i) => (roles[i] = "b" + (k + 1)));
      order.slice(p + b, p + b + d).forEach((i) => (roles[i] = "d" + (k + 1)));
      return p + b + d;
    }, 0);
    return { COLS, ROWS, roles };
  })();
  const TOUCHES = [
    { day: 1, name: "Outbound Text", reached: 655, replied: 13, booked: 3, total: 1980 },
    { day: 3, name: "AI Call", reached: 524, replied: 20, booked: 6, total: 3940 },
    { day: 10, name: "Direct Mail", reached: 471, replied: 24, booked: 8, total: 5240 },
  ];
  const FLOW = [[I_TEXT, "Outbound Text", "Day 1", 655], [I_CALL, "AI Call", "Day 3", 524], [I_MAIL, "Direct Mail", "Day 10", 471]];
  const SUGGEST = [["redo", "Rehash campaign", 5203], ["megaphone", "Upsell Opportunities", 12450], ["mailbox", "Build a Direct Mail campaign", 8293]];
  const CHART = { dots: [[36, 73], [87, 82], [139, 116], [190, 100], [241, 141]], vals: [[102, "Jun"], [99, "Jul"], [91, "Aug"], [95, "Sep"], [83, "Oct"]], guides: [82, 119, 156] };
  const TABS = ["Answer Every Call", "Respond Instantly", "Fill Your Board", "Activate Your Team"];
  const ORDER = [3, 2, 1, 0]; // display + play order (reversed): Activate Your Team → … → Answer Every Call
  const nextOf = (i, d = 1) => ORDER[(ORDER.indexOf(i) + d + ORDER.length) % ORDER.length];
  // headline ending per stage: "Growth lives in …"
  const HEADS = ["every call", "every lead", "every opportunity", "your team"];
  // The booked job is one persistent card; these values flip in at the end of each stage.
  const JOBS = [
    { id: "#48213", problem: "Broken Unit", appt: "Tomorrow, 8–10 AM", amount: 8495, label: "HVAC replacement",
      pre: { status: "live", appt: "Scheduling…" } },
    { id: "#48214", problem: "Out of propane", appt: "Today, 8–10 AM", amount: 1071, label: "Propane fill, 400 gal",
      pre: { status: "texting", appt: "Pending" } },
    // campaign card: top = jobs booked so far, bottom = campaign revenue total (both climb per touch)
    { id: "Rehash", l1: "Declined services", problem: "655", l2: "Replied", appt: "24%", amount: 5240, label: "Campaign total",
      statusText: "8 Jobs Booked", pre: { status: "live", statusText: "Running", appt: "0%", amount: 0 } },
    { id: "#48216", problem: "Aging roof", appt: "Mon, 9–11 AM", amount: 14250, label: "Roof replacement",
      pre: { status: "outreach", appt: "Pending" } },
  ];

  // ---------- timing (ms at speed 1) ----------
  // Each stage: header morphs → glass-box animation (MID ms) → job card updates → hold → next.
  const T = HB ? { ring: 600, firstLine: 500, wordStagger: 30, holdPerWord: 70, holdMin: 700, gap: 120, roll: 900, hold: 3000 }
              : { ring: 800, firstLine: 900, wordStagger: 30, holdPerWord: 100, holdMin: 850, gap: 160, roll: 1500, hold: 3000 };
  const P0 = (() => {
    let t = T.firstLine;
    const lines = TRANSCRIPT.map(([who, text]) => {
      const words = text.split(/\s+/).length;
      const item = { who, text, at: t };
      t += words * T.wordStagger + 250 + Math.max(T.holdMin, words * T.holdPerWord) + T.gap;
      return item;
    });
    return { lines, end: t - T.gap };
  })();
  const MID = HB ? [P0.end, 1900, 2300, 3000] : [P0.end, 3300, 6900, 4900];
  // each stage ends 0.75s after its last motion: the job number finishing its roll (stages 1–3),
  // or the "Rehash campaign live" title flip (stage 4, which has no job card roll)
  // pause after each stage's last motion before moving on: 0.5s after the call, 1s after the others
  const END_PAUSE = [500, 1000, 1000, 1000], LAST_DIGIT = 300;
  // call stage: the job card only flips to Booked (no number roll), so move on right after the last line + that flip
  const lastLine = P0.lines[P0.lines.length - 1];
  const CALL_END = lastLine.at + lastLine.text.split(/\s+/).length * T.wordStagger + 600;
  const stageLength = HB ? (i) => (i === 1 ? 4000 : HC && i === 3 ? 3800 : 5500) : (i) => (i === 0 ? CALL_END - 250 : i === 3 ? 5100 + 550 : MID[i] + 250 + T.roll + LAST_DIGIT) + END_PAUSE[i];

  // ---------- build DOM ----------
  const vis = document.getElementById("visual");
  vis.innerHTML = `
    <img class="photo behind sc" data-s="2" src="${A}auto-shop-illo.webp" alt="Mechanic working under a car on a lift" style="left:235px;top:90px;width:396px;height:495px;object-fit:contain;object-position:bottom">
    <div class="v-glass" id="glass"></div>
    <div class="v-frame" id="frame"></div>

    <div class="sc panel" data-s="0" id="p0" style="z-index:2;left:174px;top:93.72px;width:303px;height:248.56px">
      <div class="t-head"><span class="t-who" id="who"><span class="t-speaker" id="speaker"></span></span><span class="eq">${"<i></i>".repeat(4)}</span></div>
      <div class="t-lines" id="lines"></div>
    </div>
    <img class="photo sc" data-s="0" src="${A}techs.webp" alt="HVAC technicians servicing an outdoor unit" style="left:231px;top:208px;width:565px;height:377px;object-fit:cover;scale:-1 1">

    <div class="sc panel" data-s="1" style="z-index:2;left:178px;top:96px;width:295px;height:242px"><div class="sms-view"><div class="sms" id="sms"></div></div></div>
    <img class="photo sc" data-s="1" src="${A}propane-tech.webp" alt="Propane technician" style="left:170px;top:75px;width:684px;height:504px">

${HB ? "" : `    <div class="sc panel" data-s="2" style="z-index:2;left:174px;top:93.72px;width:303px;height:248.56px">
      <div class="aud-wrap" id="audWrap">
        <div class="aud-head"><span class="aud-day">Day <span class="flip" id="audDay"><span>1</span></span></span><span class="aud-step flip" id="audStep"><span>Outbound Text</span></span></div>
        <div class="aud" id="aud" style="--cols:${AUD.COLS}">${AUD.roles.map((r, i) => `<i class="dot" data-r="${r}" style="--d:${(i % AUD.COLS) * 26 + Math.floor(i / AUD.COLS) * 14}ms"></i>`).join("")}</div>
        <div class="aud-stats"><span><b id="audReached">655</b> reached</span><span><b id="audReplied">0</b>% replied</span><span class="hl"><b id="audBooked">0</b> booked</span></div>
      </div>
    </div>`}
    ${HB ? `<div class="sc panel b-seq" data-s="2" style="z-index:2;left:174px;top:93.72px;width:303px;height:248.56px">
      <div class="b-day"><span class="flip" id="bDay"><span>Day 1</span></span></div>
      <div class="b-step b-sms"><span class="b-from">Coolpoint HVAC</span><p>Hi Dana, your AC quote is still open. Want $200 off if you book this week?</p></div>
      <div class="b-step b-call"><span class="b-av">C</span><span class="b-cl"><b>Coolpoint HVAC</b><span>Incoming call…</span></span><span class="b-btn no">${I_HANGUP}</span><span class="b-btn yes">${I_PHONE}</span></div>
      <div class="b-step b-mail"><div class="b-post">
        <div class="b-post-img" style="background-image:url(${A}techs.webp)"></div>
        <div class="b-post-copy"><span class="b-post-brand">COOLPOINT HVAC</span><b>Fall tune-up</b><span class="b-post-price">$89</span><span class="b-post-cta">Book by Oct 31 · coolpointhvac.com</span></div>
        <div class="b-post-stripes"><i></i><i></i><i></i><i></i></div>
      </div></div>
    </div>` : ""}

    <div class="sc panel" data-s="3" style="z-index:2;left:178px;top:96px;width:295px;height:221px">
      <div class="chart" id="chart">
        <p class="ttl">Job board activity</p><p class="sub">Decreasing</p><div class="badge">LOW</div>
        ${CHART.guides.map((y) => `<div class="guide" style="top:${y}px"></div>`).join("")}
        <svg class="line" viewBox="0 0 207.5 71" fill="none"><path d="M1.5 1.5L52.5 10.5L104.5 45L155.5 28.5L206 69.5" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
        ${CHART.dots.map(([x, y], i) => `<div class="dot" style="left:${x}px;top:${y}px;transition-delay:${0.35 + i * 0.25}s"></div>`).join("")}
        <div class="vals">${CHART.vals.map(([v, m], i) => `<div style="transition-delay:${0.4 + i * 0.25}s"><b>${v}</b><span>${m}</span></div>`).join("")}</div>
      </div>
    </div>
    <img class="photo sc fade-r" data-s="3" src="${A}roofer-lg.webp" alt="Roofer installing shingles" style="left:44px;top:149px;width:869px;height:436px">
    <div class="job-card" id="job" style="left:167px;top:361px;width:323.96px">
      <div class="jc-main">
      <div class="job-status">
        <span class="booked" id="status"><span class="st-ico">${I_CHECK}<i class="st-dot"></i></span><span class="flip" data-f="status"></span></span>
        <span class="job-id"><span class="flip" data-f="id"></span></span>
      </div>
      <div class="job-details">
        <div class="row"><span class="lbl">${I_PROBLEM}<span class="flip" data-f="l1"></span></span><span class="val"><span class="flip" data-f="problem"></span></span></div>
        <div class="row"><span class="lbl">${I_APPT}<span class="flip" data-f="l2"></span></span><span class="val"><span class="flip" data-f="appt"></span></span></div>
      </div>
      <div class="divider"></div>
      <div class="estimate"><span class="amount" id="amount"></span><span class="amount-label"><span class="flip" data-f="label"></span></span></div>
      </div>
      <div class="jc-ai" id="jcAi">
        <div class="hd" id="aiHd"><span class="ai-ico"><img class="ai-logo" src="${A}logo-navy.svg" width="18" height="17" alt=""><span class="ai-grid"><i style="--d:0"></i><i style="--d:1"></i><i style="--d:2"></i><i style="--d:3"></i><i style="--d:1"></i><i style="--d:2"></i><i style="--d:3"></i><i style="--d:4"></i><i style="--d:2"></i><i style="--d:3"></i><i style="--d:4"></i><i style="--d:5"></i><i style="--d:3"></i><i style="--d:4"></i><i style="--d:5"></i><i style="--d:6"></i></span></span><span class="flip" id="aiTitle"></span></div>
        <div class="rows"><div class="rows-in">${SUGGEST.map(([ic, l, n]) => `<div class="r"><span class="l">${ICON[ic]}${l}</span><span class="n">${I_USERS}<span data-n="${n}">0</span></span></div>`).join("")}</div></div>
      </div>
    </div>

    ${HB ? `<div class="b-notes sc" data-s="3" id="bNotes">${[["Owner", "Next week\u2019s board is thin", "3 days still have open slots. Run a rehash to fill them?", "av1"], ["CSR Manager", "2 CSRs are booking less", "Here\u2019s call feedback to get their booking rates back up.", "av2"], ["Technician", "Your pre-job brief is ready", "Today\u2019s visit has 2 upsell opportunities: filter plan and a smart thermostat.", "av3"]].map(([r, t, d, av]) => `<div class="b-note"><span class="b-av-sm" style="background-image:url(${A}${av}.webp)"></span><span class="b-nt"><em class="b-role">${r}</em><b>${t}</b><span>${d}</span></span></div>`).join("")}</div>` : ""}
    <div class="bk-stack" id="bkStack" style="left:167px;width:323.96px;top:430px"></div>
    <div class="v-head" id="head">${'<div class="chip hidden"></div>'.repeat(5)}</div>
    <div class="v-caller hidden" id="caller"><span class="channel" id="channel">mobile</span><span class="name">Joseph Smith</span></div>
  `;

  const $ = (id) => document.getElementById(id);
  const chips = [...$("head").children];
  const glass = $("glass"), frame = $("frame"), caller = $("caller");
  const sceneEls = (i) => vis.querySelectorAll(`.sc[data-s="${i}"]`);

  // ---------- scheduler on a pausable clock ----------
  // vNow only advances while the page isn't paused (e.g. the nav menu is open), so timers and tweens freeze in place.
  let timers = [], rafs = [], current = -1, vNow = 0, vLast = performance.now(), PAUSED = false;
  const vAt = (ms, fn, every = 0) => { const t = { due: vNow + ms, fn, every }; timers.push(t); return t; };
  const at = (ms, fn) => vAt(REDUCED ? 0 : ms / SPEED, fn);
  const every = (ms, fn) => vAt(ms / SPEED, fn, ms / SPEED);
  (function clock(now) {
    if (!PAUSED) vNow += now - vLast;
    vLast = now;
    if (!PAUSED) for (const t of timers.slice()) {
      if (t.dead || vNow < t.due) continue;
      if (t.every) t.due += t.every; else { t.dead = true; timers.splice(timers.indexOf(t), 1); }
      t.fn();
    }
    requestAnimationFrame(clock);
  })(performance.now());
  addEventListener("avoca:pause", (e) => { PAUSED = e.detail; });
  addEventListener("avoca:hero-pause", (e) => { PAUSED = e.detail; }); // masthead A/B: freeze variant A while B is showing
  function clearAll() {
    timers.forEach((t) => (t.dead = true));
    rafs.forEach(cancelAnimationFrame);
    timers = []; rafs = [];
  }
  function tween(dur, fn, done) {
    if (REDUCED) { fn(1); if (done) done(); return; }
    const t0 = vNow, d = dur / SPEED;
    const tick = () => {
      const x = Math.min(1, (vNow - t0) / d);
      fn(x);
      if (x < 1) rafs.push(requestAnimationFrame(tick)); else if (done) done();
    };
    rafs.push(requestAnimationFrame(tick));
  }
  const easeOut = (x) => 1 - Math.pow(1 - x, 4);
  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const num = (n) => Math.round(n).toLocaleString("en-US");

  // ---------- chips ----------
  // Three beats so nothing glitches: 1) every face that's changing fades out completely,
  // 2) the empty chips morph position / width / colour, 3) new faces fade in as the shapes settle.
  const CHIP_FADE = 200, CHIP_IN = 480;
  function setChips(i, animate) {
    const smooth = animate && !REDUCED;
    const next = CHIPS[i];
    // beat 1: fade out outgoing content
    chips.forEach((c, j) => {
      c.classList.remove("ringing", "ping", "lit", "done");
      if (c.dataset.face !== (next[j][3] || "")) c.querySelectorAll(".face").forEach((f) => f.classList.add("out"));
    });
    const morph = () => next.forEach(([x, w, bg, face], j) => {
      const c = chips[j];
      const go = () => {
        Object.assign(c.style, { left: x + "px", width: w + "px", backgroundColor: bg });
        c.classList.toggle("hidden", !face);
        if (c.dataset.face === (face || "")) return;
        c.querySelectorAll(".face").forEach((f) => f.remove());
        c.dataset.face = face || "";
        if (!face) return;
        const f = document.createElement("div");
        f.className = "face";
        f.innerHTML = FACES[face];
        f.style.animationDelay = smooth ? `${CHIP_IN / SPEED}ms` : "0ms"; // beat 3
        c.appendChild(f);
      };
      if (smooth) at(j * 35, go); else go();
    });
    // beat 2 starts once the old content is gone
    if (smooth) at(CHIP_FADE, morph); else morph();
  }
  function setGlass(i) {
    if (HB) glass.classList.toggle("b-off", i === 3); // B/C: no glass box behind the team messages
    const [l, t, w, h, r] = GLASS[i];
    Object.assign(glass.style, { left: l + "px", top: t + "px", width: w + "px", height: h + "px", borderRadius: r + "px" });
    frame.style.opacity = FRAME_OPACITY[i];
  }

  // ---------- persistent job card ----------
  const job = $("job"), amountEl = $("amount");
  let shownJob = -1, shownAmount = 0;
  function flipText(el, text, instant) {
    const old = el.querySelector("span:not(.old)");
    if (old && old.textContent === text) return;
    if (old && !instant) { old.className = "old"; setTimeout(() => old.remove(), 600); } else el.innerHTML = "";
    const n = document.createElement("span");
    n.textContent = text;
    if (!instant) n.className = "new";
    el.appendChild(n);
  }
  // Odometer: each digit column rolls upward from its old digit to the new one.
  function rollNumber(value, from) {
    const DIG = 35.39;
    if (HB) { // B: no counting — the total simply appears (fades in) at its final value
      amountEl.classList.remove("rolling");
      amountEl.innerHTML = "$" + value.toLocaleString("en-US");
      amountEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: REDUCED ? 1 : 450 / SPEED });
      return;
    }
    if (value === 0) { // campaign starting: just show $0, no roll down
      amountEl.innerHTML = '<span class="sym">$</span><span class="sym">0</span>';
      amountEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: REDUCED ? 1 : 400 / SPEED });
      return;
    }
    const str = "$" + value.toLocaleString("en-US");
    const digits = String(value), prevD = from > 0 ? String(from) : "";
    const dur = REDUCED ? 1 : T.roll / SPEED;
    amountEl.innerHTML = "";
    amountEl.classList.add("rolling");
    clearTimeout(rollNumber.t);
    rollNumber.t = setTimeout(() => amountEl.classList.remove("rolling"), REDUCED ? 0 : (T.roll + str.length * 45 + 100) / SPEED);
    let di = 0;
    [...str].forEach((ch, k) => {
      const delay = REDUCED ? 0 : (k * 45) / SPEED;
      const fadeIn = (el) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur * 0.8, delay, easing: "cubic-bezier(.33,1,.68,1)", fill: "backwards" });
      if (!/\d/.test(ch)) {
        const s = document.createElement("span"); s.className = "sym"; s.textContent = ch; amountEl.appendChild(s);
        if (!prevD) fadeIn(s);
        return;
      }
      // align digits from the right so each column rolls from the digit that was really there
      const fromRight = digits.length - 1 - di++;
      const pi = prevD.length - 1 - fromRight;
      const had = pi >= 0;
      const a = had ? +prevD[pi] : 0, b = +ch;
      const col = document.createElement("span"); col.className = "dg";
      const strip = document.createElement("span"); strip.className = "strip";
      strip.innerHTML = Array.from({ length: 20 }, (_, d) => `<span>${d % 10}</span>`).join("");
      // proportional digits (Special Gothic Expanded): an invisible copy of the final digit sizes the column,
      // so the width is right even if the card isn't laid out yet or the font is still loading (was measured once → 0px → "$,")
      const gh = document.createElement("span"); gh.className = "gh"; gh.textContent = ch;
      col.append(gh, strip); amountEl.appendChild(col);
      const target = b > a || REDUCED ? b : b + 10; // always roll up; equal digits do a full turn
      strip.style.transform = `translateY(${-a * DIG}px)`;
      if (!had) fadeIn(col); // new column (first load, or the number gained a digit): fade in, never a solid 0
      const anim = strip.animate(
        [{ transform: `translateY(${-a * DIG}px)` }, { transform: `translateY(${-target * DIG}px)` }],
        { duration: dur, delay, easing: "cubic-bezier(.45,0,.15,1)", fill: "forwards" });
      anim.onfinish = () => { strip.style.transform = `translateY(${-b * DIG}px)`; anim.cancel(); };
    });
  }
  const STATUS = { booked: "Job Booked", texting: "Texting", live: "On call", outreach: "Reaching out" };
  function setFields(k, instant) {
    const v = { l1: "Problem", l2: "Appointment", status: "booked", ...k };
    ["id", "l1", "problem", "l2", "appt", "label"].forEach((f) => flipText(job.querySelector(`[data-f="${f}"]`), v[f], instant));
    const stEl = job.querySelector('[data-f="status"]'), stText = v.statusText || STATUS[v.status];
    if (stEl.dataset.text !== stText) { delete stEl.dataset.text; delete stEl.dataset.count; flipText(stEl, stText, instant); }
    $("status").classList.toggle("texting", v.status !== "booked");
  }
  // phase "pre": the job is in progress (e.g. still texting); default: the job is booked.
  // "N Jobs Booked": first time the label flips in; after that only the number rolls (odometer + soft fade)
  const MR_H = 17;
  function setBookedCount(n) {
    const el = job.querySelector('[data-f="status"]');
    let strip = el.querySelector(".mroll .strip");
    if (!strip) {
      el.innerHTML = "";
      const wrap = document.createElement("span"); wrap.className = "new";
      wrap.innerHTML = `<span class="mroll"><span class="strip">${Array.from({ length: 20 }, (_, d) => `<span>${d % 10}</span>`).join("")}</span></span> Job<span class="pl">s</span> Booked`;
      el.appendChild(wrap);
      strip = wrap.querySelector(".strip");
      strip.style.transform = `translateY(${-n * MR_H}px)`;
    } else {
      const a = +el.dataset.count, target = n > a ? n : n + 10;
      const box = strip.parentElement;
      box.classList.add("rolling");
      const anim = strip.animate([{ transform: `translateY(${-a * MR_H}px)` }, { transform: `translateY(${-target * MR_H}px)` }],
        { duration: REDUCED ? 1 : 700 / SPEED, easing: "cubic-bezier(.45,0,.15,1)", fill: "forwards" });
      anim.onfinish = () => { strip.style.transform = `translateY(${-(n % 10) * MR_H}px)`; anim.cancel(); box.classList.remove("rolling"); };
    }
    el.querySelector(".pl").classList.toggle("on", n !== 1);
    el.dataset.count = n;
    el.dataset.text = `${n} Jobs Booked`;
    $("status").classList.remove("texting");
  }

  function updateJob(i, phase) {
    const k = phase === "pre" ? { ...JOBS[i], ...JOBS[i].pre } : JOBS[i];
    const first = shownJob === -1;
    const sameJob = shownJob === i;
    const returning = job.dataset.ret === "1";
    delete job.dataset.ret;
    setFields(k, returning); // first load: fields flip in (the card shell is already on screen)
    if (first) { job.classList.add("show"); job.classList.remove("empty"); at(150, () => rollNumber(k.amount, 0)); shownAmount = k.amount; }
    else if (!sameJob || k.amount !== shownAmount) { rollNumber(k.amount, shownAmount); shownAmount = k.amount; }
    shownJob = i;
  }

  // ---------- stage 4: the job card expands into Avoca's AI panel ----------
  const AI_BOX_D = { left: 124.5, top: 358, width: 409 }, JOB_BOX = { left: 167, top: 361, width: 323.96 };
  const MOB = matchMedia("(max-width: 760px)");
  const AI_BOX = new Proxy({}, { get: (_, k) => (MOB.matches ? { left: 128, top: 358, width: 401 } : AI_BOX_D)[k], ownKeys: () => ["left", "top", "width"], getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) });
  const px = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v + "px"]));
  function enterAI() {
    const ai = $("jcAi");
    job.classList.add("show");
    job.style.height = job.offsetHeight + "px"; void job.offsetHeight;
    const t = $("aiTitle");
    t.innerHTML = '<span>Your board is <i class="ty"></i><i class="caret"></i></span>';
    const ty = t.querySelector(".ty"), word = "looking thin";
    [...word].forEach((c, k) => at(550 + k * 55, () => (ty.textContent += c)));
    at(550 + word.length * 55 + 500, () => { const c = t.querySelector(".caret"); if (c) c.remove(); });
    job.classList.add("ai");
    Object.assign(job.style, px({ ...AI_BOX, height: ai.offsetHeight + 2.68 }));
  }
  function launchAI() {
    const ai = $("jcAi");
    ai.classList.add("launch");
    flipText($("aiTitle"), "Launching rehash campaign");
    Object.assign(job.style, px({ top: 350, height: $("aiHd").offsetHeight + 2.71 * 2 + 2.68 }));
  }
  function bookToast(name, price) {
    const t = document.createElement("div");
    t.className = "bk";
    t.innerHTML = `<div class="bk-in"><div class="bk-card">${I_CHECK}<b>Job booked</b><span>${name}</span><em>${price}</em></div></div>`;
    $("bkStack").appendChild(t);
    void t.offsetHeight; t.classList.add("in");
  }
  // this month's point on the job-board chart climbs as each rehash job books
  const OCT = [83, 85, 87, 89];
  const octY = (v) => 1.5 + (102 - v) * 3.58;
  function setOct(v) {
    const ch = $("chart"), y = octY(v);
    ch.querySelector(".line path").setAttribute("d", `M1.5 1.5L52.5 10.5L104.5 45L155.5 28.5L206 ${y.toFixed(1)}`);
    const dots = ch.querySelectorAll(".dot"), d = dots[dots.length - 1];
    if (v !== OCT[0]) d.style.transitionDelay = "0s";
    d.style.top = (y + 71.5) + "px";
    const vals = ch.querySelectorAll(".vals b"); vals[vals.length - 1].textContent = Math.round(v);
  }
  function bumpOct(k) {
    tween(600, (x) => setOct(OCT[k] + (OCT[k + 1] - OCT[k]) * easeOut(x)));
    if (k === 0) {
      const ch = $("chart");
      ch.classList.add("up");
      flipText(ch.querySelector(".sub"), "Trending up");
      flipText(ch.querySelector(".badge"), "UP");
    }
  }

  function exitAI() {
    $("bkStack").querySelectorAll(".bk").forEach((t) => t.classList.add("gone"));
    setTimeout(() => ($("bkStack").innerHTML = ""), 450);
    if (!job.classList.contains("ai")) return;
    job.classList.remove("ai");
    $("jcAi").classList.remove("launch");
    const main = job.querySelector(".jc-main");
    Object.assign(job.style, px({ ...JOB_BOX, height: main.offsetHeight + 16.09 * 2 + 2.68 }));
    setTimeout(() => { if (!job.classList.contains("ai")) job.style.height = ""; }, 800);
    job.dataset.ret = "1";
  }

  // Reset a scene's dynamic state while it's invisible (transitions disabled so nothing flashes).
  function resetScene(i) {
    const els = sceneEls(i);
    els.forEach((e) => e.classList.add("resetting"));
    if (i === 0) { $("lines").innerHTML = ""; $("speaker").textContent = ""; $("p0").classList.remove("speaking"); }
    if (i === 1) { $("sms").innerHTML = ""; $("sms").style.transform = ""; $("sms").parentElement.classList.remove("over"); }
    if (i === 2 && !HB) {
      $("aud").className = "aud"; $("aud").querySelectorAll(".dot").forEach((d) => d.classList.remove("off", "bk")); $("audWrap").classList.remove("in");
      $("audReached").textContent = "655"; $("audReplied").textContent = "0"; $("audBooked").textContent = "0";
      $("audDay").innerHTML = "<span>1</span>"; $("audStep").innerHTML = "<span>Outbound Text</span>";
    }
    if (HB && i === 2) { vis.querySelectorAll(".b-seq .b-step").forEach((e) => e.classList.remove("in", "out", "ring")); $("bDay").innerHTML = "<span>Day 1</span>"; }
    if (HB && i === 3) $("bNotes").querySelectorAll(".b-note").forEach((e) => e.classList.remove("in"));
    if (i === 3) { $("chart").classList.remove("drawn", "lit", "up"); setOct(83); { const ds = $("chart").querySelectorAll(".dot"); ds[ds.length - 1].style.transitionDelay = "1.35s"; } flipText($("chart").querySelector(".sub"), "Decreasing", true); flipText($("chart").querySelector(".badge"), "LOW", true); vis.querySelectorAll(".jc-ai .r").forEach((r) => r.classList.remove("pick")); $("bkStack").innerHTML = ""; vis.querySelectorAll("[data-n]").forEach((n) => (n.textContent = "0")); }
    void vis.offsetWidth;
    els.forEach((e) => e.classList.remove("resetting"));
  }

  // ---------- scene scripts ----------
  const SCRIPTS = [
    // 1. A call: ring → connect → live transcript
    () => {
      const ch = $("channel");
      ch.textContent = "mobile";
      at(650, () => caller.classList.remove("hidden"));
      at(900, () => chips[3].classList.add("ringing"));
      at(T.ring, () => {
        chips[3].classList.remove("ringing"); // answered: stops ringing, both buttons stay
        let s = 0;
        const fmt = () => (ch.textContent = `mobile · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`);
        fmt();
        if (!REDUCED) every(1000, () => { s++; fmt(); });
      });
      const panel = $("p0"), sp = $("speaker");
      const lines = REDUCED ? P0.lines.slice(-1) : P0.lines;
      lines.forEach((ln, idx) => at(ln.at, () => {
        const who = ln.who === "a" ? "Avoca" : "Joseph";
        const setWho = () => { sp.textContent = who; $("who").classList.toggle("caller", ln.who !== "a"); };
        if (idx === 0) setWho();
        else { $("who").classList.add("flip"); at(140, () => { setWho(); $("who").classList.remove("flip"); }); }
        panel.classList.add("speaking");
        const n = typeLine(ln.text);
        at(n * T.wordStagger + 250, () => panel.classList.remove("speaking"));
      }));
    },
    // 2. Speed to lead: Google LSA lead → instant text thread
    () => {
      SMS.forEach(([who, html, t]) => at(t, () => addBubble(who, html)));
    },
    // 3B. Campaign, as the customer lives it: one moment at a time (text → call → mailer)
    HB ? () => {
      const steps = [...vis.querySelectorAll(".b-seq .b-step")], days = ["Day 1", "Day 2", "Day 7"];
      [200, 1900, 3600].forEach((t, k) => at(t, () => {
        steps.forEach((st, j) => { st.classList.toggle("in", j === k); st.classList.toggle("out", j < k); });
        if (k) flipText($("bDay"), days[k]);
        chips.slice(1, 4).forEach((c, j) => { c.classList.toggle("lit", j === k); c.classList.toggle("done", j < k); c.style.backgroundColor = GREY; });
        if (k === 1) at(150, () => steps[1].classList.add("ring"));
      }));
    } :
    // 3. Rehash campaign at scale: every touch ripples through the audience; repliers drop out, bookings light up
    () => {
      const aud = $("aud"), STEP = 2000, T0 = 800;
      at(250, () => { $("audWrap").classList.add("in"); chips[1].classList.add("lit"); }); // Text step is on from the start
      TOUCHES.forEach((t, k) => at(T0 + k * STEP, () => {
        // header pills: current step lit, earlier ones done
        // steps are fixed icon circles; the active one just lights up white
        chips.slice(1, 4).forEach((c, j) => {
          c.classList.toggle("lit", j === k); c.classList.toggle("done", j < k);
          c.style.backgroundColor = GREY;
        });
        if (k) { flipText($("audDay"), String(t.day)); flipText($("audStep"), t.name); }
        aud.classList.add("r" + (k + 1));                                   // ripple left → right
        const from = k ? TOUCHES[k - 1] : { reached: 655, replied: 0, booked: 0 };
        // after the wave passes: drop-outs fade one after another, then bookings light up one at a time
        at(380, () => {
          tween(1100, (x) => {
            const e = easeOut(x);
            $("audReached").textContent = num(from.reached + (t.reached - from.reached) * e);
            $("audReplied").textContent = num(from.replied + (t.replied - from.replied) * e);
          });
          [...aud.querySelectorAll(`.dot[data-r="d${k + 1}"]`)].forEach((d, j) => at(j * 38, () => d.classList.add("off")));
          [...aud.querySelectorAll(`.dot[data-r="b${k + 1}"]`)].forEach((d, j) => at(400 + j * 400, () => {
            d.classList.add("bk");
            const n = from.booked + j + 1;
            $("audBooked").textContent = n;
            setBookedCount(n);
            $("status").classList.remove("texting");
          }));
          // replied % on the card, and the campaign total rolls up once this touch's bookings land
          flipText(job.querySelector('[data-f="appt"]'), `${t.replied}%`);
          const nb = t.booked - from.booked;
          at(400 + nb * 400, () => { rollNumber(t.total, shownAmount); shownAmount = t.total; });
        });
      }));
    },
    // 4B. Team dashboard dips → Avoca pings three people with what matters to each of them
    HB ? () => {
      const chart = $("chart");
      at(200, () => chart.classList.add("drawn"));
      at(900, () => chart.classList.add("lit"));
      [...$("bNotes").children].forEach((n, k) => at(HC ? 450 + k * 120 : 1100 + k * 900, () => n.classList.add("in")));
    } :
    // 4. Team dashboard: data dips → proactive campaign picked
    () => {
      const chart = $("chart");
      at(250, () => chart.classList.add("drawn"));
      at(1300, () => chart.classList.add("lit"));
      // the AI spots the dip: the job card expands into the AI panel right away (like the other stages' cards)
      at(300, () => {
        $("jcAi").querySelectorAll("[data-n]").forEach((n) => (n.textContent = num(+n.dataset.n)));
        enterAI();
      });
      at(2100, () => $("jcAi").querySelector(".r").classList.add("pick"));
      // rehash picked → panel collapses to "Launching…" (thinking grid), then jobs book underneath
      at(2800, launchAI);
      [["Roof inspection", "$350"], ["Gutter replacement", "$1,850"], ["Storm damage repair", "$4,200"]]
        .forEach(([n, p], k) => at(3600 + k * 650, () => { bookToast(n, p); bumpOct(k); }));
      at(5100, () => flipText($("aiTitle"), "Rehash campaign live · 3 booked"));
    },
  ];

  function typeLine(text) {
    const box = $("lines");
    box.querySelectorAll(".t-line").forEach((o) => { o.classList.add("out"); setTimeout(() => o.remove(), 600); });
    const p = document.createElement("p");
    p.className = "t-line";
    const words = text.replace(/ (AM|PM)\b/g, " $1").split(/ +/);
    words.forEach((w, i) => {
      const s = document.createElement("span");
      s.className = "w";
      s.textContent = w;
      s.style.animationDelay = `${(i * T.wordStagger) / SPEED}ms`;
      p.append(s, i < words.length - 1 ? " " : "");
    });
    box.appendChild(p);
    return words.length;
  }

  function addBubble(who, html) {
    const me = who === "me";
    const m = document.createElement("div");
    m.className = "msg" + (me ? " me" : "");
    m.innerHTML = `<span class="who">${me ? "Mark" : "Avoca"}</span><div class="bub-wrap"><div class="bubble"><div class="txt">${html}</div><div class="dots"><i></i><i></i><i></i></div></div><img class="tail" src="${A}${me ? "tail-out" : "tail-in"}.svg" alt=""></div>`;
    $("sms").appendChild(m);
    const b = m.querySelector(".bubble");
    if (!me) { b.classList.add("typed"); fitSms(); return; } // Avoca's texts land instantly; only the customer types
    // measure the finished bubble, start at "typing…" size, then grow to fit
    const full = { w: b.offsetWidth, h: b.offsetHeight };
    Object.assign(b.style, { width: "52px", height: "29px" });
    at(500, () => {
      Object.assign(b.style, { width: full.w + "px", height: full.h + "px" });
      b.classList.add("typed");
      fitSms(full.h - 29);
    });
    fitSms();
  }
  // when the thread outgrows the panel, slide it up; the top edge fades out
  function fitSms(extra = 0) {
    const box = $("sms"), view = box.parentElement;
    const over = Math.max(0, box.scrollHeight + extra - (view.clientHeight - 30));
    box.style.transform = `translateY(${-over}px)`;
    view.classList.toggle("over", over > 0);
  }

  // ---------- tabs ----------
  const tabsEl = document.getElementById("pillars");
  const tabs = [];
  ORDER.forEach((i) => { const label = TABS[i]; tabs[i] = (() => {
    const b = document.createElement("button");
    b.className = "pillar"; b.type = "button"; b.setAttribute("role", "tab");
    b.innerHTML = `<span class="bar"><i></i></span><span class="label">${label}</span>`;
    b.addEventListener("click", () => go(i, true));
    b.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const n = nextOf(i, e.key === "ArrowDown" ? 1 : -1);
      go(n, true); tabs[n].focus();
    });
    tabsEl.appendChild(b);
    return b;
  })(); });
  const holdFor = (i) => (REDUCED ? 9000 : stageLength(i)) / SPEED;
  function updateTabs(i) {
    tabs.forEach((b, j) => {
      b.classList.toggle("active", j === i);
      b.setAttribute("aria-selected", j === i);
      b.tabIndex = j === i ? 0 : -1;
      const fill = b.querySelector(".bar i");
      fill.style.animation = "none"; void fill.offsetWidth; fill.style.animation = "";
    });
    tabs[i].style.setProperty("--dur", holdFor(i) + "ms");
  }

  // ---------- headline: the last words flip in word by word (old ones lift out, new ones rise in) ----------
  const h1rot = document.getElementById("h1rot");
  // split the starting words too, so they can flip out like the rest
  if (h1rot) h1rot.innerHTML = `<span>${HEADS[0].split(" ").map((w) => `<span class="hw">${w}</span>`).join(" ")}</span>`;
  function flipHeadline(text) {
    if (!h1rot) return;
    const live = [...h1rot.children].filter((c) => !c.classList.contains("out"));
    if (live.length === 1 && live[0].textContent === text) return;
    // every phrase still on screen (including half-finished ones from fast clicks) leaves
    live.forEach((cur) => {
      cur.classList.add("out");
      [...cur.querySelectorAll(".hw")].forEach((w, k) => { w.style.animation = "none"; w.style.transitionDelay = k * 50 + "ms"; });
      setTimeout(() => cur.remove(), 700);
    });
    const n = document.createElement("span");
    n.className = "in";
    n.innerHTML = text.split(" ").map((w, k) => `<span class="hw" style="animation-delay:${230 + k * 70}ms">${w}</span>`).join(" ");
    h1rot.appendChild(n);
  }

  // ---------- scene change: old content fades, chips morph, new content fades in ----------
  function go(i, user) {
    if (user && i === current) return;
    clearAll();
    const prev = current;
    current = i;
    if (prev !== -1) sceneEls(prev).forEach((e) => e.classList.remove("on", "show"));
    if (i !== 0) caller.classList.add("hidden");
    resetScene(i);
    // the stage starts animating 0.1s before its tab lights up
    if (prev === -1) updateTabs(i); else at(100, () => updateTabs(i));
    if (prev !== -1) flipHeadline(HEADS[i]);
    setGlass(i);
    // First load: the phone frame, glass box and an empty job card are simply there; the content then arrives
    // in calm steps: header bubbles → photo → card details → the call itself. Later stages switch as before.
    const intro = prev === -1;
    const D = intro ? 700 : 0; // everything in the stage script starts after the intro beats
    if (intro) {
      job.classList.add("resetting", "show", "empty"); void job.offsetWidth; job.classList.remove("resetting");
      at(150, () => setChips(i, true));
      sceneEls(i).forEach((e) => { if (e.classList.contains("photo")) at(550, () => e.classList.add("on")); else e.classList.add("on"); });
    } else {
      setChips(i, true);
      sceneEls(i).forEach((e) => e.classList.add("on"));
    }
    if (D) at(D, SCRIPTS[i]); else SCRIPTS[i]();
    if (HB) job.classList.toggle("away", i === 3);
    if (i !== 3) {
      exitAI();
      // the card belongs to this stage: it flips to this stage's job (in progress)…
      at(intro ? 1000 : 300, () => updateJob(i, HB ? undefined : "pre")); // B: the card shows its end state straight away
      // …and to Job Booked once the glass-box story lands
      at(D + (i === 0 ? CALL_END - 350 : MID[i] + 250), () => updateJob(i));
    }
    vAt(holdFor(i) + (D / SPEED), () => { const nx = () => go(nextOf(i)); if (!window.avocaHeroHold) nx(); else window.avocaHeroPending = nx; }); // hold = demo form open: finish this stage, then stay
  }

  const loaded = document.readyState !== "loading" ? Promise.resolve() : new Promise((r) => addEventListener("DOMContentLoaded", r, { once: true })); // don't wait for below-fold images
  Promise.all([loaded, document.fonts ? document.fonts.ready : null]).then(() => go(ORDER[0]));
})();
