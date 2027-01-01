// Interactive parts of community.html (runs on assets/dc-lite.js)
// Starter looks are built into /Glow. Community shares come from community/index.json, written by
// scripts/publish-share.mjs from checked copies only. Everything is shown as text; nothing from a share runs here.
class Component extends DCLogic {
constructor(props){ super(props); this.state = { loc: 'all', kind: 'all', shared: [], catalog: [] }; this.load(); }
async load(){
  const get = async u => { try { const r = await fetch(u, { cache: 'no-cache' }); return r.ok ? await r.json() : null; } catch { return null; } };
  const [ix, cat] = await Promise.all([get('community/index.json'), get('catalog.json')]);
  this.setState({ shared: Array.isArray(ix?.items) ? ix.items : [], catalog: Array.isArray(cat?.items) ? cat.items : [] });
}
renderVals(){
  const accent = this.props.accent ?? '#8ea6ff';
  const TAG = document.body.dataset.amazonTag || '';
  const LOCS = [['all','All places'],['car','Cars & trucks'],['home','Home'],['ent','Entertainment center'],['holiday','Holiday'],['cab','Cabinets & shelves'],['display','Display cases'],['bar','Man cave & bar'],['store','Storefronts'],['rest','Restaurants']];
  const PLACE = { car:'car', home:'home', entertainment:'ent', holiday:'holiday', cabinets:'cab', display:'display', mancave:'bar', storefront:'store', restaurant:'rest' };
  const KINDS = [['all','Everything'],['Look','Looks'],['Rig','Rigs'],['Movie look','Movie looks'],['Scene','Scenes']];
  const KIND = { look:'Look', rig:'Rig', movie:'Movie look' };
  // Controller models as the app names them, and which catalog controllers each covers
  const MODEL = { 'LEDDMX':['LEDDMX-00 / 01 / 03',/^LEDDMX-0[013]/], 'LEDDMX-S':['LEDDMX-02 / 04',/^LEDDMX-0[24]/], 'LEDCAR-00':['LEDCAR-00',/^LEDCAR/], 'LEDCAR-01':['LEDCAR-01',/^LEDCAR/],
    'LEDCAR-02':['LEDCAR-02',/^LEDCAR/], 'LEDBLE':['LEDBLE',/^LEDBLE/], 'LEDLIGHT':['LEDLIGHT / LEDSTAGE',/^LED(LIGHT|STAGE)/], 'ELK-BLEDOM':['ELK-BLEDOM',/^(ELK|MELK)-BLEDOM/], 'MELK':['MELK-xx10',/^MELK-O[A-Z]1/], 'MELK2':['MELK-OA21 / OC21 / OF21',/^MELK-O[A-Z]2/],
    'ELK-BLEDOB':['ELK-BLEDOB',/^ELK-BLEDOB/], 'SP110E':['SP110E',/^SP110E$/], 'SP61x':['SP611E / SP617E / SP620E / SP621E',/^SP6(11|17|20|21)E$/], 'SP6xx':['SP63xE / SP64xE',/^SP6[34]\dE$/], 'IOTBT':['IOTBT (Aurelux)',/^IOTBT/] };
  const starter = '/Glow starter';
  const STARTERS = [
    {name:'Flame Top', kind:'Look', loc:'bar', pro:true, desc:'A slow ember drift that flares with the music.', c:['#ff5a14','#ffb03a','#ff5a14']},
    {name:'Doom', kind:'Rig', loc:'bar', pro:true, desc:'Fuzz into a rotary: heavy hits that spin.', c:['#ff0080','#ffee00','#00e5ff']},
    {name:'Great Gig', kind:'Rig', loc:'ent', pro:true, desc:'Phaser, echo and a long verb tail for big, slow songs.', c:['#5a10ff','#60f0ff']},
    {name:'Party', kind:'Look', loc:'ent', pro:false, desc:'Four colors that jump on every beat.', c:['#ff0080','#00e5ff','#8000ff','#ffee00']},
    {name:'Aurora drift', kind:'Look', loc:'home', pro:false, desc:'Teal that wanders in hue with soft, random swells.', c:['#00d0a0','#00a0d0','#30f0b0']},
    {name:'Slow sunrise', kind:'Scene', loc:'home', pro:false, desc:'Welcome: a warm fade up from nothing.', c:['#1a0a00','#ff7a3d','#ffd090']},
    {name:'Rainbow bursts', kind:'Look', loc:'holiday', pro:false, desc:'A new hue with every burst.', c:['#ff0000','#ffee00','#00ff40','#0030ff','#c000ff']},
    {name:'Heartbeat', kind:'Look', loc:'display', pro:false, desc:'A slow double pulse that draws the eye.', c:['#3a0010','#ff1040','#3a0010']},
    {name:'Violet run + breathe', kind:'Look', loc:'store', pro:false, desc:'A chase down the strip with a slow breathe on top.', c:['#2a1050','#c890ff','#2a1050']},
    {name:'Beacon', kind:'Scene', loc:'store', pro:false, desc:'Welcome: bright pulses that call attention, then settle.', c:['#ffffff','#5ad1ff','#0b0d12']},
    {name:'Sunset', kind:'Look', loc:'rest', pro:false, desc:'Amber easing to rose: warm and low for dinner.', c:['#ffb060','#ff6a3d','#c03070']},
    {name:'Night drive', kind:'Look', loc:'car', pro:false, desc:'A dim, steady violet that stays out of your eyes.', c:['#1a0a40','#5a30c0','#1a0a40']},
    {name:'Time traveler', kind:'Look', loc:'car', pro:false, desc:'Blue to white with a materialize welcome.', c:['#0040ff','#00e5ff','#e6fbff']},
    {name:'Ignite', kind:'Scene', loc:'car', pro:false, desc:'Welcome: a quick bright flare that settles into your look.', c:['#ff5a14','#ffffff','#ff5a14']},
  ].map(it => ({ ...it, builtin: true, by: starter }));

  // What a community card shows about the setup it was made on, with catalog parts that match
  const partsOf = gear => (gear?.controllers || []).map(c => {
    if (c.model === 'other') return { label: `${c.n}× ${c.family || 'Another controller'}`, badge: 'Not tested yet', badgeBg: '#8b93a7', href: '', linkText: '' };
    const [label, re] = MODEL[c.model] || [c.model, null];
    const hit = re && this.state.catalog.find(p => (p.kind === 'controller' || p.kind === 'kit') && p.controller && re.test(p.controller));
    const tested = hit?.status === 'tested';
    const href = hit && TAG && hit.amazon ? `https://www.amazon.com/dp/${encodeURIComponent(hit.amazon)}?tag=${encodeURIComponent(TAG)}` : hit?.store?.url || '';
    return { label: `${c.n}× ${label}`, badge: tested ? 'Tested' : 'Works with /Glow', badgeBg: tested ? '#3ad07a' : '#8ea6ff', href, linkText: href ? 'Buy (paid link)' : '' };
  });
  const SHARED = this.state.shared.filter(x => x && KIND[x.kind] && PLACE[x.place] && typeof x.name === 'string').map(x => {
    const c = (Array.isArray(x.colors) ? x.colors : []).filter(v => /^#[0-9a-f]{6}$/i.test(v));
    const z = x.gear?.zones;
    return { name: x.name, kind: KIND[x.kind], loc: PLACE[x.place], pro: !!x.pro, desc: x.desc || '', c: c.length ? c : ['#8ea6ff', '#5a10ff'],
      by: x.credit ? `Shared by ${x.credit}` : 'Community share', shared: true,
      open: typeof x.link === 'string' && /^[01][A-Za-z0-9_-]+$/.test(x.link) ? `open.html#s=${x.link}` : '',
      file: typeof x.file === 'string' && /^community\/[a-z0-9-]+\.json$/.test(x.file) ? x.file : '',
      hasGear: !!(z && x.gear?.controllers?.length), gearLine: z ? `Made on ${z} zone${z === 1 ? '' : 's'}:` : '', parts: partsOf(x.gear) };
  });
  const ITEMS = SHARED.concat(STARTERS);
  const locName = id => (LOCS.find(l => l[0] === id) || [id, id])[1];
  const inKind = it => this.state.kind === 'all' || it.kind === this.state.kind;
  const shown = ITEMS.filter(it => (this.state.loc === 'all' || it.loc === this.state.loc) && inKind(it)).map(it => ({
    name: it.name, kind: it.kind, loc: locName(it.loc), pro: it.pro, desc: it.desc, by: it.by,
    builtin: !!it.builtin, shared: !!it.shared, open: it.open || '', file: it.file || '', hasGear: !!it.hasGear, gearLine: it.gearLine || '', parts: it.parts || [],
    bar: `linear-gradient(90deg, ${it.c.join(', ')})`, glow: it.c[Math.floor(it.c.length / 2)] }));
  const locs = LOCS.map(([id, label]) => { const sel = this.state.loc === id, n = ITEMS.filter(it => (id === 'all' || it.loc === id) && inKind(it)).length;
    return { label, n: String(n), pressed: sel ? 'true' : 'false', bg: sel ? accent : '#151922', fg: sel ? '#0b0d12' : '#c3cada', border: sel ? accent : '#2a3142', pick: () => this.setState({ loc: id }) }; });
  const kinds = KINDS.filter(([id]) => id === 'all' || ITEMS.some(it => it.kind === id)).map(([id, label]) => { const sel = this.state.kind === id;
    return { label, pressed: sel ? 'true' : 'false', bg: sel ? '#2a3142' : 'transparent', fg: sel ? '#f2f4f8' : '#a3abbd', pick: () => this.setState({ kind: id }) }; });
  const where = this.state.loc === 'all' ? 'every kind of place' : locName(this.state.loc);
  return {
    accent, locs, kinds, shown,
    hasItems: shown.length > 0, empty: shown.length === 0,
    countLine: `${shown.length} share${shown.length === 1 ? '' : 's'} for ${where}`,
    emptyTitle: `Nothing shared for ${where} yet.`,
  };
}
}
DC.mount(Component, {"accent": "#8ea6ff"});
