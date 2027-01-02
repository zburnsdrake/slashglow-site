#!/usr/bin/env node
// Puts the page's name on every Google Play button, so Play Console can count which pages lead people to the app.
//   node scripts/tag-play-links.mjs          writes the tags
//   node scripts/tag-play-links.mjs --check  only checks them (run it after adding a page or a button)
// Rules (Zach, Dec 30): a tag names a page, never a person. The same for everyone who taps it, nothing random, no ids.
// The app must never read it (no Install Referrer library). capture.html and stats.html stay untagged, and so do the links
// in the home page's JSON-LD, which are for search engines. open.html says only "shared-plan" or "shared-look", never what's in
// the link, and still has no visitor counter (Zach, Dec 30). "Open in /Glow" falls back to the same tagged link (assets/planlink.js).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';

const APP = 'https://play.google.com/store/apps/details?id=com.orxstrategy.glow';
// source: the kind of page (Play lumps small numbers into "Other", so kinds show up sooner than single pages)
const KIND = {
  'site-main': ['index', 'community', 'testing'],
  'site-places': ['cars', 'media-center', 'holiday', 'build-media-center'],
  'site-planner': ['plan'],
  'site-fixes': ['which-app', 'led-lamp', 'lotus-lantern', 'duoco-stripx', 'led-hue', 'banlanx', 'aurelux', 'led-strip-problems'],
  'site-shared': ['open'],   // shared links; assets/open.js turns shared-plan into shared-look for a look
  'site-guides': ['music-lights', 'music-lights-privacy', 'rgb-vs-rgbic'],
};
const UNTAGGED = ['capture', 'stats'], NAME = { index: 'home', open: 'shared-plan' };
const root = new URL('..', import.meta.url).pathname;
const files = [...readdirSync(root), ...readdirSync(root + 'builds').map(f => 'builds/' + f)].filter(f => f.endsWith('.html'));
const check = process.argv.includes('--check');
let links = 0, wrong = 0;
for (const f of files) {
  const page = (f.startsWith('builds/') ? 'build-' : '') + basename(f, '.html');
  const src = readFileSync(root + f, 'utf8');
  if (!src.includes(APP)) continue;
  const kind = Object.keys(KIND).find(k => KIND[k].includes(page));
  if (!kind && !UNTAGGED.includes(page)) { console.error(`${f}: has a Play link but no kind. Add it to KIND in this script.`); wrong++; continue; }
  // Play's own docs show both ways of writing it, so the link carries both, always with the same two values
  const name = NAME[page] || page;
  const want = kind ? `${APP}&amp;utm_source=${kind}&amp;utm_campaign=${name}&amp;referrer=utm_source%3D${kind}%26utm_campaign%3D${name}` : APP;
  let n = 0;
  const out = src.replace(/href="https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.orxstrategy\.glow[^"]*"/g, old => { n++; if (old !== `href="${want}"`) wrong += check ? 1 : 0; return `href="${want}"`; });
  links += n;
  if (!check && out !== src) writeFileSync(root + f, out);
  console.log(`${f}: ${n} ${kind ? `${kind} / ${name}` : 'left untagged'}`);
}
console.log(`${links} links, ${wrong} wrong`);
process.exit(wrong ? 1 : 0);
