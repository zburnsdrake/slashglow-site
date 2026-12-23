// Writes the gear list and checklists from catalog.json into testing.html as plain HTML, so search engines and
// AI crawlers (which don't run JavaScript) can read it. testing.js redraws the same list in the browser.
// Run by slashglow-planner's scripts/sync.sh after catalog.json is copied here; safe to run by hand.
import { readFileSync, writeFileSync } from 'node:fs';
const dir = new URL('..', import.meta.url);
const c = JSON.parse(readFileSync(new URL('catalog.json', dir), 'utf8'));
const KIND = { kit: 'Car kits', controller: 'Controllers', strip: 'LED strips', power: 'Power', mounting: 'Mounting', wiring: 'Wiring', tool: 'Install tools', sound: 'Sound (not controlled by /Glow)', mic: 'Microphones (optional)' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let out = '';
for (const [k, title] of Object.entries(KIND)) {
  const items = c.items.filter(i => i.kind === k); if (!items.length) continue;
  const checks = c.checklists?.[k] || [];
  out += `<div class="kind"><h2>${esc(title)}</h2>`;
  if (checks.length) out += `<p class="label">Checklist</p><ol>${checks.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
  out += items.map(i => `<div class="gitem"><span>${esc(i.name)}${i.caveat ? `<br><span class="caveat">${esc(i.caveat)}</span>` : ''}</span><span class="badge ${i.status === 'tested' ? 'tested' : 'testing'}">${i.status === 'tested' ? 'Tested' : 'In testing'}</span></div>`).join('');
  out += '</div>\n';
}
const f = new URL('testing.html', dir), html = readFileSync(f, 'utf8');
const re = /(<section aria-label="Gear and checklists" id="gear">)[\s\S]*?(<\/section>)/;
if (!re.test(html)) { console.error('testing.html: gear section not found'); process.exit(1); }
writeFileSync(f, html.replace(re, `$1\n${out}$2`));
console.log(`testing.html: ${c.items.length} items written`);
