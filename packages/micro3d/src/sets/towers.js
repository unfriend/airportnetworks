// The study's slides as a city at night: forty towers, one for each of the forty tissues, and a lit window for each of the 24,945 slides (how many each tissue has is evened out: the study's
// numbers a tissue are not in the story). In every window stands a slice of that tower's organ (data/slides.bin, src/models/slides.py: drawn, no person's slide). From the ground up the people get older.
//   towers_on 0 dark .. 1 every window lit, spreading from one tower in front over the whole city; towers_age: a band of light at that age, 0 (20) .. 1 (70), towers_band how strong; towers_pick: one tower alone (1 to 40, 0 all), towers_only how much alone
const TOWERS = { list: null };
SETS.towers = function (K) {
  const { clamp } = K, set = K.newSet('towers'), HI = LK.hi(), SF = HI ? 'slides_hi' : 'slides', H = LK.file(SF), G = new THREE.Group(); set.group.add(G); G.position.y = -1.15; set.uHz = { value: new THREE.Vector4(3.6, .13, .62, 0) };
  // the forty tissues, each with its organ's picture (from the study's own list, MICRO_DATA.graph)
  const gr = MICRO_DATA.graph, tis = []; gr.nodes.forEach(([nm, k], i) => { if (k) return; const kids = gr.edges.filter(e => e[0] === i && gr.nodes[e[1]][1] === 1).map(e => gr.nodes[e[1]][0]); (kids.length ? kids : [nm]).forEach(t => tis.push([t, H.organs.indexOf(nm)])); }); const NT = tis.length, NW = MICRO_DATA.facts.slides, each = Math.ceil(NW / NT);
  const PW = .050, PH = .056, KIND = [[6, 6, 26], [4, 4, 39], [7, 6, 24], [3, 3, 52], [8, 5, 24], [5, 7, 26], [6, 7, 24], [5, 3, 39], [4, 2, 52]], r = K.rng(12), order = Array.from({ length: NT }, (_, i) => i); for (let i = NT - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  // where they stand: eight streets by five, the tall ones towards the middle and the back
  const plot = []; for (let z = 0; z < 5; z++) for (let x = 0; x < 8; x++) plot.push([(x - 3.5) * .66 + (r() - .5) * .10 + (z % 2 ? .10 : -.10), (z - 2) * .70 + (r() - .5) * .10]); const rank = plot.map((p, i) => [i, Math.abs(p[0]) * .8 + p[1] * .75 + r() * 1.1]).sort((a, b) => b[1] - a[1]).map(q => q[0]), kinds = Array.from({ length: NT }, (_, i) => KIND[i % KIND.length]).sort((a, b) => a[2] - b[2] || a[0] - b[0]);
  const iP = new Float32Array(3 * NW), iQ = new Float32Array(4 * NW), iR = new Float32Array(2 * NW), bp = [], bn = [], bc = [], bi = [], T = TOWERS.list = []; let c = 0;
  const box = (x, y, z, w, h, d, col) => { const q = LK.rgb(col); for (const [nx, ny, nz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]]) { const o = bp.length / 3, ux = nz ? nz : ny ? 1 : 0, uz = nx ? -nx : 0, vy = ny ? 0 : 1, vz = ny ? -1 : 0; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { bp.push(x + (nx + ux * a) * w / 2, y + h / 2 + (ny + vy * b) * h / 2, z + (nz + uz * a + vz * b) * d / 2); bn.push(nx, ny, nz); bc.push(...q); } bi.push(o, o + 1, o + 2, o, o + 2, o + 3); } };
  rank.forEach((pl, i) => {
    const [a, b, f] = kinds[i], t = order[i], [x, z] = plot[pl], w = a * PW, d = b * PW, base = .10, top = base + f * PH; T[t] = { name: tis[t][0], organ: tis[t][1], x, z, w, d, top }; box(x, 0, z, w + .012, top + .012, d + .012, '#232c3b'); box(x, top + .012, z, w * .62, .05, d * .62, '#2a3445'); box(x, 0, z, w + .05, .045, d + .05, '#313c4e'); if (f > 30) box(x, top + .05, z, .010, .16, .010, '#4a5568');
    for (let k = 0; k < each && c < NW; k++) { const per = 2 * (a + b), fl = Math.floor(k / per), s = k % per; if (fl >= f || (i >= NT * each - NW && 0)) break; if (i < NT * each - NW && k === each - 1) break; let q = s, dir = 0; if (q >= a) { q -= a; dir = 1; if (q >= b) { q -= b; dir = 2; if (q >= a) { q -= a; dir = 3; } } } const n = dir % 2 ? b : a, o = (q + .5 - n / 2) * PW, y = base + (fl + .5) * PH, e = .0075; iP.set(dir === 0 ? [x + o, y, z + d / 2 + e] : dir === 1 ? [x + w / 2 + e, y, z - o] : dir === 2 ? [x - o, y, z - d / 2 - e] : [x - w / 2 - e, y, z + o], 3 * c); iQ.set([dir, tis[t][1], r(), (fl + r()) / f], 4 * c); iR.set([t, r()], 2 * c); c++; }
  });
  set.windows = c; set.tissues = NT;
  const u = { uOn: { value: 1 }, uAge: { value: new THREE.Vector2(0, 0) }, uPick: { value: new THREE.Vector2(0, 0) }, uFrom: { value: LK.V3([.32, .75, 1.35]) }, uCell: { value: new THREE.Vector4(1 / H.cols, 1 / H.rows, H.cols, 0) }, uP: { value: new THREE.Vector2(PW, PH) }, uH: { value: LK.pic(SF, 'slides_h') }, uE: { value: LK.pic(SF, 'slides_e') } };
  const V = `attribute vec3 iP; attribute vec4 iQ; attribute vec2 iR; uniform vec2 uP; uniform vec3 uFrom; uniform vec4 uCell; varying vec2 vU, vW; varying vec3 vP; flat varying vec4 vS; flat varying float vO; ${LK.GLSL.HAZE}
void main() { float d = iQ.x; vec3 t = d < .5 ? vec3(1., 0., 0.) : d < 1.5 ? vec3(0., 0., -1.) : d < 2.5 ? vec3(-1., 0., 0.) : vec3(0., 0., 1.); vec3 p = iP + t * position.x * uP.x + vec3(0., position.y * uP.y, 0.); vec4 mv = modelViewMatrix * vec4(p, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; vW = position.xy * 2.;
  float s = iQ.z * 8., o = iQ.y; vec2 q = position.xy; if (fract(s) > .5) q.x = -q.x; if (fract(s * .5) > .5) q.y = -q.y; if (fract(s * .25) > .5) q = q.yx; q = q / .93 * (.92 + .26 * fract(s * 7.)) + (vec2(fract(s * 3.3), fract(s * 5.1)) - .5) * .10; vU = q; vS = vec4(iQ.zw, iR.x, o); vO = distance(iP, uFrom) / 4.3 * .9 + .1 * iQ.z; }`;
  const F = `uniform float uA, uOn, uT; uniform vec2 uAge, uPick; uniform vec4 uCell; uniform sampler2D uH, uE; varying vec2 vU, vW; varying vec3 vP; flat varying vec4 vS; flat varying float vO; varying float vHz; ${LK.GLSL.FIN}
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec2 q = clamp(vU, -.5, .5); float in1 = step(max(abs(vU.x), abs(vU.y)), .5), o = vS.w; vec2 uv = (vec2(mod(o, uCell.z), floor(o / uCell.z)) + .02 + .96 * (q + .5)) * uCell.xy, dx = dFdx(vU) * uCell.xy, dy = dFdy(vU) * uCell.xy;
  float h = textureGrad(uH, uv, dx, dy).r * 1.3 * in1, e = textureGrad(uE, uv, dx, dy).r * 1.3 * in1, px = max(fwidth(vW.x), fwidth(vW.y));
  vec2 bt = vec2(.72 + .66 * fract(vS.x * 17.3), .66 + .72 * fract(vS.x * 23.9)); vec3 t = exp(-(h * bt.x * 1.45 * vec3(1.22, 1.62, .62) + e * bt.y * 2.3 * vec3(.075, .56, .33))), lamp = mix(vec3(1.0, .86, .72), vec3(.84, .93, 1.0), fract(vS.x * 13.7));   // (no two laboratories dye alike)
 
  float fr = smoothstep(1., 1. - .16 - px, max(abs(vW.x), abs(vW.y))), on = smoothstep(0., .035, uOn * 1.04 - vO), me = uPick.y > 0. && abs(vS.z + 1. - uPick.x) > .5 ? 1. - uPick.y * .90 : 1., bd = exp(-pow((vS.y - uAge.x) * 11., 2.)), k = on * me * mix(1., .10 + 2.0 * bd, uAge.y) * (.72 + .5 * fract(vS.x * 7.3));
  float glint = .012 + .05 * smoothstep(.6, 1., fract(vS.x * 31.) ); vec3 dark = vec3(.10, .15, .24) * glint, c = mix(vec3(.006, .008, .013), mix(dark, t * t * lamp * .92, k > 1. ? 1. : k) * max(k, 1.), fr);
  c = mix(c, vec3(.0085, .0115, .0230), vHz * .8); gl_FragColor = fin(dusk(c, uA), 1.); }`;
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('iP', new THREE.InstancedBufferAttribute(iP, 3)); g.setAttribute('iQ', new THREE.InstancedBufferAttribute(iQ, 4)); g.setAttribute('iR', new THREE.InstancedBufferAttribute(iR, 2)); g.instanceCount = c;
  const win = LK.show(set, new THREE.Mesh(g), soft => LK.mat(set, V, F, u, { defines: soft ? { DISSOLVE: 1 } : {} })); win.name = 'windows'; G.add(win);
  const one = { iP: Float32Array.of(0, 0, 0), iD: Float32Array.of(0, 0, 1), iS: Float32Array.of(1, 1), iL: Float32Array.of(.8, .8) }, cg = LK.copyGeo({ p: bp, n: bn, c: bc, i: bi }, one), core = LK.show(set, new THREE.Mesh(cg), LK.copies(set, { grain: 0, sway: 0 })); core.name = 'towers'; G.add(core);
  // the ground: dark, wet; the towers' light lies on it
  { const L = Float32Array.from(T.flatMap(t => [t.x, t.z, t.w / 2, t.d / 2])), arr = Array.from({ length: NT }, (_, i) => new THREE.Vector4(...L.subarray(4 * i, 4 * i + 4))), S = [3.05, 2.05], W = 192, D = 128, px = new Uint8Array(W * D * 4); for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) { const X = ((x + .5) / W * 2 - 1) * S[0], Z = ((y + .5) / D * 2 - 1) * S[1]; let l = 0; for (const v of arr) { const a = Math.max(Math.abs(X - v.x) - v.z, 0), b = Math.max(Math.abs(Z - v.y) - v.w, 0), e = Math.hypot(a, b); l += .9 * Math.exp(-e * 13) + .25 * Math.exp(-e * 4); } px[4 * (y * W + x)] = Math.min(255, l * 120); px[4 * (y * W + x) + 3] = 255; }
    const tx = new THREE.DataTexture(px, W, D); tx.minFilter = tx.magFilter = THREE.LinearFilter; tx.needsUpdate = true; (set.own = set.own || []).push(tx); const gg = new THREE.PlaneGeometry(2 * S[0], 2 * S[1]); gg.rotateX(-Math.PI / 2);
    const gm = LK.show(set, new THREE.Mesh(gg), soft => LK.mat(set, `varying vec2 vU; ${LK.GLSL.HAZE} void main() { vU = vec2(uv.x, 1. - uv.y); vec4 mv = modelViewMatrix * vec4(position, 1.); haze(mv); gl_Position = projectionMatrix * mv; }`, `uniform float uA, uOn; uniform vec2 uPick, uAge; uniform vec3 uFrom; uniform sampler2D uL; varying vec2 vU; varying float vHz; ${LK.GLSL.FIN} void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec2 e = abs(vU * 2. - 1.), gp = (vU * 2. - 1.) * vec2(${S[0].toFixed(2)}, ${S[1].toFixed(2)}); e.x = 1. - (1. - e.x) * 1.5; float l = texture2D(uL, vU).r * smoothstep(0., .12, uOn * 1.1 - distance(gp, uFrom.xz) / 4.3 * .9) * (1. - .7 * uPick.y) * (1. - .75 * uAge.y), r = length(max(e - .86, 0.)) / .14; if (r > 1.) discard; vec3 c = vec3(.012, .016, .026) + vec3(.62, .36, .46) * l * l * .55 + vec3(.05, .07, .11) * smoothstep(.93, .97, r); c = mix(c, vec3(.0085, .0115, .0230), vHz * .8); gl_FragColor = fin(dusk(c, uA), 1.); }`, { ...u, uL: { value: tx } }, { defines: soft ? { DISSOLVE: 1 } : {} })); gm.name = 'ground'; G.add(gm); }
  // the tower the ages are read off (the tallest of those in front on the left), and some that are named
  const L = T.filter(t => t.z > .9 && t.x < 0).sort((a, b) => b.top - a.top)[0], nam = ['Pancreas', 'Skin - Not Sun Exposed (Suprapubic)', 'Uterus', 'Artery - Tibial'].map(o => T.find(t => t.name === o)).filter(Boolean), LX = L.x - L.w / 2 - .03, LZ = L.z + L.d / 2 + .03, y0 = .10 - 1.15, y1 = L.top - 1.15;
  const pins = LK.pins(set, 'towers', [{ key: 'young', a: [LX - .16, y0 + .02, LZ + .10], b: [LX, y0 + .02, LZ] }, { key: 'old', a: [LX - .16, y1 + .16, LZ + .06], b: [LX, y1, LZ] }, { on: S => S.towers_band, a: [LX, y0, LZ], b: [LX, y1, LZ], dot: 0, w: .004 }, ...[1, 2, 3, 4].map(k => ({ on: S => S.towers_band, a: [LX - .05, y0 + (y1 - y0) * k / 5, LZ], b: [LX, y0 + (y1 - y0) * k / 5, LZ], dot: 0 })), ...nam.map((t, i) => ({ key: 'nm' + i, a: [t.x, t.top - 1.15 + .30, t.z], b: [t.x, t.top - 1.15 + .07, t.z] }))]);
  set.lens = .5;
  return Object.assign(set, {
    named: nam.map(t => H.organs[t.organ]),
    params: { towers_a: 0, towers_on: 1, towers_age: 0, towers_band: 0, towers_pick: 0, towers_only: 0 },
    update(S) { u.uOn.value = clamp(S.towers_on, 0, 1); u.uAge.value.set(clamp(S.towers_age, 0, 1), clamp(S.towers_band, 0, 1)); u.uPick.value.set(Math.round(S.towers_pick), clamp(S.towers_only, 0, 1)); pins.tick(S); },
    at: i => { const t = T[i]; return t ? [t.x, t.top - 1.15 + .14, t.z] : null; }, list: T,
    anchors: { young: [LX - .16, y0 + .02, LZ + .10], old: [LX - .16, y1 + .16, LZ + .06], middle: [0, 2.0, 0], ...Object.fromEntries(nam.map((t, i) => ['nm' + i, [t.x, t.top - 1.15 + .30, t.z]])) },
    cam: { default: [-26, 16, 6.8, 0, .02, 0], street: [-8, 3, 2.6, -.1, -.35, .6], close: [-20, 5, 1.05, .32, -.40, 1.35], side: [-20, 10, 6.8, -.1, -.26, .4], high: [-34, 34, 6.2, 0, -.2, 0] },
    controls: [{ key: 'age', label: 'Age', options: [['all', 'All'], ['0', '20s'], ['1', '30s'], ['2', '40s'], ['3', '50s'], ['4', '60s']] }],
    explore(c) { const b = c.age === 'all' ? 0 : 1; return { towers_on: 1, towers_band: b, towers_age: b ? (+c.age + .5) / 5 : 0 }; },
  });
};
SETS.towers.prep = () => { const f = LK.hi() ? 'slides_hi' : 'slides'; return LK.need(f) && LK.pics(f, ['h', 'e', 'z'].map(c => ['slides_' + c])); };
