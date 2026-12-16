/* Industries, variant B: bento grid. Renders the tiles, fades them into place as they scroll in (staggered per
 * batch, reading order), and plays the video tiles (Mux HLS loops) only while they're on screen.
 * Company names marked ph: true are placeholders until we pick a real customer for that industry. */
(() => {
  const sec = document.getElementById("industriesB");
  if (!sec) return;
  const I = "assets/industries-lg/", C = "assets/customers/";
  // area letter → placement in ind-bento.css
  // stock photography only (no customer videos): one tile per photo, labelled by industry. [col, colSpan, row, rowSpan] on a
  // 4-row strip of small square cells, 28 columns per pass, no holes: big squares, tall and wide bricks for volume
  // m = the product moment shown on hover. n: big number + line · bars: two labelled bars · l: headline + detail.
  // Numbers are the safe, sourced ones (8.4 s median first contact, 35% booking lift, Aire Serv 55 → 90%, Lodi 70% close rate);
  // the rest are product moments, not stats.
  // Four slides, each with exactly one hero industry (the big square with the product / customer card) and a different grid
  // orientation. d = [col, colSpan, row, rowSpan] on a 12 x 4 grid; phones get a 6 x 6 grid computed below (hero on top).
  const SLIDES = [
    [ // hero left
      { ind: "HVAC", img: I + "hvac-2.webp", pos: "28% 50%", d: [1, 4, 1, 4], m: { q: "The best decision I've ever made for the business.", who: "Bryan Enders, President, HL Bowman", logo: "assets/customers/hlbowman-logo.svg", co: "HL Bowman" } },
      { ind: "Plumbing", img: I + "plumbing.webp", d: [5, 4, 1, 2] },
      { ind: "Pools", img: I + "pools.webp", d: [5, 2, 3, 2] },
      { ind: "Electrical", img: I + "electrical-2.webp", d: [7, 2, 3, 2] },
      { ind: "Garage Door", img: I + "garage-door.webp", d: [9, 4, 1, 2] },
      { ind: "Cleaning", img: I + "cleaning.webp", d: [9, 4, 3, 2] },
    ],
    [ // hero centre, tall bricks either side
      { ind: "Electrical", img: I + "electrical.webp", d: [1, 2, 1, 4] },
      { ind: "Home Services", img: I + "home-services.webp", d: [3, 3, 1, 4] },
      { ind: "Energy & Fuel", img: I + "energy.webp", d: [6, 4, 1, 4], m: { t: "Call Capacity", n: "39", d: "Calls Shipley Energy handles at once", logo: "assets/l-shipley.svg", co: "Shipley Energy" } },
      { ind: "Plumbing", img: I + "plumbing-2.webp", d: [10, 3, 1, 4] },
    ],
    [ // hero left again, tall bricks on the right
      { ind: "Roofing", img: I + "roofing.webp", d: [1, 4, 1, 4], m: { t: "Booking Lift", n: "35%", d: "More jobs booked with Avoca", logo: "assets/l-omnia.svg", co: "Omnia Exterior Solutions" } },
      { ind: "Movers", img: I + "movers.webp", d: [5, 3, 1, 4] },
      { ind: "Lawn Care", img: I + "lawn.webp", d: [8, 5, 1, 4] },
    ],
    [ // hero right
      { ind: "Cleaning", img: I + "cleaning-2.webp", d: [1, 3, 1, 4] },
      { ind: "HVAC", img: I + "hvac.webp", d: [4, 5, 1, 2] },
      { ind: "Restoration", img: I + "restoration.webp", d: [4, 5, 3, 2] },
      { ind: "Auto Repair", img: I + "auto.webp", d: [9, 4, 1, 4], m: { t: "Speed to Lead", n: "8.4s", d: "Median time to first contact", logo: "assets/l-straightaway.svg", co: "Straightaway Tire & Auto" } },
    ],
  ];
  // phone grid (6 x 6): hero across the top, the rest tiled in the bottom three rows
  const MOBILE = { 5: [[1, 3, 4, 2], [4, 3, 4, 2], [1, 2, 6, 1], [3, 2, 6, 1], [5, 2, 6, 1]], 3: [[1, 3, 4, 3], [4, 3, 4, 2], [4, 3, 6, 1]], 2: [[1, 3, 4, 3], [4, 3, 4, 3]] };
  SLIDES.forEach((tiles) => { const rest = tiles.filter((t) => !t.m); tiles.forEach((t) => { t.mb = t.m ? [1, 6, 1, 3] : MOBILE[rest.length][rest.indexOf(t)]; }); });
  const TILES = SLIDES.flat();
  // (Dec 14) tiles open their industry page; industries without one (Pools, Lawn Care, Cleaning) go to customers
  const IND_HREF = (n) => ({"HVAC": "industry-hvac.html", "Plumbing": "industry-plumbing.html", "Electrical": "industry-electrical.html", "Roofing": "industry-roofing.html", "Pest Control": "industry-pest-control.html", "Garage Door": "industry-garage-door.html", "Energy & Fuel": "industry-energy.html", "Auto Repair": "industry-auto.html", "Movers": "industry-movers.html", "Restoration": "industry-restoration.html", "Home Services": "industry-home-services.html", "Junk Removal": "industry-junk-removal.html"})[n] || "customers.html";
  // false = the original auto-scrolling strip (for now); true = the four-slide grid with arrows. Both are kept.
  const SLIDER = false;
  const MARQUEE = [
    { ind: "HVAC", img: I + "hvac-2.webp", pos: "28% 50%", at: [1, 4, 1, 4], m: { q: "The best decision I've ever made for the business.", who: "Bryan Enders, President, HL Bowman", logo: "assets/customers/hlbowman-logo.svg", co: "HL Bowman" } },
    { ind: "Plumbing", img: I + "plumbing.webp", at: [5, 4, 1, 2] },
    { ind: "Pools", img: I + "pools.webp", at: [5, 2, 3, 2] },
    { ind: "Electrical", img: I + "electrical-2.webp", at: [7, 2, 3, 2] },
    { ind: "Auto Repair", img: I + "auto.webp", at: [9, 4, 1, 4], m: { t: "Speed to Lead", n: "8.4s", d: "Median time to first contact", logo: "assets/l-straightaway.svg", co: "Straightaway Tire & Auto" } },
    { ind: "Electrical", img: I + "electrical.webp", at: [13, 2, 1, 4] },
    { ind: "Garage Door", img: I + "garage-door.webp", at: [15, 3, 1, 2] },
    { ind: "Cleaning", img: I + "cleaning.webp", at: [15, 3, 3, 2] },
    { ind: "Energy & Fuel", img: I + "energy.webp", at: [18, 4, 1, 4], m: { t: "Call Capacity", n: "39", d: "Calls Shipley Energy handles at once", logo: "assets/l-shipley.svg", co: "Shipley Energy" } },
    { ind: "Movers", img: I + "movers.webp", at: [22, 3, 1, 4] },
    { ind: "Roofing", img: I + "roofing.webp", at: [25, 4, 1, 4], m: { t: "Booking Lift", n: "35%", d: "More jobs booked with Avoca", logo: "assets/l-omnia.svg", co: "Omnia Exterior Solutions" } },
    { ind: "Home Services", img: I + "home-services.webp", at: [29, 4, 1, 2] },
    { ind: "Plumbing", img: I + "plumbing-2.webp", at: [29, 2, 3, 2] },
    { ind: "HVAC", img: I + "hvac.webp", at: [31, 2, 3, 2] },
    { ind: "Cleaning", img: I + "cleaning-2.webp", at: [33, 3, 1, 4] },
  ];
  // industry icons (Phosphor, same set as the industries ticker)
  const ICON = {"Lawn Care": "<path d=\"M128 224V128M128 128c0-48-32-72-80-72 0 48 32 72 80 72Zm0 32c0-40 28-64 80-64 0 40-28 64-80 64Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"16\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "Auto Repair": "<path d=\"M240,112H229.2L201.42,49.5A16,16,0,0,0,186.8,40H69.2a16,16,0,0,0-14.62,9.5L26.8,112H16a8,8,0,0,0,0,16h8v80a16,16,0,0,0,16,16H64a16,16,0,0,0,16-16V192h96v16a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V128h8a8,8,0,0,0,0-16ZM69.2,56H186.8l24.89,56H44.31ZM64,208H40V192H64Zm128,0V192h24v16Zm24-32H40V128H216ZM56,152a8,8,0,0,1,8-8H80a8,8,0,0,1,0,16H64A8,8,0,0,1,56,152Zm112,0a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H176A8,8,0,0,1,168,152Z\"/>", "Movers": "<path d=\"M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32l80.34,44-29.77,16.3-80.35-44ZM128,120,47.66,76l33.9-18.56,80.34,44ZM40,90l80,43.78v85.79L40,175.82Zm176,85.78h0l-80,43.79V133.82l32-17.51V152a8,8,0,0,0,16,0V107.55L216,90v85.77Z\"/>", "Cleaning": "<path d=\"M235.5,216.81c-22.56-11-35.5-34.58-35.5-64.8V134.73a15.94,15.94,0,0,0-10.09-14.87L165,110a8,8,0,0,1-4.48-10.34l21.32-53a28,28,0,0,0-16.1-37,28.14,28.14,0,0,0-35.82,16,.61.61,0,0,0,0,.12L108.9,79a8,8,0,0,1-10.37,4.49L73.11,73.14A15.89,15.89,0,0,0,55.74,76.8C34.68,98.45,24,123.75,24,152a111.45,111.45,0,0,0,31.18,77.53A8,8,0,0,0,61,232H232a8,8,0,0,0,3.5-15.19ZM67.14,88l25.41,10.3a24,24,0,0,0,31.23-13.45l21-53c2.56-6.11,9.47-9.27,15.43-7a12,12,0,0,1,6.88,15.92L145.69,93.76a24,24,0,0,0,13.43,31.14L184,134.73V152c0,.33,0,.66,0,1L55.77,101.71A108.84,108.84,0,0,1,67.14,88Zm48,128a87.53,87.53,0,0,1-24.34-42,8,8,0,0,0-15.49,4,105.16,105.16,0,0,0,18.36,38H64.44A95.54,95.54,0,0,1,40,152a85.9,85.9,0,0,1,7.73-36.29l137.8,55.12c3,18,10.56,33.48,21.89,45.16Z\"/>", "HVAC": "<path d=\"M233,135a60,60,0,0,0-89.62-35.45l16.39-65.44a8,8,0,0,0-3.45-8.68A60,60,0,1,0,95.69,128.91L30.82,147.44a8,8,0,0,0-5.8,7.32,60,60,0,0,0,44.42,60.66,60.52,60.52,0,0,0,15.62,2.07,60.07,60.07,0,0,0,59.88-62l48.48,46.92a8,8,0,0,0,9.25,1.35A60,60,0,0,0,233,135Zm-121-7a16,16,0,1,1,16,16A16,16,0,0,1,112,128ZM80,76a44,44,0,0,1,62.75-39.82L127.77,96A32,32,0,0,0,99.85,112.8,43.85,43.85,0,0,1,80,76Zm27,119.57a44,44,0,0,1-65.86-34.43l59.31-16.94A32,32,0,0,0,128,160l.91,0A43.82,43.82,0,0,1,107,195.57Zm106.17-23a43.92,43.92,0,0,1-13,14.14l-44.32-42.89a31.91,31.91,0,0,0-.59-32.57,44,44,0,0,1,57.91,61.32Z\"/>", "Plumbing": "<path d=\"M226.76,69a8,8,0,0,0-12.84-2.88l-40.3,37.19-17.23-3.7-3.7-17.23,37.19-40.3A8,8,0,0,0,187,29.24,72,72,0,0,0,88,96,72.34,72.34,0,0,0,94,124.94L33.79,177c-.15.12-.29.26-.43.39a32,32,0,0,0,45.26,45.26c.13-.13.27-.28.39-.42L131.06,162A72,72,0,0,0,232,96,71.56,71.56,0,0,0,226.76,69ZM160,152a56.14,56.14,0,0,1-27.07-7,8,8,0,0,0-9.92,1.77L67.11,211.51a16,16,0,0,1-22.62-22.62L109.18,133a8,8,0,0,0,1.77-9.93,56,56,0,0,1,58.36-82.31l-31.2,33.81a8,8,0,0,0-1.94,7.1L141.83,108a8,8,0,0,0,6.14,6.14l26.35,5.66a8,8,0,0,0,7.1-1.94l33.81-31.2A56.06,56.06,0,0,1,160,152Z\"/>", "Pest Control": "<path d=\"M144,92a12,12,0,1,1,12,12A12,12,0,0,1,144,92ZM100,80a12,12,0,1,0,12,12A12,12,0,0,0,100,80Zm116,64A87.76,87.76,0,0,1,213,167l22.24,9.72A8,8,0,0,1,232,192a7.89,7.89,0,0,1-3.2-.67L207.38,182a88,88,0,0,1-158.76,0L27.2,191.33A7.89,7.89,0,0,1,24,192a8,8,0,0,1-3.2-15.33L43,167A87.76,87.76,0,0,1,40,144v-8H16a8,8,0,0,1,0-16H40v-8a87.76,87.76,0,0,1,3-23L20.8,79.33a8,8,0,1,1,6.4-14.66L48.62,74a88,88,0,0,1,158.76,0l21.42-9.36a8,8,0,0,1,6.4,14.66L213,89.05a87.76,87.76,0,0,1,3,23v8h24a8,8,0,0,1,0,16H216ZM56,120H200v-8a72,72,0,0,0-144,0Zm64,95.54V136H56v8A72.08,72.08,0,0,0,120,215.54ZM200,144v-8H136v79.54A72.08,72.08,0,0,0,200,144Z\"/>", "Roofing": "<path d=\"M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z\"/>", "Garage Door": "<path d=\"M240,192h-8V98.67a16,16,0,0,0-7.12-13.31l-88-58.67a16,16,0,0,0-17.75,0l-88,58.67A16,16,0,0,0,24,98.67V192H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM40,98.67,128,40l88,58.66V192H192V136a8,8,0,0,0-8-8H72a8,8,0,0,0-8,8v56H40ZM176,144v16H136V144Zm-56,16H80V144h40ZM80,176h40v16H80Zm56,0h40v16H136Z\"/>", "Energy & Fuel": "<path d=\"M183.89,153.34a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68ZM216,144a88,88,0,0,1-176,0c0-27.92,11-56.47,32.66-84.85a8,8,0,0,1,11.93-.89l24.12,23.41,22-60.41a8,8,0,0,1,12.63-3.41C165.21,36,216,84.55,216,144Zm-16,0c0-46.09-35.79-85.92-58.21-106.33L119.52,98.74a8,8,0,0,1-13.09,3L80.06,76.16C64.09,99.21,56,122,56,144a72,72,0,0,0,144,0Z\"/>", "Electrical": "<path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/>", "Restoration": "<path d=\"M224,152V136a96.37,96.37,0,0,0-64-90.51V40a16,16,0,0,0-16-16H112A16,16,0,0,0,96,40v5.49A96.37,96.37,0,0,0,32,136v16a16,16,0,0,0-16,16v24a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V168A16,16,0,0,0,224,152Zm-16-16v16H160V62.67A80.36,80.36,0,0,1,208,136ZM144,40V152H112V40ZM48,136A80.36,80.36,0,0,1,96,62.67V152H48Zm176,56H32V168H224v24Z\"/>", "Home Services": "<path d=\"M251.34,112,183.88,44.08a96.1,96.1,0,0,0-135.77,0l-.09.09L34.25,58.4A8,8,0,0,0,45.74,69.53L59.47,55.35a79.92,79.92,0,0,1,18.71-13.9L124.68,88l-96,96a16,16,0,0,0,0,22.63l20.69,20.69a16,16,0,0,0,22.63,0l96-96,14.34,14.34h0L200,163.3a16,16,0,0,0,22.63,0l28.69-28.69A16,16,0,0,0,251.34,112ZM60.68,216,40,195.31l68-68L128.68,148ZM162.34,114.32,140,136.67,119.31,116l22.35-22.35a8,8,0,0,0,0-11.32L94.32,35a80,80,0,0,1,78.23,20.41l44.22,44.51L188,128.66l-14.34-14.34A8,8,0,0,0,162.34,114.32Zm49,37.66-12-12L228,111.25l12,12Z\"/>", "Pools": "<path d=\"M88,149.39a8,8,0,0,0,8-8V128h64v15.29a8,8,0,0,0,16,0V32a8,8,0,0,0-16,0V48H96V32a8,8,0,0,0-16,0V141.39A8,8,0,0,0,88,149.39ZM96,112V96h64v16Zm64-48V80H96V64ZM24,168a8,8,0,0,1,8-8c14.42,0,22.19,5.18,28.44,9.34C66,173.06,70.42,176,80,176s14-2.94,19.56-6.66c6.24-4.16,14-9.34,28.43-9.34s22.2,5.18,28.44,9.34c5.58,3.72,10,6.66,19.57,6.66s14-2.94,19.56-6.66c6.25-4.16,14-9.34,28.44-9.34a8,8,0,0,1,0,16c-9.58,0-14,2.94-19.56,6.66-6.25,4.16-14,9.34-28.44,9.34s-22.2-5.18-28.44-9.34C142,178.94,137.57,176,128,176s-14,2.94-19.56,6.66c-6.24,4.16-14,9.34-28.43,9.34s-22.19-5.18-28.44-9.34C46,178.94,41.58,176,32,176A8,8,0,0,1,24,168Zm208,40a8,8,0,0,1-8,8c-9.58,0-14,2.94-19.56,6.66-6.25,4.16-14,9.34-28.44,9.34s-22.2-5.18-28.44-9.34C142,218.94,137.57,216,128,216s-14,2.94-19.56,6.66c-6.24,4.16-14,9.34-28.43,9.34s-22.19-5.18-28.44-9.34C46,218.94,41.58,216,32,216a8,8,0,0,1,0-16c14.42,0,22.19,5.18,28.44,9.34C66,213.06,70.42,216,80,216s14-2.94,19.56-6.66c6.24-4.16,14-9.34,28.43-9.34s22.2,5.18,28.44,9.34c5.58,3.72,10,6.66,19.57,6.66s14-2.94,19.56-6.66c6.25-4.16,14-9.34,28.44-9.34A8,8,0,0,1,232,208Z\"/>"};
  const moment = (m) => {
    if (!m) return "";
    if (m.q) return `<q class="ib-q">${esc(m.q)}</q><small class="ib-md">${esc(m.who)}</small>`; // customer quote
    const head = `<b class="ib-mt">${esc(m.t)}</b>`;
    if (m.bars) return head + m.bars.map(([k, v], j) => `<span class="ib-bar"><span><em>${esc(k)}</em><i>${v}%</i></span><s><u style="width:${v}%;--j:${j}"></u></s></span>`).join("") + (m.d ? `<small class="ib-md">${esc(m.d)}</small>` : "");
    if (m.n) return head + `<span class="ib-num"><strong>${esc(m.n)}</strong><small>${esc(m.d)}</small></span>`;
    return head + `<span class="ib-line"><strong>${esc(m.l)}</strong><small>${esc(m.d)}</small></span>`;
  };
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const arrow = '<svg data-lt="arrow-right" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/></svg>';
  const place = (t) => { const [c, cs, r, rs] = t.d, [mc, mcs, mr, mrs] = t.mb; return `--c:${c};--cs:${cs};--r:${r};--rs:${rs};--mc:${mc};--mcs:${mcs};--mr:${mr};--mrs:${mrs}`; };
  const tileHtml = (t) => {
    const big = !!t.m; /* the hero carries the product / customer card; every tile gets an industry tag */
    return `<a class="ib-tile" style="${place(t)}" href="${IND_HREF(t.ind)}" aria-label="${esc(t.ind)}" draggable="false">
      <img src="${t.img}" alt="" loading="lazy" decoding="async" draggable="false"${t.pos ? ` style="object-position:${t.pos}"` : ""}>
      ${big ? `<span class="ib-card mo${t.m.logo ? " has-logo" : ""}">${t.m.logo ? `<span class="ib-logo"><img src="${t.m.logo}" alt="${esc(t.m.co || "")}" loading="lazy"></span>` : ""}<span class="ib-mo-main">${moment(t.m)}</span></span>` : ""}<span class="ib-card tag${big ? " top" : ""}"><svg class="ib-ico" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${ICON[t.ind] || ""}</svg>${esc(t.ind)}<span class="btn-blk" aria-hidden="true"><svg class="btn-blk-ar" data-lt="arrow-right" viewBox="0 0 17 17"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></span></span></a>`;
  };
  let tiles = [];
  if (SLIDER) {
  const strip = sec.querySelector(".ib-strip");
  strip.innerHTML = `<div class="ib-ctrl">
      <button type="button" class="ib-arrow prev" aria-label="Previous industries">${arrow.replace("M3 8h10M9 4l4 4-4 4", "M13 8H3M7 4L3 8l4 4")}</button>
      <button type="button" class="ib-arrow next" aria-label="Next industries">${arrow}</button>
    </div>
    <div class="ib-track">${SLIDES.map((tl, i) => `<div class="ib-slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${SLIDES.length}">${tl.map(tileHtml).join("")}</div>`).join("")}</div>`;
  const track = strip.querySelector(".ib-track"), slides = [...track.children];
  // No sliding: the current grid blur-fades out, then the next one re-renders in place, tiles arriving in a stagger.
  let cur = 0, busy = false;
  slides[0].classList.add("on");
  const go = (i) => {
    if (busy) return; busy = true;
    const from = slides[cur], to = slides[(i + slides.length) % slides.length];
    cur = slides.indexOf(to);
    from.classList.add("leaving");
    setTimeout(() => {
      from.classList.remove("on", "leaving"); from.inert = true;
      const tl = [...to.querySelectorAll(".ib-tile")];
      tl.forEach((t) => { t.classList.remove("in"); t.style.setProperty("--ib-d", "0ms"); });
      to.inert = false; to.classList.add("on"); void to.offsetWidth;
      tl.map((t, k) => [t, k]).sort(() => Math.random() - .5).forEach(([t], k) => { t.style.setProperty("--ib-d", `${k * 70}ms`); t.classList.add("in"); });
      setTimeout(() => { tl.forEach((t) => t.style.removeProperty("--ib-d")); busy = false; }, 1200);
    }, 380);
  };
  slides.forEach((sl, k) => { sl.inert = k !== 0; });
  strip.querySelector(".prev").addEventListener("click", () => go(cur - 1));
  strip.querySelector(".next").addEventListener("click", () => go(cur + 1));
  strip.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") go(cur - 1); else if (e.key === "ArrowRight") go(cur + 1); });
  tiles = [...track.querySelectorAll(".ib-tile")];
  } else {
  // (Dec 14) phones: a 2-row strip of bigger cells. Spans halve (4 → 2, 3 → 2, 2 → 1) and the tiles pack in order
  // (column flow, no holes for this set), so one pass is 19 columns
  const PHONE = matchMedia("(max-width: 760px)").matches, half = (n) => (n >= 3 ? 2 : 1);
  const grid = sec.querySelector(".ib-grid"), PASS = PHONE ? 19 : 35;
  // two passes side by side; the strip slides one pass width and loops (the second pass is decorative)
    grid.innerHTML = [0, 1].map((pass) => MARQUEE.map((t) => {
    const [c, cs, r, rs] = t.at, big = cs === 4 && rs === 4, /* product moments only on the big callout squares; the rest get an industry tag */ place = PHONE ? `grid-column:span ${half(cs)};grid-row:span ${half(rs)}` : `grid-column:${c + pass * PASS} / span ${cs};grid-row:${r} / span ${rs}`;
    return `<a class="ib-tile" style="${place}" href="${IND_HREF(t.ind)}" ${pass ? 'aria-hidden="true" tabindex="-1"' : `aria-label="${esc(t.ind)}"`}>
      <img src="${t.img}" alt="" loading="lazy" decoding="async"${t.pos ? ` style="object-position:${t.pos}"` : ""}>
      ${big ? `<span class="ib-card mo${t.m.logo ? " has-logo" : ""}">${t.m.logo ? `<span class="ib-logo"><img src="${t.m.logo}" alt="${esc(t.m.co || "")}" loading="lazy"></span>` : ""}<span class="ib-mo-main">${moment(t.m)}</span></span><span class="ib-card tag top"><svg class="ib-ico" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${ICON[t.ind] || ""}</svg>${esc(t.ind)}<span class="btn-blk" aria-hidden="true"><svg class="btn-blk-ar" data-lt="arrow-right" viewBox="0 0 17 17"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></span></span>`
        : `<span class="ib-card tag"><svg class="ib-ico" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${ICON[t.ind] || ""}</svg>${esc(t.ind)}<span class="btn-blk" aria-hidden="true"><svg class="btn-blk-ar" data-lt="arrow-right" viewBox="0 0 17 17"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></span></span>`}</a>`;
  }).join("")).join("");
  grid.style.setProperty("--ib-pass", PASS);
  tiles = [...grid.children];
  }

  // fade into place: tiles arriving together stagger in reading order (top, then left)
  const reveal = new IntersectionObserver((entries) => {
    const now = entries.filter((e) => e.isIntersecting).map((e) => e.target)
      .sort((p, q) => { const a = p.getBoundingClientRect(), b = q.getBoundingClientRect(); return Math.abs(a.top - b.top) > 40 ? a.top - b.top : a.left - b.left; });
    now.forEach((t, k) => { t.style.setProperty("--ib-d", `${k * 90}ms`); t.classList.add("in"); reveal.unobserve(t); });
  }, { threshold: .15, rootMargin: "0px 0px -6% 0px" });
  tiles.forEach((t) => reveal.observe(t));
  // drop the stagger once revealed so hover isn't delayed
  tiles.forEach((t) => t.addEventListener("transitionend", (e) => { if (e.propertyName === "translate") t.style.removeProperty("--ib-d"); }));

  // video tiles: attach + play while visible, pause off screen
  const hlsOf = new Map();
  function attach(v) {
    if (v.dataset.on) return; v.dataset.on = "1";
    const src = `https://stream.mux.com/${v.dataset.mux}.m3u8`;
    const go = () => {
      if (v.canPlayType("application/vnd.apple.mpegurl")) v.src = src;
      else if (window.Hls && Hls.isSupported()) { const h = new Hls({ capLevelToPlayerSize: true, maxBufferLength: 10 }); h.attachMedia(v); h.loadSource(src); hlsOf.set(v, h); }
    };
    const hs = document.getElementById("hlsjs");
    if (!window.Hls && hs && !v.canPlayType("application/vnd.apple.mpegurl")) hs.addEventListener("load", go, { once: true }); else go();
    v.addEventListener("playing", () => v.classList.add("live"), { once: true });
    v.addEventListener("loadedmetadata", () => { if (v.dataset.vis) v.play?.().catch(() => {}); }, { once: true });
  }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const play = new IntersectionObserver((entries) => entries.forEach((e) => {
    const v = e.target.querySelector("video"); if (!v) return;
    if (e.isIntersecting && !reduce) { v.dataset.vis = "1"; attach(v); v.play?.().catch(() => {}); } else { delete v.dataset.vis; v.pause(); }
  }), { threshold: .25 });
  tiles.filter((t) => t.classList.contains("is-video")).forEach((t) => play.observe(t));

  // (Dec 15) Esteban: touch screens. A tile is a link, so one tap used to flash its hover card and navigate at once.
  // Now the first tap is the hover (tap-hover.js gives it the card / arrow and pauses the strip); a second tap on the same
  // tile opens its page. Tapping anywhere else lets the strip run again.
  if (matchMedia("(hover: none)").matches) {
    let armed = null;
    document.addEventListener("click", (e) => {
      const t = e.target.closest && e.target.closest("#industriesB .ib-tile");
      if (!t) { armed = null; return; }
      if (armed !== t) { e.preventDefault(); armed = t; }
    });
  }
})();
