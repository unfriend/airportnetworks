// What the levels of the way down the brain share (br_fold, br_block, br_cell, br_syn; src/wings/brain.mjs hangs them in). A file of helpers, not a set. The branch's frame: metres, origin SITE on
// the brain's skin over the hand area, +z level out of the head, +y the person's up.
//   BR.q                   the turn of the block's own frame in it: X to the person's back, Y out of the brain (the skin 0, down into it negative), Z towards you, 0 at the cut; micrometres (models/br_grow.py)
//   BR.of(x, y, z)         a place of the block (micrometres) in the branch's frame (metres);   BR.T   the thorn the way goes to, in the block's
//   BR.hi                  a computer's data (else a headset's or a phone's)
//   BR.lean(L, who)       turns a level about SITE as the head of `who` holds the brain (models/organs_brain.py's pose against the upright branch), less and less as one comes near: upright from lw -2.1
//   BR.cel(giver, file)    another story's model file of the older kind ('CEL1', tools/forms/kit.py pack): { ready, error, mesh(name), array(name), head }, read where it lies
const BR = (() => {
  const UM = 1e-6, TILT = 40, D = Math.PI / 180, q = [Math.sin(TILT * D / 2), 0, 0, Math.cos(TILT * D / 2)];   // (the skin's own way out stands 50 degrees over the level there: models/br_site.json, frame)
  const of = (x, y, z) => { const o = [0, 0, 0]; wayPath.turn(q, [x * UM, y * UM, z * UM], o); return o; }, T = [110.1, -774.6, .3];
  const hi = !/OculusBrowser|Quest|Pico|Wolvic|Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) && !/[?#&]headset\b/.test(location.href) && (navigator.deviceMemory || 8) >= 4;
  const files = {}, KIND = { int16: Int16Array, uint8: Uint8Array, float32: Float32Array, uint16: Uint16Array, int32: Int32Array, uint32: Uint32Array, int8: Int8Array };
  function cel(giver, file) {
    const k = giver + '/' + file; if (files[k]) return files[k]; const F = files[k] = { ready: false, error: null };
    fetch(HOST.pkgUrl(giver, 'data/' + file + '.bin')).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(b => { const n = new DataView(b).getUint32(4, true); F.head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))); F.at = 8 + n; F.b = b; F.ready = true; }).catch(e => { F.error = new Error(`${giver}'s ${file} could not be read: ${e.message}`); });
    F.array = n => { const a = F.head.arrays[n]; return new KIND[a.t](F.b, F.at + a.o, a.n); };
    // position (4 int16, of m.s about m.c), normal, colour (square roots; how thin), light (open, sky, sun, gloss), corners
    F.mesh = n => { const m = F.head.meshes[n], A = (T, o) => new T(F.b, F.at + o, m.n * 4), ix = new Uint32Array(m.i), b = new Uint8Array(F.b, F.at + m.ix, m.ib); for (let i = 0, p = 0, h = 0; i < m.i; i++) { let v = b[p++], c = v & 127, s = 7; while (v > 127) { v = b[p++]; c |= (v & 127) << s; s += 7; } const x = h - (c & 1 ? -(c + 1) / 2 : c / 2); ix[i] = x; if (x >= h) h = x + 1; } return { n: m.n, s: m.s, c: m.c, p: A(Int16Array, m.p), nr: A(Int8Array, m.nr), col: A(Uint8Array, m.co), lit: A(Uint8Array, m.l), ix }; };
    return F;
  }
  // (the two heads look a little to their left and nod: the difference to the branch's upright frame, faced 105 degrees: fit.mjs, lean, from the brain's own place in the file)
  const C105 = Math.cos(105 * D), S105 = Math.sin(105 * D), LEAN = Object.fromEntries(['w', 'm'].map(k => { const l = FITS[k].lean; return [k, [l[0] * C105 - l[2] * S105, l[1], l[0] * S105 + l[2] * C105, l[3]]]; })), back = [-q[0], 0, 0, q[3]], a = [0, 0, 0, 1], times = (g, b) => { const x = g.x, y = g.y, z = g.z, w = g.w; g.set(w * b[0] + x * b[3] + y * b[2] - z * b[1], w * b[1] - x * b[2] + y * b[3] + z * b[0], w * b[2] + x * b[1] - y * b[0] + z * b[3], w * b[3] - x * b[0] - y * b[1] - z * b[2]); };
  function lean(L, who) { let e = Math.max(0, Math.min(1, (-1.15 - L.lw) / .95)); e = e * e * (3 - 2 * e); if (e >= 1) return; const l = LEAN[who === 'm' ? 'm' : 'w'], h = Math.acos(l[3]), n = Math.sin(h), k = Math.sin(h * (1 - e)) / n, g = L.g.quaternion; a[0] = l[0] * k; a[1] = l[1] * k; a[2] = l[2] * k; a[3] = Math.cos(h * (1 - e)); times(g, back); times(g, a); times(g, q); }
  return { UM, q, of, T, hi, cel, lean };
})();
