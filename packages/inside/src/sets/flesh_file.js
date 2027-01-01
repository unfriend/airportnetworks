// Our own model files (packages/inside/data/<name>.bin) in a wing whose other files are packages/muscle's: read as MODELS reads them (tools/engine, e1_head: a head of words, then the arrays), but from our folder.
//   FLESH.file(name)   { prep(): true once it is here; geo(mesh): as MODELS.geo; arr(name); pic(name): a picture of it as a texture, null until it is there; meta }
FLESH.file = (() => {
  const all = {}, TYPE = { u8: Uint8Array, s8: Int8Array, u16: Uint16Array, s16: Int16Array, u32: Uint32Array, f32: Float32Array }, ATTR = { position: [3, true], aN: [2, true], aCol: [4, true], aBake: [4, true], aKind: [4, false], aUv: [2, true] };
  const open = name => Object.assign(PORTER.read(HOST.pkgUrl ? HOST.pkgUrl('inside', `data/${name}.bin`) : `/packages/inside/data/${name}.bin`, `the models of '${name}'`), { geos: {}, pics: null });
  return name => {
    const f = all[name] || (all[name] = open(name)), view = ([o, len, t]) => new TYPE[t](f.ab, f.base + o, len);
    return f.api || (f.api = {
      prep() { if (f.error) throw f.error; return f.ready && (typeof FX === 'undefined' || FX.prep()); },
      arr: k => view(f.head.arrays[k]), get meta() { return f.head.meta; },
      pic(k) {
        if (f.error) throw f.error; const p = f.pics || (f.pics = {}); if (p[k] !== undefined) return p[k]; p[k] = null; const [o, len, mime] = f.head.images[k];
        createImageBitmap(new Blob([new Uint8Array(f.ab, f.base + o, len)], { type: mime }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(b => {
          const t = new THREE.Texture(b); t.flipY = false; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.name = name + '/' + k; p[k] = t;
        }).catch(e => { f.error = new Error(`the picture '${k}' of '${name}' could not be read: ${e.message}`); }); return null;
      },
      // (several, for a prep: one asked for a turn, since its bytes are copied out of the file for that, up to 2 ms of a Quest 3. Whether all are there)
      pics(L) { const next = L.find(k => !f.pics || f.pics[k] === undefined); if (next) { this.pic(next); return false; } return L.every(k => !!this.pic(k)); },
      geo(mesh) {
        if (f.geos[mesh]) return f.geos[mesh]; const l = f.head.meshes[mesh][0], g = f.geos[mesh] = new THREE.BufferGeometry(), [a, b] = l.box; g.name = name + '/' + mesh;
        for (const at in l.arrays) { const v = view(l.arrays[at]); if (at === 'index') g.setIndex(new THREE.BufferAttribute(v, 1)); else if (ATTR[at]) g.setAttribute(at, new THREE.BufferAttribute(v, ATTR[at][0], ATTR[at][1] && !(v instanceof Float32Array))); }
        g.userData = { box: l.box, thickMax: l.thickMax, tris: l.tris }; g.boundingBox = new THREE.Box3(new THREE.Vector3(...a), new THREE.Vector3(a[0] + b[0], a[1] + b[1], a[2] + b[2])); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); return g;
      },
    });
  };
})();
// a prep of several parts, one a turn: put together with && all that had come by then was taken over in one turn, small things that made 6 ms of a Quest 3. Begun anew once it has said that all is there
FLESH.each = L => { let i = 0; return ms => { if (!L[i](ms || 8) || ++i < L.length) return false; i = 0; return true; }; };
// a mesh with corners enough: every edge longer than far(x) (its middle's first number, in the mesh's own measure) is halved, on both sides of it alike, until none is left. What stands high is pressed down corner by corner (FLESH.LOWED):
// a triangle far longer than the picture went down as a whole with its far corners, and what lies under it stood through it. A turn at a time, ms long; returned: the mesh once it is there, or null
FLESH.finer = (g, far, ms = 1e9) => { const u = g.userData; if (u.finer) return u.finer; const t0 = performance.now(), job = u.job || (u.job = FLESH.halve(g, far)); do { const r = job.next(); if (r.done) { u.job = null; return u.finer = r.value; } } while (performance.now() - t0 < ms); return null; };
FLESH.halve = function* (g, far) {
  const at = g.attributes, names = Object.keys(at), [a, b] = g.userData.box, k = at.position.array instanceof Float32Array ? null : 1 / 65535, A = {}, have = new Map(); let I = Array.from(g.index.array), n = at.position.count, more = true; for (const q of names) A[q] = Array.from(at[q].array);
  const to = (i, c) => { const v = A.position[3 * i + c]; return k ? a[c] + b[c] * v * k : v; };
  const mid = (i, j) => { const key = i < j ? i * 4194304 + j : j * 4194304 + i, h = have.get(key); if (h !== undefined) return h; let m = -1; if (Math.hypot(to(i, 0) - to(j, 0), to(i, 1) - to(j, 1), to(i, 2) - to(j, 2)) > far((to(i, 0) + to(j, 0)) / 2)) { m = n++; for (const q of names) { const s = at[q].itemSize, whole = !(at[q].array instanceof Float32Array); for (let c = 0; c < s; c++) { const v = (A[q][s * i + c] + A[q][s * j + c]) / 2; A[q].push(whole ? Math.round(v) : v); } } } have.set(key, m); return m; };
  for (let turn = 0; more && turn < 12; turn++) {
    more = false; const O = [];
    for (let i = 0; i < I.length; i += 3) {
      if (i % 768 === 0) yield 0; let [u, v, w] = [I[i], I[i + 1], I[i + 2]], p = mid(u, v), q = mid(v, w), r = mid(w, u); const cut = (p >= 0) + (q >= 0) + (r >= 0); if (!cut) { O.push(u, v, w); continue; } more = true;
      if (cut === 3) { O.push(u, p, r, p, v, q, r, q, w, p, q, r); continue; }
      while (cut === 1 ? p < 0 : r >= 0) { [u, v, w] = [v, w, u]; [p, q, r] = [q, r, p]; }     // (turned until the one cut edge is the first, or the one whole edge the last)
      if (cut === 1) O.push(u, p, w, p, v, w); else O.push(p, v, q, u, p, q, u, q, w);
    }
    I = O;
  }
  const f = new THREE.BufferGeometry(); f.name = g.name; f.userData = { box: g.userData.box, thickMax: g.userData.thickMax, tris: I.length / 3 }; f.boundingBox = g.boundingBox; f.boundingSphere = g.boundingSphere; for (const q of names) f.setAttribute(q, new THREE.BufferAttribute(new at[q].array.constructor(A[q]), at[q].itemSize, at[q].normalized)); f.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1)); return f;
};
// the places of a list of numbers, the smallest first, and of two alike the earlier one: what a sort of its places by them gives, but a turn at a time (/*cut*/ FLESH.order(..), src/wings.mjs)
FLESH.order = /*cut*/ (v) => {
  const n = v.length; let a = new Uint32Array(n), b = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i;
  for (let w = 1; w < n; w *= 2) { for (let i = 0; i < n; i += 2 * w) { const m = Math.min(n, i + w), e = Math.min(n, i + 2 * w); let p = i, q = m; for (let o = i; o < e; o++) b[o] = p < m && (q >= e || v[a[p]] <= v[a[q]]) ? a[p++] : a[q++]; } const c = a; a = b; b = c; }
  return Array.from(a);
};
// a pattern of ours, worked out by make (a generator that returns it): in the wing's twin, a Worker, where there is one (MODELS.away; src/wings/<name>.mjs, twin), else here, a turn at a time. Returned: ms => the pattern once it is there, or null
FLESH.beside = (name, make) => { const away = MODELS.away(name, make); let got = null, job = null; return (ms = 1e9) => { const t0 = performance.now(); if (!got && ms < 1e9 && t0 > TURN.end) return null; if (!got) job = job || away(); while (!got && performance.now() - t0 < ms) { const r = job.next(); if (r.done) got = r.value; if (got && ms < 1e9 && performance.now() - t0 > 1) return null; } return got; }; };   // (what has just been handed over, or made, and took its time: that was this turn's piece, the next takes it up; and where what a set waits for before this has used up the turn, it is not begun in it: five of them in one were 6 ms)
// the fine patterns, one tile 4 um wide that repeats: r the lace of the calcium store, g the folds of a power plant (spaced .08 um), b the threads along a rod, a soft lumps
FLESH.tile = (() => {
  let tex = null;
  function* make() {
    const N = 512, d = new Uint8Array(4 * N * N), sat = x => (x < 0 ? 0 : x > 1 ? 1 : x), sm = x => { x = sat(x); return x * x * (3 - 2 * x); };
    const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    const vn = (x, y, px, py, s) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b), i0 = (i % px + px) % px, j0 = (j % py + py) % py, i1 = (i0 + 1) % px, j1 = (j0 + 1) % py, q = hash(i0, j0, s), r = hash(i1, j0, s), t = hash(i0, j1, s), w = hash(i1, j1, s); return q + (r - q) * f + (t - q) * g + (q - r - t + w) * f * g; };
    for (let y = 0, k = 0; y < N; y++) { if (y % 4 === 0) yield 0; for (let x = 0; x < N; x++, k += 4) {
      const X = x / N, Y = y / N, wx = .012 * (vn(X * 9, Y * 9, 9, 9, 5) - .5) * 4, wy = .012 * (vn(X * 9, Y * 9, 9, 9, 6) - .5) * 4; let a = 9, b = 9; const cx = (X + wx) * 18, cy = (Y + wy) * 15, i = Math.floor(cx), j = Math.floor(cy);
      for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const ci = ((i + u) % 18 + 18) % 18, cj = ((j + v) % 15 + 15) % 15, q = Math.hypot(i + u + .5 + .85 * (hash(ci, cj, 3) - .5) - cx, j + v + .5 + .85 * (hash(ci, cj, 8) - .5) - cy); if (q < a) { b = a; a = q; } else if (q < b) b = q; }
      const z = Math.min(X * 2 % 1, 1 - X * 2 % 1), wide = .16 + .16 * sm(1 - z / .07) + .10 * sm(1 - Math.abs(z - .5) / .05); d[k] = 255 * sm(1.25 - (b - a) / wide);
      const warp = 2.6 * vn(X * 5, Y * 5, 5, 5, 21) + .8 * vn(X * 14, Y * 14, 14, 14, 22), fork = Math.atan2(vn(X * 7, Y * 7, 7, 7, 23) - .5, vn(X * 7, Y * 7, 7, 7, 24) - .5); d[k + 1] = 255 * (.5 + .5 * Math.sin(2 * Math.PI * (50 * Y + warp * 1.1) + fork));     // (where fork runs round a place once, one fold becomes two)
      d[k + 2] = 255 * sat(.5 + 1.1 * (.5 * vn(X * 10, Y * 90, 10, 90, 31) + .3 * vn(X * 16, Y * 180, 16, 180, 32) + .2 * vn(X * 5, Y * 40, 5, 40, 33) - .5)); d[k + 3] = 255 * (.55 * vn(X * 6, Y * 6, 6, 6, 41) + .3 * vn(X * 17, Y * 17, 17, 17, 42) + .15 * vn(X * 40, Y * 40, 40, 40, 43));
    } }
    tex = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true; tex.name = 'ht_cell tile'; return tex;
  }
  return FLESH.beside('flesh/ht_cell tile', make);
})();
// the calcium store round a rod, one sarcomere of it (across: 1.5 um of the rod's round; after deep-etched and cut muscle in the electron microscope: Franzini-Armstrong; notes/ht_cell.md, notes/mu_cell.md). Tubes that run along the
// rod and join; over its middle a collar, a sheet with round holes; towards the skin's own tubes (heart: one, on the Z line; arm: two, where the bands meet) sacs that lie against them. r, g how it leans (along, across), b where there is
// something, a how open it lies. arm: true for the arm's
FLESH.store = (() => {
  const all = {};
  function* make(arm) {
    const N = 512, S = arm ? 2.6 : 2.0, H = 1.5, px = S / N, py = H / N, h = new Float32Array(N * N), d = new Uint8Array(4 * N * N); let seed = arm ? 77 : 31; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 40503 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; }, w = i => ((i % N) + N) % N;
    const ball = (x, y, r, z = 0, flat = 1) => { const i0 = Math.ceil((x - r) / px), i1 = Math.floor((x + r) / px), j0 = Math.ceil((y - r) / py), j1 = Math.floor((y + r) / py); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const a = i * px - x, b = j * py - y, q = r * r - a * a - b * b; if (q > 0) { const k = w(j) * N + w(i), v = z + flat * Math.sqrt(q); if (v > h[k]) h[k] = v; } } };
    const way = (P, r0, r1, wob = 0, z = 0) => { for (let n = 0; n + 1 < P.length; n++) { const [a, b] = P[n], [c, e] = P[n + 1], l = Math.hypot(c - a, e - b), m = Math.max(1, Math.ceil(l / (.3 * Math.min(r0, r1)))); for (let i = 0; i <= m; i++) { const s = i / m, u = (n + s) / (P.length - 1); ball(a + (c - a) * s, b + (e - b) * s, (r0 + (r1 - r0) * u) * (1 + wob * Math.sin(u * 23 + b * 40)), z); } } };
    // (one tube along the rod: from x0 to x1, it wanders with its neighbours, not across them)
    const lines = Math.round(H / (arm ? .100 : .125)), at = (n, x) => { const k = ((n % lines) + lines) % lines; return (n + .5 + .34 * Math.sin(x * 5.1 + k * 2.4) + .22 * Math.sin(x * 11.0 + k * 4.1) + .30 * (((k * 7919) % 13) / 13 - .5)) * H / lines; }, half = S / 2, tub = arm ? .0125 : .0145, cuff = arm ? .125 : .115, T = arm ? [half - .80, half + .80] : [0];
    const run = (n, x0, x1, r) => { const P = [], m = Math.max(3, Math.ceil((x1 - x0) / .035)); for (let i = 0; i <= m; i++) { const x = x0 + (x1 - x0) * i / m; P.push([x, at(n, x)]); } way(P, r, r, .14); };
    for (let n = 0; n < lines; n++) {
      yield 0; const r = tub * (.85 + .35 * rnd());
      if (arm) { run(n, T[0] + .09, half - cuff + .03, r); run(n, half + cuff - .03, T[1] - .09, r); run(n, -(S - T[1]) + .09, T[0] - .09, r * .95); }
      else { if (rnd() < .86) run(n, .10, half - cuff + .03, r); if (rnd() < .86) run(n, half + cuff - .03, S - .10, r); if (rnd() < .35) run(n, -.12, .12, r); }
      // (where it joins the next)
      for (const [a, b] of arm ? [[T[0] + .12, half - cuff], [half + cuff, T[1] - .12], [-.42, .42]] : [[.14, half - cuff], [half + cuff, S - .14]]) for (let q = 0; q < 1; q++) if (rnd() < .55) { const x = a + (b - a) * rnd(), e = x + (rnd() < .5 ? -1 : 1) * (.05 + .07 * rnd()), u = e - x, y0 = at(n, x), y1 = at(n + 1, e); way([[x - .3 * u, at(n, x - .3 * u)], [x + .12 * u, y0 + .16 * (y1 - y0)], [x + .5 * u, (y0 + y1) / 2], [x + .88 * u, y1 - .16 * (y1 - y0)], [e + .3 * u, at(n + 1, e + .3 * u)]], tub * .85, tub * .85); }
    }
    // the collar: a sheet, its two edges rolled, and holes in it (some 20 to 45 nm wide)
    { const R = 4, C = Math.round(H / .112), hole = []; for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) hole.push([half + ((i + .5) / R - .5) * 2 * cuff + .034 * (rnd() - .5), (j + (i % 2) * .5 + .46 * (rnd() - .5)) * H / C, .016 + .012 * rnd()]);
      const e0 = y => .020 * Math.sin(y / H * 6 * Math.PI) + .014 * Math.sin(y / H * 22 * Math.PI + 1);
      for (let j = 0; j < N; j++) { if (j % 8 === 0) yield 0; const y = j * py, a = half - cuff + e0(y), b = half + cuff + e0(H - y); for (let i = Math.floor((half - cuff - .05) / px); i < (half + cuff + .05) / px; i++) { const x = i * px; let e = Math.min(x - a, b - x); if (e <= 0) continue; for (const q of hole) { let dy = Math.abs(y - q[1]); dy = Math.min(dy, H - dy); if (dy < .06) e = Math.min(e, Math.hypot(x - q[0], dy) - q[2]); } if (e > 0) { const s = Math.min(1, e / .016), v = .026 * Math.sqrt(s * (2 - s)), k = j * N + w(i); if (v > h[k]) h[k] = v; } } } }
    // the skin's tubes, and the store's sacs against them
    for (const t of T) {
      yield 0; const rT = arm ? .019 : .044, off = rT + (arm ? .032 : .030), wig = y => .012 * Math.sin(y / H * 4 * Math.PI) + .008 * Math.sin(y / H * 14 * Math.PI + 2); for (let y = 0; y < H; y += .006) ball(t + wig(y), y, rT * (1 + .16 * Math.sin(y / H * 26 * Math.PI)), .012);
      for (const e of [-1, 1]) { let y = rnd() * .1; const end = y + H; while (y < end - .05) { const l = Math.min((arm ? .20 : .26) * (.6 + .8 * rnd()), end - y), r = arm ? .031 : .029, on = arm ? rnd() < .97 : rnd() < .82; if (on) for (let s = r * .8; s < l - r * .8; s += .008) ball(t + e * off + wig(y + s), y + s, r * (.94 + .10 * Math.sin(s * 60)), .004); y += l + (arm ? .006 : .05 * rnd()); } }
    }
    const m = new Float32Array(N * N), f = new Float32Array(N * N); for (let k = 0; k < N * N; k++) m[k] = h[k] > 0 ? 1 : 0; const blur = (a, b, st, n) => { for (let j = 0; j < N; j++) { let s = 0; const q = (i) => (st === 1 ? j * N + w(i) : w(i) * N + j); for (let i = -n; i <= n; i++) s += a[q(i)]; for (let i = 0; i < N; i++) { b[q(i)] = s / (2 * n + 1); s += a[q(i + n + 1)] - a[q(i - n)]; } } };
    blur(m, f, 1, 7); yield 0; blur(f, m, 2, 9); yield 0; const by = v => Math.max(0, Math.min(255, v));
    for (let j = 0; j < N; j++) { if (j % 16 === 0) yield 0; for (let i = 0; i < N; i++) { const k = j * N + i, v = h[k], a = (h[j * N + w(i - 1)] - h[j * N + w(i + 1)]) / (2 * px), b = (h[w(j - 1) * N + i] - h[w(j + 1) * N + i]) / (2 * py); d[4 * k] = by(127.5 + 80 * a); d[4 * k + 1] = by(127.5 + 80 * b); d[4 * k + 2] = v > 0 ? by(255 * v / .024) : 0; d[4 * k + 3] = by(v > 0 ? 170 + 85 * Math.min(1, v / .045) : 255 * (1 - .95 * m[k])); } }
    const tex = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true; tex.name = 'calcium store ' + (arm ? 'arm' : 'heart'); return tex;
  }
  const get = arm => all[arm ? 1 : 0] || (all[arm ? 1 : 0] = FLESH.beside('flesh/calcium store ' + (arm ? 'arm' : 'heart'), () => make(arm))); return (arm, ms) => get(arm)(ms);
})();
// the bed of small round things every skin is set with, one tile that repeats (some 34 by 34 of them, large and small, crowded): r, g how it leans, b how high, a soft lumps. Read by FLESH.FUR, as fine as the picture
FLESH.fur = (() => {
  let tex = null;
  function* make() {
    const N = 512, C = 34, d = new Uint8Array(4 * N * N), h = new Float32Array(N * N), l = new Float32Array(N * N), rnd = (i, j, s) => { let v = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695041) | 0; v = Math.imul(v ^ v >>> 13, 1274126177); return ((v ^ v >>> 16) >>> 0) / 4294967296; }, w = (i, n) => ((i % n) + n) % n;
    const vn = (x, y, n, s) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b), q = rnd(w(i, n), w(j, n), s), r = rnd(w(i + 1, n), w(j, n), s), t = rnd(w(i, n), w(j + 1, n), s), u = rnd(w(i + 1, n), w(j + 1, n), s); return q + (r - q) * f + (t - q) * g + (q - r - t + u) * f * g; };
    for (let y = 0; y < N; y++) { if (y % 4 === 0) yield 0; for (let x = 0; x < N; x++) {
      const X = x / N * C, Y = y / N * C, i = Math.floor(X), j = Math.floor(Y); let best = 0;
      for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const p = w(i + u, C), q = w(j + v, C), r = .30 + .55 * rnd(p, q, 9) ** 1.6, dx = i + u + .5 + .8 * (rnd(p, q, 3) - .5) - X, dy = j + v + .5 + .8 * (rnd(p, q, 8) - .5) - Y, e = 1 - (dx * dx + dy * dy) / (r * r); if (e > 0) best = Math.max(best, Math.sqrt(e) * r); }
      const lump = .6 * vn(X / C * 5, Y / C * 5, 5, 21) + .4 * vn(X / C * 13, Y / C * 13, 13, 22); l[y * N + x] = lump; h[y * N + x] = best + .9 * lump + .12 * vn(X * 3, Y * 3, 3 * C, 23);
    } }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = 4 * (y * N + x), q = v => Math.max(0, Math.min(255, 127.5 + 420 * v)); d[k] = q(h[y * N + w(x + N - 1, N)] - h[y * N + w(x + 1, N)]); d[k + 1] = q(h[w(y + N - 1, N) * N + x] - h[w(y + 1, N) * N + x]); d[k + 2] = 255 * Math.min(1, h[y * N + x] / 1.5); d[k + 3] = 255 * l[y * N + x]; }
    tex = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true; tex.name = 'skins from near'; return tex;
  }
  return FLESH.beside('flesh/skins from near', make);
})();
// a motor's head seen from the side: four round lobes in a square from -1 to 1 (its long axis x). edge: its outline as a ring of points; at: how it leans and how thick it is at a place
FLESH.lobes = (() => {
  const B = [[.10, .10, .62], [.52, -.28, .42], [.34, .46, .40], [-.55, -.12, .38]];
  const at = (x, y, k = 0) => { let g = -9, sum = 0, tx = 0, ty = 0, hh = 0; B.forEach(([a, b, c], i) => { const dx = x - a, dy = .82 * (y - b), r = c * (.94 + .12 * ((k * 13 + i * .37) % 1)), q = 1 - (dx * dx + dy * dy) / (r * r); g = Math.max(g, q); if (q <= 0) return; const w = r * Math.sqrt(q), w3 = w * w * w; tx += w3 * dx / r; ty += w3 * dy / r; hh += w3 * Math.sqrt(q); sum += w3; }); return sum ? [g, tx / sum, ty / sum, hh / sum] : [g, 0, 0, 0]; };
  const edge = n => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); let r = 1.1; while (r > .1 && at(.04 + r * c, .04 + r * s)[0] < 0) r -= .01; return [.04 + r * 1.02 * c, .04 + r * 1.02 * s]; });
  return { B, at, edge };
})();
// the threads' and the motors' own relief, as a picture (512 by 512): the first quarter of its height a thick thread, 171.6 nm of it (12 crowns of beads) by the half of it that one sees; the second a thin one, 145.08 nm (two
// strings of beads round each other); the upper half two heads. r, g how it leans (along, across), b its tone (the heads: how thick), a the heads' tone
FLESH.ropes = (() => {
  let tex = null;
  function* make() {
    const N = 512, d = new Uint8Array(4 * N * N), Q = 128, h1 = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); }, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, by = v => Math.max(0, Math.min(255, 255 * v)), st = Math.PI / 9;
    for (let j = 0; j < N; j++) { if (j % 4 === 0) yield 0; for (let i = 0; i < N; i++) {
      const k = 4 * (j * N + i); let r = .5, g = .5, b = .5, a = .5;
      if (j < Q) {
        const x = (i + .5) / N * 171.6, w = Math.asin((j + .5) / Q * 2 - 1); let best = 0, tx = 0, ty = 0;
        for (let q = -1; q < 2; q++) { const R0 = Math.floor(x / 14.3) + q, a0 = R0 * st, c1 = Math.round((w - a0) / (3 * st)), key = ((R0 % 12) + 12) % 12 * 3.7 + (((R0 + 3 * c1) % 18) + 18) % 18 * 17.3, dx = (x - (R0 + .5 + (h1(key) - .5) * .35) * 14.3) / 7.4, dy = (w - c1 * 3 * st - a0) * 11 / 5.2, e = 1 - dx * dx - dy * dy; if (e > best) { best = e; tx = dx; ty = dy; } }
        const knob = sm(0, .35, best); r += .5 * tx * knob; g += .5 * ty * knob; b = (.62 + .75 * best) / 2;
      } else if (j < 2 * Q) {
        const s = (i + .5) / N * 26, v = (j - Q + .5) / Q * 2 - 1, two = v - .42 * Math.sin(s / 13 * Math.PI), up = two > 0 ? 1 : -1, dx = ((s + (up > 0 ? 0 : .5)) % 1 - .5) * 2, dy = (Math.abs(two) - .45) * 2.1, q = dx * dx + dy * dy, wide = .5 + .5 * Math.cos(s / 13 * 2 * Math.PI);
        r += .5 * Math.max(-1, Math.min(1, dx)); g += .5 * Math.max(-1, Math.min(1, dy * up)); b = (1.12 - .62 * sm(.35, 1.25, q)) * (.74 + .36 * wide) / 2;
      } else {
        const two = i >= 256 ? 1 : 0, x = ((i % 256) + .5 - 128) / 128 / .976, y = (j - 256 + .5 - 128) / 128 / .976, [, tx, ty, hh] = FLESH.lobes.at(x, y, two * .37 + .1), bx = Math.sin(x * 13 + 3 * Math.sin(y * 7 + two * 9)), bz = Math.sin(y * 14 + 3 * Math.sin(x * 8 + two * 5));
        r += .5 * (tx + .13 * bx); g += .5 * (ty + .13 * bz); b = hh; a = (.86 + .20 * hh + .05 * (bx + bz)) / 1.25;
      }
      d[k] = by(r); d[k + 1] = by(g); d[k + 2] = by(b); d[k + 3] = by(a);
    } }
    tex = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 2; tex.needsUpdate = true; tex.name = 'threads and motors'; return tex;
  }
  return FLESH.beside('flesh/threads and motors', make);
})();
// fibres cut across, one tile 1.28 mm wide that repeats (some 20 by 20, large and small side by side): r, g how the cut end leans, b how near the fibre's edge (0 at it), a its tone
FLESH.meat = (() => {
  let tex = null;
  function* make() {
    const N = 512, C = 20, d = new Uint8Array(4 * N * N), h = new Float32Array(N * N), rnd = (i, j, s) => { let v = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695041) | 0; v = Math.imul(v ^ v >>> 13, 1274126177); return ((v ^ v >>> 16) >>> 0) / 4294967296; }, w = i => ((i % C) + C) % C;
    for (let y = 0; y < N; y++) { if (y % 4 === 0) yield 0; for (let x = 0; x < N; x++) {
      const X = x / N * C, Y = y / N * C, i = Math.floor(X), j = Math.floor(Y); let a = 9, bx = 0, by = 0, bs = 0, ci = 0, cj = 0; const P = [];
      for (let v = -2; v < 3; v++) for (let u = -2; u < 3; u++) { const p = w(i + u), q = w(j + v), dx = i + u + .5 + .5 * (q & 1) - .25 + .62 * (rnd(p, q, 3) - .5) - X, dy = j + v + .5 + .62 * (rnd(p, q, 8) - .5) - Y, r = dx * dx + dy * dy, s = .20 * (rnd(p, q, 11) - .5) + .16 * (rnd(w(p >> 2), w(q >> 2), 12) - .5); P.push([dx, dy, s]); if (r - s < a) { a = r - s; bx = dx; by = dy; bs = s; ci = p; cj = q; } }
      let e = 9; for (const [px, py, ps] of P) { const lx = px - bx, ly = py - by, l = Math.hypot(lx, ly); if (l > 1e-6) e = Math.min(e, ((bx + px) * .5 * lx + (by + py) * .5 * ly + .5 * (bs - ps)) / l); }
      const k = 4 * (y * N + x), s = Math.min(1, Math.max(0, (e - .012) / .075)), t = Math.min(1, Math.max(0, (rnd(ci, cj, 5) < .45 ? .70 : .30) + .5 * (rnd(ci, cj, 9) - .5))); h[y * N + x] = s * s * (3 - 2 * s) * (1 + .5 * t) + .55 * (rnd(ci, cj, 6) - .5) * bx + .55 * (rnd(ci, cj, 7) - .5) * by; d[k + 2] = 255 * s * s * (3 - 2 * s); d[k + 3] = 255 * t;
    } }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = 4 * (y * N + x), q = v => Math.max(0, Math.min(255, 127.5 + 150 * v)); d[k] = q(h[y * N + (x + N - 1) % N] - h[y * N + (x + 1) % N]); d[k + 1] = q(h[(y + N - 1) % N * N + x] - h[(y + 1) % N * N + x]); }
    tex = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true; tex.name = 'mu_cut fibres'; return tex;
  }
  return FLESH.beside('flesh/mu_cut fibres', make);
})();
