// Human in the Loop "Each call goes where it books best" (_pr_route in build-pages.py).
// (Dec 16) Carey: simpler. No "Incoming call" line and no lane flash: once in view, each call's row lands in its lane already
// marked Booked, one move per call about 0.9 s apart. Each booking grows its lane's part of the "Overall booking rate" bar;
// after the last one the "AI alone" / "+ our CSRs" labels show. It plays once and stays finished (no clearing and replaying).
// Reduced motion: every row shown, the bar full (outbound.css).
(() => {
  const box = document.querySelector('.rt-box'); if (!box) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const calls = [...box.querySelectorAll('.rt-call')];
  const row = i => box.querySelector(`.rt-row[data-i="${i}"]`);
  const mt = box.querySelector('.rt-mt'), seg = k => mt && mt.querySelector(`.rt-sg-${k}`);
  const full = { ai: mt ? +mt.dataset.aw : 0, csr: mt ? +mt.dataset.cw : 0 };
  const n = { ai: calls.filter(c => c.dataset.lane === 'ai').length, csr: calls.filter(c => c.dataset.lane === 'csr').length };
  const got = { ai: 0, csr: 0 };
  const grow = k => { if (!mt || !n[k]) return; got[k]++; seg(k).style.width = `${full[k] * got[k] / n[k]}%`; };
  const STEP = 900;
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    calls.forEach((c, i) => setTimeout(() => { const r = row(i); if (r) r.classList.add('rt-on', 'rt-bk'); grow(c.dataset.lane); }, 200 + i * STEP));
    setTimeout(() => mt && mt.classList.add('rt-done'), 200 + calls.length * STEP + 200);
  }, { threshold: .35 });
  io.observe(box);
})();
