// Controller capture helper (capture.html). Stores only in this browser; nothing is sent anywhere.
{
const SETUP = [
  ['Close /Glow on every phone near the lights', 'Settings → Apps → /Glow → Force stop, and on any hub phone. Otherwise /Glow can grab the controller mid-capture.'],
  ['Developer options are on', 'Settings → About phone → tap Build number 7 times.'],
  ['Bluetooth HCI snoop log set to Enabled', 'Developer options → Enable Bluetooth HCI snoop log → Enabled (not Filtered).'],
  ['Bluetooth switched off, then on', 'This starts the log fresh. Turn off headphones and other Bluetooth gear if you can: a smaller log is quicker to read and holds less of yours.'],
  ['The controller is powered and the phone is near it', ''],
];
const WRAP = [
  ['Take a bug report', 'Developer options → Take bug report → Full report. It takes a few minutes; a notification says when it is ready.'],
  ['Send only the Bluetooth log, if you can', 'The bug report holds a lot of personal data from your phone. If Files by Google is in the share list, save the report there, open it, tap Extract, and send just FS → data → misc → bluetooth → logs → btsnoop_hci.log. If that does not work, send the whole report: only the Bluetooth traffic to this controller is read, then every copy is deleted.'],
  ['Email it with the step list to community@slashglow.com', 'Paste the step list below into the email.'],
  ['Set the snoop log back to Disabled', 'Developer options → Enable Bluetooth HCI snoop log → Disabled.'],
  ['Delete the bug report once you hear it arrived', ''],
];
const A = ['car','rgb','pixel','string'];
const STEPS = [
  ['Connect to the controller in its own app', A],
  ['Power off', A], ['Power on', A],
  ['Solid red', A], ['Solid green', A], ['Solid blue', A],
  ['White', A, "The app's white button if it has one; otherwise full white."],
  ['Brightness all the way down', A], ['Brightness all the way up', A],
  ['Open the strip settings and note the LED count, chip type and color order', ['pixel'], "Don't change the chip type."],
  ['Change the LED count by one, then back', ['pixel']],
  ['Paint the first LED red', ['pixel']], ['Paint the last LED blue', ['pixel']],
  ['Paint one LED in the middle green', ['pixel'], 'Note which one.'],
  ['Paint the first group red', ['string']], ['Paint the last group blue', ['string']],
  ['Paint one group in the middle green', ['string'], 'Note which one.'],
  ['Paint a single bulb, if the app allows it', ['string'], 'Note which one.'],
  ['Apply a static multi-color pattern or gradient', ['pixel','string']],
  ['Change the brightness while the pattern shows', ['pixel','string']],
  ['Set one zone red and another blue', ['car'], 'If the kit has zones (dash, footwells, doors). Note which is which.'],
  ['Change a welcome, door or power-on setting, then set it back', ['car'], 'Only if the app has one.'],
  ['Music mode on with a song playing, then off', A, "The app's own music or mic mode."],
  ['Start a built-in effect', A, 'Note its name or number.'],
  ['Start a second effect', A, 'Note it.'],
  ['Change the effect speed once', A],
  ['Set a solid color you will remember, then power off', A, 'Note the color.'],
  ['Power on', A, 'Note whether the color came back.'],
  ['Close the app', A, 'Settings → Apps → that app → Force stop. That ends the capture.'],
];
const KEY = 'glowCapture.v1', $ = id => document.getElementById(id);
let S = {d:{name:'',app:'',kind:'car',count:''}, setup:[], wrap:[], done:[], waitUntil:0};
try{ const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if(v && v.d && Array.isArray(v.done)) S = Object.assign(S, v); }catch(e){}
const save = () => { try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const steps = () => STEPS.filter(s => s[1].includes(S.d.kind));
const pos = () => S.done.filter(x => !x.extra).length;
const el = t => { const s0 = S.done.find(x => !x.skip)?.t; if(!s0) return ''; const v = Math.max(0, Math.round((t - s0) / 1000)); return `+${Math.floor(v / 60)}:${String(v % 60).padStart(2,'0')}`; };
const hms = t => new Date(t).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false});
function checks(el, list, arr, key){
  el.innerHTML = list.map(([t, h], i) => `<li><label><input type="checkbox" data-k="${key}" data-i="${i}" ${arr[i] ? 'checked' : ''}><span>${esc(t)}${h ? `<small>${esc(h)}</small>` : ''}</span></label></li>`).join('');
}
function draw(){
  const st = steps(), i = pos(), cur = st[i];
  $('bar').style.width = Math.round(i / st.length * 100) + '%';
  $('num').textContent = cur ? `Step ${i + 1} of ${st.length}` : `All ${st.length} steps recorded`;
  $('now').textContent = cur ? cur[0] : 'Done. Take the bug report next (section 4).';
  $('hint').textContent = cur && cur[2] ? cur[2] : '';
  $('done').disabled = $('skip').disabled = !cur;
  $('back').disabled = !S.done.length;
  $('log').innerHTML = S.done.map((d, n) => `<li><time>${d.skip ? '' : hms(d.t)}</time><span class="${d.skip ? 'sk' : ''}">${d.extra ? '•' : (S.done.slice(0, n + 1).filter(x => !x.extra).length + '.')} ${esc(d.step)}${d.skip ? ' (skipped)' : ''}${d.note ? `<em>${esc(d.note)}</em>` : ''}</span></li>`).join('');
  out(); tick();
}
function out(){
  const d = S.d, off = -new Date().getTimezoneOffset(), tz = `UTC${off >= 0 ? '+' : '-'}${String(Math.floor(Math.abs(off) / 60)).padStart(2,'0')}:${String(Math.abs(off) % 60).padStart(2,'0')}`;
  const kind = $('dKind').selectedOptions[0]?.textContent || d.kind;
  const lines = [`/Glow controller capture`, `Controller: ${d.name || '?'}  ·  App: ${d.app || '?'}  ·  ${kind}${d.count ? '  ·  ' + d.count : ''}`,
    `Phone clock ${tz}${S.done[0] ? ', ' + new Date(S.done[0].t).toLocaleDateString() : ''}`, '',
    ...S.done.map((x, n) => `${x.skip ? '  --    ' : hms(x.t)}  ${x.skip ? '      ' : el(x.t).padEnd(6)}  ${x.extra ? '•' : S.done.slice(0, n + 1).filter(y => !y.extra).length + '.'} ${x.step}${x.skip ? ' (skipped)' : ''}${x.note ? ' — ' + x.note : ''}`)];
  $('out').textContent = lines.join('\n');
}
let timer = null;
function tick(){
  clearTimeout(timer); const left = Math.ceil((S.waitUntil - Date.now()) / 1000), cur = steps()[pos()];
  $('clock').textContent = el(Date.now()) ? `Running ${el(Date.now()).slice(1)}` : '';
  if(left > 0 && cur){ $('wait').textContent = `Wait ${left} s before the next step`; $('done').disabled = $('skip').disabled = true; }
  else { $('wait').textContent = cur && S.done.length ? 'Go ahead' : ''; if(cur){ $('done').disabled = $('skip').disabled = false; } }
  if(S.done.length) timer = setTimeout(tick, 500);
}
function mark(skip){
  const cur = steps()[pos()]; if(!cur) return;
  S.done.push({step: cur[0], t: Date.now(), note: $('note').value.trim(), skip});
  $('note').value = ''; S.waitUntil = skip ? 0 : Date.now() + 10000; save(); draw();
}
$('done').onclick = () => mark(false);
$('skip').onclick = () => mark(true);
$('extra').onclick = () => { const n = $('note').value.trim(); if(!n){ $('note').focus(); $('note').placeholder = 'Type what you just did, then tap Log it'; return; }
  S.done.push({step: n, t: Date.now(), note: '', skip: false, extra: true}); $('note').value = ''; S.waitUntil = Date.now() + 10000; save(); draw(); };
$('back').onclick = () => { const x = S.done.pop(); if(x) $('note').value = x.note || ''; S.waitUntil = 0; save(); draw(); };
for(const [id, k] of [['dName','name'],['dApp','app'],['dKind','kind'],['dCount','count']]){
  $(id).value = S.d[k] || (k === 'kind' ? 'car' : '');
  $(id).addEventListener(id === 'dKind' ? 'change' : 'input', e => {
    if(k === 'kind' && S.done.length && e.target.value !== S.d.kind){ e.target.value = S.d.kind; $('sure').innerHTML = '<span class="fine">Start a new capture to change what it lights.</span>'; return; }
    S.d[k] = e.target.value; save(); k === 'kind' ? draw() : out(); });
}
document.addEventListener('change', e => { const k = e.target.dataset?.k; if(!k) return; S[k][+e.target.dataset.i] = e.target.checked; save(); });
$('copy').onclick = async () => { const t = $('out').textContent;
  try{ await navigator.clipboard.writeText(t); $('copied').textContent = 'Copied'; }
  catch(e){ const r = document.createRange(); r.selectNodeContents($('out')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); $('copied').textContent = 'Selected: copy it from the menu'; } };
$('reset').onclick = () => { $('sure').innerHTML = '<button id="yes">Clear this capture</button> <span class="fine">The steps and checks above are cleared.</span>';
  $('yes').onclick = () => { S = {d:{name:'',app:'',kind:'car',count:''}, setup:[], wrap:[], done:[], waitUntil:0}; save();
    ['dName','dApp','dCount'].forEach(id => $(id).value = ''); mail(); $('dKind').value = 'car'; $('sure').innerHTML = ''; checks($('setup'), SETUP, S.setup, 'setup'); checks($('wrap'), WRAP, S.wrap, 'wrap'); draw(); }; };
// The app's "Help add this controller" opens this page with the model name and what it lights filled in
try{ const q = new URLSearchParams(location.search), n = (q.get('name') || '').slice(0, 40), k = q.get('kind');
  if(!S.done.length && (n || A.includes(k))){ if(n) S.d.name = n; if(A.includes(k)) S.d.kind = k; save(); $('dName').value = S.d.name; $('dKind').value = S.d.kind; } }catch(e){}
const mail = () => { $('mail').href = 'mailto:community@slashglow.com?subject=' + encodeURIComponent('Controller capture: ' + (S.d.name || 'new controller')); };
$('dName').addEventListener('input', mail); mail();
checks($('setup'), SETUP, S.setup, 'setup'); checks($('wrap'), WRAP, S.wrap, 'wrap'); draw();
}
