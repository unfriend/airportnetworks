// What the levels of the way down the brain share (br_fold, br_block, br_cell, br_syn; src/wings/brain.mjs hangs them in). A file of helpers, not a set. The branch's frame: metres, origin SITE on
// the brain's skin over the hand area, +z level out of the head, +y the person's up.
//   BR.q                   the turn of the block's own frame in it: X to the person's back, Y out of the brain (the skin 0, down into it negative), Z towards you, 0 at the cut; micrometres (models/br_grow.py)
//   BR.of(x, y, z)         a place of the block (micrometres) in the branch's frame (metres);   BR.T   the thorn the way goes to, in the block's
//   BR.hi                  a computer's data (else a headset's or a phone's)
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
  return { UM, q, of, T, hi, cel };
})();
