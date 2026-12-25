// Reads the data files the model files make (src/models/lib.mjs, 'FUT1'): data/<name>.bin. A helpers file, not a set.
//   SETS.<name>.prep = ms => MODELS.prep('<name>', ms);     the load waits for the file, a slice a step; several names in one word: 'atp mac'
//   MODELS.geo('atp', 'alpha', level = 0)    a mesh, for FX.solid({ geo }) (packed: aN, aCol, aBake; its box in userData.box)
//   MODELS.levels('atp', 'alpha')            how many levels it has, finest first
//   MODELS.arr('net', 'pos')                 a named array;   MODELS.meta('net')   its plain numbers and lists
//   MODELS.tex('mac', 'label', { repeat, srgb })   a picture as a texture (made once)
//   MODELS.free('atp')                       lets the file's memory go once a set has what it needs
// The harness and the app get them the same way (pkgUrl). A file that cannot be had, asked twice, stops the load with a sentence.
//   MODELS.away('dna/hall', make)            make, a generator that works something out for a set's prep and returns it: the same generator, but
//                                            in the app a twin of this program in a Worker has done the work and it only hands it over (below)
//   MODELS.send(texture, renderer)           a texture to the graphics card, for a prep: true once it is there (the app: a strip a frame)
//   MODELS.ask(object, material)             its program asked for, for a prep that draws with it: true once it can draw at once
// For the app's load (engine/e2_scene.js, engine/e7_app.js, "turns"): open() asks for every file at once and has a Worker fetch, inflate and read
// them and decode their pictures; twins(text, ..) starts the twins, one a step; due(set): whether a set's prep would still wait for one of them.
const MODELS = (() => {
  const files = {}, geos = {}, texs = {}, TYPE = { u8: Uint8Array, s8: Int8Array, u16: Uint16Array, s16: Int16Array, u32: Uint32Array, f32: Float32Array };
  const ATTR = { position: [3, true], aN: [2, true], aCol: [4, true], aBake: [4, true], aKind: [4, false], aUv: [2, true] };
  const unzip = b => { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; };
  function get(name) {
    if (files[name]) return files[name];
    return byHand(name, files[name] = { ready: false, error: null });
  }
  function byHand(name, f) {
    const ask = again => fetch(pkgUrl('data/' + name + '.bin')).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(unzip).catch(e => (again ? ask(false) : Promise.reject(e)));
    ask(true).then(ab => {
      const d = new DataView(ab), u = new Uint8Array(ab, 0, 4); if (String.fromCharCode(...u) !== 'FUT1') throw new Error('not a model file');
      const n = d.getUint32(4, true); f.head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 8, n))); f.base = Math.ceil((8 + n) / 4) * 4; f.ab = ab; f.pics = {};
      return Promise.all(Object.entries(AW.give && !AW.pics.includes(name) ? {} : f.head.images).map(([k, [o, len, mime]]) => createImageBitmap(new Blob([new Uint8Array(ab, f.base + o, len)], { type: mime }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(b => { f.pics[k] = b; })));
    }).then(() => { f.ready = true; }, e => { f.error = new Error(`the models of '${name}' could not be read: ${e.message}`); });
    return f;
  }
  // true once every named file is here (ms is not needed: nothing is worked out in it; geometries are made as they are asked for)
  function prep(names) { let all = true; for (const n of names.split(' ')) { const f = get(n); if (f.error) throw f.error; if (!f.ready) all = false; } return all && (AW.fx || typeof FX === 'undefined' || FX.prep()); }
  const file = n => { const f = files[n]; if (!f || !f.ready) throw new Error(`MODELS: '${n}' is not read yet (SETS.<name>.prep)`); return f; };
  const view = (f, [o, len, t]) => new TYPE[t](f.ab, f.base + o, len);
  function geo(n, mesh, level = 0) {
    const f = file(n), L = f.head.meshes[mesh]; if (!L) throw new Error(`MODELS: ${n} has no mesh ${mesh} (${Object.keys(f.head.meshes).join(', ')})`);
    const i = Math.min(level, L.length - 1), k = n + '/' + mesh + '/' + i; if (geos[k]) return geos[k];
    const l = L[i], g = geos[k] = new THREE.BufferGeometry(), [a, b] = l.box; g.name = k;
    for (const at in l.arrays) { const v = view(f, l.arrays[at]); if (at === 'index') g.setIndex(new THREE.BufferAttribute(v, 1)); else if (ATTR[at]) g.setAttribute(at, new THREE.BufferAttribute(v, ATTR[at][0], ATTR[at][1] && !(v instanceof Float32Array))); }
    g.userData = { box: l.box, thickMax: l.thickMax, tris: l.tris };
    g.boundingBox = new THREE.Box3(new THREE.Vector3(...a), new THREE.Vector3(a[0] + b[0], a[1] + b[1], a[2] + b[2])); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
    return g;
  }
  function tex(n, name, o = {}) {
    const k = n + '/' + name; if (texs[k]) return texs[k];
    const b = file(n).pics[name]; if (!b) throw new Error(`MODELS: ${n} has no picture ${name}`);
    const t = texs[k] = new THREE.Texture(b); t.flipY = false; t.wrapS = t.wrapT = o.repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.name = k;
    return t;
  }

  // ---- off the page's thread (engine/e7_app.js, "turns"): a function's own text run in a Worker, or a twin of the whole program up to here
  const AW = { crew: new Set(), got: new Map(), no: {}, due: new Map(), fx: false, give: null, pics: [], made: new Map(), sender: null, asker: null };
  // before: what the Worker's program begins with. work(arg, give, hear): its text may name nothing outside itself; got(what it gives); lost(why):
  // it could not begin, failed, or has not been heard of for 20 s (it says every 2 s that it lives). Returns what tells it something, or null
  function worker(before, work, arg, got, lost) {
    if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return null;
    let w = null, url = '', t = 0, quiet = 0;
    const end = () => { clearTimeout(t); AW.crew.delete(end); if (w) w.terminate(); w = null; if (url) URL.revokeObjectURL(url); url = ''; }, fail = why => { if (AW.crew.has(end)) { end(); lost(why); } };
    const look = () => { if (++quiet > 3) fail('it went silent'); else t = setTimeout(look, 5000); };   // (looks, not one long wait: a page put to sleep wakes with its timers due and the Worker's words still on their way)
    try {
      url = URL.createObjectURL(new Blob([`postMessage(0); setInterval(() => postMessage(0), 2000);\n`, ...before, `\nPromise.resolve().then(() => (${work})(${JSON.stringify(arg)}, (v, own) => postMessage([v], own || []), f => { onmessage = e => f(e.data); })).catch(e => postMessage(String(e && e.message || e)));`], { type: 'text/javascript' }));
      w = new Worker(url);
    } catch (e) { if (url) URL.revokeObjectURL(url); return null; }
    AW.crew.add(end); t = setTimeout(look, 5000);
    w.onmessage = e => { const m = e.data; if (!AW.crew.has(end)) return; quiet = 0; if (Array.isArray(m)) got(m[0], end); else if (m !== 0) fail(m); };
    w.onerror = e => { if (e && e.preventDefault) e.preventDefault(); fail(e && e.message || 'an error'); }; w.onmessageerror = () => fail('a message it could not read');
    return v => { if (w) w.postMessage(v); };
  }
  // (in the Worker) each file as soon as it is there: { name, ab, head, base, pics } or { name, err }
  async function reader(list, give) {
    await Promise.all(list.map(async ([name, url]) => {
      try {
        const ask = async () => { const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); };
        let ab = await ask().catch(ask); const z = new Uint8Array(ab, 0, 2); if (z[0] === 0x1f && z[1] === 0x8b) ab = await new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
        const d = new DataView(ab), n = d.getUint32(4, true); if (d.getUint32(0, true) !== 0x31545546) throw new Error('not a model file');
        const head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 8, n))), base = Math.ceil((8 + n) / 4) * 4, pics = {};
        await Promise.all(Object.entries(head.images).map(async ([k, [o, len, mime]]) => { pics[k] = await createImageBitmap(new Blob([new Uint8Array(ab, base + o, len)], { type: mime }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }));
        give({ name, ab, head, base, pics }, [ab, ...Object.values(pics)]);
      } catch (e) { give({ name, err: String(e && e.message || e) }); }
    }));
  }
  const whole = f => new URL(pkgUrl(f), location.href).href;   // (a Worker made from text has no folder of its own)
  // every file at once; where there is no Worker, or its work failed, the page reads them itself, as it would without this
  function open(names) {
    const left = new Set(names.filter(n => !files[n])), here = () => { for (const n of left) byHand(n, files[n]); left.clear(); }; for (const n of left) files[n] = { ready: false, error: null };
    if (!worker([], reader, [...left].map(n => [n, whole('data/' + n + '.bin')]), (v, end) => {
      const f = files[v.name]; if (!left.delete(v.name) || !f) return; if (v.err) byHand(v.name, f); else { f.ab = v.ab; f.head = v.head; f.base = v.base; f.pics = v.pics; f.ready = true; } if (!left.size) end();
    }, here)) here();
  }
  // what a twin sends of what it made: plain numbers, lists and typed arrays as they are (a copy: it may need its own again), three.js's
  // geometries, textures, vectors and the like by their numbers. A function among them: it cannot be sent, and the page makes the thing itself
  const PLAIN = ['wrapS', 'wrapT', 'wrapR', 'minFilter', 'magFilter', 'anisotropy', 'format', 'type', 'generateMipmaps', 'premultiplyAlpha', 'flipY', 'unpackAlignment', 'colorSpace', 'name'];
  function pack(v, own, seen = new Map()) {
    if (v === null || typeof v !== 'object') { if (typeof v === 'function') throw new Error('a function'); return v; }
    if (seen.has(v)) return seen.get(v); const put = o => { seen.set(v, o); return o; }, on = x => pack(x, own, seen);
    if (ArrayBuffer.isView(v)) { const c = v.slice(); own.push(c.buffer); return put(c); }
    if (Array.isArray(v)) { const o = [], more = Object.keys(v).filter(k => !/^\d+$/.test(k)), box = put(more.length ? { _: 'list', v: o, and: {} } : o); for (const x of v) o.push(on(x)); for (const k of more) box.and[k] = on(v[k]); return box; }
    if (v instanceof Map || v instanceof Set) return put({ _: v instanceof Map ? 'Map' : 'Set', v: [...v].map(on) });
    if (v.isBufferGeometry) { const o = put({ _: 'geo', at: {}, box: null }); o.name = v.name; o.user = on(v.userData); o.inst = v.isInstancedBufferGeometry ? v.instanceCount : -1; if (v.index) o.ix = on(v.index); for (const k in v.attributes) o.at[k] = on(v.attributes[k]); o.box = on(v.boundingBox); o.ball = on(v.boundingSphere); o.from = v.drawRange.start; o.count = v.drawRange.count === Infinity ? -1 : v.drawRange.count; if (v.groups.length) throw new Error('groups'); return o; }
    if (v.isBufferAttribute) return put({ _: 'at', v: on(v.array), n: v.itemSize, norm: v.normalized, per: v.isInstancedBufferAttribute ? v.meshPerAttribute : 0 });
    if (v.isTexture) {
      const o = put({ _: v.isCubeTexture ? 'CubeTexture' : v.isData3DTexture ? 'Data3DTexture' : v.isDataArrayTexture ? 'DataArrayTexture' : v.isDataTexture ? 'DataTexture' : '' }); if (!o._) throw new Error('a picture');
      for (const k of PLAIN) o[k] = v[k]; const im = i => on(i.isTexture ? i : { data: i.data, width: i.width, height: i.height, depth: i.depth }); o.im = Array.isArray(v.image) ? v.image.map(im) : im(v.image); o.mips = v.mipmaps.map(m => (Array.isArray(m.image) ? { image: m.image.map(im) } : im(m))); return o;
    }
    if (v.toArray && v.constructor !== Object) { const k = ['Vector2', 'Vector3', 'Vector4', 'Quaternion', 'Color', 'Matrix3', 'Matrix4', 'Euler'].find(k => v.constructor === THREE[k]); if (k) return put({ _: k, v: v.toArray() }); }
    if (v.isBox3) return put({ _: 'Box3', a: v.min.toArray(), b: v.max.toArray() }); if (v.isSphere) return put({ _: 'Sphere', a: v.center.toArray(), r: v.radius });
    if (v.constructor !== Object) throw new Error('a ' + (v.constructor && v.constructor.name)); const o = put({}); for (const k in v) o[k] = on(v[k]); return o;
  }
  function unpack(o, seen = new Map()) {
    if (o === null || typeof o !== 'object' || ArrayBuffer.isView(o)) return o; if (seen.has(o)) return seen.get(o);
    const put = v => { seen.set(o, v); return v; }, off = x => unpack(x, seen), T = THREE;
    if (Array.isArray(o)) { put(o); for (let i = 0; i < o.length; i++) if (typeof o[i] === 'object') o[i] = off(o[i]); return o; }
    switch (o._) {
      case undefined: put(o); for (const k in o) if (typeof o[k] === 'object') o[k] = off(o[k]); return o;
      case 'list': { const v = put(off(o.v)); for (const k in o.and) v[k] = off(o.and[k]); return v; }
      case 'Map': return put(new Map(o.v.map(off))); case 'Set': return put(new Set(o.v.map(off)));
      case 'geo': { const g = put(o.inst < 0 ? new T.BufferGeometry() : new T.InstancedBufferGeometry()); if (o.inst >= 0) g.instanceCount = o.inst; g.name = o.name; g.userData = off(o.user); if (o.ix) g.setIndex(off(o.ix)); for (const k in o.at) g.setAttribute(k, off(o.at[k])); g.boundingBox = off(o.box); g.boundingSphere = off(o.ball); g.setDrawRange(o.from, o.count < 0 ? Infinity : o.count); return g; }
      case 'at': return put(o.per ? new T.InstancedBufferAttribute(o.v, o.n, o.norm, o.per) : new T.BufferAttribute(o.v, o.n, o.norm));
      case 'Box3': return put(new T.Box3(new T.Vector3(...o.a), new T.Vector3(...o.b))); case 'Sphere': return put(new T.Sphere(new T.Vector3(...o.a), o.r));
      case 'CubeTexture': case 'DataTexture': case 'DataArrayTexture': case 'Data3DTexture': {
        const im = off(o.im), t = put(o._ === 'CubeTexture' ? new T.CubeTexture(im) : new T[o._](im.data, im.width, im.height, im.depth)); for (const k of PLAIN) t[k] = o[k]; t.mipmaps = off(o.mips); t.needsUpdate = true; return t;
      }
      default: { const v = put(new T[o._]()); v.fromArray(o.v); return v; }
    }
  }
  function away(name, make) {
    return function* () {
      if (AW.give) { if (!AW.made.has(name)) { const v = yield* make(); AW.made.set(name, v); AW.give(name, v); } return AW.made.get(name); }
      if (AW.got.has(name)) { const v = AW.got.get(name); AW.got.delete(name); return unpack(v); } return yield* make();
    };
  }
  // the twins: this program's own text up to the end of the sets (a list of its pieces), run in Workers. jobs: [[set, ...], ...], each list one
  // twin's work from beginning to end, the most wanted first; 'fx' is the light's two pictures. Each set's prep is gone through there, and what
  // it makes with away() comes back; then the set is no longer due. A twin that fails: its sets are made here, as without it
  async function twin(A, give, hear) {
    self.window = self; self.matchMedia = () => ({ matches: false, addEventListener() {} }); self.document = { createElement: t => (t === 'canvas' ? new OffscreenCanvas(1, 1) : {}), documentElement: {}, addEventListener() {} };
    const jobs = []; let on = null, t = 0; hear(j => { jobs.push(j); if (on) on(); });
    importScripts(...A.three); const { SETS, MODELS, FX } = STORY({ pkgUrl: (k, f) => A.base + f + (A.tag[f] || ''), register() {} }), rest = ms => new Promise(r => { t = setTimeout(r, ms); });
    let env = false; const light = () => { if (!env) { env = true; give({ done: 'env' }); } };   // (this story's light is worked out in the shaders: no picture of it to hand over)
    MODELS.beTwin(A.pics, (name, v) => { const own = []; let p = null, no = ''; try { p = MODELS.pack(v, own); } catch (e) { no = String(e.message || e); } give(no ? { name, no } : { name, v: p }, no ? [] : own); });
    give({ here: 1 });
    for (;;) {
      if (!jobs.length) { await new Promise(r => { on = r; }); on = null; continue; }
      const sets = jobs.shift();
      for (const k of sets) { try { while (!(k === 'fx' ? FX.prep() : SETS[k].prep(40))) { if (k === 'fx') light(); await rest(2); } if (k === 'fx') { light(); MODELS.gift('fx/grain', FX.u.uGrain.value); } give({ done: k }); } catch (e) { give({ done: k, no: String(e && e.message || e) }); } }
      give({ free: 1 });
    }
  }
  // pics: the files whose pictures a set's prep looks into (they are not decoded again for the others)
  function* twins(text, jobs, n, pics = []) {
    const queue = jobs.slice(), arg = { three: [...document.scripts].map(s => s.src).filter(s => /\/three[\w.-]*\.js/.test(s)), base: '', tag: {}, pics }, at = pkgUrl('data/net.bin').indexOf('data/net.bin'); arg.base = new URL(pkgUrl('data/net.bin').slice(0, at), location.href).href;
    const all = (typeof pkgMeta === 'function' && pkgMeta() && pkgMeta().files) || {}; for (const f in all) arg.tag[f] = pkgUrl(f).split(f)[1] || '';
    for (const j of jobs) for (const k of j) { AW.due.set(k, true); if (k === 'fx') AW.due.set('env', true); }
    const gone = j => { for (const k of j) { AW.due.delete(k); if (k === 'fx') AW.due.delete('env'); } };
    for (let i = 0; i < n; i++) {
      let mine = null; const next = () => { mine = queue.shift() || null; if (mine) tell(mine); else end(); }; let end = () => {};
      const tell = worker(text, twin, arg, (v, stop) => {
        end = stop; if (MODELS.log) MODELS.log.push([Math.round(performance.now()), i, v.here ? 'here' : v.free ? 'free' : v.done ? 'done ' + v.done : 'got ' + v.name]); if (v.here || v.free) next(); else if (v.done) { AW.due.delete(v.done); if (v.no) AW.no[v.done] = v.no; } else if (v.no) AW.no[v.name] = v.no; else { if (v.name.startsWith('fx/')) FX.u[v.name === 'fx/env' ? 'uEnv' : 'uGrain'].value = unpack(v.v); else AW.got.set(v.name, v.v); }
      }, why => { console.warn(KEY + ': a twin was lost (' + why + '); its work is done on the page'); gone(mine || []); if (!--on) queue.splice(0).forEach(gone); });
      if (tell) on++; yield;
    }
    if (!on) AW.due.clear();
  }
  let on = 0;
  const due = k => AW.due.has(k);

  return { open, twins, get twin() { return !!AW.give; }, refused: AW.no, due, away, pack, unpack, end: () => { for (const f of [...AW.crew]) f(); AW.got.clear(); AW.due.clear(); }, beTwin: (pics, give) => { AW.pics = pics; AW.give = give; AW.fx = true; }, gift: (name, v) => AW.give(name, v),
    lazyFX: v => { AW.fx = v; }, set sender(f) { AW.sender = f; }, set asker(f) { AW.asker = f; }, ask: (o, m) => !AW.asker || AW.asker(o, m), send: (t, r) => { if (!t) return true; if (AW.sender) return AW.sender(t); r.initTexture(t); return true; },
    get, prep, geo, tex, levels: (n, m) => (file(n).head.meshes[m] || []).length, names: n => Object.keys(file(n).head.meshes), has: (n, m) => !!file(n).head.meshes[m], arr: (n, a) => { const f = file(n), v = f.head.arrays[a]; if (!v) throw new Error(`MODELS: ${n} has no array ${a}`); return view(f, v); }, meta: n => file(n).head.meta, free: n => { const f = files[n]; if (f) f.ab = null; },
    dispose() { MODELS.end(); for (const k in texs) { const b = texs[k].image; texs[k].dispose(); if (b && b.close) b.close(); delete texs[k]; } for (const k in geos) { geos[k].dispose(); delete geos[k]; } for (const k in files) delete files[k]; } };
})();
if (typeof module !== 'undefined') module.exports = { MODELS };
