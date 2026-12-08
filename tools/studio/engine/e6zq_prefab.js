// ================================================================ PREFABS ==
// Prefabs (docs/agents/studio.md, "Prefabs"; the owner, 7 December 2026: a group, or one item, saved; copies of it placed
// from a shelf). Slices P1 and P2: Save as prefab... on a group's card and on an item's (a page names it in a field, a
// headset on the shell's keypad), the file prefabs/<name>.json of the scene (a small layout.json: the same lists and
// records, plus prefab: 1, its name, when and where it was saved, the quarter turn that faced the one saving it, its box
// and the files it names), the Add pane's shelf (this scene's prefabs, then every other scene's under its name), placing
// one (1.5 m and half its depth in front of you, turned by quarter turns to face you, a new group named after it,
// selected, one Undo step; one from another scene copies the files it needs first) and Manage prefabs... (Remove: the
// relay moves the file into the scene's hidden .trash/). The records' fields that name items and files come from one
// table (PREF, prefab.js). Never in the room: the shelf, saving, removing, a prefab's name or file; placing writes the
// placed items' ordinary records, as Duplicate does. Slices P3 and P4 (8 December 2026): a picture of each prefab, taken as it
// is saved (its members alone, kept beside it as previews/<its path>.jpg, shown on its card everywhere), and prefabs
// between relays (Download: one ZIP of it with every file it uses; Upload a prefab...: such a ZIP into this scene, its files
// brought in by P2's rule, then it is on the shelf). Neither is in the room either.
const PFB = { cache: new Map(), rev: 0, others: null, othersAt: 0, othersBusy: false, othersGen: 0, othersP: null, othersErr: 0, othersAgain: false, othersT: 0,
  open: false, ask: '', askAt: 0,
  busy: '', note: '', noteC: 'muted', save: null, say: null, keyAsk: false, turnAt: -1, turnN: 0, q: [], reading: 0, revT: 0 };
const PF_TURN = 2;   // (the models a placed prefab clones a frame at most: a large placement builds across frames)
const PF_READS = 3;   // (the shelf's prefab files read at once, each up to 1 MB: many scenes' prefabs come in a few at a time)
const PF_MAX = 1 << 20;   // (a prefab's file at most: the relay's MAX_PREFAB)
const PF_RETRY = 5000;   // (the other scenes' list read again this long after a read of it failed: a relay restarting)
const pfKey = (scene, path) => scene + '\0' + path;
const pfName = s => words(String(s || ''), 60).replace(/^[. ]+|[. ]+$/g, '');
const pfPathOf = name => 'prefabs/' + safeSeg(pfName(name) || 'Prefab') + '.json';
// (whether Save as prefab... is offered: editing, a relay that takes uploads and knows prefabs, never a visitor or the
// bench's dry run)
const pfCanSave = () => canWrite() && !!SRC.prefabs && editOn() && !benchDry();
const pfSay = (id, text, c, left) => { PFB.say = { id, text: text || '', c: c || 'muted', left: left || '' }; dirty(true); };
function pfSig() { return [PFB.rev, PFB.busy, PFB.note, PFB.noteC, PFB.open, PFB.ask, PFB.keyAsk, PFB.save && [PFB.save.id, PFB.save.name, PFB.save.ask, PFB.save.busy].join(), PFB.say && [PFB.say.id, PFB.say.text, PFB.say.left].join(), PFB.others ? PFB.others.length : -1, PFB.othersBusy, !!SRC.prefabs].join('/'); }

// ------------------------------------------------------------- the eye --
// where you are, in the scene's frame: your head in a headset, the camera in Walk view and in Orbit view
const _pfe = new THREE.Vector3();
function pfEye(out) {
  GL.world.updateWorldMatrix(true, false);
  if (XR.on && GL.renderer.xr.isPresenting) return GL.world.worldToLocal(out.copy(XR.head));
  if (APP.mode === 'explore' && X.view === 'walk') return out.copy(WALK.pos);
  GL.camera.updateMatrixWorld();
  return GL.world.worldToLocal(out.setFromMatrixPosition(GL.camera.matrixWorld));
}

// ----------------------------------------------------------- capturing --
// what a prefab of it holds (it: a group, or one item a group may hold): its members (or it), each object's cut-outs, the
// sequences every event of which acts on these (or on another such sequence), each a clean copy (never locked in place,
// following no tracker, worn by nobody, a screen without its play; an object's cut-outs as locked as they were); then each
// reference to an item outside by OUT's rule (prefab.js: a list's entry left out, a field dropped, a record left out),
// in words. -> { recs (the scene's frame), left: [words], pivot, box, front, files } or { why }
function pfCapture(it) {
  const g = it && it.kind === 'g' ? it : null, ms = g ? members(g) : it && GROUP_KINDS.includes(it.kind) ? [it] : [];
  if (!ms.length) return { why: g ? 'It has no members here.' : 'Only an object, a sound, a cube, a shape, an empty, a screen, a painting, a link card or a data network is saved as a prefab.' };
  const take = new Map();
  for (const m of ms) { take.set(m.id, m); if (m.kind === 'o') for (const x of cutsOn(m.id)) take.set(x.id, x); }
  const where = g ? 'the group' : 'the prefab', left = [];
  const seqs = [...STU.items.values()].filter(q => q.kind === 'q' && q.rec.ev.length);
  for (let more = true; more;) { more = false; for (const q of seqs) if (!take.has(q.id) && q.rec.ev.every(e => take.has(e.on))) { take.set(q.id, q); more = true; } }
  // (a sequence that also acts on items outside stays behind, said)
  for (const q of seqs) if (!take.has(q.id) && q.rec.ev.some(e => take.has(e.on))) { const e = q.rec.ev.find(f => !take.has(f.on)); left.push(PREF.OUT['q ev[].on'].say(q.rec.name, pfNameOf(e.on), where)); }
  const clean = m => { const r = JSON.parse(JSON.stringify(m.rec)); delete r.locked; delete r.trk; delete r.puppet; if (m.kind === 'v') delete r.play; return r; };
  let recs = [...take.values()].map(m => ({ id: m.id, kind: m.kind, rec: clean(m) }));
  if (g) { const r = clean(g); r.items = ms.map(m => m.id); recs.push({ id: g.id, kind: 'g', rec: r }); }
  // (the references out, by rule, until none is left: a record left out may leave others pointing out)
  for (let round = 0; round < 8; round++) {
    const ids = new Set(recs.map(x => x.id)), outs = PREF.refsOut(recs, ids, { names: pfNameOf, where });
    if (!outs.length) break;
    const gone = new Set();
    for (const o of outs) {
      left.push(o.say);
      const x = recs.find(r => r.id === o.id);
      if (o.left === 'record') { gone.add(o.id); continue; }
      if (o.left === 'field') {
        // (a sound that followed something outside sounds where it does now: as deleting what it followed leaves it)
        if (x.kind === 's' && o.field === 'on') { const S = STU.items.get(x.id); if (S) x.rec.p = soundPoint(S, _pfe).toArray().map(r3); }
        for (const f of o.drop) delete x.rec[f];
        continue;
      }
      pfDropEntry(x.rec, o.field, o.to);
    }
    if (gone.size) recs = recs.filter(x => !gone.has(x.id));
  }
  // (each record as norm keeps it: one it no longer takes is left out, said)
  recs = recs.filter(x => { const r = norm(x.kind, Object.assign({ id: x.id }, x.rec), x.id); if (!r) { left.push(`${x.rec.name || KIND_NAME[x.kind]} could not be kept`); return false; } x.rec = r; if (x.kind === 'v') delete x.rec.play; return true; });
  // (its frame: the pivot, its members' middles on the floor where they are placed, not where their motions draw them; its
  // box; the quarter turn that faces you)
  const meas = ms.flatMap(m => (m.kind === 's' && followOf(m) ? [m, followOf(m)] : [m]));
  const P = new THREE.Vector3(), B = new THREE.Box3();
  atPlaced(meas, () => { groupPivot(ms, P); groupBox(ms, B); });
  const pivot = [r3(P.x), 0, r3(P.z)], sz = B.isEmpty() ? [0, 0, 0] : [B.max.x - B.min.x, B.max.y - B.min.y, B.max.z - B.min.z].map(r3);
  const eye = pfEye(new THREE.Vector3()), front = PREF.quarterOf(eye.x - pivot[0], eye.z - pivot[2]);
  const files = PREF.files(recs).map(f => f.folder
    ? { path: f.path, folder: true, bytes: STU.files.filter(x => x.path.startsWith(f.path + '/')).reduce((s, x) => s + x.bytes, 0) }
    : { path: f.path, bytes: (STU.fileMap.get(f.path) || { bytes: 0 }).bytes });
  return { recs, left: [...new Set(left)], pivot, box: sz, front, files, name: (g || it).rec.name };
}
const pfNameOf = id => { const it = STU.items.get(id); return it ? it.rec.name : 'an item'; };
// an entry naming id taken out of the list at path ('show[]': the id itself; 'tex[].on', 'press.do[].on': the entries whose
// field names it), and what is left empty dropped as readLayout drops it
function pfDropEntry(rec, path, id) {
  const segs = path.split('.'), i = segs.findIndex(s => s.endsWith('[]'));
  if (i < 0) return;
  let o = rec;
  for (const s of segs.slice(0, i)) { o = o && o[s]; if (!o || typeof o !== 'object') return; }
  const k = segs[i].slice(0, -2), rest = segs.slice(i + 1), L = o[k];
  if (!Array.isArray(L)) return;
  const at = e => rest.reduce((v, s) => (v && typeof v === 'object' ? v[s] : undefined), e);
  o[k] = L.filter(e => (rest.length ? at(e) : e) !== id);
  if (segs[0] === 'press' && o === rec.press) { const p = pressBuild(rec.press, {}); if (p) rec.press = p; else delete rec.press; return; }
  if (!o[k].length && (k === 'tex' || k === 'plays')) delete o[k];
}
// the prefab's file: a layout.json's lists in the prefab's frame (its pivot the origin, the scene's axes), one item a line
// as the relay writes a layout (relay/scenes.mjs, layoutText)
function pfFile(C, name) {
  const recs = PREF.toFrame(C.recs, C.pivot), by = HOST.collab && HOST.collab.joined && HOST.collab.name;
  const o = { studio: 1, prefab: 1, name, saved: new Date().toISOString() };
  if (by) o.by = String(by).slice(0, 40);
  Object.assign(o, { from: STU.scene, front: C.front, box: C.box });
  for (const [k, ln] of LAYOUT_LISTS) { const L = recs.filter(x => x.kind === k).map(x => Object.assign({ id: x.id }, x.rec)); if (L.length) o[ln] = L; }
  o.files = C.files.map(f => (f.folder ? { path: f.path, folder: true, bytes: f.bytes } : { path: f.path, bytes: f.bytes }));
  return PREF.text(o);
}

// ------------------------------------------------------------ its picture --
// (P3, 8 December 2026) a picture of a prefab, taken as it is saved: its members alone, as they are drawn now (cut, posed,
// in their looks), from a fixed three-quarter view in the scene's frame turned to its front (the side that faced the one
// saving it, which a placing turns to face you), framed on their box, 256 px over a model picture's dark background
// (pvBack). The objects, shapes, screens, paintings, link cards and data networks among them only: sounds, cubes and
// empties have nothing of their own to draw (their editing looks are the studio's batches and decorations, looks.js), so a
// prefab of only those has no picture. An object is drawn whole even where a cube hides it from you (its model shown
// for that render); its models waited for first (pfLoading, 5 s at most). Drawn once, by the page's renderer, into a target of its
// own: the scene itself rendered by a camera that sees only one layer (PF_LAYER), which the members' nodes join for that
// one render, lit by three lights of its own on that layer only (as many and of the kinds the scene's are: a sky light
// and two suns, so no material's program changes), nothing moved, nothing added to the items; in a
// headset session at the start of the next frame, inside the session's own frame callback (pvSoon, as a model's picture
// is), the renderer's headset off for that render and its target put back. null when nothing of it is drawn here (no
// solid member, a model that did not load): the card then shows its largest model's picture, or PREFAB. Its materials are
// the scene's own, drawn as the scene draws them, which is what a model's picture (pvShot) makes of a model it reads
// itself: every picture of a model the studio loads made linear as it is read (libLoad, e5_models.js: the renderer's output
// is linear), each copy's glTF material given the soft room to reflect (libClone), and the scene given no environment
// of its own; so nothing is swapped here (review of P3, 8 December 2026; the smoke block 'studio prefabs' checks it)
const PF_LAYER = 29, PF_SOLID = ['o', 'p', 'v', 'd', 'k', 'w'], PF_EYE = [0.75, 0.5, 1];
const PF_LT = { g: null };
function pfLights() {
  if (PF_LT.g) return PF_LT;
  const g = new THREE.Group(), hemi = new THREE.HemisphereLight(0xe8eeff, 0x2a2f3a, 0.9), sun = new THREE.DirectionalLight(0xffffff, 0.9), rim = new THREE.DirectionalLight(0x9fc8ff, 0.35);
  g.add(hemi, sun, sun.target, rim, rim.target);
  g.traverse(o => o.layers.set(PF_LAYER));
  return Object.assign(PF_LT, { g, hemi, sun, rim });
}
const _pfq = new THREE.Quaternion(), _pfv = new THREE.Vector3(), pfNone = () => {};
function pfShot(ms, front) {
  const R = GL.renderer;
  if (!R || !ms.length) return null;
  const list = ms.filter(m => PF_SOLID.includes(m.kind) && (m.kind !== 'o' || m.model) && m.holder && m.holder.parent), roots = list.map(m => m.holder);
  if (!roots.length) return null;
  // (framed on their box in the scene's frame, at least 30 cm a side)
  const box = groupBox(list, new THREE.Box3(), true);
  if (box.isEmpty()) return null;
  const sz = box.getSize(_pfv);
  box.expandByVector(sz.set(Math.max(0, 0.3 - sz.x) / 2, Math.max(0, 0.3 - sz.y) / 2, Math.max(0, 0.3 - sz.z) / 2));
  const cam = new THREE.PerspectiveCamera(30, 1, 0.01, 1000);
  pvAim(cam, box, new THREE.Vector3().fromArray(PREF.turnP(PF_EYE, front || 0)).normalize());
  // (then into the world as the scene's frame is drawn now: in a headset the scene stands where it was placed)
  GL.items.updateWorldMatrix(true, false);
  cam.updateMatrix(); cam.matrix.premultiply(GL.items.matrixWorld); cam.matrixAutoUpdate = false; cam.matrixWorldNeedsUpdate = true; cam.updateMatrixWorld(true);
  cam.layers.set(PF_LAYER);
  // (lit as the scene lights what you look at: the sky light upright in the scene's frame, the sun over the camera's left
  // shoulder and the rim from behind, updateLight's way, in the scene's colours and strengths)
  const L = pfLights();
  for (const [a, b] of [[L.hemi, GL.hemi], [L.sun, GL.sun], [L.rim, GL.rim]]) { a.color.copy(b.color); a.intensity = b.intensity; if (a.groundColor && b.groundColor) a.groundColor.copy(b.groundColor); }
  cam.matrixWorld.decompose(_pfv, _pfq, new THREE.Vector3());
  L.hemi.position.set(0, 1, 0).transformDirection(GL.items.matrixWorld);
  L.sun.position.set(-0.5, 0.8, 1).normalize().applyQuaternion(_pfq); L.sun.position.y = Math.max(L.sun.position.y, 0.4); L.sun.target.position.set(0, 0, 0);
  L.rim.position.set(0.3, 0.5, -1).normalize().applyQuaternion(_pfq); L.rim.target.position.set(0, 0, 0);
  const S = PV_PX * 2, rt = new THREE.WebGLRenderTarget(S, S), px = new Uint8Array(S * S * 4), on = [], bit = 1 << PF_LAYER;
  const was = R.getRenderTarget(), xr = R.xr.enabled, cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(), ac = R.autoClear, bg = GL.scene.background;
  // (and without the looks' fill, the scene's own hooks, looks.js: it would gather the batches for this camera, and hide
  // from the render every holder with nothing drawn of its own, such as an object a cube hides from you)
  const SC = GL.scene, hb = SC.onBeforeRender, ha = SC.onAfterRender;
  const flip = [];
  try {
    // (an object drawn whole, as its prefab holds it: a model a cube hides from you while editing, drawn as its unseen box's
    // edges, or one a developer's switch leaves out, shown for this one render, its nodes placed afresh: hidden, the walks
    // did not place them, e2_scene.js)
    for (const m of list) if (m.kind === 'o') {
      for (const [o, v] of [[m.holder, true], [m.model.o, true], [m.hidBox, false]]) if (o && o.visible !== v) { o.visible = v; flip.push(o); }
      if (flip.includes(m.model.o)) m.model.o.updateMatrixWorld(true);
    }
    for (const h of roots) h.traverse(o => { if (!(o.layers.mask & bit)) { o.layers.enable(PF_LAYER); on.push(o); } });
    GL.scene.add(L.g); L.g.updateMatrixWorld(true); GL.scene.background = null; SC.onBeforeRender = SC.onAfterRender = pfNone;
    R.xr.enabled = false; R.autoClear = false; R.setRenderTarget(rt); R.setClearColor(0x000000, 0); R.clear();
    R.render(GL.scene, cam);
    R.readRenderTargetPixels(rt, 0, 0, S, S, px);
  } finally {
    R.setRenderTarget(was); R.xr.enabled = xr; R.setClearColor(cc, ca); R.autoClear = ac; GL.scene.background = bg; SC.onBeforeRender = hb; SC.onAfterRender = ha;
    GL.scene.remove(L.g);
    for (const o of on) o.layers.disable(PF_LAYER);
    for (const o of flip) o.visible = !o.visible;
    rt.dispose();
  }
  let seen = false;
  for (let i = 3; i < px.length && !seen; i += 4) if (px[i]) seen = true;
  return seen ? pvBack(px, S) : null;
}
// -> { cv (the picture, or null), ran (false: no frame came within 5 s, a headset's view hidden) }
async function pfShotSoon(ms, front) { let ran = false, cv = null; try { cv = await pvSoon(() => { ran = true; return pfShot(ms, front); }); } catch (e) { cv = null; } return { cv, ran }; }
// why no picture was taken, in words (shot: pfShotSoon's)
function pfNoPic(ms, shot) {
  if (!shot.ran) return 'no frame came from the headset within 5 s';
  const list = ms.filter(m => PF_SOLID.includes(m.kind));
  if (!list.length) return 'no object, shape, screen, painting, link card or data network of it is drawn here';
  if (list.every(m => m.kind === 'o' && !m.model)) return `${list.length === 1 ? 'its model' : 'its models'} did not load here`;
  return 'nothing of it could be drawn here';
}
// an object among them whose model is still on its way (its file loading or read, or read and not built yet)
const pfLoading = ms => ms.some(m => m.kind === 'o' && !m.model && m.E && ['idle', 'loading', 'parsing', 'ready'].includes(m.E.state) && STU.fileMap.has(m.rec.file));
// the live items a prefab of it is taken from (it: a group, or one item)
const pfLive = it => (it && it.kind === 'g' ? members(it) : it ? [it] : []);
// its picture kept beside it (previews/<its path>.jpg, replacing one there: pvKeep), or, when none could be taken, one
// there from before taken away (into the scene's .trash/, as Remove does): 'up', 'mem' (this page only) or ''
async function pfPicKeep(path, cv, gen) {
  if (cv) { try { return await pvKeep(path, cv, null, gen); } catch (e) { return ''; } }
  if (PV.files.has(pvPath(path))) { try { await pfTrash(STU.scene, pvPath(path)); } catch (e) { /* stays; the card shows it */ } }
  return '';
}
const pfTrash = (scene, path) => getJSON(`${SRC.base}/api/scenes/${encodeURIComponent(scene)}/remove`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path }) });

// -------------------------------------------------------------- saving --
// Save as prefab... (a group's card, an item's): on a page a field (its name filled in) and Save it; in a headset the
// shell's keypad, or without one its name as it is. A name taken: on a page Save it again replaces it; in a headset the
// name is numbered (nothing replaced unasked). Not an edit of the scene: no Undo step (as Save and Make pictures)
async function pfAsk(id) {
  const it = STU.items.get(id);
  if (!it || !pfCanSave() || PFB.keyAsk) return;
  PFB.say = null;
  if (!XR.on) {
    PFB.save = PFB.save && PFB.save.id === id ? null : { id, name: pfName(it.rec.name), ask: '', busy: false };
    if (PFB.save) later(() => { const i = $('#stuPrefabName'); if (i) { i.focus(); i.select(); } }, 50);
    dirty(true);
    return;
  }
  let name = pfName(it.rec.name);
  if (HOST.collab && HOST.collab.keypad) {
    PFB.keyAsk = true; dirty(true);
    try { name = await HOST.collab.keypad({ title: 'Save as prefab', hint: 'Its name on the Add pane\'s shelf', value: name, max: 60 }); } catch (e) { name = null; } finally { PFB.keyAsk = false; dirty(true); }
    if (GL.gone || typeof name !== 'string' || !pfName(name)) return;
  }
  await pfSave(id, name, 'number');
}
// how: 'ask' (a page: a name taken asks Save it again, which replaces it), 'replace', 'number' (a headset: Door 2)
async function pfSave(id, name, how) {
  const it = STU.items.get(id);
  name = pfName(name);
  if (!it || !name || !pfCanSave() || (PFB.save && PFB.save.busy)) return null;
  const C = pfCapture(it);
  if (C.why) { pfSay(id, 'Not saved: ' + C.why, 'red'); return null; }
  let path = pfPathOf(name), replace = how === 'replace';
  if (STU.fileMap.has(path) && !replace) {
    if (how === 'number') { const t = PREF.nameTries(name).find(x => !STU.fileMap.has(pfPathOf(x))); if (t) path = pfPathOf(t); name = stem(path); }
    else if (PFB.save && PFB.save.ask === path) replace = true;
    else { if (PFB.save) PFB.save.ask = path; pfSay(id, `A prefab named ${stem(path)} is there: press Save it again to replace it.`, 'amber'); return null; }
  }
  const text = pfFile(C, stem(path));
  if (text.length > PF_MAX) { pfSay(id, `Not saved: as a prefab it would be ${mb(text.length)}, and a prefab is at most 1 MB (a painting or a recorded path in its record is the usual cause).`, 'red'); return null; }
  const scene = STU.scene, gen = STU.gen, n = C.recs.filter(x => x.kind !== 'g').length;
  if (PFB.save) PFB.save.busy = true;
  pfSay(id, `Saving ${stem(path)}...`, 'muted');
  try {
    // (its picture, as it stands now: in a headset at the start of the next frame; P3)
    // (its objects' models drawn first: one still loading or being built waited for, 5 s at most)
    for (let t = 0; t < 50 && pfLoading(pfLive(it)); t++) { await new Promise(r => later(r, 100)); if (gen !== STU.gen) return null; }
    const sh = await pfShotSoon(pfLive(it), C.front), shot = sh.cv;
    if (gen !== STU.gen) return null;
    const j = await upSend(fileApi(scene, path, replace), new Blob([text], { type: 'application/json' }));
    if (gen !== STU.gen) return null;
    const out = (j && j.path) || path, pic = await pfPicKeep(out, shot, gen);
    if (gen !== STU.gen) return null;
    PFB.save = null;
    pfSay(id, `Saved as the prefab ${stem(out)} (${n} item${n === 1 ? '' : 's'}): under Add, Prefabs.` + (pic ? '' : shot ? ' Its picture could not be kept.' : ` No picture of it was taken (${pfNoPic(pfLive(it), sh)}): its card shows its largest model's, or PREFAB.`), 'green', C.left.length ? 'Left out: ' + C.left.join('; ') + '.' : '');
    sfxAct('ping', 'stage', 'centre', { gain: 0.6 });
    STUDIO.prefabSaved = { path: out, text, left: C.left.slice(), pic };
    refreshFiles(new Set([out]));
    return out;
  } catch (e) {
    if (gen !== STU.gen) return null;
    if (PFB.save) { PFB.save.busy = false; if (e.status === 409) PFB.save.ask = path; }
    pfSay(id, e.dry ? 'Not saved: the bench\'s dry run writes nothing.' : e.status === 409 ? `A prefab named ${stem(path)} came meanwhile: press Save it again to replace it.` : 'Not saved: ' + (e.status === 401 ? AUTH_NOTE : e.status === 403 ? 'this relay writes nothing (--scenes-readonly).' : e.status === 413 ? 'it is bigger than this relay takes.' : e.message), e.status === 409 ? 'amber' : 'red');
    return null;
  } finally { dirty(true); }
}
// its rows on a card (a group's, an item's): Save as prefab... and, on a page, the field; what the last save said
function pfCardBlocks(it, B) {
  if (!pfCanSave()) return;
  const S = PFB.save && PFB.save.id === it.id ? PFB.save : null;
  B.push({ label: 'Prefab', row: [{ id: 'pfsave', label: PFB.keyAsk ? 'Naming it...' : XR.on ? 'Save as prefab...' : 'Save as prefab' + (S ? ' ▾' : '...'), act: 'pfsave', v: it.id, on: !!S || PFB.keyAsk, dis: PFB.keyAsk }] });
  if (S && !XR.on) B.push({ page: true, input: { id: 'stuPrefabName', value: S.name, ph: 'The prefab\'s name' }, row: [{ id: 'pfput', label: S.busy ? 'Saving...' : S.ask && S.ask === pfPathOf(S.name) ? 'Save it again: replace' : 'Save it', act: 'pfput', primary: true, dis: S.busy || !pfName(S.name), col: S.ask && S.ask === pfPathOf(S.name) ? 'red' : '' }] });
  if (PFB.say && PFB.say.id === it.id) { if (PFB.say.text) B.push({ p: PFB.say.text, c: PFB.say.c }); if (PFB.say.left) B.push({ p: PFB.say.left, c: 'amber' }); }
  else B.push({ p: (it.kind === 'g' ? 'Its members' : 'It') + ' kept as a prefab of this scene: placed again from Add, here or in another scene, each copy on its own.', c: 'faint' });
}

// ------------------------------------------------------------ the shelf --
// a prefab's file, read once (again when its time changed, 10 s after a failed read, at once when its link changed):
// { state, j, at, url }. Reads wait in a queue, PF_READS at a time, each given up after 30 s (first: a placing's, to the
// queue's front; force: read again whatever the cache holds). Another scene's read that fails (on R2 its signed link may
// have lapsed) sends for the list again, at most once a minute, so the next try takes a fresh link
function pfRead(scene, f, first, force) {
  const k = pfKey(scene, f.path), c = PFB.cache.get(k), here = scene === STU.scene;
  if (c && c.state === 'loading') { if (first && c.go) { const i = PFB.q.indexOf(c); if (i > 0) { PFB.q.splice(i, 1); PFB.q.unshift(c); } } return c; }
  if (!force && c && c.at === f.at && c.state !== 'bad') return c;
  const url = here ? fileUrl(f.path) : fromUrl(scene, f);
  if (!force && c && c.at === f.at && c.url === url && performance.now() - c.failAt < 10000) return c;
  const e = { state: 'loading', at: f.at, url, j: null, err: '', failAt: 0, p: null, go: null };
  PFB.cache.set(k, e);
  e.p = new Promise(res => {
    e.go = () => {
      e.go = null; PFB.reading++;
      // (a read that hangs gives its place in the queue up after 30 s: said as could not be read, tried again 10 s on)
      const ac = new AbortController(), t = later(() => ac.abort(), 30000);
      getJSON(url, { cache: 'no-cache', signal: ac.signal }).then(j => {
        if (!j || j.studio !== 1 || j.prefab !== 1) throw new Error('it is not a prefab (a layout with "prefab": 1)');
        Object.assign(e, { state: 'ok', j });
      }).catch(err => {
        Object.assign(e, { state: 'bad', err: err.message, status: err.status || 0, failAt: performance.now() });
        if (!here && Date.now() - PFB.othersAt > 60000) pfOthersStale();
      }).then(() => { unlater(t); PFB.reading--; pfPump(); pfRev(); res(e); });
    };
  });
  if (first) PFB.q.unshift(e); else PFB.q.push(e);
  pfPump();
  return e;
}
function pfPump() { while (PFB.reading < PF_READS && PFB.q.length) PFB.q.shift().go(); }
// (the shelf drawn again after reads: at once when the last is in, else at most every 300 ms, so a burst of cards is not a
// burst of panel redraws in a headset)
function pfRev() {
  const now = () => { PFB.revT = 0; PFB.rev++; dirty(); };
  if (!PFB.q.length && !PFB.reading) { unlater(PFB.revT); now(); }
  else if (!PFB.revT) PFB.revT = later(now, 300);
}
// what a card says of it: its name, its items, its size, its biggest object's model (its picture), its files
function pfInfo(scene, f) {
  const c = pfRead(scene, f), j = c.j, nm = j && typeof j.name === 'string' && pfName(j.name) ? pfName(j.name) : stem(f.path);
  if (!j) return { name: nm, state: c.state, err: c.err, n: 0, box: null, files: [], bytes: 0, pic: '', need: {} };
  const need = {};
  for (const [k, ln] of LAYOUT_LISTS) if (Array.isArray(j[ln]) && k !== 'n') need[k] = j[ln].length;
  const files = Array.isArray(j.files) ? j.files.filter(x => x && okFile(x.path)).map(x => ({ path: x.path, bytes: +x.bytes || 0, folder: !!x.folder })) : [];
  const size = p => (files.find(x => x.path === p) || { bytes: 0 }).bytes;
  const objs = Array.isArray(j.objects) ? j.objects.filter(o => o && typeof o.file === 'string').sort((a, b) => size(b.file) - size(a.file)) : [];
  const box = Array.isArray(j.box) && j.box.length === 3 && j.box.every(v => typeof v === 'number' && v >= 0) ? j.box : null;
  return { name: nm, state: c.state, err: c.err, n: Object.entries(need).reduce((s, [k, v]) => s + (k === 'g' ? 0 : v), 0), box, files, bytes: files.reduce((s, x) => s + x.bytes, 0), pic: objs.length ? objs[0].file : '', need };
}
// why it cannot be placed here now, from its counts ('' it can): the scene's limits
function pfRoomWhy(I) {
  const k = Object.keys(I.need).find(q => I.need[q] && countOf(q) + I.need[q] > LIMITS[q]);
  return k ? `No room for ${I.name}: a scene holds ${LIMITS[k]} ${KIND_PLURAL[k]} at most.` : '';
}
// a card's picture, this scene's prefab (P3): its own (previews/<its path>.jpg, or one made on this page), else its largest
// model's (as before P3), else none (the card says PREFAB); another scene's: its own when GET /api/prefabs gives one (rpic)
const pfCardPic = (path, I) => (pvHas(path) ? [path] : I.pic && STU.fileMap.has(I.pic) ? [I.pic] : undefined);
const pfSize = b => (b && b.some(v => v > 0) ? `${metres(b[0]).replace(/ m$/, '')} × ${metres(b[1]).replace(/ m$/, '')} × ${metres(b[2])}` : '');
// every other scene's prefabs (P2): GET /api/prefabs, again after the watch told one changed
// (again also when its signed links, on R2, are half their life old, as this scene's files are: linksOld, e7c_direct.js).
// A read that failed keeps the list it had and is tried again PF_RETRY on (the shelf drawn again then: a relay that
// restarted once never leaves the shelf without other scenes); a change the watch told while a read was on its way marks
// the list stale again when that read is in (its answer may predate the change)
function pfOthers(force) {
  if (SRC.kind !== 'relay' || !SRC.prefabs || PFB.othersBusy) return PFB.others || [];
  const old = PFB.others && SRC.linkTtl > 0 && PFB.others.some(x => x.url) && Date.now() - PFB.othersAt > SRC.linkTtl * 500;
  const retry = PFB.othersErr && Date.now() - PFB.othersErr >= PF_RETRY;
  if (PFB.others && PFB.othersAt && !old && !force && !retry) return PFB.others;
  const gen = ++PFB.othersGen;
  let ok = false;
  PFB.othersBusy = true; PFB.othersAgain = false;
  PFB.othersP = getJSON(`${SRC.base}/api/prefabs`).then(j => {
    if (gen !== PFB.othersGen) return;
    PFB.others = (j && Array.isArray(j.prefabs) ? j.prefabs : []).filter(x => x && okScene(x.scene) && listedScene({ name: x.scene }) && isPfPath(x.path))
      .map(x => ({ scene: x.scene, path: x.path, bytes: +x.bytes || 0, at: +x.at || 0, ...(typeof x.url === 'string' && /^https?:\/\//.test(x.url) ? { url: x.url } : {}),
        ...(x.pic && typeof x.pic === 'object' ? { pic: { path: pvPath(x.path), bytes: +x.pic.bytes || 0, at: +x.pic.at || 0, ...(typeof x.pic.url === 'string' && /^https?:\/\//.test(x.pic.url) ? { url: x.pic.url } : {}) } } : {}) }));
    ok = true;
  }).catch(() => { if (gen === PFB.othersGen && !PFB.others) PFB.others = []; }).then(() => {
    if (gen !== PFB.othersGen) return;
    PFB.othersBusy = false; PFB.othersErr = ok ? 0 : Date.now();
    PFB.othersAt = PFB.othersAgain ? 0 : Date.now(); PFB.othersAgain = false;
    unlater(PFB.othersT); PFB.othersT = ok ? 0 : later(() => { PFB.othersT = 0; PFB.rev++; dirty(true); }, PF_RETRY);
    PFB.rev++; dirty(true);
  });
  return PFB.others || [];
}
// (the list read again now, and waited for: a placing whose read of another scene's prefab failed; a read already on its
// way when asked may predate that failure, so the list is read once more after it)
async function pfOthersFresh() {
  const was = PFB.othersBusy;
  pfOthers(true); if (PFB.othersP) await PFB.othersP;
  if (was) { pfOthers(true); if (PFB.othersP) await PFB.othersP; }
}
// (the watch: a prefab of another scene added, changed or gone; read again when the shelf is shown next, or once the read
// on its way is in)
function pfOthersStale() { PFB.othersAt = 0; if (PFB.othersBusy) PFB.othersAgain = true; if (PFB.others) PFB.others = PFB.others.slice(); PFB.rev++; }
// the Add pane's shelf (after Models): this scene's prefabs as cards, Manage prefabs... (Remove), then other scenes'
function pfAddBlocks(B) {
  const mine = STU.files.filter(f => f.kind === 'prefab'), full = [];
  const card = (scene, f) => {
    const I = pfInfo(scene, f), here = scene === STU.scene, why = I.state === 'ok' ? pfRoomWhy(I) : '', busy = PFB.busy === scene + '/' + f.path;
    if (why) full.push(why);
    const lack = here ? 0 : I.files.filter(x => !x.folder && !STU.fileMap.has(x.path)).reduce((s, x) => s + x.bytes, 0) + I.files.filter(x => x.folder && !STU.files.some(y => y.path.startsWith(x.path + '/'))).reduce((s, x) => s + x.bytes, 0);
    return { id: 'pfadd:' + scene + '/' + f.path, label: I.name, title: (here ? '' : scene + ': ') + f.path, act: 'pfadd', v: scene + '/' + f.path,
      pic: here ? pfCardPic(f.path, I) : undefined, rpic: !here && f.pic ? { scene, f: f.pic } : undefined, kind: 'PREFAB',
      sub: busy ? 'placing...' : I.state === 'ok' ? `${I.n} item${I.n === 1 ? '' : 's'}` + (pfSize(I.box) ? ' · ' + pfSize(I.box) : '') : I.state === 'bad' ? 'could not be read' : 'reading...',
      sub2: here ? '' : `from ${scene}` + (lack ? ` · brings about ${mb(lack)}` : ''), warn: I.state === 'bad', dis: I.state !== 'ok' || !!why || !!PFB.busy };
  };
  B.push({ label: `Prefabs (${mine.length})`, grid: mine.map(f => card(STU.scene, f)) });
  if (!mine.length) B.push({ p: 'No prefabs in this scene yet: Save as prefab... on a group\'s card (or an item\'s) keeps one here.', c: 'faint' });
  // (other scenes', each under its name: P2; a relay that knows prefabs)
  if (SRC.kind === 'relay' && SRC.prefabs) {
    const others = pfOthers().filter(x => x.scene !== STU.scene), by = new Map();
    for (const x of others) { if (!by.has(x.scene)) by.set(x.scene, []); by.get(x.scene).push(x); }
    for (const [s, L] of [...by].sort((a, b) => (a[0] < b[0] ? -1 : 1))) B.push({ label: `Prefabs in ${s} (${L.length})`, grid: L.sort((a, b) => (a.path < b.path ? -1 : 1)).map(f => card(s, f)) });
    if (others.length) B.push({ p: 'A prefab of another scene brings the files it needs into this one first (the same file here is used; another one by that name stays, and the prefab\'s goes under from-<scene>/).', c: 'faint' });
  }
  if (PFB.note) B.push({ p: PFB.note, c: PFB.noteC });
  for (const w of [...new Set(full)]) B.push({ p: w, c: 'amber' });
  // Manage prefabs...: Remove (who may write to the scene; two presses, the relay keeps it in the scene's .trash/); on a
  // page Download (P4: one ZIP of it with its files and picture; a read-only relay too) and Upload a prefab... (who may
  // write: a bundle into this scene); a headset says both are on a laptop
  const rm = canWrite() && !!SRC.prefabs, dl = pfCanDl(), up = pfCanUp(), hs = onHeadset();
  if ((mine.length && (rm || dl)) || up || (hs && pfCanSave())) {
    B.push({ row: [{ id: 'pfman', label: PFB.open ? 'Manage prefabs ▾' : 'Manage prefabs...', act: 'pfman', on: PFB.open }] });
    if (PFB.open) {
      if (mine.length && rm) {
        const asked = PFB.ask && performance.now() - PFB.askAt < 4000 ? PFB.ask : '';
        B.push({ list: mine.map(f => { const I = pfInfo(STU.scene, f), sv = I.state === 'ok' && Date.parse(PFB.cache.get(pfKey(STU.scene, f.path)).j.saved); return { id: 'pfdel:' + f.path, label: asked === f.path ? `Press again to remove ${I.name}` : `Remove ${I.name}`, sub: f.path + (sv ? ' · saved ' + new Date(sv).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : ''), act: 'pfdel', v: f.path, col: 'red', on: asked === f.path, dis: !!PFB.busy }; }) },
          { p: 'Remove takes it off the shelf of every scene; the relay keeps the file in the scene\'s hidden .trash/ folder. What was placed from it stays.', c: 'faint' });
      }
      if (hs && SRC.kind === 'relay') B.push({ p: 'Download a prefab with its files, or upload one another relay made: on a laptop page, here under Manage prefabs...', c: 'faint' });
      if (mine.length && dl) B.push({ page: true, label: 'Download (to take to another relay)', list: mine.map(f => { const I = pfInfo(STU.scene, f); return { id: 'pfdl:' + f.path, label: PFB.busy === 'dl:' + f.path ? `Gathering ${I.name}...` : `Download ${I.name}`, sub: `${baseName(f.path).replace(/\.json$/, '')}.zip: the prefab, the files it uses, its picture`, act: 'pfdl', v: f.path, dis: !!PFB.busy }; }) });
      if (up) B.push({ page: true, row: [{ id: 'pfup', label: PFB.busy === 'up:' + STU.scene ? 'Uploading a prefab...' : 'Upload a prefab...', act: 'pfup', dis: !!PFB.busy }] },
        { page: true, p: 'A prefab downloaded here or from another relay (its .zip): its files come into this scene first (the same file here is used; another one by that name stays, and the prefab\'s goes under from-<scene>/), then it is on the shelf. Dropping it under Upload does the same.', c: 'faint' });
    }
  }
}

// ------------------------------------------------------------- placing --
// a press on a card: the prefab read (readLayout: every record checked as a layout's), the scene's limits, its files
// brought in first when it is another scene's (only once its records fit: nothing is copied for a placing refused), fresh
// ids (every reference through PREF.remap), turned and moved to stand in front of you facing you (PREF.fromFrame), named
// as new items are, written in one change() (one Undo step) with a new group named after it (two members or more),
// selected. -> the group's id (or the one item's), '' when nothing was placed
const pfOther = (scene, path) => (PFB.others || []).find(x => x.scene === scene && x.path === path);
async function pfPlace(scene, path) {
  if (!editOn() || STU.listing !== 'ok' || PFB.busy) return '';
  const here = scene === STU.scene;
  let f = here ? STU.fileMap.get(path) : pfOther(scene, path);
  if (!f || (!here && (SRC.kind !== 'relay' || !canCopy()))) return '';
  const gen = STU.gen, tag = scene + '/' + path;
  PFB.busy = tag; PFB.note = `Reading ${stem(path)}...`; PFB.noteC = 'muted'; dirty(true);
  try {
    let c = pfRead(scene, f, true);
    if (c.state === 'loading') await c.p;
    if (gen !== STU.gen) return '';
    // (another scene's that failed: its link may have lapsed (R2) or the file changed: the list read again, then once more)
    if (c.state !== 'ok' && !here) {
      await pfOthersFresh();
      if (gen !== STU.gen) return '';
      f = pfOther(scene, path);
      if (!f) throw new Error(`${stem(path)} is no longer in ${scene}`);
      c = pfRead(scene, f, true, true);
      if (c.state === 'loading') await c.p;
      if (gen !== STU.gen) return '';
    }
    if (c.state !== 'ok') throw new Error(`${stem(path)} could not be read (${c.err})`);
    const j = c.j, name = pfName(j.name) || stem(path), L = readLayout(j);
    let recs = L.items.filter(x => x.kind !== 'n'), extra = [];
    if (L.bad) extra.push(`${L.bad} of its items could not be read (${badSay(L.why, 1)})`);
    if (L.items.length !== recs.length) extra.push('its networks are left out (a network is a game of its scene)');
    if (!recs.some(x => GROUP_KINDS.includes(x.kind))) throw new Error(`${name} holds nothing to place`);
    // (the scene's limits first, so that a placing refused copies nothing)
    const why = pfFitWhy(recs, name);
    if (why) throw Object.assign(new Error(why), { full: true });
    // (another scene's: its files brought in, each where this scene has the same, else beside, else under from-<scene>/;
    // the limits once more when paths changed, the records' size with them: what came stays, and is said)
    if (!here) {
      const R = await pfBring(scene, recs, gen);
      if (!R || gen !== STU.gen) return '';
      recs = PREF.refile(recs, R.map);
      extra = extra.concat(R.words);
      const why2 = R.map.size ? pfFitWhy(recs, name) : '';
      if (why2) throw Object.assign(new Error(why2 + (R.copied ? ` The ${R.copied === 1 ? 'file' : R.copied + ' files'} copied from ${scene} stay in this scene.` : '')), { full: true });
    }
    // (where: in front of you as far as half its depth beyond 1.5 m, facing you by quarter turns)
    const front = [0, 1, 2, 3].includes(j.front) ? j.front : 0, box = Array.isArray(j.box) ? j.box : [0, 0, 0];
    const deep = (front % 2 ? +box[0] : +box[2]) || 0, at = frontAt(1.5 + Math.min(5, deep / 2)), eye = pfEye(new THREE.Vector3());
    const k = PREF.turnFor(front, eye.x - at[0], eye.z - at[1]);
    // (a sound's own recorded path kept as a file is in the scene's axes: turned into a new file first)
    if (k) for (const x of recs) if (x.kind === 's' && x.rec.path && x.rec.path.src) {
      x.rec.path = await pathFileTurned({ rec: { name: x.rec.name } }, x.rec.path, [0, Math.sin(k * Math.PI / 4), 0, Math.cos(k * Math.PI / 4)]);
      if (gen !== STU.gen) return '';
    }
    const id = pfPut(recs, name, [at[0], 0, at[1]], k);
    if (!id) throw new Error('it could not be placed');
    const n = recs.filter(x => x.kind !== 'g').length;
    PFB.note = `Placed ${name} (${n} item${n === 1 ? '' : 's'}) in front of you, selected.` + (extra.length ? ' ' + extra.join('; ') + '.' : '');
    PFB.noteC = extra.length ? 'amber' : 'green';
    STUDIO.prefabPlaced = { id, k, at: [at[0], 0, at[1]], words: PFB.note };
    return id;
  } catch (e) {
    if (gen !== STU.gen) return '';
    PFB.note = (e.full ? '' : 'Not placed: ') + (e.dry ? 'the bench\'s dry run writes nothing.' : e.status === 401 ? AUTH_NOTE : e.message);
    PFB.noteC = e.full ? 'amber' : 'red';
    return '';
  } finally { if (PFB.busy === tag) PFB.busy = ''; dirty(true); }
}
// why these records cannot be placed here now ('' they can): the scene's limits, its recorded paths' keys and its
// paintings' points, its sequences' events
function pfFitWhy(recs, name) {
  const need = {};
  for (const x of recs) need[x.kind] = (need[x.kind] || 0) + 1;
  const k = Object.keys(need).find(q => countOf(q) + need[q] > LIMITS[q]);
  if (k) return `No room for ${name}: a scene holds ${LIMITS[k]} ${KIND_PLURAL[k]} at most.`;
  const evs = recs.reduce((s, x) => s + (x.kind === 'q' ? x.rec.ev.length : 0), 0);
  if (evs && [...STU.items.values()].reduce((s, q) => s + (q.kind === 'q' ? q.rec.ev.length : 0), 0) + evs > SEQ_EV_SCENE) return `No room for ${name}: a scene's sequences hold ${fmt(SEQ_EV_SCENE)} events at most.`;
  const R = recs.map(x => x.rec);
  return paintCopyWhy(R) || pathCopyWhy(R);
}
// the records written: fresh ids, turned by k quarters about the frame's origin and moved to at, named as new items are, a
// group named after the prefab; one change(), selected. -> the group's id, the one item's, or ''
function pfPut(recs, name, at, k) {
  const used = new Set(), fresh = () => { let id; do id = newId(); while (used.has(id)); used.add(id); return id; }, map = new Map();
  for (const x of recs) map.set(x.id, fresh());
  const placed = PREF.fromFrame(PREF.remap(recs, map), at, k);
  const order = LAYOUT_LISTS.map(([q]) => q).filter(q => q !== 'g').concat(['g']);
  const base = n => String(n || '').replace(/ \d+$/, '');
  let gid = '', one = '';
  change(() => {
    for (const q of order) for (const x of placed) {
      if (x.kind !== q) continue;
      const r = Object.assign({}, x.rec, { name: q === 'g' ? nameFor(name) : nameFor(base(x.rec.name) || KIND_NAME[q]), locked: undefined });
      if (q !== 'x' && q !== 'g' && q !== 'q') { r.trk = undefined; r.puppet = undefined; }
      const nr = norm(q, r, x.id);
      if (!nr) continue;
      putItem(x.id, q, q === 'g' || q === 'x' || q === 'q' ? nr : streamFit(nr));
      if (q === 'g') gid = x.id; else if (GROUP_KINDS.includes(q) && !one) one = x.id;
      const it = STU.items.get(x.id);
      if (it && q === 'o') it.pfSlow = true;   // (its model cloned at most PF_TURN a frame: itemsStep)
    }
    // (a group of two members or more: one the prefab held, else a new one)
    const ms = placed.filter(x => GROUP_KINDS.includes(x.kind) && STU.items.has(x.id)).map(x => x.id);
    if (!gid && ms.length >= 2 && countOf('g') < LIMITS.g) { gid = fresh(); putItem(gid, 'g', norm('g', { name: nameFor(name), items: ms }, gid)); }
  });
  const sel = gid || one;
  if (sel) { select(sel); sfxAct('place', 'world', null); }
  return sel;
}
// may this object's model be cloned this frame (a placed prefab's: PF_TURN a frame, counted by the frame's number, ROOT.f,
// e2_scene.js; f: the tests' own)
function pfTurn(it, f = ROOT.f) {
  if (!it.pfSlow) return true;
  if (PFB.turnAt !== f) { PFB.turnAt = f; PFB.turnN = 0; }
  if (PFB.turnN >= PF_TURN) return false;
  PFB.turnN++; it.pfSlow = false;
  return true;
}

// ------------------------------------------------------- another scene's --
// the files a prefab of another scene names, brought into this one before it is placed: each file with what it brings (a
// glTF's .bin, an FBX's or OBJ's pictures and MTL: copySet), a data network's folder with every file under it. A set whose
// files this scene lacks or has the same of (by their content's sum) is copied to the same paths (the same ones used as
// they are); a set with a file by one of its names that holds something else goes under from-<scene>/ (originals:
// originals/from-<scene>/; a recording or a painting, which keep to their folders: numbered there), from-<scene> 2/ when
// that too is taken. -> { map (old path -> new), words } or null (said on the pane)
async function pfBring(from, recs, gen) {
  const scene = STU.scene, need = PREF.files(recs);
  if (!need.length) return { map: new Map(), words: [] };
  PFB.note = `Reading what ${from} has...`; dirty(true);
  const FJ = await getJSON(`${SRC.base}/api/scenes/${encodeURIComponent(from)}`), ff = filesOf(FJ && FJ.files);
  if (gen !== STU.gen) return null;
  const sets = [], lost = [];
  for (const n of need) {
    if (n.folder) { const L = ff.filter(f => f.path.startsWith(n.path + '/') && f.kind !== 'preview').map(f => f.path); if (L.length) sets.push({ main: n.path, folder: true, list: L }); else lost.push(n.path); continue; }
    const f = ff.find(x => x.path === n.path);
    if (!f) { lost.push(n.path); continue; }
    const S = await copySet(from, f, ff);
    if (gen !== STU.gen) return null;
    sets.push({ main: n.path, folder: false, list: [n.path].concat(S.deps) });
  }
  // (the content sums of these paths, both scenes': ?sums=1&path=..., a few at a time)
  const sums = async (name, paths) => {
    const out = new Map();
    for (let i = 0; i < paths.length; i += 30) {
      const q = paths.slice(i, i + 30).map(p => 'path=' + encodeURIComponent(p)).join('&'), J = await getJSON(`${SRC.base}/api/scenes/${encodeURIComponent(name)}?sums=1&${q}`);
      for (const x of (J && J.files) || []) if (x && paths.includes(x.path)) out.set(x.path, x.sha256 || x.md5 || '');
    }
    return out;
  };
  const all = [...new Set(sets.flatMap(s => s.list))], theirs = await sums(from, all);
  if (gen !== STU.gen) return null;
  // (where each set goes: PREF.lodge, the rule a bundle's files follow too; same: by both scenes' content sums)
  let stale = false;
  const L = await PREF.lodge(sets, { from, seg: safeSeg, free: freeName, has: q => STU.fileMap.has(q),
    same: async pairs => { const mine = await sums(scene, pairs.map(x => x[1])); if (gen !== STU.gen) stale = true; return pairs.map(([p, q]) => !!mine.get(q) && mine.get(q) === theirs.get(p)); } });
  if (stale || gen !== STU.gen) return null;
  const { map, copy } = L, moved = L.moved, words = [];
  for (const [i, c] of copy.entries()) {
    PFB.note = `Copying ${i + 1} of ${copy.length} files from ${from} (${baseName(c.from)})...`; dirty(true);
    try { await copyOne(scene, from, c.from, c.to); } catch (e) {
      if (e.status !== 409) throw new Error(`${baseName(c.from)} could not be copied from ${from} (${e.status === 403 ? 'this relay writes nothing' : e.status === 413 ? 'bigger than this relay takes' : e.message}); the files that came stay`);
      // (409: a file by that name came after this scene was read: used only if its content's sum is the other scene's file's,
      // else nothing is placed, so nothing names the wrong bytes (as a bundle's, pfUnpack; review of P4, 8 December 2026))
      let fine = false;
      try { const mine = await sums(scene, [c.to]); fine = !!mine.get(c.to) && mine.get(c.to) === theirs.get(c.from); } catch (e2) { fine = false; }
      if (!fine) throw new Error(`${c.to} came into this scene meanwhile, holding something else: place it again (${from}'s file then goes under from-${from}/)${i ? '; the files that came stay' : ''}`);
    }
    if (gen !== STU.gen) return null;
    // (a model's picture for the Add pane, beside it when the other scene has one; never a reason the copy fails)
    if (ff.some(x => x.path === pvPath(c.from)) && pvFits(pvPath(c.to))) { try { await copyOne(scene, from, pvPath(c.from), pvPath(c.to), true); } catch (e) { /* Make pictures makes it again */ } }
  }
  if (copy.length) { await refreshFiles(new Set()); if (gen !== STU.gen) return null; }
  if (copy.length) words.push(`${copy.length} file${copy.length === 1 ? '' : 's'} copied from ${from}`);
  if (moved) words.push(`${moved === 1 ? 'one' : moved} under from-${from}/, this scene having others by ${moved === 1 ? 'its name' : 'their names'}`);
  if (lost.length) words.push(`${from} lacks ${lost.slice(0, 3).join(', ')}${lost.length > 3 ? '...' : ''}`);
  STUDIO.prefabBrought = { map: Object.fromEntries(map), copied: copy.map(c => c.to), lost };
  return { map, words, copied: copy.length };
}

// -------------------------------------------------------------- removing --
// Remove (Manage prefabs..., two presses): POST .../remove, the relay moves it into the scene's .trash/, and its picture
// after it (P3; a picture that stays is never a reason it was not removed)
async function pfRemove(path) {
  if (!canWrite() || !SRC.prefabs || !isPfPath(path) || !STU.fileMap.has(path) || PFB.busy) return false;
  const now = performance.now();
  if (PFB.ask !== path || now - PFB.askAt > 4000) { PFB.ask = path; PFB.askAt = now; dirty(true); later(() => dirty(true), 4100); return false; }
  PFB.ask = ''; PFB.busy = 'remove:' + path;
  const gen = STU.gen, scene = STU.scene;
  try {
    await pfTrash(scene, path);
    if (gen !== STU.gen) return false;
    if (PV.files.has(pvPath(path))) { try { await pfTrash(scene, pvPath(path)); } catch (e) { /* stays: a prefab saved by that name again replaces it */ } }
    pvDrop(PV.mem, path);
    if (gen !== STU.gen) return false;
    PFB.note = `Removed ${stem(path)} (kept in the scene's .trash/ folder on the relay).`; PFB.noteC = 'green';
    await refreshFiles(new Set([path]));
    return true;
  } catch (e) {
    if (gen === STU.gen) { PFB.note = 'Not removed: ' + (e.dry ? 'the bench\'s dry run writes nothing.' : e.status === 401 ? AUTH_NOTE : e.status === 403 ? 'this relay writes nothing (--scenes-readonly).' : e.message); PFB.noteC = 'red'; }
    return false;
  } finally { if (PFB.busy === 'remove:' + path) PFB.busy = ''; dirty(true); }
}

// ------------------------------------------------------------- bundles --
// (P4, 8 December 2026) a prefab between relays (or scenes). Download (Manage prefabs..., a page; a headset says on a
// laptop) makes one file, <its name>.zip: the prefab's file, every file its records name at its path in the scene (each
// with what it brings, as copySet finds it: a glTF's .bin, an FBX's or OBJ's pictures and MTL; a data network's folder
// whole), those models' pictures, its own picture, and bundle.json, its index (PREF.bundleOf: which files go together,
// where it came from). A plain ZIP of stored entries (netconv.js writes it, as the Upload pane's ZIP of a data network): any
// unzip tool shows the scene's files as they are; stored, as the models and pictures in it are packed already; a Blob of
// the files' own bytes. Upload a prefab... (the shelf, a page; into the open scene) or a bundle dropped on the Upload pane
// (into the scene picked there): read back a part at a time (zipSource: a stored entry is the File's own slice), checked
// (bundleRead), each file within the relay's --max-upload first, its files brought in by P2's rule (PREF.lodge: the same
// file, by its bytes, used as it is; another of that name kept and the bundle's put under from-<scene>/; one by that name
// that came meanwhile used only when it holds the same bytes, else nothing of the prefab written), the models' pictures
// beside them, then the prefab (after its files, so no shelf shows one whose files are not there yet), every path in it
// taken through the same table (PREF.refileLayout), numbered when the scene has another prefab by its name (PREF.nameTries;
// never replacing one; the same one there already: nothing written), and its own picture last (a prefab that could not be
// written leaves no picture behind). Nothing of it is in the room, a layout or Undo
const pfCanDl = () => SRC.kind === 'relay' && SRC.state === 'ok' && !SRC.held && !OPT.visit && !onHeadset();
const pfCanUp = () => pfCanSave() && !onHeadset();
const pfSame = (a, b) => { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
const pfN = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
// a file of the scene fetched into a Blob, its CRC-32 taken on the way (crc32's running sum) and its size counted: never held
// whole as bytes, its parts made a Blob every 16 MB as they come (the browser may keep a large Blob on disk), so a bundle
// of tens of MB of models is held once, as Blobs, and the ZIP made of them copies nothing (review of P4, 8 December 2026:
// read whole and then copied it was held twice) -> { blob, size, crc }; onN(bytes so far)
async function pfGather(url, C, onN) {
  const r = await call(url, { cache: 'no-cache' }), blobs = [];
  let parts = [], held = 0, n = 0, crc = 0;
  const take = b => { crc = C.crc32(b, crc); n += b.length; parts.push(b); held += b.length; if (held >= 16 << 20) { blobs.push(new Blob(parts)); parts = []; held = 0; } if (onN) onN(n); };
  if (!r.body || !r.body.getReader) take(new Uint8Array(await r.arrayBuffer()));
  else {
    const rd = r.body.getReader();
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      take(value);
      if (GL.gone) { try { rd.cancel(); } catch (e) { /* gone */ } throw new Error('gone'); }
    }
  }
  if (parts.length) blobs.push(new Blob(parts));
  return { blob: new Blob(blobs), size: n, crc };
}
// Download: -> the ZIP's name, or null (said on the pane); STUDIO.prefabBundle for the tests
async function pfDownload(path) {
  if (!pfCanDl() || PFB.busy || !isPfPath(path) || !STU.fileMap.has(path)) return null;
  const gen = STU.gen, scene = STU.scene, tag = 'dl:' + path, name = stem(path), C = dnConv();
  PFB.busy = tag; PFB.note = `Gathering ${name}...`; PFB.noteC = 'muted'; dirty(true);
  try {
    const urlOf = p => (p.startsWith(PV_DIR) ? pvUrl(PV.files.get(p)) : fromUrl(scene, STU.fileMap.get(p)));
    const own = new Uint8Array(await getBytes(urlOf(path)));   // (1 MB at most)
    if (gen !== STU.gen) return null;
    let j = null;
    try { j = JSON.parse(new TextDecoder().decode(own)); } catch (e) { j = null; }
    if (!j || j.studio !== 1 || j.prefab !== 1) throw new Error('it is not a prefab (a layout with "prefab": 1)');
    // (the sets of files its records name, each as P2 brings it: copySet, a folder whole; what the scene lacks, said)
    const sets = [], lost = [];
    for (const n of PREF.files(readLayout(j).items)) {
      if (n.folder) { const L = STU.files.filter(f => f.path.startsWith(n.path + '/')).map(f => f.path); if (L.length) sets.push({ main: n.path, folder: true, list: L }); else lost.push(n.path); continue; }
      const f = STU.fileMap.get(n.path);
      if (!f) { lost.push(n.path); continue; }
      const S = await copySet(scene, f, STU.files);
      if (gen !== STU.gen) return null;
      sets.push({ main: n.path, list: [n.path].concat(S.deps) });
    }
    const pics = {};
    for (const S of sets) if (!S.folder && PV.files.has(pvPath(S.main))) pics[S.main] = pvPath(S.main);
    const pic = PV.files.has(pvPath(path)) ? pvPath(path) : '';
    const paths = [...new Set(sets.flatMap(S => S.list))].concat(Object.values(pics), pic ? [pic] : []);
    const about = paths.reduce((t, p) => t + ((STU.fileMap.get(p) || PV.files.get(p) || {}).bytes || 0), 0), list = [];
    let got = 0, shown = 0;
    for (const [i, p] of paths.entries()) {
      const say = n => { PFB.note = `Gathering ${name}: ${i + 1} of ${paths.length} files (${mb(got + n)} of about ${mb(about)})...`; dirty(true); };
      say(0);
      const g = await pfGather(urlOf(p), C, n => { if (n - shown >= 4 << 20) { shown = n; say(n); } });
      if (gen !== STU.gen) return null;
      got += g.size; shown = 0;
      list.push({ path: p, size: g.size, crc: g.crc, data: g.blob });
    }
    const index = PREF.bundleOf({ prefab: path, pic, from: scene, made: new Date().toISOString(), sets, pics }), ib = new TextEncoder().encode(JSON.stringify(index, null, 1));
    const all = [{ path: PREF.BUNDLE, size: ib.length, crc: C.crc32(ib, 0), data: ib }, { path, size: own.length, crc: C.crc32(own, 0), data: own }].concat(list);
    const zip = new Blob(C.zipParts(all).map(x => (typeof x === 'number' ? all[x].data : x)), { type: 'application/zip' }), file = safeSeg(name) + '.zip';
    STUDIO.prefabBundle = { name: file, bytes: zip.size, list: all.map(x => x.path), index, blob: zip, lost };
    saveFile(zip, file);
    const nf = paths.length - Object.keys(pics).length - (pic ? 1 : 0);
    PFB.note = `Downloaded ${file} (${mb(zip.size)}): ${name}${nf ? ' with ' + pfN(nf, 'file') + ' it uses' : ''}${pic ? ' and its picture' : ''}.` +
      (lost.length ? ` This scene lacks ${lost.slice(0, 3).join(', ')}${lost.length > 3 ? '...' : ''}: not in it.` : '') + ' On another relay\'s studio: Add, Manage prefabs..., Upload a prefab... (or drop it under Upload).' +
      (zip.size > 2 * 1073741824 ? ' It is over 2 GB: some browsers do not download a file that large.' : '');
    PFB.noteC = lost.length ? 'amber' : 'green';
    return file;
  } catch (e) {
    if (gen === STU.gen) { PFB.note = 'Not downloaded: ' + (e.status === 401 ? AUTH_NOTE : e.message); PFB.noteC = 'red'; }
    return null;
  } finally { if (PFB.busy === tag) PFB.busy = ''; dirty(true); }
}
// a bundle opened (a File or a Blob): -> { src (its ZIP), m (bundleRead's), j (its prefab) }, or thrown in words
async function pfBundleOpen(file) {
  let src = null;
  try { src = await dnConv().sourceOf(file); } catch (e) { throw new Error('it is not a ZIP'); }
  if (!src.list.includes(PREF.BUNDLE)) throw new Error(`it is not a prefab bundle (no ${PREF.BUNDLE} in it: Download under Manage prefabs... makes one)`);
  let raw = null;
  try { if (src.size(PREF.BUNDLE) <= 4 << 20) raw = JSON.parse(await src.text(PREF.BUNDLE)); } catch (e) { raw = null; }
  const m = PREF.bundleRead(raw, src.list);
  if (m.why) throw new Error(m.why);
  if (src.size(m.prefab) > PF_MAX) throw new Error('its prefab is bigger than 1 MB');
  let j = null;
  try { j = JSON.parse(await src.text(m.prefab)); } catch (e) { j = null; }
  if (!j || j.studio !== 1 || j.prefab !== 1) throw new Error('its prefab is not one (a layout with "prefab": 1)');
  return { src, m, j };
}
// (a dropped ZIP: its directory read once, nothing else: -> { src (the opened ZIP, null when it is not one), bundle (a
// prefab's?) }; the Upload pane hands src on, so a dataset's ZIP is not indexed twice)
async function pfZipOf(file) { try { const src = await dnConv().sourceOf(file); return { src, bundle: src.list.includes(PREF.BUNDLE) }; } catch (e) { return { src: null, bundle: false }; } }
const pfIsBundle = async file => (await pfZipOf(file)).bundle;
// a bundle into a scene of this relay (say: its progress in words): -> { path, name, copied, kept, moved, map, pic, same,
// words } or thrown in words
async function pfUnpack(file, scene, say = () => {}) {
  const { src, m, j } = await pfBundleOpen(file), from = m.from || (typeof j.from === 'string' ? j.from.slice(0, 64) : '') || 'elsewhere';
  // (each file within the relay's limit, before anything is written)
  const max = SRC.maxUpload || 0, big = max ? [...new Set(m.sets.flatMap(S => S.list))].find(p => src.size(p) > max) : '';
  if (big) throw new Error(`${baseName(big)} is ${mb(src.size(big))}: more than this relay takes (${mb(max)}; --max-upload)`);
  say(`Reading what ${scene} has...`);
  const J = await getJSON(`${SRC.base}/api/scenes/${encodeURIComponent(scene)}`), have = new Map();
  for (const f of Array.isArray(J && J.files) ? J.files : []) if (f && okFile(f.path)) have.set(f.path, { path: f.path, bytes: +f.bytes || 0, at: +f.at || 0, ...(typeof f.url === 'string' && /^https?:\/\//.test(f.url) ? { url: f.url } : {}) });
  const bytesHere = async p => new Uint8Array(await getBytes(fromUrl(scene, have.get(p))));
  // (a file that came meanwhile, by the scene's list read again: -> its bytes, or null when it differs in size or is gone)
  const cameBytes = async (q, size) => {
    const J2 = await getJSON(`${SRC.base}/api/scenes/${encodeURIComponent(scene)}`), f = (Array.isArray(J2 && J2.files) ? J2.files : []).find(x => x && x.path === q);
    if (!f || +f.bytes !== size) return null;
    return new Uint8Array(await getBytes(fromUrl(scene, { path: f.path, at: +f.at || 0, ...(typeof f.url === 'string' && /^https?:\/\//.test(f.url) ? { url: f.url } : {}) })));
  };
  // (where each set goes: P2's rule; the same file is one of the same size and bytes)
  const L = await PREF.lodge(m.sets, { from, seg: safeSeg, free: freeName, has: q => have.has(q),
    same: async pairs => { const out = []; for (const [p, q] of pairs) { const f = have.get(q); if (!f || f.bytes !== src.size(p)) { out.push(false); continue; } try { out.push(pfSame(await bytesHere(q), await src.bytes(p))); } catch (e) { out.push(false); } } return out; } });
  const sent = (p, body, replace) => upSend(fileApi(scene, p, replace), body);
  for (const [i, c] of L.copy.entries()) {
    say(`Uploading ${i + 1} of ${L.copy.length} files (${baseName(c.to)})...`);
    try { await sent(c.to, await src.blob(c.from), false); } catch (e) {
      if (e.status !== 409) throw Object.assign(new Error(`${baseName(c.to)} could not be uploaded (${e.status === 401 ? AUTH_NOTE : e.status === 403 ? 'this relay writes nothing' : e.status === 413 ? 'bigger than this relay takes' : e.message})` + (i ? '; the files that came stay' : '')), { status: e.status });
      // (409: a file by that name came after the scene was read (another page, another upload; the relay never writes over
      // one): used only if it is the bundle's, byte for byte, else the prefab is not written, so nothing names the wrong
      // bytes, and an upload again puts the bundle's under from-<scene>/ (review of P4, 8 December 2026))
      let fine = false;
      try { const b = await cameBytes(c.to, src.size(c.from)); fine = !!b && pfSame(b, await src.bytes(c.from)); } catch (e2) { fine = false; }
      if (!fine) throw new Error(`${c.to} came into ${scene} meanwhile, holding something else: ${stem(m.prefab)} was not written; upload it again (the bundle's file then goes under from-${from}/)` + (i ? '; the files that came stay' : ''));
    }
    // (a model's picture beside it, when the bundle has one; never a reason it fails: Make pictures makes it again)
    const pv = m.pics[c.from];
    if (pv && pvFits(pvPath(c.to))) { try { await sent(pvPath(c.to), await src.blob(pv), true); } catch (e) { /* made again */ } }
  }
  // its records' paths through the same table; its name its own, numbered when this scene has another prefab by it (Door 2
  // taken: Door 3, PREF.nameTries)
  const R = PREF.refileLayout(j, L.map), nm = pfName(R.name) || stem(m.prefab), tries = [...new Set([m.prefab].concat(PREF.nameTries(nm).slice(1).map(pfPathOf)))];
  let out = '', same = false, text = '';
  for (const q of tries) {
    if (q !== m.prefab) R.name = stem(q);
    out = q; text = PREF.text(R);
    if (!have.has(q)) break;
    // (the same prefab already here, byte for byte: nothing written)
    try { if (pfSame(await bytesHere(q), new TextEncoder().encode(text))) { same = true; break; } } catch (e) { /* taken as another */ }
    out = '';
  }
  if (!out) throw new Error(`no free name for ${nm}`);
  if (text.length > PF_MAX) throw new Error('as rewritten it would be bigger than 1 MB');
  if (!same) { say(`Writing ${stem(out)}...`); await sent(out, new Blob([text], { type: 'application/json' }), false); }
  // its picture beside it, after it (a prefab that could not be written leaves none behind; until it is in, a moment, its
  // card shows its largest model's); the same prefab with its picture there: nothing; one there from another prefab of that
  // name before, the bundle having none: taken away
  let pic = same && have.has(pvPath(out));
  if (m.pic && !pic) { say('Uploading its picture...'); try { await sent(pvPath(out), await src.blob(m.pic), true); pic = true; } catch (e) { /* the card shows its largest model's */ } }
  else if (!m.pic && !same && have.has(pvPath(out))) { try { await pfTrash(scene, pvPath(out)); } catch (e) { /* stays */ } }
  // (what its records name that is neither in the scene nor came with it: a set the bundle lacked, said)
  const there = p => have.has(p) || [...have.keys(), ...L.copy.map(c => c.to)].some(q => q === p || q.startsWith(p + '/'));
  const lost = PREF.files(readLayout(R).items).map(f => f.path).filter(p => !there(p));
  const words = [same ? `${stem(out)} is in ${scene} already` : `${stem(out)} is on the shelf of ${scene}` + (out !== m.prefab ? ` (numbered: ${scene} has another ${nm})` : '')];
  if (L.copy.length) words.push(pfN(L.copy.length, 'file') + ' uploaded');
  if (L.kept.length) words.push(`${pfN(L.kept.length, 'file')} ${scene} has already used as ${L.kept.length === 1 ? 'it is' : 'they are'}`);
  if (L.moved) words.push(`${L.moved === 1 ? 'one' : L.moved} under from-${from}/, ${scene} having others by ${L.moved === 1 ? 'its name' : 'their names'}`);
  if (lost.length) words.push(`the bundle lacks ${lost.slice(0, 3).join(', ')}${lost.length > 3 ? '...' : ''}`);
  return { path: out, name: stem(out), copied: L.copy.map(c => c.to), kept: L.kept, moved: L.moved, map: Object.fromEntries(L.map), pic, same, lost, words: words.join('; ') + '.' };
}
// Upload a prefab... (the shelf, a page): a bundle into the open scene, said on the pane; -> its path, or null
async function pfImport(file) {
  if (!pfCanUp() || PFB.busy || !file) return null;
  const gen = STU.gen, scene = STU.scene, tag = 'up:' + scene;
  PFB.busy = tag; PFB.note = `Reading ${file.name || 'the bundle'}...`; PFB.noteC = 'muted'; dirty(true);
  try {
    const R = await pfUnpack(file, scene, t => { if (gen === STU.gen) { PFB.note = t; dirty(true); } });
    STUDIO.prefabUp = R;
    if (gen !== STU.gen) return R.path;
    await refreshFiles(new Set([R.path]));
    if (gen !== STU.gen) return R.path;
    PFB.note = R.words; PFB.noteC = R.lost.length ? 'amber' : 'green';
    sfxAct('ping', 'stage', 'centre', { gain: 0.6 });
    return R.path;
  } catch (e) {
    if (gen === STU.gen) { PFB.note = 'Not uploaded: ' + (e.dry ? 'the bench\'s dry run writes nothing.' : e.status === 401 ? AUTH_NOTE : e.status === 403 ? 'this relay writes nothing (--scenes-readonly).' : e.message); PFB.noteC = 'red'; }
    return null;
  } finally { if (PFB.busy === tag) PFB.busy = ''; dirty(true); }
}

// ---------------------------------------------------------------- acts --
const PF_ACT = {
  pfsave: v => pfAsk(v),
  pfput: () => { if (PFB.save) pfSave(PFB.save.id, PFB.save.name, 'ask'); },
  pfadd: v => { const i = String(v).indexOf('/'); if (i > 0) pfPlace(v.slice(0, i), v.slice(i + 1)); },
  pfman: () => { PFB.open = !PFB.open; PFB.ask = ''; },
  pfdel: v => pfRemove(v),
  pfdl: v => pfDownload(v),
  pfup: () => { const i = $('#stuPrefabZip'); if (i && pfCanUp() && !PFB.busy) i.click(); },
};
// (a page's field: the name typed)
function pfInput(v) { if (PFB.save) { PFB.save.name = v; const b = $('#explore [data-act="pfput"]'); if (b) b.disabled = PFB.save.busy || !pfName(v); } }
// the tests' (STUDIO.prefab): the shelf as it stands, a capture, a save, a placing, a removing, a bundle made and one
// brought in (P4)
const PF_API = {
  state: () => ({ busy: PFB.busy, note: PFB.note, noteC: PFB.noteC, say: PFB.say, save: PFB.save, open: PFB.open, ask: PFB.ask, canSave: pfCanSave(),
    mine: STU.files.filter(f => f.kind === 'prefab').map(f => Object.assign({ path: f.path }, pfInfo(STU.scene, f), { card: pfCardPic(f.path, pfInfo(STU.scene, f)) || null })),
    others: (PFB.others || []).map(f => ({ scene: f.scene, path: f.path, bytes: f.bytes, pic: f.pic ? f.pic.path : '' })) }),
  capture: id => { const it = STU.items.get(id), C = it ? pfCapture(it) : { why: 'no such item' }; return C.why ? C : { recs: C.recs, left: C.left, pivot: C.pivot, box: C.box, front: C.front, files: C.files, text: pfFile(C, C.name) }; },
  save: (id, name, how) => pfSave(id, name, how || 'ask'),
  place: (path, scene) => pfPlace(scene || STU.scene, path),
  remove: path => pfRemove(path),
  others: () => { PFB.othersAt = 0; return pfOthers(); },
  bundle: path => pfDownload(path),
  isBundle: file => pfIsBundle(file),
  bring: file => pfImport(file),
  cardPic: path => { const f = STU.fileMap.get(path); return f ? pfCardPic(path, pfInfo(STU.scene, f)) || null : null; },
};
