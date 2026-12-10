// Direct Mail "Track every piece to revenue" chart (_pr_track in build-pages.py): when it comes into view the revenue and
// jobs count up while the chart draws in left to right; then every few seconds a new booked job's revenue pops at the end of
// the line and the totals tick up. Per Carey, Dec 9 ("way simpler", "more visual").
(() => {
  const d = document.querySelector('.tk-dash'); if (!d) return;
  const live = JSON.parse(d.dataset.live || '[]');
  const fmt = v => '$' + Math.round(v).toLocaleString('en-US'), num = s => +s.replace(/[^\d]/g, '');
  const jobsEl = d.querySelector('[data-n="jobs"]'), revEl = d.querySelector('[data-n="rev"]'), pop = d.querySelector('.tk-pop');
  const st = { j: num(jobsEl.textContent), r: num(revEl.textContent) };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let k = 0, timer = 0, drawn = false;
  const draw = () => {
    drawn = true; d.classList.add('tk-on'); if (reduce) return;
    const t0 = performance.now();
    const step = now => { const p = Math.min(1, (now - t0) / 1600), e = 1 - Math.pow(1 - p, 3); jobsEl.textContent = Math.round(st.j * e); revEl.textContent = fmt(st.r * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const add = () => {
    const v = live[k++ % live.length]; if (!v) return;
    st.j++; st.r += v; jobsEl.textContent = st.j; revEl.textContent = fmt(st.r);
    pop.textContent = '+' + fmt(v);
    [pop, jobsEl, revEl].forEach(e => { e.classList.remove('tk-bump'); void e.offsetWidth; e.classList.add('tk-bump'); });
  };
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { if (!drawn) draw(); if (!reduce && !timer) timer = setInterval(add, 3400); }
    else { clearInterval(timer); timer = 0; }
  }), { threshold: .35 }).observe(d);
})();
