// The wings as the story runs: each organ's own program (packages/inside/wings/<name>.js, written by src/wings.mjs), fetched when the view goes to that organ, built and sent to the card a little each
// frame beside the running picture, and let go again when others need the room. A file of helpers, not a set.
//   WINGS.step(dt, xr, waits, dark)    each frame (engine/e4_explore.js): the work of those on their way; which level comes first, and which wing makes room: sets/order.js, by WINGS.view (where the view is and goes)
//   WINGS.gate(rail, lw, now)    the narrowest the view may go on this rail just now: never past a level that is not there (sets/hand.js);   WINGS.wide(now)   the widest, on the way out of the hall
//   WINGS.drive(S, V)       each frame before the sets are laid: tells each wing where the view stands in its branch, and what of it shows
//   WINGS.busy(end, lw)     what is still missing of what shows at that place: 0 nothing, else how much of it is there, .01 to .99;   WINGS.failed(organ)  the wing of it that could not be had
// A wing with a place (place: 'vienna', 'globe') hangs on the world itself: outdoors, wherever the view goes to; the nearest to the hall is fetched as soon as nothing else is asked for.
// A wing's set is GL.sets['<wing>:<set>'], in SET_ORDER as if it were ours. How a wing is described: src/SPEC.md, section 9.3; WING_LIST: src/build.mjs.
const WINGS = (() => {
  const on = new Map(), PLACE = {}, S0 = {}, BIG = { page: 420, xr: 260, soft: 1.5 }, list = [];   // (soft: milliseconds a turn for what nobody has asked for yet, in a headset: at 4 twice as many frames came late as at 1.5, and it was there only a fifth sooner; page, xr: megabytes of all wings together; what the view showed or wanted in the last six seconds is never let go: sets/order.js)
  for (const n in WING_LIST) if (WING_LIST[n].organ) PLACE[WING_LIST[n].organ] = n;
  const OUT = Object.keys(WING_LIST).filter(n => WING_LIST[n].place);
  const jobs = new Map(); let give = null, rest = 0, heard = false, plan = null, stuck = 0, stood = '', ago = 0, lwas = 0;   // (jobs: the work on each wing, which waits where it is while another is wanted more; rest: seconds the view has stood still; stuck: seconds without a step forward)
  // what of the shell a wing may use, name by name (src/wings.mjs, HOSTS), and all that its program is handed (GIVES)
  const shell = { pkgUrl: (k, f) => HOST.pkgUrl(k, f), get session() { return HOST.session; }, get bench() { return HOST.bench; } };
  const gives = () => give || (give = { K, FX, FXK, THREE, HOST: shell, GL, XR, APP, KEY, T, TEXT, FITS, ROOT, VIEW: TRIP.view, TURN, late, late8, inSlices, bitsOf, inTurn, LENS, LOOK, D2R, clamp, smooth, makeKit, tagsOf, NETMAP, NETKIT, NETPROT, NETSHOW, NETSAY, NETDATA, netMapSet, netCellsSet, netSmallSet });
  const givesTo = w => { const P = PORTER.of(w.name); return Object.assign({}, gives(), { PORTER: P, fetch: P.fetch, createImageBitmap: P.bitmap }); };   // (its files come by ours, sets/porter.js, in its own name, whoever's reader asks for them)
  // a wing: what is known of it, what has come of it (make: its program; W: that program's own things; at: how far each set has got), and when it was last wanted
  const wing = n => { let w = on.get(n); if (!w) { on.set(n, w = { name: n, D: WING_LIST[n], make: null, W: null, up: {}, half: new Set(), sent: new Set(), broke: null, used: 0, mb: 0, t: 0, asked: 0, fail: '', parts: Object.keys(WING_LIST[n].sets) }); list.push(w); } return w; };
  function fetchIt(w) {
    if (w.asked) return; w.asked = 1; if (!heard) { heard = true; document.addEventListener('inside-wing', e => { const w = on.get(e.detail.name); if (w) w.make = e.detail.make; }); }
    const s = document.createElement('script'); s.src = HOST.pkgUrl(KEY, `wings/${w.name}.js`); s.onload = () => { s.remove(); if (!w.make) w.fail = 'it said nothing'; }; s.onerror = () => { s.remove(); w.asked = 0; w.fail = 'it could not be fetched'; }; document.head.appendChild(s);
  }
  // a wing's twin: its program once more, in a Worker, where the long preparations of the sets its description names (twin: [...]) are gone through while the picture runs on; what they work out by MODELS.away comes back as lists of
  // numbers and is handed over by the same preps here. w.due: the sets that wait for it. Whatever goes wrong there is worked out here, as without it
  function twinOf(w) {
    if (!w.D.twin || w.due || typeof Worker === 'undefined' || typeof Blob === 'undefined') return; w.due = new Set(w.D.twin); const whole = u => new URL(u, document.baseURI).href, at = {}, all = (pkgMeta() || {}).files || {};
    for (const f of w.D.files) at[`${w.D.giver}/data/${f}.bin`] = whole(HOST.pkgUrl(w.D.giver, `data/${f}.bin`)); for (const f in all) if (f.startsWith('data/')) at[`${KEY}/${f}`] = whole(HOST.pkgUrl(KEY, f));
    let W = null, url = '', quiet = 0; const end = why => { clearTimeout(w.watch); if (W) W.terminate(); W = null; if (url) URL.revokeObjectURL(url); url = ''; w.due.clear(); w.apart = null; if (why) console.warn(`${KEY}: the twin of ${w.name} was lost (${why}); its work is done on the page`); }; const hush = () => { if (LOAD.gone) return; if (++quiet > 3) end('it went silent'); else w.watch = setTimeout(hush, 5000); };
    const arg = { three: [...document.scripts].map(s => s.src).filter(s => /\/three[\w.-]*\.js/.test(s)), wing: whole(HOST.pkgUrl(KEY, `wings/${w.name}.js`)), at, sets: w.D.twin, key: KEY };
    try { url = URL.createObjectURL(new Blob([`postMessage(0); setInterval(() => postMessage(0), 2000);\nconst turns = ${PORTER.turns};\nPromise.resolve().then(() => (${apart})(${JSON.stringify(arg)}, (v, own) => postMessage(v, own || []))).catch(e => postMessage({ lost: String(e && e.message || e) }));`], { type: 'text/javascript' })); W = new Worker(url); } catch (e) { end(e.message); return; }
    w.apart = end; w.watch = setTimeout(hush, 5000); W.onerror = e => { if (e && e.preventDefault) e.preventDefault(); end(e && e.message || 'an error'); }; W.onmessageerror = () => end('a message it could not read');
    W.onmessage = e => { const m = e.data; quiet = 0; if (m === 0 || !w.apart) return; if (m.lost) end(m.lost); else if (m.name) { if (m.no) console.warn(`${KEY}: ${m.name} of ${w.name} cannot be sent from its twin: ${m.no}`); else if (w.W && w.W.models) w.W.models.hand(m.name, m.v); else (w.gifts = w.gifts || []).push([m.name, m.v]); } else if (m.done) { if (m.no) console.warn(`${KEY}: ${m.done} in the twin of ${w.name}: ${m.no}`); w.due.delete(m.done); if (!w.due.size) end(); } };
  }
  // (in the Worker: its text names nothing outside itself but turns, the files' reader, which stands before it. What the program is handed there: three.js, the addresses of the files, and for all else a thing that answers to everything and does nothing)
  async function apart(A, give) {
    const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () {} : k === 'then' ? undefined : any), apply: () => any, construct: () => any, set: () => true }); let make = null;
    self.window = self; self.document = { dispatchEvent(e) { make = e.detail.make; }, createElement: t => (t === 'canvas' ? new OffscreenCanvas(1, 1) : {}), documentElement: {}, addEventListener() {} }; importScripts(...A.three, A.wing);
    const base = Object.values(A.at)[0], clamp = (x, a, b) => Math.max(a, Math.min(b, x)), f = g => g, no = () => false, work = turns(), O = { THREE: self.THREE, HOST: { pkgUrl: (k, n) => A.at[k + '/' + n] || base.replace(/[^/]+\/data\/[^/]*$/, k + '/' + n), session: null, bench: null }, KEY: A.key, D2R: Math.PI / 180, clamp, late: no, late8: no, inSlices: f, bitsOf: f, TURN: { end: Infinity }, T: () => '', fetch: (...a) => self.fetch(...a), createImageBitmap: (...a) => self.createImageBitmap(...a), PORTER: { read(url, say) { const f = { ready: false, error: null, pics: {} }; work({ url, open: 1 }).then(v => { Object.assign(f, v); f.ready = true; }).catch(e => { f.error = new Error(`${say}: ${e.message}`); }); return f; } } };
    const g = make(new Proxy(O, { get: (t, k) => (k in t ? t[k] : any) })); let r; do r = g.next(); while (!r.done); const { SETS, models } = r.value, LOAD = { gone: false }, rest = ms => new Promise(q => setTimeout(() => { if (!LOAD.gone) q(); }, ms));   // (LOAD: the page's own is not here; the Worker ends with the wing)
    models.beTwin([], (name, v) => { const own = []; let p = null, no = ''; try { p = models.pack(v, own); } catch (e) { no = String(e.message || e); } give(no ? { name, no } : { name, v: p }, no ? [] : own); });
    for (const k of A.sets) { let no = ''; try { while (!SETS[k].prep(40)) await rest(2); } catch (e) { no = String(e && e.message || e); } give({ done: k, no }); }
  }
  const wants = (w, fork) => w.parts.filter(k => !w.D.sets[k].net && (!w.D.sets[k].fork || w.D.sets[k].fork === fork));      // (what one waits for: never a network)
  // a set's files and its making, a turn at a time; then (hang) sent to the card and drawn once unseen, and only then on show
  function* make(w, k) {
    const W = w.W, id = w.name + ':' + k, d = W.SETS[k], ms = () => Math.max(1, TURN.end - performance.now()); API.at = id + ' files'; while (w.due && w.due.has(k)) { yield LOAD_WAIT; API.at = id + ' files (its twin)'; }
    while (d.prep && !d.prep(ms())) { yield LOAD_WAIT; API.at = id + ' files'; }
    yield true; API.at = id + ' made'; const g = d.bits ? d.bits(K) : null; let s; if (g) { let r; while (!(r = g.next()).done) { yield true; API.at = id + ' made'; } s = r.value; } else s = d(K);
    s.group.visible = false; w.half.add(s); if (s.params) for (const p in s.params) if (W.S[k][p] === undefined) W.S[k][p] = s.params[p]; if (W.made) W.made(k, s);
    const up = s.update, X = W.S[k]; s.update = (S, t, dt) => { if (!w.broke) try { up.call(s, X, t, dt); } catch (e) { w.broke = e; } }; s.setAlpha(0); s.wing = w.name; return s;
  }
  function* hang(w, k, s) {
    const W = w.W, id = w.name + ':' + k; w.hangs = k; while (!LINKS.has(w.name, k)) { API.at = id + ' programs'; yield LOAD_WAIT; } w.hangs = ''; if (!W.root) GL.world.add(s.group); else if (!W.root.parent) GL.world.add(W.root); yield LOAD_REST;
    // (each shape it holds now goes with the wing, whichever it draws by then: the heart's whole net of cells, 6 MB, was sent, gave way to its few triangles from afar, and stayed for good at every visit)
    s.group.traverse(o => { if (o.geometry) w.sent.add(o.geometry); });
    const P = spares(s), mine = () => { for (const g of SEND.q) { g.wing = g.wing || w.name; if (!g.called) g.called = (g.bytes ? 'numbers of ' : 'a picture of ') + id; } for (const p of SEND.ask) p.wing = p.wing || w.name; };
    API.at = id + ' sent'; yield* spheres(s.group); yield* spheres(P); sound(s.group, id); yield true; for (const f of [() => sendLarge(s.group), () => picsOf(s.group), ...s.group.children.map(c => () => sendFind(c)), () => sendFind(s.group), () => { sendLarge(P); sendFind(P); }]) { try { f(); } finally { mine(); } yield true; }   // (where it throws half way, what it had asked for is still the wing's, and goes with it)
    if (LINKS.on) for (const p of SEND.ask.filter(p => p.wing === w.name)) { if (LINKS.spare(w.name, p.m)) { const i = SEND.ask.indexOf(p); if (i >= 0) SEND.ask.splice(i, 1); } yield true; } yield* sendAll(id); yield LOAD_REST;
    GL.sets[id] = s; SET_ORDER.push(id); wingLabels(id, s, W.S[k]); w.up[k] = s; w.half.delete(s); w.used = view.now; yield LOAD_REST; w.mb += weigh(s.group);
  }
  // how far each shape reaches: three.js works it out at a shape's first drawing, all in one go (12 ms and more of the brain's cut on a Quest 3). Here it is there by then, sixteen thousand corners a step
  function* spheres(root) {
    const L = [], D = { Uint16Array: 1 / 65535, Int16Array: 1 / 32767, Uint8Array: 1 / 255, Int8Array: 1 / 127 }; root.traverse(o => { const g = o.geometry, p = g && g.attributes.position; if (p && p.count > 2000 && !g.boundingSphere && p.isBufferAttribute && !L.includes(g)) L.push(g); });
    for (const g of L) {
      const p = g.attributes.position, a = p.array, w = p.itemSize, n = p.count, k = p.normalized ? D[a.constructor.name] : 1; if (!k || w < 3) continue; let x0 = Infinity, y0 = x0, z0 = x0, x1 = -x0, y1 = x1, z1 = x1, r = 0;
      for (let i = 0, e; i < n; i = e) { e = Math.min(n, i + 16384); for (let j = i * w; j < e * w; j += w) { const x = a[j], y = a[j + 1], z = a[j + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } yield true; }
      const x = (x0 + x1) / 2, y = (y0 + y1) / 2, z = (z0 + z1) / 2; for (let i = 0, e; i < n; i = e) { e = Math.min(n, i + 16384); for (let j = i * w; j < e * w; j += w) { const q = (a[j] - x) ** 2 + (a[j + 1] - y) ** 2 + (a[j + 2] - z) ** 2; if (q > r) r = q; } yield true; }
      if (!g.boundingSphere && isFinite(r)) g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x * k, y * k, z * k), Math.sqrt(r) * k);
    }
  }
  // (a set's `prime`: the shapes a thing of it takes in turn, one a stretch of the way. They go to the card ahead with it and leave with it: what hangs in its group is only the one of the moment)
  const spares = s => ({ traverse(f) { for (const g of s.prime || []) f({ geometry: g, material: [], userData: {} }); } });
  // (a material whose uniforms name one that is not there, { uX: undefined }: three.js would throw at it in every frame. Said once, and left out: the program reads nought)
  const SAID = new Set(); function sound(root, id) { root.traverse(o => { for (const m of [].concat(o.material || [], o.userData && Array.isArray(o.userData.alt) ? o.userData.alt : [])) if (m) for (const k in m.uniforms || {}) if (!m.uniforms[k]) { const t = `${id}: ${m.name || 'a material'} has nothing under ${k}`; if (!SAID.has(t)) { SAID.add(t); console.error(`${KEY}: ${t} (left out)`); } delete m.uniforms[k]; } }); }
  // its large lists of numbers go to the card in pieces of a quarter of a megabyte, since a picture is running beside them (the shared sendFind, which skips what is found here, sends each whole): its room first, by
  // three.js's own first sending with the numbers held back, then a part a time by its own updates of a range
  function sendLarge(root) {
    const has = Object.prototype.hasOwnProperty, PART = 2.5e5, one = (at, index) => {
      const b = at.data || at, L = b.array, put = () => (index ? sendIndex(at) : sendAttr(at)); if (SEND.seen.has(b) || !L || L.byteLength < 1.4 * PART || has.call(b, 'onUploadCallback') || b.updateRanges.length) return; SEND.seen.add(b);
      SEND.q.push(Object.assign((function* () {
        const gl = GL.renderer.getContext(), own = has.call(gl, 'bufferData'), was = gl.bufferData, k = L.BYTES_PER_ELEMENT, n = Math.floor(PART / k);
        gl.bufferData = (t, v, u) => was.call(gl, t, v && v.byteLength !== undefined ? v.byteLength : v, u); try { put(); } finally { if (own) gl.bufferData = was; else delete gl.bufferData; } yield 1e4;
        for (let i = 0; i < L.length; i += n) { const m = Math.min(n, L.length - i); b.addUpdateRange(i, m); b.needsUpdate = true; put(); yield k * m; }
      })(), { bytes: PART }));
    };
    root.traverse(o => { const g = o.geometry; if (!g || SEND.seen.has(g)) return; for (const k in g.attributes) one(g.attributes[k], false); if (g.index) one(g.index, true); });
  }
  // a picture as the shared sendPicture sends it, in strips; but its smaller copies, which that one has made all in one go at the end (26 ms of a large picture on a Quest 3), are drawn here from one size to the next, a
  // piece of a quarter of a million points a time (blitFramebuffer, which takes the mean of four, as the card's own way does). What a card does not draw into it makes itself, as ever.
  // An array's layer: drawn into a plain picture (via) and copied over from there. Drawn straight into the layer it stays empty on a Quest 3, without an error (headset-runs.md, part 160: every surface lost its grain further off)
  function* sendPic(t) {
    const im = t.isCubeTexture ? t.image[0] : t.image, w = im.width, h = im.height, deep = t.isCubeTexture ? 6 : im.depth || 1; if (typeof ImageBitmap !== 'undefined' && im instanceof ImageBitmap && !w) throw new Error(`the picture ${t.name || ''} was gone before it was on the card`);
    if (!t.generateMipmaps || t.isData3DTexture || w * h * deep < 2.6e5) return yield* sendPicture(t);
    const g = sendPicture(t), r = GL.renderer, gl = r.getContext(), S = r.state; try { for (let q, k = 0; !(q = g.next()).done; k++) { t.generateMipmaps = false; yield q.value; } } finally { t.generateMipmaps = true; }
    const x = CARD.pic(r, t), T = t.isCubeTexture ? gl.TEXTURE_CUBE_MAP : t.isDataArrayTexture ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, F = [gl.createFramebuffer(), gl.createFramebuffer()], many = T === gl.TEXTURE_2D_ARRAY; let fine = !!x && !(many && (t.format !== THREE.RGBAFormat || t.type !== THREE.UnsignedByteType)), n = 0, via = null;
    if (many && fine) { via = gl.createTexture(); S.activeTexture(gl.TEXTURE0); S.bindTexture(gl.TEXTURE_2D, via); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, t.colorSpace === THREE.SRGBColorSpace ? gl.SRGB8_ALPHA8 : gl.RGBA8, w, h); }
    const at = (to, f, l, z) => { S.bindFramebuffer(to, f); if (via && (l || to === gl.DRAW_FRAMEBUFFER)) gl.framebufferTexture2D(to, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, via, l); else if (many) gl.framebufferTextureLayer(to, gl.COLOR_ATTACHMENT0, x, l, z); else gl.framebufferTexture2D(to, gl.COLOR_ATTACHMENT0, t.isCubeTexture ? gl.TEXTURE_CUBE_MAP_POSITIVE_X + z : T, x, l); };
    const back = () => { S.bindFramebuffer(gl.READ_FRAMEBUFFER, null); r.setRenderTarget(r.getRenderTarget()); };
    try {
      for (let z = 0; z < deep && fine; z++) for (let l = 1; (w >> (l - 1)) > 1 || (h >> (l - 1)) > 1; l++) {
        const W0 = Math.max(1, w >> (l - 1)), H0 = Math.max(1, h >> (l - 1)), W1 = Math.max(1, w >> l), H1 = Math.max(1, h >> l), rows = Math.max(1, Math.floor(2.5e5 / W1));
        for (let y = 0; y < H1; y += rows) {
          const y1 = Math.min(H1, y + rows); at(gl.READ_FRAMEBUFFER, F[0], l - 1, z); at(gl.DRAW_FRAMEBUFFER, F[1], l, z);
          if (l === 1 && !y && !z && (t.type === THREE.FloatType || gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)) { fine = false; back(); break; }
          S.setScissorTest(false); gl.blitFramebuffer(0, Math.round(y * H0 / H1), W0, Math.round(y1 * H0 / H1), 0, y, W1, y1, gl.COLOR_BUFFER_BIT, gl.LINEAR);
          if (via) { S.bindFramebuffer(gl.READ_FRAMEBUFFER, F[1]); S.activeTexture(gl.TEXTURE0); S.bindTexture(T, x); gl.copyTexSubImage3D(T, l, 0, y, z, 0, y, W1, y1 - y); } back(); n += W1 * (y1 - y); if (n > 1.2e5) { yield 4 * n; n = 0; }
        }
        if (!fine) break;
      }
      if (!fine && x) { S.bindTexture(T, x); gl.generateMipmap(T); yield 1e6; }
    } finally { for (const f of F) gl.deleteFramebuffer(f); if (via) { S.unbindTexture(); gl.deleteTexture(via); } }
  }
  // a decoded picture that is on the card is let go of here: the browser keeps its points beside the card's (190 MB of them with two wings open) and only clears them up when it thinks of it, which on a headset is too late.
  // What stands in its place still says how large it is (a level reads that for its smaller copies). The slopes' pictures (.nrm) stay: the nucleus of The way down is worked out from them where there is no Worker
  const shut = t => { if (typeof ImageBitmap === 'undefined' || !t.image || /\.nrm$/.test(t.name || '')) return; const one = b => { if (!(b instanceof ImageBitmap)) return b; const o = { width: b.width, height: b.height, complete: false, sent: true }; b.close(); return o; }, im = t.image;
    if (Array.isArray(im) ? im.some(b => b instanceof ImageBitmap) : im instanceof ImageBitmap) t.image = Array.isArray(im) ? im.map(one) : one(im); };
  // (all that went to the card, by whatever way: looked over when something new has and nothing is on its way)
  // (soft: one after the other, half a millisecond a frame: sixteen at once are 10 ms of a headset's)
  let looked = 0, tired = [];
  function shutSent(all, soft) {
    const S = SEND.seen, P = GL.renderer.properties; if (all || (S.size !== looked && !SEND.q.length)) { looked = S.size; tired = []; for (const t of S) if (t && t.isTexture && t.image && (all || (t.version > 0 && P.get(t).__version === t.version))) tired.push(t); }
    if (!tired.length) return; const t0 = performance.now(); do { const t = tired.pop(); if (all || P.get(t).__version === t.version) shut(t); } while (tired.length && (!soft || performance.now() - t0 < .5)); STALLS.did('pictures let go of', t0);
  }
  const picNow = (t, wing) => { if (!SEND.seen.has(t)) { SEND.seen.add(t); const g = sendPic(t); g.called = 'a picture a level asked for'; g.wing = wing; SEND.q.push(g); t.userData.sending = g; } if (SEND.q.includes(t.userData.sending)) return false; delete t.userData.sending; return true; };
  function picsOf(root) {
    const one = v => { if (!v || !v.isTexture || SEND.seen.has(v)) return; if (v.version > 0 && v.image && !v.isRenderTargetTexture) { SEND.seen.add(v); const im = [].concat(v.image)[0], g = sendPic(v); g.called = `a picture of ${im.width} x ${im.height}`; SEND.q.push(g); } };
    root.traverse(o => { for (const m of [].concat(o.material || [], o.userData && Array.isArray(o.userData.alt) ? o.userData.alt : [])) if (m && m.isMaterial) { one(m.map); for (const k in m.uniforms || {}) one((m.uniforms[k] || 0).value); } for (const t of o.userData.pics || []) one(t); });   // (userData.pics: pictures a set puts into its numbers later, a finer one as the view narrows)
  }
  // one program asked for, as the load's own sendSome does it; but here two jobs may take from the one list (two wings, or a wing and what the story itself makes late), and one may find it empty after its rest
  function* askSome() { if (loadPaced() && TURN.end - performance.now() < PACE.ms - .8) { PACE.one = true; yield LOAD_REST; } const p = SEND.ask.shift(); if (p) { sendAsk(p); SEND.seen.add(p.m); SEND.draw.push(p); } PACE.one = !!SEND.ask.length; return !!p; }
  // everything of it to the card, and each program's first drawing where nobody sees it, one a frame (the load's own sendFirst draws nothing ahead on a page; here the picture is running)
  function* sendAll(id) {
    while (SEND.ask.length) { yield* askSome(); yield LOAD_REST; } while (SEND.q.length) yield LOAD_REST; const seen = new Set(), t0 = performance.now();
    while (SEND.draw.length) {
      API.at = id + ' drawn'; let i = SEND.draw.findIndex(p => sendReady(p.m)); if (i < 0) { if (performance.now() - t0 < 12000) { yield LOAD_WAIT; continue; } i = 0; }
      const { o, m } = SEND.draw.splice(i, 1)[0], g = o.geometry, q = CARD.prog(GL.renderer, m); if (q && seen.has(q)) continue; if (q) { seen.add(q); if (id.includes(':')) LINKS.met(id, m, q); } API.it = m.name; if (q && q.getUniforms) { API.it = 'places of ' + m.name; sendPlaces(q); yield LOAD_REST; API.it = 'first drawing of ' + m.name; } if (BODY.test) continue;
      const st = o.isPoints ? new THREE.Points(g, m) : o.isLineSegments ? new THREE.LineSegments(g, m) : o.isLine ? new THREE.Line(g, m) : new THREE.Mesh(g, m), a = g.drawRange.start, b = g.drawRange.count, c = g.instanceCount; st.frustumCulled = false; if (o.onBeforeRender) st.onBeforeRender = o.onBeforeRender; if (g.isInstancedBufferGeometry) g.instanceCount = 1; g.setDrawRange(0, 96);
      try { sendDraw(st); } catch (e) { console.warn(KEY + ': not drawn ahead', e); } finally { g.setDrawRange(a, b); if (g.isInstancedBufferGeometry) g.instanceCount = c; } yield LOAD_REST;
    }
  }
  // what a set holds of the card, in megabytes, about
  function weigh(root) { let b = 0; const seen = new Set(), one = t => { if (t && t.isTexture && !seen.has(t)) { seen.add(t); const im = Array.isArray(t.image) ? t.image[0] : t.image; if (im) b += (im.width || 1) * (im.height || 1) * (im.depth || 1) * (t.format === THREE.RedFormat ? 1 : 4) * 1.33; } }; root.traverse(o => { const g = o.geometry; if (g && !seen.has(g)) { seen.add(g); for (const k in g.attributes) { const a = g.attributes[k].data || g.attributes[k]; if (!seen.has(a)) { seen.add(a); b += a.array.byteLength; } } if (g.index) b += g.index.array.byteLength; } for (const m of [].concat(o.material || [])) { one(m.map); for (const k in m.uniforms || {}) one((m.uniforms[k] || 0).value); } for (const t of o.userData.pics || []) one(t); }); return b / 1e6; }
  // its program fetched and run, its files asked for
  function* begin(w) {
    API.at = w.name + ' fetched'; while (!w.make) { fetchIt(w); if (w.fail) return; yield LOAD_WAIT; }
    if (!w.W) { API.at = w.name + ' twin begun'; twinOf(w); yield LOAD_REST; PORTER.wake(); yield LOAD_REST; API.at = w.name + ' program'; { const g = w.make(givesTo(w)); let r; while (!(r = g.next()).done) { yield true; API.at = w.name + ' program'; } w.W = r.value; } yield true; API.at = w.name + ' files asked'; if (w.gifts) { for (const [n, v] of w.gifts) w.W.models.hand(n, v); w.gifts = null; } if (w.W.models) { w.W.models.sender = t => { w.sent.add(t); return picNow(t, w.name); }; w.W.models.asker = (o, m) => { w.sent.add(m); return askNow(o, m); }; w.W.models.lazyFX(true); w.W.models.open(w.D.files); } yield LOAD_REST; }
  }
  function* bring(w) {
    yield* begin(w); if (!w.W) return;
    // (while the card makes the programs of one level, the next is made)
    let up = null, next = null; for (;;) {
      if (up) { const r = up.j.next(); if (r.done) { up = null; continue; } if (r.value !== LOAD_WAIT) { yield r.value; continue; } }
      if (!next) { const n = ORDER.next([w], view, up ? up.k : ''); if (n) next = { k: n.set, s: null, j: make(w, n.set) }; else if (!up) return; }
      if (next && !next.s) { const r = next.j.next(); if (!r.done) { yield r.value; continue; } next.s = r.value; }
      if (next && !up) { up = { k: next.k, j: hang(w, next.k, next.s) }; next = null; continue; }
      yield LOAD_WAIT;
    }
  }
  // how long this frame's turn may be. In a headset: what is left of half a frame when the picture's own script is done (three fifths while the hand waits), 1 to 4 ms; less for a while after every frame that came late
  let own = 0, other = 3, ease = 1, idle = false; function turn(xr, waits, dark) {
    const S = STALLS; other += (Math.min(9, Math.max(0, S.js - own)) - other) * .1; own = 0; ease = S.late ? Math.max(.35, ease * .6) : Math.min(1, ease + .015); if (!xr) return dark ? 30 : waits ? 14 : 6; return dark ? 6 : Math.max(1, Math.min(4, (waits ? .6 : .5) * S.ms - other) * ease);
  }
  // which wing's programs the way there still waits for (sets/links.js): [wing, fork, networks too], or null
  // The wait for them has an end. The view stands till those of the whole way are there, but PATIENCE seconds at most; then it goes as far as the levels are up, and before the next one that is not it stands again, as long at
  // most (none is ever made while it moves: that would be seen). GO: which way, where it last stood, how long, and whether it may go
  const PATIENCE = 3, GO = { organ: '', fork: '', out: false, at: 0, t: 0, last: 0, free: false }, standAt = at => { GO.at = at; GO.t = 0; GO.free = false; };
  function wayOf(V, t, waits) { const out = V.goes > .25, d = Math.min(1, (t - GO.last) / 1000); GO.last = t; if (V.organ !== GO.organ || V.fork !== GO.fork || out !== GO.out || rest > .35) { GO.organ = V.organ; GO.fork = V.fork; GO.out = out; standAt(V.lw); } else if (waits && (GO.t += d) > PATIENCE && !LINKS.busy) GO.free = true; }   // (by the clock: a frame a program held up counts whole; and never in the middle of one)
  const stay = (now, g) => { if (GO.free && Math.abs(now - g) < .02 && Math.abs(GO.at - now) > .3) standAt(now); return !GO.free; };
  const NEED = ['', '', false, ''], need = (n, fork, net, set) => { NEED[0] = n; NEED[1] = fork; NEED[2] = net; NEED[3] = set || ''; return NEED; };
  function unmade(organ, fork, net, goal) {
    if (!LINKS.on) return null; const n = PLACE[organ]; if (n && !LINKS.ready(n, fork || '', net)) { const w = wing(n); for (const k in w.D.sets) { const s = w.D.sets[k]; if (goal < s.lw[0] && (!s.net || net) && (!s.fork || s.fork === fork)) return need(n, fork || '', net); } }
    if (goal > .25) for (const o of OUT) if (!LINKS.ready(o, '', net)) { const w = wing(o); for (const k in w.D.sets) if (goal > w.D.sets[k].lw[3] && (!w.D.sets[k].net || net)) return need(o, '', net); }
    return null;
  }
  // what a set of the story itself makes late, once its file is there (the brain in the skull, the organs in glass): sent to the card and drawn once unseen as a wing's sets are, and shown only then (API.send, API.sent). HOLDS: whose way waits for it
  const makes = new Map(), HOLDS = { brain: 'organs_brain' }; let ownJob = null; const owed = () => { for (const o of makes.values()) if (!o.done) return o; return null; };
  function* sendOwn(o) { API.at = o.name + ' sent'; sound(o.root, o.name); sendLarge(o.root); picsOf(o.root); sendFind(o.root); for (const L of [SEND.q, SEND.ask]) for (const g of L) { g.wing = g.wing || 'own'; if (L === SEND.q && !g.called) g.called = (g.bytes ? 'numbers of ' : 'a picture of ') + o.name; } yield* sendAll(o.name); o.done = true; }
  // of whose wing they are made while one looks: the organ pointed at or gone to last, then as the names stand
  let ahead = [], aheadOf = null; function turnsOf(first) { if (first === aheadOf) return ahead; aheadOf = first; const L = Object.keys(PLACE).sort((a, b) => NAMES.list.indexOf(a) - NAMES.list.indexOf(b)).map(o => PLACE[o]).concat(OUT.slice().reverse()); return ahead = first ? [first].concat(L.filter(n => n !== first)) : L; }
  // where the view is and where it goes (sets/order.js)
  const view = { lw: 0, goal: 0, organ: '', fork: '', from: '', fromFork: '', skip: false, net: false, hint: '', still: false, big: 0, now: 0, goes: 0, moves: false, turned: 0 };   // (now: milliseconds of frames, no one longer than a tenth of a second: by the wall's clock a wing on show would count as long unused after one long frame, or a headset put down for a minute; goes: where the ride ends, whatever holds it now; moves: the picture is under way, across or in; turned: when a hand last turned the figure)
  const miss = lw => { let n = 0, up = 0; for (const o of OUT) { const w = wing(o); for (const k of w.parts) { const s = w.D.sets[k]; if (s.net || lw >= s.lw[0] || lw <= s.lw[3]) continue; n++; if (w.up[k]) up++; } } return up === n ? 0 : Math.max(.01, Math.min(.99, (up + .5 * PACE.part) / n)); };
  // three.js lets a thing's numbers go only once it has drawn the thing: what was sent ahead and never shown would stay on the card for good. So all of them hang once more on a thing it knows, and go with that
  const buffersOf = (g, into) => { for (const k in g.attributes) into.add(g.attributes[k]); if (g.index) into.add(g.index); for (const l of g.userData.lists || []) into.add(l); };   // (lists: the corners a shape takes in turn; three.js gives back only the ones it has on)
  function shed(all) { if (!all.size) return; const g = new THREE.BufferGeometry(), m = new THREE.MeshBasicMaterial({ visible: false }), o = Object.assign(new THREE.Mesh(g, m), { frustumCulled: false }); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); all.add(g.attributes.position); sendDraw(o); let i = 0; for (const a of all) g.attributes['a' + i++] = a; g.dispose(); m.dispose(); }
  // (what a wing leaves is let go of a little each frame in a headset: all of a large one at once is 9 ms)
  const BIN = []; function empty(soft) { if (!BIN.length) return; const t0 = performance.now(); do BIN.shift()(); while (BIN.length && (!soft || performance.now() - t0 < .7)); STALLS.did('what a wing left, let go of', t0); }
  function forget(x) {
    const S = SEND.seen; if (x.isBufferGeometry) { for (const k in x.attributes) { S.delete(x.attributes[k].data || x.attributes[k]); S.delete(x.attributes[k]); } if (x.index) S.delete(x.index); } else if (x.isMaterial) { S.delete(CARD.prog(GL.renderer, x)); for (const t of ['', 'i', 's', 'is']) S.delete(x.uuid + t); } S.delete(x); BIN.push(() => { if (x.isTexture) shut(x); x.dispose(); });
  }
  const run = (w, q) => { if (!w.broke) try { w.W.drive(q); } catch (e) { w.broke = e; } };   // (what throws there would throw in every frame: seen to at the next step)
  // something of it went wrong: all of it is put away and said; the first time it is tried once more by itself, after that only when a person asks (again), and only then is it said (soon)
  function lose(w, e) { console.error(e); const m = String(e.message || e), n = (w.tries || 0) + 1; drop(w); w.tries = n; w.fail = m; w.soon = n < 2; clearTimeout(w.later); if (n < 2) w.later = setTimeout(() => { if (!LOAD.gone && w.fail === m) API.again(w.name); }, 2500); }
  // (a picture on its way that is not wanted any more: what it had made for the copying goes too)
  const quit = g => { if (g && g.return) try { g.return(); } catch (e) { /* in the middle of a strip */ } };
  function drop(w, soft) {
    if (w.apart) w.apart(); w.due = w.gifts = null; PORTER.drop(w.name); jobs.delete(w.name); for (const L of [SEND.q, SEND.ask, SEND.draw]) for (let i = L.length - 1; i >= 0; i--) if (L[i].wing === w.name) quit(L.splice(i, 1)[0]);   // (nothing of it goes to the card any more)
    w.broke = null; w.soon = false; if (!w.W) { w.fail = ''; return; }
    // (userData.alt too: a second look that waits has its program already, and three.js keeps every material with a program, and all it hangs on, until it is disposed: 48 MB of the liver at every visit)
    const keep = new Set(), all = new Set(), eat = (root, into) => root.traverse(o => { if (o.geometry) into.add(o.geometry); for (const t of o.userData.pics || []) into.add(t); for (const m of [].concat(o.material || [], o.userData.alt || [])) { into.add(m); if (m.map) into.add(m.map); for (const k in m.uniforms || {}) { const v = (m.uniforms[k] || 0).value; if (v && v.isTexture) into.add(v); } } }), ids = w.parts.map(k => w.name + ':' + k);
    for (const k of w.parts) if (w.up[k]) { eat(w.up[k].group, all); eat(spares(w.up[k]), all); } for (const s of w.half) { eat(s.group, all); eat(spares(s), all); if (s.group.parent) s.group.parent.remove(s.group); } w.half.clear(); for (const id of ids) { const s = GL.sets[id], i = SET_ORDER.indexOf(id); if (i >= 0) SET_ORDER.splice(i, 1); if (s && !w.W.root) GL.world.remove(s.group); delete GL.sets[id]; } if (w.W.root) { eat(w.W.root, all); GL.world.remove(w.W.root); } wingLabels(w.name); for (const x of w.sent) all.add(x); w.sent.clear();
    // (what is still used elsewhere stays: the whole scene is looked through for it, a branch a step)
    const o = w.W; for (const c of [...GL.scene.children, ...GL.world.children]) if (c !== GL.world) BIN.push(() => eat(c, keep));
    // (and nothing of it stays in the list of what has been sent: the numbers themselves hang on it)
    const had = new Set(), stay = new Set(), some = (list, n, f) => { const L = [...list], P = []; for (let i = 0; i < L.length; i += n) P.push(() => f(L.slice(i, i + n))); return P; };
    BIN.push(() => { for (const g of keep) if (g.isBufferGeometry) buffersOf(g, stay); }, ...some(all, 24, L => { for (const x of L) if (!keep.has(x)) { if (x.isBufferGeometry) buffersOf(x, had); forget(x); } }),
      () => { for (const a of stay) had.delete(a); BIN.push(...some(had, 48, L => shed(new Set(L))), () => { if (o.models) o.models.dispose(); }, () => { if (o.dispose) o.dispose(); }); });
    w.W = null; w.up = {}; w.size = Math.max(w.size || 0, w.mb); w.mb = 0; w.fail = ''; jobs.delete(w.name); if (!soft) empty();
  }
  // (the graphics card lost and given back, as in a headset after a long sleep: three.js sends everything once more, but a picture let go of has no bytes. The wings are put away and come anew, behind the dark; the trunk's own are read out of their files again)
  async function anew() {
    for (const w of list) if (w.W) drop(w); looked = 0; BODY.unmet = true; for (const id in GL.sets) if (GL.sets[id].again) GL.sets[id].again(); const all = new Set(), pic = t => { if (t && t.isTexture && t.image && t.image.sent) all.add(t); };
    GL.scene.traverse(o => { for (const m of [].concat(o.material || [], o.userData.alt || [])) { pic(m.map); for (const k in m.uniforms || {}) pic((m.uniforms[k] || 0).value); } for (const t of o.userData.pics || []) pic(t); });
    for (const t of all) try {
      const [n, k] = (t.name || '').split('/'), f = k ? MODELS.get(n) : null, at = f && f.head && f.head.images[k]; if (!at) { console.warn('inside: a picture that cannot be had again: ' + (t.name || t.uuid)); continue; }
      const ab = f.ab || await fetch(HOST.pkgUrl('inside', 'data/' + n + '.bin')).then(r => r.arrayBuffer()), z = new Uint8Array(ab, 0, 2), raw = z[0] === 0x1f && z[1] === 0x8b ? await new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : ab;
      const b = await createImageBitmap(new Blob([new Uint8Array(raw, f.base + at[0], at[1])], { type: at[2] }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); if (LOAD.gone) { b.close(); return; } t.image = b; t.needsUpdate = true; looked = 0;
    } catch (e) { console.warn('inside: a picture after the card was lost', e); }
  }
  const LINK = { now: null, soft: false, order: null, head: 0 }, eyes = new Float64Array(6);
  // how fast the head turns and moves (degrees a second; a hand's breadth a second counts as eight)
  function headOf(dt) { const e = GL.camera.matrixWorld.elements; let a = 0, b = 0; for (let i = 0; i < 3; i++) { a += (e[8 + i] - eyes[i]) ** 2; b += (e[12 + i] - eyes[3 + i]) ** 2; eyes[i] = e[8 + i]; eyes[3 + i] = e[12 + i]; } const v = (57.3 * Math.sqrt(a) + 80 * Math.sqrt(b)) / Math.max(dt, .004); return LINK.head += (Math.min(v, 200) - LINK.head) * (v > LINK.head ? .5 : .08); }
  const API = {
    anew, on, PLACE, OUT, view, BIG, get plan() { return plan; }, get work() { return !!plan && plan.rank < 10; },   // (work: something the view needs is still missing)
    // an organ pointed at, or whose name is: its wing is begun, before anybody asks for it
    fore(organ) { if (PLACE[organ]) view.hint = organ; },
    step(dt, xr, waits, dark) {
      let ms = turn(xr, waits, dark);
      const t0 = performance.now(), V = view, fast = Math.abs(V.lw - lwas) > .05 * dt; lwas = V.lw; for (const n in WING_LIST) wing(n); for (const w of list) if (w.W) { w.t += dt; if (w.broke) lose(w, w.broke); }
      rest = Math.abs(V.goal - V.lw) < 1e-3 && !V.skip ? rest + dt : 0; V.now += Math.min(dt, .1) * 1000; V.big = BIG[xr ? 'xr' : 'page']; V.still = rest > 1.2 && !BODY.test && !(navigator.connection && navigator.connection.saveData); if (V.organ) V.hint = ''; if (V.lw > -.6) for (const o of OUT) for (const k of wing(o).parts) if (ORDER.rank(wing(o), k, V) < 1.5) { wing(o).used = V.now; break; }
      plan = ORDER.next(list, V); PORTER.pace(!xr || waits || dark ? 0 : plan && plan.rank < 10 ? 2 : 1); PORTER.first(plan ? plan.w.name : '');
      // (first the graphics programs, in a headset: at once where the view waits for them, else one by one while one stands and looks)
      LINKS.on = xr && (!BODY.test || LINKS.force); if (LINKS.on) {
        wayOf(V, t0, waits); let n = waits && !V.skip && !V.moves && !GO.free ? unmade(V.organ, V.fork, V.net, V.goes) : null; if (!n && plan && plan.rank < 10 && (!V.moves || dark)) { const h = plan.w.hangs; if (h && !LINKS.has(plan.w.name, h)) n = need(plan.w.name, '', false, h); else if (!LINKS.has(plan.w.name, plan.set)) n = need(plan.w.name, '', false, plan.set); }
        headOf(dt); LINK.now = n; LINK.soft = rest > .35 && !waits && t0 - V.turned > 500 && V.lw > -1.05 && V.lw < .5; LINK.order = turnsOf(PLACE[V.hint || V.organ] || ''); if (LINKS.step(LINK)) return;
        const o = owed(); if (o && !n && (waits || LINK.soft)) { ownJob = ownJob || sendOwn(o); const was = PACE.ms; PACE.ms = ms; TURN.end = t0 + ms; try { if (SEND.q.length) sendTurn(5e5); else if (ownJob.next().done) ownJob = null; } catch (e) { console.error(e); o.done = true; ownJob = null; } finally { TURN.end = Infinity; PACE.ms = was; } STALLS.did(API.at + (API.it ? ': ' + API.it : ''), t0); API.it = ''; return; }
      }
      shutSent(false, xr && !dark); empty(xr && !dark); const w = plan && plan.w, old = ORDER.drop(list, V, w); if (old) { const t1 = performance.now(); drop(old, xr); STALLS.did(old.name + ' put away', t1); } if (!w) { stuck = 0; return; }
      // (in a headset nothing is made while the view moves, but what it needs within three tenfolds: ten seconds at the usual speed)
      if (xr && fast && !waits && !dark && plan.rank > 3) return;
      // (what nobody has asked for yet comes softly in a headset: every second frame, and one thing at a time)
      const soft = xr && !waits && !dark && plan.rank >= 25; if (soft && (idle = !idle)) return; if (soft) ms = Math.min(ms, BIG.soft);
      let job = jobs.get(w.name), r = null; if (!job) jobs.set(w.name, job = bring(w));
      // (something to the card first; then a piece of work, as long as the turn lasts)
      let whose = null; const was = PACE.ms; PACE.ms = ms; TURN.end = t0 + ms; try {
        if (SEND.q.length) { whose = on.get(SEND.q[0].wing); const n0 = SEND.q[0].called || (SEND.q[0].bytes ? 'numbers' : 'a picture'); sendTurn(soft ? 1 : xr && !dark ? 5e5 : waits ? 2e6 : 1e6); whose = null; STALLS.did(w.name + ' to the card: ' + n0, t0); if (soft) { TURN.end = 0; if (SEND.q.length) { own = performance.now() - t0; return; } } } do { const t1 = performance.now(); API.it = ''; r = job.next(); for (const g of SEND.q) if (!g.wing) g.wing = w.name; STALLS.did(API.it ? API.at + ': ' + API.it : API.at, t1); } while (!r.done && r.value === true && performance.now() < TURN.end); if (r.done) jobs.delete(w.name);
        // (no step forward for long is a fault, and said: a file that does not come in half a minute, anything else in ten seconds; a second try of its own, then a person's: again)
        const at = API.at + '|' + SEND.q.length + '|' + SEND.ask.length + '|' + SEND.draw.length; stuck = r.value === LOAD_WAIT && at === stood && !/programs/.test(at) ? stuck + Math.min((t0 - ago) / 1000, .1) : 0; stood = at; ago = t0; if (stuck > (/files|fetched/.test(API.at) ? 30 : 10)) { stuck = 0; throw new Error('it waits for ever at ' + API.at); }
      } catch (e) { lose(whose || w, e); } finally { TURN.end = Infinity; PACE.ms = was; }
      const d = own = performance.now() - t0; if (d > API.worst) API.worst = d; if (API.log) { API.log.push([d, API.at, r && (r.done ? 'done' : String(r.value)), API.it]); API.it = ''; }
    },
    // (log = [] first: what the turns since were spent on, by level and by stage: how many, their milliseconds, the longest)
    sum() { const by = {}; for (const [d, what] of API.log || []) { const o = by[what] || (by[what] = [0, 0, 0]); o[0]++; o[1] += d; o[2] = Math.max(o[2], d); } return Object.keys(by).map(k => `${k}: ${by[k][0]} turns, ${by[k][1].toFixed(0)} ms, longest ${by[k][2].toFixed(0)}`); },
    get slow() { return STALLS.slow; }, it: '',   // (the ten longest frames of each wing, with what ran in them: sets/stalls.js)
    picture: sendPic,   // (for test-wings.mjs)
    send(name, root) { if (!makes.has(name)) makes.set(name, { name, root, done: false }); }, sent(name) { const o = makes.get(name); return !LINKS.on || LATE_BAD.has(name) || !!(o && o.done); },
    *whole(n) { const w = wing(n); yield* begin(w); if (w.W) for (const k of w.parts) if (!w.up[k]) yield* hang(w, k, yield* make(w, k)); },   // (all of a wing, wherever the view is: for programs.mjs)
    drop(n) { const w = on.get(n); if (w) drop(w); },   // (put away as if for room: for the tests)
    worst: 0, log: null, at: '',   // (what a test reads: the longest turn, ms; with log a list, each turn: ms, what, how it ended)
    ready(organ, fork) { const n = PLACE[organ]; if (!n) return true; const w = on.get(n); return !!(w && w.W && wants(w, fork).every(k => w.up[k])); },
    // (Infinity: not a step yet, the programs of the way are still made)
    gate(r, lw, now) {
      if (HOLDS[r.organ] && lw < -.2 && !API.sent(HOLDS[r.organ])) return Infinity; let g = lw; if (now > .25) for (const o of OUT) { const w = wing(o); for (const k of w.parts) { const s = w.D.sets[k]; if (!s.net && !w.up[k] && now >= s.lw[0]) g = Math.max(g, s.lw[0]); } }
      const n = PLACE[r.organ]; if (n) { const w = wing(n); for (const k of wants(w, r.fork)) if (!w.up[k]) g = Math.max(g, w.D.sets[k].lw[0]); } return unmade(r.organ, r.fork, view.net, lw) && stay(now, g) ? Infinity : g;
    },
    wide(now) { let c = 99; for (const o of OUT) { const w = wing(o); for (const k of w.parts) { const s = w.D.sets[k]; if (!s.net && !w.up[k] && now <= s.lw[3] + .001) c = Math.min(c, s.lw[3]); } } return unmade('', '', view.net, view.goes) && stay(now, c) ? now : c; },
    // of the programs the way there waits for, how many are made: 0 where it waits for none, else .01 to .99
    making(end, lw) { const [, o, f] = end.split('.'), n = unmade(o || '', f || '', view.net, lw); return n ? Math.max(.01, Math.min(.99, LINKS.share(n[0], n[1], n[2]))) : 0; },
    busy(end, lw) { const [, o, f] = end.split('.'), n = PLACE[o]; if (!n || lw > .3) return miss(lw); const w = wing(n), L = wants(w, f || '').filter(k => lw < w.D.sets[k].lw[0] && lw > w.D.sets[k].lw[3]), up = L.filter(k => w.up[k]).length; return up === L.length ? 0 : Math.max(.01, Math.min(.99, (up + .5 * PACE.part) / L.length)); },
    // the wing that could not be had, of an organ, or ('') of the world outside: its name, or ''; again(name): once more
    failed(organ) { if (organ) { const w = on.get(PLACE[organ]); return w && w.fail && !w.soon ? w.name : ''; } for (const o of OUT) { const w = on.get(o); if (w && w.fail && !w.soon) return w.name; } return ''; }, again(n) { const w = on.get(n); if (w) { w.fail = ''; w.soon = false; w.asked = w.make ? 1 : 0; } },
    drive(S, V, dt) {
      for (const f of TRIP.view.lent) f(); TRIP.view.lent.clear();     // (TRIP.view.lent: what a set of a wing took of our own for one frame, the figures' light, is given back here before it takes it again; a set that is not asked any more, after a jump, could not)
      for (const w of on.values()) {
        if (!w.W) continue; const d = w.D; let any = false; if (d.place) { outdoors(w, S, V, dt); continue; } if (V.organ === d.organ) { w.who = V.who; w.past = false; } else if (V.organ && !WAYS[d.organ].opens) w.past = true; for (const k in w.up) { S[w.name + ':' + k + '_a'] = 0; const l = d.sets[k].lw; if (V.lw < l[0] && V.lw > l[3]) any = true; }
        if (!any || !w.who || w.past) continue; const M = mountOf(w.who, d.organ, w.M || (w.M = { at: [0, 0, 0], q: [0, 0, 0, 1], k: 1 })), O = TRIP.own, q = w.V || (w.V = { f: [0, 0, 0], q: [0, 0, 0, 1], lw: 0, t: 0, dt: 0, netOn: 0 });
        // (the view in the branch's own frame: metres from its SITE. On the way to another organ what is left behind goes on standing there while the body closes over it, as long as it is near.
        // past: the view is on another organ's own way by now. The chest and the belly stay open then, and the liver's cut stood at the spleen and the womb, 78,000 triangles of it, until one went back up. That way begins where the
        // view is widest between the two, wider than any level of the heart or the liver (test-tree.mjs), so nothing is seen to go; head, skull and arm shut by themselves: BODY.kind)
        for (let c = 0; c < 3; c++) _d[c] = (O.f[c] - M.at[c]) / M.k; if (V.organ !== d.organ && (!BODY.kind[w.who + (WAYS[d.organ].opens || 'open')] || Math.hypot(_d[0], _d[1], _d[2]) > 5 * Math.pow(10, O.lw))) continue; w.used = view.now; wayPath.back(M.q, _d, q.f); const [ax, ay, az, aw] = O.q, [bx, by, bz, bw] = M.q; q.q[0] = aw * bx + ax * bw + ay * bz - az * by; q.q[1] = aw * by - ax * bz + ay * bw + az * bx; q.q[2] = aw * bz + ax * by - ay * bx + az * bw; q.q[3] = aw * bw - ax * bx - ay * by - az * bz;
        q.lw = O.lw - Math.log10(M.k); q.who = w.who; q.organ = d.organ; q.fork = V.organ === d.organ ? V.fork : ''; q.look = V.look; q.net = V.net; q.nets = V.nets; q.tip = V.tip || 0; q.ar = !!V.ar; q.netOn = V.netOn; q.xr = V.xr; q.end = V.end; q.t = w.t; q.dt = dt; run(w, q); for (const k in w.up) S[w.name + ':' + k + '_a'] = w.W.on[k];
      }
    },
    dispose() { LINKS.dispose(); PORTER.end(); makes.clear(); ownJob = null;
      // (the files' numbers, 200 MB of them with two wings open, are garbage from now on, but the browser clears up when it likes: another story would open beside them. So they are handed to nobody, which gives their room back at once.
      // Only what hangs in our own sets: the shell's things, a body or a hand in the same scene, live on)
      const room = new Set(), give = a => { const b = a && a.buffer; if (b instanceof ArrayBuffer && b.byteLength > 65536 && b.transfer) room.add(b); }, shape = g => { for (const k in g.attributes) give((g.attributes[k].data || g.attributes[k]).array); if (g.index) give(g.index.array); }, pic = t => { if (t && t.isTexture && t.image) give(t.image.data); };
      for (const id in GL.sets) { const s = GL.sets[id]; for (const g of s.prime || []) shape(g); s.group.traverse(o => { if (o.geometry) shape(o.geometry); for (const m of [].concat(o.material || [], o.userData.alt || [])) { pic(m.map); for (const k in m.uniforms || {}) pic((m.uniforms[k] || 0).value); } for (const t of o.userData.pics || []) pic(t); }); }
      for (const w of on.values()) { clearTimeout(w.later); clearTimeout(w.watch); try { drop(w); } catch (e) { console.warn(e); } } empty();
      // (the story's dispose lets go what hangs in the scene. What went to the card by itself, ahead of its first drawing, three.js knows of no owner for: seven hundred lists of numbers, 20 MB, at every opening. All that is still in the list of what was sent goes here, and a second look that waits (userData.alt): its material hangs on no mesh, and three.js kept one a visit)
      const own = new Set(), rest = new Set(); for (const x of SEND.seen) if (x && (x.isBufferAttribute || x.isInterleavedBuffer)) own.add(x); else if (x && (x.isTexture || x.isMaterial)) rest.add(x); for (const id in GL.sets) for (const g of GL.sets[id].prime || []) { rest.add(g); buffersOf(g, own); } GL.scene.traverse(o => { if (o.isInstancedMesh || o.isBatchedMesh) rest.add(o); for (const m of [].concat(o.userData.alt || [])) if (m && m.isMaterial) rest.add(m); }); SEND.q.splice(0).forEach(quit); shutSent(true); for (const x of rest) x.dispose(); try { shed(own); } catch (e) { console.warn(e); } for (const h of [SEND.put, SEND.put2]) if (h) h.geometry.dispose(); Promise.resolve().then(() => { for (const b of room) try { if (!b.detached) b.transfer(0); } catch (e) { /* somebody else's: the browser sees to it */ } }); on.clear(); list.length = 0; jobs.clear(); },
  }, _d = [0, 0, 0];
  // (a place stands in the world as it is: the view is told in the world's own metres)
  function outdoors(w, S, V, dt) {
    const O = TRIP.own, q = w.V || (w.V = { f: O.f, q: O.q, lw: 0, t: 0, dt: 0, netOn: 0 }); let any = false; for (const k in w.up) { S[w.name + ':' + k + '_a'] = 0; const l = w.D.sets[k].lw; if (O.lw < l[0] && O.lw > l[3]) any = true; }
    if (w.W.root) w.W.root.visible = any; if (!any) return; w.used = view.now; q.f = O.f; q.q = O.q; q.lw = O.lw; q.look = V.look; q.net = V.net; q.nets = V.nets; q.netOn = V.netOn; q.xr = V.xr; q.ar = !!LOOK.o.ar; q.end = V.end; q.t = w.t; q.dt = dt; run(w, q); for (const k in w.up) S[w.name + ':' + k + '_a'] = w.W.on[k];
  }
  return API;
})();
// names a set shows between two widths, from the wider: [[its words' key (lbl.<key>, and lbl.<key>.is, what it is), where (the level's own units; or a function), from, to], ...]: { anchors, labels }
function tagsOf(TRIP) {
  return (L, list) => {
    const anchors = { origin: [0, 0, 0] }, v = new THREE.Vector3(), sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), has = k => Object.prototype.hasOwnProperty.call(TEXT.strings, k), labels = list.map(([k, at, a, b, minor], i) => { const id = 'n' + i, q = [0, 0, 0]; anchors[id] = () => { const p = typeof at === 'function' ? at() : at; v.set(p[0], p[1], p[2]).multiplyScalar(L.g.scale.x).applyQuaternion(L.g.quaternion).add(L.g.position); q[0] = v.x; q[1] = v.y; q[2] = v.z; return q; };
      return { text: () => (has('lbl.' + k + '.is') ? [T('lbl.' + k), T('lbl.' + k + '.is')] : [T('lbl.' + k)]), at: id, minor: !!minor, alpha: () => (L.on ? sm((a - L.lw) / .08) * sm((L.lw - b) / .08) : 0) }; });
    return { anchors, labels };
  };
}
// the names a wing's sets give (where our words, text.json, have them): made as the set comes, gone with it
function wingLabels(id, s, X) {
  if (!s) { for (let i = LBL.sets.length - 1; i >= 0; i--) if (LBL.sets[i].set.startsWith(id + ':')) { const L = LBL.sets[i]; if (typeof dropSprite === 'function' && L.sp) dropSprite(L); L.el.remove(); LBL.sets.splice(i, 1); } return; }
  for (const L of s.labels || []) { const fn = typeof L.text === 'function' ? L.text : null, [b, r] = fn ? fn() : L.text; if (!b || /^lbl\./.test(b)) continue; LBL.sets.push({ kind: 'set', el: labelEl(`<b>${esc(b)}</b>${sfxSpan(r || '')}`, L.cls), set: id, at: L.at, alpha: L.alpha ? () => L.alpha(X) : null, minor: !!L.minor, o: -1, fn, tx: fn ? b + '|' + r : '', none: false, cls: L.cls }); }
}
