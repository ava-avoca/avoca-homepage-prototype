/* Features: scroll-jacked accordion. While .ft-scroll passes through the viewport, the sticky block stays put and
 * scroll progress picks the active feature. Each feature's graphic is the team's Framer animation file
 * (local copies in /features/tabN.html), restarted every time its tab becomes active. */
(() => {
  const sec = document.getElementById("features");
  if (!sec) return;
  const scroller = sec.querySelector(".ft-scroll");
  const items = [...sec.querySelectorAll(".ft-item")];
  const frames = [...sec.querySelectorAll(".ft-anim")];
  const stage = sec.querySelector(".ft-stage"), panel = sec.querySelector(".ft-panel");
  const N = items.length;
  let cur = -1;

  function activate(i) {
    if (i === cur) return;
    cur = i;
    items.forEach((it, j) => it.classList.toggle("on", j === i));
    frames.forEach((f, j) => {
      const on = j === i;
      f.classList.toggle("on", on);
      // fresh load = the animation plays from the start each time its tab opens
      if (on) {
        // first tab waits on its skeleton frame until the panel is actually in view
        const hold = j === 0 && !seen;
        f.src = `features/${f.dataset.tab}.html?r=${Date.now()}${hold ? "&hold" : ""}`;
        if (hold) f.onload = () => { if (seen) f.contentWindow.postMessage({ avocaPlay: true }, "*"); };
      }
    });
    replay.classList.remove("show");
  }

  // animations play once; when the active one reports it's done, offer a replay button
  const replay = sec.querySelector(".ft-replay");
  addEventListener("message", (e) => {
    if (!e.data || !e.data.avocaAnimDone) return;
    if (frames[cur] && e.source === frames[cur].contentWindow) replay.classList.add("show");
  });
  replay.addEventListener("click", () => {
    const f = frames[cur];
    replay.classList.remove("show");
    f.src = `features/${f.dataset.tab}.html?r=${Date.now()}`;
  });

  // the graphic panel is as tall as the tab list (measured with its tallest tab open)
  function sizePanel() {
    const list = sec.querySelector(".ft-list"), keep = cur;
    let max = 0;
    items.forEach((it, j) => {
      items.forEach((x, k) => x.classList.toggle("on", k === j));
      sec.classList.add("measuring"); max = Math.max(max, list.offsetHeight); sec.classList.remove("measuring");
    });
    items.forEach((x, k) => x.classList.toggle("on", k === keep));
    panel.style.height = max + "px";
  }
  let seen = false;
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || seen) return;
    seen = true;
    if (frames[0] && frames[0].contentWindow) frames[0].contentWindow.postMessage({ avocaPlay: true }, "*");
  }, { threshold: 0.55 }).observe(panel);
  function fit() { stage.style.transform = `scale(${Math.min(panel.clientWidth / 731, panel.clientHeight / 762)})`; }

  let ticking = false;
  function onScroll() {
    ticking = false;
    if (matchMedia("(max-width: 760px)").matches) return;
    const r = scroller.getBoundingClientRect();
    const total = scroller.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    activate(Math.min(N - 1, Math.floor(p * N)));
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", () => { fit(); onScroll(); });

  // clicking a feature scrolls to its slice of the section
  const mobile = matchMedia("(max-width: 760px)");
  items.forEach((it, i) => it.querySelector(".ft-head").addEventListener("click", () => {
    if (mobile.matches) { activate(i); return; }   // mobile: plain accordion, no scroll-jacking
    const top = scroller.getBoundingClientRect().top + scrollY;
    const total = scroller.offsetHeight - innerHeight;
    scrollTo({ top: top + total * ((i + .5) / N), behavior: "smooth" });
  }));

  fit();
  activate(0);
  onScroll();
})();
