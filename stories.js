/* Customer stories: data pulled from Sanity (project "Avoca Website - Forge", type customer, docs with a Mux
 * playback ID). Fields marked placeholder: true don't exist in Sanity yet. */
(() => {
  const ICONS = {"Responder": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 256 256\" fill=\"currentColor\"><path d=\"M56,96v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0ZM88,24a8,8,0,0,0-8,8V224a8,8,0,0,0,16,0V32A8,8,0,0,0,88,24Zm40,32a8,8,0,0,0-8,8V192a8,8,0,0,0,16,0V64A8,8,0,0,0,128,56Zm40,32a8,8,0,0,0-8,8v64a8,8,0,0,0,16,0V96A8,8,0,0,0,168,88Zm40-16a8,8,0,0,0-8,8v96a8,8,0,0,0,16,0V80A8,8,0,0,0,208,72Z\"/></svg>", "Responder Hybrid": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 256 256\" fill=\"currentColor\"><path d=\"M56,96v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0ZM88,24a8,8,0,0,0-8,8V224a8,8,0,0,0,16,0V32A8,8,0,0,0,88,24Zm40,32a8,8,0,0,0-8,8V192a8,8,0,0,0,16,0V64A8,8,0,0,0,128,56Zm40,32a8,8,0,0,0-8,8v64a8,8,0,0,0,16,0V96A8,8,0,0,0,168,88Zm40-16a8,8,0,0,0-8,8v96a8,8,0,0,0,16,0V80A8,8,0,0,0,208,72Z\"/></svg>", "Coach": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 256 256\" fill=\"currentColor\"><path d=\"M240,56v64a8,8,0,0,1-16,0V75.31l-82.34,82.35a8,8,0,0,1-11.32,0L96,123.31,29.66,189.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0L136,140.69,212.69,64H168a8,8,0,0,1,0-16h64A8,8,0,0,1,240,56Z\"/></svg>", "Outbound Campaign": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 256 256\" fill=\"currentColor\"><path d=\"M248,120a48.05,48.05,0,0,0-48-48H160.2c-2.91-.17-53.62-3.74-101.91-44.24A16,16,0,0,0,32,40V200a16,16,0,0,0,26.29,12.25c37.77-31.68,77-40.76,93.71-43.3v31.72A16,16,0,0,0,159.12,214l11,7.33A16,16,0,0,0,194.5,212l11.77-44.36A48.07,48.07,0,0,0,248,120ZM48,199.93V40h0c42.81,35.91,86.63,45,104,47.24v65.48C134.65,155,90.84,164.07,48,199.93Zm131,8,0,.11-11-7.33V168h21.6ZM200,152H168V88h32a32,32,0,1,1,0,64Z\"/></svg>", "Speed to Lead": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 256 256\" fill=\"currentColor\"><path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/></svg>", "Simple Scheduler": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 256 256\" fill=\"currentColor\"><path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Z\"/></svg>", "WebChat": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 256 256\" fill=\"currentColor\"><path d=\"M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Z\"/></svg>", "Human-in-the-loop": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 256 256\" fill=\"currentColor\"><path d=\"M201.89,54.66A103.43,103.43,0,0,0,128.79,24H128A104,104,0,0,0,24,128v56a24,24,0,0,0,24,24H64a24,24,0,0,0,24-24V144a24,24,0,0,0-24-24H40.36A88.12,88.12,0,0,1,190.54,65.93,87.39,87.39,0,0,1,215.65,120H192a24,24,0,0,0-24,24v40a24,24,0,0,0,24,24h24a24,24,0,0,1-24,24H136a8,8,0,0,0,0,16h56a40,40,0,0,0,40-40V128A103.41,103.41,0,0,0,201.89,54.66ZM64,136a8,8,0,0,1,8,8v40a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V136Zm128,56a8,8,0,0,1-8-8V144a8,8,0,0,1,8-8h24v56Z\"/></svg>", "industry": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 256 256\" fill=\"currentColor\"><path d=\"M233,135a60,60,0,0,0-89.62-35.45l16.39-65.44a8,8,0,0,0-3.45-8.68A60,60,0,1,0,95.69,128.91L30.82,147.44a8,8,0,0,0-5.8,7.32,60,60,0,0,0,44.42,60.66,60.52,60.52,0,0,0,15.62,2.07,60.07,60.07,0,0,0,59.88-62l48.48,46.92a8,8,0,0,0,9.25,1.35A60,60,0,0,0,233,135Zm-121-7a16,16,0,1,1,16,16A16,16,0,0,1,112,128ZM80,76a44,44,0,0,1,62.75-39.82L127.77,96A32,32,0,0,0,99.85,112.8,43.85,43.85,0,0,1,80,76Zm27,119.57a44,44,0,0,1-65.86-34.43l59.31-16.94A32,32,0,0,0,128,160l.91,0A43.82,43.82,0,0,1,107,195.57Zm106.17-23a43.92,43.92,0,0,1-13,14.14l-44.32-42.89a31.91,31.91,0,0,0-.59-32.57,44,44,0,0,1,57.91,61.32Z\"/></svg>", "size": "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 256 256\" fill=\"currentColor\"><path d=\"M240,208H224V96a16,16,0,0,0-16-16H144V32a16,16,0,0,0-24.88-13.32L39.12,72A16,16,0,0,0,32,85.34V208H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM208,96V208H144V96ZM48,85.34,128,32V208H48ZM112,112v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm-32,0v16a8,8,0,0,1-16,0V112a8,8,0,1,1,16,0Zm0,56v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Zm32,0v16a8,8,0,0,1-16,0V168a8,8,0,0,1,16,0Z\"/></svg>", "quote": "<svg viewBox=\"0 0 448 512\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M0 216C0 149.7 53.7 96 120 96l8 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-8 0c-30.9 0-56 25.1-56 56l0 8 64 0c35.3 0 64 28.7 64 64l0 64c0 35.3-28.7 64-64 64l-64 0c-35.3 0-64-28.7-64-64L0 216zm256 0c0-66.3 53.7-120 120-120l8 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-8 0c-30.9 0-56 25.1-56 56l0 8 64 0c35.3 0 64 28.7 64 64l0 64c0 35.3-28.7 64-64 64l-64 0c-35.3 0-64-28.7-64-64l0-136z\"/></svg>", "arrow": "<svg viewBox=\"0 0 512 512\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M502.6 278.6c12.5-12.5 12.5-32.8 0-45.3l-160-160c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L402.7 224 32 224c-17.7 0-32 14.3-32 32s14.3 32 32 32l370.7 0-105.4 105.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l160-160z\"/></svg>"};
  const P = (text) => ({ text, placeholder: true });
  const STORIES = [
    { slug: "genz-ryan", loopMux: "KJ9ccQaZ00dbzOTLKDeshQKOXKutd02pVQhOaa8fpgGeU", name: "Genz-Ryan", logo: "genzryan-logo.svg", img: null,
      tags: [["industry", "HVAC"], ["size", "Minnesota"]], stat: ["115", "New jobs in month 1"],
      quote: "I can set it and forget it, and it will just help me fill the board when I need the capacity and pause when I don’t need the capacity.",
      author: "Autumn Brekke", role: "Genz-Ryan", products: ["Outbound Campaign", "Coach", "Human-in-the-loop"], extra: ["24%", P("Label needed in Sanity")] },
    { slug: "brody-pennell", loopMux: "mB02QvuewYlR26fkzu780202R01WQq556fxH016ucXi17gQs", name: "Brody Pennell", logo: "brody-logo.webp", yt: "W18M8r7EPLc", img: "brody",
      tags: [["industry", "HVAC"], ["size", "California"]], stat: ["90%", "Booking rate, up from ~70%"],
      quote: "We had four platforms that didn’t talk to each other, and now it’s one, flexible system. Our customers feel the difference, and so does my team.",
      author: "Lawrence Castillo", role: "President and Operating Partner", products: ["Outbound Campaign", "Responder", "Coach"], extra: ["1 day", "To launch a campaign, down from weeks"] },
    { slug: "sila-services", loopMux: "y6i7zoryusYRIUq00o3n2lfUXuP012GEC583OOOJw3Mm4", name: "Sila Services", logo: "sila-logo.webp", yt: "_5KhxicpUAk", img: "sila",
      tags: [["industry", "HVAC"], ["size", "40+ brands"]], stat: ["40+", "Brands on one playbook"],
      quote: "We had such an outstanding improvement to the business through Avoca’s Responder that we just doubled down.",
      author: "Keith Chisholm", role: "CTO, Sila Services", products: ["Responder", "Simple Scheduler"], extra: ["43", "Locations nationwide · full rollout"] },
    // (Dec 15) Carey: Shipley above HL Bowman. Shipley instead of Lodi on the homepage (Lodi stays on the garage-door / home-services pages). Sanity customer
    // shipley-energy-complexity: no Mux, so the panel plays its YouTube film and the tile + poster use the case study's hero still.
    // Stat + quote are from the published case study (Dec 16, reviewed with Ava: quote = Matt's ROI line + the next one from the film, so it doesn't repeat the 39; not Cargas: the agent talks to Shipley's own Order API; GBI label simplified, thumbnail = branded van).
    { slug: "shipley-energy", name: "Shipley Energy", logo: "shipley-energy.svg", yt: "zv-b6XdbVTQ",
      poster: "https://cdn.sanity.io/images/neepyjvo/production/1285d3f8b2de680665ab60c1481541030a6cbba8-2412x1410.png?w=1600&fm=webp",
      photo: "https://cdn.sanity.io/images/neepyjvo/production/1285d3f8b2de680665ab60c1481541030a6cbba8-2412x1410.png?w=480&fm=webp",
      tags: [["industry", "Energy & Fuel"], ["size", "Pennsylvania"]], stat: ["39", "Calls handled at the same time"],
      quote: "Our ROI has been really fantastic. The fact that we are now able to answer the phone every single time is a huge advantage for us.",
      author: "Matt Sommer", role: "President, Shipley Energy", products: ["Responder"],
      // (Dec 16) Esteban: one product, so the box adds Shipley's system with a plug icon (Esteban's call after Ava noted the agent
      // reaches Cargas data through Shipley's own Order API, not a direct Cargas connection)
      integration: "Integration with Cargas" },
    { slug: "hl-bowman", loopMux: "00lKnUJMDHQPkgptyXsPlf4oPXP8CponyA2Ut01UQVBFA", name: "HL Bowman", logo: "hlbowman-logo.svg", mux: "q01rkC4OWnUD3Sz500UytgmGlzmil77sXJ2Cyi02trj8GU", img: "hlbowman",
      tags: [["industry", "HVAC"], ["size", "Pennsylvania"]], stat: ["70%", "Revenue growth YoY"],
      quote: "The best decision I've ever made for the business.",
      author: "Bryan Enders", role: "President, HL Bowman", products: ["Outbound Campaign", "Responder", "Simple Scheduler", "Speed to Lead"] },
    // (Dec 16) Carey: GBI Pools takes HL Bowman's spot on the homepage, so the stories show more than HVAC. Set up like Shipley:
    // no Mux loop, so the panel plays its YouTube film; stills are gbi-tall / gbi-main. Stat + tag from the case study
    // "Outbound Campaigns Make a Splash" ($100K+ booked in one week from the first campaign; response 24 hrs -> under 5 min).
    { slug: "gbi-pools", name: "GBI Pools", logo: "gbi-logo.png", yt: "3aTIBCTsG-o",
      poster: "assets/customers/gbi-main.jpg?v=1", photo: "assets/customers/gbi-thumb.jpg?v=1",
      tags: [["industry", "Pools"], ["bolt", "Replies in under 5 min, down from 24 hrs"]], stat: ["$100K+", "Booked in one week"],
      quote: "It was just walking into the office on Monday morning and seeing all the jobs booked on the board with all the information needed.",
      author: "Garrett Incze", role: "President, GBI Pools", products: ["Outbound Campaign", "Speed to Lead", "Responder", "Coach"] },
    { slug: "lodi-garage-door", loopMux: "2GLqJ02Z201CCJ4jsyGKfYInMiivDs7LdehquMY6yyFUI", name: "Lodi Garage Door", logo: "lodi-logo.webp", yt: "52Kvg9gkpMc", img: "lodi",
      tags: [["industry", "Garage Doors"]], stat: ["70%", "Closing rate"],
      quote: "We had our best service month in December. We followed that with our best replacement month in probably the company’s history in January.",
      author: "Sam Sciotto", role: "President, Lodi Garage Door", products: ["Responder", "Speed to Lead", "Simple Scheduler"], extra: ["1,000", P("Label needed in Sanity")] },
    // (Dec 14) pest control: Viking (Sanity customer viking-pest-control). No video yet, so its case-study photo is the still;
    // no stat in Sanity, so the number block hides rather than show an invented one. Quote is verbatim (one sentence of it).
    { slug: "viking-pest-control", name: "Viking Pest Control", logo: "viking-logo.png", poster: "https://cdn.sanity.io/images/neepyjvo/production/e233b483aacbac990266f721338a67409ae27b78-1280x720.jpg?w=1600&fm=webp",
      tags: [["industry", "Pest Control"]], stat: null,
      quote: "The bot handles customer interactions effectively, ensuring that no calls slip through the cracks, even when our team is off the clock.",
      author: "Ben Snyder", role: "VP of Business Development, Viking Pest Control", products: ["Responder"] },
  ];
  const PLUG = '<svg aria-hidden="true" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M96 24v48M160 24v48M64 72h128v40a64 64 0 0 1-128 0V72zM128 176v56"/></svg>';
  const PRODUCT_ICON = { Responder: "Responder", "Responder Hybrid": "Responder Hybrid", Coach: "Coach", "Outbound Campaign": "Outbound Campaign",
    "Speed to Lead": "Speed to Lead", "Simple Scheduler": "Simple Scheduler", WebChat: "WebChat", "Human-in-the-loop": "Human-in-the-loop" };
  const TAG_ICON = { industry: ICONS.industry, bolt: ICONS["Speed to Lead"], size: ICONS.size };

  const root = document.getElementById("stories");
  if (!root) return;
  // (Dec 14) industry pages (data-ind) show only that trade's customers; with none, the section goes
  // (Dec 14, later) Esteban: every default story applies to home services; pest control shows Viking only
  const HS = "home-services";
  const IND = { "genz-ryan": ["hvac", HS], "brody-pennell": ["hvac", HS], "sila-services": ["hvac", "plumbing", HS], "hl-bowman": ["hvac", HS],
    "lodi-garage-door": ["garage-door", HS], "viking-pest-control": ["pest-control"] };
  if (root.dataset.ind) {
    const keep = STORIES.filter((s) => (IND[s.slug] || []).includes(root.dataset.ind));
    if (!keep.length) { root.remove(); return; }
    STORIES.splice(0, STORIES.length, ...keep);
  } else {
    for (const g of ["viking-pest-control", "lodi-garage-door", "hl-bowman"]) STORIES.splice(STORIES.findIndex((s) => s.slug === g), 1);
    // (Dec 15) Carey: Sila is the homepage's first story (industry pages keep the order above)
    STORIES.unshift(...STORIES.splice(STORIES.findIndex((s) => s.slug === "sila-services"), 1));
  }
  // one story: no tiles column to pick from
  root.classList.toggle("st-solo", STORIES.length === 1);
  const A = "assets/customers/";
  const txt = (v) => (v && v.placeholder ? `<span class="ph">${v.text}</span>` : v);

  // Figma 3710:5668 tiles: illustrated portrait + logo; Brody Pennell is the navy logo tile
  // tiles: portrait bottom-left + logo in a fixed top-right box; active → navy, portrait out, logo centred in white
  const TILE = { "brody-pennell": ["brody", "brody-mark.svg"], "sila-services": ["sila", "sila-lg.webp"], "genz-ryan": ["genzryan", "genzryan-lg.webp"],
    "hl-bowman": ["hlbowman", "hlbowman-lg.webp"], "lodi-garage-door": ["lodi", "lodi-lg.webp"] };
  root.querySelector(".st-tiles").innerHTML = STORIES.map((s, i) => {
    const [p, l] = TILE[s.slug] || ["", s.logo];
    return `<button class="st-tile" data-i="${i}" aria-label="${s.name}">
      ${s.loopMux || s.photo ? `<img loading="lazy" decoding="async" class="st-photo" src="${s.photo || `https://image.mux.com/${s.loopMux}/thumbnail.webp?time=3&width=480`}" alt="">` : ""}
      <span class="st-lbox">${s.slug === "brody-pennell" ? `<img loading="lazy" decoding="async" class="st-lg st-lg-dark" src="${A}brody-dark.svg" alt="${s.name}"><img loading="lazy" decoding="async" class="st-lg st-lg-white" src="${A}brody-light.svg" alt="">` : (l ? `<img loading="lazy" decoding="async" class="st-lg" src="${A}${l}" alt="${s.name}">` : "")}</span>
    </button>`;
  }).join("");

  const video0 = root.querySelector(".st-player video"), tagsEl = root.querySelector(".st-tags"), poster = root.querySelector(".st-poster");
  // two stacked players: the next loop loads underneath and blur-fades in once it's actually playing (no flash)
  const video1 = video0.cloneNode(); video0.after(video1);
  const vids = [video0, video1], hlsOf = [null, null];
  let front = 0, cur = -1, timer = 0, loadTok = 0, onScreen = false, next = null;
  let video = video0;
  const DWELL = 10000;

  // YouTube fallback (muted autoplay loop, no chrome); a story with no video shows a "video coming" placeholder
  const ytBox = document.createElement("div"); ytBox.className = "st-yt"; video1.after(ytBox);
  function retire(k) { const v = vids[k]; v.classList.remove("live"); setTimeout(() => { if (!v.classList.contains("live")) { v.pause(); if (hlsOf[k]) { hlsOf[k].destroy(); hlsOf[k] = null; } v.removeAttribute("src"); v.load(); } }, 700); }
  function loadVideo(s) {
    const tok = ++loadTok;
    const pid = s.loopMux || s.mux;
    root.classList.toggle("no-video", !pid && !s.yt); root.classList.toggle("has-still", !pid && !s.yt && !!s.poster); root.classList.toggle("is-yt", !pid && !!s.yt);
    if (!pid) {
      retire(front);
      poster.style.backgroundImage = s.poster ? `url(${s.poster})` : s.img ? `url(${A}${s.img}-poster.webp)` : "none";
      ytBox.innerHTML = s.yt ? `<iframe src="https://www.youtube-nocookie.com/embed/${s.yt}?autoplay=1&mute=1&loop=1&playlist=${s.yt}&controls=0&modestbranding=1&rel=0&playsinline=1&iv_load_policy=3&cc_load_policy=0&disablekb=1&fs=0" title="${s.name} customer story" allow="autoplay; encrypted-media" frameborder="0"></iframe>` : "";
      return;
    }
    ytBox.innerHTML = "";
    // the story's first frame shows straight away (Mux thumbnail at 0 s), so the player is never empty while the stream loads;
    // the video then simply takes over on its first played frame
    poster.style.backgroundImage = `url(https://image.mux.com/${pid}/thumbnail.webp?time=0&width=1600)`;
    const k = 1 - front, v = vids[k], src = `https://stream.mux.com/${pid}.m3u8`;
    if (hlsOf[k]) { hlsOf[k].destroy(); hlsOf[k] = null; }
    // play only once a source is attached (a play() before hls.js loads fails and was never retried: the story sat on its still frame)
    // primed before the section is on screen: buffer only; the visibility observer plays it on entry
    next = v;
    const go = () => { if (tok === loadTok && onScreen) v.play().catch(() => {}); };
    const attach = () => { if (tok !== loadTok) return; if (window.Hls && Hls.isSupported()) { const h = new Hls({ capLevelToPlayerSize: true, maxBufferLength: 10, maxMaxBufferLength: 20 }); hlsOf[k] = h; h.attachMedia(v); h.loadSource(src); } else v.src = src; v.addEventListener("canplay", go, { once: true }); go(); };
    const hs = document.getElementById("hlsjs"); // hls.js loads async; native-HLS browsers (Safari) don't need it
    // newer Chrome claims native HLS, which stalls on these streams: wait for hls.js wherever MediaSource exists (native only on iOS Safari)
    const mse = !!(window.MediaSource || window.ManagedMediaSource);
    if (!window.Hls && hs && mse) { hs.addEventListener("load", attach, { once: true }); hs.addEventListener("error", attach, { once: true }); } else attach();
    v.currentTime = 0;
    v.addEventListener("playing", () => {
      if (tok !== loadTok) return;
      const old = front; front = k; video = v; next = null;
      v.classList.add("live"); retire(old);
    }, { once: true });
  }


  function show(i, user) {
    if (i === cur) return;
    const first = cur === -1;
    cur = i;
    const s = STORIES[i];
    root.querySelectorAll(".st-tile").forEach((t, j) => t.classList.toggle("on", j === i));
    if (window.__stSync) window.__stSync(i, user);
    root.classList.toggle("has-full", !!(s.mux || s.yt));
    // "Read more" → that customer's CMS story (customers.html when there isn't one yet)
    const CMS = { "brody-pennell": "brody-pennell-platform-consolidation", "sila-services": "sila-services", "genz-ryan": "genz-ryan-outbound", "lodi-garage-door": "lodi-garage-door-record-months", "viking-pest-control": "viking-pest-control", "shipley-energy": "shipley-energy-complexity", "gbi-pools": "gbi-pools-outbound" };
    const more = root.querySelector(".st-more");
    if (more) more.href = CMS[s.slug] ? `/customers/${CMS[s.slug]}` : "customers.html";
    root.classList.add("swap");
    setTimeout(() => {
      loadVideo(s);
      tagsEl.innerHTML = s.tags.map(([ic, label]) => `<span class="st-tag">${TAG_ICON[ic] || ""}${txt(label)}</span>`).join("");
      root.querySelector(".st-stat").hidden = !s.stat;
      root.querySelector(".st-num").innerHTML = s.stat ? s.stat[0] : "";
      root.querySelector(".st-lbl").innerHTML = s.stat ? s.stat[1] : "";
      root.querySelector(".st-quote q").innerHTML = txt(s.quote);
      root.querySelector(".st-name").innerHTML = txt(s.author);
      root.querySelector(".st-role").innerHTML = txt(s.role);
      // products box: swap the list, then animate the box from its old height to the new one (no reload)
      const ul = root.querySelector(".st-products ul"), from = ul.offsetHeight;
      ul.innerHTML = s.products.placeholder
        ? `<li class="ph">${ICONS.Responder}Products not set in Sanity</li>`
        : s.products.map((p) => `<li>${ICONS[PRODUCT_ICON[p]] || ""}${p}</li>`).join("");
      // single-product customers: one extra proof point under the product
      if (!s.products.placeholder && s.products.length === 1 && s.extra)
        ul.insertAdjacentHTML("beforeend", `<li class="st-extra"><b>${s.extra[0]}</b><span>${txt(s.extra[1])}</span></li>`);
      if (!s.products.placeholder && s.integration) ul.insertAdjacentHTML("beforeend", `<li class="st-int">${PLUG}${txt(s.integration)}</li>`);
      ul.style.height = "auto"; const to = ul.offsetHeight;
      ul.animate([{ height: from + "px" }, { height: to + "px" }], { duration: 450, easing: "cubic-bezier(.16,1,.3,1)" });
      root.classList.remove("swap");
    }, first ? 0 : 280); // first story: no swap delay, its poster has to be up already
    clearTimeout(timer);
    timer = setTimeout(() => show((cur + 1) % STORIES.length), user ? DWELL * 2 : DWELL);
  }
  // ---------- desktop hover: play (opens the full story video) + "Read more" ----------
  const playerEl = root.querySelector(".st-player");
  playerEl.insertAdjacentHTML("beforeend",
    `<button type="button" class="st-play" aria-label="Watch the full story"><svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/></svg></button>` +
    `<a href="#" class="st-more st-tag">Read Case Study<span class="btn-blk" aria-hidden="true"><svg class="btn-blk-ar" data-lt="arrow-right" viewBox="0 0 17 17"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></span></a>`);
  const lb = document.createElement("div"); lb.className = "st-lightbox"; lb.hidden = true;
  lb.innerHTML = `<div class="st-lb-frame"></div><button type="button" class="st-lb-close" aria-label="Close video"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.6" fill="none"/></svg></button>`;
  document.body.appendChild(lb);
  const lbFrame = lb.querySelector(".st-lb-frame"); let lbHls = null;
  function openFull() {
    const s = STORIES[cur]; if (!s || !(s.mux || s.yt)) return;
    clearTimeout(timer); video.pause();
    if (s.mux) {
      lbFrame.innerHTML = `<video controls autoplay playsinline></video>`;
      const v = lbFrame.firstChild, src = `https://stream.mux.com/${s.mux}.m3u8`;
      if (window.Hls && Hls.isSupported()) { lbHls = new Hls(); lbHls.attachMedia(v); lbHls.loadSource(src); } else v.src = src;
      v.play().catch(() => {});
    } else lbFrame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${s.yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${s.name} customer story" allow="autoplay; encrypted-media; fullscreen" allowfullscreen frameborder="0"></iframe>`;
    lb.hidden = false; requestAnimationFrame(() => lb.classList.add("on")); document.body.classList.add("lb-open");
  }
  function closeFull() {
    lb.classList.remove("on"); document.body.classList.remove("lb-open");
    setTimeout(() => { lb.hidden = true; if (lbHls) { lbHls.destroy(); lbHls = null; } lbFrame.innerHTML = ""; }, 300);
    video.play().catch(() => {}); timer = setTimeout(() => show((cur + 1) % STORIES.length), DWELL);
  }
  root.querySelector(".st-play").addEventListener("click", openFull);
  lb.addEventListener("click", (e) => { if (!e.target.closest(".st-lb-frame")) closeFull(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !lb.hidden) closeFull(); });

  // ---------- mobile: swipe carousel of story cards (neighbours peek in); the live player docks into the active card ----------
  const mob = matchMedia("(max-width: 760px)");
  const media = root.querySelector(".st-media"), player = root.querySelector(".st-player");
  // (Dec 15) Esteban: a small white logo in each card's top-right corner. Clean transparent marks where we have them
  // (a filtered Sanity logo with a backing box turns into a solid white block)
  const MARK = { "genz-ryan": "assets/l-genzryan.svg", "brody-pennell": A + "brody-white.svg", "sila-services": "assets/l-sila.svg",
    "hl-bowman": A + "hlbowman-logo.svg", "lodi-garage-door": "assets/l-lodi.svg" };
  const track = document.createElement("div"); track.className = "st-swipe";
  track.innerHTML = STORIES.map((s, i) => `<div class="st-slide" data-i="${i}" style="${s.img ? `background-image:url(${A}${s.img}-poster.webp)` : s.poster ? `background-image:url(${s.poster})` : ""}">
    ${s.img || s.poster || !s.logo ? "" : `<img class="st-slide-logo" src="${A}${s.logo}" alt="">`}${MARK[s.slug] || s.logo ? `<img class="st-slide-mark" src="${MARK[s.slug] || A + s.logo}" alt="${s.name}">` : ""}<span class="st-slide-name">${s.name}</span>${s.stat ? `<div class="st-slide-roi"><b>${s.stat[0]}</b><span>${s.stat[1]}</span></div>` : ""}</div>`).join("");
  media.before(track);

  const slides = [...track.children];
  let swipeLock = false;
  function dock(i) {
    if (!mob.matches) { if (player.parentElement !== media) media.prepend(player); return; }
    if (player.parentElement !== slides[i]) slides[i].appendChild(player);
  }
  window.__stSync = (i, user) => {
    dock(i);
    slides.forEach((sl, j) => sl.classList.toggle("on", j === i));
    if (mob.matches && user !== "swipe") { swipeLock = true; track.scrollTo({ left: slides[i].offsetLeft - slides[0].offsetLeft, behavior: "smooth" }); setTimeout(() => (swipeLock = false), 600); }
  };
  let st = 0;
  track.addEventListener("scroll", () => {
    if (swipeLock) return;
    clearTimeout(st);
    st = setTimeout(() => {
      const x = track.scrollLeft + slides[0].offsetLeft;
      let best = 0, bd = 1e9;
      slides.forEach((sl, j) => { const d = Math.abs(sl.offsetLeft - x); if (d < bd) { bd = d; best = j; } });
      if (best !== cur) show(best, "swipe");
    }, 90);
  }, { passive: true });
  mob.addEventListener("change", () => { dock(cur < 0 ? 0 : cur); });

  root.querySelector(".st-tiles").addEventListener("click", (e) => { const t = e.target.closest(".st-tile"); if (t) show(+t.dataset.i, true); });
  // scroll-in: quote rule draws down, products shadow slides out
  const info = root.querySelector(".st-info");
  new IntersectionObserver(([e]) => { if (e.isIntersecting) info.classList.add("in"); }, { threshold: .35 }).observe(info);
  // only autoplay while the section is on screen
  // prime the first story well before the section scrolls in (poster + stream buffering), so the player is never empty on arrival;
  // the rotation timer only starts once it's actually on screen
  const prime = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; prime.disconnect(); if (cur === -1) { show(0); clearTimeout(timer); timer = 0; } }, { rootMargin: "1500px 0px" });
  prime.observe(root);
  new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    if (onScreen) {
      if (cur === -1) show(0); else if (!timer) timer = setTimeout(() => show((cur + 1) % STORIES.length), DWELL);
      (next || video).play().catch(() => {});
    } else vids.forEach((v) => v.pause());
  }, { threshold: .25 }).observe(root);
})();
