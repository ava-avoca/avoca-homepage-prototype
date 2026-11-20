/* Avoca Product Rings library + intro preset, extracted from the shared artifact "Avoca Product Rings". */

/* Avoca Product Rings — vanilla SVG animation, no dependencies.
   Usage: AvocaRings.mount(element, {
     order: 'frames' (blue outside, default) | 'brand' (gold outside),
     autoplay: 'inview' | true | false,
     transparent: true | false (false = solid #F8F6F2 background),
     labels: [8 ring labels, clockwise from 12 o'clock] or { angle: label },
     rings: { ring: { dir, nodes: [{ a: angle, tint }] } } — custom node layout (optional),
     drop: [node angles to leave out of the default layout],
     hide: [node angles that keep their colour change on the ring but show no square or label],
     intro: { items: [{ href, x, y, w, h, opacity }],          // gray UI pieces (before screen)
              dots: { angle: [x, y, 'label'] } },               // where each dot first appears
     onTick(t, total, playing) })
   Intro presets can carry their own labels / rings (intro.labels, intro.rings). */
(function (global) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';

  var COLORS = Object.assign({ gold: '#7FBCF0', orange: '#0B4A9E', navy: '#0D204F', blue: '#0072CE' }, window.AVOCA_RING_COLORS || {}); // A New Era ombre: gold = light blue, orange = deep blue
  var TINT = window.AVOCA_RING_DARK ? 0.55 : 0.4; // tint = 40% opacity of the main colour
  var BORDER = window.AVOCA_RING_DARK ? '#071230' : '#F8F6F2'; // node border = the page background colour
  // Label icons (24px line icons, drawn in white on a blue tile).
  var ICONS = {
    phone: '<path d="M16 2v6h6"/><path d="m22 2-6 6"/><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    lead: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M9 13l5-5"/><path d="M10 8h4v4"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    chats: '<path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/>',
    mailbox: '<path d="M22 17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.5C2 7 4 5 6.5 5H18c2.2 0 4 1.8 4 4v8z"/><path d="M15 9h3v2"/><path d="M6.5 5C9 5 11 7 11 9.5V17a2 2 0 0 1-2 2"/><path d="M6 10h1"/>',
    whistle: '<circle cx="9" cy="14" r="6"/><path d="M13.5 10 21 8.5V12l-5.2 1"/><circle cx="9" cy="14" r="1.6"/><path d="M5 8.6 3.5 5.5"/>',
    trend: '<path d="M22 7l-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 3v4M17 5h4"/>',
    send: { vb: '0 0 256 256', body: '<path d="M227.32,28.68a16,16,0,0,0-15.66-4.08l-.15,0L19.57,82.84a16,16,0,0,0-2.49,29.8L102,154l41.3,84.87A15.86,15.86,0,0,0,157.74,248q.69,0,1.38-.06a15.88,15.88,0,0,0,14-11.51l58.2-191.94c0-.05,0-.1,0-.15A16,16,0,0,0,227.32,28.68ZM157.830,231.850l-.05.14,0-.07-40.06-82.3,48-48a8,8,0,0,0-11.31-11.31l-48,48L24.08,98.25l-.07,0,.14,0L216,40Z"/>' },
    bolt: { vb: '0 0 100 100', stroke: 1.6, body: '<path d="m80.141 38.695h-24.586l2.7773-30.555c0.089844-1.0234-0.51172-1.9766-1.4727-2.3359-0.94922-0.35938-2.0273-0.027344-2.6094 0.80469l-36.109 51.223c-0.48438 0.69141-0.54688 1.5938-0.16406 2.3438 0.38672 0.75 1.1523 1.2305 1.9961 1.2422h24.473l-2.7773 30.555c-0.089844 1.0195 0.51172 1.9727 1.4727 2.332 0.94922 0.36328 2.0273 0.03125 2.6094-0.80469l36.109-51.25c0.49609-0.68359 0.55859-1.5859 0.16797-2.332-0.37109-0.71484-1.0859-1.1758-1.8867-1.2227zm-33.141 45.305 2.25-24.75c0.054688-0.62891-0.15625-1.2539-0.58203-1.7227-0.43359-0.46484-1.0352-0.73828-1.668-0.75h-22.777l28.777-40.777-2.25 24.75c-0.054688 0.62891 0.15625 1.2539 0.58203 1.7227 0.43359 0.46484 1.0352 0.73828 1.668 0.75h22.777z"/>' },
    megaphone: { vb: '0 0 256 256', body: '<path d="M228.54,86.66l-176.06-54A16,16,0,0,0,32,48V192a16,16,0,0,0,16,16,16,16,0,0,0,4.52-.65L136,181.730V192a16,16,0,0,0,16,16h32a16,16,0,0,0,16-16v-29.9l28.54-8.75A16.09,16.09,0,0,0,240,138V102A16.09,16.09,0,0,0,228.54,86.66ZM136,165,48,192V48l88,27Zm48,27H152V176.82L184,167Zm40-54-.11,0L152,160.08V79.92l71.89,22,.11,0v36Z"/>' },
    wave: { vb: '0 0 32 32', body: '<path d="M16,25.26074a.99942.99942,0,0,1-1-1V7.73877a1,1,0,1,1,2,0v16.522A.99942.99942,0,0,1,16,25.26074Zm8.39453-2.82715a.99942.99942,0,0,1-1-1V10.56689a1,1,0,0,1,2,0v10.8667A.99942.99942,0,0,1,24.39453,22.43359Zm-16.78906,0a.99942.99942,0,0,1-1-1V10.56689a1,1,0,0,1,2,0v10.8667A.99942.99942,0,0,1,7.60547,22.43359Zm12.5918-1.79687a.99942.99942,0,0,1-1-1V12.36328a1,1,0,0,1,2,0v7.27344A.99943.99943,0,0,1,20.19727,20.63672Zm-8.39454,0a.99943.99943,0,0,1-1-1V12.36328a1,1,0,0,1,2,0v7.27344A.99942.99942,0,0,1,11.80273,20.63672Zm16.79-1.64356a.99942.99942,0,0,1-1-1V14.00635a1,1,0,1,1,2,0v3.98681A.99942.99942,0,0,1,28.59277,18.99316Zm-25.18554,0a.99942.99942,0,0,1-1-1V14.00635a1,1,0,0,1,2,0v3.98681A.99942.99942,0,0,1,3.40723,18.99316Z"/>' },
    // Icons supplied as SVG files (filled shapes on their own viewBox)
    mailboxFile: { vb: '0 0 256 256', body: '<path d="M104,152a8,8,0,0,1-8,8H56a8,8,0,0,1,0-16H96A8,8,0,0,1,104,152Zm136-36v60a16,16,0,0,1-16,16H136v32a8,8,0,0,1-16,0V192H32a16,16,0,0,1-16-16V116A60.07,60.07,0,0,1,76,56h76V24a8,8,0,0,1,8-8h32a8,8,0,0,1,0,16H168V56h12A60.07,60.07,0,0,1,240,116ZM120,176V116a44,44,0,0,0-88,0v60Zm104-60a44.05,44.05,0,0,0-44-44H168v72a8,8,0,0,1-16,0V72H116.75A59.86,59.86,0,0,1,136,116v60h88Z"/>' },
    attract: { vb: '0 0 256 256', body: '<path d="M221.87,83.16A104.1,104.1,0,1,1,195.67,49l22.67-22.68a8,8,0,0,1,11.32,11.32l-96,96a8,8,0,0,1-11.32-11.32l27.72-27.72a40,40,0,1,0,17.87,31.09,8,8,0,1,1,16-.9,56,56,0,1,1-22.38-41.65L184.3,60.39a87.88,87.88,0,1,0,23.13,29.67,8,8,0,0,1,14.44-6.9Z"/>' },
    responder: { vb: '0 0 256 256', body: '<path d="M144,104V64a8,8,0,0,1,16,0V84.69l34.34-34.35a8,8,0,0,1,11.32,11.32L171.32,96H192a8,8,0,0,1,0,16H152A8,8,0,0,1,144,104Zm79.88,79.08A56.26,56.26,0,0,1,168,232C88.6,232,24,167.4,24,88A56.24,56.24,0,0,1,72.92,32.13a16,16,0,0,1,16.62,9.51l21.12,47.15,0,.12A16,16,0,0,1,109.39,104c-.18.27-.37.52-.57.77L88,129.45c7.49,15.22,23.41,31,38.83,38.51l24.34-20.71a8.12,8.12,0,0,1,.75-.56,16,16,0,0,1,15.17-1.4l.13.06,47.11,21.11A16,16,0,0,1,223.88,183.08Zm-15.88-2s-.07,0-.11,0h0l-47-21.05-24.35,20.71a6.840,6.840,0,0,1-.74.56,16,16,0,0,1-15.750,1.14c-18.73-9.05-37.4-27.58-46.46-46.11a16,16,0,0,1,1-15.7,6.13,6.13,0,0,1,.57-.77L96,95.15l-21-47a.61.61,0,0,1,0-.12A40.2,40.2,0,0,0,40,88,128.14,128.14,0,0,0,168,216,40.21,40.21,0,0,0,208,181.07Z"/>' },
    speed: { vb: '0 0 256 256', body: '<path d="M240,56v64a8,8,0,0,1-16,0V75.31l-82.34,82.35a8,8,0,0,1-11.32,0L96,123.31,29.66,189.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0L136,140.69,212.69,64H168a8,8,0,0,1,0-16h64A8,8,0,0,1,240,56Z"/>' },
    campaigns: { vb: '0 0 256 256', body: '<path d="M216,80H184V48a16,16,0,0,0-16-16H40A16,16,0,0,0,24,48V176a8,8,0,0,0,13,6.22L72,154V184a16,16,0,0,0,16,16h93.59L219,230.22a8,8,0,0,0,5,1.78,8,8,0,0,0,8-8V96A16,16,0,0,0,216,80ZM66.55,137.78,40,159.25V48H168v88H71.58A8,8,0,0,0,66.55,137.78ZM216,207.25l-26.55-21.47a8,8,0,0,0-5-1.78H88V152h80a16,16,0,0,0,16-16V96h32Z"/>' },
    scheduler: { vb: '0 0 256 256', body: '<path d="M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-38.34-85.66a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L116,164.69l42.34-42.35A8,8,0,0,1,169.66,122.34Z"/>' },
    // Whistle (different library): cropped to its drawing and given a matching stroke so its lines are as thick as the others
    coach: { vb: '-1.75 -2.25 53 53', stroke: 1.35, body: '<path d="M35.5,25.5l11.8-3.1c0.5-0.1,0.8-0.7,0.7-1.2l-1.6-7.4c0-0.1,0-0.3-0.1-0.4c-0.2-0.4-0.5-0.6-0.9-0.6c-0.2,0-0.4,0.1-0.5,0.2L18,18.6c-5.5,1.4-9.3,6.2-9.6,11.7c-0.6-0.4-1.4-0.6-2.2-0.6c-0.3,0-0.6,0-0.9,0.1c-1.2,0.2-2.1,0.9-2.8,1.9c-0.6,1-0.9,2.2-0.6,3.3c0.4,2,2.2,3.5,4.3,3.5c0.3,0,0.6,0,0.9-0.1c1-0.2,1.9-0.8,2.5-1.6c2.1,4.3,6.6,7.3,11.6,7.3c1.1,0,2.2-0.1,3.2-0.4c6.8-1.7,11-8.7,9.4-15.5c0-0.1,0-0.2-0.1-0.2c-0.1-0.6,0-1.1,0.3-1.6C34.5,25.9,35,25.6,35.5,25.5z M8.3,35.4c-0.4,0.5-0.9,0.9-1.5,1c-1.3,0.3-2.6-0.6-2.9-1.9c-0.1-0.6,0-1.3,0.3-1.8c0.4-0.5,0.9-0.9,1.5-1c0.2,0,0.3-0.1,0.5-0.1c1.1,0,2.1,0.8,2.4,1.9C8.8,34.2,8.7,34.9,8.3,35.4z M32.5,25.3c-0.6,0.9-0.8,2.1-0.5,3.2c0,0,0,0.1,0,0.1c1.3,5.8-2.2,11.6-8,13.1c-0.9,0.2-1.8,0.3-2.7,0.3c-5.2,0-9.7-3.7-10.7-8.7c-1.2-5.7,2.3-11.4,7.9-12.8L44.8,15l1.2,5.6l-10.9,2.9C34,23.7,33.1,24.4,32.5,25.3z"/><path d="M21.6,23.5c-0.5,0-1,0.1-1.6,0.2c-4.1,0.9-6.7,4.8-5.8,8.9c0.7,3.5,3.8,6,7.3,6c0.5,0,1-0.1,1.6-0.2c4.1-0.9,6.7-4.8,5.8-8.9C28.2,26,25.1,23.5,21.6,23.5z M26.2,34.1c-0.8,1.2-2,2.1-3.5,2.4c-0.4,0.1-0.8,0.1-1.1,0.1c-2.6,0-4.9-1.8-5.4-4.4c-0.6-3,1.3-5.9,4.3-6.5c0.4-0.1,0.8-0.1,1.1-0.1c2.6,0,4.9,1.8,5.4,4.4C27.3,31.4,27,32.8,26.2,34.1z"/><path d="M20.1,15.6c0.2,0,0.4-0.1,0.6-0.2c0.5-0.3,0.6-0.9,0.3-1.4L18,9.8c-0.3-0.5-0.9-0.6-1.4-0.3c-0.5,0.3-0.6,0.9-0.3,1.4l2.9,4.2C19.4,15.4,19.8,15.6,20.1,15.6z"/><path d="M27.1,14.1c0.5,0,0.9-0.3,1-0.8l0.9-5c0.1-0.5-0.3-1.1-0.8-1.2c-0.5-0.1-1.1,0.3-1.2,0.8l-0.9,5C26,13.5,26.4,14,27,14.1C27,14.1,27.1,14.1,27.1,14.1z"/><path d="M23.2,13c0.1,0,0.1,0,0.2,0c0.5-0.1,0.9-0.6,0.8-1.2l-1.1-5C23,6.2,22.5,5.9,21.9,6c-0.5,0.1-0.9,0.6-0.8,1.2l1.1,5C22.3,12.6,22.7,13,23.2,13z"/>' }
  };

  // Each ring has a main-colour node and a tint node 180° apart.
  // Angles are clockwise from 12 o'clock. dir: -1 = band grows counter-clockwise, 1 = clockwise.
  var RING_SPEC = {
    blue:   { main: 0,   dir: -1 },
    gold:   { main: 45,  dir: 1 },
    orange: { main: 270, dir: -1 },
    navy:   { main: 315, dir: -1 }
  };
  var ORDERS = { // outer → inner
    brand:  ['gold', 'orange', 'navy', 'blue'],
    frames: ['blue', 'navy', 'orange', 'gold'],
    ombre:  ['gold', 'blue', 'orange', 'navy']  // outer → inner: light blue, brand blue, deep blue, navy
  };
  var DEFAULT_LABELS = ['AI CSR', 'Outbound Campaigns', 'AI CSR Coaching', 'Speed to Lead',
    'AI CSR Coaching', 'Direct Mail', 'Outbound Messaging', 'Web Chat'];

  var SCATTER = { // rings-only start positions, keyed by node angle
    0: [8, -288], 45: [31, -49], 90: [234, -148], 135: [234, 108],
    180: [21, 244], 225: [-116, 130], 270: [-269, 22], 315: [-203, -169]
  };
  var BAND_DELAY = { 0: 0, 90: 80, 45: 120, 225: 140, 180: 180, 135: 220, 270: 260, 315: 300 };

  // Geometry (SVG units). Stripe width W. Node = coloured square with an even white border;
  // square + border = W, so never wider than the stripe.
  var G = { R: 300, W: 22, STROKE: 4, LABEL_R: 342, VB: [-590, -420, 1180, 840] };
  G.S = G.W - 2 * G.STROKE;

  var T = {
    appearStagger: 45, appearDur: 450,
    travelStart: 150, travelStagger: 50, travelDur: 950,
    bandStart: 900, bandDur: 900,
    labelStart: 3300, labelStagger: 50, labelDur: 500,
    total: 4000
  };
  T.phases = [
    { name: 'Scatter', t: 0 }, { name: 'Converge', t: T.travelStart },
    { name: 'Extend', t: T.bandStart }, { name: 'Labels', t: T.labelStart }
  ];
  // Before-screen timing (ms). The ring timeline starts at TI.offset.
  var TI = {
    compStart: 0, compDur: 900,              // background fades in as one piece
    sqStart: 1100, sqStagger: 80, sqDur: 450,
    fadeStart: 2600, fadeDur: 700,           // and fades out as one piece
    dotLabelOut: 2750, dotLabelOutDur: 400,
    bigSize: 50, shrinkStart: 2900, shrinkDur: 650,
    offset: 2850,
    // finale (relative to the ring timeline): card pops in the middle, lines appear, Launch button is pressed
    solidStart: 1100, solidDur: 1000, ringEndW: 14, ringEndK: 1.22, cardScale: 1.72, iconGap: 38,          // gaps close, tints go full colour, node squares fade: 4 solid rings
    logoStart: 3900, logoDur: 500, logoY: -128, logoSize: 72,
    boxStart: 1100, boxDur: 600,               // card expands in with its drop shadow
    typeStart: 1350, typeMs: 20,               // title types in…
    lineStart: 1550, lineStagger: 220, lineDur: 500, listDur: 1100,   // …while the options waterfall in, growing the card
    growStart: 4050, growDur: 2200, grow: 0.06, // the whole graphic eases a touch larger
    btnStart: 99999, btnDur: 1, pressStart: 99999, pressDur: 1, finEnd: 3300
  };
  var INTRO_VB = [-750, -420, 1500, 840];
  // Avoca logo mark (mark only, no wordmark). Drawing box ≈ 0..72 x 5..77, centre (36.2, 41.2).
  var LOGO_MARK = '<path d="M38.067 22.102L37.5918 22.0655C27.5536 21.6139 17.564 19.9296 7.90335 17.0615C11.4606 21.1013 21.572 33.0742 27.2003 44.9251L27.3343 45.2058C31.6103 53.6272 34.9361 62.5245 37.1533 71.7513C39.3096 65.5147 44.2069 52.6019 50.8585 42.8624L51.1265 42.4597C56.3771 34.1849 62.6023 26.5324 69.7168 19.7343C63.1749 20.9548 49.7012 23.0418 38.0792 22.102H38.067Z"/>' +
    '<path d="M51.0537 48.2083C45.864 56.8982 41.99 67.0526 40.0286 72.7522L39.2977 74.8637C40.2967 77.024 43.1352 77.7441 45.0113 76.0964C48.8365 72.7645 52.6496 69.4326 56.4749 66.0884C57.5347 65.1609 57.9733 63.7207 57.6078 62.366C56.0728 56.6419 54.5379 50.9178 53.0029 45.1938L51.0659 48.245L51.0416 48.2083H51.0537Z"/>' +
    '<path d="M3.23769 16.3783C1.21541 16.6224 -0.35613 18.5508 0.0702542 20.7354C1.04485 25.715 2.01942 30.7068 2.98183 35.6864C3.24984 37.0655 4.28537 38.1762 5.63762 38.5301C11.3755 40.0679 17.1256 41.6058 22.8635 43.1436C17.1378 32.5132 8.35427 22.1878 5.61323 19.0634L3.23769 16.3662V16.3783Z"/>' +
    '<path d="M42.8064 19.2711C52.7595 19.442 63.3094 17.8187 69.1448 16.7325L71.9954 16.2077C73.6278 14.2671 72.8604 11.2281 70.3995 10.386C65.6118 8.73831 60.812 7.09067 56.0243 5.44302C54.6964 4.99144 53.2224 5.33314 52.2356 6.32173C47.9961 10.5812 43.7444 14.8285 39.505 19.088L42.8429 19.2345L42.8186 19.2833L42.8064 19.2711Z"/>';

  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function inOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function outCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function outBack(t) { var c1 = 1.3, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  function pt(deg, r) { var a = deg * Math.PI / 180; return [r * Math.sin(a), -r * Math.cos(a)]; }
  function f(n) { return Math.round(n * 100) / 100; }

  // Default spec: each ring has a main node and a tint node 180° apart (minus any dropped angles).
  function defaultSpec(drop) {
    var spec = {};
    Object.keys(RING_SPEC).forEach(function (c) {
      var r = RING_SPEC[c], nodes = [];
      if (drop.indexOf(r.main) < 0) nodes.push({ a: r.main, tint: false });
      var ta = (r.main + 180) % 360;
      if (drop.indexOf(ta) < 0) nodes.push({ a: ta, tint: true });
      spec[c] = { dir: r.dir, nodes: nodes };
    });
    return spec;
  }

  // spec: { ring: { dir, nodes: [{ a: angle, tint: bool }] } }.
  // Each node's band runs (in the ring's direction) to the next node, in that node's colour.
  // A ring with one node is solid main colour, growing both ways from it.
  function build(spec) {
    var nodes = [], bands = [];
    Object.keys(spec).forEach(function (c) {
      var rs = spec[c], dir = rs.dir || -1;
      var ns = rs.nodes.map(function (n) {
        return { ring: c, angle: n.a, dir: dir, tint: !!n.tint, delay: n.delay != null ? n.delay : (BAND_DELAY[n.a] || 0) };
      });
      ns.forEach(function (n) { nodes.push(n); });
      if (ns.length === 1) {
        var k = ns[0];
        bands.push({ ring: c, from: k.angle, dir: -1, tint: false, open: true, delay: k.delay });
        bands.push({ ring: c, from: k.angle, dir: 1, tint: false, open: true, delay: k.delay });
      } else if (ns.length > 1) {
        ns.forEach(function (n) {
          var best = 361;
          ns.forEach(function (m) {
            if (m === n) return;
            var d = ((m.angle - n.angle) * dir + 720) % 360;
            if (d > 0 && d < best) best = d;
          });
          bands.push({ ring: c, from: n.angle, dir: dir, tint: n.tint, span: best, delay: n.delay });
        });
      }
    });
    nodes.sort(function (a, b) { return a.angle - b.angle; });
    nodes.forEach(function (n, i) { n.index = i; });
    return { nodes: nodes, bands: bands };
  }

  function radiusFor(order, ring) { return G.R - ORDERS[order].indexOf(ring) * G.W; }
  // Bands tuck 1u under the white border, so no cut edges show.
  function halfGapDeg(r) { return (G.W / 2 - 1) / r * 180 / Math.PI; }

  function arcD(b, r, p, solid, w) {
    if (p <= 0.0005) return '';
    var hg = ((w || G.W) / 2 - 1) / r * 180 / Math.PI; // gap = the node square's width at the current ring width
    var span = b.open ? 180 - hg + 0.4 : b.span - 2 * hg; // open bands meet (and overlap slightly) opposite the node
    var sweep = span * p;
    var a0 = b.from + b.dir * hg, a1 = a0 + b.dir * sweep;
    var s = pt(a0, r), e = pt(a1, r);
    return 'M' + f(s[0]) + ' ' + f(s[1]) + 'A' + r + ' ' + r + ' 0 ' + (sweep > 180 ? 1 : 0) + ' ' + (b.dir > 0 ? 1 : 0) + ' ' + f(e[0]) + ' ' + f(e[1]);
  }

  function svgEl(name, attrs) {
    var el = document.createElementNS(NS, name);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  function mount(el, opts) {
    opts = opts || {};
    var order = ORDERS[opts.order] ? opts.order : 'frames';
    var intro = opts.intro && opts.intro.items && opts.intro.items.length ? opts.intro : null;
    var labels = opts.labels || (intro && intro.labels) || DEFAULT_LABELS;
    var drop = opts.drop || (intro && intro.drop) || [];
    var spec = opts.rings || (intro && intro.rings) || defaultSpec(drop);
    var hide = opts.hide || (intro && intro.hide) || []; // nodes whose band colours stay but get no square/label
    var VB = intro ? INTRO_VB : G.VB;
    var OFF = intro ? TI.offset : 0;
    var finale = intro && intro.finale ? intro.finale : null;
    var CXO = finale ? (opts.ringX || 0) : 0; // finale: rings (and card) sit off-centre, e.g. to the right of a text column
    var total = OFF + (finale ? TI.finEnd : T.total);
    var phases = intro ? [
      { name: 'Before', t: 0 }, { name: 'Dots', t: TI.sqStart },
      { name: 'Converge', t: OFF + T.travelStart }, { name: 'Extend', t: OFF + T.bandStart },
      finale ? { name: 'Launch', t: OFF + TI.boxStart } : { name: 'Labels', t: OFF + T.labelStart }
    ] : T.phases;
    var reduce = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var geo = build(spec), nodes = geo.nodes, bands = geo.bands;
    var live = nodes.filter(function (n) { return hide.indexOf(n.angle) < 0; });
    function labelFor(n) { return (Array.isArray(labels) ? labels[n.index] : labels[n.angle]) || ''; }
    var icons = opts.icons || (intro && intro.icons) || null;
    function iconFor(n) { return icons && ICONS[icons[n.angle]] ? ICONS[icons[n.angle]] : ''; }
    function startPos(n) {
      if (intro && intro.dots && intro.dots[n.angle]) return intro.dots[n.angle];
      if (intro && intro.scatter && intro.scatter[n.angle]) return intro.scatter[n.angle];
      return SCATTER[n.angle];
    }

    el.classList.add('ar');
    el.dataset.order = order;
    if (!el.dataset.labels) el.dataset.labels = 'on';
    if (intro) el.dataset.intro = 'on'; else delete el.dataset.intro;
    var transparent = opts.transparent !== false;
    el.dataset.bg = transparent ? 'transparent' : 'solid';
    el.innerHTML = '';

    var stage = document.createElement('div');
    stage.className = 'ar-stage';
    var svg = svgEl('svg', { viewBox: VB.join(' '), role: 'img', focusable: 'false',
      'aria-label': 'Four concentric rings with product nodes: ' + live.map(labelFor).filter(Boolean).join(', ') });
    var gBands = svgEl('g', {}), gSquares = svgEl('g', {});
    var labelBox = document.createElement('div');
    labelBox.className = 'ar-labels';
    labelBox.setAttribute('aria-hidden', 'true');
    function pct(x, y) { return [((x - VB[0]) / VB[2] * 100) + '%', ((y - VB[1]) / VB[3] * 100) + '%']; }

    if (intro) {
      // Before screen: clipped to the canvas and softly faded at the edges.
      var uid = 'ar' + Math.random().toString(36).slice(2, 8);
      var defs = svgEl('defs', {});
      var clip = svgEl('clipPath', { id: uid + 'c' });
      clip.appendChild(svgEl('rect', { x: VB[0], y: VB[1], width: VB[2], height: VB[3] }));
      defs.appendChild(clip);
      [['h', '1', '0'], ['v', '0', '1']].forEach(function (d) {
        var g = svgEl('linearGradient', { id: uid + d[0], x1: '0', y1: '0', x2: d[1], y2: d[2] });
        [['0', 0], ['0.06', 1], ['0.94', 1], ['1', 0]].forEach(function (st) {
          g.appendChild(svgEl('stop', { offset: st[0], 'stop-color': '#FFFFFF', 'stop-opacity': st[1] }));
        });
        defs.appendChild(g);
        var m = svgEl('mask', { id: uid + 'm' + d[0], maskUnits: 'userSpaceOnUse', x: VB[0], y: VB[1], width: VB[2], height: VB[3] });
        m.appendChild(svgEl('rect', { x: VB[0], y: VB[1], width: VB[2], height: VB[3], fill: 'url(#' + uid + d[0] + ')' }));
        defs.appendChild(m);
      });
      svg.appendChild(defs);
      var gOuter = svgEl('g', { 'clip-path': 'url(#' + uid + 'c)', mask: 'url(#' + uid + 'mh)' });
      var gIntro = svgEl('g', { mask: 'url(#' + uid + 'mv)' });
      gOuter.appendChild(gIntro);
      svg.appendChild(gOuter);
      intro.items.forEach(function (c) {
        c.cx = c.x + c.w / 2; c.cy = c.y + c.h / 2;
        c.g = svgEl('g', { opacity: 0, visibility: 'hidden' });
        var img = svgEl('image', { x: -c.w / 2, y: -c.h / 2, width: c.w, height: c.h, preserveAspectRatio: 'none' });
        img.setAttribute('href', c.href);
        c.g.appendChild(img);
        gIntro.appendChild(c.g);
      });
    }
    if (CXO) gBands.setAttribute('transform', 'translate(' + CXO + ' 0)');
    svg.appendChild(gBands); svg.appendChild(gSquares);
    var gLogo = null;
    if (intro && intro.finale) {
      gLogo = svgEl('g', { opacity: 0, fill: window.AVOCA_RING_DARK ? '#F5F2ED' : '#0D214F' });
      gLogo.innerHTML = LOGO_MARK;
      svg.appendChild(gLogo);
    }

    bands.forEach(function (b) {
      b.path = svgEl('path', { fill: 'none', stroke: COLORS[b.ring], 'stroke-width': G.W,
        'stroke-opacity': b.tint ? TINT : 1, 'stroke-linecap': 'butt' });
      gBands.appendChild(b.path);
    });

    live.forEach(function (n) {
      var color = COLORS[n.ring];
      n.sq = svgEl('g', { opacity: 0 });
      n.wr = svgEl('rect', { x: -G.W / 2, y: -G.W / 2, width: G.W, height: G.W, fill: BORDER });
      n.cr = svgEl('rect', { x: -G.S / 2, y: -G.S / 2, width: G.S, height: G.S,
        fill: color, 'fill-opacity': n.tint ? TINT : 1 });
      n.sq.appendChild(n.wr); n.sq.appendChild(n.cr);
      var sqIc = intro && iconFor(n);
      if (sqIc) {
        var so = typeof sqIc === 'object';
        n.ico = svgEl('svg', { viewBox: so ? sqIc.vb : '0 0 24 24', width: 20, height: 20, x: -10, y: -10, overflow: 'visible' });
        n.ico.setAttribute('class', 'ar-sq-ico' + (so ? ' is-fill' : ''));
        var lightTile = window.AVOCA_RING_DARK && !n.tint && (function (h) { var r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16); return (0.2126 * r + 0.7152 * g + 0.0722 * b) > 150; })(color);
        n.ico.style.color = lightTile ? '#0D204F' : (n.tint && !window.AVOCA_RING_DARK) ? color : '#F8F6F2';
        if (so && sqIc.stroke) n.ico.style.strokeWidth = sqIc.stroke;
        n.ico.innerHTML = so ? sqIc.body : sqIc;
        n.sq.appendChild(n.ico);
      }
      gSquares.appendChild(n.sq);

      // ring label (end state)
      var lab = document.createElement('div');
      lab.className = 'ar-label';
      var ic = iconFor(n);
      if (ic && intro && intro.finale) {
        // end state: icon only, in a pale tile of its ring colour
        var io = typeof ic === 'object';
        lab.classList.add('is-icon');
        lab.style.setProperty('--c', color);
        lab.setAttribute('title', labelFor(n));
        lab.innerHTML = '<span class="ar-ibox"><svg viewBox="' + (io ? ic.vb : '0 0 24 24') + '"' + (io ? ' class="is-fill"' : '') +
          (io && ic.stroke ? ' style="stroke-width:' + ic.stroke + '"' : '') + ' aria-hidden="true">' + (io ? ic.body : ic) + '</svg></span>';
      } else if (ic) {
        lab.classList.add('has-icon');
        var isObj = typeof ic === 'object';
        lab.innerHTML = '<span class="ar-icon"><svg viewBox="' + (isObj ? ic.vb : '0 0 24 24') + '"' +
          (isObj ? ' class="is-fill"' : '') +
          (isObj && ic.stroke ? ' style="stroke-width:' + ic.stroke + '"' : '') +
          ' aria-hidden="true">' + (isObj ? ic.body : ic) + '</svg></span><span></span>';
        lab.lastChild.textContent = labelFor(n);
      } else {
        lab.textContent = labelFor(n);
      }
      var a = n.angle * Math.PI / 180, sx = Math.sin(a), cy = -Math.cos(a), p = pt(n.angle, G.LABEL_R), q = pct(p[0], p[1]);
      lab.style.left = q[0]; lab.style.top = q[1];
      var tx = sx > 0.3 ? '0%' : sx < -0.3 ? '-100%' : '-50%';
      var ty = cy < -0.3 ? '-100%' : cy > 0.3 ? '0%' : '-50%';
      lab.style.transform = lab.classList.contains('is-icon') ? 'translate(-50%,-50%)' : 'translate(' + tx + ',' + ty + ')';
      lab.style.textAlign = sx > 0.3 ? 'left' : sx < -0.3 ? 'right' : 'center';
      n.lx = sx; n.ly = cy; n.label = lab;
      if (intro && intro.finale) lab.style.display = 'none';
      labelBox.appendChild(lab);

      // dot label (before screen): sits just above the dot
      var d = intro && intro.dots && intro.dots[n.angle];
      if (d && d[2]) {
        var dl = document.createElement('div');
        dl.className = 'ar-dot-label';
        dl.textContent = d[2];
        var dq = pct(d[0], d[1] + TI.bigSize / 2 + 14);
        dl.style.left = dq[0]; dl.style.top = dq[1];
        n.dotLabel = dl;
        labelBox.appendChild(dl);
      }
    });

    stage.appendChild(svg);
    stage.appendChild(labelBox);
    stage.style.setProperty('--u', 'calc(100cqw / ' + VB[2] + ')');
    var fin = null;
    function iconSvg(ic) {
      if (typeof ic === 'string') return '<svg viewBox="0 0 24 24" class="is-stroke" aria-hidden="true">' + ic + '</svg>';
      return '<svg viewBox="' + ic.vb + '"' + (ic.stroke ? ' style="stroke-width:' + ic.stroke + '"' : '') + ' aria-hidden="true">' + ic.body + '</svg>';
    }
    if (finale) {
      // Sizes in canvas units (--u), measured from the art direction: card 277 x 112, button 105 x 34.
      fin = { card: document.createElement('div'), lines: [], btn: document.createElement('div') };
      var cq = pct(CXO, 0);
      fin.card.className = 'ar-card';
      fin.card.style.left = cq[0]; fin.card.style.top = cq[1];
      var top = document.createElement('div'); top.className = 'ar-card-top';
      var tt = document.createElement('span'); tt.className = 'ar-title'; top.appendChild(tt);
      var caret = document.createElement('i'); caret.className = 'ar-caret'; tt.after(caret);
      fin.title = tt; fin.caret = caret;
      top.insertAdjacentHTML('beforeend', '<span class="ar-ci ar-ci-send">' + iconSvg(ICONS.send) + '</span>');
      var body = document.createElement('div'); body.className = 'ar-card-body';
      finale.lines.forEach(function (ln) {
        var row = document.createElement('div'); row.className = 'ar-card-line';
        row.innerHTML = '<span class="ar-ci">' + iconSvg(ICONS[ln[0]]) + '</span><span class="ar-ct"></span>' +
          (ln[2] ? '<span class="ar-tag" style="--c:' + (COLORS[ln[3]] || '#0072CE') + '"></span>' : '');
        row.querySelector('.ar-ct').textContent = ln[1];
        if (ln[2]) row.querySelector('.ar-tag').textContent = ln[2];
        body.appendChild(row); fin.lines.push(row);
      });
      fin.card.appendChild(top); fin.card.appendChild(body); fin.body = body;
      var bq = pct(-52.5, 86);
      fin.btn.className = 'ar-btn';
      fin.btn.style.left = bq[0]; fin.btn.style.top = bq[1];
      fin.btn.textContent = finale.button || 'Launch';
      stage.appendChild(fin.card); stage.appendChild(fin.btn);
    }
    function mix(a, b, k) {
      var pa = [1, 3, 5].map(function (i) { return parseInt(a.substr(i, 2), 16); });
      var pb = [1, 3, 5].map(function (i) { return parseInt(b.substr(i, 2), 16); });
      return 'rgb(' + pa.map(function (v, i) { return Math.round(v + (pb[i] - v) * k); }).join(',') + ')';
    }
    el.appendChild(stage);

    var cur = 0, raf = 0, t0 = 0, playing = false;
    var lastRad = {}, lastW = G.W;

    function render(t) {
      cur = t;
      var fi = intro ? inOutCubic(clamp01((t - TI.compStart) / TI.compDur)) : 0;
      var fo = intro ? inOutCubic(clamp01((t - TI.fadeStart) / TI.fadeDur)) : 0;
      if (intro) intro.items.forEach(function (c) {
        var o = c.opacity * fi * (1 - fo);
        c.g.setAttribute('transform', 'translate(' + f(c.cx) + ' ' + f(c.cy) + ')');
        c.g.setAttribute('opacity', f(o));
        c.g.setAttribute('visibility', o > 0.001 ? 'visible' : 'hidden');
      });
      var rt = t - OFF;
      var SOLID = finale ? inOutCubic(clamp01((rt - TI.solidStart) / TI.solidDur)) : 0;
      // finale: squares fly straight to the final (large, thin-ring) positions — no intermediate ring size
      var Wn = finale ? TI.ringEndW : G.W;
      var K = finale ? TI.ringEndK : 1;
      var ringR = function (ring) { return G.R * K - ORDERS[order].indexOf(ring) * Wn; };
      lastW = Wn; ORDERS[order].forEach(function (rg) { lastRad[rg] = ringR(rg); });
      live.forEach(function (n, j) {
        var i = n.index, r = ringR(n.ring);
        var a, op, sc;
        if (intro) {
          a = clamp01((t - TI.sqStart - j * TI.sqStagger) / TI.sqDur);
          op = clamp01(a * 3); sc = Math.max(0, outBack(a));
          // Big solid dots on the before screen; shrink to node size and gain the white border.
          var k = finale ? inOutCubic(clamp01((t - OFF - T.travelStart - i * T.travelStagger) / T.travelDur)) // shrink while flying in
                         : inOutCubic(clamp01((t - TI.shrinkStart - j * 30) / TI.shrinkDur));
          var size = TI.bigSize + (G.S - TI.bigSize) * k;
          n.cr.setAttribute('x', f(-size / 2)); n.cr.setAttribute('y', f(-size / 2));
          n.cr.setAttribute('width', f(size)); n.cr.setAttribute('height', f(size));
          n.wr.setAttribute('opacity', f(k));
          if (n.ico) { var isz = size * 0.46; n.ico.setAttribute('width', f(isz)); n.ico.setAttribute('height', f(isz)); n.ico.setAttribute('x', f(-isz / 2)); n.ico.setAttribute('y', f(-isz / 2)); n.ico.setAttribute('opacity', f(1 - clamp01(k * 2.2))); }
          if (n.dotLabel) {
            var lo = outCubic(a) * (1 - inOutCubic(clamp01((t - TI.dotLabelOut - j * 30) / TI.dotLabelOutDur)));
            n.dotLabel.style.opacity = f(lo);
            n.dotLabel.style.translate = '-50% ' + f(-6 * (1 - outCubic(a))) + 'px';
          }
        } else {
          a = clamp01((rt - i * T.appearStagger) / T.appearDur);
          op = outCubic(a); sc = 0.6 + 0.4 * outBack(a);
        }
        var m = inOutCubic(clamp01((rt - T.travelStart - i * T.travelStagger) / T.travelDur));
        var s = startPos(n), e = pt(n.angle, r); e = [e[0] + CXO, e[1]];
        var dx = e[0] - s[0], dy = e[1] - s[1];
        var bend = intro ? 0.06 : 0.22; // before screen: dots move almost straight in to their nearest node
        var cx = (s[0] + e[0]) / 2 - dy * bend, cy = (s[1] + e[1]) / 2 + dx * bend;
        var u = 1 - m;
        var x = u * u * s[0] + 2 * u * m * cx + m * m * e[0];
        var y = u * u * s[1] + 2 * u * m * cy + m * m * e[1];
        var rot = (n.angle % 90) * m;
        var ks = finale ? 1 + (Wn / G.W - 1) * m : Wn / G.W; // finale: full size on the before screen, shrinking while they travel
        n.sq.setAttribute('transform', 'translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(rot) + ') scale(' + f(sc * ks) + ')');
        n.sq.setAttribute('opacity', f(op));
        var l = outCubic(clamp01((rt - T.labelStart - i * T.labelStagger) / T.labelDur));
        n.label.style.opacity = f(l);
        if (finale) { var lp = pt(n.angle, G.R * K + Wn / 2 + TI.iconGap), lq = pct(lp[0], lp[1]); n.label.style.left = lq[0]; n.label.style.top = lq[1]; }
        n.label.style.translate = f(-n.lx * 10 * (1 - l)) + 'px ' + f(-n.ly * 10 * (1 - l)) + 'px';
      });
      bands.forEach(function (b) {
        var p = inOutCubic(clamp01((rt - T.bandStart - b.delay) / T.bandDur));
        b.path.setAttribute('stroke-width', f(Wn));
        b.path.setAttribute('d', arcD(b, ringR(b.ring), p, SOLID, Wn));
        if (b.tint) b.path.setAttribute('stroke-opacity', f(TINT + (1 - TINT) * SOLID));
      });
      if (gLogo) {
        var lga = clamp01((rt - TI.logoStart) / TI.logoDur);
        var lsc = (TI.logoSize / 72) * (0.9 + 0.1 * outBack(lga));
        gLogo.setAttribute('opacity', '0'); // logo removed from the end state
        gLogo.setAttribute('transform', 'translate(0 ' + f(TI.logoY + 6 * (1 - outCubic(lga))) + ') scale(' + f(lsc) + ') translate(-36.2 -41.2)');
      }
      if (fin) {
        var ft = rt;
        var ca = clamp01((ft - TI.boxStart) / TI.boxDur);
        var ce = outCubic(ca);
        fin.card.style.opacity = f(ce);
        fin.card.style.transform = 'translate(-50%, -50%) scale(' + f(TI.cardScale * (0.95 + 0.05 * ce)) + ')'; // arrives at (almost) its final size
        fin.card.style.boxShadow = f(4 * ce) + 'px ' + f(4 * ce) + 'px 0 #0072CE';
        var ttl = curTitle || finale.title;
        var nch = Math.max(0, Math.min(ttl.length, Math.floor((ft - TI.typeStart) / TI.typeMs)));
        if (!swapping) fin.title.textContent = ttl.slice(0, nch);
        fin.caret.style.opacity = (ft > TI.typeStart && (nch < ttl.length || Math.floor(ft / 450) % 2)) && ft < TI.finEnd - 300 ? 1 : 0;
        fin.lines.forEach(function (row, k) {
          var raw = clamp01((ft - TI.lineStart - k * TI.lineStagger) / TI.lineDur);
          var la = outCubic(raw);
          row.style.opacity = f(clamp01(raw * 1.6 - 0.3));
          row.style.maxHeight = 'none';
          row.style.marginTop = k ? 'calc(5.5 * var(--u))' : '0';
          row.style.filter = 'blur(' + f(3 * (1 - la)) + 'px)';
          row.style.transform = 'translateY(calc(' + f(-4 * (1 - la)) + ' * var(--u)))';
        });
        // the option list opens as ONE continuous ease (no per-row steps), rows fade/unblur in sequence inside it
        var lp = inOutCubic(clamp01((ft - TI.lineStart + 120) / TI.listDur));
        fin.body.style.paddingTop = fin.body.style.paddingBottom = 'calc(' + f(9 * Math.min(1, lp * 3)) + ' * var(--u))';
        fin.body.style.maxHeight = 'calc(' + f(83 * lp) + ' * var(--u))';
        var gr = inOutCubic(clamp01((ft - TI.growStart) / TI.growDur));

        var ba = clamp01((ft - TI.btnStart) / TI.btnDur);
        var praw = clamp01((ft - TI.pressStart) / TI.pressDur), pr = inOutCubic(praw);
        var push = 1 - 0.05 * Math.sin(Math.PI * praw); // quick press: dips and springs back
        fin.btn.style.display = 'none';
        fin.btn.style.transform = 'translateY(calc(' + f(6 * (1 - outCubic(ba))) + ' * var(--u))) scale(' + f((0.94 + 0.06 * outBack(ba)) * push) + ')';
        fin.btn.style.background = mix('#E9E6E1', '#0072CE', pr);
        fin.btn.style.color = mix('#0D142F', '#F8F6F2', pr);
      }
      if (opts.onTick) opts.onTick(t, total, playing);
    }

    function tick(now) {
      var t = now - t0;
      if (t >= total) { playing = false; raf = 0; render(total); return; }
      render(t);
      raf = requestAnimationFrame(tick);
    }
    function pause() { if (raf) cancelAnimationFrame(raf); raf = 0; playing = false; }
    function play(from) {
      pause();
      if (reduce) { render(total); return; }
      var start = from == null ? (cur >= total ? 0 : cur) : from;
      t0 = performance.now() - start;
      playing = true;
      raf = requestAnimationFrame(tick);
    }
    function seek(t) { pause(); render(Math.max(0, Math.min(total, t))); }
    function setOrder(o) { if (!ORDERS[o]) return; order = o; el.dataset.order = o; if (!playing) render(cur); }
    function setShowLabels(on) { el.dataset.labels = on ? 'on' : 'off'; }
    function setTransparent(on) { transparent = !!on; el.dataset.bg = transparent ? 'transparent' : 'solid'; }

    // Static end frame as clean SVG (paste into Figma / Illustrator).
    function svgMarkup() {
      var ext = G.R + G.W / 2 + 1, out = [];
      out.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + 2 * ext + '" height="' + 2 * ext +
        '" viewBox="' + (-ext) + ' ' + (-ext) + ' ' + 2 * ext + ' ' + 2 * ext + '">');
      if (!transparent) out.push('  <rect x="' + (-ext) + '" y="' + (-ext) + '" width="' + 2 * ext + '" height="' + 2 * ext + '" fill="#F8F6F2"/>');
      bands.forEach(function (b) {
        out.push('  <path d="' + arcD(b, radiusFor(order, b.ring), 1) + '" fill="none" stroke="' + COLORS[b.ring] +
          '" stroke-width="' + G.W + '"' + (b.tint ? ' stroke-opacity="' + TINT + '"' : '') + '/>');
      });
      live.forEach(function (n) {
        var e = pt(n.angle, radiusFor(order, n.ring));
        out.push('  <g transform="translate(' + f(e[0]) + ' ' + f(e[1]) + ') rotate(' + (n.angle % 90) + ')">');
        out.push('    <rect x="' + (-G.W / 2) + '" y="' + (-G.W / 2) + '" width="' + G.W + '" height="' + G.W + '" fill="' + BORDER + '"/>');
        out.push('    <rect x="' + (-G.S / 2) + '" y="' + (-G.S / 2) + '" width="' + G.S + '" height="' + G.S +
          '" fill="' + COLORS[n.ring] + '"' + (n.tint ? ' fill-opacity="' + TINT + '"' : '') + '/>');
        out.push('  </g>');
      });
      out.push('</svg>');
      return out.join('\n');
    }

    render(reduce ? total : 0);
    if (!reduce) {
      if (opts.autoplay === 'inview' && 'IntersectionObserver' in global) {
        var io = new IntersectionObserver(function (es) {
          if (es[0].isIntersecting) { io.disconnect(); play(0); }
        }, { threshold: 0.35 });
        io.observe(el);
      } else if (opts.autoplay !== false) {
        play(0);
      }
    }

    // ring hit-test + focus (end state): which ring is under a client point, and dim the others
    function ringAt(cx, cy) {
      var m = svg.getScreenCTM(); if (!m) return null;
      var p = svg.createSVGPoint(); p.x = cx; p.y = cy; p = p.matrixTransform(m.inverse());
      var d = Math.sqrt((p.x - CXO) * (p.x - CXO) + p.y * p.y), best = null, bd = 1e9;
      Object.keys(lastRad).forEach(function (r) { var dd = Math.abs(d - lastRad[r]); if (dd < bd) { bd = dd; best = r; } });
      return bd <= lastW * 0.5 + 6 ? best : null;
    }
    function focusRing(r) {
      bands.forEach(function (b) { b.path.style.opacity = r && b.ring !== r ? '0.18' : ''; });
      live.forEach(function (n) { n.sq.style.opacity = r && n.ring !== r ? '0.18' : ''; });
    }
    // swap the card's suggestions (end state) — content: { title, lines: [[icon, text, tag, ringKey]] } or null for the default
    var cardTok = 0, curTitle = null, swapping = false;
    function setCard(content, ringKey) {
      if (!fin) return;
      var c = content || finale, col = COLORS[ringKey] || '#0072CE', tok = ++cardTok;
      fin.card.style.boxShadow = '4px 4px 0 ' + col;
      fin.card.classList.add('ar-swap'); swapping = true; curTitle = c.title;
      setTimeout(function () {
        if (tok !== cardTok) return;
        fin.title.textContent = c.title; fin.caret.style.opacity = 0;
        fin.lines.forEach(function (row, k) {
          var ln = c.lines[k]; if (!ln) return;
          row.querySelector('.ar-ci').innerHTML = iconSvg(ICONS[ln[0]]);
          row.querySelector('.ar-ct').textContent = ln[1];
          var tg = row.querySelector('.ar-tag');
          if (tg) { tg.textContent = ln[2] || ''; tg.style.setProperty('--c', COLORS[ln[3]] || '#0072CE'); }
        });
        fin.card.classList.remove('ar-swap'); swapping = false;
      }, 160);
    }
    return {
      ringAt: ringAt, focusRing: focusRing, setCard: setCard,
      play: play, pause: pause, seek: seek, setOrder: setOrder, setShowLabels: setShowLabels,
      setTransparent: setTransparent, isTransparent: function () { return transparent; },
      svgMarkup: svgMarkup, duration: total, phases: phases,
      isPlaying: function () { return playing; }
    };
  }

  global.AvocaRings = { mount: mount, colors: COLORS, timing: T };
})(window);

window.AVOCA_INTRO = {"items": [{"href": "", "x": -366, "y": -434, "w": 1474, "h": 1105.93, "opacity": 0.39}, {"href": "", "x": -941, "y": -328, "w": 658, "h": 276.19, "opacity": 0.5}, {"href": "", "x": -715, "y": -65, "w": 548, "h": 478.63, "opacity": 0.55}, {"href": "", "x": -635, "y": -244, "w": 334, "h": 278.29, "opacity": 0.55}, {"href": "", "x": 3, "y": -187, "w": 225, "h": 66.89, "opacity": 0.55}, {"href": "", "x": 361, "y": -318, "w": 208, "h": 154.7, "opacity": 0.55}, {"href": "", "x": -662, "y": 108, "w": 257, "h": 137.07, "opacity": 0.55}, {"href": "", "x": -124, "y": 82, "w": 309, "h": 495.52, "opacity": 0.55}], "dots": {"0": [120, -251, "Website"], "51.43": [453, -102, "Direct Mail"], "102.86": [505, 111, "Team Meetings"], "154.29": [15, 45, "Call Center"], "205.71": [-282, 182, "Marketing Agency"], "257.14": [-534, 85, "Lead Aggregators"], "308.57": [-296, -225, "Texting"]}, "rings": {"blue": {"dir": -1, "nodes": [{"a": 0.0, "tint": false, "delay": 0}, {"a": 154.29, "tint": true, "delay": 180}]}, "navy": {"dir": -1, "nodes": [{"a": 308.57, "tint": false, "delay": 300}]}, "orange": {"dir": -1, "nodes": [{"a": 257.14, "tint": false, "delay": 260}, {"a": 102.86, "tint": true, "delay": 80}]}, "gold": {"dir": 1, "nodes": [{"a": 51.43, "tint": false, "delay": 120}, {"a": 205.71, "tint": true, "delay": 140}]}}, "labels": {"0": "Simple Scheduler", "51.43": "AI-Powered Direct Mail", "102.86": "Coach", "154.29": "Responder", "205.71": "Attract", "257.14": "Speed-to-Lead", "308.57": "Outbound Campaigns"}, "finale": {"title": "How to fill next week\u2019s job board", "lines": [["campaigns", "Next week is 62% booked. Run a rehash?", "Outbound", "navy"], ["responder", "9 callers didn\u2019t book yesterday. Call back?", "Coach", "orange"], ["mailboxFile", "212 unsold estimates. Mail them a nudge?", "Direct Mail", "gold"]], "button": "Launch"}, "icons": {"0": "scheduler", "51.43": "mailboxFile", "102.86": "coach", "154.29": "responder", "205.71": "attract", "257.14": "speed", "308.57": "campaigns"}};
