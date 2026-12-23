// The 29 organs, each a small city on an island of its own: a drawn slice of it as tiles (data/slides.bin, src/models/slides.py), its districts in the shares the study's map of that organ
// shows (MICRO_DATA.figures.atlas; checked in src/test-data.mjs). They lie roughly as in the body: the head's at the back, the lowest in front.
//   atlas_up 0 flat slices .. 1 cities; atlas_map: coloured by type of tissue; atlas_type: one type alone (1 to 10, 0 all), atlas_only how much alone; atlas_glow: the streets
//   atlas_pick: one organ (1 to 29, 0 none), atlas_lift how much it stands out; atlas_in: how many of the islands are there (0 to 1, one after another)
const ATLAS = {
  rows: [['Brain', 'Pituitary', 'Minor Salivary Gland', 'Thyroid', 'Esophagus'], ['Lung', 'Heart', 'Artery', 'Breast', 'Skin', 'Spleen'], ['Stomach', 'Liver', 'Pancreas', 'Adrenal Gland', 'Kidney', 'Adipose'], ['Small Intestine', 'Colon', 'Bladder', 'Ovary', 'Fallopian Tube', 'Uterus'], ['Cervix', 'Vagina', 'Prostate', 'Testis', 'Muscle', 'Nerve']],
  // adipose, cardiac muscle, connective, glandular, lining, lymphoid, neuronal, skeletal muscle, smooth muscle, vascular
  pal: ['#808080', '#ffd070', '#ff3d4a', '#4fd3c4', '#b286ff', '#ff6f9f', '#a4e06a', '#6fa8ff', '#ff8f6b', '#f2703a', '#ff4f8a'], lv: [0, .16, .50, .20, .66, .86, 1.0, .58, .46, .42, .74], doms: null,
};
SETS.atlas = function (K) {
  const { clamp } = K, set = K.newSet('atlas'), HI = LK.hi(), SF = HI ? 'slides_hi' : 'slides', H = LK.file(SF), T8 = LK.array(SF, 'tiles'), n = T8.length / 4, gn = H.grid, NO = H.organs.length, W = .98 / gn, G = new THREE.Group(); set.group.add(G); set.uHz = { value: new THREE.Vector4(5.2, .11, .6, 0) }; ATLAS.doms = H.doms;
  const home = []; ATLAS.rows.forEach((row, j) => row.forEach((o, i) => { home[H.organs.indexOf(o)] = [(i - (row.length - 1) / 2) * 1.17 + (j % 2 ? .16 : -.16), .52 - .20 * j + .03 * (4 - j) * (4 - j) - .45, (j - 2) * 1.10]; }));
  const at = new Int32Array(NO * gn * gn).fill(-1), xy = new Int32Array(2 * n), org = new Uint8Array(n), dom = new Uint8Array(n), pos = new Float32Array(3 * n), uv = new Float32Array(2 * n), hts = new Float32Array(4 * n), tag = new Float32Array(4 * n), r = K.rng(9), lift = H.doms.map(() => (r() - .5) * .14);
  for (let i = 0; i < n; i++) { const [o, x, y, d] = T8.subarray(4 * i, 4 * i + 4), h = home[o], ty = H.doms[d][1], q = r(); at[(o * gn + y) * gn + x] = i; xy[2 * i] = x; xy[2 * i + 1] = y; org[i] = o; dom[i] = d; pos.set([h[0] + (x + .5) * W - .49, h[1], h[2] + (y + .5) * W - .49], 3 * i); uv.set([(o % H.cols + x / gn) / H.cols, (Math.floor(o / H.cols) + y / gn) / H.rows], 2 * i); hts.set([0, ATLAS.lv[ty] + lift[d] + (q - .5) * .05, 0, 0], 4 * i); tag.set([ty, o, r(), 0], 4 * i); }
  let co = 0; const look = (x, y) => (x < 0 || y < 0 || x >= gn || y >= gn ? -1 : at[(co * gn + y) * gn + x]), A = { nb: new Float32Array(4 * n), key: new Float32Array(4 * n), side: new Float32Array(4 * n) };
  { const q = TILE.round(n, xy, (x, y) => look(x, y), hts, i => { co = org[i]; return dom[i]; }, () => 1); Object.assign(A, q); }
  const m = TILE.make(set, { n, w: W, pic: [SF, 'slides'], du: [1 / H.cols / gn, 1 / H.rows / gn], pos, uv, hts, nb: A.nb, key: A.key, tag, side: A.side, pal: ATLAS.pal }); G.add(m); const u = m.userData.u, g = u.uGrp.value; u.uMix.value.set(0, 1, 0, 0); u.uFlat.value = .030;
  // the islands: a dark round plate each with a fine edge; the city's own light lies on it (one small picture of all, worked out here from the tiles)
  const LS = 44, LW = H.cols * LS, LH = H.rows * LS, buf = new Float32Array(LW * LH * 3), PC = ATLAS.pal.map(LK.rgb), half = LS / 2, put = i => { const o = org[i], x = (o % H.cols) * LS + Math.floor((((xy[2 * i] + .5) / gn - .5) * .98 / 1.12 + .5) * LS), y = Math.floor(o / H.cols) * LS + Math.floor((((xy[2 * i + 1] + .5) / gn - .5) * .98 / 1.12 + .5) * LS), q = 3 * (y * LW + x), c = PC[H.doms[dom[i]][1]]; for (let k = 0; k < 3; k++) buf[q + k] += c[k] * (LS / gn) ** 2 * .4; }; for (let i = 0; i < n; i++) put(i);
  { const tmp = new Float32Array(buf.length), pass = (a, b, d) => { for (let i = 0; i < b.length; i++) { let v = a[i] * .28; for (let k = 1; k < 4; k++) v += ((a[i - d * k] || 0) + (a[i + d * k] || 0)) * [.0, .18, .11, .07][k]; b[i] = v; } }; for (let k = 0; k < 3; k++) { pass(buf, tmp, 3); pass(tmp, buf, 3 * LW); } }
  const px = new Uint8Array(LW * LH * 4); for (let i = 0; i < LW * LH; i++) { for (let k = 0; k < 3; k++) px[4 * i + k] = Math.min(255, Math.sqrt(buf[3 * i + k]) * 255); px[4 * i + 3] = 255; } const tx = new THREE.DataTexture(px, LW, LH); tx.minFilter = tx.magFilter = THREE.LinearFilter; tx.needsUpdate = true; (set.own = set.own || []).push(tx);
  const base = LK.turned([[.985, 0], [1, -.016], [1, -.07], [.93, -.10]], HI ? 72 : 40, ['#33415a', '#6b82a6', '#1a2434', '#0c1119']), pg = new THREE.InstancedBufferGeometry(); { const p = [0, 0, 0], ix = [], S = HI ? 72 : 40; for (let k = 0; k <= S; k++) { const a = k / S * Math.PI * 2; p.push(Math.cos(a), 0, -Math.sin(a)); if (k) ix.push(0, k, k + 1); } pg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); pg.setIndex(ix); }
  const ip = new Float32Array(4 * NO), ic = new Float32Array(2 * NO), ia = new THREE.InstancedBufferAttribute(ip, 4); ia.setUsage(THREE.DynamicDrawUsage); pg.setAttribute('iP', ia); for (let i = 0; i < NO; i++) ic.set([(i % H.cols + .5) / H.cols, (Math.floor(i / H.cols) + .5) / H.rows], 2 * i); pg.setAttribute('iC', new THREE.InstancedBufferAttribute(ic, 2)); pg.instanceCount = NO;
  const lm = { uL: { value: tx }, uC: { value: new THREE.Vector3(1 / H.cols, 1 / H.rows, .56) }, uLt: { value: 1 } }, disc = LK.show(set, new THREE.Mesh(pg), soft => LK.mat(set, `attribute vec4 iP; attribute vec2 iC; uniform vec3 uC; varying vec2 vU, vR; varying float vD; ${LK.GLSL.HAZE} void main() { vR = position.xz; vU = iC + position.xz * .5 * uC.xy * .97; vD = iP.w; vec4 mv = modelViewMatrix * vec4(iP.xyz + position * uC.z, 1.); haze(mv); gl_Position = projectionMatrix * mv; if (iP.w < .004) gl_Position = vec4(2., 2., 2., 1.); }`, `uniform float uA, uLt; uniform sampler2D uL; varying vec2 vU, vR; varying float vHz, vD; ${LK.GLSL.FIN} void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  float r = length(vR); vec3 l = texture2D(uL, vU).rgb, c = vec3(.0065, .0090, .0155) * (1. + .8 * smoothstep(.5, 1., r)) + l * l * uLt * .40; c = mix(c, vec3(.0085, .0115, .0230), vHz); gl_FragColor = fin(dusk(c * vD, uA), 1.); }`, lm, { defines: soft ? { DISSOLVE: 1 } : {} })); disc.name = 'islands'; G.add(disc);
  const pl = Array.from({ length: NO }, (_, i) => { const q = LK.show(set, new THREE.Mesh(LK.copyGeo(base, { iP: Float32Array.of(0, 0, 0), iD: Float32Array.of(0, 1, 0), iS: Float32Array.of(1, .56), iL: Float32Array.of(.9, .9) })), LK.copies(set, { grain: 0, sway: 0 })); q.position.set(home[i][0], home[i][1] - .004, home[i][2]); q.name = 'island'; G.add(q); return q; });
  const order = new Uint8Array(NO); ATLAS.rows.flat().forEach((o, i) => (order[H.organs.indexOf(o)] = i)); const ez = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  return Object.assign(set, {
    home, organs: H.organs, doms: H.doms, share: H.share, tiles: n,
    // in how many organs a type of tissue is found
    count: ty => new Set(H.doms.filter(d => d[1] === ty).map(d => d[2])).size,
    params: { atlas_a: 0, atlas_in: 1, atlas_up: 1, atlas_stain: 1, atlas_map: 1, atlas_type: 0, atlas_only: 0, atlas_glow: 0, atlas_pick: 0, atlas_lift: 0, atlas_win: 0 },
    update(S) {
      const up = clamp(S.atlas_up, 0, 1), pk = Math.round(S.atlas_pick) - 1, li = clamp(S.atlas_lift, 0, 1); u.uUp.value = .36 * up; u.uStain.value = S.atlas_stain; u.uMap.value = clamp(S.atlas_map, 0, 1); u.uGlow.value.set(1.5 * S.atlas_glow, 0, 0); u.uWin.value.x = S.atlas_win * up; u.uType.value.set(Math.round(S.atlas_type), clamp(S.atlas_only, 0, 1));
      for (let i = 0; i < NO; i++) { const q = ez(S.atlas_in * (NO + 5) / 5 - order[i] / 5), me = i === pk; g[i].set(q, me ? .12 * li : 0, 1, pk >= 0 && !me ? li * .82 : 0); pl[i].visible = q > .01; pl[i].scale.setScalar(Math.max(q, .01)); ip[4 * i] = home[i][0]; ip[4 * i + 1] = home[i][1] - .002; ip[4 * i + 2] = home[i][2]; ip[4 * i + 3] = q * (pk >= 0 && !me ? 1 - .7 * li : 1); } ia.needsUpdate = true; lm.uLt.value = up * u.uMap.value * (1 - .75 * u.uType.value.y * (u.uType.value.x > 0 ? 1 : 0));
    },
    at: i => { const h = home[i]; return h ? [h[0], h[1] + .52, h[2]] : null; },
    anchors: { back: [0, 1.0, -2.2], front: [0, -.5, 2.8] },
    cam: { default: [-10, 34, 8.2, 0, -.1, .25], fly: [-24, 21, 3.6, -.7, 0, .5], right: [22, 22, 3.8, 1.2, 0, .2], top: [0, 66, 8.0, 0, 0, 0], close: [-20, 26, 2.1, 0, .1, 0] },
    // a view of one organ
    near: i => { const h = home[i]; return h ? [-16, 32, 2.0, h[0], h[1] + .08, h[2]] : null; },
    controls: [{ key: 'see', label: 'Show', options: [['map', 'Tissue types'], ['slice', 'Slices'], ['street', 'Streets']] }, { key: 'type', label: 'Tissue', options: [['0', 'All'], ['3', 'Connective'], ['5', 'Lining'], ['4', 'Gland'], ['9', 'Smooth muscle'], ['7', 'Nerve'], ['6', 'Lymph']] }],
    explore(c) { const s = c.see === 'slice', t = +c.type; return { atlas_in: 1, atlas_up: s ? 0 : 1, atlas_map: s ? 0 : 1, atlas_glow: c.see === 'street' ? 1 : 0, atlas_type: t, atlas_only: t && !s ? 1 : 0, atlas_win: s ? 0 : .6 }; },
  });
};
SETS.atlas.prep = SETS.towers.prep;
