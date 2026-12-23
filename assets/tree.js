// holiday.html: a drawn tree running the app's own eight bulb patterns (STRING_PATTERNS in the app's core.js), which repeat
// every 25 bulbs along a 200-bulb string. No Flash motion here on purpose.
(() => {
  'use strict';
  const host = document.getElementById('bulbs'), pc = document.getElementById('patChips'), mc = document.getElementById('motChips');
  if (!host || !pc || !mc) return;
  const D = 25, N = 200, tri = i => 1 - Math.abs((i % D) / (D / 2) - 1), mix = (a, b, t) => a.map((x, k) => Math.round(x + (b[k] - x) * t));
  const P = {
    'Classic colors': i => [[255, 40, 40], [30, 200, 60], [50, 90, 255], [255, 150, 20], [190, 60, 255]][i % 5],
    'Candy cane': i => i % 5 < 3 ? [255, 30, 40] : [255, 255, 255],
    'Red, green and gold': i => [[255, 40, 40], [255, 40, 40], [30, 200, 60], [30, 200, 60], [255, 180, 30]][i % 5],
    'Blue and white': i => i % 5 < 3 ? [50, 90, 255] : [255, 255, 255],
    'Rainbow': i => { const h = i * 360 / D / 60, x = Math.round(255 * (1 - Math.abs(h % 2 - 1))), k = Math.floor(h); return [[255, x, 0], [x, 255, 0], [0, 255, x], [0, x, 255], [x, 0, 255], [255, 0, x]][k]; },
    'Icicle': i => mix([40, 80, 255], [255, 255, 255], tri(i)),
    'Embers': i => mix([255, 40, 0], [255, 180, 20], tri(i)),
    'Golden': i => i % 2 ? [255, 140, 20] : [255, 200, 110],
  };
  const M = { 'Still': () => 0, 'Loop': t => t, 'Back and forth': t => { const x = t % (2 * D); return x < D ? x : 2 * D - x; } };
  // 200 bulbs spaced evenly along a garland that swings wider toward the bottom
  const pts = []; for (let s = 0; s <= 4000; s++) { const u = s / 4000, y = 74 + u * 318, amp = 10 + u * 138; pts.push([260 + amp * Math.sin(u * Math.PI * 17), y + 9 * Math.cos(u * Math.PI * 34)]); }
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const NS = 'http://www.w3.org/2000/svg', dots = [];
  for (let n = 0, j = 0; n < N; n++) { const L = len[len.length - 1] * n / (N - 1); while (j < len.length - 1 && len[j] < L) j++;
    const g = document.createElementNS(NS, 'g'), a = document.createElementNS(NS, 'circle'), b = document.createElementNS(NS, 'circle');
    for (const [c, r] of [[a, 8.5], [b, 2.7]]) { c.setAttribute('cx', pts[j][0].toFixed(1)); c.setAttribute('cy', pts[j][1].toFixed(1)); c.setAttribute('r', r); } a.setAttribute('opacity', '.26'); g.append(a, b); host.append(g); dots.push(g); }
  let pat = 'Classic colors', mot = 'Loop', tick = 0, timer = 0;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; if (still) mot = 'Still';
  const draw = () => { const o = M[mot](tick); dots.forEach((g, n) => { g.setAttribute('fill', `rgb(${P[pat]((((n - o) % D) + D) % D)})`); }); };
  const chip = (box, names, get, set) => { names.forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.onclick = () => { set(k); box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.textContent === get())); run(); }; b.setAttribute('aria-pressed', k === get()); box.append(b); }); };
  const run = () => { clearInterval(timer); draw(); if (mot !== 'Still' && onScreen) timer = setInterval(() => { tick++; draw(); }, 240); };
  let onScreen = true;
  chip(pc, Object.keys(P), () => pat, k => { pat = k; }); chip(mc, Object.keys(M), () => mot, k => { mot = k; });
  if (window.IntersectionObserver) new IntersectionObserver(es => { onScreen = es[0].isIntersecting; run(); }).observe(host.ownerSVGElement);
  run();
})();
