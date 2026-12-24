// media-center.html: a drawn TV wall that shows what Movie mode does with each kind of sound. One soft flash, only on a tap.
(() => {
  'use strict';
  const svg = document.getElementById('wall'), chips = document.getElementById('wallChips'), note = document.getElementById('wallNote');
  if (!svg || !chips) return;
  // soffit, TV backlight, left speaker, right speaker, counter: [color, strength]
  const S = {
    quiet: { n: 'Quiet stretches go dark and still, so the picture has the room to itself.', z: [['#12306e', .35], ['#0b2a55', .5], ['#1b1450', .35], ['#1b1450', .35], ['#0c1c3c', .3]] },
    talk: { n: 'Dialogue stays calm: low, warm light that doesn’t pull your eyes off the screen.', z: [['#b0682c', .42], ['#8a5630', .5], ['#a8562a', .42], ['#a8562a', .42], ['#8a4a20', .4]] },
    big: { n: 'When the score swells, every zone opens up together.', z: [['#2f7bff', .95], ['#12c9b0', .95], ['#ff3d7f', .95], ['#ff3d7f', .95], ['#8a4dff', .95]] },
    scare: { n: 'A sudden jump lights every zone for a moment, then it goes quiet again. Gentle mode turns it into a soft swell.', z: [['#dfe9ff', .9], ['#dfe9ff', .9], ['#dfe9ff', .9], ['#dfe9ff', .9], ['#dfe9ff', .9]] },
  };
  const paint = (k, ms) => S[k].z.forEach(([c, o], i) => { for (const e of svg.querySelectorAll('.z' + i)) { e.style.transition = `fill ${ms}ms, opacity ${ms}ms`; e.style.fill = c; e.style.opacity = o; } });
  let t = 0;
  const pick = k => {
    clearTimeout(t); chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); note.textContent = S[k].n;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    paint(k, still ? 0 : k === 'scare' ? 160 : 1100);
    if (k === 'scare') t = setTimeout(() => paint('quiet', still ? 0 : 1500), 420);
  };
  chips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b.dataset.k); });
  pick('big');
})();
// The before and after photo: the slider moves the edge between the two
document.querySelectorAll('.cmpbox').forEach(b => { const i = b.querySelector('input'); const set = () => b.style.setProperty('--x', i.value + '%'); i.addEventListener('input', set); set(); });
