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
  const mobile = matchMedia("(max-width: 760px)");
  let cur = -1;

  function activate(i) {
    if (i === cur) return;
    cur = i;
    items.forEach((it, j) => it.classList.toggle("on", j === i));
    frames.forEach((f, j) => {
      const on = j === i;
      f.classList.toggle("on", on);
      if (mobile.matches) return;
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
  items.forEach((it, i) => it.querySelector(".ft-head").addEventListener("click", () => {
    if (mobile.matches) return;   // mobile: every feature is already open, each with its own graphic
    const top = scroller.getBoundingClientRect().top + scrollY;
    const total = scroller.offsetHeight - innerHeight;
    scrollTo({ top: top + total * ((i + .5) / N), behavior: "smooth" });
  }));

  // ---------- mobile: all features expanded, each with its own graphic that plays when scrolled into view ----------
  const mPanels = items.map((it, i) => {
    const p = document.createElement("div");
    p.className = "ft-mpanel";
    p.innerHTML = `<div class="ft-stage"><iframe class="ft-anim on" title="${frames[i].title}"></iframe></div>` + replay.outerHTML;
    it.querySelector(".ft-inner").appendChild(p);
    const f = p.querySelector("iframe"), rb = p.querySelector(".ft-replay");
    const play = () => { rb.classList.remove("show"); f.src = `features/${frames[i].dataset.tab}.html?r=${Date.now()}`; };
    rb.addEventListener("click", play);
    addEventListener("message", (e) => { if (e.data && e.data.avocaAnimDone && e.source === f.contentWindow) rb.classList.add("show"); });
    p._play = play;
    return p;
  });
  const fitM = () => mPanels.forEach((p) => (p.firstChild.style.transform = `scale(${p.clientWidth / 731})`));
  const mio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting || !mobile.matches || e.target._played) return;
    e.target._played = true; e.target._play();
  }), { threshold: 0.5 });
  mPanels.forEach((p) => mio.observe(p));
  addEventListener("resize", fitM);
  mobile.addEventListener("change", () => { fitM(); mPanels.forEach((p) => mio.unobserve(p) || mio.observe(p)); });

  // ---------- tablet (761–1180): header + description sit on top and scroll away; only the list + graphic pin ----------
  const tablet = matchMedia("(min-width: 761px) and (max-width: 1180px)");
  const intro = sec.querySelector(".ft-intro"), introHome = intro.parentElement;
  const top = document.createElement("div"); top.className = "ft-wrap ft-introrow";
  scroller.before(top);
  function placeIntro() {
    if (tablet.matches) top.appendChild(intro); else introHome.prepend(intro);
    fit();
  }
  tablet.addEventListener("change", placeIntro);
  placeIntro();

  fitM();
  fit();
  activate(0);
  onScroll();
})();
