// What the molecules' sets share (mol_gene.js, mol_fibre.js, and the nose's nv_flu.js): the reader of their own model files (FUT1, as MODELS reads it: a wing's MODELS knows only its giver's), and the one
// solid stuff everything of theirs but the letters and the beads is made of, so that all of it is one graphics program.
const MOL = (() => {
  const files = {}, geos = {}, TYPE = { u8: Uint8Array, s8: Int8Array, u16: Uint16Array, s16: Int16Array, u32: Uint32Array, f32: Float32Array }, ATTR = { position: [3, true], aN: [2, true], aCol: [4, true], aBake: [4, true] };
  function open(name) {
    if (files[name]) return files[name]; const f = files[name] = { ready: false, error: null }, ask = () => fetch(HOST.pkgUrl('inside', 'data/' + name + '.bin')).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); });
    ask().catch(ask).then(b => { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; })
      .then(ab => { const n = new DataView(ab).getUint32(4, true); f.head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 8, n))); f.base = Math.ceil((8 + n) / 4) * 4; f.ab = ab; f.ready = true; }).catch(e => { f.error = new Error(`the molecules of '${name}' could not be read: ${e.message}`); });
    return f;
  }
  const prep = name => { const f = open(name); if (f.error) throw f.error; return f.ready; }, view = (f, [o, len, t]) => new TYPE[t](f.ab, f.base + o, len), arr = (name, k) => view(files[name], files[name].head.arrays[k]), meta = name => files[name].head.meta;
  const levels = (name, mesh) => files[name].head.meshes[mesh].length;
  function geo(name, mesh, level = 0) {
    const k = name + '/' + mesh + '/' + level; if (geos[k]) return geos[k]; const f = files[name], l = f.head.meshes[mesh][level], g = geos[k] = new THREE.BufferGeometry();
    for (const a in l.arrays) { const v = view(f, l.arrays[a]); if (a === 'index') g.setIndex(new THREE.BufferAttribute(v, 1)); else if (ATTR[a]) g.setAttribute(a, new THREE.BufferAttribute(v, ATTR[a][0], ATTR[a][1])); }
    g.userData = { box: l.box, thickMax: 1, tris: l.tris }; g.name = k; return g;
  }
  // how a thing of theirs takes its depth from the giver's light: it hangs in that story's root
  const NIGH = 'c1.z = uNigh * (c1.z + c1.w) - c1.w;';
  // (a corner's direction that already looks away from you, on a coarse skin's edge, would mirror the sky like glass)
  const FACE = 'm.n = normalize(m.n + max(0.0, 0.25 - dot(m.n, V)) * V);';
  // copies of one model in the one stuff. iTint's fourth: how far it has sunk back into the dark (0 not at all)
  const HEAD = 'varying highp float vSink;', MOVE = 'vSink = tint.a; tint.a = 1.0; on = at.w > 0.0 ? 1.0 : 0.0;', BODY = FACE + 'm.open *= 1.0 - 0.55 * vSink; m.sun *= 1.0 - 0.80 * vSink; m.col *= 1.0 - 0.45 * vSink;';
  function crowd(set, geo, n, o = {}) {
    const g = FX.inst(geo, n); g.userData = geo.userData; const e = new THREE.Mesh(g, FX.solid(set, Object.assign({ geo: g, rough: .6, coat: .06, thin: .25, wrap: .25, near: .78, head: HEAD, move: MOVE, body: BODY }, o))); e.frustumCulled = false; e.at = { iPos: g.attributes.iPos.array, iQuat: g.attributes.iQuat.array, iTint: g.attributes.iTint.array };
    e.sent = n => { g.instanceCount = n; e.visible = n > 0; for (const k of ['iPos', 'iQuat', 'iTint']) g.attributes[k].needsUpdate = true; return e; }; return e;
  }
  // where a name hangs on them (src/ways/liver.js, sets/tags.js): spot(name, v) is its place in the world
  const spots = (g, P) => (k, v) => { g.updateWorldMatrix(true, false); return v.set(P[k][0], P[k][1], P[k][2]).applyMatrix4(g.matrixWorld); };
  return { open, prep, arr, meta, geo, levels, crowd, NIGH, FACE, spots };
})();
