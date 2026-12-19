// ================================================================ LINK CARDS ==
// (v297; the owner, 6 December 2026: "just one card with a test for now, can go to stories.lbi-netmed.com for now, should
// be placeable like a story card now but different look since its a link"; docs/agents/studio.md, "Link cards")
// A link card (kind k, the state's k.<id>, layout.json's links, at most 20 a scene) stands in the scene and is placed, moved,
// turned and sized as a screen is. It looks like a story card (a colour band, a kicker, a title, a line or two of text, a
// bottom line) and is marked as a link at a glance: landscape, its top right corner folded, the link's arrow out of a box,
// and the site's name on the bottom line where a story card has its length. Pressed with editing off, by anyone (a visitor
// too), it opens its address through the shell's gate, HOST.link: on a page in the click; in a headset the first press asks
// (the bottom line: This leaves the headset view: press again, for 8 s) and the second opens it as the trigger comes up
// (linkRelease), the shell ending the session and keeping the place. A press leaves nothing in the room (no record, no stamp,
// no effect, no log line); a trigger cube or a sequence may show or hide a card, never open it. With editing on a press
// selects it. One canvas texture (768 x 480, mipmapped), drawn again only when its record, its picture or its asking
// changes; the same face on both sides, each read the right way round. Its record keeps only an address the gate takes
// (normLink): a refused one is said on the card while typed and never written into the room, a layout or Undo.

const LK_W = 768, LK_H = 480, LK_ASP = LK_H / LK_W, LK_ARM = 8000, LK_SAY = 5000, LK_TITLE = 80, LK_TEXT = 200, LK_WMAX = 4, LK_PIC_MB = 8;
const LK_COL = '#46d9ff', LK_PICS = ['png', 'jpg', 'jpeg', 'webp', 'gif'];
const LK_COLS = [['#46d9ff', 'Cyan'], ['#ffd166', 'Amber'], ['#7ae582', 'Green'], ['#ff6b9d', 'Pink'], ['#b388ff', 'Violet'], ['#ff8a5c', 'Orange']];
// what Add places, ready to try (the owner's test card: the stories' site; its words and address are changed on its card)
const LK_DEF = { title: 'Network stories', text: 'Narrated stories about networks, from the airports to the proteins in a cell.', to: 'https://stories.lbi-netmed.com/' };
const LK_ADD = 'A card like a story\'s that opens a web page when pressed (on a page at once; in a headset, after a second press, leaving the headset view). It starts with the stories\' site: change its words and address on its card.';
// armed: card id -> until when its second press opens it (a headset's first press); said: card id -> { text, until } (a
// refusal on its bottom line); draft: what the page's inputs hold for the selected card; log: the last presses (for tests:
// the card, what came of it; never the address)
const LK = { armed: new Map(), said: new Map(), draft: null, log: [], list: [], rev: -1, picRev: 0, picPage: 0, picOpen: '' };
const LKP = new Map();   // (a picture of the scene, by path: { key, state, img, url })
// the shell's gate's rule ('' the address is taken, else why not): HOST.link.why (index.html); an older shell has none
const linkRule = to => (HOST.link && HOST.link.why ? HOST.link.why(to) : 'this version of the app cannot open links');
const lkPicOk = p => okFile(p) && LK_PICS.includes(extOf(p));
const lkSite = to => { try { return new URL(to).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const _lkv = new THREE.Vector3(), _lkm = new THREE.Matrix4(), _lko = new THREE.Vector3(1, 1, 1), _lkWhite = new THREE.Color(1, 1, 1);

// ---------------------------------------------------------------- the record --
// { name, p, q, w, title, text, to, col, pic, locked, shows }: w 0.2 to 4 m (the card's width; its height 0.625 of it), the
// title at most 80 characters, the text 200, the address one the gate takes ('' none: a refused one is dropped, never kept),
// the colour #rrggbb, the picture a PNG, JPEG, WebP or GIF of the scene's own files (kept only when set)
function normLink(x, P, has, name) {
  const q = has('q') ? quatOf(x.q) : [0, 0, 0, 1];
  if (!q || (has('w') && !fin(x.w)) || (has('col') && !(typeof x.col === 'string' && /^#[0-9a-f]{6}$/i.test(x.col)))) return null;
  const txt = (v, n) => (typeof v === 'string' ? words(v.replace(/[\u0000-\u001f\u007f]/g, ' '), n) : '');
  const r = { name: name('Link card'), p: P, q, w: has('w') ? r2(clamp(x.w, 0.2, LK_WMAX)) : 0.64, title: txt(x.title, LK_TITLE) || 'Link', text: txt(x.text, LK_TEXT),
    to: typeof x.to === 'string' && !linkRule(x.to) ? x.to : '', col: has('col') ? x.col.toLowerCase() : LK_COL };
  if (x.pic != null && lkPicOk(x.pic)) r.pic = x.pic;
  return lockOf(x, showsOf(x, r));
}
const linkSub = r => 'Link card · ' + (r.to ? lkSite(r.to) : 'no address yet');

// ----------------------------------------------------------------------- looks --
const LK_PLANE = new THREE.PlaneGeometry(1, LK_ASP), LK_EDGE = new THREE.EdgesGeometry(LK_PLANE);
function linkLook(id) {
  const body = new THREE.Group(), deco = new THREE.Group(), col = LOOKS.colOf(id);
  const cv = document.createElement('canvas'); cv.width = LK_W; cv.height = LK_H;
  const tex = scrTex(cv), mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  // (its back: the same plane turned half round, which alone reads the face the right way round from behind; its picture's
  // u never flipped, or the back is mirrored: the smoke's faces check)
  const panel = new THREE.Mesh(LK_PLANE, mat), back = new THREE.Mesh(LK_PLANE, mat);
  back.rotation.y = Math.PI; back.position.z = -0.002;
  const hit = LOOKS.unseen(new THREE.Mesh(LK_PLANE, new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })));
  const line = LOOKS.batched(new THREE.LineSegments(LK_EDGE, new THREE.LineBasicMaterial({ color: 0xffffff })), 'line'); line.renderOrder = 6; line.visible = false;
  body.add(panel, back, hit, line);
  const name = LOOKS.tag(30); deco.add(name);
  const L = { body, deco, name, panel, back, hit, line, cv, tex, mat, col, sig: '', ps: '', fs: '', pc: '', draws: 0, prev: '', transp: false, lastA: -1,
    // (as a screen's: the outline while editing, pointed at or selected; hidden by a cube, only that outline; its fade)
    look(o) {
      line.visible = !!o.editing && (o.hid || o.hot || o.selected);
      if (line.visible) line.material.color.set(col).lerp(_lkWhite, o.selected || o.hot ? 0.6 : 0.1);   // (nothing made each frame)
      panel.visible = back.visible = !o.hid && o.a > 0.002;
      name.visible = !!o.editing && !(o.hot || o.selected);
      if (Math.abs(o.a - L.lastA) > 1e-3) {
        L.lastA = o.a;
        const tr = o.a < 0.999;
        mat.opacity = o.a;
        if (tr !== L.transp) { L.transp = tr; mat.transparent = tr; mat.depthWrite = !tr; mat.needsUpdate = true; }
      }
    },
    drop() { for (const m of [mat, hit.material, line.material]) m.dispose(); tex.dispose(); name.userData.drop(); },
  };
  return L;
}
// a record taken (applyRec): its tag, drawn again (linksStep) and its picture asked for
function linkRec(it, was) {
  const r = it.rec, L = it.look;
  L.name.userData.set(tagName(r) + ' · link', L.col, 0.075);
  L.sig = '';
  if (r.pic) lkPic(r.pic);
  if (was && was.to !== r.to) { LK.armed.delete(it.id); LK.said.delete(it.id); }   // (another address: asked afresh)
  // (its words or address changed by anything but Use these (Undo, the room, a copy put back): what the page's inputs held
  // is let go, so Use these never writes an old draft back; a colour, a picture or a move keeps it)
  if (LK.draft && LK.draft.id === it.id && (!was || was.title !== r.title || was.text !== r.text || was.to !== r.to)) { LK.draft = null; dirty(); }
}
function linkDrop(it) { LK.armed.delete(it.id); LK.said.delete(it.id); if (LK.draft && LK.draft.id === it.id) LK.draft = null; }
// its box in the items' frame
function linkBox(it, out) {
  const w = it.holder.scale.x, h = w * LK_ASP;
  _lkm.compose(it.holder.position, it.holder.quaternion, _lko);
  out.makeEmpty();
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) out.expandByPoint(_lkv.set(a * w / 2, b * h / 2, 0).applyMatrix4(_lkm));
  return out;
}

// ---------------------------------------------------------------- its picture --
// the scene's own file, read once (its version in the key: a changed file read again), as a Blob made into an image (never
// the address itself on the canvas: a picture of the relay's or a bucket's would taint it); nothing of the linked site
function lkPic(path) {
  const f = STU.fileMap.get(path);
  if (!f || STU.listing !== 'ok') return null;
  let e = LKP.get(path);
  if (e && e.f === f) return e;   // (the same listing's entry: asked every frame, nothing made)
  const key = path + '|' + (f.at || f.url || '');
  if (e && e.key === key) { e.f = f; return e; }
  if (e && e.url) URL.revokeObjectURL(e.url);
  e = { key, f, state: 'loading', img: null, url: '' };
  LKP.set(path, e);
  if ((+f.bytes || 0) > LK_PIC_MB * 1048576) { e.state = 'big'; return e; }
  const still = () => LKP.get(path) === e;
  call(fileUrl(path), {}).then(r => r.blob()).then(b => {
    if (!still()) return;
    e.url = URL.createObjectURL(b);
    const im = new Image();
    im.onload = () => { if (still()) { e.state = 'ready'; e.img = im; LK.picRev++; dirty(); } };
    im.onerror = () => { if (still()) { e.state = 'failed'; LK.picRev++; dirty(); } };
    im.src = e.url;
  }, () => { if (still()) { e.state = 'failed'; LK.picRev++; dirty(); } });
  return e;
}
function linksDispose() { for (const e of LKP.values()) if (e.url) URL.revokeObjectURL(e.url); LKP.clear(); LK.armed.clear(); LK.said.clear(); LK.draft = null; }

// ------------------------------------------------------------------ the card's face --
// what the face shows now: the record's words, address, colour and picture, a colour on preview, and the bottom line's state
function lkFoot(it, now) {
  const s = LK.said.get(it.id);
  if (s && now < s.until) return ['say', s.text];
  if ((LK.armed.get(it.id) || 0) > now) return ['arm', 'This leaves the headset view: press again'];
  return it.rec.to ? ['site', lkSite(it.rec.to)] : ['none', 'No address yet'];
}
// whether the face shows something else now, with nothing made each frame (a record taken or a colour previewed sets L.sig
// to '': linkRec, linkPreview); else its picture's state, its bottom line's state and its colour as last drawn
function lkStale(it, now) {
  const L = it.look, r = it.rec, P = r.pic ? LKP.get(r.pic) : null, ps = P ? P.state : '', col = L.prev || r.col;
  const s = LK.said.get(it.id), fs = s && now < s.until ? s.text : (LK.armed.get(it.id) || 0) > now ? 'arm' : r.to ? 'site' : 'none';
  if (L.sig === 'ok' && L.ps === ps && L.fs === fs && L.pc === col) return false;
  L.sig = 'ok'; L.ps = ps; L.fs = fs; L.pc = col;
  return true;
}
// the link's mark: a box open at its top right and an arrow leaving it (as the web marks a link that opens another page)
function lkGlyph(x, cx, cy, s, col, lw) {
  x.save(); x.strokeStyle = x.fillStyle = col; x.lineWidth = lw; x.lineCap = x.lineJoin = 'round';
  x.beginPath(); x.moveTo(cx - s * 0.05, cy - s * 0.5); x.lineTo(cx - s * 0.5, cy - s * 0.5); x.lineTo(cx - s * 0.5, cy + s * 0.5); x.lineTo(cx + s * 0.5, cy + s * 0.5); x.lineTo(cx + s * 0.5, cy + s * 0.05); x.stroke();
  x.beginPath(); x.moveTo(cx - s * 0.05, cy + s * 0.05); x.lineTo(cx + s * 0.55, cy - s * 0.55); x.stroke();
  x.beginPath(); x.moveTo(cx + s * 0.62, cy - s * 0.62); x.lineTo(cx + s * 0.12, cy - s * 0.62); x.lineTo(cx + s * 0.62, cy - s * 0.12); x.closePath(); x.fill();
  x.restore();
}
function lkDraw(it, now) {
  const L = it.look, r = it.rec, x = L.cv.getContext('2d'), W = LK_W, H = LK_H, col = L.prev || r.col, F = 76, M = 44;
  const mix = (k, w) => { const c = new THREE.Color(col).multiplyScalar(k).lerp(new THREE.Color(1, 1, 1), w || 0); return c.getStyle(); };
  x.setLineDash([]);
  // the card: dark, its colour band along the top, its outline; the top right corner folded down (what lies under the fold
  // darker, the flap lighter, with its crease), a story card's rounded corners never
  x.fillStyle = '#0b1422'; x.fillRect(0, 0, W, H);
  x.fillStyle = col; x.fillRect(0, 0, W - F, 14);
  x.lineWidth = 6; x.strokeStyle = mix(0.75); x.beginPath(); x.moveTo(3, 3); x.lineTo(W - F, 3); x.lineTo(W - 3, F); x.lineTo(W - 3, H - 3); x.lineTo(3, H - 3); x.closePath(); x.stroke();
  x.fillStyle = '#04070d'; x.beginPath(); x.moveTo(W - F, 0); x.lineTo(W, 0); x.lineTo(W, F); x.closePath(); x.fill();
  x.fillStyle = mix(0.85, 0.35); x.beginPath(); x.moveTo(W - F, 0); x.lineTo(W - F, F); x.lineTo(W, F); x.closePath(); x.fill();
  x.lineWidth = 3; x.strokeStyle = mix(0.4); x.beginPath(); x.moveTo(W - F, 0); x.lineTo(W, F); x.stroke();
  // the picture, when it has one: a square on the right, filled (cropped to its middle)
  const P = r.pic ? LKP.get(r.pic) : null, pic = P && P.state === 'ready' && P.img, PS = 196, px = W - M - PS, py = 104;
  if (pic) {
    const iw = pic.naturalWidth || pic.width, ih = pic.naturalHeight || pic.height, k = Math.min(iw, ih);
    x.save(); x.beginPath(); x.rect(px, py, PS, PS); x.clip();
    try { x.drawImage(pic, (iw - k) / 2, (ih - k) / 2, k, k, px, py, PS, PS); } catch (e) { /* not drawable */ }
    x.restore();
    x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,0.25)'; x.strokeRect(px, py, PS, PS);
  }
  const tw = (pic ? px - 28 : W - F - 12) - M;
  // the kicker: the link's mark and LINK, in its colour
  lkGlyph(x, M + 14, 62, 26, col, 4);
  cvsFit(x, 'LINK', 28, 700, col, M + 44, 72, tw - 44, 20);
  // the title: one line, smaller down to 40 px, else two; then the text, up to three lines (fewer under a long title)
  x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  let y = 140, f = 58;
  x.font = `700 ${f}px B612, ${CVS_FONT}`;
  while (x.measureText(r.title).width > tw && f > 40) { f -= 2; x.font = `700 ${f}px B612, ${CVS_FONT}`; }
  let T = x.measureText(r.title).width > tw ? cvsWrap(x, r.title, tw) : [r.title];
  if (T.length > 2) T = [T[0], lkCut(x, T.slice(1).join(' '), tw)];
  x.fillStyle = '#eef3fa';
  for (const l of T) { x.fillText(lkCut(x, l, tw), M, y); y += f + 8; }
  if (r.text) {
    x.font = `400 28px B612, ${CVS_FONT}`; x.fillStyle = '#a9b8cc';
    const n = Math.max(1, Math.floor((H - 96 - y) / 38)), ls = cvsWrap(x, r.text, tw);
    ls.slice(0, n).forEach((l, i) => x.fillText(i === n - 1 && ls.length > n ? lkCut(x, l + ' …', tw) : lkCut(x, l, tw), M, y + 12 + i * 38));
  }
  // the bottom line: the site's name with the mark (a story card has its length here), or the headset's asking, or a refusal
  const [k, words2] = lkFoot(it, now), fy = H - 40;
  x.fillStyle = 'rgba(255,255,255,0.10)'; x.fillRect(M, fy - 46, W - 2 * M, 2);
  if (k === 'site') { lkGlyph(x, M + 11, fy - 10, 20, '#8aa0bb', 3); cvsFit(x, words2, 28, 400, '#8aa0bb', M + 36, fy, W - 2 * M - 36, 18); }
  else cvsFit(x, words2, 28, 700, k === 'none' ? '#8aa0bb' : '#ffd166', M, fy, W - 2 * M, 18);
  L.draws++;
}
// a line cut to w at the context's font, ending with an ellipsis when cut
function lkCut(x, s, w) {
  if (x.measureText(s).width <= w) return s;
  let a = 0, b = s.length;
  while (a < b) { const m = (a + b + 1) >> 1; if (x.measureText(s.slice(0, m) + '…').width <= w) a = m; else b = m - 1; }
  return s.slice(0, a).trimEnd() + '…';
}
// a colour shown while the picker is open (CPK_T's link target, e7h_colour.js): the face drawn in it; '' back to its own
function linkPreview(it, hex) { if (it && it.kind === 'k') { it.look.prev = hex || ''; it.look.sig = ''; } }

// ------------------------------------------------------------------ every frame --
// each card's look as a screen's (its fade, outline, tag), its face drawn again only when what it shows changed, and the
// asking and refusals let go when their time is up
function linksStep(editing, now) {
  if (LK.rev !== STU.rev) { LK.rev = STU.rev; LK.list = []; for (const it of STU.items.values()) if (it.kind === 'k') LK.list.push(it); }
  if (LK.armed.size) for (const [id, t] of LK.armed) if (now > t) LK.armed.delete(id);
  if (LK.said.size) for (const [id, s] of LK.said) if (now > s.until) LK.said.delete(id);
  for (const it of LK.list) {
    const L = it.look;
    it.fa = it.sa;
    it.holder.visible = it.a > 0.002 || editing;
    L.look({ a: it.a, hid: it.hid, editing, hot: editing && STU.hover === it.id, selected: editing && STU.sel === it.id });
    L.deco.visible = editing && it.holder.visible;
    if (L.deco.visible) { L.deco.position.copy(it.holder.position); L.deco.quaternion.copy(it.holder.quaternion); L.name.position.set(0, it.holder.scale.x * LK_ASP / 2 + 0.05, 0); decoChk(L); }
    if (!it.holder.visible) continue;
    if (it.rec.pic) lkPic(it.rec.pic);
    if (lkStale(it, now)) { lkDraw(it, now); L.tex.needsUpdate = true; }
  }
}

// --------------------------------------------------------------------- pressing --
// who may press it: anyone with editing off (a visitor too), where it shows, the studio on show
const linkable = it => !!(it && it.kind === 'k' && it.rec && STU.scene && !editOn() && it.shown && !it.notHere && it.holder && it.holder.visible && it.a > 0.5 && APP.mode === 'explore');
// a press: on a page (c null) it opens; in a headset (c: the hand) the first asks, a second within 8 s opens as the trigger
// comes up (linkRelease). Nothing of it is written anywhere: no record, no stamp, no effect
function linkPress(it, c) {
  if (!linkable(it)) return false;
  const now = performance.now();
  LK.said.delete(it.id);
  if (!it.rec.to) { lkSay(it, 'No address on this card yet', now); return true; }
  sfxAct('click', 'world', it.holder.getWorldPosition(_lkv).toArray());
  if (!c) { linkOpen(it); return true; }
  if ((LK.armed.get(it.id) || 0) >= now) { c.linkGo = it.id; return true; }
  LK.armed.clear(); LK.armed.set(it.id, now + LK_ARM);
  buzz(c, 0.3, 20);
  lkNote(it, 'asked', null);
  return true;
}
// the trigger up on a card asked for (xrInit's selectend, e8_xr.js): opened, inside the press
function linkRelease(c) {
  const id = c && c.linkGo;
  if (!id) return;
  c.linkGo = '';
  const it = STU.items.get(id);
  if (linkable(it) && (LK.armed.get(id) || 0) >= performance.now()) linkOpen(it);
}
function linkOpen(it) {
  LK.armed.delete(it.id);
  const res = HOST.link ? HOST.link(it.rec.to) : { ok: false, why: 'refused' };
  lkNote(it, res.ok ? (res.ended ? 'opened, session ended' : 'opened') : 'refused: ' + res.why, res);
  if (!res.ok) lkSay(it, res.why === 'bench' ? 'Links open nothing on the bench' : res.why === 'address' ? 'This address is refused' : 'The browser did not open it', performance.now());
  return res;
}
function lkSay(it, text, now) { LK.said.set(it.id, { text, until: now + LK_SAY }); }
function lkNote(it, what, res) { LK.log.push({ id: it.id, what, at: Math.round(performance.now()), why: res ? res.why || '' : '' }); if (LK.log.length > 20) LK.log.shift(); }

// -------------------------------------------------------------------- adding --
// a card 1.5 m in front of you, its middle 1.4 m up, facing you, ready to try (LK_DEF), selected
function addLink() {
  if (!canAdd('k')) return '';
  const at = frontAt(), id = newId(), c = _lkv;
  GL.world.updateMatrixWorld(true);
  if (XR.on && GL.renderer.xr.isPresenting) GL.world.worldToLocal(c.copy(XR.head)); else GL.world.worldToLocal(GL.camera.getWorldPosition(c));
  const yaw = Math.atan2(c.x - at[0], c.z - at[1]), q = new THREE.Quaternion().setFromAxisAngle(_yUp, yaw).toArray();
  change(() => putItem(id, 'k', norm('k', Object.assign({ name: nameFor('Link card'), p: [at[0], 1.4, at[1]], q }, LK_DEF))));
  if (!STU.items.has(id)) return '';
  select(id);
  sfxAct('place', 'world', null);
  return id;
}

// ------------------------------------------------------------------ edits (the card) --
// each a change (one Undo step). The page's three inputs keep what is typed (LK.draft, the address checked as typed) until
// Use these writes the three at once; a refused address is never written
const lkDraft = it => (LK.draft && LK.draft.id === it.id ? LK.draft : (LK.draft = { id: it.id, title: it.rec.title, text: it.rec.text, to: it.rec.to }));
function linkInput(id, value) {
  const it = STU.items.get(STU.sel);
  if (!it || it.kind !== 'k') return;
  const D = lkDraft(it), was = linkRule(D.to.trim()) + '|' + (D.title !== it.rec.title || D.text !== it.rec.text || D.to !== it.rec.to);
  if (id === 'stuLinkTitle') D.title = String(value).slice(0, LK_TITLE);
  else if (id === 'stuLinkText') D.text = String(value).slice(0, LK_TEXT);
  else if (id === 'stuLinkTo') D.to = String(value).slice(0, 2000);
  // (the pane built again only when what it says of them changes: the address's verdict, whether anything is to be used)
  if (linkRule(D.to.trim()) + '|' + (D.title !== it.rec.title || D.text !== it.rec.text || D.to !== it.rec.to) !== was) dirty();
}
const lkSet = (it, patch) => { if (it.kind === 'k') setRec(it.id, patch); };
Object.assign(ITEM_ACT, {
  lkSave: it => {
    if (it.kind !== 'k') return;
    const D = lkDraft(it), to = D.to.trim();
    if (to && linkRule(to)) return;   // (a refused address: said in the pane, never written)
    lkSet(it, { title: words(D.title, LK_TITLE) || 'Link', text: words(D.text, LK_TEXT), to });
    LK.draft = null;
  },
  lkUndoDraft: it => { if (LK.draft && LK.draft.id === it.id) LK.draft = null; },
  lkCol: (it, v) => { const c = String(v).toLowerCase(); if (/^#[0-9a-f]{6}$/.test(c)) lkSet(it, { col: c }); },
  lkPic: (it, v) => { if (!v) lkSet(it, { pic: undefined }); else if (lkPicOk(v) && STU.fileMap.has(v)) lkSet(it, { pic: v }); },
  lkWidth: (it, v) => { if ([0.5, 2].includes(+v)) lkSet(it, { w: r2(clamp(it.rec.w * +v, 0.2, LK_WMAX)) }); },
  lkWidthD: (it, d) => lkSet(it, { w: r2(clamp(it.rec.w + (+d || 0), 0.2, LK_WMAX)) }),
  lkPicOpen: it => { LK.picOpen = LK.picOpen === it.id ? '' : it.id; LK.picPage = 0; },
  lkPicPage: (it, d) => { LK.picPage = Math.max(0, LK.picPage + (+d || 0)); },
});
PANE_ONLY.push('lkUndoDraft', 'lkPicOpen', 'lkPicPage');
MOVE_ACTS.push('lkWidth', 'lkWidthD');   // (locked in place: it is not sized)
// the scene's pictures a card may show
const lkPicFiles = () => STU.files.filter(f => !inOriginals(f.path) && lkPicOk(f.path));
// the card (page and headset), in the editing's order; the generic rows (shows in, group, hold, duplicate, delete) follow.
// A headset cannot type: it shows the words and the address, with the gate's word on it, and sets the picture and colour
function linkBlocks(it, B, dis, mv) {
  const r = it.rec, D = LK.draft && LK.draft.id === it.id ? LK.draft : null, to = D ? D.to.trim() : r.to, why = to ? linkRule(to) : '';
  const changed = !!D && (D.title !== r.title || D.text !== r.text || D.to !== r.to);
  B.push({ h: r.name, sub: 'Link card' + hiddenSub(it, it.shown) },
    { kv: [['Title', r.title], ['Text', r.text || 'none'], ['Opens', r.to || 'no address yet'], ['Site', r.to ? lkSite(r.to) : '-']] },
    { p: 'With editing off, anyone pressing it opens the address in a new tab (a visitor too). In a headset the first press asks and a second within 8 s opens it, ending the headset view; Enter AR or VR to continue brings this scene back. A trigger cube can show or hide it, never open it.', c: 'faint' });
  if (dis) return;   // (editing off, and a visitor's &visit always: the words only, nothing offered to change)
  // the page's inputs: the title, the text, the address (checked as typed against the shell's rule), and Use these
  B.push({ page: true, label: 'Title (at most 80 characters)', input: { id: 'stuLinkTitle', value: D ? D.title : r.title, ph: 'The card\'s title', max: LK_TITLE, aria: 'The link card\'s title' }, row: [] },
    { page: true, label: 'Text (a line or two, at most 200 characters)', input: { id: 'stuLinkText', value: D ? D.text : r.text, ph: 'A line or two about the page', max: LK_TEXT, aria: 'The link card\'s text' }, row: [] },
    { page: true, label: 'Address (https only)', input: { id: 'stuLinkTo', value: D ? D.to : r.to, ph: 'https://...', max: 2000, aria: 'The address it opens' }, row: [] });
  if (to && why) B.push({ page: true, p: `Not taken: ${why}. A link card opens only an https:// address with no name, password, key or token in it.`, c: 'amber' });
  else if (D && D.to !== r.to && to) B.push({ page: true, p: `Taken: it opens ${lkSite(to)}.`, c: 'green' });
  B.push({ page: true, row: [{ id: 'lk:save', label: 'Use these', act: 'i:lkSave', primary: true, dis: dis || !changed || !!(to && why) }, { id: 'lk:undo', label: 'Put back', act: 'i:lkUndoDraft', dis: !changed }] });
  B.push({ xr: true, p: 'Its words and address are typed on a page (a laptop): open this scene there and edit it.', c: 'faint' });
  // its picture: none, or one of the scene's pictures (a page of eight in a headset, twelve on a page)
  const pics = lkPicFiles(), open = LK.picOpen === it.id, P = r.pic ? LKP.get(r.pic) : null;
  B.push({ label: 'Picture' + (r.pic ? ': ' + baseName(r.pic) : ': none'), row: [{ id: 'lk:pic', label: open ? 'Done' : 'Pick a picture...', act: 'i:lkPicOpen', on: open, dis: dis || !pics.length }, { id: 'lk:nopic', label: 'No picture', act: 'i:lkPic', v: '', on: !r.pic, dis: dis || !r.pic }] });
  if (P && (P.state === 'failed' || P.state === 'big')) B.push({ p: P.state === 'big' ? `Over ${LK_PIC_MB} MB: not shown on the card.` : 'It could not be read: not shown on the card.', c: 'amber' });
  if (r.pic && !STU.fileMap.has(r.pic)) B.push({ p: 'Its picture is not in the scene\'s files: the card shows none until it is.', c: 'amber' });
  if (!pics.length) B.push({ p: 'The scene has no pictures (PNG, JPEG, WebP or GIF): drop one under Upload to show it on the card.', c: 'faint' });
  if (open && pics.length) {
    const per = XR.on ? 8 : 12, pg = clamp(LK.picPage, 0, Math.max(0, Math.ceil(pics.length / per) - 1));
    B.push({ list: pics.slice(pg * per, pg * per + per).map(f => ({ id: 'lk:pf:' + f.path, label: f.path, sub: mb(f.bytes), act: 'i:lkPic', v: f.path, on: f.path === r.pic, dis })) });
    if (pics.length > per) B.push({ row: [{ id: 'lk:pp:-', label: 'Earlier pictures', act: 'i:lkPicPage', v: -1, dis: pg === 0 }, { id: 'lk:pp:+', label: 'Later pictures', act: 'i:lkPicPage', v: 1, dis: (pg + 1) * per >= pics.length }] });
  }
  B.push({ label: 'Colour', row: LK_COLS.map(([c, n]) => ({ id: 'lk:col:' + c, label: n, act: 'i:lkCol', v: c, on: r.col === c, sw: c, dis })) },
    { page: true, colour: { id: 'stuLinkCol', act: 'i:lkCol', tgt: 'link', value: r.col, label: 'Any colour…', dis } },
    { xr: true, row: [{ id: 'cpk:link', label: 'Any colour…', act: 'cpkOpen', v: 'link', on: !!CPK.open && CPK.open.tgt === 'link', sw: r.col, dis }] },
    ...(CPK.open && CPK.open.where === 'xr' && CPK.open.tgt === 'link' ? [{ xr: true, picker: { id: 'cpk', tgt: 'link' } }] : []),
    { label: `Width: ${metres(r.w)}`, row: [{ id: 'lk:w:-', label: '−0.1 m', act: 'i:lkWidthD', v: -0.1, dis: mv }, { id: 'lk:w:+', label: '+0.1 m', act: 'i:lkWidthD', v: 0.1, dis: mv }, { id: 'lk:w:h', label: '×0.5', act: 'i:lkWidth', v: 0.5, dis: mv }, { id: 'lk:w:d', label: '×2', act: 'i:lkWidth', v: 2, dis: mv }] },
    { label: 'Place', row: [{ id: 'turn', label: 'Turn 90°', act: 'i:turn', dis: mv }] });
}
// what the panes' signature needs of the selected card (its asking and refusals change no record)
function lkPaneSig() {
  const it = STU.items.get(STU.sel);
  if (!it || it.kind !== 'k') return '';
  const P = it.rec.pic ? LKP.get(it.rec.pic) : null;
  return [P ? P.state : '', LK.picOpen, LK.picPage].join();
}
// (for tests) each face, the front and the back, seen from its own side: whether its picture's top right corner (u 1, v 1)
// lies at the viewer's top right, that is, the face reads the right way round
function lkFaces(L) {
  return [L.panel, L.back].map(m => {
    m.updateMatrixWorld(true);
    const uv = m.geometry.attributes.uv, pos = m.geometry.attributes.position;
    let i = 0;
    while (i < uv.count && !(uv.getX(i) > 0.5 && uv.getY(i) > 0.5)) i++;
    if (i === uv.count) return false;
    const o = new THREE.Vector3().setFromMatrixPosition(m.matrixWorld), p = new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld).sub(o);
    const n = new THREE.Vector3(0, 0, 1).transformDirection(m.matrixWorld), up = new THREE.Vector3(0, 1, 0).transformDirection(m.matrixWorld);
    const right = new THREE.Vector3().crossVectors(n.clone().negate(), up);   // (looking at its front, along -n)
    return p.dot(right) > 0 && p.dot(up) > 0;
  });
}
// for tests (STUDIO.link(id)): its record, what its face shows, its asking, the last presses
function linkState(id) {
  const it = STU.items.get(id);
  if (!it || it.kind !== 'k') return null;
  const now = performance.now(), L = it.look;
  return { rec: it.rec, foot: lkFoot(it, now), armed: (LK.armed.get(id) || 0) > now, draws: L.draws, size: [L.cv.width, L.cv.height], shown: it.shown, visible: it.holder.visible,
    panel: L.panel.visible, linkable: linkable(it), log: LK.log.slice(), picture: it.rec.pic ? ((LKP.get(it.rec.pic) || {}).state || '') : '', faces: lkFaces(L), w: it.holder.scale.x, h: it.holder.scale.x * LK_ASP, draft: LK.draft && LK.draft.id === id ? Object.assign({}, LK.draft) : null };
}
// a link card's hooks in the registry of kinds (kinds.js; plan row MR, row 12, step 3a): what the shared code once asked
// with its letter, k
kindOn('k', {
  // its body is its holder (scaled to its width, 0.2 m to LK_WMAX), its name tag apart
  make(it, id) {
    it.look = linkLook(id);
    it.holder = it.look.body;
    it.look.hit.userData.id = id;
    GL.edit.add(it.look.deco);
  },
  drop: linkDrop, rec: linkRec, box: linkBox, wmax: LK_WMAX, hit: true,   // (its words, address, picture and colour)
  sub: (it, me) => linkSub(it.rec) + me,
  tile(it, card) { card.tile = { k: 'link', col: it.rec.col }; card.sub = linkSub(it.rec); },
  blocks: linkBlocks, fade: 'hide', both: 3,
});
