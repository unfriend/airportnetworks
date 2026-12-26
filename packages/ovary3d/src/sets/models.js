// Reads the data files the model files make (tools/forms/models.mjs, 'OVA1'): data/<name>.bin. A helpers file, not a set.
//   SETS.<name>.prep = ms => MODELS.prep('<name>', ms);     the load waits for the file, a slice a step; several names in one word: 'atp mac'
//   MODELS.geo('atp', 'alpha', level = 0)    a mesh, for FX.solid({ geo }) (packed: aN, aCol, aBake; its box in userData.box)
//   MODELS.levels('atp', 'alpha')            how many levels it has, finest first
//   MODELS.arr('net', 'pos')                 a named array;   MODELS.meta('net')   its plain numbers and lists
//   MODELS.tex('mac', 'label', { repeat, srgb })   a picture as a texture (made once)
//   MODELS.when('page', () => ...)           what to do as soon as that file is here
//   MODELS.there('atp')   it is here    MODELS.done('atp')   it is here or cannot be had
//   MODELS.free('atp')                       lets the file's memory go once a set has what it needs
// The harness and the app get them the same way (pkgUrl). A file that cannot be had, asked twice, stops the load with a sentence.
const MODELS = (() => {
  const files = {}, geos = {}, texs = {}, TYPE = { u8: Uint8Array, s8: Int8Array, u16: Uint16Array, s16: Int16Array, u32: Uint32Array, f32: Float32Array };
  const ATTR = { position: [3, true], aN: [2, true], aCol: [4, true], aBake: [4, true], aKind: [4, false], aUv: [2, true] };
  // (in a Worker, sets/away.js, so it names nothing outside itself) a file fetched, asked for twice if need be, inflated, its head read, its pictures decoded: on the page's own thread the
  // copies this takes held the frames up for 20 to 70 ms a file
  const read = AWAY.clerk(async url => {
    const unzip = b => { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; };
    const ask = again => fetch(url).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(unzip).catch(e => (again ? ask(false) : Promise.reject(e)));
    const ab = await ask(true), d = new DataView(ab), u = new Uint8Array(ab, 0, 4); if (String.fromCharCode(...u) !== 'OVA1') throw new Error('not a model file');
    const n = d.getUint32(4, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 8, n))), base = Math.ceil((8 + n) / 4) * 4, pics = {};
    await Promise.all(Object.entries(head.images).map(([k, [o, len, mime]]) => createImageBitmap(new Blob([new Uint8Array(ab, base + o, len)], { type: mime }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(b => { pics[k] = b; })));
    return { head, base, ab, pics };
  });
  // what is to be done with a file the moment it is here, in the clerk mostly: the load then finds it done
  const then = {}; const when = (name, f) => { (then[name] = then[name] || []).push(f); };
  function get(name) {
    if (files[name]) return files[name];
    const f = files[name] = { ready: false, error: null };
    read(new URL(pkgUrl('data/' + name + '.bin'), document.baseURI).href).then(v => { if (files[name] !== f) { for (const k in v.pics) v.pics[k].close(); return; } Object.assign(f, v); f.ready = true; try { for (const g of then[name] || []) g(); } catch (e) { f.error = e; } }, e => { f.error = new Error(`the models of '${name}' could not be read: ${e.message}`); });
    return f;
  }
  // true once every named file is here (geometries are made as they are asked for; ms: how long the light's own pictures may be worked on, FX.prep)
  function prep(names, ms) { let all = true; for (const n of names.split(' ')) { const f = get(n); if (f.error) throw f.error; if (!f.ready) all = false; } return all && (typeof FX === 'undefined' || FX.prep(ms)); }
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
  return { get, when, prep, there: n => !!(files[n] && files[n].ready), done: n => !!(files[n] && (files[n].ready || files[n].error)), geo, tex, levels: (n, m) => (file(n).head.meshes[m] || []).length, names: n => Object.keys(file(n).head.meshes), has: (n, m) => !!file(n).head.meshes[m], arr: (n, a) => { const f = file(n), v = f.head.arrays[a]; if (!v) throw new Error(`MODELS: ${n} has no array ${a}`); return view(f, v); }, meta: n => file(n).head.meta, free: n => { const f = files[n]; if (f) f.ab = null; },
    dispose() { for (const k in texs) { const b = texs[k].image; texs[k].dispose(); if (b && b.close) b.close(); delete texs[k]; } for (const k in geos) { geos[k].dispose(); delete geos[k]; } for (const k in files) delete files[k]; } };
})();
if (typeof module !== 'undefined') module.exports = { MODELS };
