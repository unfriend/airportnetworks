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
// Step 17 (docs/plan-2026-12-06.md, row 17): what is drawn follows the record and the pack's hints (head.show, config.json's
// preset: tools/nets/SPEC.md, "The studio's hints"): the links' kinds each on or off (kinds), the hubs of each kind shown or
// hidden (hide; a hidden node's links go too, and a layout made with the hubs glides to the one the hints make without
// them once they are all hidden), the layers on (layers: a layer the hints start off moves nothing when switched on), the
// layouts by the names the hints give them, the map's own labels (marks: a time layout's years and lanes, the colours'
// legend). Those are the item's (its record: layout.json and the room, Undo, editing on only). Per device, never in a
// record or the room: the sharp pictures near the eye (from the 512-pixel bundles) and the names near it (NETD).

const DN_WMAX = 20, DN_TAB = 20000, DN_TAB_MB = 32, DN_SEL = 12, DN_BIG_MB = 32, DN_ARM = 8000, DN_SAY = 5000, DN_HOV = 100, DN_SLICE = 3;
const DN_LOOKS = ['pictures', 'discs', 'glow'], DN_LINKS = [0, 2000, 5000, 10000, 20000, 40000, 60000];
const DN_PAL = ['#46d9ff', '#ff6b8b', '#ffd166', '#7ae582', '#b388ff', '#ff9f43', '#4dd0e1', '#f78fb3', '#c5e1a5', '#90caf9', '#ffab91', '#e6ee9c'];
const DN_ADD = 'A network from a folder of the scene\'s files: a pack made on a laptop (net.bin, its picture pages and pictures), or wwiznet\'s tables (nodes.tsv, edges.tsv) for up to 20,000 nodes with coordinates. Pointing at a node shows its name; a press shows its card, for everyone here.';
const DN_PW = 512, DN_TW = 512, DN_TH = 256;   // (the card's two canvases: its picture, its words)
const DN_XR_P11 = 0.835;   // (a headset eye's projection, its vertical scale, where no eye is known yet: a Quest 3's, read from its eye on the bench, 7 December 2026; the eye's own is read once known, dnEyeP11)
// page: what the page's pointer points at ({ id, i, part }); armed: card id -> until when its link's second press opens it
// (a headset); said: id -> { text, until } (on the card); own: id -> selection (sync 'own': this device's alone); log: the
// last presses (tests: the item, the node, what came of it; never an address); cam: where the eye is, for NETD's pages;
// pageCam: the page's camera at its pick (the view moved since: what it pointed at is let go); eye: the headset's eye camera
// whose projection is read (dnEyeP11); lookO: the options a look
// is given each frame (one object, no garbage)
const DN = { list: [], rev: -1, page: null, pageCam: new THREE.Matrix4(), eye: null, shift: false, armed: new Map(), said: new Map(), own: new Map(), log: [], folders: null, fRev: -1, cam: { matrixWorld: new THREE.Matrix4(), projectionMatrix: new THREE.Matrix4() }, bad: 0,
  lookO: { a: 0, hid: false, editing: false, hot: false, selected: false },
  // (per device, step 17: the sharp pictures near the eye and the names near it, each on unless switched off here)
  dev: { pics: store.get('studioDnetPics') !== '0', names: store.get('studioDnetNames') !== '0' } };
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
// { name, p, q, w, src, look, links, size, color, label, lay, sync, kinds, hide, layers, marks, nodeK, nodeB, picK, linkW,
// linkB, nameK, locked, shows }: w 0.2 to
// 20 m (the layout's longest side); src the data folder in the scene (required); look pictures, discs or glow; links drawn
// (kept only when set; else DRAW.links), at most DRAW.linksMax; size, color, label a column of the nodes (kept only when
// set: else the pack's own sizes, colours, and names), lay a layout's name (kept only when set: else the first); sync
// 'own' (kept only when set). Step 17, each kept only when set: kinds, the link kinds drawn (their names; else as the
// pack's hints say, by layout), hide, the hub kinds hidden (values of the hints' node column), layers, the layers on
// (else all but those the hints start off), marks false (the map's own labels off); at most DN_LIST names each. NA (8
// December 2026), each kept only when it differs from 1, within DN_LK's range: nodeK, nodeB, picK, linkW, linkB, nameK
// (the look: NETD's look, below)
const dnCol = v => (typeof v === 'string' && v.trim() && v.length <= 64 && !/[\u0000-\u001f\u007f]/.test(v) ? v : null);
const DN_LIST = 32;
const dnList = v => (Array.isArray(v) ? [...new Set(v.filter(s => dnCol(s)))].slice(0, DN_LIST) : null);
function normDnet(x, P, has, name, one) {
  const q = has('q') ? quatOf(x.q) : [0, 0, 0, 1], src = typeof x.src === 'string' ? x.src.replace(/\/+$/, '') : '';
  if (!q || (has('w') && !fin(x.w)) || !okFile(src) || src.length > 160) return null;
  const r = { name: name('Data network'), p: P, q, w: has('w') ? r2(clamp(x.w, 0.2, DN_WMAX)) : 2, src, look: one('look', DN_LOOKS, 'pictures') };
  // (an optional field kept only when good, never as null: the record read again is the same record)
  if (Number.isInteger(x.links) && x.links >= 0) r.links = Math.min(x.links, DRAW.linksMax);
  for (const k of ['size', 'color', 'label', 'lay']) if (dnCol(x[k])) r[k] = x[k];
  if (x.sync === 'own') r.sync = 'own';
  for (const k of ['kinds', 'layers']) { const l = dnList(x[k]); if (l) r[k] = l; }   // (an empty list kept: none on)
  const h = dnList(x.hide);
  if (h && h.length) r.hide = h;
  if (x.marks === false) r.marks = false;
  for (const k of DN_LKK) if (fin(x[k])) { const L = DN_LK[k], v = r2(clamp(x[k], L.lo, L.hi)); if (v !== 1) r[k] = v; }
  return lockOf(x, showsOf(x, r));
}
// the look (NA, 8 December 2026; docs/plan-2026-12-08.md, NA; the owner: "Network viewer in studio mode needs way more
// options like node size/image size link size etc", and of links and nodes "how thick they are and how bright they are"):
// record fields, each 1 by default and kept only when it differs, held within lo and hi; the pane steps along steps (the
// tops to be set from the headset's numbers: bench/plans/memes.json's look part). Each names NETD's look field (net): node
// size and brightness (a factor), picture size (a factor on top of the node's, where pictures are drawn: they stop growing
// at the chip's largest point), link thickness (pixels: past 1 every drawn link a band, NETD's thick links), link
// brightness (a factor), name size (the names' and the map's labels' height, a factor)
const DN_LK = {
  nodeK: { lo: 0.25, hi: 4, steps: [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4], net: 'node' },
  nodeB: { lo: 0.25, hi: 3, steps: [0.25, 0.5, 0.75, 1, 1.5, 2, 3], net: 'nodeB' },
  picK: { lo: 0.5, hi: 4, steps: [0.5, 0.75, 1, 1.5, 2, 3, 4], net: 'pics' },
  linkW: { lo: 1, hi: 6, steps: [1, 2, 3, 4, 6], net: 'linkW' },
  linkB: { lo: 0.25, hi: 4, steps: [0.25, 0.5, 1, 2, 4], net: 'linkA' },   // (x8 missed frames alone on the Quest 3: headset-runs 2026-12-08 part 25)
  nameK: { lo: 0.5, hi: 3, steps: [0.5, 0.75, 1, 1.5, 2, 3], net: 'names' },
};
const DN_LKK = Object.keys(DN_LK), dnLkOf = k => (Object.prototype.hasOwnProperty.call(DN_LK, k) ? DN_LK[k] : null);
const dnLv = (r, k) => (r[k] === undefined ? 1 : r[k]);
// (the next step from cur along field k's ladder: d 1 the next above, -1 the next below (undefined past its ends), 0 back
// to 1; the press and its button's state both from here, so a button is off exactly when its press would change nothing,
// a value off the ladder (the bench's) included)
const dnLkTo = (k, cur, d) => {
  const S = DN_LK[k].steps;
  if (d > 0) return S.find(x => x > cur + 1e-6);
  if (d < 0) { let to; for (const x of S) if (x < cur - 1e-6) to = x; return to; }
  return 1;
};
// (the record's look as NETD takes it; the same as the one applied last: compared field by field, nothing made, as a move
// makes a new record each frame of its gesture)
const dnLookOf = r => { const o = {}; for (const k of DN_LKK) o[DN_LK[k].net] = dnLv(r, k); return o; };
const dnSameLook = (a, b) => { if (!a) return false; for (let j = 0; j < DN_LKK.length; j++) if (a[DN_LKK[j]] !== b[DN_LKK[j]]) return false; return true; };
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
  if (it.dn && it.dn.net && !dnSameLook(it.dn.lk, it.rec)) { it.dn.lk = it.rec; it.dn.net.look(dnLookOf(it.rec)); }   // (NA: the look at once, as the record is taken; in place, no remake)
  if (was && was.label !== it.rec.label && it.dn) { it.dn.cardK = ''; if (it.dn.net) { it.dn.net.names(false); it.dn.net.names(DN.dev.names); } }   // (the names near the eye painted again)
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
// on the cloud machine); the pack read (its arrays checked); its hints (a column a frame, then the hints); NETD made; the
// map's labels (a part a frame). D: { key, gen, state, why, buf, vf, files, P, H, net, mk, lay, links, desc, ms }. ms: the
// long stages' times, for the bench (tables, read and make each one frame's work: up to 20,000 nodes' tables; a pack's
// arrays; NETD made for 100,000 nodes; verify the hashing's sum and most, its frames; hints and marks their sums,
// marksMost the longest part): unmeasured on a Quest; one past a frame is to be split into parts or put in a worker
// States: 'wait' (the listing), 'fetch', 'tables', 'verify', 'read', 'hints', 'make', 'marks', 'prep', 'ready', 'none' (no data
// there), 'convert' (too large or no coordinates to pack here), 'failed'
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
    try { D.P = NETK.load(D.buf); D.state = 'hints'; } catch (e) { D.state = 'failed'; D.why = String((e && e.message) || e); }   // (its fingerprint checked: verify)
    D.ms.read = Math.round(performance.now() - t0);
    D.buf = null;
    dirty();
    return;
  }
  // (its hints read: first each text column they name decoded, one a frame (P.codes keeps it: the hubs', the layers', the
  // time layout's lanes; the meme set's lanes, 5,297 values, about 8 ms here the first time), then the hints in a frame of
  // their own; ms.hints their sum)
  if (D.state === 'hints') {
    const t0 = performance.now(), S = D.P.head.show || {}, F = D.P.head.fields;
    if (!D.cq) D.cq = [S.nodeKindAttribute, S.nodeLayerAttribute, S.timeAxes && S.timeAxes.z].filter((c, k, a) => typeof c === 'string' && F.includes(c) && a.indexOf(c) === k);
    try { if (D.cq.length) D.P.codes(D.cq.shift()); else { D.H = dnHints(D.P); D.state = 'make'; dirty(); } } catch (e) { D.state = 'failed'; D.why = String((e && e.message) || e); dirty(); }
    D.ms.hints = Math.round(((D.ms.hints || 0) + performance.now() - t0) * 10) / 10;
    return;
  }
  if (D.state === 'make') { const t0 = performance.now(); dnMake(it); D.ms.make = Math.round(performance.now() - t0); dirty(); return; }
  // (the map's own labels, from the pack's columns, one part a frame: a time layout's years, then its lanes (each once a
  // pack), then the colours' legend's stretches and then its picture (once a make: it follows the colours drawn), given to
  // NETD with it; ms.marks their sum, marksMost the longest frame)
  if (D.state === 'marks') {
    const t0 = performance.now();
    if (!D.mkY) D.mkY = dnYears(D);
    else if (!D.mkL) D.mkL = dnLanes(D);
    else if (D.mkG === undefined) D.mkG = dnLegendOf(it);
    else { D.marksN = D.net.axes(D.mkY.concat(D.mkL, dnLegend(it, D.mkG))); D.mkG = undefined; D.state = 'prep'; dirty(); }
    const t = performance.now() - t0, M = D.ms;
    M.marks = Math.round(((M.marks || 0) + t) * 10) / 10; M.marksMost = Math.max(M.marksMost || 0, Math.round(t * 10) / 10);
    return;
  }
  // (made ready ahead, a piece a frame (NETD's prep): the other layouts' pick grids, the sharp pictures' atlas, the shaders
  // of what is drawn only later, each compiled with the scene's lights (warmModel); then the card (dnCardWarm), so no
  // switch, first selection or first walk near does that work in its own frame on the headset; ms.prep their sum, prepMost
  // the longest frame)
  if (D.state === 'prep') {
    const t0 = performance.now();
    if (!D.pw) { let more = false; try { more = D.net.prep(warmModel); } catch (e) { more = false; } if (!more) D.pw = 1; }
    else { dnCardWarm(it); D.pw = 0; D.state = 'ready'; dirty(); }
    const t = performance.now() - t0, M = D.ms;
    M.prep = Math.round(((M.prep || 0) + t) * 10) / 10; M.prepMost = Math.max(M.prepMost || 0, Math.round(t * 10) / 10);
    return;
  }
  if (D.state === 'ready') {
    // (looked at again only when the record is another, a new one each change: no work and no garbage in a frame that
    // changes nothing; its look, size or colour column changed: made again from the same pack; its layout glides; its
    // links drawn anew)
    if (D.rec === r) return;
    D.rec = r;
    if (dnMkNot(r, D.mk)) { dnUnmake(it); D.state = 'make'; D.rec = null; return; }
    dnApply(it, true);   // (its layout glides; its kinds, hubs and layers drawn anew; its labels: only when one of them changed)
    const k = r.links === undefined ? DRAW.links : r.links;
    if (k !== D.links) { D.links = k; D.net.links(k); }
  }
}
// what NETD is made with (its look, size and colour columns): another one remakes it (compared field by field, no string
// made for it)
const dnMk = r => ({ look: r.look, size: r.size || '', color: r.color || '' });
const dnMkNot = (r, m) => !m || r.look !== m.look || (r.size || '') !== m.size || (r.color || '') !== m.color;
const dnLay = (P, r) => Math.max(0, r.lay ? P.layouts.indexOf(r.lay) : 0);
// the labels' height and the distance past which they grow, in metres (the names near the eye, the map's own labels):
// divided by the width, as NETD takes them in the layout's fitted units (its longest side 1). 1.2 cm up to 0.35 m, NETD's
// own: about 2 degrees from there on (2 cm up to 0.6 m covered the near pictures in step 17's headless pictures)
const DN_LABEL_H = 0.012, DN_LABEL_NEAR = 0.35;
// The pack's hints (step 17: head.show, as tools/nets/ copied them from config.json's preset; tools/nets/SPEC.md, "The
// studio's hints"), each checked against the pack and left out when it is not as expected: { kindsOff (link kinds that
// start off), layKinds (layout name -> the kinds it draws by itself), kindCols, hubCol (a text column) and hubs (its values
// that are hubs, a switch each), without (layout name -> { layout (the one made without them), without (hub kinds) }),
// layerCol and layers (its values, at most 16), layersOff, layerLabels, layLabels (layout name -> its name shown), time
// ({ l, x (a number column: the years), z (a text column: the lanes) }), legend (the number column the colours follow) }
function dnHints(P) {
  const S = P.head.show && typeof P.head.show === 'object' && !Array.isArray(P.head.show) ? P.head.show : {}, K = P.kinds || [], L = P.layouts;
  const obj = v => !!v && typeof v === 'object' && !Array.isArray(v), of = (v, among) => (dnList(v) || []).filter(x => among.includes(x));
  const text = c => (dnCol(c) && P.head.fields.includes(c) ? c : null), num = c => (dnCol(c) && P.head.cols.some(y => y.name === c && y.a) ? c : null);
  const H = { kindsOff: of(S.edgeKindsOff, K), layKinds: {}, kindCols: K.map(() => null), hubCol: text(S.nodeKindAttribute), hubs: [], without: {}, layerCol: null, layers: [], layersOff: [], layerLabels: {}, layLabels: {}, time: null, legend: num(S.colorLegend) };
  if (obj(S.layoutEdgeKinds)) for (const l of L) if (S.layoutEdgeKinds[l] !== undefined) H.layKinds[l] = of(S.layoutEdgeKinds[l], K);
  if (obj(S.edgeKindColors)) K.forEach((k, q) => { const c = S.edgeKindColors[k]; if (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)) H.kindCols[q] = c; });
  if (H.hubCol) H.hubs = of(S.hubKinds, P.codes(H.hubCol).names);
  if (obj(S.layoutWithoutHubs)) for (const l of L) { const w = S.layoutWithoutHubs[l]; if (obj(w) && L.includes(w.layout) && w.layout !== l) { const wo = of(w.without, H.hubs); if (wo.length) H.without[l] = { layout: w.layout, without: wo }; } }
  const lc = text(S.nodeLayerAttribute), ln = lc ? P.codes(lc).names : [];
  if (lc && ln.length <= 16 && ln.every(x => dnCol(x))) {
    H.layerCol = lc; H.layers = ln.slice(); H.layersOff = of(S.layersOff, ln);
    if (obj(S.layerLabels)) for (const x of ln) if (dnCol(S.layerLabels[x])) H.layerLabels[x] = S.layerLabels[x];
  }
  if (obj(S.layoutLabels)) for (const l of L) if (dnCol(S.layoutLabels[l])) H.layLabels[l] = S.layoutLabels[l];
  const T = S.timeAxes;
  if (obj(T) && L.includes(T.layout)) { const x = num(T.x), z = text(T.z); if (x || z) H.time = { l: L.indexOf(T.layout), x, z }; }
  return H;
}
// what the record and the hints make of it: { lay (the layout drawn: one made with the hubs, once every hub kind its hint
// names is hidden, the one made without them), on and sel (a flag a link kind: drawn; kept in a selection's ribbons), lon
// (the layers on), hide (a byte a node, or null), hk (what hides them: the mask made again only when it changes) }. The
// kinds: the record's when it names them (on and in a selection alike); else the chosen layout's own (in a selection with
// those that start on), else all but those that start off
function dnShow(D, r) {
  const P = D.P, H = D.H, K = P.kinds || [], base = dnLay(P, r), ln = P.layouts[base];
  const hidden = new Set((r.hide || []).filter(x => H.hubs.includes(x))), lon = new Set(r.layers ? r.layers.filter(x => H.layers.includes(x)) : H.layers.filter(x => !H.layersOff.includes(x)));
  const wo = H.without[ln], lay = wo && wo.without.every(x => hidden.has(x)) ? P.layouts.indexOf(wo.layout) : base;
  const dflt = K.map(k => !H.kindsOff.includes(k)), lk = H.layKinds[ln];
  const on = r.kinds ? K.map(k => r.kinds.includes(k)) : lk ? K.map(k => lk.includes(k)) : dflt;
  const sel = r.kinds ? on : lk ? K.map((k, q) => dflt[q] || on[q]) : dflt;
  const layHid = H.layers.some(x => !lon.has(x)), hk = [...hidden].sort().join('|') + '/' + (layHid ? H.layers.filter(x => lon.has(x)).join('|') : '*');
  let hide = null;
  if (hidden.size || layHid) {
    if (D.hideK === hk && D.hide) hide = D.hide;
    else {
      hide = new Uint8Array(P.n);
      if (hidden.size) { const C = P.codes(H.hubCol), off = C.names.map(x => hidden.has(x)); for (let i = 0; i < P.n; i++) if (off[C.of[i]]) hide[i] = 1; }
      if (layHid) { const C = P.codes(H.layerCol), off = C.names.map(x => !lon.has(x)); for (let i = 0; i < P.n; i++) if (off[C.of[i]]) hide[i] = 1; }
      D.hide = hide; D.hideK = hk;
    }
  }
  return { lay, base, on, sel, lon, hidden, hide, hk };
}
// the record shown: its layout (gliding when glide), the kinds, hubs and layers (NETD's filter, only when they change), the
// labels' size at its width, the map's labels on or off. Worked out again only when a field dnShow reads changed (compared
// with the record shown last, item by item: each change makes a new record and new lists, and a move or a size makes one
// each frame of the gesture, which none of this need follow)
const dnSameL = (a, b) => { if (a === b) return true; if (!a || !b || a.length !== b.length) return false; for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) return false; return true; };
const dnSameShow = (a, b) => !!a && a.lay === b.lay && a.marks === b.marks && dnSameL(a.kinds, b.kinds) && dnSameL(a.hide, b.hide) && dnSameL(a.layers, b.layers);
function dnApply(it, glide) {
  const D = it.dn, r = it.rec, net = D.net;
  if (r.w !== D.lw) { D.lw = r.w; net.labelSize(DN_LABEL_H / r.w, DN_LABEL_NEAR / r.w); }
  if (!dnSameLook(D.lk, r)) { D.lk = r; net.look(dnLookOf(r)); }   // (NA: sizes and brightness in place, the thick links made or dropped)
  if (dnSameShow(D.ar, r)) return;
  D.ar = r;
  const S = D.show = dnShow(D, r);
  const fk = S.on.map(Number).join('') + '/' + S.sel.map(Number).join('') + '/' + S.hk;
  if (fk !== D.fk) { D.fk = fk; net.filter({ on: S.on.length ? S.on : null, sel: S.sel.length ? S.sel : null, hide: S.hide }); }
  if (S.lay !== D.lay) { D.lay = S.lay; net.layout(S.lay, performance.now() / 1000, glide ? 1.5 : 0); dnFit(it); }
  const mk = r.marks !== false;
  if (mk !== D.marksOn) { D.marksOn = mk; net.axesOn(mk); }
}
// The map's own labels (from the pack's own columns), in four parts, one a frame (the stage 'marks'): the time layout's
// years under its front edge (dnYears: each year's median place along x, the first, the last and every fifth, none within
// a tenth of the box of the one before: a label grows with distance past DN_LABEL_NEAR, so from a step back a year is
// about that wide; the last kept in place of the one before it), its lanes beyond its left edge (dnLanes: each value of
// the lane column among its 24 commonest: the median place across z of its nodes, labelled where they are at least 40 in
// 100 of the nodes within a 60th of the box, none within a twelfth of the box of another), both once a pack; and the
// colours' legend over the box (dnLegendOf, then dnLegend: the colours as drawn, in up to 8 stretches of the legend's
// column; only while they follow it), once a make. Each part a pass or two over the nodes into typed arrays sorted without
// a comparator (35,000 nodes: about 1 to 3 ms a part here, where the first version, with a walk of every node for each
// lane, took about 25 ms in one frame; the legend in one part was the longest, 9 ms here and, as marksMost, 17.1 ms on a
// Quest 3, so its picture is a part of its own). -> NETD.axes' list, the three together
const dnBox = b => Math.max(b.hi[0] - b.lo[0], b.hi[1] - b.lo[1], b.hi[2] - b.lo[2]) || 1;
const dnNumCol = (P, c) => P[P.head.cols.find(y => y.name === c).a];
const dnYear = y => Number.isFinite(y) && Math.abs(y) < 1e6;
function dnYears(D) {
  const P = D.P, T = D.H.time, out = [];
  if (!T || !T.x) return out;
  const n = P.n, l = T.l, pos = P.layout(l), b = P.head.layouts[l], ext = dnBox(b), y0 = b.lo[1] - 0.04 * ext, v = dnNumCol(P, T.x);
  // (the years as whole numbers, counted, then each year's places along x together: a counting sort, no list a year)
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < n; i++) if (dnYear(v[i])) { const k = Math.round(v[i]); if (k < lo) lo = k; if (k > hi) hi = k; }
  if (!(hi >= lo) || hi - lo > 65535) return out;   // (no years, or whole values spanning more than any calendar: no ticks)
  const W = hi - lo + 1, st = new Uint32Array(W + 1);
  for (let i = 0; i < n; i++) if (dnYear(v[i])) st[Math.round(v[i]) - lo + 1]++;
  for (let k = 0; k < W; k++) st[k + 1] += st[k];
  const xs = new Float32Array(st[W]), fill = st.slice(0, W);
  for (let i = 0; i < n; i++) if (dnYear(v[i])) xs[fill[Math.round(v[i]) - lo]++] = pos[3 * i];
  const ys = []; for (let k = 0; k < W; k++) if (st[k + 1] - st[k] >= 3) ys.push(k + lo);
  const gap = ext / 10, med = y => { const a = xs.subarray(st[y - lo], st[y - lo + 1]).sort(); return a[a.length >> 1]; };
  let last = -Infinity, lastI = -1;
  for (const y of ys) {
    if (!(y % 5 === 0 || y === ys[0] || y === ys[ys.length - 1])) continue;
    const x = med(y);
    if (x - last < gap) { if (y === ys[ys.length - 1] && lastI >= 0) { out[lastI] = { pic: [String(y), '', ''], l, p: [x, y0, b.hi[2]] }; last = x; } continue; }
    last = x; lastI = out.length; out.push({ pic: [String(y), '', ''], l, p: [x, y0, b.hi[2]] });
  }
  return out;
}
function dnLanes(D) {
  const P = D.P, T = D.H.time, out = [];
  if (!T || !T.z) return out;
  const n = P.n, l = T.l, pos = P.layout(l), b = P.head.layouts[l], ext = dnBox(b), y0 = b.lo[1] - 0.04 * ext;
  const C = P.codes(T.z), NC = C.names.length, cnt = new Uint32Array(NC), band = ext / 60, taken = [];
  for (let i = 0; i < n; i++) cnt[C.of[i]]++;
  const top = [];
  for (let c = 0; c < NC; c++) if (cnt[c] >= 5 && C.names[c].trim()) top.push(c);
  top.sort((a, c) => cnt[c] - cnt[a]); top.length = Math.min(top.length, 24);
  // (each lane's places across z together, and every node's sorted: a lane's share of a band is two binary searches)
  const slot = new Int32Array(NC).fill(-1), ls = new Uint32Array(top.length + 1);
  top.forEach((c, j) => { slot[c] = j; ls[j + 1] = ls[j] + cnt[c]; });
  const lz = new Float32Array(ls[top.length]), lf = ls.slice(0, top.length), zs = new Float32Array(n);
  for (let i = 0; i < n; i++) { const z = pos[3 * i + 2], j = slot[C.of[i]]; zs[i] = z; if (j >= 0) lz[lf[j]++] = z; }
  zs.sort();
  const within = (a, zm) => {   // (how many of a sorted list lie within band of zm: |z - zm| <= band)
    let lo = 0, hi = a.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (zm - a[m] > band) lo = m + 1; else hi = m; }
    const s0 = lo; hi = a.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] - zm <= band) lo = m + 1; else hi = m; }
    return lo - s0;
  };
  for (let j = 0; j < top.length; j++) {
    const a = lz.subarray(ls[j], ls[j + 1]).sort(), zm = a[a.length >> 1];
    if (within(a, zm) < within(zs, zm) * 0.4 || taken.some(z => Math.abs(z - zm) < ext / 12)) continue;
    taken.push(zm); out.push({ pic: [words(C.names[top[j]], 30), '', ''], l, p: [b.lo[0] - 0.1 * ext, y0, zm] });
  }
  return out;
}
// (in two parts, a frame each: the stretches and their colours, dnLegendOf -> { lg, m, k0, st, sum } or null; then its
// picture, dnLegend)
function dnLegendOf(it) {
  const D = it.dn, P = D.P, n = P.n, lg = D.H.legend, rc = it.rec.color;
  if (!lg || (rc && rc !== lg)) return null;
  const v = dnNumCol(P, lg), col = D.Q.col;
  let f = 0; for (let i = 0; i < n; i++) if (Number.isFinite(v[i])) f++;
  if (!f) return null;
  const fin = new Float32Array(f); f = 0;
  for (let i = 0; i < n; i++) if (Number.isFinite(v[i])) fin[f++] = v[i];
  fin.sort();
  const lo = fin[Math.floor(fin.length * 0.01)], hi = fin[Math.floor(fin.length * 0.99)], span = hi - lo || 1;
  const st = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find(x => span / x <= 8) || Math.pow(10, Math.ceil(Math.log10(span / 8)));
  const k0 = Math.floor(lo / st), k1 = Math.floor(hi / st), m = Math.min(8, k1 - k0 + 1), sum = new Float64Array(4 * m);
  for (let i = 0; i < n; i++) { const x = v[i]; if (!Number.isFinite(x)) continue; const k = Math.max(0, Math.min(m - 1, Math.floor(x / st) - k0)); for (let a = 0; a < 3; a++) sum[4 * k + a] += col[4 * i + a]; sum[4 * k + 3]++; }
  return { lg, m, k0, st, sum };
}
function dnLegend(it, G) {
  const out = [];
  if (!G) return out;
  const { lg, m, k0, st, sum } = G, W = 76, cv = dnCanvas(100 + m * W, 64), g = cv.getContext('2d');
  g.fillStyle = 'rgba(3,8,16,0.82)'; g.fillRect(0, 0, cv.width, 64);
  g.font = `700 22px B612, ${CVS_FONT}`; g.fillStyle = '#c9d6e8'; g.textBaseline = 'middle'; g.fillText(words(lg.replace(/_[nca]$|_norm$/, ''), 8), 10, 32);
  g.font = `400 20px B612, ${CVS_FONT}`;
  for (let k = 0; k < m; k++) {
    const c = sum[4 * k + 3] ? [0, 1, 2].map(a => Math.round(sum[4 * k + a] / sum[4 * k + 3])) : [40, 48, 60];
    g.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; g.fillRect(100 + k * W, 36, W - 4, 22);
    g.fillStyle = '#c9d6e8'; g.fillText(dnNum((k0 + k) * st), 100 + k * W, 18);
  }
  out.push({ pic: cv, l: -1, p: null });
  return out;
}
// NETD made for the record: its pages fetched as the scene's files; pictures only where the chip takes a page that size
function dnMake(it) {
  const D = it.dn, r = it.rec, P = D.P, F = r.src, pics = P.head.pics;
  const maxT = GL.renderer && GL.renderer.capabilities ? GL.renderer.capabilities.maxTextureSize : 4096;
  D.big = !!(pics && Math.max(pics.w, pics.h) > maxT);
  const Q = D.Q = dnView(P, r), H = D.H || (D.H = dnHints(P)), S = dnShow(D, r);
  // (each link kind's colour: the hints', else the palette's; the ribbons and the pane's switches the same)
  D.kc = (P.kinds || []).map((k, q) => H.kindCols[q] || DN_PAL[q % DN_PAL.length]);
  try {
    D.net = NETD.make(Q, { renderer: GL.renderer, look: r.look, size: 1, layout: S.lay, links: r.links === undefined ? DRAW.links : r.links, name: 'dnet ' + it.id, basis: 'basis/',
      pages: pics && !D.big ? i => dnGet(F + '/pages/page-' + dnPad(i) + '.bin').then(x => x.arrayBuffer()) : null, kindColors: D.kc,
      // (near the eye, per device: the 512-pixel pictures from the bundles, and the names as the card has them)
      sharp: P.big && !D.big ? { get: i => dnBigBlob(it, i) } : null, names: i => dnName(it, i), labels: { h: DN_LABEL_H / r.w, near: DN_LABEL_NEAR / r.w } });
  } catch (e) { D.state = 'failed'; D.why = String((e && e.message) || e); return; }
  D.mk = dnMk(r); D.lay = D.net.layoutNow(); D.links = r.links === undefined ? DRAW.links : r.links; D.selW = undefined; D.hov = -1; D.tipI = -1; D.rec = r; D.cardK = '';
  D.fk = ''; D.marksOn = true; D.lw = r.w; D.lk = null; D.marksN = 0; D.ar = null; D.mkG = undefined; D.pw = 0; D.ms.marks = 0; D.ms.marksMost = 0; D.ms.prep = 0; D.ms.prepMost = 0;
  dnApply(it, false);
  D.net.sharp(DN.dev.pics); D.net.names(DN.dev.names);
  it.look.mid.add(D.net.group);
  D.state = 'marks';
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
  // (its picture's state changed: only the card's picture face drawn again and sent, cardK 'pic', unless the whole card
  // waits already; an image decoded off the page's thread first (decode), so the frame that draws it does not. A decode
  // refused leaves it to the draw only for an image that has its size (it loaded); one without is 'failed', never drawn)
  const done = s => { if (still()) { e.state = s; if (it.dn && it.dn.cardK === 'drawn') it.dn.cardK = 'pic'; dirty(); } };
  const decoded = im => { const fin = () => { if (!still()) return; if (im.naturalWidth > 0 && im.naturalHeight > 0) { e.img = im; done('ready'); } else done('failed'); }; if (im.decode) im.decode().then(fin, fin); else fin(); };
  if (!B) {
    // (no bundle, as in tables packed here: the image column's own file in the folder, if it is there and not too big)
    const im = String(P.image ? P.image(i) : '').trim(), f = im && okFile(im) && kindOf(im) === 'image' ? STU.fileMap.get(it.rec.src + '/' + im) : null;
    if (!f || f.bytes > DN_BIG_MB * 1048576) { e.state = 'none'; return e; }
    dnGet(f.path).then(x => { if (!x.ok) throw new Error('HTTP ' + x.status); return x.blob(); }).then(b => {
      if (!still()) return;
      e.url = URL.createObjectURL(b);
      const g = new Image();
      g.onload = () => { if (still()) decoded(g); };
      g.onerror = () => done('failed');
      g.src = e.url;
    }).catch(() => done('failed'));
    return e;
  }
  if (!STU.fileMap.has(dnBigPath(it, B))) { e.state = 'none'; return e; }
  dnBigBlob(it, i).then(b => {
    if (!still()) return;
    if (!b) throw new Error('none');
    e.url = URL.createObjectURL(b);
    const im = new Image();
    im.onload = () => { if (still()) decoded(im); };
    im.onerror = () => done('failed');
    im.src = e.url;
  }).catch(() => done('failed'));
  return e;
}
const dnBigPath = (it, B) => it.rec.src + '/big/big-' + dnPad(B.b) + '.bin';
// node i's 512-pixel picture from its bundle, as a Blob of its type (one byte-range request: dnPicFor's rules), or null
// when it has none or its bundle is not in the folder; refused (rejected) when what came is not its picture. The card's
// picture and the sharp pictures near the eye (NETD's sharp.get, step 17: at most three under way)
function dnBigBlob(it, i) {
  const D = it.dn, P = D && D.P, B = P && P.bigOf ? P.bigOf(i) : null, path = B ? dnBigPath(it, B) : '';
  if (!B || !STU.fileMap.has(path)) return Promise.resolve(null);
  return dnGet(path, { headers: { Range: `bytes=${B.off}-${B.off + B.len - 1}` } }).then(async x => {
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
    if (b.size !== B.len) throw new Error('not its picture');
    return new Blob([b], { type: B.type });
  });
}

// ------------------------------------------------------------------ the card --
// its two faces drawn again only when what they show changes (the selection, its picture's state, the link's asking)
function dnCardDraw(it, i, now, changed, picOnly) {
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
  L.ptex.needsUpdate = true;
  D.draws = (D.draws || 0) + 1;
  if (picOnly) return;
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
  L.ttex.needsUpdate = true;
}
// the card made ready at load, nothing shown (step 17's follow-up): its two canvases' contexts made and the card's fonts
// measured once (the first card drawn took about 18 ms of script here, later ones under 2), its textures sent as they are
// (empty) and its material compiled with the scene's lights (warmModel), so the first selection's frame does none of it
function dnCardWarm(it) {
  const L = it.look;
  try {
    const t = L.tcv.getContext('2d'), x = L.pcv.getContext('2d');
    for (const f of ['700 36px', '400 24px', '700 26px', '700 34px', '600 34px']) { t.font = x.font = `${f} B612, ${CVS_FONT}`; t.measureText('Warm 0123456789 · links ↗ ✕'); x.measureText('Loading its picture...'); }
    GL.renderer.initTexture(L.ptex); GL.renderer.initTexture(L.ttex);
    warmModel(L.card);
  } catch (e) { /* made at the first card instead */ }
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
  // (and its projection's vertical scale, for how large the nodes near it are drawn: the page's camera's; in a headset the
  // eye's own, dnEyeP11)
  if (XR.on && GL.renderer.xr.isPresenting) { DN.cam.matrixWorld.makeTranslation(XR.head.x, XR.head.y, XR.head.z); DN.cam.projectionMatrix.elements[5] = dnEyeP11(); }
  else { GL.camera.updateMatrixWorld(); DN.cam.matrixWorld.copy(GL.camera.matrixWorld); DN.cam.projectionMatrix.copy(GL.camera.projectionMatrix); }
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
    if (!did || (it.dn && it.dn.state === 'ready')) { const st = it.dn && it.dn.state; dnLoad(it); if (!it.dn || it.dn.state !== st || st === 'verify' || st === 'hints' || st === 'marks' || st === 'prep') did = true; }   // (a frame's share of hashing, a column of the hints or a part of the map's labels is its stage too)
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
      // (its faces drawn again only when cardK was let go: a new selection, the link's asking, a word said, each of their
      // ends; its picture's state alone ('pic'): only the picture's face, the words' unchanged (measured and sent again,
      // the whole card was about 16 ms of script here in the frame a picture came))
      if (D.cardK !== 'drawn') { const k = D.cardK; D.cardK = 'drawn'; dnCardDraw(it, same ? sel[sel.length - 1] : -1, now, !same, k === 'pic'); }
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
      dnNodeAt(it, hv, _dnv); GL.items.worldToLocal(_dnv); L.tip.position.copy(_dnv).y += 0.03 + 0.5 * net.size(hv) * it.holder.scale.x; wkChk(L.tip);   // (over its node as large as the look draws it, NA)
    } else if (D) D.tipI = -1;
    if (tipOn !== L.tip.visible) { L.tip.visible = tipOn; wkTouch(L.tip); }
  }
}
// a headset eye's projection, its vertical scale (elements[5]): the first eye camera the shell has locked (HOST.xrEyes,
// three.js's camera of each view, whose projection it writes from the headset's view each frame), kept while the shell's set
// still holds it (a renderer made again makes a new set: then found again); only its matrix read, never a pose asked of it
// (getWorld* on an eye camera is the repository's rule). DN_XR_P11 until one is known
function dnEyeP11() {
  let c = DN.eye;
  if (c && !(HOST.xrEyes && HOST.xrEyes.has(c))) c = DN.eye = null;
  if (!c) { const E = HOST.xrEyes; if (E && E.size) for (const x of E) if (x && !x.isArrayCamera && x.projectionMatrix) { c = DN.eye = x; break; } }
  const v = c ? Math.abs(c.projectionMatrix.elements[5]) : 0;
  return v > 0.2 && v < 20 ? v : DN_XR_P11;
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
// (anyone, editing or not: the item's card's Clear the selection; and this device's own switches, step 17: the sharp
// pictures near the eye and the names near it, for every data network here, kept in this device's storage)
const DN_ACT = { dnClear: id => { const it = dnRec(id || STU.sel); if (it && it.dn && it.dn.P) wrSet(it, []); },
  dnNearPics: () => dnDev('pics', !DN.dev.pics), dnNearNames: () => dnDev('names', !DN.dev.names) };
function dnDev(k, on) {
  DN.dev[k] = !!on;
  store.set(k === 'pics' ? 'studioDnetPics' : 'studioDnetNames', on ? null : '0');
  for (const it of DN.list) { const net = it.dn && it.dn.net; if (net) { if (k === 'pics') net.sharp(on); else net.names(on); } }
}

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
  dnSrc: (it, v) => { if (dnFolders().some(f => f.path === v)) dnSet(it, { src: v, size: undefined, color: undefined, label: undefined, lay: undefined, kinds: undefined, hide: undefined, layers: undefined, marks: undefined }); },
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
  // (step 17: a link kind switched on or off, from what is drawn now: the record then names the kinds on, in every
  // layout; As the data says: back to the hints')
  dnKind: (it, v) => { const D = it.dn, K = D && D.P && D.P.kinds, S = D && D.show; if (K && S && K.includes(v)) dnSet(it, { kinds: K.filter((k, q) => (k === v ? !S.on[q] : S.on[q])) }); },
  dnKinds: it => dnSet(it, { kinds: undefined }),
  // (a hub kind shown or hidden; every hub kind at once)
  dnHub: (it, v) => { const H = it.dn && it.dn.H; if (!H || !H.hubs.includes(v)) return; const h = new Set((it.rec.hide || []).filter(x => H.hubs.includes(x))); if (h.has(v)) h.delete(v); else h.add(v); dnSet(it, { hide: h.size ? H.hubs.filter(x => h.has(x)) : undefined }); },
  dnHubs: (it, v) => { const H = it.dn && it.dn.H; if (H && H.hubs.length) dnSet(it, { hide: v === 'off' ? H.hubs.slice() : undefined }); },
  // (a layer on or off; as the hints start them: the field goes)
  dnLayer: (it, v) => {
    const D = it.dn, H = D && D.H, S = D && D.show;
    if (!H || !S || !H.layers.includes(v)) return;
    const on = H.layers.filter(x => (x === v ? !S.lon.has(x) : S.lon.has(x))), dflt = H.layers.filter(x => !H.layersOff.includes(x));
    dnSet(it, { layers: on.join('\n') === dflt.join('\n') ? undefined : on });
  },
  dnMarks: (it, v) => dnSet(it, { marks: v === 'off' ? false : undefined }),
  // (NA, the look: v 'field:d', a step along the field's ladder (d -1 or 1; nothing past its ends), d 0 back to 1 (the
  // field gone); a locked item still changes it, as its look)
  dnLk: (it, v) => {
    const [k, d] = String(v).split(':');
    if (!dnLkOf(k)) return;
    const cur = dnLv(it.rec, k), to = dnLkTo(k, cur, +d || 0);
    if (to === undefined || to === cur) return;
    dnSet(it, { [k]: to === 1 ? undefined : to });
  },
});
MOVE_ACTS.push('dnWidth', 'dnWidthD');   // (locked in place: it is not sized)
// (a link kind's name on its switch: an empty cell's kind, '-', said in words)
const dnKindName = k => (k === '-' ? 'no kind' : k);
const DN_STATE = { wait: 'waiting for the scene\'s files', fetch: 'reading its files', tables: 'reading its tables', verify: 'checking its pack', read: 'reading its pack', hints: 'reading its pack', make: 'drawing it', marks: 'labelling its map', prep: 'getting it ready', ready: 'shown', none: 'no network in its folder', convert: 'to convert on a laptop', failed: 'could not be read' };
// the card (page and headset), in the editing's order; the generic rows (shows in, group, hold, duplicate, delete) follow
function dnetBlocks(it, B, dis, mv) {
  const r = it.rec, D = it.dn, P = D && D.P, net = D && D.net, st = net ? net.stats() : null;
  B.push({ h: r.name, sub: 'Data network' + hiddenSub(it, it.shown) },
    { kv: [['Data', r.src], ['State', D ? DN_STATE[D.state] || D.state : 'waiting'], ['Nodes', P ? P.n.toLocaleString('en-GB') : '-'], ['Links', P ? P.m.toLocaleString('en-GB') + (st ? ` (${st.links.toLocaleString('en-GB')} drawn)` : '') : '-'],
      ['Look', st ? (st.mode === 'pictures' ? `pictures, ${st.loaded} of ${st.pages} pages` : st.mode) : r.look], ['Selection', dnOwn(it) ? 'each person their own' : 'everyone here, the same']]
      .concat(st && st.hidden ? [['Shown', `${(P.n - st.hidden).toLocaleString('en-GB')} of the nodes (hubs or layers hidden)`]] : []) });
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
  // (this device's own, anyone may switch them: the sharp pictures near you, the names near you)
  if (net) {
    const pics = !!(P.big && !D.big && r.look === 'pictures');
    B.push({ label: 'Near you, on this device', row: (pics ? [{ id: 'dn:near:pics', label: 'Sharp pictures', act: 'dnNearPics', on: DN.dev.pics }] : []).concat([{ id: 'dn:near:names', label: 'Names', act: 'dnNearNames', on: DN.dev.names }]) });
    // (no live count here: a picture coming would redraw the pane, in a headset the whole card; the bench reads the counts)
    if (st.sharp.on && st.sharp.n) B.push({ p: `Sharp pictures: at most ${st.sharp.n} near you at once` + (st.sharp.failed ? '; some could not be read, asked again later' : '') + '.', c: 'faint' });
  }
  if (dis) return;
  const fs = dnFolders();
  if (fs.length > 1) B.push({ label: 'Data folder', list: fs.map(f => ({ id: 'dn:src:' + f.path, label: f.path, sub: (f.pack ? 'a pack' : 'tables') + ' · ' + mb(f.bytes), act: 'i:dnSrc', v: f.path, on: f.path === r.src, dis })) });
  B.push({ label: 'Look', row: [['pictures', 'Pictures'], ['discs', 'Discs'], ['glow', 'Glow']].map(([k, n]) => ({ id: 'dn:look:' + k, label: n, act: 'i:dnLook', v: k, on: r.look === k, dis })) });
  // (NA, the look: sizes and brightness, a step a press along each row's ladder, ×1 back to as made; changed in place)
  const lkRow = (k, lab, less, more, one, f) => {
    const v = dnLv(r, k);
    return { label: `${lab}: ${f(v)}`, row: [{ id: `dn:${k}:-`, label: less, act: 'i:dnLk', v: k + ':-1', dis: dis || dnLkTo(k, v, -1) === undefined }, { id: `dn:${k}:+`, label: more, act: 'i:dnLk', v: k + ':1', dis: dis || dnLkTo(k, v, 1) === undefined },
      { id: `dn:${k}:1`, label: one, act: 'i:dnLk', v: k + ':0', on: v === 1, dis }] };
  };
  const times = v => '×' + v, pics = !!(P && P.head.pics && !D.big && r.look === 'pictures');
  B.push(lkRow('nodeK', 'Node size', 'Smaller', 'Larger', '×1', times), lkRow('nodeB', 'Node brightness', 'Dimmer', 'Brighter', '×1', times));
  if (pics) B.push(lkRow('picK', 'Picture size', 'Smaller', 'Larger', '×1', times));
  if (st && (dnLv(r, 'nodeK') > 1 || (pics && dnLv(r, 'picK') > 1))) B.push({ p: `Near you a node stops growing at ${st.maxPt} pixels, the most this device's graphics draw a point.`, c: 'faint' });
  const H = D && D.H, S = D && D.show;
  if (P && P.layouts.length > 1) {
    B.push({ label: 'Layout', row: P.layouts.map((n, k) => ({ id: 'dn:lay:' + k, label: (H && H.layLabels[n]) || n, act: 'i:dnLay', v: n, on: dnLay(P, r) === k, dis })) });
    if (S && S.lay !== S.base) B.push({ p: `Its hubs hidden: drawn as ${(H.layLabels[P.layouts[S.lay]]) || P.layouts[S.lay]}, the layout made without them.`, c: 'faint' });
  }
  // (step 17: the links' kinds, each in its colour; the hubs of each kind; the layers; the map's own labels)
  if (P && P.kinds && S) {
    const lk = H.layKinds[P.layouts[S.base]];
    B.push({ label: 'Links of each kind', row: P.kinds.map((k, q) => ({ id: 'dn:k:' + q, label: dnKindName(k), act: 'i:dnKind', v: k, on: !!S.on[q], sw: D.kc[q], dis })).concat([{ id: 'dn:k:reset', label: 'As the data says', act: 'i:dnKinds', on: !r.kinds, dis }]) });
    if (!r.kinds && lk) B.push({ p: `This layout draws ${lk.length ? lk.map(dnKindName).join(', ') : 'no'} links by itself; a selection shows its node's other links too.`, c: 'faint' });
  }
  if (H && H.hubs.length) {
    const hid = S ? S.hidden : new Set();
    B.push({ label: 'Hubs', row: H.hubs.map(h => ({ id: 'dn:h:' + h, label: h, act: 'i:dnHub', v: h, on: !hid.has(h), dis })).concat([{ id: 'dn:h:all', label: 'All on', act: 'i:dnHubs', v: 'on', on: !hid.size, dis }, { id: 'dn:h:none', label: 'All off', act: 'i:dnHubs', v: 'off', on: hid.size === H.hubs.length, dis }]) });
  }
  if (H && H.layers.length > 1 && S) B.push({ label: 'Layers', row: H.layers.map(x => ({ id: 'dn:ly:' + x, label: H.layerLabels[x] || x, act: 'i:dnLayer', v: x, on: S.lon.has(x), dis })) });
  if (D && D.marksN) B.push({ label: 'Labels on the map', row: [{ id: 'dn:mk:on', label: 'Shown', act: 'i:dnMarks', v: 'on', on: r.marks !== false, dis }, { id: 'dn:mk:off', label: 'Hidden', act: 'i:dnMarks', v: 'off', on: r.marks === false, dis }] });
  const k = r.links === undefined ? DRAW.links : r.links;
  B.push({ label: `Links drawn: at most ${k.toLocaleString('en-GB')}, the strongest`, row: [{ id: 'dn:lk:-', label: 'Fewer', act: 'i:dnLinks', v: -1, dis: dis || k <= 0 }, { id: 'dn:lk:+', label: 'More', act: 'i:dnLinks', v: 1, dis: dis || k >= DRAW.linksMax }] },
    lkRow('linkW', 'Link thickness', 'Thinner', 'Thicker', '1 px', v => v + ' px'), lkRow('linkB', 'Link brightness', 'Dimmer', 'Brighter', '×1', times));
  if (dnLv(r, 'linkW') > 1) B.push({ p: 'Past one pixel each link is a band facing you: more for the graphics to fill than lines, the more so near.', c: 'faint' });
  if (P) {
    const nums = P.head.cols.filter(c => c.a).slice(0, 8), all = P.head.cols.slice(0, 8), texts = P.head.cols.filter(c => !c.a).slice(0, 6);
    B.push({ label: 'Size by', row: [{ id: 'dn:sz:', label: 'Its own', act: 'i:dnSize', v: '', on: !r.size, dis }, { id: 'dn:sz:degree', label: 'Links', act: 'i:dnSize', v: 'degree', on: r.size === 'degree', dis }].concat(nums.map(c => ({ id: 'dn:sz:' + c.name, label: c.name, act: 'i:dnSize', v: c.name, on: r.size === c.name, dis }))) },
      { label: 'Colour by', row: [{ id: 'dn:co:', label: 'Its own', act: 'i:dnColor', v: '', on: !r.color, dis }].concat(all.map(c => ({ id: 'dn:co:' + c.name, label: c.name, act: 'i:dnColor', v: c.name, on: r.color === c.name, dis }))) },
      { label: 'Names from', row: [{ id: 'dn:lb:', label: 'name', act: 'i:dnLabel', v: '', on: !r.label, dis }, { id: 'dn:lb:id', label: 'id', act: 'i:dnLabel', v: 'id', on: r.label === 'id', dis }].concat(texts.map(c => ({ id: 'dn:lb:' + c.name, label: c.name, act: 'i:dnLabel', v: c.name, on: r.label === c.name, dis }))) });
  }
  B.push(lkRow('nameK', 'Name size', 'Smaller', 'Larger', '×1', times));   // (the names near you and the map's labels)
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
  for (const it of DN.list) { const D = it.dn, pics = D && D.P && D.P.head.pics, st = D && D.net ? D.net.brief() : null; if (pics && st && st.mode === 'pictures') b += st.loaded * pics.w * pics.h / 2 * 4 / 3; }
  return b / 1048576;
}
// what the panes' signature needs of the selected network (its loading, its pages, its selection change no record): read
// each frame, so only NETD's brief() (fields, no walk, nothing made) and nothing that changes while pictures stream in
// near the eye (a sharp picture's coming would redraw the pane: in a headset, the whole card)
function dnPaneSig() {
  const it = STU.items.get(STU.sel);
  if (!it || it.kind !== 'w') return DN.folders ? DN.folders.length : '';
  const D = it.dn, st = D && D.net ? D.net.brief() : null, W = wrOf(it);
  return [D ? D.state : '', D ? D.why : '', D ? !!D.desc : '', st ? st.loaded + '/' + st.failed : '', W ? W.fp + W.n.join(',') : '', dnFolders().length, Math.round(dnPagesMB()),
    DN.dev.pics, DN.dev.names, st ? st.sharpFailed > 0 : '', D ? D.fk + '|' + (D.marksN || 0) : ''].join();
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
    desc: D.desc || '', log: DN.log.slice(), armed: (DN.armed.get(id) || 0) > performance.now(), stages: Object.assign({}, D.ms || {}), pagesMB: Math.round(dnPagesMB() * 10) / 10, page: DN.page && DN.page.id === id ? DN.page.i : -1,
    // (step 17: the kinds, hubs and layers as the hints and record make them, the map's labels, this device's switches)
    kinds: D.P && D.P.kinds ? D.P.kinds.slice() : null, show: D.show ? { lay: D.show.lay, base: D.show.base, on: D.show.on.map(Number), sel: D.show.sel.map(Number), hidden: [...D.show.hidden], layers: [...D.show.lon], hiddenNodes: net ? net.stats().hidden : 0 } : null,
    hints: D.H ? { kindsOff: D.H.kindsOff, layKinds: D.H.layKinds, hubs: D.H.hubs, without: D.H.without, layers: D.H.layers, layersOff: D.H.layersOff, layLabels: D.H.layLabels, time: D.H.time, legend: D.H.legend } : null,
    marks: D.marksN || 0, dev: Object.assign({}, DN.dev),
    // (NA: the look as NETD draws it now: its factors, the thick links drawn, the chip's largest point)
    look: net ? net.look() : null };
}
// (the bench's and the tests' fixed steps, step 17: bench/probes/datanet.js 'set'; each as a person's press would make it,
// an edit an Undo step, editing on or off: the bench measures with it off) op: 'kind' (only kind k on; -1 as the data
// says), 'kinds' (every kind on), 'hubs' (k 0: every hub kind off, 1: on), 'layers' (k 1: every layer on, 0: as the data
// says), 'lay' (layout k), 'marks' (k 0 off, 1 on), 'pics' and 'names' (this device's: k 0 off, 1 on), 'reset' (the
// item's step-17 fields as the data says, its first layout, this device's switches on, the look as made); NA, the look:
// 'nodeK', 'nodeB', 'picK', 'linkW', 'linkB', 'nameK' (k the value times 100: 200 is ×2, or 2 px for linkW; 0 or 100
// back to 1; held within the record's range), 'look' (every look field back to 1). -> dnetState's, or null
const dnLookNone = () => { const o = {}; for (const k of DN_LKK) o[k] = undefined; return o; };
function dnBench(op, k, id) {
  const it = id ? dnRec(id) : DN.list[0], D = it && it.dn;
  if (!it || !D || !D.P || !D.H) return null;
  const P = D.P, K = P.kinds || [], H = D.H, set = patch => change(() => dnSet(it, patch));
  k = k | 0;
  if (op === 'kind') set({ kinds: k < 0 || k >= K.length ? undefined : [K[k]] });
  else if (op === 'kinds') set({ kinds: K.slice() });
  else if (op === 'hubs') set({ hide: k ? undefined : H.hubs.length ? H.hubs.slice() : undefined });
  else if (op === 'layers') set({ layers: k ? H.layers.slice() : undefined });
  else if (op === 'lay') set({ lay: k > 0 && k < P.layouts.length ? P.layouts[k] : undefined });
  else if (op === 'marks') set({ marks: k ? undefined : false });
  else if (op === 'pics') dnDev('pics', !!k);
  else if (op === 'names') dnDev('names', !!k);
  else if (op === 'reset') { set(Object.assign({ kinds: undefined, hide: undefined, layers: undefined, marks: undefined, lay: undefined }, dnLookNone())); dnDev('pics', true); dnDev('names', true); }
  else if (dnLkOf(op)) { const L = dnLkOf(op), v = k > 0 ? r2(clamp(k / 100, L.lo, L.hi)) : 1; set({ [op]: v === 1 ? undefined : v }); }
  else if (op === 'look') set(dnLookNone());
  else return null;
  return dnetState(it.id);
}
// (for tests) where a node is drawn now, in the page's pixels (x, y) and the world: a test points there
function dnetNodeOnPage(id, i) {
  const it = dnRec(id);
  if (!it || !it.dn || !it.dn.net) return null;
  const p = dnNodeAt(it, i, new THREE.Vector3()), s = p.clone().project(GL.camera);
  return { x: (s.x + 1) / 2 * innerWidth, y: (1 - s.y) / 2 * innerHeight, world: p.toArray() };
}
