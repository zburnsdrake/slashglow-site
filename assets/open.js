// Opens a plan carried in the link (#p=...). Renders with textContent only; nothing is sent anywhere.
(async () => {
  'use strict';
  // A community share from the gallery (#s=...): shown as text and colors only; the app checks it again and asks first
  async function showShare(packed) {
    const f = await PL.unpackShare(packed), box = $('plan');
    document.querySelector('.hero .eyebrow').textContent = 'A community share';
    $('plead').textContent = 'Open it in /Glow to add it next to your own looks. Nothing is replaced, and you’re asked first.';
    if (!f) { box.classList.add('empty'); box.textContent = 'This link doesn’t hold a share, or it was cut short. Find it again in the community gallery.'; $('openCard').hidden = true; $('copyText').disabled = true; return; }
    const it = f.items[0], KIND = { look: 'Look', rig: 'Rig', movie: 'Movie look' };
    $('ptitle').textContent = String(it.name || 'Shared look').slice(0, 40); document.title = $('ptitle').textContent + ' · /Glow community';
    const cols = (it.kind === 'look' ? it.item?.colors : it.kind === 'movie' ? ['quiet', 'talk', 'loud'].flatMap(k => it.item?.moods?.[k]?.colors?.slice(0, 2) || []) : []) || [];
    const hex = cols.filter(c => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 5);
    if (hex.length) { const bar = el('p', 'swatch'); bar.style.cssText = `height:56px;border-radius:12px;margin:0 0 12px;background:linear-gradient(90deg, ${hex.join(', ')})`; box.appendChild(bar); }
    box.appendChild(el('p', 'label sub', (KIND[it.kind] || 'Share') + (f.items.length > 1 ? ` and ${f.items.length - 1} more` : '')));
    if (f.gear?.zones) box.appendChild(el('p', 'mock', `Made on ${f.gear.zones} zone${f.gear.zones === 1 ? '' : 's'}: ` + (f.gear.controllers || []).map(c => `${c.n}× ${c.model === 'other' ? (c.family || 'another controller') : ({ 'SP61x': 'SP611E/617E/620E/621E', 'SP6xx': 'SP63xE/64xE', 'LEDDMX-S': 'LEDDMX-02/04', 'LEDDMX': 'LEDDMX-00/01/03' }[c.model] || c.model)}`).join(', ')));
    $('openApp').href = PL.shareIntent(packed);
    if (!/Android/i.test(navigator.userAgent)) $('openCard').querySelector('p').textContent = 'Open this page on your Android phone to add it to /Glow.';
    const dl = $('copyText'); dl.textContent = 'Download the file';
    dl.closest('.card').querySelector('p').textContent = 'The share file opens in /Glow from Dynamics → Looks → Open a shared file.';
    dl.addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(f, null, 1)], { type: 'application/json' })); a.download = `glow-${it.kind}-${String(it.name || 'share').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
  }
  const $ = id => document.getElementById(id), PL = window.GlowPlanLink;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const hp = new URLSearchParams(location.hash.slice(1));
  if (hp.get('s')) {
    // the Google Play buttons say "a shared look" instead of "a shared plan": two fixed words, nothing from the link
    document.querySelectorAll('a[href^="https://play.google.com/"]').forEach(a => { a.href = PL.store('site-shared', 'shared-look'); });
    return showShare(hp.get('s'));
  }
  const packed = hp.get('p') || '';
  let catalog = { items: [] };
  try { catalog = await (await fetch('catalog.json', { cache: 'no-cache' })).json(); } catch { /* names fall back to ids */ }
  const plan = await PL.unpack(packed), box = $('plan');
  if (!plan) {
    box.classList.add('empty'); box.textContent = 'This link doesn’t hold a plan, or it was cut short. Ask the planner for a new one.';
    $('openCard').hidden = true; $('copyText').disabled = true; return;
  }
  $('ptitle').textContent = plan.title; document.title = plan.title + ' · /Glow plan';
  const name = id => catalog.items.find(c => c.id === id);
  const head = t => box.appendChild(el('p', 'label sub', t));
  const later = plan.items.filter(x => x.when === 'later');
  const rows = list => list.forEach(it => { const c = name(it.id); if (!c) return;
    const r = el('div', 'item'); r.append(el('span', 'qty', it.qty + '×'), el('span', 'iname', c.name), el('span', 'badge ' + c.status, c.status === 'tested' ? 'Tested' : 'In testing'), el('span', 'iwhy', it.why || c.summary)); box.appendChild(r); });
  if (later.length) head('Order now'); rows(plan.items.filter(x => x.when !== 'later'));
  if (later.length) { head('Order later'); rows(later); }
  const ul = (t, a) => { if (!a.length) return; head(t); const u = el('ul'); a.forEach(x => u.appendChild(el('li', null, x))); box.appendChild(u); };
  ul('You’ll also need', plan.need);
  if (plan.mock) { head('Mock it up first'); box.appendChild(el('p', 'mock', plan.mock)); }
  if (plan.steps.length) { head('Steps'); box.appendChild(PL.stepsList(plan.steps, el)); }
  ul('Zones in /Glow', plan.zones);
  if (plan.budget) box.appendChild(el('p', 'budget', 'Rough budget (an estimate): ' + plan.budget));
  $('openApp').href = PL.intent(packed);
  if (!/Android/i.test(navigator.userAgent)) $('openCard').querySelector('p').textContent = 'Open this page on your Android phone (scan the code on the planner page) to bring the plan into /Glow.';
  $('copyText').addEventListener('click', async e => { try { await navigator.clipboard.writeText(PL.text(plan, catalog)); e.target.textContent = 'Copied ✓'; } catch { e.target.textContent = 'Copy didn’t work here'; } });
})();
