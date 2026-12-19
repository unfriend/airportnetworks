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
// V1 (8 December 2026; docs/plan-2026-12-08.md, V1; tools/engine/SPEC.md, "The network viewer"): the viewer is the engine's,
// shared with the stories: NETVS (e1_head.js: the view's fields and clamps, the hints, what they show, the card's fields, the
// controls as data and the change a press makes) and NETV (e2_scene.js: the pack's stages, the drawing applied, the map's
// labels, the pictures, the card, the tip, pointing and pressing), each a viewer a network (it.dn, made at its first step:
// dnViewer). What stays here is the studio's: the record w.<id> (normDnet, the view's fields through NETVS.norm), the
// selection's store (the room's wr.<id> or this device's), the scene's files and the relay (dnSrcOf, dnGet, the tables
// packed here), Upload and conversion, &visit, the editing outline and tag, Undo and ITEM_ACT, the pane's blocks (made from
// NETVS.controls), STUDIO.dnet and the bench's steps.
// V2 (8 December 2026; docs/plan-2026-12-08.md, V2; the owner: mostly used outside editing): with editing off, who may move it
// and who may change its view are the record's (grab, view: 'edit' only editing; absent, the default: anyone, a visitor too).
// Anyone: a headset's grip carries it (on a node or anywhere in its box), a page's press on a node drags it along the floor
// from 8 px (under 2 px: a click, its node selected); its view's rows (NETVS.controls) on its card with editing off too,
// each change through the record for everyone, an Undo step as an editor's (never its data folder or Upload: &visit). Its
// node card stands in one shared place anyone moves (NETV's shared card: taken by its top band, a grip or a page's drag; Back
// beside its cross puts it beside the network again): the record's card ({ p, q, ts, h } in the items' frame, h: 1 while
// held, never in Undo), saved with it. The card of your own (the node this device picked last) is NETV's: a page of the
// headset's menu and a small panel on a page, never in the record or the room.

const DN_WMAX = 20, DN_TAB = 20000, DN_TAB_MB = 32;
const DN_LOOKS = NETVS.LOOKS;
const DN_ADD = 'A network from a folder of the scene\'s files: a pack made on a laptop (net.bin, its picture pages and pictures), or wwiznet\'s tables (nodes.tsv, edges.tsv) for up to 20,000 nodes with coordinates. Pointing at a node shows its name; a press shows its card, for everyone here.';
const DN_XR_P11 = 0.835;   // (a headset eye's projection, its vertical scale, where no eye is known yet: a Quest 3's, read from its eye on the bench, 7 December 2026; the eye's own is read once known, dnEyeP11)
// page: what the page's pointer points at (NETV.pagePoint's hit: { id, i, part ... }); own: id -> selection (sync 'own':
// this device's alone); log: the last presses (tests: the item, the node, what came of it; never an address); cam: where
// the eye is, for NETD's pages; pageCam: the page's camera at its pick (the view moved since: what it pointed at is let
// go); eye: the headset's eye camera whose projection is read (dnEyeP11); lookO: the options a look is given each frame
// (one object, no garbage). The card's asking and its words said are each viewer's own (NETV: it.dn.armed, it.dn.said)
const DN = { list: [], rev: -1, page: null, pageCam: new THREE.Matrix4(), eye: null, shift: false, own: new Map(), log: [], folders: null, fRev: -1, cam: { matrixWorld: new THREE.Matrix4(), projectionMatrix: new THREE.Matrix4() }, bad: 0,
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
const _dnv = new THREE.Vector3(), _dnm = new THREE.Matrix4(), _dno = new THREE.Vector3(1, 1, 1), _dnWhite = new THREE.Color(1, 1, 1);

// ---------------------------------------------------------------- the record --
// { name, p, q, w, src, look, links, size, color, label, lay, sync, kinds, hide, layers, marks, nodeK, nodeB, picK, linkW,
// linkB, nameK, grab, view, card, locked, shows }: w 0.2 to 20 m (the layout's longest side); src the data folder in the scene
// (required); look pictures, discs or glow; sync 'own' (kept only when set); the rest the view's fields, each as NETVS.norm
// keeps them (tools/engine/e1_head.js: links, size, color, label, lay, kinds, layers, hide, marks, and NA's look nodeK ...
// nameK); V2's grab and view ('edit': only while editing; absent or null: anyone; anything else makes it bad) and card (its
// node card's shared place, NETVS.pose's { p, q, ts, h }: in the items' frame (GL.items, grouped or not: a group parents no
// holder), absent, beside the network; one that is not makes it bad; h: 1 only while a hand holds it, never read here and
// dropped as a layout is read or saved, e4_files.js; a copy, Duplicate's, a group's or a prefab's, takes none)
function normDnet(x, P, has, name, one) {
  const q = has('q') ? quatOf(x.q) : [0, 0, 0, 1], src = typeof x.src === 'string' ? x.src.replace(/\/+$/, '') : '';
  if (!q || (has('w') && !fin(x.w)) || !okFile(src) || src.length > 160) return null;
  const r = { name: name('Data network'), p: P, q, w: has('w') ? r2(clamp(x.w, 0.2, DN_WMAX)) : 2, src, look: one('look', DN_LOOKS, 'pictures') };
  NETVS.norm(x, r, o => { if (x.sync === 'own') o.sync = 'own'; });   // (sync between lay and kinds: the record's order as it was)
  // (a bad gate or card: the record bad, as a bad width is, never kept as null; null itself is absent)
  for (const k of ['grab', 'view']) if (x[k] === 'edit') r[k] = 'edit'; else if (x[k] != null) return null;
  if (x.card != null) { const c = NETVS.pose(x.card); if (!c) return null; r.card = c; }
  return lockOf(x, showsOf(x, r));
}
// (V2) who may change its view with editing off: anyone (a visitor too) unless only editing may (view 'edit'), never while
// the story is locked; the acts that change it (its data folder, Selection for and its width stay editing's)
const DN_VIEW_ACTS = ['dnLook', 'dnLay', 'dnLinks', 'dnSize', 'dnColor', 'dnLabel', 'dnKind', 'dnKinds', 'dnHub', 'dnHubs', 'dnLayer', 'dnMarks', 'dnLk'];
const dnViewAny = it => !!(it && it.kind === 'w' && it.rec.view !== 'edit' && STU.scene && !editLocked());
const dnViewAct = (it, act) => DN_VIEW_ACTS.includes(act) && dnViewAny(it);
// (the card's place moved by hand here, a hand's or a drag's (NETV: ts, h: 1 while held), or let go beside it (null): the
// record for everyone, no Undo step (an Undo never takes it back: undoList))
const dnCardMove = (it, pose) => { if (STU.items.get(it.id) === it) setRec(it.id, { card: pose || undefined }); };
const dnOwn = it => it.rec.sync === 'own';
// the selection (the room's wr.<id>, or this device's): NETVS.sel's { fp, n, at (the room's clock, ms) }; null: not one
const normWr = v => NETVS.sel(v);
const wrOf = it => (dnOwn(it) ? DN.own.get(it.id) : STU.wr.get(it.id)) || null;
// (a selection of nodes n made, as a press makes it: its viewer stores it through dnViewer's sel.set)
function wrSet(it, n) { if (it.dn) it.dn.select(n); }
const dnetSub = r => 'Data network · ' + r.src;

// ----------------------------------------------------------------------- looks --
// (the studio's own: the unseen box the editing pointer finds, the outline while editing, its tag; the card and the
// pointed-at node's name are its viewer's, NETV)
const DN_BOX = new THREE.BoxGeometry(1, 1, 1), DN_EDGE = new THREE.EdgesGeometry(DN_BOX);
function dnetLook(id) {
  const body = new THREE.Group(), deco = new THREE.Group(), col = LOOKS.colOf(id), mid = new THREE.Group();
  // (the unseen box the editing pointer finds, and the outline while editing: the layout's box, as NETD fits it)
  const hit = LOOKS.unseen(new THREE.Mesh(DN_BOX, new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })));
  const line = LOOKS.batched(new THREE.LineSegments(DN_EDGE, new THREE.LineBasicMaterial({ color: 0xffffff })), 'line'); line.renderOrder = 6; line.visible = false;
  body.add(mid, hit, line);
  const name = LOOKS.tag(30); deco.add(name);
  const L = { body, deco, mid, hit, line, name, col, box: [1, 1, 1],
    look(o) {
      line.visible = !!o.editing && (o.hid || o.hot || o.selected);
      if (line.visible) line.material.color.set(col).lerp(_dnWhite, o.selected || o.hot ? 0.6 : 0.1);
      mid.visible = !o.hid && o.a > 0.002;
      name.visible = !!o.editing && !(o.hot || o.selected);
    },
    drop() { for (const m of [hit.material, line.material]) m.dispose(); name.userData.drop(); },
  };
  return L;
}
// a record taken (applyRec; room: it came from the room): its tag; the rest (its data, its look, its layout) in its step
// (dnetsStep); its look at once; another column for its names: its card drawn again (a look, size or colour remakes it
// anyway)
function dnetRec(it, was, room) {
  it.look.name.userData.set(tagName(it.rec) + ' · data network', it.look.col, 0.075);
  if (it.dn) it.dn.restyle();   // (NA: the look at once, as the record is taken; in place, no remake)
  if (it.dn) it.dn.card.shared(it.rec.card || null, !!room);   // (V2: its card's place; from the room gliding there)
  if (was && was.label !== it.rec.label && it.dn) it.dn.relabel();   // (the names near the eye painted again)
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
  if (it.dn) { it.dn.dispose(); it.dn = null; }   // (its drawing, picture, card and tip let go: NETV)
  DN.own.delete(it.id); STU.wr.delete(it.id);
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
// its viewer (NETV, tools/engine/e2_scene.js), made at its first step: the view its record; the selection its store (the
// room's wr.<id>, or this device's with sync 'own'; a new object each time: roomState compares by reference); the scene's
// files through the relay, from the folder of the source being read (D.folder, set at each new source); its frame the
// item's holder in the items' frame; usable with editing off where it shows (dnUsable); the tip a studio tag; sounds through
// sfxAct, links through HOST.link (NETV's default), presses logged in DN.log; V2: its card shared (the record's card, moved by
// anyone while the story is not locked), the gates the record's grab and view (visitMove, dnViewAny), its name on the card of
// your own
function dnViewer(it) {
  const L = it.look;
  let D = null;
  const inFolder = name => D.folder + '/' + name;
  D = NETV.make({ id: it.id, name: 'dnet ' + it.id, renderer: GL.renderer, basis: 'basis/', col: L.col, dev: DN.dev,
    view: () => it.rec, scale: () => it.rec.w, now: () => behNow(),
    sel: { get: () => wrOf(it), set: W => { if (dnOwn(it)) DN.own.set(it.id, W); else STU.wr.set(it.id, W); dirty(); } },
    src: { page: i => dnGet(inFolder('pages/page-' + dnPad(i) + '.bin')).then(x => x.arrayBuffer()), get: (name, init) => dnGet(name, init),
      bundle: b => { const p = inFolder('big/big-' + dnPad(b) + '.bin'); return STU.fileMap.has(p) ? p : ''; },
      image: s => { if (!s || !okFile(s) || kindOf(s) !== 'image') return null; const f = STU.fileMap.get(inFolder(s)); return f ? { name: f.path, bytes: f.bytes } : null; } },
    frame: { mid: L.mid, parent: GL.items, holder: it.holder, touch: wkTouch, chk: wkChk,
      fit: box => { L.box = box; L.hit.scale.fromArray(box); L.line.scale.fromArray(box); wkTouch(it.holder); } },
    usable: () => dnUsable(it), tag: () => LOOKS.tag(30), warm: warmModel,
    fx: { act: (n, p) => sfxAct(n, 'world', p ? p.toArray() : null), buzz },
    note: (i, what) => dnNote(it, i, what), changed: () => dirty(),
    card: { shared: true, move: pose => dnCardMove(it, pose), can: () => !editLocked() },
    gate: { grab: () => visitMove(it), view: () => editOn() || dnViewAny(it) }, title: () => it.rec.name });
  D.card.shared(it.rec.card || null, false);
  return D;
}
// The studio's stages before its viewer's: 'wait' (the listing), 'fetch' (the folder's files), 'tables' (read and packed
// here); then NETV's, one a frame (load(): the pack's fingerprint checked, read, its hints, NETD made, the map's labels,
// made ready ahead), 'ready', and 'none' (no data there), 'convert' (too large or no coordinates to pack here), 'failed'.
// ms.tables: the tables' frame (up to 20,000 nodes' tables), with NETV's times (unmeasured on a Quest; one past a frame is
// to be split into parts or put in a worker)
function dnLoad(it) {
  const r = it.rec, D = it.dn || (it.dn = dnViewer(it));
  if (STU.listing !== 'ok') return;
  const S = dnSrcOf(r.src);
  if (D.key !== S.key) {
    const g = D.reset(S.key), F = D.folder = r.src;
    const still = () => it.dn === D && D.gen === g && STU.items.get(it.id) === it;
    const fail = e => { if (still()) { D.state = 'failed'; D.why = String((e && e.message) || e); dirty(); } };
    // (its description beside it, else beside its tables under originals/: a set converted in the Upload pane)
    const dd = [F + '/data_description.txt', 'originals/' + F + '/data_description.txt'].find(p => STU.fileMap.has(p));
    if (dd) dnGet(dd).then(x => x.text()).then(t => { if (still()) { D.desc = words(t, 600); dirty(); } }, () => {});
    if (S.kind === 'none') { D.state = 'none'; D.why = `No network in ${F}: it needs net.bin, or nodes.tsv and edges.tsv.`; return; }
    if (S.kind === 'pack') { dnGet(F + '/net.bin').then(x => x.arrayBuffer()).then(b => { if (still()) D.take(b); }, fail); return; }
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
      D.take(u.buffer.byteLength === u.length ? u.buffer : u.slice().buffer);
    } catch (e) { D.state = 'failed'; D.why = String((e && e.message) || e); }
    D.ms.tables = Math.round(performance.now() - t0);
    dirty();
    return;
  }
  D.load();
}

// ------------------------------------------------------------------ every frame --
// each network's data (one stage a frame), its look as a screen's (the outline, its tag), its viewer's frame (NETD's
// frame, its selection as the room or this device has it, its card and the pointed-at node's name)
function dnetsStep(editing, now) {
  if (DN.rev !== STU.rev) { DN.rev = STU.rev; DN.list = []; for (const it of STU.items.values()) if (it.kind === 'w') DN.list.push(it); }
  if (!DN.list.length) return;
  // (the eye: the headset's or the page's camera, for NETD's nearest pages first)
  // (and its projection's vertical scale, for how large the nodes near it are drawn: the page's camera's; in a headset the
  // eye's own, dnEyeP11)
  if (XR.on && GL.renderer.xr.isPresenting) { DN.cam.matrixWorld.makeTranslation(XR.head.x, XR.head.y, XR.head.z); DN.cam.projectionMatrix.elements[5] = dnEyeP11(); }
  else { GL.camera.updateMatrixWorld(); DN.cam.matrixWorld.copy(GL.camera.matrixWorld); DN.cam.projectionMatrix.copy(GL.camera.projectionMatrix); }
  // (the page's pointed-at node let go while editing, and once the view moved under a still mouse: a walk, an orbit's ease,
  // a zoom; the mouse's next move picks again. Its leaving the canvas and a touch let it go too: e7_explore.js)
  if (DN.page && (editing || dnMoved(DN.cam.matrixWorld, DN.pageCam))) DN.page = null;
  const O = DN.lookO;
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
    const D = it.dn;
    if (!D) continue;
    // the pointed-at node (the page's pointer or a hand's ray: dnetRay, dnetPagePoint), with editing off
    let hv = -1;
    if (!editing) {
      if (DN.page && DN.page.id === it.id && DN.page.part === 'node') hv = DN.page.i;
      for (const c of XR.ctrls || []) if (hv < 0 && c.dnH && c.dnH.id === it.id && c.dnH.part === 'node' && c.hover && c.hover.kind === 'dnet') hv = c.dnH.i;
    }
    D.step(now, DN.cam, it.holder.visible && L.mid.visible, it.shown && !it.notHere, hv);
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
// node i where it is drawn now, in the world; what node i is called (its viewer's: NETV, NETVS)
const dnNodeAt = (it, i, out) => it.dn.nodeAt(i, out);
const dnName = (it, i) => it.dn.name(i);

// --------------------------------------------------------------------- pointing --
// who may point and press: anyone with editing off (a visitor too), where it shows, the studio on show, its data drawn
const dnUsable = it => !!(it && it.kind === 'w' && it.dn && it.dn.net && STU.scene && !editOn() && it.shown && !it.notHere && it.holder.visible && it.look.mid.visible && APP.mode === 'explore');
// what a ray (a Raycaster in the world) meets first of every network: a card's words (their link or cross) or a node;
// { id, i, part ('node', 'link', 'close', 'card'), dist, point } or null (NETV.hit). Never while a network's nodes glide
const dnetHit = rc => NETV.hit(rc);
// a hand's ray (xrPoint): picked every 100 ms at most a hand, its last pick kept between (NETV.ray: c.dnH, c.dnT)
function dnetRay(rc, c) {
  if (!DN.list.length || editOn()) { c.dnH = null; return null; }
  return NETV.ray(rc, c);
}
// the page's pointer (its 100 ms pick, e7_explore.js), against what else it meets (visitPick's): true when a network is nearer
function dnetPagePoint(rc, other) {
  const h = DN.list.length && !editOn() ? NETV.pagePoint(rc, other && dnRec(other.id) ? null : other) : null;
  DN.page = h;
  if (h) { GL.camera.updateMatrixWorld(); DN.pageCam.copy(GL.camera.matrixWorld); }
  return !!h;
}
// (the view moved since: a millimetre or a thousandth of a turn in any of its matrix's numbers)
function dnMoved(a, b) { const x = a.elements, y = b.elements; for (let k = 0; k < 16; k++) if (Math.abs(x[k] - y[k]) > 1e-3) return true; return false; }
// a hand's trigger on a data network (xrPress): picked again along the hand's ray as it is now (NETV.pressHand)
function dnetPressHand(c) {
  if (!DN.list.length || editOn()) { c.dnH = null; c.dnT = performance.now(); return false; }
  return NETV.pressHand(c);
}
// a press (h: dnetHit's, or { id, i, part, dist, point }): a node selects it alone (Shift on a page: in or out of the
// selection, 12 at most; the same node alone again: nothing selected); the card's cross clears; its link opens (a page at
// once; a hand asks first, dnetRelease): its viewer's press (NETV)
function dnetPress(h, c, shift) {
  const it = dnRec(h && h.id);
  return dnUsable(it) ? it.dn.press(h, c, shift) : false;
}
// the trigger up on a card's link asked for (xrInit's selectend, e8_xr.js): opened, inside the press
const dnetRelease = c => NETV.release(c);
function dnNote(it, i, what) { DN.log.push({ id: it.id, i, what, at: Math.round(performance.now()) }); if (DN.log.length > 20) DN.log.shift(); }
// (anyone, editing or not: the item's card's Clear the selection; and this device's own switches, step 17: the sharp
// pictures near the eye and the names near it, for every data network here, kept in this device's storage)
const DN_ACT = { dnClear: id => { const it = dnRec(id || STU.sel); if (it && it.dn && it.dn.P) wrSet(it, []); },
  // (V2: its card beside the network again, anyone, while the story is not locked)
  dnBack: id => { const it = dnRec(id || STU.sel); if (it && it.rec.card && !editLocked()) { if (!(it.dn && it.dn.cardBack(null))) dnCardMove(it, null); } },
  dnNearPics: () => dnDev('pics', !DN.dev.pics), dnNearNames: () => dnDev('names', !DN.dev.names) };
function dnDev(k, on) {
  DN.dev[k] = !!on;
  store.set(k === 'pics' ? 'studioDnetPics' : 'studioDnetNames', on ? null : '0');
  for (const it of DN.list) if (it.dn) it.dn.dev(k, on);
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
// (the view's: each press's change as NETVS.press makes it, from the record and what its viewer shows now; through setRec:
// Undo, the room, layout.json)
const dnSet = (it, patch) => { if (it.kind === 'w') setRec(it.id, patch); };
const dnCtx = it => { const D = it.dn; return { r: it.rec, P: D && D.P, H: D && D.H, S: D && D.show }; };
const dnPress = (it, key, v) => { const p = NETVS.press(key, v, dnCtx(it)); if (p) dnSet(it, p); };
Object.assign(ITEM_ACT, {
  dnSrc: (it, v) => { if (dnFolders().some(f => f.path === v)) dnSet(it, { src: v, size: undefined, color: undefined, label: undefined, lay: undefined, kinds: undefined, hide: undefined, layers: undefined, marks: undefined }); },
  dnLook: (it, v) => dnPress(it, 'look', v),
  dnLay: (it, v) => dnPress(it, 'lay', v),
  dnLinks: (it, d) => dnPress(it, 'links', d),
  dnSize: (it, v) => dnPress(it, 'size', v),
  dnColor: (it, v) => dnPress(it, 'color', v),
  dnLabel: (it, v) => dnPress(it, 'label', v),
  // (what this device shows stays what it shows, its moves between the room's and this device's in dnetRec: an Undo of it
  // the same)
  dnSync: (it, v) => { const own = v === 'own'; if (own !== dnOwn(it)) dnSet(it, { sync: own ? 'own' : undefined }); },
  dnWidth: (it, v) => { if ([0.5, 2].includes(+v)) dnSet(it, { w: r2(clamp(it.rec.w * +v, 0.2, DN_WMAX)) }); },
  dnWidthD: (it, d) => dnSet(it, { w: r2(clamp(it.rec.w + (+d || 0), 0.2, DN_WMAX)) }),
  // (step 17: a link kind switched on or off, from what is drawn now; As the data says: back to the hints'; a hub kind
  // shown or hidden; every hub kind at once; a layer on or off)
  dnKind: (it, v) => dnPress(it, 'kind', v),
  dnKinds: it => dnPress(it, 'kinds'),
  dnHub: (it, v) => dnPress(it, 'hub', v),
  dnHubs: (it, v) => dnPress(it, 'hubs', v),
  dnLayer: (it, v) => dnPress(it, 'layer', v),
  dnMarks: (it, v) => dnPress(it, 'marks', v),
  // (NA, the look: v 'field:d', a step along the field's ladder (d -1 or 1; nothing past its ends), d 0 back to 1 (the
  // field gone); a locked item still changes it, as its look)
  dnLk: (it, v) => dnPress(it, 'lk', v),
  // (V2: who may move it and who may change its view with editing off: 'edit', only editing; 'any', anyone)
  dnGrab: (it, v) => { if (['edit', 'any'].includes(v)) dnSet(it, { grab: v === 'edit' ? 'edit' : undefined }); },
  dnView: (it, v) => { if (['edit', 'any'].includes(v)) dnSet(it, { view: v === 'edit' ? 'edit' : undefined }); },
});
MOVE_ACTS.push('dnWidth', 'dnWidthD');   // (locked in place: it is not sized)
const DN_STATE = { wait: 'waiting for the scene\'s files', fetch: 'reading its files', tables: 'reading its tables', verify: 'checking its pack', read: 'reading its pack', hints: 'reading its pack', make: 'drawing it', marks: 'labelling its map', prep: 'getting it ready', ready: 'shown', none: 'no network in its folder', convert: 'to convert on a laptop', failed: 'could not be read' };
// a control's press, as the pane's acts name it (NETVS.controls' keys: the view's through ITEM_ACT, this device's own)
const DN_KEY_ACT = { look: 'i:dnLook', lk: 'i:dnLk', lay: 'i:dnLay', kind: 'i:dnKind', kinds: 'i:dnKinds', hub: 'i:dnHub', hubs: 'i:dnHubs', layer: 'i:dnLayer', marks: 'i:dnMarks',
  links: 'i:dnLinks', size: 'i:dnSize', color: 'i:dnColor', label: 'i:dnLabel', pics: 'dnNearPics', names: 'dnNearNames' };
// a control (NETVS.controls) as the studio's block: a note a paragraph; a row of buttons, a step's and a num's label with its
// value; dis: the editing's gate (this device's own never gated)
function dnBlock(c, dis) {
  if (c.kind === 'note') return { p: c.text, c: c.tone };
  const g = !c.dev && dis;
  return { label: c.text ? `${c.label}: ${c.text}` : c.label, row: c.opts.map(o => ({ id: 'dn:' + o.id, label: o.label, act: DN_KEY_ACT[o.key], v: o.v, on: o.on, sw: o.sw, dis: g || !!o.dis })) };
}
// the card (page and headset), in the editing's order; the generic rows (shows in, group, hold, duplicate, delete) follow.
// The view's rows and this device's are NETVS.controls' (one list, a story's panes to come from it too)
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
  // (V2: its card's place, for everyone; Back puts it beside the network again, anyone)
  if (r.card) B.push({ label: 'Its card: where it was left', row: [{ id: 'dn:back', label: 'Back beside the network', act: 'dnBack', v: it.id, dis: editLocked() }] });
  const C = NETVS.controls({ r, P, H: D && D.H, S: D && D.show, kc: D && D.kc, big: !!(D && D.big), marks: D ? D.marksN : 0, st, dev: DN.dev, balls: !!(D && D.balls) });
  // (this device's own, anyone may switch them: the sharp pictures near you, the names near you)
  for (const c of C) if (c.dev) B.push(dnBlock(c, dis));
  if (dis) {
    // (V2: its view with editing off, when anyone may change it: the view's rows (NETVS.controls), each change for everyone)
    if (dnViewAny(it)) { B.push({ label: 'Its view, for everyone here', p: 'Anyone may change how it is drawn; Only editing in its card while editing keeps that to editors.', c: 'faint' }); for (const c of C) if (!c.dev) B.push(dnBlock(c, false)); }
    else B.push({ p: r.view === 'edit' ? 'Only editing changes how it is drawn.' : 'Its view is not changed while the story is locked.', c: 'faint' });
    if (visitMove(it)) B.push({ p: XR.on ? 'Anyone may move it: the grip carries it (on a node or anywhere in its box), kept level and its size as it is, and its card by its top band.' : 'Anyone may move it: drag a node (a click selects it; a drag from its empty space turns your view, two fingers zoom), and its card by its top band.', c: 'faint' });
    return;
  }
  const fs = dnFolders();
  if (fs.length > 1) B.push({ label: 'Data folder', list: fs.map(f => ({ id: 'dn:src:' + f.path, label: f.path, sub: (f.pack ? 'a pack' : 'tables') + ' · ' + mb(f.bytes), act: 'i:dnSrc', v: f.path, on: f.path === r.src, dis })) });
  // (the view's: its look, NA's sizes and brightness, the layout, step 17's kinds, hubs, layers and map's labels, the
  // links drawn, what sizes, colours and names follow)
  for (const c of C) if (!c.dev) B.push(dnBlock(c, dis));
  B.push({ label: `Width: ${metres(r.w)}`, row: [{ id: 'dn:w:-', label: '−0.2 m', act: 'i:dnWidthD', v: -0.2, dis: mv }, { id: 'dn:w:+', label: '+0.2 m', act: 'i:dnWidthD', v: 0.2, dis: mv }, { id: 'dn:w:h', label: '×0.5', act: 'i:dnWidth', v: 0.5, dis: mv }, { id: 'dn:w:d', label: '×2', act: 'i:dnWidth', v: 2, dis: mv }] },
    { label: 'Place', row: [{ id: 'turn', label: 'Turn 90°', act: 'i:turn', dis: mv }] },
    { label: 'Selection for', row: [{ id: 'dn:sync:all', label: 'Everyone here', act: 'i:dnSync', v: 'all', on: !dnOwn(it), dis }, { id: 'dn:sync:own', label: 'Each person', act: 'i:dnSync', v: 'own', on: dnOwn(it), dis }] },
    // (V2: with editing off; Anyone, the default)
    { label: 'Who can move it', row: [{ id: 'dn:grab:edit', label: 'Only while editing', act: 'i:dnGrab', v: 'edit', on: r.grab === 'edit', dis }, { id: 'dn:grab:any', label: 'Anyone', act: 'i:dnGrab', v: 'any', on: r.grab !== 'edit', dis }] },
    { label: 'Who can change its view', row: [{ id: 'dn:view:edit', label: 'Only while editing', act: 'i:dnView', v: 'edit', on: r.view === 'edit', dis }, { id: 'dn:view:any', label: 'Anyone', act: 'i:dnView', v: 'any', on: r.view !== 'edit', dis }] },
    { p: 'Anyone (the default): with editing off, a visitor too carries it (a headset\'s grip; a page\'s drag of a node) and changes its view on its card, for everyone here. Its node card anyone moves by its band, always.', c: 'faint' });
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
    DN.dev.pics, DN.dev.names, st ? st.sharpFailed > 0 : '', D ? D.fk + '|' + (D.marksN || 0) : '', dnViewAny(it), visitMove(it)].join();
}
function dnetsDispose() {
  if (DN_CONV) DN_CONV.stop();   // (a conversion under way fails: its workers stopped)
  for (const r of UP.rows) if (r.abort) r.abort();   // (and its upload under way, or its wait to try again, ends: e7b_upload.js)
  for (const it of DN.list) dnetDrop(it);
  DN.list = []; DN.rev = -1; DN.page = null; DN.own.clear(); DN.folders = null; DN.fRev = null; DNDRAG = null;
}
// (for tests: STUDIO.dnet(id)) its record, its data's state, what NETD draws, its selection, its card, the last presses
function dnetState(id) {
  const it = dnRec(id);
  if (!it) return null;
  const D = it.dn || {}, net = D.net, W = wrOf(it), now = performance.now();
  return { rec: it.rec, state: D.state || '', why: D.why || '', fp: D.P ? D.P.fp : '', n: D.P ? D.P.n : 0, m: D.P ? D.P.m : 0, layouts: D.P ? D.P.layouts : [], layout: net ? net.layoutNow() : -1,
    stats: net ? net.stats() : null, over: net ? net.over() : [], sel: W ? { fp: W.fp, n: W.n.slice(), at: W.at } : null, room: STU.wr.has(id), own: DN.own.has(id), hov: D.hov === undefined ? -1 : D.hov,
    card: !!(D.card && D.card.visible), cardDraws: D.draws || 0, picture: D.pic ? D.pic.state : '', tip: D.tip && D.tip.visible ? D.tip.userData.text : '', box: it.look.box.slice(), visible: it.holder.visible, usable: dnUsable(it),
    desc: D.desc || '', log: DN.log.slice(), armed: (D.armed || 0) > now, said: D.said && now < D.said.until ? D.said.text : '', stages: Object.assign({}, D.ms || {}), pagesMB: Math.round(dnPagesMB() * 10) / 10, page: DN.page && DN.page.id === id ? DN.page.i : -1,
    // (step 17: the kinds, hubs and layers as the hints and record make them, the map's labels, this device's switches)
    kinds: D.P && D.P.kinds ? D.P.kinds.slice() : null, show: D.show ? { lay: D.show.lay, base: D.show.base, on: D.show.on.map(Number), sel: D.show.sel.map(Number), hidden: [...D.show.hidden], layers: [...D.show.lon], hiddenNodes: net ? net.stats().hidden : 0 } : null,
    hints: D.H ? { kindsOff: D.H.kindsOff, layKinds: D.H.layKinds, hubs: D.H.hubs, without: D.H.without, layers: D.H.layers, layersOff: D.H.layersOff, layLabels: D.H.layLabels, time: D.H.time, legend: D.H.legend } : null,
    marks: D.marksN || 0, dev: Object.assign({}, DN.dev),
    // (NA: the look as NETD draws it now: its factors, the thick links drawn, the chip's largest point)
    look: net ? net.look() : null,
    // (V2: the gates as now, the card's place as drawn (null: beside the network) and where it stands in the items' frame,
    // held here, the card of your own (mine: NETV's, this device's), a page's drag under way)
    gates: { grab: visitMove(it), view: dnViewAny(it), edit: editOn() }, cardPose: D.cp ? { p: D.cp.p.slice(), q: D.cp.q.slice() } : null, cardHeld: D.held || 0,
    cardAt: D.card ? D.card.position.toArray() : null, mine: NETV.own(), ownEl: !!(NETV.ownEl() && NETV.ownEl().style.display !== 'none'), drag: DNDRAG ? { kind: DNDRAG.kind, go: !!DNDRAG.go } : null };
}
// (the bench's and the tests' fixed steps, step 17: bench/probes/datanet.js 'set'; each as a person's press would make it,
// an edit an Undo step, editing on or off: the bench measures with it off) op: 'kind' (only kind k on; -1 as the data
// says), 'kinds' (every kind on), 'hubs' (k 0: every hub kind off, 1: on), 'layers' (k 1: every layer on, 0: as the data
// says), 'lay' (layout k), 'marks' (k 0 off, 1 on), 'pics' and 'names' (this device's: k 0 off, 1 on), 'reset' (the
// item's step-17 fields as the data says, its first layout, this device's switches on, the look as made); NA, the look:
// 'nodeK', 'nodeB', 'picK', 'linkW', 'linkB', 'nameK' (k the value times 100: 200 is ×2, or 2 px for linkW; 0 or 100
// back to 1; held within the record's range), 'look' (every look field back to 1). -> dnetState's, or null
const dnLookNone = () => { const o = {}; for (const k of NETVS.LKK) o[k] = undefined; return o; };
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
  else if (NETVS.lkOf(op)) { const L = NETVS.lkOf(op), v = k > 0 ? r2(clamp(k / 100, L.lo, L.hi)) : 1; set({ [op]: v === 1 ? undefined : v }); }
  else if (op === 'look') set(dnLookNone());
  else return null;
  return dnetState(it.id);
}
// ------------------------------------------------------------- a page's drag (V2) --
// a page's press with editing off: on a card's band it drags the card (NETV.pageGrab); on a node of a network anyone may
// move (visitMove) it waits: let go under 2 px it is a click (its node selected, Shift as a Shift-click), from 8 px the
// network moves along the floor (on the level where it was taken, keeping its offset from the pointer), written for
// everyone ten times a second and as it is let go, no Undo step (an item anyone may move: visitDown). Else the canvas's own
// (an orbit, a click). The network's box is not taken on a page: a drag over its empty space orbits as before. A second
// finger down while a node is pressed and the network not yet moving: the press let go (no click) and both fingers the
// canvas's, a pinch (dnetYield; a dense network's nodes cover most of its box, so a pinch starts on one more often than not)
let DNDRAG = null;
function dnetDown(ev) {
  if (APP.mode !== 'explore' || editOn() || XR.on || GRAB.on || ev.button !== 0 || DNDRAG || PDRAG || !DN.list.length) return false;
  GL.world.updateMatrixWorld(true);
  const rc = pointerRay(ev.clientX, ev.clientY), o = visitPick(rc), h = NETV.pagePoint(rc, o), it = h ? dnRec(h.id) : null;
  if (!h || !dnUsable(it)) return false;
  if (h.part === 'band') {
    if (!NETV.pageGrab(h, rc)) return false;
    DNDRAG = { kind: 'card', id: it.id, pid: ev.pointerId };
    orbit.held = true; DN.page = null;
    sfxAct('grab', 'world', h.point.toArray());
    return true;
  }
  if (h.part !== 'node' || !visitMove(it)) return false;
  const at = GL.world.worldToLocal(h.point.clone());
  DNDRAG = { kind: 'net', id: it.id, pid: ev.pointerId, h, x0: ev.clientX, y0: ev.clientY, x: ev.clientX, y1: ev.clientY, d: 0, shift: ev.shiftKey, y: at.y, off: it.holder.position.clone().sub(at), go: false };
  orbit.held = true;
  return true;
}
function dnetMoveTo(ev) {
  const D = DNDRAG;
  if (D.kind === 'card') { GL.world.updateMatrixWorld(true); NETV.pageDrag(pointerRay(ev.clientX, ev.clientY)); return; }
  const it = dnRec(D.id);
  if (!it || !visitMove(it)) { dnetUp(true); return; }
  D.x = ev.clientX; D.y1 = ev.clientY;   // (where the pointer is now: a pinch starts from there, dnetYield)
  D.d = Math.max(D.d, Math.hypot(ev.clientX - D.x0, ev.clientY - D.y0));
  if (!D.go) {
    if (D.d < 8) return;
    D.go = true; poseRest(it); it.carry = true; it.gl = null; DN.page = null;
    sfxAct('grab', 'world', D.h.point.toArray());
  }
  const ray = pointerRay(ev.clientX, ev.clientY).ray.clone();
  GL.world.updateMatrixWorld(true);
  ray.applyMatrix4(_dnm.copy(GL.world.matrixWorld).invert());   // (into the scene's frame)
  _dnPl.set(_dnv.set(0, 1, 0), -D.y);
  if (!ray.intersectPlane(_dnPl, _dnq) || _dnq.distanceTo(ray.origin) > 60) return;
  it.holder.position.set(_dnq.x + D.off.x, it.holder.position.y, _dnq.z + D.off.z);
  wkTouch(it.holder); carryWrite(it);
}
// (lost: taken from it meanwhile, nothing pressed)
function dnetUp(lost) {
  const D = DNDRAG;
  DNDRAG = null; orbit.held = false;
  if (!D) return;
  if (D.kind === 'card') { NETV.pageUp(); return; }
  const it = dnRec(D.id);
  if (D.go) { if (it) { carryWrite(it, true); it.carry = false; sfxAct('drop', 'world', it.holder.getWorldPosition(new THREE.Vector3()).toArray()); } return; }
  if (!lost && D.d < 2 && it) dnetPress(D.h, null, D.shift);   // (a click on its node)
}
// (a pointer down while another presses a node, the network not moving yet: that press let go, no click; -> its pointer's
// id and where it is now, for the canvas's own pinch; else null: the pointer goes as it would)
function dnetYield(ev) {
  const D = DNDRAG;
  if (!D || D.kind !== 'net' || D.go || ev.pointerId === D.pid) return null;
  dnetUp(true);
  return { pid: D.pid, x: D.x, y: D.y1 };
}
const _dnPl = new THREE.Plane(), _dnq = new THREE.Vector3();
// (for tests) where a node is drawn now, in the page's pixels (x, y) and the world: a test points there
function dnetNodeOnPage(id, i) {
  const it = dnRec(id);
  if (!it || !it.dn || !it.dn.net) return null;
  const p = dnNodeAt(it, i, new THREE.Vector3()), s = p.clone().project(GL.camera);
  return { x: (s.x + 1) / 2 * innerWidth, y: (1 - s.y) / 2 * innerHeight, world: p.toArray() };
}
// a data network's hooks in the registry of kinds (kinds.js; plan row MR, row 12, step 3a): what the shared code once asked
// with its letter, w
kindOn('w', {
  // its body is its holder (scaled to its width, 0.2 m to DN_WMAX), NETD's drawing inside it; its tag apart, its card and
  // the pointed-at node's name roots of their own in the items' frame
  make(it, id) {
    it.look = dnetLook(id);
    it.holder = it.look.body;
    it.look.hit.userData.id = id;
    GL.edit.add(it.look.deco);
  },
  drop: dnetDrop, box: dnetBox, wmax: DN_WMAX, hit: true,   // (hit: its unseen box)
  rec: dnetRec,   // (its tag; its data and look in its step; glide: from the room, its selection with it)
  sub: (it, me) => dnetSub(it.rec) + me,
  tile(it, card, state) { card.tile = { k: 'dnet', col: it.look.col }; card.sub = dnetSub(it.rec); state.unshift(it.rec.sync === 'own' ? 'each person' : ''); },
  blocks: dnetBlocks, fade: 'snap', both: 3,
});
