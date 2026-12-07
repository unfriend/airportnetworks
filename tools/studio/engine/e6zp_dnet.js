// =============================================================== DATA NETWORKS ==
// (slice N2; the owner, 6 December 2026: the studio's Data network first, stories later; docs/plan-2026-12-06.md, row 7;
// tools/nets/SPEC.md) A data network (kind w, the state's w.<id>, layout.json's datanets, NETK.LIMITS.nets a scene) is a
// network of up to 100,000 nodes from a folder of the scene's own files, drawn by NETD (e2_scene.js, taken through
// taken.txt): a pack (net.bin, made on a laptop by tools/nets/), its picture pages (pages/page-00.bin ..., KTX2) and its
// 512-pixel pictures in bundles (big/big-00.bin ...); or only wwiznet's tables (nodes.tsv, edges.tsv, config.json), packed
// here for up to 20,000 nodes with x y z, as discs. Larger, or without coordinates: Convert on a laptop. It stands in the
// scene and is placed, moved, turned, sized and locked as a screen is (its width w, 2 m by default: the layout's longest
// side). Using it (editing off, by anyone, a visitor too): pointing at a node shows its name (a pick every 100 ms at most,
// none while its nodes glide to another layout), a press selects it (its neighbours and links lit) and opens a card beside
// the network (its 512-pixel picture, fetched by one byte-range request from its bundle, its name, its values and its
// address as a link through HOST.link: on a page in the click; in a headset a first press asks, a second within 8 s opens
// it as the trigger comes up). The selection is the circle's (wr.<id>: the pack's fingerprint, at most 12 nodes, the
// moment), or this device's alone with sync 'own'; a device whose pack is another ignores it and says the network changed.
// Never in layout.json, Undo, the draft or a log line. With editing on a press selects the item.

const DN_WMAX = 20, DN_TAB = 20000, DN_TAB_MB = 32, DN_SEL = 12, DN_BIG_MB = 32, DN_ARM = 8000, DN_SAY = 5000, DN_HOV = 100, DN_SLICE = 3;
const DN_LOOKS = ['pictures', 'discs', 'glow'], DN_LINKS = [0, 2000, 5000, 10000, 20000, 40000, 60000];
const DN_PAL = ['#46d9ff', '#ff6b8b', '#ffd166', '#7ae582', '#b388ff', '#ff9f43', '#4dd0e1', '#f78fb3', '#c5e1a5', '#90caf9', '#ffab91', '#e6ee9c'];
const DN_ADD = 'A network from a folder of the scene\'s files: a pack made on a laptop (net.bin, its picture pages and pictures), or wwiznet\'s tables (nodes.tsv, edges.tsv) for up to 20,000 nodes with coordinates. Pointing at a node shows its name; a press shows its card, for everyone here.';
const DN_PW = 512, DN_TW = 512, DN_TH = 256;   // (the card's two canvases: its picture, its words)
// page: what the page's pointer points at ({ id, i, part }); armed: card id -> until when its link's second press opens it
// (a headset); said: id -> { text, until } (on the card); own: id -> selection (sync 'own': this device's alone); log: the
// last presses (tests: the item, the node, what came of it; never an address); cam: where the eye is, for NETD's pages;
// pageCam: the page's camera at its pick (the view moved since: what it pointed at is let go); lookO: the options a look
// is given each frame (one object, no garbage)
const DN = { list: [], rev: -1, page: null, pageCam: new THREE.Matrix4(), shift: false, armed: new Map(), said: new Map(), own: new Map(), log: [], folders: null, fRev: -1, cam: { matrixWorld: new THREE.Matrix4() }, bad: 0,
  lookO: { a: 0, hid: false, editing: false, hot: false, selected: false } };
Object.assign(STU, { wr: new Map() });
const dnRec = id => { const it = STU.items.get(id); return it && it.kind === 'w' ? it : null; };
// the laptop's conversion (engine/netconv.js, slice N3): a dataset (a wwiznet folder or a ZIP) made a set of the scene's
// files, made once when first asked: dnConv().inspectDataset(input) -> the plan (the Upload pane's row), dnConv().
// convertDataset(plan, { put(path, blob), stop }, onProgress) -> the files, put one at a time under the set's folder
let DN_CONV = null;
const dnConv = () => DN_CONV || (DN_CONV = makeNETC(NETK, { inflate: (b, n) => fflate.inflateSync(b, new Uint8Array(n)), basis: basisUrl }));
const dnPad = i => String(i).padStart(2, '0');
const dnSite = to => { try { return new URL(to).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const _dnv = new THREE.Vector3(), _dnv2 = new THREE.Vector3(), _dnm = new THREE.Matrix4(), _dno = new THREE.Vector3(1, 1, 1), _dnq = new THREE.Quaternion(), _dnWhite = new THREE.Color(1, 1, 1);
const _dnRay = new THREE.Raycaster();

// ---------------------------------------------------------------- the record --
// { name, p, q, w, src, look, links, size, color, label, lay, sync, locked, shows }: w 0.2 to 20 m (the layout's longest
// side); src the data folder in the scene (required); look pictures, discs or glow; links drawn (kept only when set; else
// DRAW.links), at most DRAW.linksMax; size, color, label a column of the nodes (kept only when set: else the pack's own
// sizes, colours, and names), lay a layout's name (kept only when set: else the first); sync 'own' (kept only when set)
const dnCol = v => (typeof v === 'string' && v.trim() && v.length <= 64 && !/[\u0000-\u001f\u007f]/.test(v) ? v : null);
function normDnet(x, P, has, name, one) {
  const q = has('q') ? quatOf(x.q) : [0, 0, 0, 1], src = typeof x.src === 'string' ? x.src.replace(/\/+$/, '') : '';
  if (!q || (has('w') && !fin(x.w)) || !okFile(src) || src.length > 160) return null;
  const r = { name: name('Data network'), p: P, q, w: has('w') ? r2(clamp(x.w, 0.2, DN_WMAX)) : 2, src, look: one('look', DN_LOOKS, 'pictures') };
  // (an optional field kept only when good, never as null: the record read again is the same record)
  if (Number.isInteger(x.links) && x.links >= 0) r.links = Math.min(x.links, DRAW.linksMax);
  for (const k of ['size', 'color', 'label', 'lay']) if (dnCol(x[k])) r[k] = x[k];
  if (x.sync === 'own') r.sync = 'own';
  return lockOf(x, showsOf(x, r));
}
const dnOwn = it => it.rec.sync === 'own';
// the selection (the room's wr.<id>, or this device's): { fp (the pack's fingerprint), n (at most 12 nodes, each once),
// at (the room's clock, ms) }; null: not one. An empty n: nothing selected (kept, so a clear reaches everyone)
function normWr(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v) || typeof v.fp !== 'string' || !/^[0-9a-f]{16}$/.test(v.fp) || !Array.isArray(v.n) || !fin(v.at) || v.at < 0) return null;
  const n = [...new Set(v.n.filter(i => Number.isInteger(i) && i >= 0 && i < 1e7))].slice(0, DN_SEL);
  return { fp: v.fp, n, at: Math.round(v.at) };
}
const wrOf = it => (dnOwn(it) ? DN.own.get(it.id) : STU.wr.get(it.id)) || null;
function wrSet(it, n) {
  const D = it.dn;
  if (!D || !D.P) return;
  const v = { fp: D.P.fp, n: n.slice(0, DN_SEL), at: Math.round(behNow()) };
  if (dnOwn(it)) DN.own.set(it.id, v); else STU.wr.set(it.id, v);   // (a new object each time: roomState compares by reference)
  dirty();
}
const dnetSub = r => 'Data network · ' + r.src;

// ----------------------------------------------------------------------- looks --
const DN_BOX = new THREE.BoxGeometry(1, 1, 1), DN_EDGE = new THREE.EdgesGeometry(DN_BOX), DN_PLANE = new THREE.PlaneGeometry(1, 1);
function dnCanvas(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; }
function dnetLook(id) {
  const body = new THREE.Group(), deco = new THREE.Group(), col = LOOKS.colOf(id), mid = new THREE.Group();
  // (the unseen box the editing pointer finds, and the outline while editing: the layout's box, as NETD fits it)
  const hit = LOOKS.unseen(new THREE.Mesh(DN_BOX, new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })));
  const line = LOOKS.batched(new THREE.LineSegments(DN_EDGE, new THREE.LineBasicMaterial({ color: 0xffffff })), 'line'); line.renderOrder = 6; line.visible = false;
  body.add(mid, hit, line);
  const name = LOOKS.tag(30); deco.add(name);
  // the card: a root of its own in the items' frame (its picture above, its words below, each read the right way round from
  // behind too), and the pointed-at node's name, a tag of its own
  const card = new THREE.Group(), pcv = dnCanvas(DN_PW, DN_PW), tcv = dnCanvas(DN_TW, DN_TH), ptex = scrTex(pcv), ttex = scrTex(tcv);
  const pm = new THREE.MeshBasicMaterial({ map: ptex, toneMapped: false }), tm = new THREE.MeshBasicMaterial({ map: ttex, toneMapped: false });
  const pic = new THREE.Mesh(DN_PLANE, pm), picB = new THREE.Mesh(DN_PLANE, pm), text = new THREE.Mesh(DN_PLANE, tm), textB = new THREE.Mesh(DN_PLANE, tm);
  pic.position.y = picB.position.y = 0.25; text.position.y = textB.position.y = -0.5; text.scale.y = textB.scale.y = 0.5;
  picB.rotation.y = textB.rotation.y = Math.PI; picB.position.z = textB.position.z = -0.002;
  card.add(pic, picB, text, textB); card.visible = false;
  const tip = LOOKS.tag(30); tip.visible = false;
  const L = { body, deco, mid, hit, line, name, col, card, pcv, tcv, ptex, ttex, pm, tm, pic, picB, text, textB, tip, box: [1, 1, 1], cardW: 0.5,
    look(o) {
      line.visible = !!o.editing && (o.hid || o.hot || o.selected);
      if (line.visible) line.material.color.set(col).lerp(_dnWhite, o.selected || o.hot ? 0.6 : 0.1);
      mid.visible = !o.hid && o.a > 0.002;
      name.visible = !!o.editing && !(o.hot || o.selected);
    },
    drop() { for (const m of [hit.material, line.material, pm, tm]) m.dispose(); ptex.dispose(); ttex.dispose(); name.userData.drop(); tip.userData.drop(); },
  };
  return L;
}
// a record taken (applyRec; room: it came from the room): its tag; the rest (its data, its look, its layout) in its step
// (dnetsStep); another column for its names: its card drawn again (a look, size or colour remakes it anyway)
function dnetRec(it, was, room) {
  it.look.name.userData.set(tagName(it.rec) + ' · data network', it.look.col, 0.075);
  if (was && was.label !== it.rec.label && it.dn) it.dn.cardK = '';
  if (!was || was.sync === it.rec.sync) return;
  // (Selection for changed: shown afresh. Changed here, by its act or by Undo: what this device shows stays what
  // it shows. To each person's own: the room's selection becomes this device's (the room's key goes: roomState); to
  // everyone here again: this device's becomes the circle's, at this moment, never a stale one the room had before, as a
  // screen's play comes back paused (e6q_screens.js). From the room: its selection comes with it (collabApply), each
  // device's own let go, and none kept from the room when it turns to each person's own)
  if (it.dn) it.dn.selW = undefined;
  const own = it.rec.sync === 'own';
  if (room) { if (!own) DN.own.delete(it.id); return; }
  if (own) { const W = STU.wr.get(it.id); if (W) DN.own.set(it.id, W); STU.wr.delete(it.id); return; }
  const W = DN.own.get(it.id);
  if (W && W.n.length) STU.wr.set(it.id, { fp: W.fp, n: W.n.slice(), at: Math.round(behNow()) }); else STU.wr.delete(it.id);
  DN.own.delete(it.id);
}
function dnetDrop(it) {
  dnUnmake(it);
  if (it.dn) { it.dn.gen++; it.dn = null; }
  if (it.dnPic && it.dnPic.url) URL.revokeObjectURL(it.dnPic.url);
  it.dnPic = null;
  const L = it.look;
  if (L.card.parent) L.card.parent.remove(L.card);
  if (L.tip.parent) L.tip.parent.remove(L.tip);
  DN.armed.delete(it.id); DN.said.delete(it.id); DN.own.delete(it.id); STU.wr.delete(it.id);
  if (DN.page && DN.page.id === it.id) DN.page = null;
}
// its box in the items' frame (the layout's box as fitted, at its width)
function dnetBox(it, out) {
  const s = it.holder.scale.x, b = it.look.box;
  _dnm.compose(it.holder.position, it.holder.quaternion, _dno);
  out.makeEmpty();
  for (let k = 0; k < 8; k++) out.expandByPoint(_dnv.set((k & 1 ? 0.5 : -0.5) * b[0] * s, (k & 2 ? 0.5 : -0.5) * b[1] * s, (k & 4 ? 0.5 : -0.5) * b[2] * s).applyMatrix4(_dnm));
  return out;
}

// --------------------------------------------------------------- its data --
// The folder's files as the listing has them: a pack (net.bin), else the tables (nodes.tsv and edges.tsv), else none. The
// key holds their versions, so a file changed on the relay is read again
function dnSrcOf(src) {
  const f = STU.fileMap.get(src + '/net.bin');
  if (f) return { kind: 'pack', key: 'p|' + (f.at || '') + '|' + f.bytes, bytes: +f.bytes || 0 };
  const a = STU.fileMap.get(src + '/nodes.tsv'), b = STU.fileMap.get(src + '/edges.tsv');
  if (a && b) return { kind: 'tables', key: 't|' + (a.at || '') + '|' + a.bytes + '|' + (b.at || '') + '|' + b.bytes, bytes: (+a.bytes || 0) + (+b.bytes || 0) };
  return { kind: 'none', key: 'none', bytes: 0 };
}
// the scene's data folders (the Add pane, a card's Data rows): each folder holding a pack or the two tables
function dnFolders() {
  if (DN.fRev === STU.files && DN.folders) return DN.folders;   // (a listing is a new array, never changed in place)
  const seen = new Map();
  for (const f of STU.files) {
    const m = /^(.+)\/(net\.bin|nodes\.tsv|edges\.tsv)$/.exec(f.path);
    if (!m || /\/(pages|big)$/.test(m[1])) continue;
    const e = seen.get(m[1]) || { path: m[1], pack: false, nodes: false, edges: false, bytes: 0 };
    if (m[2] === 'net.bin') e.pack = true; else if (m[2] === 'nodes.tsv') e.nodes = true; else e.edges = true;
    seen.set(m[1], e);
  }
  // (a converted set's tables, kept under originals/ as the relay takes them: originals/data/<name>/ for data/<name>/,
  // slice N3, e7b_upload.js; its pack's own, never a network of their own, also while its pack is not up yet)
  DN.folders = [...seen.values()].filter(e => (e.pack || (e.nodes && e.edges)) && !/^originals\/data\//.test(e.path)).sort((a, b) => (a.path < b.path ? -1 : 1));
  // (its size: everything in the folder, its pictures' pages and bundles too)
  for (const e of DN.folders) for (const f of STU.files) if (f.path.startsWith(e.path + '/')) e.bytes += +f.bytes || 0;
  DN.fRev = STU.files;
  return DN.folders;
}
// a file of the scene, fetched (the relay's password in a header, never in an address: call)
const dnGet = (p, o) => call(fileUrl(p), Object.assign({ cache: 'no-cache' }, o || {}));
// One stage a frame, so no frame does two long things: the folder's files fetched; the tables read and packed; the pack's
// fingerprint checked, about 3 ms of it a frame (NETK.verifier: a pack of 100,000 nodes is about 25 MB, 15 to 35 ms to hash
// on the cloud machine); the pack read (its arrays checked); NETD made. D: { key, gen, state, why, buf, vf, files, P, net,
// mk, lay, links, desc, ms }. ms: the long stages' times, for the bench (tables, read and make each one frame's work: up to
// 20,000 nodes' tables; a pack's arrays; NETD made for 100,000 nodes; verify the hashing's sum and most, its frames):
// unmeasured on a Quest; one past a frame is to be split into parts or put in a worker
// States: 'wait' (the listing), 'fetch', 'tables', 'verify', 'read', 'make', 'ready', 'none' (no data there), 'convert'
// (too large or no coordinates to pack here), 'failed'
function dnLoad(it) {
  const r = it.rec;
  if (STU.listing !== 'ok') { if (!it.dn) it.dn = { key: '', gen: 0, state: 'wait', why: '' }; return; }
  const S = dnSrcOf(r.src);
  let D = it.dn;
  if (!D || D.key !== S.key) {
    dnUnmake(it);
    D = it.dn = { key: S.key, gen: (D ? D.gen : 0) + 1, state: 'fetch', why: '', P: null, net: null, desc: '', ms: {} };
    it.dnPic = null; it.look.card.visible = false;
    const g = D.gen, still = () => it.dn === D && D.gen === g && STU.items.get(it.id) === it;
    const fail = e => { if (still()) { D.state = 'failed'; D.why = String((e && e.message) || e); dirty(); } };
    const F = r.src;
    // (its description beside it, else beside its tables under originals/: a set converted in the Upload pane)
    const dd = [F + '/data_description.txt', 'originals/' + F + '/data_description.txt'].find(p => STU.fileMap.has(p));
    if (dd) dnGet(dd).then(x => x.text()).then(t => { if (still()) { D.desc = words(t, 600); dirty(); } }, () => {});
    if (S.kind === 'none') { D.state = 'none'; D.why = `No network in ${F}: it needs net.bin, or nodes.tsv and edges.tsv.`; return; }
    if (S.kind === 'pack') { dnGet(F + '/net.bin').then(x => x.arrayBuffer()).then(b => { if (still()) { D.buf = b; D.state = 'verify'; } }, fail); return; }
    // (the tables: at most 32 MB, packed here for at most 20,000 nodes with coordinates; else Convert on a laptop)
    if (S.bytes > DN_TAB_MB * 1048576) { D.state = 'convert'; D.why = `Its tables are over ${DN_TAB_MB} MB: convert it on a laptop (tools/nets/pack.mjs).`; return; }
    const txt = p => (STU.fileMap.has(p) ? dnGet(p).then(x => x.text()) : Promise.resolve(null));
    Promise.all([txt(F + '/nodes.tsv'), txt(F + '/edges.tsv'), txt(F + '/config.json')]).then(([nodes, edges, config]) => { if (still()) { D.files = { nodes, edges, config }; D.state = 'tables'; } }, fail);
    return;
  }
  if (D.state === 'tables') {
    const t0 = performance.now();
    try {
      const T = NETK.tables(D.files);
      D.files = null;
      if (T.n > DN_TAB) { D.state = 'convert'; D.why = `${T.n.toLocaleString('en-GB')} nodes: over the ${DN_TAB.toLocaleString('en-GB')} the studio packs itself. Convert it on a laptop (tools/nets/pack.mjs).`; return; }
      if (!T.nodes.cols.some(c => /^x(_|$)/.test(c.name))) { D.state = 'convert'; D.why = 'Its nodes have no coordinates (x, y, z): lay it out and convert it on a laptop.'; return; }
      const u = NETK.pack(T, { pics: false });   // (no picture pages made here: its nodes are discs, a card's picture its own file)
      D.buf = u.buffer.byteLength === u.length ? u.buffer : u.slice().buffer; D.state = 'verify';
    } catch (e) { D.state = 'failed'; D.why = String((e && e.message) || e); }
    D.ms.tables = Math.round(performance.now() - t0);
    dirty();
    return;
  }
  if (D.state === 'verify') {
    const t0 = performance.now();
    if (!D.vf) D.vf = NETK.verifier(D.buf);
    let ok;
    for (;;) { ok = D.vf.step(1 << 16); if (ok !== undefined || performance.now() - t0 >= DN_SLICE) break; }   // (256 KB a step)
    const t = performance.now() - t0, M = D.ms;
    M.verify = Math.round(((M.verify || 0) + t) * 10) / 10; M.verifyMost = Math.max(M.verifyMost || 0, Math.round(t * 10) / 10); M.verifyFrames = (M.verifyFrames || 0) + 1;
    if (ok === undefined) return;
    D.vf = null;
    if (ok) D.state = 'read'; else { D.state = 'failed'; D.why = 'a network pack whose fingerprint does not match its bytes'; D.buf = null; }
    dirty();
    return;
  }
  if (D.state === 'read') {
    const t0 = performance.now();
    try { D.P = NETK.load(D.buf); D.state = 'make'; } catch (e) { D.state = 'failed'; D.why = String((e && e.message) || e); }   // (its fingerprint checked: verify)
    D.ms.read = Math.round(performance.now() - t0);
    D.buf = null;
    dirty();
    return;
  }
  if (D.state === 'make') { const t0 = performance.now(); dnMake(it); D.ms.make = Math.round(performance.now() - t0); dirty(); return; }
  if (D.state === 'ready') {
    // (looked at again only when the record is another, a new one each change: no work and no garbage in a frame that
    // changes nothing; its look, size or colour column changed: made again from the same pack; its layout glides; its
    // links drawn anew)
    if (D.rec === r) return;
    D.rec = r;
    if (dnMkNot(r, D.mk)) { dnUnmake(it); D.state = 'make'; D.rec = null; return; }
    const l = dnLay(D.P, r);
    if (l !== D.lay) { D.lay = l; D.net.layout(l, performance.now() / 1000, 1.5); dnFit(it); }
    const k = r.links === undefined ? DRAW.links : r.links;
    if (k !== D.links) { D.links = k; D.net.links(k); }
  }
}
// what NETD is made with (its look, size and colour columns): another one remakes it (compared field by field, no string
// made for it)
const dnMk = r => ({ look: r.look, size: r.size || '', color: r.color || '' });
const dnMkNot = (r, m) => !m || r.look !== m.look || (r.size || '') !== m.size || (r.color || '') !== m.color;
const dnLay = (P, r) => Math.max(0, r.lay ? P.layouts.indexOf(r.lay) : 0);
// NETD made for the record: its pages fetched as the scene's files; pictures only where the chip takes a page that size
function dnMake(it) {
  const D = it.dn, r = it.rec, P = D.P, F = r.src, pics = P.head.pics;
  const maxT = GL.renderer && GL.renderer.capabilities ? GL.renderer.capabilities.maxTextureSize : 4096;
  D.big = !!(pics && Math.max(pics.w, pics.h) > maxT);
  const Q = dnView(P, r);
  try {
    D.net = NETD.make(Q, { renderer: GL.renderer, look: r.look, size: 1, layout: dnLay(P, r), links: r.links === undefined ? DRAW.links : r.links, name: 'dnet ' + it.id, basis: 'basis/',
      pages: pics && !D.big ? i => dnGet(F + '/pages/page-' + dnPad(i) + '.bin').then(x => x.arrayBuffer()) : null });
  } catch (e) { D.state = 'failed'; D.why = String((e && e.message) || e); return; }
  D.mk = dnMk(r); D.lay = D.net.layoutNow(); D.links = r.links === undefined ? DRAW.links : r.links; D.selW = undefined; D.hov = -1; D.tipI = -1; D.rec = r; D.cardK = '';
  it.look.mid.add(D.net.group);
  D.state = 'ready';
  dnFit(it);
  wkTouch(it.holder);
}
function dnUnmake(it) { const D = it.dn; if (D && D.net) { D.net.dispose(); D.net = null; wkTouch(it.holder); } }
// the layout's box as NETD fits it (its longest side 1): the unseen box and the outline
function dnFit(it) {
  const D = it.dn, L = it.look;
  if (!D || !D.P) return;
  const b = D.P.head.layouts[D.lay || 0], e = Math.max(b.hi[0] - b.lo[0], b.hi[1] - b.lo[1], b.hi[2] - b.lo[2]) || 1;
  L.box = [0, 1, 2].map(a => Math.max(0.02, (b.hi[a] - b.lo[a]) / e) + 0.04);
  L.hit.scale.fromArray(L.box); L.line.scale.fromArray(L.box);
  wkTouch(it.holder);
}
// the pack as the record shows it: its sizes from another number column, its colours from a column (a number column a
// ramp from blue to amber, a text column a colour a value); the pack itself never changed
function dnView(P, r) {
  if (!r.size && !r.color) return P;
  const Q = Object.create(P), n = P.n, C = P.head.cols, cs = name => C.find(c => c.name === name) || null;
  const sc = r.size && r.size !== 'degree' ? cs(r.size) : null;
  if (r.size === 'degree' || (sc && sc.a)) {
    const v = i => (sc ? P[sc.a][i] : Math.log1p(P.ro[i + 1] - P.ro[i])), out = new Float32Array(n);
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < n; i++) { const x = v(i); if (Number.isFinite(x)) { if (x < lo) lo = x; if (x > hi) hi = x; } }
    for (let i = 0; i < n; i++) { const x = v(i); out[i] = !Number.isFinite(x) ? 0 : hi > lo ? (x - lo) / (hi - lo) : 0.5; }
    Q.size = out;
  }
  const cc = r.color ? cs(r.color) : null;
  if (cc) {
    const out = new Uint8Array(4 * n), put = (i, c) => { out[4 * i] = (c >> 16) & 255; out[4 * i + 1] = (c >> 8) & 255; out[4 * i + 2] = c & 255; out[4 * i + 3] = 255; };
    if (cc.a) {
      const a = P[cc.a];
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < n; i++) if (Number.isFinite(a[i])) { if (a[i] < lo) lo = a[i]; if (a[i] > hi) hi = a[i]; }
      const A = [0x2c, 0x7b, 0xd6], B = [0xff, 0xb3, 0x3b];
      for (let i = 0; i < n; i++) { const t = Number.isFinite(a[i]) && hi > lo ? (a[i] - lo) / (hi - lo) : 0.5; put(i, (Math.round(A[0] + (B[0] - A[0]) * t) << 16) | (Math.round(A[1] + (B[1] - A[1]) * t) << 8) | Math.round(A[2] + (B[2] - A[2]) * t)); }
    } else {
      const seen = new Map();
      for (let i = 0; i < n; i++) { const s = P.str(cc.f, i); let k = seen.get(s); if (k === undefined) { k = seen.size; seen.set(s, k); } put(i, parseInt(DN_PAL[k % DN_PAL.length].slice(1), 16)); }
    }
    Q.col = out;
  }
  return Q;
}
// what a node is called (its label column, else its name, else its id) and its values for the card
function dnName(it, i) {
  const P = it.dn.P, r = it.rec, c = r.label ? P.head.cols.find(x => x.name === r.label) : null;
  let s = '';
  if (r.label === 'id') s = P.id(i); else if (c) s = c.a ? dnNum(P[c.a][i]) : P.str(c.f, i);
  return words(s || P.name(i) || P.id(i), 80);
}
const dnNum = v => (Number.isFinite(v) ? (Math.abs(v) >= 1e5 || (Math.abs(v) < 1e-3 && v !== 0) ? v.toExponential(2) : String(+v.toPrecision(4))) : '-');
function dnValues(it, i) {
  const P = it.dn.P, r = it.rec, C = P.head.cols, first = [r.color, r.size].filter(Boolean), out = [];
  const order = C.filter(c => first.includes(c.name)).concat(C.filter(c => !first.includes(c.name) && c.name !== r.label));
  for (const c of order) {
    if (out.length >= 3) break;
    const v = c.a ? dnNum(P[c.a][i]) : words(P.str(c.f, i), 40);
    if (v !== '') out.push([c.name.replace(/_[nca]$|_norm$/, ''), v]);
  }
  return out;
}

// ------------------------------------------------------------------ its picture --
// node i's 512-pixel picture: one byte-range request to its bundle; a server that sends the whole file is read only as far
// as the picture's end (32 MB at most), then let go; a part (206) whose Content-Range names another range (a proxy's) is
// refused, as is one of another length. As a Blob made into an image (never an address on the canvas). Kept a node, by
// its pack's version (D.key: net.bin's time and size): a bundle replaced beside the same pack is read again only when the
// pack changes (a new pack names its bundles' places anew); one that failed is fetched again at the next selection
function dnPicFor(it, i) {
  const D = it.dn, P = D.P, B = P.bigOf ? P.bigOf(i) : null, key = D.key + '|' + i;
  if (it.dnPic && it.dnPic.key === key) return it.dnPic;
  if (it.dnPic && it.dnPic.url) URL.revokeObjectURL(it.dnPic.url);
  const e = it.dnPic = { key, i, state: 'loading', img: null, url: '' };
  const still = () => it.dnPic === e && STU.items.get(it.id) === it;
  const done = s => { if (still()) { e.state = s; it.dn && (it.dn.cardK = ''); dirty(); } };
  if (!B) {
    // (no bundle, as in tables packed here: the image column's own file in the folder, if it is there and not too big)
    const im = String(P.image ? P.image(i) : '').trim(), f = im && okFile(im) && kindOf(im) === 'image' ? STU.fileMap.get(it.rec.src + '/' + im) : null;
    if (!f || f.bytes > DN_BIG_MB * 1048576) { e.state = 'none'; return e; }
    dnGet(f.path).then(x => { if (!x.ok) throw new Error('HTTP ' + x.status); return x.blob(); }).then(b => {
      if (!still()) return;
      e.url = URL.createObjectURL(b);
      const g = new Image();
      g.onload = () => { if (still()) { e.img = g; done('ready'); } };
      g.onerror = () => done('failed');
      g.src = e.url;
    }).catch(() => done('failed'));
    return e;
  }
  const path = it.rec.src + '/big/big-' + dnPad(B.b) + '.bin';
  if (!STU.fileMap.has(path)) { e.state = 'none'; return e; }
  dnGet(path, { headers: { Range: `bytes=${B.off}-${B.off + B.len - 1}` } }).then(async x => {
    if (!x.ok) throw new Error('HTTP ' + x.status);
    if (x.status === 206) {
      const cr = /^bytes (\d+)-(\d+)\//.exec(x.headers.get('Content-Range') || '');   // (absent where a server keeps it unseen: the length still checked)
      if (cr && (+cr[1] !== B.off || +cr[2] !== B.off + B.len - 1)) { try { x.body && x.body.cancel(); } catch (er) { /* gone */ } throw new Error('another range'); }
      return x.blob();
    }
    if (B.off + B.len > DN_BIG_MB * 1048576) { try { x.body && x.body.cancel(); } catch (er) { /* gone */ } throw new Error('no byte ranges'); }
    // (a whole file sent: read up to the picture's end, the rest let go)
    const rd = x.body.getReader(), parts = [];
    let got = 0;
    while (got < B.off + B.len) { const s = await rd.read(); if (s.done) break; parts.push(s.value); got += s.value.length; }
    try { rd.cancel(); } catch (er) { /* done */ }
    const all = new Uint8Array(got); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
    if (got < B.off + B.len) throw new Error('cut short');
    return new Blob([all.subarray(B.off, B.off + B.len)]);
  }).then(b => {
    if (!still()) return;
    if (b.size !== B.len) throw new Error('not its picture');
    e.url = URL.createObjectURL(new Blob([b], { type: B.type }));
    const im = new Image();
    im.onload = () => { if (still()) { e.img = im; done('ready'); } };
    im.onerror = () => done('failed');
    im.src = e.url;
  }).catch(() => done('failed'));
  return e;
}

// ------------------------------------------------------------------ the card --
// its two faces drawn again only when what they show changes (the selection, its picture's state, the link's asking)
function dnCardDraw(it, i, now, changed) {
  const L = it.look, D = it.dn, P = D.P, x = L.pcv.getContext('2d'), t = L.tcv.getContext('2d');
  const e = i >= 0 ? dnPicFor(it, i) : null;
  // the picture (or what stands for it)
  x.fillStyle = '#0b1322'; x.fillRect(0, 0, DN_PW, DN_PW);
  if (e && e.img) {
    const w = e.img.naturalWidth || DN_PW, h = e.img.naturalHeight || DN_PW, k = Math.min(DN_PW / w, DN_PW / h);
    x.drawImage(e.img, (DN_PW - w * k) / 2, (DN_PW - h * k) / 2, w * k, h * k);
  } else {
    x.textAlign = 'center'; x.textBaseline = 'middle';
    cvsFit(x, changed ? 'The network changed' : !e || e.state === 'none' ? 'No picture' : e.state === 'loading' ? 'Loading its picture...' : 'Its picture could not be read', 34, 600, '#8ea3bf', DN_PW / 2, DN_PW / 2, DN_PW - 40, 20);
  }
  // the words: its name, its id and links, three values, its address (the link) at the bottom, a cross to close
  t.fillStyle = '#0a121e'; t.fillRect(0, 0, DN_TW, DN_TH);
  t.fillStyle = L.col; t.fillRect(0, 0, DN_TW, 6);
  t.textAlign = 'left'; t.textBaseline = 'alphabetic';
  cvsFit(t, '✕', 34, 700, '#8ea3bf', DN_TW - 44, 46, 40, 20);
  if (changed) {
    cvsFit(t, 'The network changed', 36, 700, '#f2f6fc', 20, 52, DN_TW - 80, 20);
    t.font = `400 24px B612, ${CVS_FONT}`; t.fillStyle = '#c9d6e8';
    cvsWrap(t, 'This device has another version of its data than the one the selection was made in.', DN_TW - 40).slice(0, 3).forEach((s, k) => t.fillText(s, 20, 98 + k * 32));
  } else {
    cvsFit(t, dnName(it, i), 36, 700, '#f2f6fc', 20, 52, DN_TW - 80, 20);
    const deg = P.ro[i + 1] - P.ro[i];
    cvsFit(t, `${P.id(i)} · ${deg} link${deg === 1 ? '' : 's'}`, 24, 400, '#8ea3bf', 20, 88, DN_TW - 40, 16);
    dnValues(it, i).forEach(([k, v], j) => cvsFit(t, `${k}: ${v}`, 24, 400, '#c9d6e8', 20, 124 + j * 30, DN_TW - 40, 16));
    const to = P.url(i), ok = to && !linkRule(to), sd = DN.said.get(it.id), armed = (DN.armed.get(it.id) || 0) > now;
    t.fillStyle = ok ? 'rgba(70,217,255,0.14)' : 'rgba(255,255,255,0.05)'; t.fillRect(0, DN_TH - 56, DN_TW, 56);
    const foot = sd && now < sd.until ? sd.text : armed ? 'This leaves the headset view: press again' : ok ? '↗ ' + dnSite(to) : to ? 'Its address is not one a card opens' : 'No address';
    cvsFit(t, foot, 26, 700, ok ? '#46d9ff' : '#8ea3bf', 20, DN_TH - 19, DN_TW - 40, 16);
  }
  L.ptex.needsUpdate = true; L.ttex.needsUpdate = true;
  D.draws = (D.draws || 0) + 1;
}
// where the card stands: beside the network's box, on its right, upright as the item is turned, its width a third of the
// network's (0.35 to 0.7 m)
function dnCardPlace(it) {
  const L = it.look, s = it.holder.scale.x, cw = clamp(0.3 * s, 0.35, 0.7);
  L.cardW = cw;
  L.card.position.copy(it.holder.position).add(_dnv.set(L.box[0] * s / 2 + 0.06 + cw / 2, 0, 0).applyQuaternion(it.holder.quaternion));
  L.card.quaternion.copy(it.holder.quaternion);
  L.card.scale.setScalar(cw);
  wkChk(L.card);
}

// ------------------------------------------------------------------ every frame --
// each network's data (one stage a frame), its look as a screen's (the outline, its tag), NETD's frame (its pages, a glide),
// its selection as the room or this device has it, its card and the pointed-at node's name
function dnetsStep(editing, now) {
  if (DN.rev !== STU.rev) { DN.rev = STU.rev; DN.list = []; for (const it of STU.items.values()) if (it.kind === 'w') DN.list.push(it); }
  if (!DN.list.length) return;
  if (DN.armed.size) for (const [id, t] of DN.armed) if (now > t) { DN.armed.delete(id); const it = dnRec(id); if (it && it.dn) it.dn.cardK = ''; }
  if (DN.said.size) for (const [id, s] of DN.said) if (now > s.until) { DN.said.delete(id); const it = dnRec(id); if (it && it.dn) it.dn.cardK = ''; }
  // (the eye: the headset's or the page's camera, for NETD's nearest pages first)
  if (XR.on && GL.renderer.xr.isPresenting) DN.cam.matrixWorld.makeTranslation(XR.head.x, XR.head.y, XR.head.z);
  else { GL.camera.updateMatrixWorld(); DN.cam.matrixWorld.copy(GL.camera.matrixWorld); }
  // (the page's pointed-at node let go while editing, and once the view moved under a still mouse: a walk, an orbit's ease,
  // a zoom; the mouse's next move picks again. Its leaving the canvas and a touch let it go too: e7_explore.js)
  if (DN.page && (editing || dnMoved(DN.cam.matrixWorld, DN.pageCam))) DN.page = null;
  const O = DN.lookO;
  const secs = now / 1000;
  let did = false;   // (one stage of loading a frame, across every network)
  for (const it of DN.list) {
    const L = it.look;
    it.fa = it.sa;
    it.holder.visible = it.a > 0.002 || editing;
    O.a = it.a; O.hid = it.hid; O.editing = editing; O.hot = editing && STU.hover === it.id; O.selected = editing && STU.sel === it.id;
    L.look(O);
    L.deco.visible = editing && it.holder.visible;
    if (L.deco.visible) { L.deco.position.copy(it.holder.position); L.deco.quaternion.copy(it.holder.quaternion); L.name.position.set(0, it.holder.scale.x * L.box[1] / 2 + 0.06, 0); decoChk(L); }
    if (!did || (it.dn && it.dn.state === 'ready')) { const st = it.dn && it.dn.state; dnLoad(it); if (!it.dn || it.dn.state !== st || st === 'verify') did = true; }   // (a frame's share of hashing is its stage too)
    const D = it.dn, net = D && D.net;
    if (net) {
      if (it.holder.visible && L.mid.visible) net.update(secs, DN.cam);
      if (net.gliding()) wkTouch(it.holder);
    }
    // the selection: the room's (or this device's) when its pack is this one; another pack's said on the card. Worked out
    // again only when it is another object (a new one each change, as roomState compares them)
    const W = net && it.shown && !it.notHere ? wrOf(it) : null;
    // (a new selection, anyone's: a picture that could not be read is fetched again)
    if (net && W !== D.selW) {
      D.selW = W; D.same = !!W && W.fp === D.P.fp; D.sel = D.same ? W.n.filter(i => i < D.P.n) : []; net.select(D.sel); D.cardK = '';
      if (it.dnPic && it.dnPic.state === 'failed') { if (it.dnPic.url) URL.revokeObjectURL(it.dnPic.url); it.dnPic = null; }
    }
    const same = !!net && D.same, sel = net ? D.sel : null;
    // (the card: this pack's selection of a node or more; another pack's, saying the network changed, only while it holds
    // a node: a clear, kept in the room as an empty list so it reaches everyone, shows none here either)
    const showCard = !!net && !!W && (same ? sel.length > 0 : W.n.length > 0) && it.holder.visible && L.mid.visible;
    if (showCard !== L.card.visible) { L.card.visible = showCard; wkTouch(L.card); }
    if (showCard) {
      if (!L.card.parent) GL.items.add(L.card);
      dnCardPlace(it);
      // (its faces drawn again only when cardK was let go: a new selection, its picture's state, the link's asking, a word
      // said, each of their ends)
      if (!D.cardK) { D.cardK = 'drawn'; dnCardDraw(it, same ? sel[sel.length - 1] : -1, now, !same); }
    }
    // the pointed-at node's name, over it (the page's pointer or a hand's ray: dnetRay, dnetPagePoint)
    let hv = -1;
    if (net && !editing && it.shown && !it.notHere && !net.gliding()) {
      if (DN.page && DN.page.id === it.id && DN.page.part === 'node') hv = DN.page.i;
      for (const c of XR.ctrls || []) if (hv < 0 && c.dnH && c.dnH.id === it.id && c.dnH.part === 'node' && c.hover && c.hover.kind === 'dnet') hv = c.dnH.i;
    }
    if (net && hv !== D.hov) { D.hov = net.hoverAt(hv); }
    const tipOn = hv >= 0;
    if (tipOn) {
      if (!L.tip.parent) GL.items.add(L.tip);
      if (D.tipI !== hv || D.tipR !== it.rec) { D.tipI = hv; D.tipR = it.rec; L.tip.userData.set(dnName(it, hv), L.col, 0.06); }   // (its name read again only for another node or record)
      dnNodeAt(it, hv, _dnv); GL.items.worldToLocal(_dnv); L.tip.position.copy(_dnv).y += 0.03; wkChk(L.tip);
    } else if (D) D.tipI = -1;
    if (tipOn !== L.tip.visible) { L.tip.visible = tipOn; wkTouch(L.tip); }
  }
}
// node i where it is drawn now, in the world (its layout's place through NETD's fit)
function dnNodeAt(it, i, out) {
  const D = it.dn, k = 3 * (D.net.layoutNow() * D.P.n + i), pos = D.P.pos;   // (the pack's places read in place: no view made a frame)
  D.net.inner.updateWorldMatrix(true, false);
  return out.set(pos[k], pos[k + 1], pos[k + 2]).applyMatrix4(D.net.inner.matrixWorld);
}

// --------------------------------------------------------------------- pointing --
// who may point and press: anyone with editing off (a visitor too), where it shows, the studio on show, its data drawn
const dnUsable = it => !!(it && it.kind === 'w' && it.dn && it.dn.net && STU.scene && !editOn() && it.shown && !it.notHere && it.holder.visible && it.look.mid.visible && APP.mode === 'explore');
// what a ray (a Raycaster in the world) meets first of every network: a card's words (their link or cross) or a node;
// { id, i, part ('node', 'link', 'close', 'card'), dist, point } or null. Never while a network's nodes glide
function dnetHit(rc) {
  let best = null;
  for (const it of DN.list) {
    if (!dnUsable(it)) continue;
    const L = it.look, net = it.dn.net;
    if (L.card.visible) {
      L.card.updateMatrixWorld(true);
      const h = rc.intersectObjects([L.text, L.textB, L.pic, L.picB], false)[0];
      if (h && (!best || h.distance < best.dist)) {
        let part = 'card';
        if ((h.object === L.text || h.object === L.textB) && h.uv) {
          const px = h.uv.x * DN_TW, py = (1 - h.uv.y) * DN_TH;   // (the back is the plane turned half round: its u reads the same way)
          part = py > DN_TH - 56 ? 'link' : px > DN_TW - 64 && py < 64 ? 'close' : 'card';
        }
        best = { id: it.id, i: -1, part, dist: h.distance, point: h.point.clone() };
      }
    }
    if (net.gliding()) continue;
    const i = net.pick(rc.ray.origin, rc.ray.direction);
    if (i < 0) continue;
    const p = dnNodeAt(it, i, new THREE.Vector3()), d = p.distanceTo(rc.ray.origin);
    if (!best || d < best.dist) best = { id: it.id, i, part: 'node', dist: d, point: p };
  }
  return best;
}
// a hand's ray (xrPoint): picked every 100 ms at most a hand, its last pick kept between
function dnetRay(rc, c) {
  if (!DN.list.length || editOn()) { c.dnH = null; return null; }
  const now = performance.now();
  if (c.dnT && now - c.dnT < DN_HOV) return c.dnH;
  c.dnT = now;
  return (c.dnH = dnetHit(rc));
}
// the page's pointer (its 100 ms pick, e7_explore.js), against what else it meets (visitPick's): true when a network is nearer
function dnetPagePoint(rc, other) {
  const h = DN.list.length && !editOn() ? dnetHit(rc) : null, on = !!h && (!other || h.dist <= other.dist);
  DN.page = on ? h : null;
  if (on) { GL.camera.updateMatrixWorld(); DN.pageCam.copy(GL.camera.matrixWorld); }
  return on;
}
// (the view moved since: a millimetre or a thousandth of a turn in any of its matrix's numbers)
function dnMoved(a, b) { const x = a.elements, y = b.elements; for (let k = 0; k < 16; k++) if (Math.abs(x[k] - y[k]) > 1e-3) return true; return false; }
// a hand's trigger on a data network (xrPress): picked again along the hand's ray as it is now, never the last pick's node
// (kept up to 100 ms for the tip: dnetRay), so a press just after the ray left a node or the card's link presses what the
// ray is on; nothing there now, nothing pressed. One pick a press
function dnetPressHand(c) {
  _dnRay.set(c.o, c.d);
  const h = DN.list.length && !editOn() ? dnetHit(_dnRay) : null;
  c.dnH = h; c.dnT = performance.now();
  return h ? dnetPress(h, c, false) : false;
}
// a press (h: dnetHit's): a node selects it alone (Shift on a page: in or out of the selection, 12 at most; the same node
// alone again: nothing selected); the card's cross clears; its link opens (a page at once; a hand asks first, linkRelease)
function dnetPress(h, c, shift) {
  const it = dnRec(h && h.id);
  if (!dnUsable(it)) return false;
  const D = it.dn, W = wrOf(it), cur = W && W.fp === D.P.fp ? W.n : [], now = performance.now();
  if (h.part === 'node') {
    let n;
    if (shift) n = cur.includes(h.i) ? cur.filter(j => j !== h.i) : cur.concat(h.i).slice(-DN_SEL);
    else n = cur.length === 1 && cur[0] === h.i ? [] : [h.i];
    wrSet(it, n);
    DN.armed.delete(it.id); DN.said.delete(it.id);
    dnNote(it, h.i, n.length ? 'selected' : 'cleared');
    sfxAct(n.length ? 'pick' : 'click', 'world', h.point.toArray());
    if (c) buzz(c, 0.3, 20);
    return true;
  }
  if (h.part === 'close') { wrSet(it, []); dnNote(it, -1, 'closed'); sfxAct('click', 'world', h.point.toArray()); return true; }
  if (h.part !== 'link' || !(W && W.fp === D.P.fp && cur.length)) return true;
  const i = cur[cur.length - 1], to = D.P.url(i);
  if (!to || linkRule(to)) { dnSay(it, to ? 'Its address is not one a card opens' : 'No address', now); return true; }
  sfxAct('click', 'world', h.point.toArray());
  if (!c) { dnOpen(it, i); return true; }
  if ((DN.armed.get(it.id) || 0) >= now) { c.dnGo = it.id + ':' + i; return true; }
  DN.armed.clear(); DN.armed.set(it.id, now + DN_ARM); D.cardK = '';
  buzz(c, 0.3, 20);
  dnNote(it, i, 'asked');
  return true;
}
// the trigger up on a card's link asked for (xrInit's selectend, e8_xr.js): opened, inside the press
function dnetRelease(c) {
  const v = c && c.dnGo;
  if (!v) return;
  c.dnGo = '';
  const [id, s] = v.split(':'), it = dnRec(id), i = +s;
  if (dnUsable(it) && (DN.armed.get(id) || 0) >= performance.now()) dnOpen(it, i);
}
function dnOpen(it, i) {
  DN.armed.delete(it.id);
  const res = HOST.link ? HOST.link(it.dn.P.url(i)) : { ok: false, why: 'refused' };
  dnNote(it, i, res.ok ? (res.ended ? 'opened, session ended' : 'opened') : 'refused: ' + res.why);
  if (!res.ok) dnSay(it, res.why === 'bench' ? 'Links open nothing on the bench' : res.why === 'address' ? 'This address is refused' : 'The browser did not open it', performance.now());
  if (it.dn) it.dn.cardK = '';
  return res;
}
function dnSay(it, text, now) { DN.said.set(it.id, { text, until: now + DN_SAY }); if (it.dn) it.dn.cardK = ''; }
function dnNote(it, i, what) { DN.log.push({ id: it.id, i, what, at: Math.round(performance.now()) }); if (DN.log.length > 20) DN.log.shift(); }
// (anyone, editing or not: the item's card's Clear the selection)
const DN_ACT = { dnClear: id => { const it = dnRec(id || STU.sel); if (it && it.dn && it.dn.P) wrSet(it, []); } };

// -------------------------------------------------------------------- adding --
// a network 1.5 m in front of you, its middle 1.4 m up, facing you, 2 m across, from the folder given, selected
function addDnet(src) {
  if (!canAdd('w') || !dnFolders().some(f => f.path === src)) return '';
  const at = frontAt(), id = newId(), c = _dnv;
  GL.world.updateMatrixWorld(true);
  if (XR.on && GL.renderer.xr.isPresenting) GL.world.worldToLocal(c.copy(XR.head)); else GL.world.worldToLocal(GL.camera.getWorldPosition(c));
  const yaw = Math.atan2(c.x - at[0], c.z - at[1]), q = new THREE.Quaternion().setFromAxisAngle(_yUp, yaw).toArray();
  change(() => putItem(id, 'w', norm('w', { name: nameFor(baseName(src) || 'Data network'), p: [at[0], 1.4, at[1]], q, w: 2, src })));
  if (!STU.items.has(id)) return '';
  select(id);
  sfxAct('place', 'world', null);
  return id;
}
function dnAddBlocks(B, full) {
  const fs = dnFolders();
  B.push({ label: `Data networks (${fs.length})`, list: fs.map(f => ({ id: 'dnadd:' + f.path, label: f.path, sub: (f.pack ? 'a pack' : 'tables') + ' · ' + mb(f.bytes), act: 'dnetAdd', v: f.path, dis: full('w') })) }, { p: DN_ADD, c: 'faint' });
  if (!fs.length) B.push({ p: 'No data folder in the scene: drop a dataset (a wwiznet folder or a ZIP of one) on the Upload pane of a laptop\'s page to convert it into data/<its name>/; or a folder holding net.bin (tools/nets/convert.mjs or pack.mjs), or nodes.tsv and edges.tsv (as uploaded: under originals/).', c: 'faint' });
}

// ------------------------------------------------------------------ edits (the card) --
const dnSet = (it, patch) => { if (it.kind === 'w') setRec(it.id, patch); };
Object.assign(ITEM_ACT, {
  dnSrc: (it, v) => { if (dnFolders().some(f => f.path === v)) dnSet(it, { src: v, size: undefined, color: undefined, label: undefined, lay: undefined }); },
  dnLook: (it, v) => { if (DN_LOOKS.includes(v)) dnSet(it, { look: v }); },
  dnLay: (it, v) => { const P = it.dn && it.dn.P; if (P && P.layouts.includes(v)) dnSet(it, { lay: P.layouts.indexOf(v) ? v : undefined }); },
  dnLinks: (it, d) => { const k = it.rec.links === undefined ? DRAW.links : it.rec.links, j = DN_LINKS.findIndex(x => x >= k), n = DN_LINKS[clamp((j < 0 ? DN_LINKS.length - 1 : j) + (+d || 0), 0, DN_LINKS.length - 1)]; dnSet(it, { links: n === DRAW.links ? undefined : n }); },
  dnSize: (it, v) => dnSet(it, { size: v ? dnCol(v) || undefined : undefined }),
  dnColor: (it, v) => dnSet(it, { color: v ? dnCol(v) || undefined : undefined }),
  dnLabel: (it, v) => dnSet(it, { label: v ? dnCol(v) || undefined : undefined }),
  // (what this device shows stays what it shows, its moves between the room's and this device's in dnetRec: an Undo of it
  // the same)
  dnSync: (it, v) => { const own = v === 'own'; if (own !== dnOwn(it)) dnSet(it, { sync: own ? 'own' : undefined }); },
  dnWidth: (it, v) => { if ([0.5, 2].includes(+v)) dnSet(it, { w: r2(clamp(it.rec.w * +v, 0.2, DN_WMAX)) }); },
  dnWidthD: (it, d) => dnSet(it, { w: r2(clamp(it.rec.w + (+d || 0), 0.2, DN_WMAX)) }),
});
MOVE_ACTS.push('dnWidth', 'dnWidthD');   // (locked in place: it is not sized)
const DN_STATE = { wait: 'waiting for the scene\'s files', fetch: 'reading its files', tables: 'reading its tables', verify: 'checking its pack', read: 'reading its pack', make: 'drawing it', ready: 'shown', none: 'no network in its folder', convert: 'to convert on a laptop', failed: 'could not be read' };
// the card (page and headset), in the editing's order; the generic rows (shows in, group, hold, duplicate, delete) follow
function dnetBlocks(it, B, dis, mv) {
  const r = it.rec, D = it.dn, P = D && D.P, net = D && D.net, st = net ? net.stats() : null;
  B.push({ h: r.name, sub: 'Data network' + hiddenSub(it, it.shown) },
    { kv: [['Data', r.src], ['State', D ? DN_STATE[D.state] || D.state : 'waiting'], ['Nodes', P ? P.n.toLocaleString('en-GB') : '-'], ['Links', P ? P.m.toLocaleString('en-GB') + (st ? ` (${st.links.toLocaleString('en-GB')} drawn)` : '') : '-'],
      ['Look', st ? (st.mode === 'pictures' ? `pictures, ${st.loaded} of ${st.pages} pages` : st.mode) : r.look], ['Selection', dnOwn(it) ? 'each person their own' : 'everyone here, the same']] });
  if (D && D.why && D.state !== 'ready') B.push({ p: D.why, c: 'amber' });
  if (D && D.big) B.push({ p: 'Its picture pages are larger than this device\'s graphics take: drawn as discs.', c: 'amber' });
  if (st && st.why) B.push({ p: `Some picture pages were not read (${st.failed} of ${st.pages}): ${st.why}`, c: 'amber' });
  if (net && net.over().length) B.push({ p: 'Past what may be drawn: ' + net.over().join(', ') + '.', c: 'amber' });
  const mbs = dnPagesMB();
  if (mbs > DN_PAGES_MB) B.push({ p: `The scene's data networks hold about ${Math.round(mbs)} MB of picture pages on the graphics chip (each network its own, two of one pack twice): past about ${DN_PAGES_MB} MB a headset may run short. Fewer networks with pictures, or discs.`, c: 'amber' });
  if (P && P.head.warn && P.head.warn.length) B.push({ p: 'From its tables: ' + P.head.warn.slice(0, 3).join('; ') + '.', c: 'faint' });
  if (D && D.desc) B.push({ p: D.desc, c: 'muted' });
  const W = P ? wrOf(it) : null;
  if (W && W.fp !== P.fp) B.push({ p: 'Its selection was made in another version of its data: the network changed.', c: 'amber' });
  else if (W && W.n.length) B.push({ p: 'Selected: ' + W.n.filter(i => i < P.n).map(i => dnName(it, i)).join(', '), c: 'muted' }, { row: [{ id: 'dn:clear', label: 'Clear the selection', act: 'dnClear', v: it.id }] });
  B.push({ p: 'With editing off, anyone pointing at a node sees its name; a press shows its card (its picture, its values, its link), for everyone here or each person on their own. Shift-click adds nodes (12 at most).', c: 'faint' });
  if (dis) return;
  const fs = dnFolders();
  if (fs.length > 1) B.push({ label: 'Data folder', list: fs.map(f => ({ id: 'dn:src:' + f.path, label: f.path, sub: (f.pack ? 'a pack' : 'tables') + ' · ' + mb(f.bytes), act: 'i:dnSrc', v: f.path, on: f.path === r.src, dis })) });
  B.push({ label: 'Look', row: [['pictures', 'Pictures'], ['discs', 'Discs'], ['glow', 'Glow']].map(([k, n]) => ({ id: 'dn:look:' + k, label: n, act: 'i:dnLook', v: k, on: r.look === k, dis })) });
  if (P && P.layouts.length > 1) B.push({ label: 'Layout', row: P.layouts.map((n, k) => ({ id: 'dn:lay:' + k, label: n, act: 'i:dnLay', v: n, on: dnLay(P, r) === k, dis })) });
  const k = r.links === undefined ? DRAW.links : r.links;
  B.push({ label: `Links drawn: at most ${k.toLocaleString('en-GB')}, the strongest`, row: [{ id: 'dn:lk:-', label: 'Fewer', act: 'i:dnLinks', v: -1, dis: dis || k <= 0 }, { id: 'dn:lk:+', label: 'More', act: 'i:dnLinks', v: 1, dis: dis || k >= DRAW.linksMax }] });
  if (P) {
    const nums = P.head.cols.filter(c => c.a).slice(0, 8), all = P.head.cols.slice(0, 8), texts = P.head.cols.filter(c => !c.a).slice(0, 6);
    B.push({ label: 'Size by', row: [{ id: 'dn:sz:', label: 'Its own', act: 'i:dnSize', v: '', on: !r.size, dis }, { id: 'dn:sz:degree', label: 'Links', act: 'i:dnSize', v: 'degree', on: r.size === 'degree', dis }].concat(nums.map(c => ({ id: 'dn:sz:' + c.name, label: c.name, act: 'i:dnSize', v: c.name, on: r.size === c.name, dis }))) },
      { label: 'Colour by', row: [{ id: 'dn:co:', label: 'Its own', act: 'i:dnColor', v: '', on: !r.color, dis }].concat(all.map(c => ({ id: 'dn:co:' + c.name, label: c.name, act: 'i:dnColor', v: c.name, on: r.color === c.name, dis }))) },
      { label: 'Names from', row: [{ id: 'dn:lb:', label: 'name', act: 'i:dnLabel', v: '', on: !r.label, dis }, { id: 'dn:lb:id', label: 'id', act: 'i:dnLabel', v: 'id', on: r.label === 'id', dis }].concat(texts.map(c => ({ id: 'dn:lb:' + c.name, label: c.name, act: 'i:dnLabel', v: c.name, on: r.label === c.name, dis }))) });
  }
  B.push({ label: `Width: ${metres(r.w)}`, row: [{ id: 'dn:w:-', label: '−0.2 m', act: 'i:dnWidthD', v: -0.2, dis: mv }, { id: 'dn:w:+', label: '+0.2 m', act: 'i:dnWidthD', v: 0.2, dis: mv }, { id: 'dn:w:h', label: '×0.5', act: 'i:dnWidth', v: 0.5, dis: mv }, { id: 'dn:w:d', label: '×2', act: 'i:dnWidth', v: 2, dis: mv }] },
    { label: 'Place', row: [{ id: 'turn', label: 'Turn 90°', act: 'i:turn', dis: mv }] },
    { label: 'Selection for', row: [{ id: 'dn:sync:all', label: 'Everyone here', act: 'i:dnSync', v: 'all', on: !dnOwn(it), dis }, { id: 'dn:sync:own', label: 'Each person', act: 'i:dnSync', v: 'own', on: dnOwn(it), dis }] });
}
// the picture pages every data network of the scene holds on the chip, in MB (each its own NETD: two of one pack twice), as
// a Quest holds them: 4 bits a texel (ETC2), a third more for the mipmaps; past DN_PAGES_MB the pane warns (a figure not
// measured on a Quest: the bench's budget step reads the uploads)
const DN_PAGES_MB = 200;
function dnPagesMB() {
  let b = 0;
  for (const it of DN.list) { const D = it.dn, pics = D && D.P && D.P.head.pics, st = D && D.net ? D.net.stats() : null; if (pics && st && st.mode === 'pictures') b += st.loaded * pics.w * pics.h / 2 * 4 / 3; }
  return b / 1048576;
}
// what the panes' signature needs of the selected network (its loading, its pages, its selection change no record)
function dnPaneSig() {
  const it = STU.items.get(STU.sel);
  if (!it || it.kind !== 'w') return DN.folders ? DN.folders.length : '';
  const D = it.dn, st = D && D.net ? D.net.stats() : null, W = wrOf(it);
  return [D ? D.state : '', D ? D.why : '', D ? !!D.desc : '', st ? st.loaded + '/' + st.failed : '', W ? W.fp + W.n.join(',') : '', dnFolders().length, Math.round(dnPagesMB())].join();
}
function dnetsDispose() {
  if (DN_CONV) DN_CONV.stop();   // (a conversion under way fails: its workers stopped)
  for (const r of UP.rows) if (r.abort) r.abort();   // (and its upload under way, or its wait to try again, ends: e7b_upload.js)
  for (const it of DN.list) dnetDrop(it);
  DN.list = []; DN.rev = -1; DN.page = null; DN.armed.clear(); DN.said.clear(); DN.own.clear(); DN.folders = null; DN.fRev = null;
}
// (for tests: STUDIO.dnet(id)) its record, its data's state, what NETD draws, its selection, its card, the last presses
function dnetState(id) {
  const it = dnRec(id);
  if (!it) return null;
  const D = it.dn || {}, net = D.net, W = wrOf(it), L = it.look;
  return { rec: it.rec, state: D.state || '', why: D.why || '', fp: D.P ? D.P.fp : '', n: D.P ? D.P.n : 0, m: D.P ? D.P.m : 0, layouts: D.P ? D.P.layouts : [], layout: net ? net.layoutNow() : -1,
    stats: net ? net.stats() : null, over: net ? net.over() : [], sel: W ? { fp: W.fp, n: W.n.slice(), at: W.at } : null, room: STU.wr.has(id), own: DN.own.has(id), hov: D.hov === undefined ? -1 : D.hov,
    card: L.card.visible, cardDraws: D.draws || 0, picture: it.dnPic ? it.dnPic.state : '', tip: L.tip.visible ? L.tip.userData.text : '', box: L.box.slice(), visible: it.holder.visible, usable: dnUsable(it),
    desc: D.desc || '', log: DN.log.slice(), armed: (DN.armed.get(id) || 0) > performance.now(), stages: Object.assign({}, D.ms || {}), pagesMB: Math.round(dnPagesMB() * 10) / 10, page: DN.page && DN.page.id === id ? DN.page.i : -1 };
}
// (for tests) where a node is drawn now, in the page's pixels (x, y) and the world: a test points there
function dnetNodeOnPage(id, i) {
  const it = dnRec(id);
  if (!it || !it.dn || !it.dn.net) return null;
  const p = dnNodeAt(it, i, new THREE.Vector3()), s = p.clone().project(GL.camera);
  return { x: (s.x + 1) / 2 * innerWidth, y: (1 - s.y) / 2 * innerHeight, world: p.toArray() };
}
