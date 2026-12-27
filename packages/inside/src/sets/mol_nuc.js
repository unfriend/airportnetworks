// Inside the nucleus, round the thread that is copied (mol_fibre.js): the DNA on its spools packed into masses with open channels between them, one skin in three pieces, finer nearer to the gene. What lies in the
// skin, spool by spool at true size, is one small picture laid on from three sides (models/mol_nuc.py). And, while the nucleus still stands open, the cell's own body over it, in layers. Lengths: nanometres.
//   molNucSet.prep(ms), bits(K, o): o { TRIP, world, xr(), turn } (turn: how the set lies in the view, a quaternion)
const molNucSet = (() => {
  const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const HEAD = 'varying highp vec3 vM; varying vec3 vL;', FHEAD = 'uniform sampler2D uTile; uniform highp float uWide; uniform mat3 uTurn;', MOVE = 'vM = p; vL = n;';
  // (each side's picture turned its own way, so that no rows run through; t: slope, how open, whose)
  const BODY = `
vec3 L = normalize(vL), a = L * L; a *= a; a /= a.x + a.y + a.z; highp vec3 s = vM * uWide;
vec4 tx = texture2D(uTile, vec2(0.8 * s.y + 0.6 * s.z, 0.8 * s.z - 0.6 * s.y)), ty = texture2D(uTile, vec2(0.28 * s.x + 0.96 * s.z, 0.28 * s.z - 0.96 * s.x)), tz = texture2D(uTile, vec2(0.6 * s.x + 0.8 * s.y, 0.6 * s.y - 0.8 * s.x));
vec2 x = (tx.xy - 0.5) * a.x, y = (ty.xy - 0.5) * a.y, z = (tz.xy - 0.5) * a.z, t = tx.zw * a.x + ty.zw * a.y + tz.zw * a.z;
m.n = uTurn * normalize(L * 0.55 + 1.5 * (x.x * vec3(0.0, 0.8, 0.6) + x.y * vec3(0.0, -0.6, 0.8) + y.x * vec3(0.28, 0.0, 0.96) + y.y * vec3(-0.96, 0.0, 0.28) + z.x * vec3(0.6, 0.8, 0.0) + z.y * vec3(-0.8, 0.6, 0.0)));
m.col = mix(m.col * (0.9 + t.y), vec3(0.66, 0.55, 0.42), smoothstep(0.35, 0.95, t.y) * 0.72); m.open *= t.x; m.sun *= smoothstep(0.10, 0.65, t.x);`;
  function* bits(K, o) {
    const set = K.newSet('mol_nuc'), L = o.TRIP.level(set, o.world), A = k => MOL.arr('mol_nuc', k), f = FX.of(set).gain(1.15, 1.0, .5), inn = new THREE.Group(), out = new THREE.Group(), all = [], M = MOL.meta('mol_nuc'); L.g.add(inn, out);
    const t = new THREE.DataTexture(new Uint8Array(A('tile')), M.side, M.side, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; t.name = 'mol_nuc/tile'; if (set.own) set.own(t); yield;
    const U = { uTile: { value: t }, uWide: { value: 1 / M.width }, uTurn: { value: new THREE.Matrix3() } }, M4 = new THREE.Matrix4();
    for (const k of ['mass', 'mid', 'far']) { const geo = MOL.geo('mol_nuc', k, 0), e = new THREE.Mesh(geo, FX.solid(set, { geo, rough: .7, coat: 0, thin: 0, wrap: .3, uniforms: U, head: HEAD, fhead: FHEAD, move: MOVE, body: BODY })); e.frustumCulled = false; e.name = 'packed ' + k; inn.add(e); all.push(e); yield; }
    const many = (name, k, g, tint) => { const p = A(k), n = p.length / 7, e = MOL.crowd(set, MOL.geo('mol_nuc', name, 0), n); for (let i = 0; i < n; i++) { const o = 7 * i; e.at.iPos.set([p[o], p[o + 1], p[o + 2], 1], 4 * i); e.at.iQuat.set(p.subarray(o + 3, o + 7), 4 * i); e.at.iTint.set(tint(i), 4 * i); } e.sent(n); e.name = name; g.add(e); all.push(e); return e; };
    const tone = (i, a) => { const v = Math.sin(i * 78.233) * 43758.5453, k = 1 - a * (v - Math.floor(v)); return [255 * k, 250 * k, 255 * k, 40]; }; many('sacs', 'sacs', out, i => tone(i, .3)); yield; many('mito', 'mito', out, i => tone(i, .35)); yield;
    const N = tagsOf(o.TRIP)(L, [['mol.tight', M.tight, -6.4, -6.95], ['mol.open', M.open, -6.5, -7.05]]);
    return Object.assign(set, { mood: molGeneSet.mood, params: {}, anchors: N.anchors, labels: N.labels, all,
      update(S) {
        L.put(S); const lw = L.lw, inside = sm(-6.25, -6.5, lw), over = o.xr() ? sm(-5.45, -5.75, lw) * (1 - sm(-6.2, -6.4, lw)) : 0; inn.visible = inside > 0 && lw > -8.3; out.visible = over > 0; f.uMelt.value = Math.max(inside, over);
        U.uTurn.value.setFromMatrix4(M4.makeRotationFromQuaternion(o.turn)); f.fog(3.0, .13);
      },
    });
  }
  return { prep: () => MOL.prep('mol_nuc'), bits };
})();
