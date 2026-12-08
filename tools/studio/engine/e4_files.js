
// ================================================================ SOURCES ==
// Where scenes come from. A relay started with --scenes <folder> (the owner's way): it lists the scenes, serves their
// files, saves layouts and tells the page when a file changes (/api/scenes/watch). Else a plain folder that
// tools/studio/scan.mjs described (index.json, and files.json in each scene), read only: &scenes=<folder> in the link, or
// a folder named scenes next to the app. With the relay's password every call carries it: JSON and sounds as a header,
// the loaders' files as ?token= (their only way); a refused one goes to the shell (HOST.collab.relaySaw), which asks for
// the password where it always does (the Shared dialog, the menu's Circles tab).
const HP0 = new URLSearchParams(location.hash.slice(1));
// a link's folder of scenes: a relative path only (no //, no .., no scheme), else none
const okFolder = s => { s = String(s || '').trim().replace(/\/+$/, ''); return s && s.length < 200 && !/^\//.test(s) && !/\/\//.test(s) && !/(^|\/)\.\.(\/|$)/.test(s) && !/[:\\?#%]/.test(s) ? s : ''; };
const OPT = {
  visit: HP0.has('visit'), edit: HP0.has('edit'), scene: HP0.get('scene') || '', scenes: okFolder(HP0.get('scenes')),
  examples: okFolder(HP0.get('examples')) || 'examples',   // (the scenes that ship with the app, v137: e7g_examples.js)
  maxtex: clamp(Math.round(+HP0.get('maxtex') || 4096), 512, 8192),
  maxtexSet: HP0.has('maxtex'),   // (given: KTX2 textures are held to it too, else only to what the GPU takes: e5_models.js)
};
const okScene = s => typeof s === 'string' && /^[A-Za-z0-9_][A-Za-z0-9 _.-]{0,63}$/.test(s);
// (a scene the studio lists: not the developer logbook's folder logbook, which logbook.html reads and no scene opens; left
// out where the listing is read, so the scene picker, Upload's and From another scene's lists and Add here never offer it)
const listedScene = s => s && okScene(s.name) && s.name !== 'logbook';
const okFile = s => typeof s === 'string' && s.length > 0 && s.length <= 200 && !/(^|\/)\.\.(\/|$)/.test(s) && !/^\//.test(s) && !/[\\\0]/.test(s);
const extOf = p => (/\.([^./\\]+)$/.exec(String(p)) || ['', ''])[1].toLowerCase();
const baseName = p => String(p).split(/[\\/]/).pop();
const stem = p => baseName(p).replace(/\.[^.]*$/, '');
// a prefab of the scene (prefabs/<name>.json: e6zq_prefab.js; the relay's rule, relay/scenes.mjs isPrefab)
const isPfPath = p => typeof p === 'string' && /^prefabs\/[^/]+\.json$/.test(p) && p.length > 13 && !/^prefabs\/\./.test(p);
const KINDS_EXT = { model: ['glb', 'gltf', 'fbx', 'obj', 'ply', 'stl'], audio: ['mp3', 'ogg', 'oga', 'wav', 'm4a', 'aac', 'flac', 'opus', 'webm'], image: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'tga', 'bmp', 'tif', 'tiff', 'psd', 'psb', 'dds', 'avif'], data: ['bin'], video: ['mp4', 'm4v', 'mov', 'mkv'] };
const kindOf = p => { const e = extOf(p); for (const k in KINDS_EXT) if (KINDS_EXT[k].includes(e)) return k; return 'other'; };
// timers that die with the studio (dispose clears them: a late one must not write into the next story's panes)
const TIMERS = new Set();
const later = (fn, ms) => { const t = setTimeout(() => { TIMERS.delete(t); if (!GL.gone) fn(); }, ms); TIMERS.add(t); return t; };
const unlater = t => { if (t) { clearTimeout(t); TIMERS.delete(t); } };
// the headset bench's dry run (bench.js, v241; tools/bench/SPEC.md 19): while a bench job runs nothing is written, neither to
// the relay (every write passes call or upPost) nor to this device's storage (store.set: a draft, Edit's own switch, the
// last scene); refused here, said on the console as 'bench: not saved'
const benchDry = () => { try { return !!(HOST.bench && HOST.bench.dry && HOST.bench.dry()); } catch (e) { return false; } };
const dryNote = what => { try { console.log('bench: not saved (' + what + ')'); } catch (e) { /* no console */ } };
const DRY_ERR = () => Object.assign(new Error('bench: not saved'), { status: 0, dry: true });
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { pC('store writes (localStorage)'); if (benchDry()) { dryNote(String(k).slice(0, 60)); return; } try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } } };

const SRC = { kind: '', base: '', token: '', folder: '', dflt: false, state: 'looking', note: '', scenes: [], save: false, upload: false, ffmpeg: false, maxUpload: 0, es: null, gen: 0, retry: 0, noScenes: false, held: false, seen: null };
// kind: 'relay' or 'folder'; state: 'looking', 'ok', 'auth' (the relay wants its password), 'none' (no relay and no
// folder of scenes), 'error'. held: the relay refused the password this page has (or none): nothing more is asked of it
// until the shell holds another one (every wrong one counts on the relay: 20 in a minute shut this address out)
const srcKey = () => (SRC.kind === 'relay' ? SRC.base : SRC.kind === 'folder' ? 'folder:' + SRC.folder : '');
const encPath = p => String(p).split('/').map(encodeURIComponent).join('/');
const sceneUrl = name => (SRC.kind === 'relay' ? `${SRC.base}/scenes/${encodeURIComponent(name)}/` : `${SRC.folder}/${encodeURIComponent(name)}/`);
// a file of the open scene: its address with its version (its time: a changed file is a new address, so no cache
// keeps the old one), and for the loaders and sound elements (which send no header) the relay's password; a file in R2
// by its own signed link, which needs none (e7c_direct.js: links about to lapse are read again), and one without a link
// there by an address with the password (its redirect to the bucket would lose a header)
function fileUrl(p, loader) {
  const f = STU.fileMap.get(p), q = [];
  if (f && f.url) { if (linksOld()) linksFresh(); return f.url; }
  if (SRC.kind === 'relay' && SRC.token && (loader || SRC.linkTtl > 0)) q.push('token=' + encodeURIComponent(SRC.token));
  if (f && f.at) q.push('v=' + f.at);
  return sceneUrl(STU.scene) + encPath(p) + (q.length ? '?' + q.join('&') : '');
}
const AUTH_NOTE = 'This relay needs its password: enter it under Shared (or in the menu\'s Circles tab).';
// tell the shell what the relay answered (a 401 brings up its password prompts; an answer with the password accepted
// keeps it): the password the call carried ('' none) and its JSON, when it had any
const saw = (status, sent, j) => { try { if (SRC.kind === 'relay' && HOST.collab && HOST.collab.relaySaw) HOST.collab.relaySaw(SRC.base, status, sent || '', j || null); } catch (e) { /* an older shell */ } };
// a call: the relay's password as a header (never in the address), the error's status kept. Once the relay has refused
// the password (or its lack), no call goes to it until the shell holds another (authHold, authStep): the first 401 goes
// to the shell, which asks for it where it always does
const AUTH_ERR = () => Object.assign(new Error(AUTH_NOTE), { status: 401 });
async function call(url, o = {}) {
  if (o.method && o.method !== 'GET' && o.method !== 'HEAD' && benchDry()) { dryNote(o.method + ' ' + String(url).replace(/\?.*$/, '').slice(-80)); throw DRY_ERR(); }
  const relay = SRC.kind === 'relay' && url.startsWith(SRC.base), headers = Object.assign({}, o.headers || {});
  if (relay && SRC.held) throw AUTH_ERR();
  if (relay && SRC.token && !/[?&]token=/.test(url)) headers.Authorization = 'Bearer ' + SRC.token;   // (a file carries it in its address)
  // (R2: a file's signed link, read again first when it may have lapsed, and once more after the bucket refused it)
  const signed = !relay && SRC.linkTtl > 0 && (STU.files.some(f => f.url === url) || [...PV.files.values()].some(f => f.url === url));
  if (signed && !o.again && linksOld()) { const nu = await linksAgain(url); if (nu) return call(nu, Object.assign({}, o, { again: true })); }
  let r;
  try { r = await fetch(url, { method: o.method || 'GET', headers, body: o.body, cache: o.cache || 'no-store', signal: o.signal }); } catch (e) {
    if (o.signal && o.signal.aborted) throw Object.assign(new Error('cancelled'), { status: 0, aborted: true });   // (o.signal: an upload's Cancel)
    if (signed && !o.again) { const nu = await linksAgain(url); if (nu) return call(nu, Object.assign({}, o, { again: true })); }
    throw Object.assign(new Error(signed ? 'the scenes\' storage could not be reached (if it goes on: is the bucket\'s CORS rule in place? The relay\'s start log says)' : 'could not be reached'), { status: 0 });
  }
  if (!r.ok && signed && !o.again && r.status === 403) { const nu = await linksAgain(url); if (nu) return call(nu, Object.assign({}, o, { again: true })); }
  if (!r.ok) {
    let j = null;
    try { j = await r.json(); } catch (e) { /* not JSON */ }
    if (relay && r.status === 401) { if (!SRC.held) { saw(401, SRC.token, j); authHold(); } throw AUTH_ERR(); }
    if (relay) saw(r.status, SRC.token, j);
    throw Object.assign(new Error((j && j.error) || 'HTTP ' + r.status), { status: r.status });
  }
  if (relay) saw(r.status, SRC.token);
  return r;
}
// the relay refused this page's password: held (every call refused here, the panes say so) until the shell holds
// another one for it, looked at every 2 s (the same one twice in a row: one the shell is still checking is not taken,
// so a wrong one typed is not sent twice); then the scenes are listed again and what the refusal stopped is fetched again
function authHold() {
  if (SRC.held) return;
  SRC.held = true; SRC.state = 'auth'; SRC.note = AUTH_NOTE; SRC.seen = null;
  if (STU.scene && STU.listing !== 'ok') { STU.listing = 'auth'; STU.note = AUTH_NOTE; }
  unlater(SRC.retry); SRC.retry = later(authStep, 2000);
  dirty(true);
}
async function authStep() {
  SRC.retry = 0;
  if (!SRC.held || GL.gone) return;
  let r = null;
  try { r = HOST.collab && HOST.collab.relayFind ? await HOST.collab.relayFind() : null; } catch (e) { r = null; }
  if (!SRC.held || GL.gone) return;
  const t = r && r.base ? r.token || '' : null;
  if (t !== null && t !== SRC.token && t === SRC.seen) { SRC.held = false; findSource(); return; }
  SRC.seen = t;
  SRC.retry = later(authStep, 2000);
}
// once the relay takes the password: the models and sounds a refusal stopped are fetched again
function authAgain() {
  for (const E of LIB.values()) if (E.auth && E.users.size) { E.auth = false; libLoad(E); }
  for (const F of SND.values()) if (F.auth) { F.auth = false; sndFetch(F); }
}
const getJSON = async (url, o) => (await call(url, o)).json();
// the bytes of a file, with its progress (n bytes so far)
async function getBytes(url, onN) {
  const r = await call(url, { cache: 'no-cache' });
  if (!r.body || !r.body.getReader) return r.arrayBuffer();
  const rd = r.body.getReader(), parts = [];
  let n = 0;
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    parts.push(value); n += value.length;
    if (onN) onN(n);
    if (GL.gone) { try { rd.cancel(); } catch (e) { /* gone */ } throw new Error('gone'); }
  }
  const out = new Uint8Array(n);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out.buffer;
}

// the page's own server, when it is a relay that serves scenes (a shell without HOST.collab.relayFind)
async function ownRelay() {
  if (!/^https?:$/.test(location.protocol)) return null;
  const ac = typeof AbortController !== 'undefined' ? new AbortController() : null, t = later(() => ac && ac.abort(), 3000);
  try {
    const r = await fetch(location.origin + '/api/ping', { cache: 'no-store', signal: ac ? ac.signal : undefined });
    const j = r.ok ? await r.json() : null;
    return j && j.scenes ? { base: location.origin, token: '' } : null;
  } catch (e) { return null; } finally { unlater(t); }
}
// find where scenes come from, then list them (and again: a password given meanwhile, Look again)
async function findSource() {
  const gen = ++SRC.gen;
  unlater(SRC.retry); SRC.retry = 0;
  SRC.state = 'looking'; SRC.note = ''; SRC.noScenes = false; SRC.held = false;
  dirty();
  exLoad();   // (the examples that ship with the app, once: e7g_examples.js)
  let r = null;
  if (!OPT.scenes) {
    try { r = HOST.collab && HOST.collab.relayFind ? await HOST.collab.relayFind() : await ownRelay(); } catch (e) { r = null; }
  }
  if (gen !== SRC.gen || GL.gone) return;
  const was = srcKey();
  if (r && r.base) Object.assign(SRC, { kind: 'relay', base: String(r.base).replace(/\/+$/, ''), token: r.token || '', folder: '', dflt: false });
  else Object.assign(SRC, { kind: 'folder', base: '', token: '', folder: OPT.scenes || 'scenes', dflt: !OPT.scenes });
  if (srcKey() !== was) watchStop();
  await listScenes(gen);
}
async function listScenes(gen) {
  try {
    const j = await getJSON(SRC.kind === 'relay' ? SRC.base + '/api/scenes' : SRC.folder + '/index.json');
    if (gen !== SRC.gen || GL.gone) return;
    SRC.scenes = (j && Array.isArray(j.scenes) ? j.scenes : []).filter(listedScene)
      .map(s => ({ name: s.name, files: +s.files || 0, bytes: +s.bytes || 0, at: +s.at || 0, layout: !!s.layout }));
    SRC.save = SRC.kind === 'relay' && !!(j && j.save);
    // (uploads: this caller may upload, the relay has ffmpeg for long sounds, one file's limit in bytes)
    SRC.upload = SRC.kind === 'relay' && !!(j && j.upload); SRC.ffmpeg = SRC.upload && !!(j && j.ffmpeg); SRC.maxUpload = +(j && j.maxUpload) || 0;
    // (R2: uploads straight into the bucket, and how long a file's link lives, s: e7c_direct.js)
    SRC.direct = SRC.upload && !!(j && j.direct); SRC.linkTtl = SRC.kind === 'relay' ? +(j && j.linkTtl) || 0 : 0;
    // (a relay that knows prefabs: prefabs/ uploads, remove, GET /api/prefabs; an older one: Save as prefab... not offered)
    SRC.prefabs = SRC.kind === 'relay' && !!(j && j.prefabs);
    SRC.state = 'ok'; SRC.note = '';
    if (SRC.kind === 'relay') { watchStart(); copiesRead(); }
  } catch (e) {
    if (gen !== SRC.gen || GL.gone) return;
    SRC.scenes = [];
    // a relay that serves no scenes: a folder next to the app may still have some
    if (SRC.kind === 'relay' && e.status === 404) { SRC.noScenes = true; Object.assign(SRC, { kind: 'folder', base: '', token: '', folder: 'scenes', dflt: true }); return listScenes(gen); }
    // (a relay that wants its password: held until the shell has another one, authHold)
    SRC.state = e.status === 401 ? 'auth' : SRC.kind === 'folder' && SRC.dflt && (e.status === 404 || e.status === 0) ? 'none' : 'error';
    SRC.note = SRC.state === 'auth' ? AUTH_NOTE : e.message;
  }
  if (SRC.state === 'ok') authAgain();
  if (STU.scene && STU.listing !== 'ok' && SRC.state === 'ok') loadScene();
  chooseScene();
  dirty();
}
// Copies of stories (v170, tools/engine/SPEC.md): scenes on the relay whose layout holds a story's arrangement (its
// timing and places, made by Copy to relay on a story's bar). The studio lists them apart (Copy of <title>, Open: the
// story starts with the copy, HOST.arrange.open) and never opens one as a scene to place things in; a name that looks
// like one (<key>-copy[-n]) waits for the shell's listing (HOST.arrange.list: the layouts read) before it shows as a scene,
// and one whose layout holds no story (atelier-copy) then shows as one. One read at a time, again only when the list of
// such names (their files' times, whether they have a layout) changed or a layout of one was saved (onLayoutEvent)
const COPIES = { list: [], names: new Set(), plain: new Set(), read: false, busy: false, again: false, sig: '', at: 0, src: '' };
const copyLike = n => /^[a-z][a-z0-9-]{1,30}-copy(-\d+)?$/.test(n);
const isCopy = n => COPIES.names.has(n) || (copyLike(n) && !COPIES.plain.has(n));
const plainScenes = () => SRC.scenes.filter(s => !isCopy(s.name));
const copiesSig = () => SRC.scenes.filter(s => copyLike(s.name)).map(s => s.name + ':' + s.at + ':' + +s.layout).join('/');
async function copiesRead() {
  const A = HOST.arrange, src = srcKey();
  if (COPIES.src !== src) Object.assign(COPIES, { list: [], names: new Set(), plain: new Set(), read: false, sig: '', at: 0, src });
  if (COPIES.busy) { COPIES.again = true; return; }
  const sig = copiesSig(), like = SRC.scenes.filter(s => copyLike(s.name)).map(s => s.name);
  // (none that look like copies, or no shell to read them: every name is a scene)
  if (!A || !A.list || SRC.kind !== 'relay' || !sig) {
    const was = COPIES.read && COPIES.sig === sig && !COPIES.list.length;
    Object.assign(COPIES, { list: [], names: new Set(), plain: new Set(like), read: true, sig });
    if (!was) { chooseScene(); dirty(true); }
    return;
  }
  if (COPIES.read && sig === COPIES.sig) return;
  COPIES.busy = true; COPIES.again = false; COPIES.sig = sig;
  let ok = false;
  try {
    const l = await A.list(true);
    if (GL.gone || COPIES.src !== srcKey()) return;
    COPIES.list = (Array.isArray(l) ? l : []).filter(c => c && okScene(c.name) && SRC.scenes.some(s => s.name === c.name));
    COPIES.names = new Set(COPIES.list.map(c => c.name));
    ok = true;
  } catch (e) { /* none listed: the names stay scenes */ } finally {
    COPIES.busy = false;
    if (COPIES.src === srcKey()) {
      COPIES.plain = new Set(ok ? like.filter(n => !COPIES.names.has(n)) : like);
      COPIES.read = true; COPIES.at = performance.now();
    }
  }
  if (GL.gone || COPIES.src !== srcKey()) return;
  chooseScene();
  dirty(true);
  if (COPIES.again) { COPIES.again = false; copiesRead(); }
}
// Open a copy: the story it is of starts with it (HOST.arrange.open: at a station of that story, for everyone there)
function copyOpen(name) {
  const c = COPIES.list.find(x => x.name === name);
  if (c && HOST.arrange && HOST.arrange.open) HOST.arrange.open(c.key, c.name);
}
// the scene opened by itself: at a shared room's station only when the listing has exactly one (else Pick a scene: the
// station's scene is for everyone there), as 'fresh' (v179: every device there writes the layout alike, so none sends
// the scene before it has read it, and items from the room that come first are taken); outside a room the link's, else
// the last used here, else the only one
const lastKey = () => 'studioLast.' + srcKey();
function chooseScene() {
  if (STU.scene || SRC.state !== 'ok') return;
  const names = plainScenes().map(s => s.name), last = store.get(lastKey());
  let pick = '';
  if (atStation()) { if (names.length === 1) pick = names[0]; }
  else pick = (names.includes(OPT.scene) ? OPT.scene : '') || (names.includes(last) ? last : '') || (names.length === 1 ? names[0] : '');
  if (pick) openScene(pick, atStation() ? 'fresh' : 'auto');
}
// at a shared room's station of the studio (a headset at its circle, a page following it): the scene and what is
// placed are the station's, for everyone there
function atStation() {
  try { const st = HOST.collab && HOST.collab.live && HOST.collab.live(); return !!(st && st.story === XR_HERE); } catch (e) { return false; }
}

// ------------------------------------------------------------- the scene --
// Open a scene: what was placed goes, its listing and saved layout are read. how: 'pick' (by hand) or 'auto' (by
// itself) write the saved layout as the items; 'room' (the station's scene, from the room) does not: the room's state
// carries the items, and only the device that changed the scene writes them; 'fresh' (a station whose state names a scene
// and holds no item yet: a circle made for that scene, collabApply) writes it as 'auto' does, on every device there alike,
// unless the room's items come first (STU.fresh: collabApply then takes theirs)
function openScene(name, how, again) {
  name = okScene(name) ? name : '';
  if (name === STU.scene && how !== 'again' && !again) return;
  draftNow();
  clearItems();
  libClear();
  pvClear();
  if (typeof trailClear === 'function') trailClear();   // (the old scene's trails go with it: e6x_trails.js)
  STU.stId = stationId();   // (the station it was opened at: a device that changed the scene there has not arrived anew)
  Object.assign(STU, { scene: name, listing: name ? 'loading' : 'none', files: [], fileMap: new Map(), saved: '', savedAt: 0, savedBy: '', layoutAt: 0,
    bad: 0, badWhy: [], badTex: 0, badPlay: 0, badSeq: 0, badSend: 0, badStream: 0, sxp: null, stp: null, qprev: null, qsel: -1, note: '', saveNote: '', saving: false, draft: null, sel: '', hover: '', pick: null, txp: null, plp: null, write: how !== 'room', fresh: how === 'fresh', t0: performance.now(), loadAsk: 0, upNote: '',
    settings: normSettings(), lockSaid: null, story: null });   // (a new scene's settings until its layout or the room's are read)
  STU.seen.clear(); UNDO.length = 0; STU.qr.clear(); STU.qOwn.clear(); STU.pr.clear(); STU.prOwn.clear(); STU.sw.clear(); STU.nr.clear(); STU.wr.clear(); DN.own.clear(); SENDS.hov.clear(); STU.prp = null; PRESS.try.clear(); PRESS.hv.clear(); PRESS.last.clear(); PRESS.mine.clear(); SEQ.opened = -1; SEQ.t0 = 0;
  FROM.gen++; Object.assign(FROM, { open: false, scene: '', files: null, pv: null, loading: false, busy: '', note: '', orig: false });   // (From another scene: closed)
  if (name && how !== 'room' && !atStation()) store.set(lastKey(), name);
  if (name) loadScene();
  dirty(true);
}
async function loadScene() {
  const gen = ++STU.gen, name = STU.scene;
  if (!name) return;
  if (SRC.state !== 'ok') { STU.listing = 'waiting'; return; }   // (listScenes loads it once the source answers)
  STU.listing = 'loading';
  try {
    let j, layout = null;
    if (SRC.kind === 'relay') { j = await getJSON(`${SRC.base}/api/scenes/${encodeURIComponent(name)}`); layout = j.layout || null; if (j.save !== undefined) SRC.save = !!j.save; }
    else {
      j = await getJSON(`${SRC.folder}/${encodeURIComponent(name)}/files.json`);
      // (scan.mjs gives the layout's time apart from the files, as the relay does; an older listing names it a file)
      if (+(j && j.layoutAt) > 0 || (Array.isArray(j && j.files) && j.files.some(f => f && f.path === 'layout.json'))) { try { layout = await getJSON(`${SRC.folder}/${encodeURIComponent(name)}/layout.json`); } catch (e) { layout = null; } }
    }
    if (gen !== STU.gen || GL.gone) return;
    setFiles(j && j.files);
    STU.layoutAt = +(j && j.layoutAt) || 0;
    STU.listing = 'ok';
    const L = readLayout(layout);
    STU.story = keepStory(layout);
    STU.saved = keyOf(L.items, L.settings); STU.savedAt = L.at || STU.layoutAt; STU.savedBy = L.by; STU.bad = L.bad; STU.badWhy = L.why; STU.badTex = L.texBad; STU.badPlay = L.playBad; STU.badSeq = L.seqBad; STU.badSend = L.sendBad; STU.badStream = L.streamBad;
    if (STU.write) { STU.write = false; for (const x of L.items) putItem(x.id, x.kind, x.rec); putSettings(L.settings); }
    if (!atStation()) offerDraft();
    for (const it of STU.items.values()) itemFile(it);   // (items the room placed before the listing came)
    pfFollowSoon(PF_LATER);   // (linked copies behind their prefabs follow, once the room has had its say: P5)
  } catch (e) {
    if (gen !== STU.gen || GL.gone) return;
    STU.listing = e.status === 404 ? 'missing' : e.status === 401 ? 'auth' : 'error';
    STU.note = e.status === 404 ? `This device cannot find the scene ${name}: its items keep their places as grey boxes.` : e.status === 401 ? AUTH_NOTE : 'The scene could not be read: ' + e.message;
  }
  dirty(true);
}
// a scene's listing: [{ path, bytes, at, kind }], at most 2,000, only paths a layout may name. A model's picture for the
// Add pane (previews/<its path>.jpg) is kind 'preview' whatever the relay said, anything else under previews/ 'other':
// never a texture or a model (e7e_pics.js)
function filesOf(list) {
  const out = [];
  for (const f of Array.isArray(list) ? list : []) {
    if (!f || !okFile(f.path) || out.length >= 2000) continue;
    // (an OBJ, PLY or STL is a model here, though the relay lists only GLB, glTF and FBX as models)
    const kind = f.path.startsWith(PV_DIR) ? (isPv(f.path) ? 'preview' : 'other') : okRecFile(f.path) ? 'recording' : okPaintFile(f.path) ? 'painting' : isPfPath(f.path) ? 'prefab' : kindOf(f.path) === 'model' ? 'model' : ['model', 'audio', 'video', 'image', 'data', 'other'].includes(f.kind) ? f.kind : kindOf(f.path);   // (a recording kept as a file: e6j_voice.js)
    out.push({ path: f.path, bytes: +f.bytes || 0, at: +f.at || 0, kind,
      ...(SRC.kind === 'relay' && typeof f.url === 'string' && /^https?:\/\//.test(f.url) ? { url: f.url } : {}) });   // (R2: its signed link)
  }
  out.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return out;
}
// the open scene's listing; its models' pictures (previews/) said apart (e7e_pics.js), so nothing else sees them
function setFiles(list) {
  const all = filesOf(list), out = all.filter(f => !f.path.startsWith(PV_DIR));
  if (all.some(f => f.url)) linksSoon();
  STU.files = out; STU.fileMap = new Map(out.map(f => [f.path, f]));
  pvListing(all.filter(f => f.kind === 'preview'));
}
// the listing again (a file added, changed or gone: the watch), then what uses a changed file loaded again
async function refreshFiles(changed) {
  const gen = STU.gen, name = STU.scene;
  if (!name || SRC.state !== 'ok') return;
  try {
    const j = SRC.kind === 'relay' ? await getJSON(`${SRC.base}/api/scenes/${encodeURIComponent(name)}`) : await getJSON(`${SRC.folder}/${encodeURIComponent(name)}/files.json`);
    if (gen !== STU.gen || GL.gone) return;
    const old = STU.fileMap;
    setFiles(j && j.files);
    if (STU.listing !== 'ok') { STU.listing = 'ok'; STU.note = ''; }
    for (const f of STU.files) { const o = old.get(f.path); if (!o || o.at !== f.at || o.bytes !== f.bytes) changed.add(f.path); }
    for (const p of old.keys()) if (!STU.fileMap.has(p)) changed.add(p);
    for (const p of changed) fileChanged(p);
    for (const it of STU.items.values()) itemFile(it);
    if ([...changed].some(isPfPath)) pfFollowSoon(PF_LATER);   // (a prefab saved here by another device: its copies follow, P5)
  } catch (e) { /* the next event tries again */ }
  dirty();
}

// ------------------------------------------------------------- the layout --
// layout.json (also what Download gives and Upload takes): { studio: 1, scene, saved, objects, cubes, sounds, cuts, groups,
// shapes, empties, settings }, each item with its id and its record, and the scene's settings (e6d_shapes.js). Read: every item checked (bad ones dropped and counted, the limits kept), a cube's
// lists naming only this scene's items, and a group's members only this layout's objects, sounds and cubes (one left with
// fewer than 2 dropped and counted). A sound's on, bone and o (optional fields, so still studio: 1) are kept even when
// the layout lacks its object, as a state from the room keeps them: it stands at its p until that object is back, and a
// save never loses what it followed; so is a cut-out's on (it cuts nothing until its object is back). A layout without
// cuts (v112's), without groups (v113's) or without shapes, empties and settings (v118's) reads as before (its settings a
// new scene's: other circles shown, the real world hiding it as each headset has it); bad settings are counted and taken so.
// An object's, a shape's, an empty's and a sound's recorded path (v120, e6f_path.js) is part of its record: a bad one makes
// its item bad, and so does one that would take the scene's paths past 6,000 keys. A cube's texture changes (v124,
// e6i_tex.js): an entry that is not one is dropped and counted (texBad), one for an object the layout lacks dropped as
// its lists drop such ids. What a cube starts (v136, e6n_plays.js) the same: an entry that is not one counted (playBad), one
// naming an item the layout lacks, or one of the wrong kind, dropped
const LIMITS = { o: 300, c: 100, s: 60, x: 100, g: 50, p: 200, e: 100, v: 20, d: 50, q: 50, n: 2, k: 20, w: NETK.LIMITS.nets };   // (k: link cards, v297: e6zp_link.js; w: data networks, slice N2: e6zp_dnet.js)
function readLayout(j) {
  const out = { items: [], bad: 0, why: [], texBad: 0, playBad: 0, seqBad: 0, sendBad: 0, streamBad: 0, at: 0, by: '', settings: normSettings() };
  // (what was dropped and why, the first 5: { list, i, id, why }, shown in the Scene pane, so a dropped item is found)
  const drop = (list, i, x, why) => { out.bad++; if (out.why.length < 5) out.why.push(Object.assign({ list }, i >= 0 ? { i } : {}, x && typeof x.id === 'string' ? { id: x.id.slice(0, 20) } : {}, { why })); };
  if (!j || typeof j !== 'object') return out;
  if (j.studio !== 1) { drop('', -1, null, 'it is not a studio layout ("studio": 1)'); return out; }
  out.at = Date.parse(j.saved) || 0;
  out.by = typeof j.by === 'string' ? j.by.slice(0, 40) : '';
  const S = normSettings(j.settings);
  if (S) out.settings = S; else drop('settings', -1, null, 'they could not be read');
  const ids = new Set(), gAt = new Map();   // (gAt: a group's place in its list, to name one dropped below)
  let keys = 0, ppts = 0, evs = 0, streams = 0;   // (and the streams: 64 a scene, v158)   // (the sequences' events: 2,000 a scene; the recorded paths' keys: 6,000 a scene, in the layout's order; an item past them is a bad one; the paintings' points in records: 4,000)
  for (const [kind, list] of LAYOUT_LISTS.map(([k, ln]) => [k, j[ln]])) {
    const ln = LAYOUT_NAME[kind];
    if (list === undefined) continue;
    if (!Array.isArray(list)) { drop(ln, -1, null, 'it is not a list'); continue; }
    let n = 0;
    for (const [i, x] of list.entries()) {
      const id = x && okId(x.id) && !ids.has(x.id) ? x.id : '', rec = id && n < LIMITS[kind] ? norm(kind, x, id) : null;
      if (rec && kind === 'q' && evs + rec.ev.length > SEQ_EV_SCENE) { drop(ln, i, x, `it is past the scene's ${SEQ_EV_SCENE} sequence events`); continue; }
      if (rec && rec.path && keys + pathN(rec.path) > PATH_MAX.scene) { drop(ln, i, x, `it is past the scene's ${PATH_MAX.scene} path keys`); continue; }
      if (!rec) { drop(ln, i, x, out.why.length >= 5 ? '' : !x || typeof x !== 'object' || Array.isArray(x) ? 'it is not a record' : x.id === undefined ? 'it has no id' : !okId(x.id) ? 'its id is not 6 lowercase letters or digits'
        : ids.has(x.id) ? 'its id is used twice' : n >= LIMITS[kind] ? `it is past the ${LIMITS[kind]} a scene keeps` : badField(kind, x, id)); continue; }
      if (kind === 'v') delete rec.play;   // (a scene opens paused at its first entry: play is never saved)
      if (kind === 'w' && rec.card) delete rec.card.h;   // (nobody holds a data network's card in a file: V2, e6zp_dnet.js)
      if (kind === 'q') { evs += rec.ev.length; if (Array.isArray(x.ev)) out.seqBad += x.ev.length - rec.ev.length; }
      ids.add(id); n++; if (kind === 'g') gAt.set(id, i); if (rec.path) keys += pathN(rec.path); if (rec.strokes) ppts += ptsOf(rec.strokes);
      if (kind === 'c' && Array.isArray(x.tex)) out.texBad += x.tex.length - (rec.tex ? rec.tex.length : 0);
      if (kind === 'c' && Array.isArray(x.plays)) out.playBad += x.plays.length - (rec.plays ? rec.plays.length : 0);
      // (the sends to the output page, v157: an entry that is not one dropped and counted, as the starts are; e6u_send.js)
      const sl = kind === 'c' || kind === 'q' ? [x.send, rec.send] : PRESS_KINDS.includes(kind) && x.press && typeof x.press === 'object' ? [x.press.send, rec.press && rec.press.send] : [];
      if (Array.isArray(sl[0])) out.sendBad += sl[0].length - (sl[1] ? sl[1].length : 0);
      // (the streams, v158: an entry that is not one dropped and counted, and those past the scene's 64; e6v_stream.js)
      if (STREAM_KINDS.includes(kind) && Array.isArray(x.stream)) out.streamBad += x.stream.length - (rec.stream ? rec.stream.length : 0);
      out.streamBad += streamCap(rec, streams); if (rec.stream) streams += rec.stream.length;
      out.items.push({ id, kind, rec });
    }
  }
  const kinds = new Map(out.items.map(x => [x.id, x.kind]));
  for (const x of out.items) if (x.kind === 'c') {
    x.rec.show = x.rec.show.filter(i => ids.has(i)); x.rec.hide = x.rec.hide.filter(i => ids.has(i));
    if (x.rec.tex) { const t = x.rec.tex.filter(e => kinds.get(e.on) === 'o'); if (t.length) x.rec.tex = t; else delete x.rec.tex; }
    if (x.rec.plays) { const t = x.rec.plays.filter(e => PLAY_KINDS[e.what].includes(kinds.get(e.on))); if (t.length) x.rec.plays = t; else delete x.rec.plays; }
  }
  // (a press's entries naming an item the layout lacks, or one this cannot be done to, are dropped too; e6t_press.js)
  for (const x of out.items) if (x.rec.press) {
    const f = l => (l ? l.filter(e => prKinds(e.what).includes(kinds.get(e.on))) : undefined), p = x.rec.press;
    const np = pressBuild(p, { do: f(p.do), hover: f(p.hover) });
    if (np) x.rec.press = np; else delete x.rec.press;
  }
  // (a sequence's events naming an item the layout lacks, or one this cannot be done to, are dropped, as a cube's starts are; e6s_seq.js)
  for (const x of out.items) if (x.kind === 'q') { const l = x.rec.ev.filter(e => seqKinds(e.what).includes(kinds.get(e.on))); out.seqBad += x.rec.ev.length - l.length; x.rec.ev = l; }
  // (a network's nodes, stone, board, arch, bench and event entries naming an item the layout lacks, or of the wrong kind, dropped; e6zn_net.js)
  for (const x of out.items) if (x.kind === 'n') netLayoutTidy(x.rec, kinds);
  out.items = out.items.filter(x => {
    if (x.kind !== 'g') return true;
    x.rec.items = x.rec.items.filter(i => GROUP_KINDS.includes(kinds.get(i)));
    if (x.rec.items.length >= 2) return true;
    drop('groups', gAt.get(x.id), { id: x.id }, 'fewer than 2 of its items are left');
    return false;
  });
  return out;
}
// which field made a record bad (one left out reads it), else a plain word: only for the few readLayout names, and only
// its first 40 fields tried (a record with thousands of keys would cost keys x keys a drop); a record with two bad fields,
// or one norm checks across fields, gets the plain word too
function badField(kind, x, id) {
  for (const k of Object.keys(x).slice(0, 41)) if (k !== 'id') { const y = Object.assign({}, x); delete y[k]; if (norm(kind, y, id)) return `its field '${k.slice(0, 20)}' could not be read`; }
  return 'a field it could not read';
}
// a layout's lists, by kind, and each one's name in layout.json
const LAYOUT_LISTS = [['o', 'objects'], ['c', 'cubes'], ['s', 'sounds'], ['x', 'cuts'], ['g', 'groups'], ['p', 'shapes'], ['e', 'empties'], ['v', 'screens'], ['d', 'paintings'], ['q', 'sequences'], ['n', 'networks'], ['k', 'links'], ['w', 'datanets']];
const LAYOUT_NAME = Object.fromEntries(LAYOUT_LISTS);
// the first one or two items readLayout dropped, as words for the Scene pane: "datanets 1, id 'memes01': its id is ..."
const badSay = (L, n) => (Array.isArray(L) ? L.slice(0, n || 2).map(e => (e.list || 'the layout') + (e.i >= 0 ? ' ' + e.i : '') + (e.id !== undefined ? `, id '${e.id}'` : '') + ': ' + e.why).join('; ') : '');
// what is placed now as a layout keeps it: a group naming fewer than 2 of these objects, sounds and cubes (one picking
// its members, a group made just now) left out, as readLayout would drop it (so a saved layout reads back as it was saved)
function placedItems() {
  const all = [...STU.items.values()], kinds = new Map(all.map(it => [it.id, it.kind]));
  return all.filter(it => it.kind !== 'g' || it.rec.items.filter(i => GROUP_KINDS.includes(kinds.get(i))).length >= 2);
}
// what is placed now, as layout.json
// a layout's story (a copy's arrangement, v170): kept as it was read and written back by Save, never dropped or changed
const keepStory = j => (j && j.story && typeof j.story === 'object' && !Array.isArray(j.story) ? j.story : null);
function layoutOut() {
  const L = { studio: 1, scene: STU.scene, saved: new Date().toISOString() };
  if (STU.story) L.story = STU.story;
  const by = HOST.collab && HOST.collab.joined && HOST.collab.name;
  if (by) L.by = String(by).slice(0, 40);
  const P = placedItems(), list = k => P.filter(it => it.kind === k).map(it => Object.assign({ id: it.id }, it.rec));
  L.objects = list('o'); L.cubes = list('c'); L.sounds = list('s'); L.cuts = list('x'); L.groups = list('g'); L.shapes = list('p'); L.empties = list('e');
  if (P.some(it => it.kind === 'n')) L.networks = P.filter(it => it.kind === 'n').map(it => Object.assign({ id: it.id }, it.rec));   // (v259; the room's outcome never)
  if (P.some(it => it.kind === 'q')) L.sequences = P.filter(it => it.kind === 'q').map(it => Object.assign({ id: it.id }, it.rec));   // (v146; the play state never)
  if (P.some(it => it.kind === 'd')) L.paintings = P.filter(it => it.kind === 'd').map(it => Object.assign({ id: it.id }, it.rec));   // (v144)
  if (P.some(it => it.kind === 'v')) L.screens = P.filter(it => it.kind === 'v').map(it => { const r = Object.assign({ id: it.id }, it.rec); delete r.play; return r; });   // (without play: v143)
  if (P.some(it => it.kind === 'k')) L.links = list('k');   // (link cards, v297: e6zp_link.js)
  if (P.some(it => it.kind === 'w')) L.datanets = list('w').map(r => (r.card && r.card.h ? Object.assign(r, { card: { p: r.card.p, q: r.card.q, ts: r.card.ts } }) : r));   // (data networks, slice N2: e6zp_dnet.js; their selection never; V2: a card held as it is saved, saved let go)
  L.settings = Object.assign({}, STU.settings);
  return L;
}
// a list of items (or what is placed) and the scene's settings as one string, to tell whether two are the same
function keyOf(items, settings) {
  const L = (items || placedItems()).map(x => [x.id, x.kind, x.kind === 'v' && x.rec.play ? Object.assign({}, x.rec, { play: undefined }) : x.rec]);   // (a screen's play is never compared: v143)
  L.sort((a, b) => (a[0] < b[0] ? -1 : 1));
  return JSON.stringify(L) + JSON.stringify(settings || (items ? normSettings() : STU.settings));
}
const unsaved = () => STU.listing === 'ok' && keyOf() !== STU.saved;
// the items of a layout (and its settings) in place of what is placed (Load saved, Upload, Restore), as one change Undo
// takes back
function putLayout(items, settings) {
  // (records put whole, links and all: never taken for a linked copy changed by hand, P5)
  pfHush(() => change(() => {
    const keep = new Set(items.map(x => x.id));
    for (const id of [...STU.items.keys()]) if (!keep.has(id)) removeItem(id);
    for (const x of items) putItem(x.id, x.kind, x.rec);
    if (settings) putSettings(settings);
  }));
  pfFollowSoon(PF_LATER);   // (a linked copy it brings back may be behind its prefab)
}

// ------------------------------------------------------------------ saving --
// The relay writes layout.json (the old one kept in .history/); what is placed now, for everyone at a station
const canSave = () => SRC.kind === 'relay' && SRC.save && STU.listing === 'ok' && !!STU.scene && !OPT.visit;
async function saveLayout() {
  if (!canSave() || STU.saving) return;
  const body = JSON.stringify(layoutOut()), key = keyOf(), name = STU.scene, gen = STU.gen;
  STU.saving = true; STU.saveNote = ''; dirty(true);
  try {
    const j = await getJSON(`${SRC.base}/api/scenes/${encodeURIComponent(name)}/layout`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
    if (gen !== STU.gen) return;
    STU.saved = key; STU.savedAt = +(j && j.at) || Date.now(); STU.savedBy = ''; STU.mine = STU.savedAt;
    draftDrop();
    sfxAct('ping', 'stage', 'centre', { gain: 0.6 });
  } catch (e) {
    if (gen !== STU.gen) return;
    STU.saveNote = e.status === 403 ? 'This relay does not save layouts (it runs with --scenes-readonly).' : e.status === 401 ? AUTH_NOTE
      : e.status === 413 ? 'Not saved: the layout is too big (2 MB at most).' : 'Not saved: ' + e.message;
  } finally { if (gen === STU.gen) STU.saving = false; dirty(true); }
}
// Load saved (two presses): the saved layout in place of what is placed
async function loadSaved() {
  const now = performance.now();
  if (now - STU.loadAsk > 4000) { STU.loadAsk = now; dirty(true); later(() => dirty(true), 4100); return; }
  STU.loadAsk = 0;
  const gen = STU.gen, name = STU.scene;
  try {
    const layout = SRC.kind === 'relay' ? (await getJSON(`${SRC.base}/api/scenes/${encodeURIComponent(name)}`)).layout : await getJSON(`${SRC.folder}/${encodeURIComponent(name)}/layout.json`);
    if (gen !== STU.gen) return;
    const L = readLayout(layout);
    putLayout(L.items, L.settings);
    STU.saved = keyOf(L.items, L.settings); STU.savedAt = L.at || STU.savedAt; STU.savedBy = L.by; STU.bad = L.bad; STU.badWhy = L.why; STU.badTex = L.texBad; STU.badPlay = L.playBad; STU.badSeq = L.seqBad; STU.badSend = L.sendBad; STU.badStream = L.streamBad;
  } catch (e) { STU.saveNote = e.status === 404 ? 'This scene has no saved layout yet.' : 'The saved layout could not be read: ' + e.message; }
  dirty(true);
}
// Download layout.json (page only): what is placed now, as a file (also kept for the tests: STUDIO.download)
function downloadLayout() {
  const text = JSON.stringify(layoutOut(), null, 2), url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  STUDIO.download = text;
  const a = document.createElement('a');
  a.href = url; a.download = 'layout.json';
  document.body.appendChild(a); a.click(); a.remove();
  later(() => URL.revokeObjectURL(url), 4000);
}
// Upload: a layout.json from this computer in place of what is placed (Save then writes it on the relay)
function uploadLayout(text) {
  let j = null;
  try { j = JSON.parse(text); } catch (e) { j = null; }
  if (!j || j.studio !== 1) { STU.upNote = 'That file is not a studio layout (layout.json with "studio": 1).'; dirty(true); return; }
  const L = readLayout(j);
  putLayout(L.items, L.settings);
  STU.upNote = `Read ${L.items.length} item${L.items.length === 1 ? '' : 's'}` + (L.bad ? `; ${L.bad} could not be read (${badSay(L.why, 1)}${L.bad > 1 ? '; ...' : ''}).` : '.') + (L.texBad ? ` ${L.texBad} of the cubes' texture changes could not be read.` : '') + (L.playBad ? ` ${L.playBad} of the cubes' starts could not be read.` : '') + (j.scene && j.scene !== STU.scene ? ` (It was saved for the scene ${String(j.scene).slice(0, 64)}.)` : '');
  dirty(true);
}

// ------------------------------------------------- a new scene; a copy in --
// New scene (the Scene pane: a page types its name in a field, a headset on the shell's keypad, HOST.collab.keypad): made
// on the relay (POST /api/scenes, the relay's name rule) and opened as a scene picked by hand is (at a station: for
// everyone there), editing on. From another scene... (the Add pane): a model or a sound of another of the relay's scenes
// copied into this one (POST /api/scenes/<this>/copy, one file at a time) at the same path (a new name, as uploads
// number them, when that is taken here), for a model that is not a GLB with the files it names that its scene has (its
// MTL and their pictures, a glTF's .bin, the pictures by the ladder), then placed as Add places it (one Undo step). Each
// scene keeps its own copy. Neither without a relay that takes uploads, on a read-only source, for a visitor (&visit) or
// while the scene is locked (Lock this story); a headset makes a scene only when the shell has its keypad
const canWrite = () => SRC.kind === 'relay' && SRC.state === 'ok' && SRC.upload && SRC.save && !SRC.held && !OPT.visit;
const canMake = () => canWrite() && !editLocked() && (!XR.on || !!(HOST.collab && HOST.collab.keypad));
const canCopy = () => canWrite() && editOn() && STU.listing === 'ok' && SRC.scenes.some(s => s.name !== STU.scene);
// (from: the scene a Duplicate scene copies, v167: made by POST /api/scenes { name, from } with its files and saved layout)
const NS = { open: false, name: '', making: false, asking: false, note: '', from: '' };
const dupName = from => { for (let i = 1; i < 100; i++) { const n = (from + ' copy' + (i > 1 ? ' ' + i : '')).slice(0, 64).replace(/[ .]+$/, ''); if (!SRC.scenes.some(s => s.name === n)) return n; } return from; };
// (the relay's rule for a new scene: relay/scenes.mjs, newSceneName) why a name cannot be one, or ''
const sceneNameWhy = name => (!okScene(name) || name === 'watch' || /[ .]$/.test(name) || /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(name)
  ? 'A scene\'s name: up to 64 letters, digits, spaces, _ . or -, not starting with a space, . or -, not ending in a dot, and not a device name (con, nul...).'
  : name === 'logbook' ? 'logbook is the developer logbook\'s folder (logbook.html): give the scene another name.' : '');
async function sceneMake(name) {
  name = String(name || '').trim();
  const why = sceneNameWhy(name);
  if (why) { NS.note = why; dirty(true); return false; }
  if (!canMake() || NS.making) return false;
  NS.making = true; NS.note = ''; dirty(true);
  const from = NS.from && SRC.scenes.some(s => s.name === NS.from) ? NS.from : '';
  try {
    const j = await getJSON(`${SRC.base}/api/scenes`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(from ? { name, from } : { name }) });
    NS.open = false; NS.name = ''; NS.from = '';
    const lost = from && j && Array.isArray(j.failed) ? j.failed.length : 0;
    await listScenes(SRC.gen);
    if (GL.gone || editLocked()) return true;   // (locked meanwhile: made, not opened)
    openScene(name, 'pick');
    if (!STU.edit) setEdit(true);
    if (lost) NS.note = `${lost} file${lost === 1 ? '' : 's'} of ${from} could not be copied into ${name}.`;
    sfxAct('whoosh', 'stage', 'centre', { dur: 0.8 });
    return true;
  } catch (e) {
    NS.note = e.status === 404 && from ? `${from} is no longer on the relay.` : e.status === 409 ? `There is a scene called ${name} already: pick it above.` : e.status === 401 ? AUTH_NOTE : e.status === 403 ? 'This relay makes no scenes (it runs with --scenes-readonly).' : 'The scene could not be made: ' + e.message;
    return false;
  } finally { NS.making = false; dirty(true); }
}
// New scene (or Duplicate scene, from the scene open now) pressed: on a page its field opens (or closes, or turns into the
// other's), a duplicate's filled with "<scene> copy"; in a headset the shell's keypad asks for the name
async function sceneAsk(from) {
  if (!canMake() || NS.making || NS.asking) return;
  from = from && SRC.scenes.some(s => s.name === from) ? from : '';
  if (!XR.on) { NS.open = !(NS.open && NS.from === from); NS.from = from; NS.name = from && NS.open ? dupName(from) : ''; NS.note = ''; if (NS.open) later(() => { const i = $('#stuSceneName'); if (i) i.focus(); }, 50); dirty(true); return; }
  NS.asking = true; NS.note = ''; dirty(true);
  let name = null;
  NS.from = from;
  try { name = await HOST.collab.keypad({ title: from ? 'Duplicate ' + from : 'New scene', hint: (from ? 'A copy of it as last saved. ' : '') + 'Its name: letters, digits, spaces, _ . or -', value: from ? dupName(from) : '', max: 64 }); } catch (e) { name = null; } finally { NS.asking = false; dirty(true); }
  if (GL.gone || typeof name !== 'string' || !name.trim()) return;
  await sceneMake(name);
}
const FROM = { open: false, scene: '', files: null, pv: null, gen: 0, loading: false, busy: '', note: '', noteC: 'muted', orig: false };
// another scene's listing, for its list of models and sounds
async function fromScene(name) {
  if (!okScene(name) || name === STU.scene || FROM.busy) return;
  const gen = ++FROM.gen;
  Object.assign(FROM, { scene: name, files: null, pv: null, loading: true, note: '', orig: false });
  pvFromDrop();
  dirty(true);
  try {
    const j = await getJSON(`${SRC.base}/api/scenes/${encodeURIComponent(name)}`);
    if (gen === FROM.gen) { FROM.files = filesOf(j && j.files); FROM.pv = new Map(FROM.files.filter(f => f.kind === 'preview').map(f => [f.path, f])); }   // (its pictures, for its cards)
  } catch (e) { if (gen === FROM.gen) { FROM.note = `The files of ${name} could not be read: ` + e.message; FROM.noteC = 'red'; } }
  finally { if (gen === FROM.gen) FROM.loading = false; dirty(true); }
}
// its models and sounds as the Add lists show this scene's: models/ and sounds/ first, its originals folded
function fromLists(files) {
  const first = pre => (a, b) => { const x = a.path.startsWith(pre), y = b.path.startsWith(pre); return x !== y ? (x ? -1 : 1) : a.path < b.path ? -1 : a.path > b.path ? 1 : 0; };
  const models = [], sounds = [], orig = [];
  for (const f of files || []) if (f.kind === 'model' || f.kind === 'audio') (inOriginals(f.path) ? orig : f.kind === 'model' ? models : sounds).push(f);
  return { models: models.sort(first('models/')), sounds: sounds.sort(first('sounds/')), orig };
}
// a file of another scene: its signed link (R2), else its address on the relay (call adds the password)
const fromUrl = (from, f) => f.url || `${SRC.base}/scenes/${encodeURIComponent(from)}/${encPath(f.path)}` + (f.at ? '?v=' + f.at : '');
// what a copy of f brings with it: for a model that is not a GLB the files it names that its scene has (deps), found as the
// Upload pane's plan finds them (an MTL or a .bin: the nearest of that name; a picture: by the ladder), and the names it
// gives that are not there (lost)
async function copySet(from, f, files) {
  const deps = [], lost = [], ext = extOf(f.path);
  if (!['gltf', 'fbx', 'obj'].includes(ext)) return { deps, lost };
  const dir = dirOf(f.path), pics = files.filter(x => x.kind === 'image').map(x => x.path);
  const near = n => { const b = baseName(n).toLowerCase(), L = files.filter(x => baseName(x.path).toLowerCase() === b); return L.find(x => x.path === dir + baseName(n)) || L.find(x => x.path.startsWith(dir)) || L[0] || null; };
  const dep = n => { const x = near(n); if (x) { if (x.path !== f.path && !deps.includes(x.path)) deps.push(x.path); } else if (!lost.includes(baseName(n))) lost.push(baseName(n)); return x; };
  const tex = n => { const h = CONV.texFind(n, pics, { dir }); if (h) { if (!deps.includes(h.path)) deps.push(h.path); } else if (!lost.includes(baseName(n))) lost.push(baseName(n)); };
  const N = CONV.namesIn(ext, await getBytes(fromUrl(from, f)));
  for (const n of N.mtl) { const x = dep(n); if (x) for (const t of CONV.mtlNames(await (await call(fromUrl(from, x), { cache: 'no-cache' })).text())) tex(t); }
  for (const n of N.buffers) dep(n);
  for (const n of N.textures) tex(n);
  return { deps, lost };
}
const copyOne = (scene, from, path, as, replace) => getJSON(`${SRC.base}/api/scenes/${encodeURIComponent(scene)}/copy`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(replace ? { from, path, as, replace } : { from, path, as }) });
// what this scene may hold where (an upload's rule: relay/scenes.mjs, uploadPath): models (GLB, glTF, FBX), sounds,
// pictures and data anywhere, any other kind (an OBJ, its MTL) only under originals/
const mayHold = q => inOriginals(q) || ['glb', 'gltf', 'fbx'].includes(extOf(q)) || ['audio', 'image', 'data'].includes(kindOf(q));
// a press on a file of the other scene: copied in with what it brings (each at the same path; under originals/ when this
// scene may hold it only there, the files it names with it; a file it names whose path is taken here is not copied: this
// scene's own of that name stays, and the model finds it), the file itself under a new name when its path is taken, then
// placed. Copied files stay when the placing cannot be (the scene full)
async function copyIn(p) {
  const from = FROM.scene, f = FROM.files && FROM.files.find(x => x.path === p);
  if (!f || FROM.busy || !canCopy()) return;
  const gen = STU.gen, scene = STU.scene;
  FROM.busy = p; FROM.note = `Copying ${baseName(p)} from ${from}...`; FROM.noteC = 'muted'; dirty(true);
  try {
    const S = await copySet(from, f, FROM.files);
    if (gen !== STU.gen) return;
    const pre = mayHold(p) ? '' : 'originals/', dest = q => (mayHold(pre + q) ? pre + q : 'originals/' + pre + q), kept = [], copied = [];
    for (const q of S.deps) {
      const d = dest(q);
      if (STU.fileMap.has(d)) { kept.push(d); continue; }
      try { await copyOne(scene, from, q, d); copied.push(d); } catch (e) { if (e.status === 409) kept.push(d); else throw e; }
      if (gen !== STU.gen) return;
    }
    let to = freeName(dest(p), q => STU.fileMap.has(q)), done = '';
    for (let k = 0; k < 6 && !done; k++) {
      try { done = (await copyOne(scene, from, p, to)).path || to; } catch (e) { if (e.status !== 409) throw e; const was = to; to = freeName(to, q => q === was || STU.fileMap.has(q)); }
      if (gen !== STU.gen) return;
    }
    if (!done) throw new Error('no free name for ' + baseName(p));
    // (its picture for the Add pane, when the other scene has one: copied beside it; never a reason the copy fails)
    if (FROM.files.some(x => x.path === pvPath(p)) && pvFits(pvPath(done))) { try { await copyOne(scene, from, pvPath(p), pvPath(done), true); } catch (e) { /* Make pictures makes it again */ } }
    await refreshFiles(new Set());
    if (gen !== STU.gen) return;
    const id = kindOf(done) === 'audio' ? addSound(done) : addModel(done);
    FROM.note = `Copied ${done}` + (copied.length ? ` with ${copied.length} file${copied.length === 1 ? '' : 's'} it names` : '') + (kept.length ? `; this scene's own ${kept.map(baseName).join(', ')} kept` : '')
      + (S.lost.length ? `; ${from} lacks ${S.lost.join(', ')}` : '') + (id ? ', and placed it in front of you.' : ': it is under Add (the scene is full, nothing placed).');
    FROM.noteC = id ? 'green' : 'amber';
    STUDIO.copied = { path: done, copied, kept, lost: S.lost, id };
  } catch (e) {
    if (gen !== STU.gen) return;
    FROM.note = 'Not copied: ' + (e.status === 401 ? AUTH_NOTE : e.status === 403 ? 'this relay writes nothing (--scenes-readonly).' : e.status === 413 ? 'it is bigger than this relay takes (--max-upload).' : e.message);
    FROM.noteC = 'red';
  } finally { if (FROM.busy === p) FROM.busy = ''; dirty(true); }
}

// ------------------------------------------------------------------ drafts --
// Outside a room what is placed is kept on this device too, a second after each change; opening the scene again with a
// draft newer than the saved layout and different from it offers it back
const draftKey = () => 'studioDraft.' + srcKey() + '.' + STU.scene;
let draftT = 0;
function draftSoon() { if (!draftT) draftT = later(() => { draftT = 0; draftNow(); }, 1000); }
function draftNow() {
  pC('draft writes');
  unlater(draftT); draftT = 0;
  if (!STU.scene || STU.listing !== 'ok' || atStation() || OPT.visit) return;
  if (!unsaved()) { draftDrop(); return; }
  store.set(draftKey(), JSON.stringify({ at: Date.now(), items: placedItems().map(it => [it.id, it.kind, it.rec]), settings: STU.settings }));
}
function draftDrop() { if (STU.scene) store.set(draftKey(), null); }
function offerDraft() {
  let d = null;
  try { d = JSON.parse(store.get(draftKey()) || 'null'); } catch (e) { d = null; }
  if (!d || !Array.isArray(d.items) || !(d.at > STU.savedAt)) return;
  const items = d.items.filter(x => Array.isArray(x) && okId(x[0]) && LIMITS[x[1]]).map(x => ({ id: x[0], kind: x[1], rec: norm(x[1], x[2]) })).filter(x => x.rec);
  const settings = normSettings(d.settings) || normSettings(), k = keyOf(items, settings);
  if (k === STU.saved || k === keyOf()) return;
  STU.draft = { at: d.at, items, settings };
}
function draftRestore() { const d = STU.draft; STU.draft = null; if (d) putLayout(d.items, d.settings); dirty(true); }
function draftDiscard() { STU.draft = null; draftDrop(); dirty(true); }

// ------------------------------------------------------------------- watch --
// The relay tells the page when a file of a scene is added, changed or removed, and when a layout is saved: the Add
// lists follow, a changed model or sound is fetched again and its items rebuilt in place, and another device's save
// moves what Unsaved changes compares with (it never replaces what is placed)
function watchStart() {
  if (SRC.es || SRC.kind !== 'relay' || SRC.held || typeof EventSource === 'undefined' || GL.gone) return;
  let es;
  try { es = new EventSource(`${SRC.base}/api/scenes/watch` + (SRC.token ? '?token=' + encodeURIComponent(SRC.token) : '')); } catch (e) { return; }
  SRC.es = es;
  const data = ev => { try { return JSON.parse(ev.data); } catch (e) { return null; } };
  es.addEventListener('scene', ev => { const d = data(ev); if (d) onFileEvent(d); });
  es.addEventListener('layout', ev => { const d = data(ev); if (d) onLayoutEvent(d); });
  es.addEventListener('scenes', ev => { const d = data(ev); if (d) onScenesEvent(d); });
  // closed (the relay gone, restarted, or refusing the password, which a stream cannot say): the scenes listed again
  // 10 s later, which starts it again, or holds on a refusal (authHold) rather than sending a wrong password every 10 s
  es.onerror = () => { if (es.readyState === 2 && SRC.es === es) { SRC.es = null; later(() => { if (!SRC.held && SRC.kind === 'relay') listScenes(SRC.gen); }, 10000); } };
}
function watchStop() { if (SRC.es) { try { SRC.es.close(); } catch (e) { /* closed */ } SRC.es = null; } }
let fileT = 0, scenesT = 0;
const fileQ = new Set();
function onFileEvent(d) {
  if (!d || !okScene(d.name)) return;
  // the list of scenes (a new scene, a count) a moment later
  if (!scenesT) scenesT = later(() => { scenesT = 0; listScenes(SRC.gen); }, 600);
  if (d.name !== STU.scene) { if (isPfPath(d.path)) { pfOthersStale(); pfFollowFor(d.name, d.path); } return; }   // (another scene's prefab: the shelf reads them again, and its linked copies here follow: e6zq_prefab.js)
  if (okFile(d.path)) fileQ.add(d.path);
  if (!fileT) fileT = later(() => { fileT = 0; const s = new Set(fileQ); fileQ.clear(); refreshFiles(s); }, 300);
}
// a layout saved (here, or by another device, or put in the folder by hand) or removed: what Unsaved changes compares
// with; removed, there is no saved layout (what is placed stays)
async function onLayoutEvent(d) {
  // (the list of scenes a moment later, as for a file: whether a scene has a layout, which tells a whole copy of an
  // example from one under way or broken off; e7g_examples.js)
  if (d && okScene(d.name) && !scenesT) scenesT = later(() => { scenesT = 0; listScenes(SRC.gen); }, 600);
  if (d && okScene(d.name) && copyLike(d.name)) COPIES.sig = '';   // (a copy's layout saved: read again with that listing)
  if (!d || d.name !== STU.scene || !STU.scene) return;
  if (d.gone) { STU.saved = keyOf([]); STU.savedAt = 0; STU.savedBy = ''; STU.mine = 0; STU.bad = 0; STU.badWhy = []; dirty(true); return; }
  if (STU.mine && Math.abs((+d.at || 0) - STU.mine) < 2) return;   // (our own save)
  const gen = STU.gen;
  try {
    const j = await getJSON(`${SRC.base}/api/scenes/${encodeURIComponent(STU.scene)}`);
    if (gen !== STU.gen) return;
    const L = readLayout(j.layout);
    STU.story = keepStory(j.layout);
    STU.saved = keyOf(L.items, L.settings); STU.savedAt = j.layout ? L.at || +d.at || +j.layoutAt || 0 : 0; STU.savedBy = L.by; STU.bad = L.bad; STU.badWhy = L.why;   // (the amber line follows the layout saved elsewhere)
  } catch (e) { /* the next save says it again */ }
  dirty(true);
}
// a scene folder added or removed: the scene picker follows (the scene open stays open; gone, its listing says so the
// next time it is read)
function onScenesEvent(d) {
  if (!d || !Array.isArray(d.scenes) || SRC.kind !== 'relay') return;
  SRC.scenes = d.scenes.filter(listedScene).map(s => ({ name: s.name, files: +s.files || 0, bytes: +s.bytes || 0, at: +s.at || 0, layout: !!s.layout }));
  copiesRead();   // (again only when the names that look like copies, or their times, changed)
  chooseScene();
  dirty(true);
}
