/* Typer: smooth, seekable typing for the time-driven product animations (window.render(t)).
   Built on GSAP SplitText (free since GSAP 3.13; vendored next to this file). The text is split into characters once;
   a paused GSAP timeline fades each character in on a human cadence (quick inside words, a beat at each new word,
   a longer one after punctuation), and the caret glides to each new character instead of jumping.
   Because the timeline is paused and seeked, any frame can be rendered on its own (headless video renders, ?t=).

   Usage (after fonts are ready):
     const ty = Typer(el, 'Why did bookings dip last week?', { start: 1.2, end: 3.6 });
     // in render(t):
     ty.at(t, { caret: true });      // caret: show the caret this frame (it blinks softly when not typing)
   Needs gsap.min.js + SplitText.min.js loaded first, and a .caret style in the page (width, height, colour). */
(function () {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const rand = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const FADE = 0, GLIDE = 0; // keys land instantly, the caret jumps: like a real text field

  window.Typer = function (el, text, opts) {
    const o = Object.assign({ start: 0, end: 1 }, opts);
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.innerHTML = '';
    const body = document.createElement('span'); body.className = 'ty-body'; if (o.line) body.style.cssText = 'display:inline-block;white-space:pre'; body.textContent = text; el.appendChild(body);
    const split = SplitText.create(body, { type: 'words,chars', charsClass: 'ty-c', wordsClass: 'ty-w' });
    const chars = split.chars;
    const caret = document.createElement('span'); caret.className = 'caret ty-caret';
    Object.assign(caret.style, { position: 'absolute', left: '0', top: '0', margin: '0', verticalAlign: 'top' }); el.appendChild(caret);

    // human cadence: per-character weights, then scaled so the last character lands exactly at `end`
    // bursty, not metronomic: wide per-key jitter, letters speed up as a word rolls on (motor memory),
    // an uneven beat between words, a real pause after punctuation
    const wts = chars.map((c, i) => {
      const r = rand(i + text.length), r2 = rand(i * 3.1 + 7);
      const sib = [...c.parentNode.children], pos = sib.indexOf(c);
      let w = .6 + r * r * .9;                                                  // mostly quick keys, the odd slow one
      w *= Math.max(.6, 1 - pos * .07);                                        // rolling through a word
      if (i && pos === 0) w += .3 + r2 * .7;                                    // uneven beat at each new word
      else if (r2 > .9) w += .7;                                               // the odd hesitation mid-word
      else if (r2 < .2 && i) w *= .7;                                          // quick rolls of 2-3 keys
      const prev = i ? chars[i - 1].textContent : '';
      if (/[.,?!:;]/.test(prev)) w += 1.1; else if (prev === "-" && /\d/.test(c.textContent)) w += .4; // a pause after punctuation, a beat between number groups
      return w;
    });
    const total = wts.slice(1).reduce((a, b) => a + b, 0) || 1, dur = Math.max(.01, o.end - o.start);
    const times = []; let acc = 0; wts.forEach((w, i) => { if (i) acc += w; times.push(acc / total * dur); });

    gsap.set(chars, { opacity: 0 });
    const tl = gsap.timeline({ paused: true });
    chars.forEach((c, i) => tl.set(c, { opacity: 1 }, times[i] + 1e-4)); // just after its time, so seeking to 0 (idle) keeps the field empty
    tl.set({}, {}, dur + FADE);

    // caret position = right edge of a character, in the element's own (unscaled) coordinates
    const edge = (k) => {
      const er = el.getBoundingClientRect(), sc = (er.width / el.offsetWidth) || 1;
      if (k < 0) { const r = chars[0].getBoundingClientRect(); return [(r.left - er.left) / sc, (r.top - er.top) / sc, r.height / sc]; }
      const r = chars[k].getBoundingClientRect(); return [(r.right - er.left) / sc, (r.top - er.top) / sc, r.height / sc];
    };
    const api = {
      el, chars, times, start: o.start, end: o.end,
      // number of characters fully typed at time t
      count(t) { const lt = t - o.start; let k = 0; while (k < times.length && times[k] <= lt) k++; return k; },
      at(t, f = {}) {
        const lt = t - o.start;
        tl.seek(clamp(lt, 0, tl.duration()), false);
        // opts.line (Dec 15, phones): one line that never wraps; once the typed text outruns the field it slides left to keep
        // the caret in view, and the field's left edge fades. The field needs white-space:pre + overflow:hidden.
        if (o.line) { const kk = api.count(t), br = body.getBoundingClientRect(), sc = (br.width / body.offsetWidth) || 1;
          const r = kk ? body.offsetLeft + (chars[kk - 1].getBoundingClientRect().right - br.left) / sc : 0; // typed edge, in the field's px
          const sh = Math.max(0, r + 6 - el.clientWidth); body.style.transform = sh ? `translateX(${-sh}px)` : '';
          el.style.webkitMaskImage = el.style.maskImage = sh ? 'linear-gradient(90deg, transparent, #000 48px)' : ''; }
        const k = api.count(t), typing = lt >= 0 && lt <= dur + FADE;
        // caret: glides from the previous edge to the new one as each character lands
        if (f.caret === false) { caret.style.opacity = 0; return k; }
        let x, y, h;
        if (k === 0) [x, y, h] = edge(-1);
        else { const a = edge(k - 2), b = edge(k - 1), p = GLIDE ? clamp((lt - times[k - 1]) / GLIDE) : 1, e = 1 - Math.pow(1 - p, 3);
          x = a[0] + (b[0] - a[0]) * (b[1] === a[1] ? e : 1); y = b[1]; h = b[2]; }
        const ch = caret.offsetHeight || h;
        caret.style.transform = `translate(${x + 1}px, ${y + (h - ch) / 2}px)`;
        // solid while typing; a soft blink when idle (never a hard on/off)
        const bl = typing ? 1 : clamp(.5 + 1.4 * Math.cos((f.clock ?? t) * Math.PI * 2 / 1.1));
        caret.style.opacity = bl;
        return k;
      },
    };
    return api;
  };
})();
