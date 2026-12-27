// What the virus's place at the cell's door gets from us (the set is the flu story's own, packages/infection/src/sets/virus.js; src/wings/nose.mjs puts this in): the net of actin close under the skin,
// a few proteins in the clear cell instead of thousands, and over the skin the thin slime, its long threads winding through. Pieces are laid end to end; lengths nm.
const FLU = (() => {
  const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), rnd = s => () => { s = Math.imul(s, 48271) % 2147483647; return (s & 0xffffff) / 16777216; };
  const piece = (geo, a, b, tint) => { d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); q.setFromUnitVectors(up, d); return { geo, at: [a[0], a[1], a[2], 1], q: [q.x, q.y, q.z, q.w], tint }; };
  // threads that branch at 70 degrees (Arp2/3), all within some 70 nm of the skin (y 0), behind the cut (z 0) and clear of the place under the virus
  function cortex(geo, step) {
    const r = rnd(911), out = [], go = (x, y, z, a, b, n, deep, id) => {
      for (let k = 0; k < n; k++) { a += (r() - .5) * .08; b += (r() - .5) * .06 + (y > -20 ? -.05 : y < -58 ? .05 : 0); const e = [x + step * Math.cos(a) * Math.cos(b), y + step * Math.sin(b), z + step * Math.sin(a) * Math.cos(b)]; if (e[2] > -7 || e[1] > -11 || e[2] < -420) break; const s = 205 - 30 * r(); out.push(piece(geo(z), [x, y, z], e, [s, s, s * .94, 255 * ((id * .37) % 1)])); if (deep < 2 && k && r() < .3) go(x, y, z, a + (r() < .5 ? 1.22 : -1.22), b + (r() - .5) * .3, 2 + Math.floor(3 * r()), deep + 1, id + .5 + k); [x, y, z] = e; } };
    for (let i = 0; i < 13; i++) go((r() - .5) * 620, -14 - 34 * r(), -10 - 300 * Math.pow(r(), 1.3), 6.28 * r(), (r() - .5) * .2, 4 + Math.floor(6 * r()), 0, i); return out;
  }
  // the slime's threads: from one side to the other, over and behind the virus, never before it
  function slime(geo, step) {
    const r = rnd(77), out = []; for (let i = 0; i < 12; i++) {
      let z = -90 - 560 * Math.pow((i + r()) / 12, 1.1), x = -(330 - .55 * z), y = 50 + (270 - .25 * z) * r(), a = (r() - .5) * .8, b = (r() - .5) * .8, da = 0, db = 0; const wide = 330 - .55 * z;
      for (let k = 0; k < 60 && x < wide; k++) { da = .72 * da + (r() - .5) * .62 - .10 * a; db = .72 * db + (r() - .5) * .62 - .09 * b + (y < 40 ? .16 : y > 430 ? -.16 : 0); a += da; b += db; const e = [x + step * Math.cos(a) * Math.cos(b), y + step * Math.sin(b), z + step * Math.sin(a) * Math.cos(b)], m = [(x + e[0]) / 2, (y + e[1]) / 2 - 80, (z + e[2]) / 2 + 20]; if (Math.hypot(...m) > 112 && e[1] > 14 && e[2] < -30) { const s = (236 + 19 * r()) * (1 + Math.max(-600, z) / 1500); out.push(piece(geo(z), [x, y, z], e, [s, s, s, 255 * ((i * .37) % 1)])); } [x, y, z] = e; }
    } return out;
  }
  return { cortex, slime };
})();
