// All the way in 3, what lies under the wall of the belly (called by body.js, in the body level's group): the window's wall, the
// cage with the trunk's far side, the organs but the liver (data/organs.bin; src/models/organs.mjs, src/notes/S5.md).
//   Z .06 to -.56    cage and organs, seen through the glass; gone when the closing skin has covered them
//   -.39 to -.50     the wall grows down out of a line on the skin's edge while the lid over it lets go: before that it would stand
//                    round the liver as a dark well, seen from outside through the glass
//   -1.2 to -1.5     the baked sun fades (nothing inside the body is lit by it)
//   -1.85 to -2.15   the wall lets go from outside in, after the skin round it (body.js); its nearest part is then 9.6 units away
const D3_ORGAN_MOVE = `uniform vec2 uDusk;
void d3Move(inout vec3 p, inout vec3 n, inout vec4 at, inout vec4 q) { vBake.w = min(vKind.z / 340.0, 0.28); vBake.y = mix(vBake.y, uDusk.y, uDusk.x); }`;
const D3_ORGAN_SKIN = 'void d3Body(inout Surf s, vec3 L) { s.alb *= 1.0 + vBake.w * (d3G.z - 0.5); s.rough += (d3G.w - 0.5) * vBake.w; }\n';
function D3_INNER(set, K, F) {
  const { THREE } = K, L = set.L, UL = ZF('size_liver') / 2, UP = ZF('size_person') / 2, IN = [.06, -.56], WALL = [-.39, -.50], AWAY = [-1.85, -2.15];
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, px = (m, Z) => DIVE_PX * m / UP * Math.pow(10, L - Z);   // (m metres across, in pixels at the focus)
  const N = { uDusk: { value: new THREE.Vector2(0, .8) }, uGrainK: { value: 6 }, uGrainA: { value: .3 } };
  const mat = n => l => D3.mat('wet', { geo: FORMS.geo(n, l), grain: true, leave: true, move: D3_ORGAN_MOVE, body: D3_ORGAN_SKIN, uniforms: Object.assign({}, N) });
  const P = [{ name: 'organs.window', wide: .140, z: [WALL[0], AWAY[1]] }, { name: 'organs.cage', wide: .280, z: IN }, { name: 'organs.rest', wide: .250, z: IN }];
  for (const p of P) { p.g = FORMS.figure(p.name, mat(p.name)); p.g.scale.setScalar(UL / UP); p.g.visible = false; set.group.add(p.g); for (const m of p.g.children) { m.updateMatrix(); set.mats.push(m.material); } p.tris = p.g.children.map((m, i) => { const g = FORMS.geo(p.name, i); return g.index.count / 3; }); p.px = p.tris.map((t, i) => ({ px: FORM_PX(p.name, i), tris: t })); }
  const on = (p, Z) => Z < p.z[0] && Z > p.z[1], level = (p, Z) => { if (!on(p, Z)) return -1; const w = px(p.wide, Z); return Math.max(0, p.px.findIndex((l, i) => w >= l.px || i === p.px.length - 1)); };
  return {
    update(S) {
      const Z = S.dz; N.uDusk.value.x = sm(-1.2, -1.5, Z); const gone = D3.leave(Z, AWAY[0], AWAY[1], 12, 8.8);
      for (const p of P) { p.g.visible = on(p, Z); if (!p.g.visible) continue; p.g.at(Z, px(p.wide, Z)); for (const m of p.g.children) m.material.uniforms.uGone.value = gone; }
      const w = P[0].g; if (w.visible && w.children[1].visible) w.children[1].material.uniforms.uMorph.value = sm(WALL[0], WALL[1], Z);
    },
    load(Z) { const w = on(P[0], Z), o = on(P[1], Z), f = w && P[0].g.children[0].material, out = []; if (o) out.push({ family: 'wet', share: Math.min(.42, .16 * Math.pow(10, -Z)), over: 1.25, ops: D3.ops(P[1].g.children[0].material).f, name: 'organs' }); if (w) out.push({ family: 'wet', share: Math.min(.45, .07 * Math.pow(10, -2 * (Z + .3))) * (1 - .6 * sm(-1.3, -2, Z)), over: 1.2, ops: D3.ops(f).f, name: 'window' }); return out; },
    counts(Z) {
      const c = { draws: 0, tris: 0, points: 0, segs: 0, glass: 0, models: [] };
      for (const p of P) { const k = level(p, Z); c.models.push({ name: p.name, px: px(p.wide, Z), level: k, levels: p.px, here: k >= 0 }); if (k >= 0) { c.draws++; c.tris += p.tris[k]; } }
      return c;
    },
  };
}
const FORM_PX = (name, i) => { const s = FORMS.stats(name); return s.px ? (Array.isArray(s.px) ? s.px[i] : s.px) : 0; };
