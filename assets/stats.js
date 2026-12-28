// Planner totals (stats.html): reads GET /stats from the planner Worker with the key typed here.
// The key stays in this tab's memory only: never stored, never put in a URL. Renders with textContent only.
(() => {
  const WORKER = 'https://slashglow-planner.zdrake.workers.dev';
  const $ = id => document.getElementById(id);
  let key = '';

  const METRICS = [
    ['sessions', 'Planner visits (checked)'], ['messages', 'Messages answered'], ['failed.app', 'Failed in the app'], ['failed.web', 'Failed on the website'], ['plans', 'Plans made'], ['offtopic', 'Off-topic replies'],
    ['plan.place', 'Kinds of space in plans'], ['plan.kind', 'Kinds of part in plans'], ['plan.part', 'Parts in plans'],
    ['plan.zones', 'Zones per plan'], ['plan.steps', 'Steps per plan'], ['plan.parts', 'Parts per plan'], ['plan.later', 'Plans with "order later" parts'],
    ['space.home', 'Rent or own'], ['space.outlet', 'Outlet'], ['space.sound', 'Sound'], ['space.units', 'Units']
  ];
  // What the codes under "Failed" mean
  const CODES = { limit: 'Daily limit reached', garbled: 'Unreadable answer', '400-rescued': '400: format refused, answered on the second try', 400: '400: our request was refused', 401: '401: key refused', 403: '403: key refused', 404: '404: model not found', 429: '429: Gemini limit or credit', 500: '500: Gemini error', 503: '503: Gemini busy', 504: '504: no answer from Gemini' };
  const label = m => (METRICS.find(x => x[0] === m) || [m, m])[1];
  const order = m => { const i = METRICS.findIndex(x => x[0] === m); return i < 0 ? 99 : i; };
  const RANGES = ['0', '1', '2', '3', '1-3', '4-5', '4-6', '6+', '7-9', '10+', 'more'];

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function render(data) {
    const out = $('out'); out.replaceChildren();
    const min = data.publishMin || 20, months = Object.keys(data.months || {}).sort().reverse();
    if (!months.length) { out.append(el('p', '', 'No totals yet. They start counting with the first plan made on slashglow.com.')); return; }
    for (const mo of months) {
      const m = data.months[mo];
      const name = new Date(mo + '-15T12:00:00Z').toLocaleDateString(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' });
      out.append(el('h2', '', name));
      const grid = el('div', 'grid');
      for (const metric of Object.keys(m).sort((a, b) => order(a) - order(b))) {
        const vals = m[metric], card = el('div', 'card');
        card.append(el('h3', '', label(metric)));
        const entries = Object.entries(vals);
        if (entries.length === 1 && entries[0][0] === 'all') {
          const n = entries[0][1], big = el('div', 'big', String(n));
          if (n < min) { big.style.color = 'var(--dim)'; card.append(big, el('span', 'tag', 'under ' + min)); } else card.append(big);
        } else {
          const ranged = entries.every(([v]) => RANGES.includes(v));
          entries.sort(ranged ? (a, b) => RANGES.indexOf(a[0]) - RANGES.indexOf(b[0]) : (a, b) => b[1] - a[1]);
          const t = el('table');
          for (const [v, n] of entries) {
            const tr = el('tr', n < min ? 'low' : ''), td = el('td', '', metric.startsWith('failed.') ? CODES[v] || v : v);
            if (n < min) td.append(el('span', 'tag', 'under ' + min));
            tr.append(td, el('td', 'n', String(n))); t.append(tr);
          }
          card.append(t);
        }
        grid.append(card);
      }
      out.append(grid);
    }
  }

  async function load() {
    $('msg').textContent = 'Loading…';
    try {
      const r = await fetch(WORKER + '/stats', { headers: { 'X-Stats-Key': key }, cache: 'no-store', referrerPolicy: 'no-referrer' });
      if (r.status === 404) { key = ''; $('msg').textContent = 'That key didn’t work.'; $('out').replaceChildren(); $('clear').hidden = true; return; }
      if (!r.ok) throw new Error('status ' + r.status);
      render(await r.json()); $('msg').textContent = ''; $('clear').hidden = false;
    } catch (e) { $('msg').textContent = 'Couldn’t reach the planner. Try again in a moment.'; }
  }

  $('f').addEventListener('submit', e => { e.preventDefault(); key = $('k').value.trim(); $('k').value = ''; if (key) load(); });
  $('clear').addEventListener('click', () => { key = ''; $('out').replaceChildren(); $('msg').textContent = ''; $('clear').hidden = true; });
})();
