// The story's models (FORMS): reads data/<file>.bin (written by tools/forms/run.mjs, the format in tools/forms/pack.mjs) and
// hands out geometries, crowds, pictures and numbers. A helpers file, not a set.
//   FORMS.load(files) -> done()      fetch them all at once; call done() each load step until it says true (10 ms a call)
//   FORMS.geo(name, level = 0)       a mesh's geometry, finest first (a crowd's name: its copies on it); userData: box, thickMax, tris, leave
//   FORMS.crowd(name)  FORMS.tex(name) (its slopes: name + '.nrm')  FORMS.anchor(name)  FORMS.stats(name)
//   FORMS.figure(name, level => material) -> Group     all levels of one model; g.at(Z, px) shows the one its size asks for
//   FORMS.swarm(name, level => material, px0) -> Group a crowd, each copy at the level its own size asks for; g.at(Z)
//   FORMS.trim(mesh, Z)              draws only the clusters that have not left yet (a mesh stored in leaving order)
//   FORMS.dispose()                  lets every picture and the files go, those still on their way too (the story's dispose, last)
// After load nothing is made, uploaded or sorted: at() sets visible, draw ranges, copy counts and uniforms alone.
const FORMS = (() => {
  const BORN = 0.3, MORPH = 0.2, SMALL = 8 / 12;   // decades to be born and to grow finer; first seen at 2/3 of the coarsest level's px
  const TYPE = { u8: Uint8Array, u16: Uint16Array, s16: Int16Array, u32: Uint32Array, f32: Float32Array };
  // the arrays as attributes: numbers a vertex, whether they are read as 0..1 (or -1..1)
  const ATTR = { position: [3, 1], aN: [2, 1], aCol: [4, 1], aBake: [4, 1], aKind: [4, 1], aUv: [2, 1], aFrom: [3, 1], aFromN: [2, 1], aCut: [2, 1], iPos: [4, 0], iQuat: [4, 1], iTint: [4, 1], iWin: [2, 0] };
  const files = {}, meshes = {}, crowds = {}, texs = {}, anchors = {}, stats = {}, jobs = [];
  const open_ = new Set(), shut = b => { open_.delete(b); if (b && b.close) b.close(); };   // (the browser's pictures not closed yet)
  let waiting = 0, failed = null, turn = 0;   // (turn: dispose ends one; what arrives from an ended one is let go)
  const clamp = x => (x < 0 ? 0 : x > 1 ? 1 : x), ease = x => { const t = clamp(x); return t * t * (3 - 2 * t); }, decades = (px, from) => Math.log10((px > 1e-9 ? px : 1e-9) / from);
  const get = (kind, all, name) => { const v = all[name]; if (!v) throw new Error(`FORMS: no ${kind} '${name}' (files: ${Object.keys(files).join(', ') || 'none'})`); return v; };

  // ---- reading ----
  const unzip = b => { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; };
  function load(names) {
    for (const f of names) {
      if (files[f]) continue; const e = files[f] = { name: f, buf: null }, mine = turn; waiting++;
      fetch(pkgUrl('data/' + f + '.bin')).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(unzip)
        .then(b => { if (mine !== turn) return; e.buf = b; jobs.push(() => open(e)); waiting--; }).catch(x => { if (mine !== turn) return; failed = failed || new Error(`data/${f}.bin: ${x.message}`); waiting--; });
    }
    return done;
  }
  // one slice: at most about `ms`; true when everything is in
  function done(ms = 10) {
    if (failed) throw failed; const t0 = performance.now();
    while (jobs.length && performance.now() - t0 < ms) { const j = jobs.shift(); if (j(ms - (performance.now() - t0)) === false) jobs.unshift(j); }
    return !jobs.length && !waiting;
  }
  function open(e) {
    const dv = new DataView(e.buf); if (dv.getUint32(0, true) !== 0x31463344) throw new Error(`data/${e.name}.bin is not a D3F1 file`);
    const n = dv.getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(e.buf, 8, n))), base = Math.ceil((8 + n) / 4) * 4; e.head = h;
    const view = a => new TYPE[a[2]](e.buf, base + a[0], a[1]), once = (all, k, v) => { if (all[k]) throw new Error(`FORMS: '${k}' is in two files (${e.name} is one)`); all[k] = v; };
    for (const k in h.anchors) once(anchors, k, { v: h.anchors[k] });
    stats[e.name] = h.stats || {}; for (const k in h.stats) if (h.stats[k] && h.stats[k].px) stats[k] = h.stats[k];
    for (const k in h.meshes) { const L = []; once(meshes, k, L); h.meshes[k].forEach((l, i) => jobs.push(() => { L[i] = geoOf(k + ' ' + i, l, view); })); }
    for (const k in h.crowds) { const c = h.crowds[k], A = c.arrays; once(crowds, k, { of: c.of, n: c.n, pos: view(A.iPos), quat: view(A.iQuat), tint: view(A.iTint), win: view(A.iWin), geos: [] }); }
    for (const k in h.maps) { const m = h.maps[k], part = a => createImageBitmap(new Blob([new Uint8Array(e.buf, base + a[0], a[1])], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); picture(k, m, part); }
  }
  function geoOf(name, l, view) {
    const g = new THREE.BufferGeometry(); g.name = name;
    for (const k in l.arrays) if (ATTR[k]) { const a = view(l.arrays[k]); g.setAttribute(k, new THREE.BufferAttribute(a, ATTR[k][0], !!ATTR[k][1] && !(a instanceof Float32Array))); }
    g.setIndex(new THREE.BufferAttribute(view(l.arrays.index), 1)); const b = l.box;
    g.userData = { box: b, thickMax: l.thickMax || 1, tris: l.tris, leave: l.arrays.leave ? view(l.arrays.leave) : null };
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(b[0][0] + b[1][0] / 2, b[0][1] + b[1][1] / 2, b[0][2] + b[1][2] / 2), Math.hypot(b[1][0], b[1][1], b[1][2]) / 2);
    return g;
  }
  // a picture: the browser reads it off the main thread; colour and alpha come apart (so neither is spoilt by the other)
  // and are joined here, a few rows at a time
  function picture(name, m, part) {
    const mine = turn, want = [m.col, m.alpha, m.nrm].map(a => (a ? part(a).then(b => { if (mine === turn) open_.add(b); else shut(b); return b; }) : null)); waiting++;
    Promise.all(want).then(([col, alpha, nrm]) => {
      if (mine !== turn) return; waiting--; if (nrm) jobs.push(() => { texs[name + '.nrm'] = texOf(new THREE.Texture(nrm), name + '.nrm', false, m); });
      if (!col) return; if (!alpha) { jobs.push(() => { texs[name] = texOf(new THREE.Texture(col), name, true, m); }); return; }
      const w = col.width, h = col.height, out = new Uint8Array(4 * w * h), ctx = b => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0, w, h); shut(b); return x; };
      let A = null, B = null, y = 0; jobs.push(() => { A = ctx(col); }, () => { B = ctx(alpha); }, ms => {
        const t0 = performance.now(); while (y < h && performance.now() - t0 < ms) { const r = Math.min(16, h - y), a = A.getImageData(0, y, w, r).data, b = B.getImageData(0, y, w, r).data, o = 4 * w * y; for (let i = 0; i < 4 * w * r; i += 4) { out[o + i] = a[i]; out[o + i + 1] = a[i + 1]; out[o + i + 2] = a[i + 2]; out[o + i + 3] = b[i]; } y += r; }
        if (y < h) return false; texs[name] = texOf(new THREE.DataTexture(out, w, h, THREE.RGBAFormat), name, true, m); return true;
      });
    }).catch(x => { if (mine !== turn) return; failed = failed || new Error(`the picture '${name}': ${x.message}`); waiting--; });
  }
  function texOf(t, name, colour, m) {
    t.name = 'form ' + name; t.flipY = false; t.wrapS = t.wrapT = m.repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4;
    if (colour) { if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace; else t.encoding = THREE.sRGBEncoding; }   // (r128 is a developer's choice)
    t.needsUpdate = true; return t;
  }

  // ---- sizes: from how many px each level is drawn, finest first (the model file's; else the plan's table) ----
  function pxOf(name, n) { const s = stats[name], p = s && s.px && s.px.length === n ? s.px : null; return p || [600, 250, 60, 12].slice(4 - Math.min(4, n)); }
  // how many of a rising list (every stride-th number, from first) lie under Z
  function under(a, n, Z, stride, first) { let lo = 0, hi = n; while (lo < hi) { const m = (lo + hi) >> 1; if (a[stride * m + first] < Z) lo = m + 1; else hi = m; } return lo; }
  const left = (g, Z) => { const L = g.userData.leave; return L ? Math.min(g.index.count, 96 * under(L, L.length, Z, 1, 0)) : 3 * g.userData.tris; };
  function trim(o, Z) { const g = o.geometry, n = left(g, Z); if (g.userData.leave) { g.setDrawRange(0, n); if (!n) o.visible = false; } return n / 3; }
  const solo = (g, m, name) => { const o = new THREE.Mesh(g, m); o.name = name; o.frustumCulled = false; o.visible = false; return o; };

  function geo(name, level = 0) {
    if (crowds[name]) return copies(name, crowds[name], null)[Math.min(level, crowds[name].geos.length - 1)];
    const L = get('mesh', meshes, name); return L[Math.max(0, Math.min(L.length - 1, level))];
  }
  // a material a level: each level has its own box (uBox0, uBox1). One given twice is copied, the shared uniforms still shared
  const each = (L, mat) => { const had = []; return i => {
    let m = mat(i); if (had.includes(m)) { const U = m.uniforms || {}, [a, b] = L[i].userData.box, v = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }); m = m.clone(); m.uniforms = Object.assign({}, U, { uBox0: v(...a), uBox1: v(...b), uFoot: v(a[0] + b[0] / 2, a[1], a[2] + b[2] / 2), uThickMax: { value: L[i].userData.thickMax }, uMorph: { value: 1 }, uBorn: { value: 1 }, uMelt: { value: new THREE.Vector2(1, 0) } }); }
    had.push(m); return m;
  }; };
  function figure(name, mat) {
    const L = get('mesh', meshes, name), P = pxOf(name, L.length), last = L.length - 1, G = new THREE.Group(), from = P[last] * SMALL, own = each(L, mat), M = L.map((g, i) => { const o = solo(g, own(i), `${name} ${i}`); G.add(o); return o; });
    G.name = name; G.draws = G.tris = 0;
    // px: how wide it is now, seen from the seat (D3.px). Gives the level shown, or -1. Just after a finer one has taken over the one
    // before it is still drawn: they melt over (D3.melt)
    const level = px => { if (px < from) return -1; for (let i = 0; i < last; i++) if (px >= P[i]) return i; return last; };
    G.at = (Z, px) => {
      const k = level(px), w = D3.meltW(Z), here = k >= 0 && k < last ? decades(px, P[k]) : Infinity;
      G.draws = G.tris = 0;
      for (let i = 0; i <= last; i++) {
        const o = M[i], old = i === k + 1 && here < w, on = i === k || old; o.visible = on; if (!on) continue; const U = o.material.uniforms;
        if (U && U.uBorn) U.uBorn.value = i === last ? ease(decades(px, from) / BORN) : 1; if (U && U.uMorph) U.uMorph.value = i === last ? 1 : ease(decades(px, P[i]) / MORPH);
        D3.melt(o.material, old ? Infinity : here, old ? here : -Infinity, w);
        const n = trim(o, Z); if (o.visible) { G.draws++; G.tris += n; }
      }
      return k;
    };
    // what at(Z, px) draws, { draws, tris }, without a change (for a set's counts)
    G.count = (Z, px) => { const c = { draws: 0, tris: 0 }, k = level(px), n = i => { const t = left(L[i], Z) / 3; if (t) { c.draws++; c.tris += t; } }; if (k >= 0) { n(k); if (k < last && decades(px, P[k]) < D3.meltW(Z)) n(k + 1); } return c; };
    return G;
  }
  // a crowd's copies on each level: a copy is there from its Zin, on the coarsest level; the next takes over where it has
  // grown to that level's px (it is `from` px wide at its Zin; or px0(i) is given: its px at Z 0), up to its own Zout.
  // Every level keeps only the copies that ever reach it, in leaving order
  function copies(name, c, px0) {
    if (c.geos.length && !px0) return c.geos;
    const L = get('mesh', meshes, c.of), P = pxOf(c.of, L.length), last = L.length - 1, from = P[last] * SMALL, W = c.win, start = (i, l) => (l === last ? W[2 * i] : px0 ? Math.min(W[2 * i], Math.log10(px0(i) / P[l])) : W[2 * i] - Math.log10(P[l] / from)), out = [];
    for (let l = 0; l <= last; l++) {
      const I = []; for (let i = 0; i < c.n; i++) { const a = start(i, l), b = Math.max(W[2 * i + 1], l ? start(i, l - 1) : -Infinity); if (a > b) I.push([i, a, b]); }
      I.sort((p, q) => p[2] - q[2] || p[0] - q[0]);
      const n = I.length, pick = (a, k) => { const o = new a.constructor(k * n); for (let j = 0; j < n; j++) for (let e = 0; e < k; e++) o[k * j + e] = a[k * I[j][0] + e]; return o; }, win = new Float32Array(2 * n); let top = -Infinity; I.forEach((e, j) => { win[2 * j] = e[1]; win[2 * j + 1] = e[2]; top = Math.max(top, e[1]); });
      const g = new THREE.InstancedBufferGeometry(), s = L[l]; g.name = `${name} ${l}`; g.index = s.index; for (const k in s.attributes) g.setAttribute(k, s.attributes[k]);
      for (const [k, a] of [['iPos', pick(c.pos, 4)], ['iQuat', pick(c.quat, 4)], ['iTint', pick(c.tint, 4)], ['iWin', win]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(a, ATTR[k][0], !!ATTR[k][1]));
      g.userData = Object.assign({}, s.userData, { leave: null, win, n, top, ins: Float32Array.from(I, e => e[1]).sort() }); g.boundingSphere = s.boundingSphere; g.instanceCount = 0; out.push(g);
    }
    if (!px0) c.geos = out; return out;
  }
  // on every level but the coarsest a copy is not born again: it starts on the coarser level's surface and grows out of it,
  // each at its own time: sets/look.js does so where D3_GROWN is defined
  function grown(m) {
    m.defines = m.defines || {}; if (!m.defines.D3_GROWN) { m.defines.D3_GROWN = 1; m.needsUpdate = true; } return m;
  }
  function swarm(name, mat, px0) {
    const c = get('crowd', crowds, name), S = copies(name, c, px0), last = S.length - 1, G = new THREE.Group(), own = each(S, mat), M = S.map((g, i) => { const m = own(i); if (!(m.defines && m.defines.D3_CROWD)) { m.defines = Object.assign(m.defines || {}, { D3_CROWD: 1 }); m.needsUpdate = true; } if (i < last) grown(m); const o = solo(g, m, `${name} ${i}`); o.renderOrder = .01 * (last - i); G.add(o); return o; });
    G.name = name; G.draws = G.tris = 0;
    // the prefix that has not left (one that gives way to the next level stays while the two melt over: D3.meltW); the shader hides
    // those not born yet. Gives how many copies are drawn
    G.at = Z => {
      let all = 0; const w = D3.meltW(Z); G.draws = G.tris = 0;
      for (let i = 0; i <= last; i++) { const g = S[i], u = g.userData, n = Z <= u.top ? under(u.win, u.n, Z + w, 2, 1) : 0; g.instanceCount = n; if (n) D3.melting(M[i].material, n > under(u.win, u.n, Z, 2, 1) || (i < last && under(u.ins, u.n, Z + w, 1, 0) > under(u.ins, u.n, Z, 1, 0))); M[i].visible = n > 0; if (n) { G.draws++; G.tris += n * u.tris; all += n; } }
      return all;
    };
    return G;
  }
  // (geometries are let go with the scene that shows them; the pictures and the files' memory here)
  function dispose() { turn++; waiting = 0; failed = null; jobs.length = 0; for (const k in texs) { texs[k].dispose(); delete texs[k]; } for (const b of [...open_]) shut(b); for (const all of [files, meshes, crowds, anchors, stats]) for (const k in all) delete all[k]; }
  return {
    load, geo, figure, swarm, trim, dispose, crowd: name => get('crowd', crowds, name), tex: name => get('picture', texs, name), anchor: name => (anchors[name] ? anchors[name].v : null), stats: name => stats[name] || {},
    has: (kind, name) => !!({ mesh: meshes, crowd: crowds, tex: texs, anchor: anchors })[kind][name],
  };
})();
if (typeof module !== 'undefined') module.exports = { FORMS };
