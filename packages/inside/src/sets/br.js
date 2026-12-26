// What the way down the brain shares (br_fold, br_block, br_cell, br_syn). A file of helpers, not a set.
//   BR.level(set, world)   a level of the way, in metres of the branch's frame: origin at SITE on the brain's skin over the hand area, +z level out of the head, +y the person's up
//   BR.unit                quaternion of the block's own frame in it: X to the person's back, Y out of the brain (the skin 0, down into it negative), Z towards you, 0 at the cut; micrometres (models/br_grow.py)
//   BR.of(x, y, z)         a place of the block (micrometres) in the branch's frame (metres)
//   BR.T                   the thorn the way goes to, in the block's frame;  BR.hi: a computer's data (else a headset's or a phone's)
//   BR.cel(giver, file)    another story's model file of the older kind ('CEL1', tools/forms/kit.py pack): { ready, mesh(name), array(name), head }, read where it lies
const BR = (() => {
  const UM = 1e-6, TILT = 40, D = Math.PI / 180, q = [Math.sin(TILT * D / 2), 0, 0, Math.cos(TILT * D / 2)];   // (the skin's own way out stands 50 degrees over the level there: models/br_site.json, frame)
  const of = (x, y, z) => { const o = [0, 0, 0]; wayPath.turn(q, [x * UM, y * UM, z * UM], o); return o; }, T = [110.1, -774.6, .3];
  const hi = !/OculusBrowser|Quest|Pico|Wolvic|Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) && !/[?#&]headset\b/.test(location.href) && (navigator.deviceMemory || 8) >= 4;
  // Until the branch hangs in the story as a wing of its own (SPEC.md 9.3), its view is worked out here from the story's: the same view, told in the branch's own metres
  let B = TRIP, sync = () => {};
  if (typeof mountOf === 'function') {
    B = wayPath([[0, [0, 0, 0], 1, [0, 0, 0, 1]], [10, [0, 0, 0], 1, [0, 0, 0, 1]]], { far: 40 }); const M = { at: [0, 0, 0], q: [0, 0, 0, 1], k: 1 }, d = [0, 0, 0], f = [0, 0, 0], a = new THREE.Quaternion(), b = new THREE.Quaternion();
    sync = S => { const V = TRIP.view, on = V.organ === 'brain', P = TRIP.pose(S.trip_at || 0), o = B.own; o.u = 1; if (!on) { o.lw = 9; o.n++; return; } mountOf(V.who, 'brain', M); for (let c = 0; c < 3; c++) d[c] = P.f[c] - M.at[c]; wayPath.back(M.q, d, f); for (let c = 0; c < 3; c++) o.f[c] = f[c] / M.k; o.lw = P.lw - Math.log10(M.k); a.set(P.q[0], P.q[1], P.q[2], P.q[3]); b.set(M.q[0], M.q[1], M.q[2], M.q[3]); a.multiply(b); o.q[0] = a.x; o.q[1] = a.y; o.q[2] = a.z; o.q[3] = a.w; o.n++; };
  }
  const level = (set, w) => { const L = B.level(set, w), put = L.put; L.put = S => { sync(S); return put(S); }; return L; };
  const files = {}, KIND = { int16: Int16Array, uint8: Uint8Array, float32: Float32Array, uint16: Uint16Array, int32: Int32Array, uint32: Uint32Array, int8: Int8Array };
  function cel(giver, file) {
    const k = giver + '/' + file; if (files[k]) return files[k]; const F = files[k] = { ready: false, error: null }, url = typeof HOST !== 'undefined' && HOST.pkgUrl ? HOST.pkgUrl(giver, 'data/' + file + '.bin') : pkgUrl('../' + giver + '/data/' + file + '.bin');
    fetch(url).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(b => { const n = new DataView(b).getUint32(4, true); F.head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))); F.at = 8 + n; F.b = b; F.ready = true; }).catch(e => { F.error = new Error(`${giver}'s ${file} could not be read: ${e.message}`); });
    F.array = n => { const a = F.head.arrays[n]; return new KIND[a.t](F.b, F.at + a.o, a.n); };
    // position (4 int16, of m.s about m.c), normal, colour (square roots; how thin), light (open, sky, sun, gloss), corners
    F.mesh = n => { const m = F.head.meshes[n], A = (T, o) => new T(F.b, F.at + o, m.n * 4), ix = new Uint32Array(m.i), b = new Uint8Array(F.b, F.at + m.ix, m.ib); for (let i = 0, p = 0, h = 0; i < m.i; i++) { let v = b[p++], c = v & 127, s = 7; while (v > 127) { v = b[p++]; c |= (v & 127) << s; s += 7; } const x = h - (c & 1 ? -(c + 1) / 2 : c / 2); ix[i] = x; if (x >= h) h = x + 1; } return { n: m.n, s: m.s, c: m.c, p: A(Int16Array, m.p), nr: A(Int8Array, m.nr), col: A(Uint8Array, m.co), lit: A(Uint8Array, m.l), ix }; };
    return F;
  }
  return { UM, q, of, T, hi, level, cel, trip: () => B };
})();
