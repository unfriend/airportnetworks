// Inside the nucleus, round the thread that is copied (mol_fibre.js): the DNA on its spools packed into masses with open channels between them, one skin in three pieces, finer nearer to the gene. What lies in the
// skin, spool by spool at true size, is one small picture laid on from three sides (models/mol_nuc.py). And, while the nucleus still stands open, the cell's own body over it, in layers. Lengths: nanometres.
//   molNucSet.prep(ms), bits(K, o): o { TRIP, world, xr(), turn } (turn: how the set lies in the view, a quaternion)
const molNucSet = (() => {
  const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const HEAD = 'varying highp vec3 vM; varying vec3 vL;', FHEAD = 'uniform sampler2D uTile; uniform highp float uWide, uDim; uniform mat3 uTurn;', MOVE = 'vM = p; vL = n;';
  // (each side's picture turned its own way, so that no rows run through; which side: how the face lies, not its corners, or it would be drawn out into streaks; t: slope, how open, whose)
  const BODY = `
m.col *= uDim; vec3 L = normalize(vL), a = normalize(cross(dFdx(vM), dFdy(vM))); a = normalize(a * (dot(a, L) < 0.0 ? -1.0 : 1.0) + 0.35 * L); a *= a; a *= a; a /= a.x + a.y + a.z; highp vec3 s = vM * uWide;
vec4 tx = texture2D(uTile, vec2(0.8 * s.y + 0.6 * s.z, 0.8 * s.z - 0.6 * s.y)), ty = texture2D(uTile, vec2(0.28 * s.x + 0.96 * s.z, 0.28 * s.z - 0.96 * s.x)), tz = texture2D(uTile, vec2(0.6 * s.x + 0.8 * s.y, 0.6 * s.y - 0.8 * s.x));
vec2 x = (tx.xy - 0.5) * a.x, y = (ty.xy - 0.5) * a.y, z = (tz.xy - 0.5) * a.z, t = tx.zw * a.x + ty.zw * a.y + tz.zw * a.z;
m.n = uTurn * normalize(L * 0.55 + 1.5 * (x.x * vec3(0.0, 0.8, 0.6) + x.y * vec3(0.0, -0.6, 0.8) + y.x * vec3(0.28, 0.0, 0.96) + y.y * vec3(-0.96, 0.0, 0.28) + z.x * vec3(0.6, 0.8, 0.0) + z.y * vec3(-0.8, 0.6, 0.0)));
m.col = mix(m.col * (0.9 + t.y), vec3(0.66, 0.55, 0.42) * uDim, smoothstep(0.15, 0.75, t.y) * 0.75); m.open *= t.x; m.sun *= smoothstep(0.10, 0.65, t.x);`;
  function* bits(K, o) {
    const set = K.newSet('mol_nuc'), L = o.TRIP.level(set, o.world), A = k => MOL.arr('mol_nuc', k), f = FX.of(set).gain(1.15, 1.0, .5), inn = new THREE.Group(), out = new THREE.Group(), all = [], M = MOL.meta('mol_nuc'); L.g.add(inn, out);
    const t = new THREE.DataTexture(new Uint8Array(A('tile')), M.side, M.side, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; t.name = 'mol_nuc/tile'; if (set.own) set.own(t); yield;
    const U = { uTile: { value: t }, uWide: { value: 1 / M.width }, uDim: { value: 1 }, uTurn: { value: new THREE.Matrix3() } }, M4 = new THREE.Matrix4();
    for (const k of ['mass', 'mid', 'far']) { const geo = MOL.geo('mol_nuc', k, 0), e = new THREE.Mesh(geo, FX.solid(set, { geo, rough: .7, coat: 0, thin: 0, wrap: .3, uniforms: U, head: HEAD, fhead: FHEAD, move: MOVE, body: BODY })); e.frustumCulled = false; e.name = 'packed ' + k; inn.add(e); all.push(e); yield; }
    const many = (name, k, g, tint, w = 7, l = 0, from = 0, to = 1e9, small = 0) => { const p = A(k).subarray(w * from, Math.min(A(k).length, w * to)), n = p.length / w, e = MOL.crowd(set, MOL.geo('mol_nuc', name, l), n); for (let i = 0; i < n; i++) { const o = w * i; e.at.iPos.set([p[o], p[o + 1], p[o + 2], w > 7 ? p[o + 7] : small ? 1 - small * ((i * .618) % 1) : 1], 4 * i); e.at.iQuat.set(p.subarray(o + 3, o + 7), 4 * i); e.at.iTint.set(tint(i), 4 * i); } e.sent(n); e.most = n; e.name = name; g.add(e); all.push(e); return e; };
    const tone = (i, a) => { const v = Math.sin(i * 78.233) * 43758.5453, k = 1 - a * (v - Math.floor(v)); return [255 * k, 250 * k, 255 * k, 40]; }; const loose = [many('puck', 'pucks', inn, i => { const [a, b, c] = tone(i, .3); return [a, b, c, 60]; }, 7, 0, 0, 110), many('puck', 'pucks', inn, i => { const [a, b, c] = tone(i, .3); return [a, b, c, 60]; }, 7, 1, 110), many('cord', 'cords', inn, () => [255, 255, 255, 70], 8)]; yield; for (const [name, k, dim, l, from, to] of [['sacs', 'sacs', .3, 0, 0, 1e9], ['mito', 'mito', .3, 0, 0, 40], ['mito2', 'mito', .35, 0, 40, 110], ['mito', 'mito', .4, 1, 110, 1e9]]) { { const at = A(k); many(name, k, out, i => { const o = 7 * (i + from), c = tone(i + from, dim); c[3] = 20 + 200 * sm(6e3, 2.3e4, Math.hypot(at[o], at[o + 1], at[o + 2])); return c; }, 7, l, from, to, k === 'mito' ? .4 : 0); } yield; }
    return Object.assign(set, { mood: molGeneSet.mood, params: {}, anchors: {}, labels: [], all,
      update(S) {
        L.put(S); const lw = L.lw, inside = sm(-6.16, -6.34, lw), over = o.xr() ? sm(-5.74, -5.95, lw) * (1 - sm(-6.1, -6.25, lw)) : 0; inn.visible = inside > 0 && lw > -7.95; all[1].visible = lw > -7.72; all[2].visible = lw > -7.25;   // (further in, the haze has them)
        for (const e of loose) { const n = lw > -6.3 ? 0 : Math.round(e.most * (1 - sm(-7.35, -7.75, lw))); e.geometry.instanceCount = n; e.visible = n > 0; } out.visible = over > 0; f.uMelt.value = Math.max(inside, over);
        U.uTurn.value.setFromMatrix4(M4.makeRotationFromQuaternion(o.turn)); { const k = sm(-6.3, -6.6, lw) * (1 - sm(-7.0, -7.4, lw)); U.uDim.value = .92 - .36 * k; const h = over > 0 ? sm(-6.2, -6.05, lw) : 0; f.fog(3.0 - .8 * k + 2 * h, .13 + .06 * k - .075 * h); }
      },
    });
  }
  return { prep: () => MOL.prep('mol_nuc'), bits };
})();
