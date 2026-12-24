// The story's models (FORMS): reads data/<file>.bin (written by tools/forms/run.mjs, the format in tools/forms/pack.mjs) and
// hands out geometries, crowds, pictures and numbers. A helpers file, not a set.
//   FORMS.load(files) -> done(ms)    fetch them all at once; call done(ms) each load step until it says true (10 ms a call)
//   FORMS.sort(name, px0)            for a crowd of over 500 copies, before swarm(name, mat, px0): `yield* FORMS.sort(..)` puts its copies
//                                    in order a level a piece (the same px0 function to both), so swarm itself is quick
//   FORMS.away(work, arg, got, lost) work's own text run in a Worker (it may name nothing outside itself): work(arg, give); each
//                                    give(value, buffers to hand over) comes to got(value). false: no Worker here; lost(why): it failed
//   FORMS.geo(name, level = 0)       a mesh's geometry, finest first (a crowd's name: its copies on it); userData: box, thickMax, tris, leave
//   FORMS.crowd(name)  FORMS.tex(name) (its slopes: name + '.nrm')  FORMS.anchor(name)  FORMS.stats(name)
//   FORMS.table(name)                a big table of numbers of the sets' own (src/tables.mjs; 'places.lob.cells'), as it stands in its source: PL reads its own so
//   FORMS.figure(name, level => material) -> Group     all levels of one model; g.at(Z, px) shows the one its size asks for
//   FORMS.swarm(name, level => material, px0) -> Group a crowd, each copy at the level its own size asks for; g.at(Z)
//   FORMS.trim(mesh, Z)              draws only the clusters that have not left yet (a mesh stored in leaving order)
//   FORMS.dispose()                  lets every picture and the files go, those still on their way too (the story's dispose, last)
// The files are fetched, inflated and read, and their pictures decoded, in a Worker made from this file's own text (unpack); what comes
// back is handed over, not copied, and only wrapped here. Without a Worker, or when it fails, the same is done here in slices.
// After load nothing is made, uploaded or sorted: at() sets visible, draw ranges, copy counts and uniforms alone.
const FORMS = (() => {
  const BORN = 0.3, MORPH = 0.2, SMALL = 8 / 12;   // decades to be born and to grow finer; first seen at 2/3 of the coarsest level's px
  const TYPE = { u8: Uint8Array, u16: Uint16Array, s16: Int16Array, u32: Uint32Array, f32: Float32Array, s32: Int32Array, f64: Float64Array };   // (the last two: tables only)
  // the arrays as attributes: numbers a vertex, whether they are read as 0..1 (or -1..1)
  const ATTR = { position: [3, 1], aN: [2, 1], aCol: [4, 1], aBake: [4, 1], aKind: [4, 1], aUv: [2, 1], aFrom: [3, 1], aFromN: [2, 1], aCut: [2, 1], iPos: [4, 0], iQuat: [4, 1], iTint: [4, 1], iWin: [2, 0] };
  const files = {}, meshes = {}, crowds = {}, texs = {}, anchors = {}, stats = {}, tables = {}, jobs = [];
  const open_ = new Set(), shut = b => { open_.delete(b); if (b && b.close) b.close(); };   // (the browser's pictures not closed yet)
  let waiting = 0, failed = null, turn = 0;   // (turn: dispose ends one; what arrives from an ended one is let go)
  const clamp = x => (x < 0 ? 0 : x > 1 ? 1 : x), ease = x => { const t = clamp(x); return t * t * (3 - 2 * t); }, decades = (px, from) => Math.log10((px > 1e-9 ? px : 1e-9) / from);
  const get = (kind, all, name) => { const v = all[name]; if (!v) throw new Error(`FORMS: no ${kind} '${name}' (files: ${Object.keys(files).join(', ') || 'none'})`); return v; };

  // ---- away from the frames ----
  const crew = new Set();   // (what ends each Worker still at work)
  function away(work, arg, got, lost) {
    if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return false;
    let w = null, url = '', t = 0, quiet = 0;
    const end = () => { clearTimeout(t); crew.delete(end); if (w) w.terminate(); w = null; if (url) URL.revokeObjectURL(url); url = ''; }, fail = why => { if (crew.has(end)) { end(); lost(why); } };
    try {
      url = URL.createObjectURL(new Blob([`postMessage(0); setInterval(() => postMessage(0), 2000);\nPromise.resolve().then(() => (${work})(${JSON.stringify(arg)}, (v, own) => postMessage([v], own || []))).then(() => postMessage(1), e => postMessage(String(e && e.message || e)));`], { type: 'text/javascript' }));
      w = new Worker(url);
    } catch (e) { if (url) URL.revokeObjectURL(url); return false; }
    // (it says every 2 s that it lives, however slow its files: four looks 5 s apart without a word and it is taken for dead. Looks, not one long wait: a
    // page put to sleep wakes with its timers due and the Worker's words still on their way)
    const look = () => { if (++quiet > 3) fail('it went silent'); else t = setTimeout(look, 5000); };
    crew.add(end); t = setTimeout(() => fail('it never began'), 5000);
    w.onmessage = e => { const m = e.data; if (!crew.has(end)) return; quiet = 0; clearTimeout(t); t = setTimeout(look, 5000); if (Array.isArray(m)) got(m[0]); else if (m === 1) end(); else if (m !== 0) fail(m); };
    w.onerror = e => { if (e && e.preventDefault) e.preventDefault(); fail(e && e.message || 'an error'); }; w.onmessageerror = () => fail('a message it could not read');
    return true;
  }
  // (in the Worker, so it names nothing of this file's) one file after the other in the order asked for, all fetched at once: { name, buf, head, pics }, or
  // { name, err }. pics: each map's bytes, colour and alpha joined, as picture() below joins them
  async function unpack(list, give) {
    const got = list.map(async f => { const r = await fetch(f[1]); if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }); for (const g of got) g.catch(() => {});
    const flat = async (part, w, h) => {
      const b = await createImageBitmap(new Blob([part], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), x = new OffscreenCanvas(b.width, b.height).getContext('2d', { willReadFrequently: true });
      x.drawImage(b, 0, 0); const d = x.getImageData(0, 0, b.width, b.height); b.close(); return d;
    };
    for (let i = 0; i < list.length; i++) {
      const name = list[i][0];
      try {
        let buf = await got[i]; const z = new Uint8Array(buf, 0, 2);
        if (z[0] === 0x1f && z[1] === 0x8b) buf = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
        const dv = new DataView(buf), n = dv.getUint32(4, true); if (dv.getUint32(0, true) !== 0x31463344) throw new Error('is not a D3F1 file');
        const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), base = Math.ceil((8 + n) / 4) * 4, pics = {}, own = [buf];
        for (const k in head.maps) {
          const m = head.maps[k], p = pics[k] = {}, part = a => flat(new Uint8Array(buf, base + a[0], a[1])), keep = (d, to) => { p[to] = { w: d.width, h: d.height, buf: d.data.buffer }; own.push(d.data.buffer); };
          if (m.nrm) keep(await part(m.nrm), 'nrm');
          if (m.col) { const c = await part(m.col), o = c.data; if (m.alpha) { const a = (await part(m.alpha)).data; for (let j = 0; j < o.length; j += 4) o[j + 3] = a[j]; } if (/\.r$/.test(k)) { const r = new Uint8ClampedArray(o.length / 4); for (let j = 0; j < r.length; j++) r[j] = o[4 * j]; keep({ width: c.width, height: c.height, data: r }, 'col'); } else keep(c, 'col'); }
        }
        give({ name, buf, head, pics }, own);
      } catch (e) { give({ name, err: String(e && e.message || e) }); }
    }
  }

  // ---- reading ----
  const unzip = b => { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; };
  // (left: what a file still has to come or to be made of it, for ready())
  const job = (e, f) => { e.left++; jobs.push(ms => { const r = f(ms); if (r !== false) e.left--; return r; }); }, ready = names => names.every(f => files[f] && !files[f].left);
  function load(names) {
    const mine = turn, want = names.filter(f => !files[f]); for (const f of want) { files[f] = { name: f, buf: null, left: 1 }; waiting++; }
    const left = new Set(want), here = () => { for (const f of left) byHand(files[f]); left.clear(); };
    // (whole addresses: a Worker made from text has no folder of its own)
    if (want.length && !away(unpack, want.map(f => { const u = pkgUrl('data/' + f + '.bin'); return [f, typeof location === 'undefined' ? u : new URL(u, location.href).href]; }), v => {
      if (mine !== turn || !left.delete(v.name)) return; const e = files[v.name]; if (v.err) { byHand(e); return; }   // (a file it could not read is asked for once more here, and says why)
      e.buf = v.buf; e.head = v.head; e.pics = v.pics; job(e, () => open(e)); e.left--; waiting--;
    }, () => { if (mine === turn) here(); })) here();
    return done;
  }
  // the old way, on the page itself: where there is no Worker, or its work failed
  function byHand(e) {
    const mine = turn, f = e.name;
    fetch(pkgUrl('data/' + f + '.bin')).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(unzip)
      .then(b => { if (mine !== turn) return; e.buf = b; job(e, () => open(e)); e.left--; waiting--; }).catch(x => { if (mine !== turn) return; failed = failed || new Error(`data/${f}.bin: ${x.message}`); waiting--; });
  }
  // one slice: at most about `ms`; true when everything is in
  function done(ms = 10) {
    if (failed) throw failed; const t0 = performance.now();
    while (jobs.length && performance.now() - t0 < ms) { const j = jobs.shift(); if (j(ms - (performance.now() - t0)) === false) jobs.unshift(j); }
    return !jobs.length && !waiting;
  }
  function open(e) {
    const dv = new DataView(e.buf); if (dv.getUint32(0, true) !== 0x31463344) throw new Error(`data/${e.name}.bin is not a D3F1 file`);
    const n = dv.getUint32(4, true), h = e.head || JSON.parse(new TextDecoder().decode(new Uint8Array(e.buf, 8, n))), base = Math.ceil((8 + n) / 4) * 4; e.head = h;
    const view = a => (a[2] === 'f64' ? new Float64Array(e.buf.slice(base + a[0], base + a[0] + 8 * a[1])) : new TYPE[a[2]](e.buf, base + a[0], a[1])), once = (all, k, v) => { if (all[k]) throw new Error(`FORMS: '${k}' is in two files (${e.name} is one)`); all[k] = v; };
    for (const k in h.anchors) once(anchors, k, { v: h.anchors[k] });
    for (const k in h.tables) once(tables, k, { v: h.tables[k], view, is: null });
    stats[e.name] = h.stats || {}; for (const k in h.stats) if (h.stats[k] && h.stats[k].px) stats[k] = h.stats[k];
    for (const k in h.meshes) { const L = []; once(meshes, k, L); h.meshes[k].forEach((l, i) => job(e, () => { L[i] = geoOf(k + ' ' + i, l, view); })); }
    for (const k in h.crowds) { const c = h.crowds[k], A = c.arrays; once(crowds, k, { of: c.of, n: c.n, pos: view(A.iPos), quat: view(A.iQuat), tint: view(A.iTint), win: view(A.iWin), geos: [] }); }
    // (the Worker's pictures are plain bytes by now)
    if (e.pics) { for (const k in e.pics) { const p = e.pics[k], put = (q, name, colour) => job(e, () => { texs[name] = texOf(new THREE.DataTexture(new Uint8Array(q.buf), q.w, q.h, one(k) ? THREE.RedFormat : THREE.RGBAFormat), name, colour && !one(k), h.maps[k]); }); if (p.nrm) put(p.nrm, k + '.nrm', false); if (p.col) put(p.col, k, true); } e.pics = null; return; }
    for (const k in h.maps) { const m = h.maps[k], part = a => createImageBitmap(new Blob([new Uint8Array(e.buf, base + a[0], a[1])], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); picture(e, k, m, part); }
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
  function picture(e, name, m, part) {
    const mine = turn, want = [m.col, m.alpha, m.nrm].map(a => (a ? part(a).then(b => { if (mine === turn) open_.add(b); else shut(b); return b; }) : null)); waiting++; e.left++;
    Promise.all(want).then(([col, alpha, nrm]) => {
      if (mine !== turn) return; waiting--; e.left--; if (nrm) job(e, () => { texs[name + '.nrm'] = texOf(new THREE.Texture(nrm), name + '.nrm', false, m); });
      const lone = one(name); if (!col) return; if (!alpha && !lone) { job(e, () => { texs[name] = texOf(new THREE.Texture(col), name, true, m); }); return; }
      const w = col.width, h = col.height, out = new Uint8Array((lone ? 1 : 4) * w * h), ctx = b => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0, w, h); shut(b); return x; };
      let A = null, B = null, y = 0; job(e, () => { A = ctx(col); }); job(e, () => { if (alpha) B = ctx(alpha); }); job(e, ms => {
        const t0 = performance.now(); while (y < h && performance.now() - t0 < ms) { const r = Math.min(16, h - y), a = A.getImageData(0, y, w, r).data; if (lone) { for (let i = 0, o = w * y; i < w * r; i++) out[o + i] = a[4 * i]; y += r; continue; } const b = B.getImageData(0, y, w, r).data, o = 4 * w * y; for (let i = 0; i < 4 * w * r; i += 4) { out[o + i] = a[i]; out[o + i + 1] = a[i + 1]; out[o + i + 2] = a[i + 2]; out[o + i + 3] = b[i]; } y += r; }
        if (y < h) return false; texs[name] = texOf(new THREE.DataTexture(out, w, h, lone ? THREE.RedFormat : THREE.RGBAFormat), name, !lone, m); return true;
      });
    }).catch(x => { if (mine !== turn) return; failed = failed || new Error(`the picture '${name}': ${x.message}`); waiting--; });
  }
  // (a picture whose name ends in .r holds one number a texel: a quarter of the room on the card)
  const one = name => /\.r$/.test(name);
  function texOf(t, name, colour, m) {
    t.name = 'form ' + name; t.flipY = false; t.wrapS = t.wrapT = m.repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4;
    if (colour) { if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace; else t.encoding = THREE.sRGBEncoding; }   // (r128 is a developer's choice)
    t.needsUpdate = true; return t;
  }

  // a table as its source has it: lists of numbers, lists of lists, objects; made when first asked for, then kept
  function table(name) {
    const t = tables[name]; if (!t) throw new Error(`FORMS: the table '${name}' is not in yet (files: ${Object.keys(files).join(', ') || 'none'}): ask for it in the set's build, not where the set is made`);
    const make = v => {
      if (Array.isArray(v)) return v.map(make); if (!v || typeof v !== 'object') return v; if (!v.$) { const o = {}; for (const k in v) o[k] = make(v[k]); return o; }
      const a = Array.from(t.view(v.$)); if (!v.n) return a; let at = 0; return Array.from(t.view(v.n), n => a.slice(at, at += n));
    };
    return t.is || (t.is = make(t.v));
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
    let m = mat(i); if (had.includes(m)) { const U = m.uniforms || {}, [a, b] = L[i].userData.box, v = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }); m = m.clone(); m.uniforms = Object.assign({}, U, { uBox0: v(...a), uBox1: v(...b), uFoot: v(a[0] + b[0] / 2, a[1], a[2] + b[2] / 2), uThickMax: { value: L[i].userData.thickMax }, uMorph: { value: 1 }, uBorn: { value: 1 }, uSwap: { value: new THREE.Vector3(1, 0, .03) } }); }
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
        D3.melt(o.material, old ? Infinity : here, old ? here : -Infinity, w, G.low && !old ? -.0004 : undefined);   // (low: something lies on it, so its new level may not stand the usual hair nearer)
        const n = trim(o, Z); if (o.visible) { G.draws++; G.tris += n; }
      }
      return k;
    };
    // what at(Z, px) draws, { draws, tris }, without a change (for a set's counts)
    G.count = (Z, px) => { const c = { draws: 0, tris: 0 }, k = level(px), n = i => { const t = left(L[i], Z) / 3; if (t) { c.draws++; c.tris += t; } }; if (k >= 0) { n(k); if (k < last && decades(px, P[k]) < D3.meltW(Z)) n(k + 1); } return c; };
    return G;
  }
  // a crowd's copies on each level: a copy is there from its Zin, on the coarsest level; the next takes over where it has
  // grown to that level's px (it is `from` px wide at its Zin; or px0(i, l) is given: its px at Z 0, as level l should take it), up to its own Zout.
  // Every level keeps only the copies that ever reach it, in leaving order
  const copies = (name, c, px0) => { const g = sorted(name, c, px0); let r; do r = g.next(); while (!r.done); return r.value; };
  function* sorted(name, c, px0) {
    if (px0 && c.own && c.own.px0 === px0) return c.own.out;
    if (c.geos.length && !px0) return c.geos;
    const L = get('mesh', meshes, c.of), P = pxOf(c.of, L.length), last = L.length - 1, from = P[last] * SMALL, W = c.win, start = (i, l) => (l === last ? W[2 * i] : px0 ? Math.min(W[2 * i], Math.log10(px0(i, l) / P[l])) : W[2 * i] - Math.log10(P[l] / from)), out = [];
    for (let l = 0; l <= last; l++) {
      const I = []; for (let i = 0; i < c.n; i++) { if (i % 1024 === 1023) yield; const a = start(i, l), b = Math.max(W[2 * i + 1], l ? start(i, l - 1) : -Infinity); if (a > b) I.push([i, a, b]); }
      yield; I.sort((p, q) => p[2] - q[2] || p[0] - q[0]); yield;
      const n = I.length, pick = (a, k) => { const o = new a.constructor(k * n); for (let j = 0; j < n; j++) for (let e = 0; e < k; e++) o[k * j + e] = a[k * I[j][0] + e]; return o; }, win = new Float32Array(2 * n); let top = -Infinity; I.forEach((e, j) => { win[2 * j] = e[1]; win[2 * j + 1] = e[2]; top = Math.max(top, e[1]); });
      yield; const g = new THREE.InstancedBufferGeometry(), s = L[l]; g.name = `${name} ${l}`; g.index = s.index; for (const k in s.attributes) g.setAttribute(k, s.attributes[k]);
      for (const [k, a] of [['iPos', pick(c.pos, 4)], ['iQuat', pick(c.quat, 4)], ['iTint', pick(c.tint, 4)], ['iWin', win]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(a, ATTR[k][0], !!ATTR[k][1]));
      g.userData = Object.assign({}, s.userData, { leave: null, win, n, top, ins: Float32Array.from(I, e => e[1]).sort() }); g.boundingSphere = s.boundingSphere; g.instanceCount = 0; out.push(g);
    }
    if (!px0) c.geos = out; else c.own = { px0, out };
    return out;
  }
  // on every level but the coarsest a copy is not born again: it starts on the coarser level's surface and grows out of it,
  // each at its own time: sets/look.js does so where D3_GROWN is defined
  function grown(m) {
    m.defines = m.defines || {}; if (!m.defines.D3_GROWN) { m.defines.D3_GROWN = 1; m.needsUpdate = true; } return m;
  }
  const grew = m => ((m.userData.d3 && m.userData.d3.defs) || m.defines).D3_GROWN;   // (its defines are put by once its text is lean: D3.lean)
  function swarm(name, mat, px0) {
    const c = get('crowd', crowds, name), S = copies(name, c, px0), last = S.length - 1, G = new THREE.Group(), own = each(S, mat), M = S.map((g, i) => { const m = own(i); if (!(m.defines && m.defines.D3_CROWD)) { m.defines = Object.assign(m.defines || {}, { D3_CROWD: 1 }); m.needsUpdate = true; } if (i < last) grown(m); const o = solo(g, m, `${name} ${i}`); o.renderOrder = .01 * (last - i); G.add(o); return o; });
    G.name = name; G.draws = G.tris = 0;
    // the prefix that has not left (one that gives way to the next level stays while the two melt over: D3.meltW); the shader hides
    // those not born yet. Gives how many copies are drawn. (The coarsest level's births melt too where its set has given it D3_GROWN:
    // its shader writes their share as alpha, and unblended that is your room in AR)
    G.at = Z => {
      let all = 0; const w = D3.meltW(Z); G.draws = G.tris = 0;
      for (let i = 0; i <= last; i++) { const g = S[i], u = g.userData, n = Z <= u.top ? under(u.win, u.n, Z + w, 2, 1) : 0; g.instanceCount = n; if (n) D3.melting(M[i].material, n > under(u.win, u.n, Z, 2, 1) || ((i < last || grew(M[i].material)) && under(u.ins, u.n, Z + w, 1, 0) > under(u.ins, u.n, Z, 1, 0))); M[i].visible = n > 0; if (n) { G.draws++; G.tris += n * u.tris; all += n; } }
      return all;
    };
    return G;
  }
  // (geometries are let go with the scene that shows them; the pictures and the files' memory here)
  function dispose() { for (const end of [...crew]) end(); turn++; waiting = 0; failed = null; jobs.length = 0; for (const k in texs) { texs[k].dispose(); delete texs[k]; } for (const b of [...open_]) shut(b); for (const all of [files, meshes, crowds, anchors, stats, tables]) for (const k in all) delete all[k]; }
  return {
    load, ready, geo, table, levels: name => (crowds[name] ? get('mesh', meshes, crowds[name].of) : get('mesh', meshes, name)).length, figure, swarm, trim, dispose, away, sort: (name, px0) => sorted(name, get('crowd', crowds, name), px0), crowd: name => get('crowd', crowds, name), tex: name => get('picture', texs, name), anchor: name => (anchors[name] ? anchors[name].v : null), stats: name => stats[name] || {},
    has: (kind, name) => !!({ mesh: meshes, crowd: crowds, tex: texs, anchor: anchors })[kind][name],
  };
})();
if (typeof module !== 'undefined') module.exports = { FORMS };
