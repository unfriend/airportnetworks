// Our own model files (packages/inside/data/<name>.bin) in a wing whose other files are packages/muscle's: read as MODELS reads them (tools/engine, e1_head: a head of words, then the arrays), but from our folder.
//   FLESH.file(name)   { prep(): true once it is here; geo(mesh): as MODELS.geo; arr(name); meta }
FLESH.file = (() => {
  const all = {}, TYPE = { u8: Uint8Array, s8: Int8Array, u16: Uint16Array, s16: Int16Array, u32: Uint32Array, f32: Float32Array }, ATTR = { position: [3, true], aN: [2, true], aCol: [4, true], aBake: [4, true], aKind: [4, false], aUv: [2, true] };
  const open = name => {
    const f = { ready: false, error: null, geos: {} }, ask = () => fetch(HOST.pkgUrl ? HOST.pkgUrl('inside', `data/${name}.bin`) : `/packages/inside/data/${name}.bin`).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); });
    ask().catch(ask).then(b => { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; }).then(ab => {
      const d = new DataView(ab), n = d.getUint32(4, true); if (d.getUint32(0, true) !== 0x31545546) throw new Error('not a model file'); f.head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 8, n))); f.base = Math.ceil((8 + n) / 4) * 4; f.ab = ab; f.ready = true;
    }).catch(e => { f.error = new Error(`the models of '${name}' could not be read: ${e.message}`); });
    return f;
  };
  return name => {
    const f = all[name] || (all[name] = open(name)), view = ([o, len, t]) => new TYPE[t](f.ab, f.base + o, len);
    return f.api || (f.api = {
      prep() { if (f.error) throw f.error; return f.ready && (typeof FX === 'undefined' || FX.prep()); },
      arr: k => view(f.head.arrays[k]), get meta() { return f.head.meta; },
      geo(mesh) {
        if (f.geos[mesh]) return f.geos[mesh]; const l = f.head.meshes[mesh][0], g = f.geos[mesh] = new THREE.BufferGeometry(), [a, b] = l.box; g.name = name + '/' + mesh;
        for (const at in l.arrays) { const v = view(l.arrays[at]); if (at === 'index') g.setIndex(new THREE.BufferAttribute(v, 1)); else if (ATTR[at]) g.setAttribute(at, new THREE.BufferAttribute(v, ATTR[at][0], ATTR[at][1] && !(v instanceof Float32Array))); }
        g.userData = { box: l.box, thickMax: l.thickMax, tris: l.tris }; g.boundingBox = new THREE.Box3(new THREE.Vector3(...a), new THREE.Vector3(a[0] + b[0], a[1] + b[1], a[2] + b[2])); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); return g;
      },
    });
  };
})();
// the fine patterns, one tile 4 um wide that repeats: r the lace of the calcium store, g the folds of a power plant (spaced .08 um), b the threads along a rod, a soft lumps
FLESH.tile = (() => {
  let tex = null, job = null;
  function* make() {
    const N = 512, d = new Uint8Array(4 * N * N), sat = x => (x < 0 ? 0 : x > 1 ? 1 : x), sm = x => { x = sat(x); return x * x * (3 - 2 * x); };
    const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    const vn = (x, y, px, py, s) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b), i0 = (i % px + px) % px, j0 = (j % py + py) % py, i1 = (i0 + 1) % px, j1 = (j0 + 1) % py, q = hash(i0, j0, s), r = hash(i1, j0, s), t = hash(i0, j1, s), w = hash(i1, j1, s); return q + (r - q) * f + (t - q) * g + (q - r - t + w) * f * g; };
    for (let y = 0, k = 0; y < N; y++) { if (y % 4 === 0) yield 0; for (let x = 0; x < N; x++, k += 4) {
      const X = x / N, Y = y / N, wx = .012 * (vn(X * 9, Y * 9, 9, 9, 5) - .5) * 4, wy = .012 * (vn(X * 9, Y * 9, 9, 9, 6) - .5) * 4; let a = 9, b = 9; const cx = (X + wx) * 18, cy = (Y + wy) * 15, i = Math.floor(cx), j = Math.floor(cy);
      for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const ci = ((i + u) % 18 + 18) % 18, cj = ((j + v) % 15 + 15) % 15, q = Math.hypot(i + u + .5 + .85 * (hash(ci, cj, 3) - .5) - cx, j + v + .5 + .85 * (hash(ci, cj, 8) - .5) - cy); if (q < a) { b = a; a = q; } else if (q < b) b = q; }
      const z = Math.min(X * 2 % 1, 1 - X * 2 % 1), wide = .16 + .16 * sm(1 - z / .07) + .10 * sm(1 - Math.abs(z - .5) / .05); d[k] = 255 * sm(1.25 - (b - a) / wide);
      const warp = 2.6 * vn(X * 5, Y * 5, 5, 5, 21) + .8 * vn(X * 14, Y * 14, 14, 14, 22); d[k + 1] = 255 * (.5 + .5 * Math.sin(2 * Math.PI * (50 * Y + warp * 1.4)));
      d[k + 2] = 255 * sat(.5 + 1.1 * (.5 * vn(X * 10, Y * 90, 10, 90, 31) + .3 * vn(X * 16, Y * 180, 16, 180, 32) + .2 * vn(X * 5, Y * 40, 5, 40, 33) - .5)); d[k + 3] = 255 * (.55 * vn(X * 6, Y * 6, 6, 6, 41) + .3 * vn(X * 17, Y * 17, 17, 17, 42) + .15 * vn(X * 40, Y * 40, 40, 40, 43));
    } }
    tex = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true; tex.name = 'ht_cell tile';
  }
  return (ms = 1e9) => { const t0 = performance.now(); job = job || make(); while (!tex && performance.now() - t0 < ms) job.next(); return tex; };
})();
