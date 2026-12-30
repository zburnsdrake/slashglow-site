// The Bluetooth names on which-app.html against the app itself: which names /Glow recognizes, and which kinds are Tested.
// node scripts/check-names.mjs   (needs ../glow-lights). Run it when the app gets a new family or one becomes Tested.
import { readFileSync } from 'node:fs';
const app = new URL('../../glow-lights/app/src/main/assets/js/', import.meta.url);
const core = readFileSync(new URL('core.js', app), 'utf8'), render = readFileSync(new URL('render.js', app), 'utf8');
const guess = new Function(core.match(/function guessModel\([\s\S]*?\n\}/)[0] + '; return guessModel;')();
const tested = new Function('return ' + render.match(/const TESTED_MODELS = (\[[^\]]*\])/)[1])();
const page = readFileSync(new URL('../which-app.html', import.meta.url), 'utf8');
const BY_HAND = ['QHM'];   // the page says so for QHM
let bad = 0, n = 0;
for (const [, names, status] of page.matchAll(/<li data-n="([^"]+)" data-s="(\w+)">/g)) for (const p of names.split(',')) {
  const name = p.length < 5 && /^SP6/.test(p) ? p + '2E' : /^KS\d$/.test(p) ? p + '3' : p, m = guess(name); n++;
  const ok = status === 'no' ? !m : status === 'ok' ? tested.includes(m) || BY_HAND.includes(p) : !!m || BY_HAND.includes(p);
  if (!ok) { bad++; console.error(`${name}: the page says ${status}, the app says ${m || 'unknown'}${tested.includes(m) ? ' (Tested)' : ''}`); }
}
console.log(`${n} names checked, ${bad} out of step`); process.exitCode = bad ? 1 : 0;
