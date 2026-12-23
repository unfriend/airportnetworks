// All the way in 3, the blanket and its things (D3_BLANKET, called once by body.js): the woollen blanket with its turned
// corner and its fringe, the wicker basket, the shoes, the book, the apples. The models are data/blanket.bin (made by
// src/models/picnic-things.mjs, in the body level's units about the focus: nothing is turned or moved here). Two draws.
//
// The wool takes two pictures: one repeat of the tartan, and the light on the whole cloth (the way it faces, x and z; the open sky; the
// sun), so its folds and the shade under somebody are as fine on the coarsest level as on the finest. aKind of the wool: x 0
// the upper face and the rim, 1 the underside, 3 the fringe (it takes its yarns from the same picture, drawn together, which gives them their twist); y how bright the wool is here; w whether the light's picture holds this place.
// Hairy wool passes light on from thread to thread: a tenth of the sun goes everywhere, so its shade stays red.
// What is the same for the whole draw or needs no pixel's care is worked out at the corners: the cloth's axes turned (vMx, vMy, vMz),
// that tenth of the sun (vLit), the wool's brightness (vKind.y), what is added to its colour (vCol: the reverse is hairier and paler; the grass while it grows out of it).
const BLANKET_WORK = 'flat varying vec3 vMx, vMy, vMz, vLit;\n';
const BLANKET_MOVE = BLANKET_WORK + `void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) {
  mat3 A = mat3(uCI) * mat3(modelMatrix); vMx = normalize(A[0]); vMy = normalize(A[1]); vMz = normalize(A[2]); vLit = uKeyC * 0.10;
  float u = step(abs(vKind.x - 1.0), 0.5); vCol.rgb = vec3(0.075, 0.055, 0.034) * u; vKind.y *= (1.43 + 0.85 * u) * uBorn;
}`;
const BLANKET_BODY = BLANKET_WORK + `uniform sampler2D uWool, uLie;
void d3Body(inout Surf s, vec3 L) {
  vec4 f = texture2D(uLie, vUv); vec2 h = f.xz * 2.0 - 1.0;
  s.alb += texture2D(uWool, vUv * 8.0 + vKind.x * 0.578125).rgb * vKind.y; s.glow = s.alb * vLit;
  s.N = mix(s.N, vMx * h.x + vMy * (1.0 - 0.55 * dot(h, h)) + vMz * h.y, vKind.w); s.ao = mix(s.ao, f.y, vKind.w); s.sun = mix(s.sun, f.w, vKind.w);
}`;
// Far off the plain dry material does for the wool: under 60 px, where a tartan is one colour.
const BLANKET_GONE = { value: 1e4 };   // (how it is let go, with the person on it: D3.leave)
const blanketFar = geo => D3.mat('dry', { geo, leave: true, uniforms: { uGone: BLANKET_GONE, uGround: { value: new THREE.Vector4(.108, .176, .042, 1) } } });
const blanketMat = (geo, l) => {
  if (l > 2) return blanketFar(geo);
  const wool = FORMS.tex('blanket.wool'), lie = FORMS.tex('blanket.light'); wool.wrapS = wool.wrapT = THREE.RepeatWrapping;
  return D3.mat('dry', { geo, leave: true, move: BLANKET_MOVE, body: BLANKET_BODY, uniforms: { uGone: BLANKET_GONE, uWool: { value: wool }, uLie: { value: lie }, uGround: { value: new THREE.Vector4(.108, .176, .042, 1) } } });
};
// (the things have the person's material, one program for both: what skin has and wicker has not, light through it and the broad window's reflection, its uniforms take away)
const blanketThings = geo => bodyWet(geo, { uHow: { value: new THREE.Vector3(1, 0, .28) }, uWrapA: { v: new THREE.Vector3(), get value() { return this.v.setScalar(D3.u.uWrap.value.x); } }, uWrapB: { v: new THREE.Vector3(), get value() { return this.v.setScalar(D3.u.uWrap.value.y); } }, uThruC: { value: new THREE.Vector3() }, uStrip: { value: new THREE.Vector4(0, 0, 0, 100) },
  uGone: BLANKET_GONE, uGrainK: { value: 46 }, uGrainA: { value: .45 }, uGround: { value: new THREE.Vector4(.108, .176, .042, 1) } });
// (LET: the wool and the things, from where the leaving or the air has taken the last of them, whichever way you look)
function* D3_BLANKET(set, K, F) {
  const G = new THREE.Group(), LET = [-1.2, -.92], FROM = 1.45, at = [0, 0, 0], none = { update() {}, load: () => [], counts: () => ({ draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] }) }; G.name = 'd3:blanket'; set.group.add(G);
  if (!FORMS.has('mesh', 'blanket.cloth')) { console.warn('dive3: data/blanket.bin is not loaded (body.js names it in `files`)'); return none; }
  const parts = []; for (const [name, mat, share] of [['blanket.cloth', blanketMat, Z => Math.min(.5, .2 * Math.pow(10, .3 - Z))], ['blanket.things', blanketThings, Z => Math.min(.08, .02 * Math.pow(10, .3 - Z))]]) {
    const f = FORMS.figure(name, yield* diveMats(name, l => mat(FORMS.geo(name, l), l))), b = FORMS.geo(name, 0).userData.box, size = Math.max(...b[1]); G.add(f); f.low = name === 'blanket.cloth';   // (she lies on it)
    f.children.forEach(o => set.mats.push(o.material)); parts.push({ name, f, size, mid: b[0].map((v, i) => v + b[1][i] / 2), share, let: LET[name === 'blanket.things' ? 1 : 0], k: -1, stats: FORMS.stats(name) }); yield;
  }
  // (the things from 1.45 on, where the basket is ten of a headset's pixels: their shadows lie on the wool from the start, and wool with shadows and nothing that casts them looks wrong)
  const on = (p, Z) => Z > p.let && (p.name !== 'blanket.things' || Z < FROM);
  // how wide one is now, seen from the seat
  const px = (p, Z) => { const s = Math.pow(10, set.L - Z); for (let i = 0; i < 3; i++) at[i] = p.mid[i] * s; return D3.px(at, p.size * s); };
  const level = (p, w) => { const P = p.stats.px; if (w < P[P.length - 1] * 2 / 3) return -1; const i = P.findIndex(v => w >= v); return i < 0 ? P.length - 1 : i; };
  return {
    update(S) { const Z = S.dz; BLANKET_GONE.value = D3.leave(Z, -1.02, -1.45, 9, 2); for (const p of parts) p.f.at(Z, on(p, Z) ? px(p, Z) : 0); },
    load(Z) { return Z > LET[0] ? parts.filter(p => on(p, Z) && level(p, px(p, Z)) >= 0).map(p => { const m = p.f.children[0].material; return { family: m.userData.d3.family, share: p.share(Z), over: 1, ops: D3.ops(m).f, name: p.name }; }) : []; },
    counts(Z) {
      const c = none.counts(); for (const p of parts) { const w = px(p, Z), k = on(p, Z) ? level(p, w) : -1; c.models.push({ name: p.name, px: w, level: k, levels: p.stats.tris.map((tris, i) => ({ tris, px: p.stats.px[i] })), here: on(p, Z) }); if (k >= 0) { const q = p.f.count(Z, w); c.draws += q.draws; c.tris += q.tris; } }
      return c;
    },
  };
}
