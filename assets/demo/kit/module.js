// Demo module shell. The page sets window.MODULE = { heading, sub, plays: [...], hook? } and puts one
// <div class="scene"> per play inside <template id="scenes">, then loads icons.js and this file.
//
// play: { title, desc, dur (s, default 7), chain: [ {icon:'ChatCircleDots', label:'Text', at:0.4},
//         {link:'dashed'|'solid', label:'No reply'}, {icon:'Phone', label:'AI call', at:2.6}, ... ] }
// A chain node turns blue (current) at `at` seconds into its play, then navy (done) when the next node starts.
//
// Scene attributes, all in seconds from the start of that play (lt):
//   data-in="1.2"          fade + rise in      data-out="5"        fade out
//   data-land="1.8"        with data-in: finish the fade-in at this time (waterfall: stagger data-in, same data-land, so a group lands together)
//   data-type="1.0-2.4"    type the text in over that span
//   data-count="1-2.5" data-from="0" data-to="68" data-pre="$" data-suf="%" data-dec="0"
//   data-w="1-2" data-w0="0" data-w1="72"   width in % (bars)
//   data-mix="2.2"         sets CSS var --k 0 -> 1 over 0.4 s (use with color-mix / opacity in CSS)
// MODULE.hook(i, lt, sceneEl) runs every frame for each visible scene, for anything custom (waveforms...).
// ?render  -> no clock; render.js calls window.render(t). Otherwise it plays on its own; click a play to jump.
(function () {
  const M = window.MODULE, X = 0.45; // X = cross-fade at the end of each play
  const qs = new URLSearchParams(location.search);
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = x => (x = clamp(x), x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const out = x => 1 - Math.pow(1 - clamp(x), 3);
  const ICON = n => `<svg viewBox="0 0 256 256" class="ph"><path d="${(window.ICONS || {})[n] || ''}"/></svg>`;
  window.ICON = ICON;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
  const C = { navy: '#12204c', blue: '#3070c7', grey: '#8e94a8', line: '#c9c5bd', page: '#eee8dd', white: '#ffffff' };

  // fill <i data-icon="Phone"> placeholders anywhere in the page
  const fillIcons = el => el.querySelectorAll('[data-icon]').forEach(n => { n.innerHTML = ICON(n.dataset.icon); });

  const root = document.getElementById('module');
  root.innerHTML = `<div class="left"><h2 class="mh"></h2><p class="ms"></p><div class="list"></div></div>
    <div class="panel"><div class="scenes"></div></div>`;
  root.querySelector('.mh').innerHTML = M.heading; root.querySelector('.ms').innerHTML = M.sub;
  const list = root.querySelector('.list'), scenesEl = root.querySelector('.scenes');
  const plays = M.plays.map(p => Object.assign({ dur: 7 }, p));
  let acc = 0; plays.forEach(p => { p.start = acc; acc += p.dur; }); const T = acc; window.T = T;

  plays.forEach((p, i) => {
    const it = document.createElement('div'); it.className = 'item';
    const chain = (p.chain || []).map(c => c.link
      ? `<span class="link ${c.link}"><span class="dash"></span>${c.label ? `<span class="ll">${c.label}</span><span class="dash"></span>` : ''}</span>`
      : `<span class="node"><span class="chip">${ICON(c.icon)}</span><span class="lbl">${c.label}</span></span>`).join('');
    it.innerHTML = `<div class="rule"><i></i></div><div class="ttl">${p.title}</div>
      <div class="body"><p class="desc">${p.desc}</p>${chain ? `<div class="chain">${chain}</div>` : ''}</div>`;
    it.onclick = () => { if (!RENDER) t0 = performance.now() / 1000 - p.start; };
    list.appendChild(it); p.el = it; p.body = it.querySelector('.body'); p.bar = it.querySelector('.rule i');
    p.ttl = it.querySelector('.ttl'); p.nodes = [...it.querySelectorAll('.node')]; p.links = [...it.querySelectorAll('.link')];
    p.nodeAt = (p.chain || []).filter(c => !c.link).map(c => c.at);
  });
  const tpl = document.getElementById('scenes');
  const scenes = [...(tpl ? tpl.content.children : [])].map(n => n.cloneNode(true));
  scenes.forEach(s => { scenesEl.appendChild(s); fillIcons(s); });
  fillIcons(document.body);
  scenes.forEach(s => s.querySelectorAll('[data-type]').forEach(n => { n.dataset.full = n.textContent; }));

  function measure() { plays.forEach(p => { p.body.style.height = 'auto'; p.h = p.body.scrollHeight; }); }

  function drawScene(i, lt, vis, rise) {
    const s = scenes[i]; if (!s) return;
    s.style.opacity = vis; s.style.visibility = vis > 0.001 ? 'visible' : 'hidden';
    s.style.transform = `translateY(${rise}px)`;
    if (vis <= 0.001) return;
    s.querySelectorAll('[data-in],[data-out]').forEach(n => {
      let o = 1;
      if (n.dataset.in !== undefined) o = out((lt - +n.dataset.in) / (n.dataset.land !== undefined ? Math.max(.05, +n.dataset.land - +n.dataset.in) : 0.45));
      if (n.dataset.out !== undefined) o *= 1 - ease((lt - +n.dataset.out) / 0.35);
      n.style.opacity = o; n.style.visibility = o > 0.001 ? 'visible' : 'hidden';
      const base = n.dataset.tf || '';
      n.style.transform = `${base} translateY(${(1 - o) * 10}px)`;
    });
    s.querySelectorAll('[data-type]').forEach(n => {
      const [a, b] = n.dataset.type.split('-').map(Number), f = n.dataset.full;
      n.textContent = f.slice(0, Math.round(f.length * clamp((lt - a) / (b - a))));
    });
    s.querySelectorAll('[data-count]').forEach(n => {
      const [a, b] = n.dataset.count.split('-').map(Number), d = +(n.dataset.dec || 0);
      const v = +n.dataset.from + (+n.dataset.to - +n.dataset.from) * out((lt - a) / (b - a));
      n.textContent = (n.dataset.pre || '') + v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) + (n.dataset.suf || '');
    });
    s.querySelectorAll('[data-w]').forEach(n => {
      const [a, b] = n.dataset.w.split('-').map(Number);
      n.style.width = (+n.dataset.w0 + (+n.dataset.w1 - +n.dataset.w0) * ease((lt - a) / (b - a))) + '%';
    });
    s.querySelectorAll('[data-mix]').forEach(n => n.style.setProperty('--k', ease((lt - +n.dataset.mix) / 0.4)));
    if (M.hook) M.hook(i, lt, s);
  }

  function drawItem(p, a, lt) {
    p.ttl.style.color = mix(C.grey, C.navy, a);
    p.body.style.height = (p.h * ease(a)) + 'px'; p.body.style.opacity = clamp((a - 0.35) / 0.65);
    p.bar.style.height = (a > 0.999 ? clamp(lt / (p.dur - X)) * 100 : (a > 0 && lt > p.dur - X - 0.01 ? 100 * a : 0)) + '%';
    const cur = p.nodeAt.filter(t => lt >= t).length - 1;
    p.nodes.forEach((n, k) => {
      const chip = n.firstChild, lbl = n.lastChild;
      const kc = k < p.nodeAt.length ? clamp((lt - p.nodeAt[k]) / 0.25) : 0;            // becoming current
      const kd = k + 1 < p.nodeAt.length ? clamp((lt - p.nodeAt[k + 1]) / 0.25) : 0;     // becoming done
      const fill = kd > 0 ? mix(C.blue, C.navy, kd) : (kc > 0 ? mix(C.page, C.blue, kc) : 'transparent');
      chip.style.background = fill; chip.style.borderColor = kc > 0 ? fill : C.line;
      chip.style.color = kc > 0 ? '#fff' : C.grey;
      lbl.style.color = kd > 0 ? mix(C.blue, C.navy, kd) : mix(C.grey, C.blue, kc);
      if (k === cur && k === p.nodeAt.length - 1) lbl.style.color = mix(C.grey, C.blue, kc);
    });
    p.links.forEach((l, k) => { const kc = k + 1 < p.nodeAt.length ? clamp((lt - p.nodeAt[k + 1]) / 0.25) : 0;
      l.style.color = mix(C.grey, C.navy, kc * 0.9); });
  }

  window.render = function (t) {
    t = ((t % T) + T) % T;
    let i = plays.findIndex(p => t >= p.start && t < p.start + p.dur); if (i < 0) i = 0;
    const p = plays[i], lt = t - p.start, n = (i + 1) % plays.length, q = plays[n];
    const k = lt > p.dur - X ? ease((lt - (p.dur - X)) / X) : 0;
    plays.forEach((pp, j) => { if (j !== i && j !== n) drawItem(pp, 0, 0); });
    if (n !== i) drawItem(q, k, 0);
    drawItem(p, 1 - k, lt);
    scenes.forEach((s, j) => { if (j !== i && !(j === n && k > 0)) { s.style.opacity = 0; s.style.visibility = 'hidden'; } });
    drawScene(i, lt, 1 - k, -k * 6);
    if (n !== i && k > 0) drawScene(n, lt - p.dur, k, (1 - k) * 8);
  };

  const RENDER = qs.has('render'); let t0 = performance.now() / 1000;
  if (qs.has('stage')) {
    // stage mode: the page owns the play list. It posts {demo:'play', n} / {demo:'pause'}; we post back the
    // current step of the play so the page can light its own step list. Paused, the play holds its end frame.
    document.documentElement.classList.add('stage');
    // phones (a stage under 600px): the panel is laid out narrower (PW, ~0.83 scale) so its type lands at 12-14px on screen;
    // each demo's .m CSS reflows its scenes, every scene is centred vertically, and the page is told the height it needs
    const MOB = innerWidth < 600, PAD = 26;
    if (MOB) document.documentElement.classList.add('m');
    const box = s => { let a = 1e9, b = -1e9; [...s.children].forEach(c => { if (c.classList.contains('m-skip')) return; a = Math.min(a, c.offsetTop); b = Math.max(b, c.offsetTop + c.offsetHeight); }); return [a, b]; };
    const fit = () => {
      if (!MOB) { const k = Math.min(innerWidth / 685, innerHeight / 656);
        root.style.transform = `scale(${k}) translate(-50%, -100%)`; return; } // bottom-anchored: phones always run off the bottom edge, any spare height goes above
      const PW = Math.min(685, Math.round(innerWidth / .83)), k = innerWidth / PW;
      document.documentElement.classList.toggle('mn', PW < 400); // narrow phones (SE): demos can drop secondary bits
      root.style.setProperty('--pw', PW + 'px'); root.style.width = PW + 'px'; root.style.transform = `scale(${k})`;
      scenes.forEach(s => { s.style.top = s.style.bottom = '0px'; });
      const bx = scenes.map(box), need = Math.max(...bx.map(([a, b]) => b - a)) + 2 * PAD;
      parent.postMessage({ demo: 'size', h: Math.ceil(need * k), w: innerWidth }, '*');
      const ph = Math.max(need, innerHeight / k); root.style.height = ph + 'px';
      scenes.forEach((s, j) => { const [a, b] = bx[j], off = Math.round((ph - (b - a)) / 2 - a); s.style.top = off + 'px'; s.style.bottom = -off + 'px'; });
    };
    addEventListener('resize', fit); if (!MOB) fit();
    let cur = 0, run = false, s0 = 0, lastStep = '';
    const rest = n => plays[n].start + plays[n].dur - X - 0.05;
    const now = () => performance.now() / 1000;
    const tell = (n, lt) => { const k = plays[n].nodeAt.filter(a => lt >= a).length - 1, key = n + ':' + k;
      if (key !== lastStep) { lastStep = key; parent.postMessage({ demo: 'step', n, k }, '*'); } };
    addEventListener('message', e => { const d = e.data || {};
      if (d.demo === 'play') { cur = d.n; run = true; s0 = now() - (d.lt || 0); }
      if (d.demo === 'pause') { run = false; }
      if (d.demo === 'show') { cur = d.n; run = false; }
    });
    document.fonts.ready.then(() => {
      measure(); if (MOB) fit(); window.render(rest(0)); window.__ready = true; parent.postMessage({ demo: 'ready' }, '*');
      (function loop() {
        const lt = run ? Math.min(now() - s0, plays[cur].dur + 0.4) : plays[cur].dur - X - 0.05; // running past dur cross-fades into the next play, as the page moves on
        window.render(plays[cur].start + lt); tell(cur, lt); requestAnimationFrame(loop);
      })();
    });
    return;
  }
  document.fonts.ready.then(() => {
    measure(); window.render(+(qs.get('t') || 0)); window.__ready = true;
    if (!RENDER && !qs.has('t')) (function loop() { window.render(performance.now() / 1000 - t0); requestAnimationFrame(loop); })();
  });
})();
