// Four organs cut open, each growing older on its cut (data/aged.bin, src/models/aged.py): an ovary with the scars its follicles leave, a pituitary whose front lobe gives way,
// a slice of the heart with a scar, an artery with a plaque. The cut's picture holds both states and, for each place, when it turns (LK.pict, age).
//   <set>_age: how far, 0 the first state .. 1 the second (ovary, pituitary: 20 to 70 years: the shares are the study's, counted in src/test-data.mjs); <set>_map: the districts, tile by tile
const AGED = {
  // the districts: -, what stays as it is, connective tissue and scars, muscle, gland
  dist: ['#000000', '#5c5a78', '#4fd3c4', '#ff5a52', '#b286ff', '#808080', '#808080'],
  make(K, name, o) {
    const { clamp } = K, set = K.newSet(name), F = LK.hi() ? 'aged_hi' : 'aged', H = LK.file(F), C = a => a.map(h => LK.V3(LK.rgb(h))), G = new THREE.Group(), h = H.half[name], look = { less: { value: 0 }, map: { value: 0 } }, age = { value: 0 }, grow = { value: 0 }; set.group.add(G); G.scale.setScalar(o.size || 1); set.uHz = { value: new THREE.Vector4(4, .12, .5, 0) };
    // the cut: a flat square, what is not tissue left out; no way behind it is lit from the front, so it takes the light as it is
    const g = new THREE.BufferGeometry(), z = .004, A = (a, n, T, norm) => new THREE.BufferAttribute(new T(a), n, norm), S = 10, p = [], u = [], ix = []; for (let j = 0; j <= S; j++) for (let i = 0; i <= S; i++) { p.push(Math.round((i / S * 2 - 1) * 32767), Math.round((1 - j / S * 2) * 32767), 0, 0); u.push(i / S, j / S); if (i && j) { const k = j * (S + 1) + i; ix.push(k - S - 2, k - 1, k, k - S - 2, k, k - S - 1); } } const n = p.length / 4, rep = q => Array.from({ length: n }, () => q).flat();
    g.setAttribute('aP', A(p, 4, Int16Array, true)); g.setAttribute('aN', A(rep([0, 0, 127, 0]), 4, Int8Array, true)); g.setAttribute('aCol', A(rep([200, 200, 200, 0]), 4, Uint8Array, true)); g.setAttribute('aLit', A(rep([230, 225, 188, 165]), 4, Uint8Array, true)); g.setAttribute('aUv', A(u, 2, Float32Array)); g.setIndex(ix);
    const cut = LK.show(set, new THREE.Mesh(g), LK.pict(set, { s: h, file: F, pic: name, look, age, fresh: o.fresh || 0, bump: .010, tiles: [54, 54], dist: C(AGED.dist) })); cut.name = 'cut'; cut.position.z = z; G.add(cut);
    for (const k of o.parts) { const q = LK.geo(F, k), m = LK.show(set, new THREE.Mesh(q), LK.solid(set, { s: q.userData.s, off: { value: LK.V3([0, 0, 0]) }, df: o.df || 26, grain: .8, sway: 0, own: { uRimC: { value: LK.V3([.13, .11, .12]) } }, side: k === 'lumen' ? THREE.DoubleSide : undefined, ...(k === (o.moves || name) ? { grow } : {}) })); m.name = k; m.position.set(...q.userData.c); G.add(m); }
    const pins = LK.pins(set, name, Object.keys(o.points || {}).map(k => ({ key: k, a: o.points[k][0].map(v => v * (o.size || 1)), b: o.points[k][1].map(v => v * (o.size || 1)) }))), an = { ...o.anchors }; for (const k in o.points || {}) an[k] = o.points[k][0].map(v => v * (o.size || 1));
    return Object.assign(set, {
      share: H.share[name], params: { [name + '_a']: 0, [name + '_age']: 0, [name + '_map']: 0, ...(o.tell ? { [name + '_tell']: 0 } : {}) }, labels: o.tell ? [LK.tell(name, ...o.tell, () => age.value)] : [],
      update(P) { age.value = clamp(P[name + '_age'], 0, 1); grow.value = age.value * H.grow[name]; if (o.shrink) G.scale.setScalar(o.size * (1 - o.shrink * age.value)); look.map.value = P[name + '_map']; pins.tick(P); },
      anchors: an, cam: o.cam, controls: [{ key: 'age', label: 'Age', options: o.ages }, { key: 'see', label: 'Show', options: [['live', 'As it is'], ['map', 'Districts']] }],
      explore(c) { return { [name + '_age']: +c.age, ...(o.tell ? { [name + '_tell']: 1 } : {}), [name + '_map']: c.see === 'map' ? 1 : 0 }; },
    });
  },
};
const AGES5 = [['0', '20'], ['.25', '32'], ['.5', '45'], ['.75', '57'], ['1', '70']];
SETS.ovary = K => AGED.make(K, 'ovary', { points: { follicle: [[1.12, .84, .25], [.72, .48, .02]] }, size: 1.25, shrink: .17, tell: ['low', 'scars', 'corpus albicans'], parts: ['ovary'], ages: AGES5, anchors: { low: [0, -1.12, .1], scar: [.41, .10, .1], follicle: [.78, .80, .1], yellow: [-.5, .52, .1], old: [.75, -.02, .1] }, cam: { default: [-34, 16, 4.9, .06, 0, -.2], front: [-14, 8, 4.7, -.12, -.05, 0], near: [-10, 6, 2.6, -.05, .1, 0], old: [12, 10, 3.4, 0, 0, -.1] } });
SETS.pituitary = K => AGED.make(K, 'pituitary', { points: { stalk: [[.98, .84, .22], [.50, .88, .06]] }, size: 1.15, tell: ['front', 'front', 'adenohypophysis'], parts: ['pituitary'], ages: AGES5, anchors: { front: [-.3, .62, .1], back: [.85, .45, .1], stalk: [.5, 1.2, .1] }, cam: { default: [-34, 12, 4.8, 0, .1, -.2], near: [-8, 5, 2.7, -.1, -.1, 0] } });
SETS.heart = K => AGED.make(K, 'heart', { points: { left: [[.30, .42, .55], [.32, .05, .0]], scar: [[1.22, .98, .30], [.52, .62, .02]] }, size: 1.05, parts: ['heart'], ages: [['0', 'Before'], ['.6', 'Scar'], ['1', 'Larger']], anchors: { scar: [.5, .86, .1], left: [.32, .1, .1], right: [-.95, .1, .1] }, cam: { default: [-28, 15, 5.0, 0, 0, -.5], near: [-8, 8, 2.8, .3, .4, 0] } });
SETS.artery = K => AGED.make(K, 'artery', { points: { plaque: [[.02, -.10, .30], [-.42, -.46, .02]] }, size: 1.1, fresh: .8, moves: 'lumen', parts: ['artery', 'lumen', 'blood'], ages: [['0', 'Clear'], ['.35', 'A little'], ['.7', 'More'], ['1', 'Much']], anchors: { plaque: [-.35, -.30, .1], wall: [.95, .55, .1], open: [.1, .2, .1] }, cam: { default: [-32, 14, 4.8, 0, 0, -.5], near: [-10, 10, 2.6, -.1, -.1, 0] } });
AGED.prep = k => { const f = LK.hi() ? 'aged_hi' : 'aged'; return LK.need(f) && LK.pics(f, ['c', 'z', 'd', 't'].map(c => [k + '_' + c, { near: c === 'd', rgb: c === 'c' }])); };
SETS.ovary.prep = () => AGED.prep('ovary');
SETS.pituitary.prep = () => AGED.prep('pituitary');
SETS.heart.prep = () => AGED.prep('heart');
SETS.artery.prep = () => AGED.prep('artery');
