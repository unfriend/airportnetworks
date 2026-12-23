// What surrounds you from the cell to the helix (Z -4.4 to -8.4), beside the levels, not one of them: AROUND.
//   Wherever you look there is more of the same world, going on into depth. It is made of some hundred things, each at a place of
//   its own in space: pictures of pieces of the real liver, the real cell, the real chromatin, thread and proteins (data/around.bin,
//   taken of those sets by src/models/around-shoot.mjs) that face the seat's eye point (not your head: they stand still as it moves). A thing has its place in the
//   world, so it drifts outwards from the focus as everything does; the next ones come nearer in, small: whenever you look, something
//   slowly passes. With distance each goes over into the colour that lies behind everything (d3Far).
//   One draw. All of it grows about the focus alike, so what lies behind what never changes: sorted once, the furthest first, and
//   laid over each other with soft edges. They stand before the backdrop and behind whatever is whole; none writes a depth.
//   AR: none of it. Your room is what lies behind, and pictures in it read as stains (all of it) or as litter (a few by the model).
// A pure function of Z. AROUND.make builds it in slices; AROUND.apply goes last in diveApply.
const AROUND = (() => {
  const E = [0, .7 / .36, 1.2 / .36], EL = Math.hypot(...E), D2R = Math.PI / 180;
  // The kinds, each a scale of the world. tiles: which pictures; z: from, whole, till, gone (Z); born: the Z at which its first and its last come in; many: how many a
  // decade; wide: how wide they look from the focus (degrees); r0: how far off it they come in (units); knot: how many stand together, how far apart (degrees);
  // ink: over their own light; late: how much later the low ones come, while the neighbours' cells still stand there; show: how strong they stand out of the air close to
  const KINDS = [
    { tiles: /^liver/, z: [-4.32, -4.52, -4.87, -4.984], born: [-3.8, -4.95], many: 330, wide: [34, 50], r0: [8, 12], knot: [2, 26], ink: [.68, .40, .40], show: .74 },
    { tiles: /^cyto/, z: [-4.96, -5.13, -5.62, -6.0], late: .16, born: [-4.5, -5.65], many: 270, wide: [28, 44], r0: [8, 12.5], knot: [3, 22], ink: [.6, .64, .64], show: .85 },
    { tiles: /^cyto/, z: [-4.96, -5.13, -5.62, -6.0], late: .16, born: [-4.55, -5.7], many: 150, wide: [13, 24], r0: [6, 9], knot: [4, 14], ink: [.64, .68, .68], show: .85 },
    { tiles: /^(body|stack|sugar)/, z: [-4.98, -5.18, -5.62, -5.95], late: .14, born: [-4.6, -5.7], many: 200, wide: [8, 15], r0: [4.2, 7], knot: [3, 12], ink: [.74, .8, .8], show: .92 },
    { tiles: /^heap/, z: [-5.72, -6.05, -7.4, -7.8], born: [-5.25, -7.3], many: 340, wide: [28, 44], r0: [8, 12.5], knot: [3, 22], ink: [.72, .70, .80], show: .85 },
    { tiles: /^heap/, z: [-5.72, -6.05, -6.9, -7.25], born: [-5.25, -6.85], many: 270, wide: [11, 24], r0: [4.5, 9], knot: [4, 14], ink: [.78, .76, .84], show: .86 },
    { tiles: /^beads/, z: [-6.95, -7.4, -8.6, -9], born: [-6.6, -8.4], many: 260, wide: [20, 34], r0: [8, 12.5], knot: [3, 20], ink: [.46, .48, .70], show: .85 },
    { tiles: /^beads/, z: [-6.6, -6.95, -7.7, -8.1], born: [-6.35, -7.75], many: 170, wide: [11, 20], r0: [5, 9], knot: [3, 13], ink: [.58, .56, .74], show: .82 },
    { tiles: /^(run|spool|turn)/, z: [-7.45, -7.8, -9, -9.5], born: [-7.2, -8.45], many: 340, wide: [5, 18], r0: [4.5, 9.5], knot: [6, 10], ink: [.56, .56, .74], show: .8 },
    { tiles: /^reader/, z: [-7.45, -7.8, -9, -9.5], born: [-7.2, -8.45], many: 56, wide: [9, 16], r0: [5.5, 9], knot: [1, 14], ink: [.5, .56, .72], show: .76 },
  ];
  const COME = 1.3, GONE = [17.5, 24.5], HOLD = 2.5, OFTEN = Math.log(10);   // (whole at that many times the place it comes in at; how far off it goes, units; the least room to the eye)
  let mid = null, group = null, geo = null, run = null; const items = [];

  const VERT = `
attribute vec4 aAt, aBig, aTile, aInk, aWin; attribute vec3 aUp;
uniform highp vec4 uAir;
varying vec2 vQ; varying vec3 vBase, vInk; varying vec2 vK;
void main() {
  float s = exp2((aAt.w - uZ) * 3.32192809), r0 = length(aAt.xyz), r = r0 * s; vec3 p = aAt.xyz * s;
  float come = smoothstep(r0, ${COME.toFixed(2)} * r0, r), off = smoothstep(-aWin.z, -aWin.w, -uZ), a = come * (1.0 - smoothstep(${GONE[0].toFixed(1)}, ${GONE[1].toFixed(1)}, r)) * smoothstep(-aWin.x, -aWin.y, -uZ) * min(2.0 - 2.0 * off, 1.0);
  vec3 w = normalize(uSeat - p), u = normalize(cross(aUp, w)), v = cross(w, u);
  p += (u * position.x * aBig.x + v * position.y * aBig.y) * (s * (0.6 + 0.4 * come));
  vec3 e = p - uSeat; float d = length(e), k = aBig.z * (1.0 - off) * exp2(-uAir.x * max(d - uAir.y, 0.0)) * mix(uAir.z, 1.0, smoothstep(0.96, 0.72, dot(e, uSeat) / -(d * length(uSeat))));   // (quieter behind what stands in the middle)
  vQ = aTile.xy + (vec2(position.x, -position.y) * 0.5 + 0.5) * aTile.zw;
  vBase = d3Curve(d3Far(e)) * (1.0 - 0.75 * k);   // (what is black in a picture is never darker than the air)
  vInk = aInk.rgb * k; vK = vec2(a, aBig.w);
  // (it lies before ground that has gone over into the air, but behind whatever is nearer than that)
  vec4 g = projectionMatrix * (viewMatrix * (uRootW * vec4(p, 1.0))), f = projectionMatrix * (viewMatrix * (uRootW * vec4(uSeat + e * (min(d, uAir.w + 0.1 * max(d - uAir.w, 0.0)) / d), 1.0)));
  g.z = f.z / f.w * g.w; gl_Position = a > 0.02 ? g : vec4(2.0, 2.0, 2.0, 1.0);
}
`, FRAG = `
uniform sampler2D uSheet;
varying vec2 vQ; varying vec3 vBase, vInk; varying vec2 vK;
void main() {
  vec4 t = texture2D(uSheet, vQ, vK.y); float a = t.a * vK.x; vec3 c = vBase + t.rgb * vInk;   // (all of it as it shows)
  if (uFin < 0.5) c *= 0.45 * c + 0.1;   // (on a page the lens draws the curve: near enough the light that shows as c)
  gl_FragColor = vec4(c * a, a);
}
`;
  const uAir = { value: new THREE.Vector4(.06, 5, .62, 12.5) };

  // ------------------------------------------------------------------------------------------------ where they go --
  let h = 0x2f6e2b1;
  const rnd = () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ h >>> 15, h | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const any = () => { const y = 2 * rnd() - 1, a = 2 * Math.PI * rnd(), w = Math.sqrt(1 - y * y); return [w * Math.cos(a), y, w * Math.sin(a)]; }, one = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  // may a thing that leaves the focus along d stand there while it shows (r0 to r1), half as wide as `half` of its distance: never near
  // the eye, never before the middle of the view
  function free(d, r0, r1, half, eye, near, cone) {
    const L = Math.hypot(...eye); for (let r = r0; r < r1; r *= 1.08) {
      const x = d[0] * r - eye[0], y = d[1] * r - eye[1], z = d[2] * r - eye[2], l = Math.hypot(x, y, z); if (l - half * r < near) return false;
      if (l < L + 1.5 && Math.acos(-(x * eye[0] + y * eye[1] + z * eye[2]) / l / L) < cone + Math.atan(half * r / l)) return false;
    }
    return true;
  }
  function* strew(K, all) {
    const T = all.filter(t => K.tiles.test(t[0])), [z0, z1] = K.born, N = Math.round(K.many * (z0 - z1)), mine = [], knots = [], used = new Map();
    for (let n = 0, tries = 0; n < N && tries < 6000; tries++) {
      if (tries % 3 === 2) yield;
      // a knot: of some places the one furthest from the others of its time, the holes between them left open
      const Zk = z0 + (z1 - z0) * (n + rnd()) / N, Rk = K.r0[0] + (K.r0[1] - K.r0[0]) * rnd(), lk = Math.log(Rk) + OFTEN * Zk; let d = null, best = -1e9;
      for (let k = 0; k < 14; k++) { const c = any(); let m = 2; for (const o of knots) { const q = Math.abs(o.l - lk); if (q < .9) m = Math.min(m, Math.hypot(o.d[0] - c[0], o.d[1] - c[1], o.d[2] - c[2]) + .5 * q); } if (m > best) { best = m; d = c; } }
      knots.push({ d, l: lk }); const many = Math.max(1, Math.round(K.knot[0] * (.5 + rnd())));
      for (let i = 0; i < many; i++, n++) {
        const j = K.knot[1] * D2R * Math.sqrt(rnd()) * 1.5, c = i ? one(d.map((x, k) => x + j * any()[k] * 1.4)) : d, Zb = Zk + (i ? .1 * (rnd() - .5) : 0), unit = Math.pow(10, Zb) / 2, half = Math.tan(K.wide[0] * Math.pow(K.wide[1] / K.wide[0], Math.pow(rnd(), 1.3)) * D2R / 2);
        const az = diveAz(Zb - .3) * D2R, c55 = Math.cos(55 * D2R), page = [-Math.sin(az) * c55 * 3.5, Math.sin(55 * D2R) * 3.5, Math.cos(az) * c55 * 3.5];
        // (where it would come too near it comes in further off)
        let r0 = Math.max(K.r0[0] * .9, Rk * (i ? .72 + .6 * rnd() : 1)), ok = false; for (let q = 0; q < 6 && !ok; q++) if (!(ok = free(c, r0, GONE[1], half, E, HOLD, 34 * D2R) && free(c, r0, GONE[1], half, page, 1.2, 26 * D2R))) r0 *= 1.15;
        if (!ok || r0 > .6 * GONE[1]) continue; const size = 2 * r0 * half;   // (units, as it comes in)
        // the picture whose true size is nearest to that, and that was not just used
        let t = null, low = 1e9; for (const x of T) { const q = 1.2 * Math.abs(Math.log(x[5] / (size * unit))) + .9 * (used.get(x) || 0) + .8 * rnd(); if (q < low) { low = q; t = x; } } for (const [x, v] of used) used.set(x, v * .8); used.set(t, (used.get(t) || 0) + 1);
        const m = Math.max(t[3], t[4]);
        // its picture's top towards the light, a little off: a direction in the world, well across the line it is seen along
        const R = r0 * 2, e = c.map((x, j) => x * R - E[j]), l = Math.hypot(...e), up = [-.42 + .5 * (rnd() - .5), .87, -.25 + .5 * (rnd() - .5)], q = (e[0] * up[0] + e[1] * up[1] + e[2] * up[2]) / l / l;
        mine.push({ d: c, r0, Zb, rho: r0 * Math.pow(10, Zb), w: size / 2 * t[3] / m, h: size / 2 * t[4] / m, up: one(up.map((x, j) => x - e[j] * q)), t, turn: rnd() < .5, K, z: K.late && c[1] < .1 ? [K.z[0] - K.late, K.z[1] - K.late, K.z[2], K.z[3]] : K.z, lit: .82 + .36 * rnd(), true: size * unit / t[5] });
      }
    }
    return mine;
  }
  function* crowd(list, sheet) {
    const g = new THREE.InstancedBufferGeometry(), n = list.length, A = {}; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    for (const [k, w] of [['aAt', 4], ['aBig', 4], ['aTile', 4], ['aInk', 4], ['aWin', 4], ['aUp', 3]]) A[k] = [new Float32Array(w * n), w];
    for (let i = 0; i < n; i++) {
      if (i % 400 === 399) yield; const o = list[i];
      const [, x, y, w, h] = o.t, [W, H] = sheet, put = (k, v) => A[k][0].set(v, A[k][1] * i);
      put('aAt', [...o.d.map(v => v * o.r0), o.Zb]); put('aBig', [o.w, o.h, o.K.show, 0]); put('aTile', o.turn ? [(x + w) / W, y / H, -w / W, h / H] : [x / W, y / H, w / W, h / H]); put('aInk', [...o.K.ink.map(v => v * o.lit), 0]); put('aWin', o.z); put('aUp', o.up);
    }
    yield;
    for (const k in A) g.setAttribute(k, new THREE.InstancedBufferAttribute(...A[k])); g.instanceCount = n; g.userData = { box: [[0, 0, 0], [1, 1, 1]], thickMax: 1 };
    return g;
  }

  // ---------------------------------------------------------------------------------------------------- the build --
  function* make() {
    const all = FORMS.anchor('around.tiles'), t = FORMS.tex('around.sheet'); for (const K of KINDS) { items.push(...yield* strew(K, all)); yield; }
    items.sort((a, b) => b.rho - a.rho); yield; geo = yield* crowd(items, FORMS.anchor('around.size')); yield;
    mid = new THREE.Mesh(geo, D3.mat('soft', { geo, uniforms: { uSheet: { value: t }, uAir }, vert: VERT, frag: FRAG })); mid.name = 'around'; mid.frustumCulled = false; mid.renderOrder = -1;
    group = new THREE.Group(); group.name = 'd3:around'; group.add(mid); DIVE.root.add(group);
  }
  function build() { if (mid) return false; run = run || make(); if (!diveGo(run)) return true; run = null; return false; }
  function apply(Z) { if (mid) mid.visible = Z < -4.32 && !DIVE.ar; }
  function counts() { const n = mid && mid.visible ? 1 : 0; return { draws: n, tris: n ? 2 * geo.instanceCount : 0, points: 0, segs: 0, glass: n }; }
  return { files: ['around'], build, make, apply, counts, KINDS, COME, GONE, uAir, get items() { return items; }, get mid() { return mid; }, get group() { return group; }, get mats() { return mid ? [mid.material] : []; } };
})();
