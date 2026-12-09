// Human in the Loop "Each call goes where it books best" (_pr_route in build-pages.py): once in view, calls come in one at a
// time at the top and drop into the Avoca AI lane or the Avoca CSRs lane (the lane lights up), the call's row appears there,
// then "Booked". After the last call it holds, clears and starts again. Reduced motion: every row shown, no incoming calls.
// Per Carey, Dec 9 ("sending the right calls to humans and right to AI").
(() => {
  const box = document.querySelector('.rt-box'); if (!box) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const calls = [...box.querySelectorAll('.rt-call')], lanes = [...box.querySelectorAll('.rt-lane')];
  const row = i => box.querySelector(`.rt-row[data-i="${i}"]`);
  const STEP = 1500, HOLD = 3200;
  let timers = [], running = false;
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const run = () => {
    box.classList.remove('rt-reset');
    calls.forEach((c, i) => {
      const t = i * STEP, lane = lanes.find(l => l.dataset.lane === c.dataset.lane);
      at(t, () => { c.classList.remove('rt-go'); c.classList.add('rt-on'); });
      at(t + 750, () => { c.classList.add('rt-go'); lane.classList.add('rt-hot'); });
      at(t + 1000, () => row(i).classList.add('rt-on'));
      at(t + 1300, () => { row(i).classList.add('rt-bk'); lane.classList.remove('rt-hot'); });
      at(t + 1450, () => c.classList.remove('rt-on', 'rt-go'));
    });
    const end = calls.length * STEP + HOLD;
    at(end, () => box.classList.add('rt-reset'));
    at(end + 700, () => { box.querySelectorAll('.rt-row').forEach(r => r.classList.remove('rt-on', 'rt-bk')); });
    at(end + 1100, run);
  };
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !running) { running = true; run(); }
    else if (!e.isIntersecting && running) { running = false; clear(); box.classList.remove('rt-reset');
      box.querySelectorAll('.rt-on, .rt-bk, .rt-go, .rt-hot').forEach(x => x.classList.remove('rt-on', 'rt-bk', 'rt-go', 'rt-hot')); }
  }), { threshold: .35 }).observe(box);
})();
