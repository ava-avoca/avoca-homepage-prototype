// Direct Mail "Track every piece to revenue" dashboard (_pr_track in build-pages.py): counts up when it comes into view, then a
// new booked job drops in at the top every few seconds and the totals, split bar and legend move with it. Per Carey, Dec 9.
(() => {
  const d = document.querySelector('.tk-dash'); if (!d) return;
  const pool = JSON.parse(d.dataset.pool || '[]'), ic = JSON.parse(d.dataset.icons || '{}');
  const fmt = v => '$' + Math.round(v).toLocaleString('en-US'), num = s => +s.replace(/[^\d]/g, '');
  const legs = [...d.querySelectorAll('.tk-leg b')], bars = [d.querySelector('.tk-b1'), d.querySelector('.tk-b2')];
  const jobsEl = d.querySelector('[data-n="jobs"]'), revEl = d.querySelector('[data-n="rev"]'), list = d.querySelector('.tk-jobs');
  const [dj, dr] = legs[0].textContent.split('·').map(num), [ij, ir] = legs[1].textContent.split('·').map(num);
  const st = { dj, dr, ij, ir };
  const paint = () => {
    const t = st.dr + st.ir;
    jobsEl.textContent = st.dj + st.ij; revEl.textContent = fmt(t);
    legs[0].textContent = `${st.dj} jobs · ${fmt(st.dr)}`; legs[1].textContent = `${st.ij} jobs · ${fmt(st.ir)}`;
    bars[0].style.width = (100 * st.dr / t).toFixed(1) + '%'; bars[1].style.width = (100 * st.ir / t).toFixed(1) + '%';
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let k = 0, timer = 0, counted = false;
  const countUp = () => {
    counted = true; if (reduce) return;
    const J = st.dj + st.ij, R = st.dr + st.ir, w = bars.map(b => b.style.width), t0 = performance.now();
    bars.forEach(b => { b.style.transition = 'none'; b.style.width = '0%'; }); void d.offsetWidth;
    bars.forEach((b, n) => { b.style.transition = ''; b.style.width = w[n]; });
    const step = now => { const p = Math.min(1, (now - t0) / 1200), e = 1 - Math.pow(1 - p, 3); jobsEl.textContent = Math.round(J * e); revEl.textContent = fmt(R * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const add = () => {
    const j = pool[k++ % pool.length]; if (!j) return;
    if (j.d) { st.dj++; st.dr += j.v; } else { st.ij++; st.ir += j.v; }
    list.insertAdjacentHTML('afterbegin', `<li class="tk-job tk-new"><i class="tk-ic tk-${j.k}">${ic[j.k] || ''}</i><span class="tk-jt"><b>${j.t}</b><span>${j.s}</span></span><em>${fmt(j.v)}</em></li>`);
    list.lastElementChild.remove(); paint();
    [jobsEl, revEl].forEach(e => { e.classList.remove('tk-bump'); void e.offsetWidth; e.classList.add('tk-bump'); });
  };
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { if (!counted) countUp(); if (!reduce && !timer) timer = setInterval(add, 3200); }
    else { clearInterval(timer); timer = 0; }
  }), { threshold: .35 }).observe(d);
})();
