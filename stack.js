/* v1 product section: the products as glass slabs that stack into one platform (Legora aOS-style).
 * Static blocks, no busy UI: each product is a slab; scrolling to a product drops its slab onto the stack.
 * window.AvocaSys.set(i) shows slabs 0…i; slab i is the lifted, highlighted one. Top of funnel sits at the bottom. */
(() => {
  const root = document.getElementById("sys");
  if (!root) return;
  const items = [...document.querySelectorAll("#features .ft-item")];
  const N = items.length;
  const slabs = items.map((it, i) => ({ title: it.querySelector(".ft-title").textContent, icon: it.querySelector(".ft-mark").innerHTML }));

  // one real product moment per slab (illustrative data), based on the original feature animations
  const PHONE = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 11.6v2a1.3 1.3 0 0 1-1.4 1.3 13 13 0 0 1-5.7-2 12.8 12.8 0 0 1-3.9-4A13 13 0 0 1 1.5 3.2 1.3 1.3 0 0 1 2.8 1.8h2a1.3 1.3 0 0 1 1.3 1.1c.1.6.2 1.3.5 1.9a1.3 1.3 0 0 1-.3 1.4l-.8.8a10.4 10.4 0 0 0 3.9 3.9l.8-.8a1.3 1.3 0 0 1 1.4-.3c.6.2 1.3.4 1.9.5a1.3 1.3 0 0 1 1.1 1.3z"/></svg>';
  const MOMENT = {
    "Drive More Traffic": `<div class="sk-card"><div class="sk-row"><span class="sk-k">Visitors</span><em class="sk-up">+128%</em></div><b class="sk-big">21,340</b>
        <svg class="sk-spark" viewBox="0 0 100 28" preserveAspectRatio="none"><polyline points="0,24 14,22 28,23 42,17 56,18 70,11 84,9 100,3"/></svg></div>
      <div class="sk-chips"><span>AEO</span><span>SEO</span><span>Ads</span></div>`,
    "Convert Every Lead": `<div class="sk-chips"><span>Google LSA</span><span>Yelp</span><span>Thumbtack</span></div>
      <p class="sk-bubble">Hi Sharon! Saw your roofing request. Does Thursday at 9 work?</p><span class="sk-k sk-note">Replied in 28s</span>`,
    "Answer Every Call": `<div class="sk-call"><span class="sk-av">AA</span><span class="sk-who"><b>Alejandro A.</b><span>Mobile call</span></span><span class="sk-btn">${PHONE}</span></div>
      <div class="sk-card sk-ticket"><div class="sk-row"><b>AC repair</b><em class="sk-up">Booked</em></div><span class="sk-k">Tomorrow 8–10 AM · $640</span></div>`,
    "Fill the Board": `<div class="sk-card"><div class="sk-row"><span class="sk-k">This week</span><b>96% full</b></div>
        <div class="sk-week">${Array.from({ length: 20 }, (_, k) => `<i class="${[3, 9, 14].includes(k) ? "new" : k === 18 ? "" : "on"}"></i>`).join("")}</div></div>
      <div class="sk-chips"><span>Unsold estimates</span><span>Memberships</span></div>`,
    "See It All": `<div class="sk-row"><span class="sk-k">Revenue booked · this month</span><em class="sk-up">+31%</em></div><b class="sk-big">$1.24M</b>
      <div class="sk-split">${[["Calls", 46], ["Leads", 27], ["Outbound", 18], ["Web", 9]].map(([n, v]) => `<span style="--w:${v}%"><i></i><em>${n}</em></span>`).join("")}</div>`,
    "Coach Your Team": `<div class="sk-card"><div class="sk-row"><span class="sk-k">Avg call score</span><em class="sk-up">+8%</em></div><b class="sk-big">94</b>
        <div class="sk-bar"><span>Booking rate</span><i style="--w:68%"></i></div><div class="sk-bar"><span>Unbooked reasons</span><i style="--w:24%"></i></div></div>`,
  };
  // the city: a street grid under the stack; on the last layer the cube plugs into it and routes jobs out to homes
  const G = 12, JOBS = [[2, 3], [9, 2], [3, 9], [10, 8], [7, 11], [1, 6], [11, 5], [5, 1]];
  const blocks = []; for (let r = 0; r < G; r++) for (let c = 0; c < G; c++) if ((r * 7 + c * 3) % 5 && Math.abs(r - 5.5) + Math.abs(c - 5.5) > 2.5) blocks.push([r, c]);
  const H = G / 2, route = ([c, r]) => `M${H} ${H} L${c + .5} ${H} L${c + .5} ${r + .5}`;
  const city = `<div class="stk-city"><svg viewBox="0 0 ${G} ${G}" preserveAspectRatio="none">
      ${blocks.map(([r, c]) => `<rect class="blk" x="${c + .14}" y="${r + .14}" width=".72" height=".72" rx=".06"/>`).join("")}
      ${JOBS.map((j, k) => `<path class="rt" d="${route(j)}" style="--k:${k}" pathLength="1"/>`).join("")}
      ${JOBS.map(([c, r], k) => `<circle class="pin" cx="${c + .5}" cy="${r + .5}" r=".2" style="--k:${k}"/><circle class="ping" cx="${c + .5}" cy="${r + .5}" r=".2" style="--k:${k}"/>`).join("")}
    </svg></div>`;
  root.innerHTML = `<div class="stk-scene">${city}<div class="stk-floor"></div>${slabs.map((s, i) => `
    <div class="stk-slab" data-i="${i}" style="--i:${i}">
      <div class="stk-edge"></div>
      <div class="stk-face"><div class="sk-head"><span class="stk-ico">${s.icon}</span><span class="stk-name">${s.title}</span></div><div class="sk-body">${MOMENT[s.title] || ""}</div></div>
    </div>`).join("")}</div>`;
  const els = [...root.querySelectorAll(".stk-slab")];
  let step = -1;

  function set(i) {
    if (i === step) return;
    step = i;
    els.forEach((el, k) => { el.classList.toggle("on", k <= i); el.classList.toggle("cur", k === i); el.classList.toggle("below", k < i); });
    root.style.setProperty("--n", i + 1);
    root.classList.toggle("whole", i === N - 1);
    root.classList.toggle("cube", i === N - 1); // last layer: every slab closes up into one block
  }
  window.AvocaSys = { set, get step() { return step; } };
  set(0);
})();
