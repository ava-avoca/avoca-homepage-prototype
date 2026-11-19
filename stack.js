/* v1 product section: the products as glass slabs that stack into one platform (Legora aOS-style).
 * Static blocks, no busy UI: each product is a slab; scrolling to a product drops its slab onto the stack.
 * window.AvocaSys.set(i) shows slabs 0…i; slab i is the lifted, highlighted one. Top of funnel sits at the bottom. */
(() => {
  const root = document.getElementById("sys");
  if (!root) return;
  const items = [...document.querySelectorAll("#features .ft-item")];
  const N = items.length;
  const slabs = items.map((it, i) => ({ title: it.querySelector(".ft-title").textContent, icon: it.querySelector(".ft-mark").innerHTML }));

  root.innerHTML = `<div class="stk-scene"><div class="stk-floor"></div>${slabs.map((s, i) => `
    <div class="stk-slab" data-i="${i}" style="--i:${i}">
      <div class="stk-edge"></div>
      <div class="stk-face"><span class="stk-ico">${s.icon}</span><span class="stk-name">${s.title}</span></div>
    </div>`).join("")}</div>`;
  const els = [...root.querySelectorAll(".stk-slab")];
  let step = -1;

  function set(i) {
    if (i === step) return;
    step = i;
    els.forEach((el, k) => { el.classList.toggle("on", k <= i); el.classList.toggle("cur", k === i); el.classList.toggle("below", k < i); });
    root.style.setProperty("--n", i + 1);
    root.classList.toggle("whole", i === N - 1);
  }
  window.AvocaSys = { set, get step() { return step; } };
  set(0);
})();
