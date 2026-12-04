#!/usr/bin/env node
// Publishes a CHECKED community share (from scripts/check-share.mjs, in ./checked/) to the gallery on community.html.
// Each item becomes its own card: a one-item share file in community/<id>.json (for download) and an entry in
// community/index.json with what the card shows and an "Open in /Glow" link that carries the share in its #fragment.
// Only checked copies are published, and a credit name only when the person asked for one.
// Usage:
//   node scripts/publish-share.mjs checked/<file>.json [--credit "Name"] [--place car] [--desc "One line"] [--only "Item name"]
//   node scripts/publish-share.mjs --remove <id>        (takedown: removes the card and its file)
import { readFileSync, writeFileSync, mkdirSync, existsSync, unlinkSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';
import crypto from 'node:crypto';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(root, 'community'), INDEX = join(DIR, 'index.json');
const PLACES = ['car', 'home', 'entertainment', 'holiday', 'cabinets', 'display', 'mancave', 'storefront', 'restaurant'];
const MAX_LINK = 8000; // characters of packed share the app accepts from a link
const HEX = /^#[0-9a-f]{6}$/i;

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };
const clean = (s, n) => String(s ?? '').normalize('NFKC').replace(/[^\p{L}\p{N} .,'’&()+:!?#\/-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n);
const index = existsSync(INDEX) ? JSON.parse(readFileSync(INDEX, 'utf8')) : { v: 1, updated: '', items: [] };
const save = () => { index.updated = new Date().toISOString().slice(0, 10); mkdirSync(DIR, { recursive: true }); writeFileSync(INDEX, JSON.stringify(index, null, 1) + '\n'); };

if (opt('remove')) {
  const id = opt('remove');
  const before = index.items.length; index.items = index.items.filter(x => x.id !== id);
  const f = join(DIR, id + '.json'); if (/^[a-z0-9-]{3,60}$/.test(id) && existsSync(f)) unlinkSync(f);
  save(); console.log(before === index.items.length ? `No card with id ${id}.` : `Removed ${id}.`); process.exit(0);
}

const path = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
if (!path || !resolve(path).startsWith(join(root, 'checked'))) { console.error('Publish only checked copies: node scripts/publish-share.mjs checked/<file>.json'); process.exit(2); }
const f = JSON.parse(readFileSync(path, 'utf8'));
if (f.glowShare !== 2 || !Array.isArray(f.items)) { console.error('Not a checked share file (run scripts/check-share.mjs first).'); process.exit(2); }

const place = opt('place') || f.place;
if (!PLACES.includes(place)) { console.error(`No place tag. Add --place with one of: ${PLACES.join(', ')}`); process.exit(2); }
const credit = clean(opt('credit'), 30);
const only = opt('only');

// What a card shows: a few colors and one line
function colorsOf(it) {
  const pick = a => (Array.isArray(a) ? a : []).filter(c => HEX.test(c)).slice(0, 5);
  if (it.kind === 'look') return pick(it.item.colors);
  if (it.kind === 'movie') return pick(['quiet', 'talk', 'loud'].flatMap(k => it.item.moods?.[k]?.colors?.slice(0, 2) || []));
  return [];
}
function lineOf(it) {
  if (it.kind === 'rig') { const on = Object.entries(it.item.pedals || {}).filter(([, p]) => p?.on).map(([k]) => k[0].toUpperCase() + k.slice(1));
    return on.length ? `A pedal rig: ${on.join(' → ')}.` : 'A pedal rig.'; }
  if (it.kind === 'movie') return 'Movie mode: quiet, dialogue and loud moods with a flash on sudden hits.';
  const e = String(it.item.effect || 'solid').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase(), n = colorsOf(it).length;
  return `${e[0].toUpperCase() + e.slice(1)} look${n ? ` in ${n} color${n === 1 ? '' : 's'}` : ''}${it.item.react ? ', moves with the music' : ''}.`;
}
// The share packed for a link: "1" + base64url(deflate-raw(JSON)), the same scheme as plan links
const pack = obj => '1' + deflateRawSync(Buffer.from(JSON.stringify(obj))).toString('base64url');
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'share';

mkdirSync(DIR, { recursive: true });
let n = 0;
for (const it of f.items) {
  if (only && it.name !== only) continue;
  const one = { glowShare: 2, made: f.made, place, ...(f.gear ? { gear: f.gear } : {}), items: [it] };
  const hash = crypto.createHash('sha256').update(JSON.stringify(it.item)).digest('hex').slice(0, 6);
  const id = `${slug(it.name)}-${hash}`;
  if (index.items.some(x => x.id === id)) { console.log(`  already published: ${it.name} (${id})`); continue; }
  const packed = pack(one);
  writeFileSync(join(DIR, id + '.json'), JSON.stringify(one, null, 1) + '\n');
  index.items.unshift({ id, name: it.name, kind: it.kind, place, pro: (it.pro || []).length > 0, colors: colorsOf(it),
    desc: clean(opt('desc'), 140) || lineOf(it), ...(f.gear ? { gear: f.gear } : {}), ...(credit ? { credit } : {}),
    made: f.made, file: `community/${id}.json`, ...(packed.length <= MAX_LINK ? { link: packed } : {}) });
  console.log(`  published: ${it.kind} “${it.name}” → ${id}${packed.length <= MAX_LINK ? '' : ' (download only: too big for a link)'}`);
  n++;
}
mkdirSync(DIR, { recursive: true });
save();
console.log(`${n} card${n === 1 ? '' : 's'} added. Commit community/ to put them live.`);
