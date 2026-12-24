// A block of the bowel's wall, cut open (data/wall.bin, src/models/wall.py): on top the inside of the bowel with the mouths of its tubes; in front on the left the soft
// parts are gone and the tubes stand free in their net of fine vessels, and one step lower lie the pipes and nerves of the soft layer; at the foot two layers of muscle.
//   wall_night: 1 evening (the daylight low, a warm light down every doorway) .. 0 day; wall_new: a wave of new cells climbs out of the tubes and over the surface (0 to 1: gone past)
//   wall_cut: a blade goes down the front and a thin slice comes away (0 to 1), clear as water; wall_blue, wall_pink: the two dyes seep into it; wall_glass: the glass it lies on
//   wall_map: the districts, one after the other; wall_age: from 20 to 70 years: only the soft layer gets
//   thinner, by what the study counted (MICRO_DATA: the share of the wall it takes; checked in src/test-data.mjs)
const TISSUE = {
  // the districts: air, lining, soft layer (connective tissue), muscle, lymph follicle, -, outer skin (connective tissue)
  dist: ['#000000', '#ff6f9f', '#4fd3c4', '#f2703a', '#a4e06a', '#ff4444', '#4fd3c4'],
};
SETS.wall = function (K) {
  const { clamp } = K, set = K.newSet('wall'), HI = LK.hi(), SF = HI ? 'wall_hi' : 'wall', PF = HI ? 'wallpic_hi' : 'wallpic', H = LK.file(SF), C = a => a.map(h => LK.V3(LK.rgb(h))); set.uHz = { value: new THREE.Vector4(3.2, .12, .5, 0) };
  const look = { less: { value: 0 }, map: { value: 0 } }, col = { dist: C(TISSUE.dist) }, G = new THREE.Group(); set.group.add(G); G.position.y = -1.3; set.look = look;
  const part = (k, mk) => { const g = LK.geo(SF, k), m = LK.show(set, new THREE.Mesh(g), mk(g.userData)); m.name = k; G.add(m); m.position.set(...g.userData.c); return m; };
  const face = (p, bump, tiles) => u => LK.pict(set, { file: PF, pic: p, s: u.s, look, bump, tiles, ...col });
  part('front', face('front', .006, [96, 66])); part('rest', face('rest', .006));
  // the inside's surface: a skin of cells (cells.py), rosy on the hills, red with fine vessels in the furrows between them; down the mouths the light of the tubes
  const door = { value: 0 }, fresh = { value: 0 };
  const skin = tube => u => soft => LK.mat(set, `attribute vec4 aP, aN, aCol, aLit; attribute vec2 aUv; uniform float uS, uLess, uTl; varying vec2 vQ; uniform vec3 uKey; varying vec3 vN, vP, vC, vK, vY, vTx, vTz, vO; varying vec4 vL; ${LK.GLSL.HAZE}
void main() { vO = aP.xyz * uS; vec3 p = vO; p.y -= uLess * aN.w; vec4 mv = modelViewMatrix * vec4(p, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * aN.xyz;
#ifdef TUBE
  vec3 T = normalize(vec3(-aN.z, 1e-4, aN.x)); vTx = normalMatrix * T; vTz = normalMatrix * cross(T, aN.xyz); vQ = vec2(aUv.x, aUv.y * 1.6 / .36) + aCol.b * aCol.b * vec2(7.31, 3.17);
#else
  vTx = normalize(normalMatrix * vec3(1., 0., 0.)); vTz = normalize(normalMatrix * vec3(0., 0., 1.)); vQ = vO.xz / uTl;
#endif
  vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vC = aCol.rgb * aCol.rgb; vL = aLit; }`, `uniform float uA, uMap, uDoor, uNew, uT; varying vec2 vQ; uniform vec3 uDist; uniform sampler2D uCh, uCt; varying vec3 vN, vP, vC, vK, vY, vTx, vTz, vO; varying vec4 vL; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec2 q = vQ; const float E = 1.6 / 1024.; float h = texture2D(uCh, q).r, hx = texture2D(uCh, q + vec2(E, 0.)).r - h, hz = texture2D(uCh, q + vec2(0., E)).r - h, t = texture2D(uCt, q).r;
  vec3 V = normalize(-vP), N0 = normalize(vN), N = normalize(N0 - (vTx * hx + vTz * hz) * 1.5 * (.35 + .65 * abs(dot(N0, vY)))); float dep = vC.r, g = vC.g, id = vC.b, gob = smoothstep(.88, .94, t), tn = min(t, .86), lp = 1.;
#ifdef TUBE
  gob *= .10; tn = .22 + .5 * tn; lp = .16 + .50 * smoothstep(1.7, 2.55, vO.y);   // (from outside: no goblets' mouths; the lamp shines through the thin wall, more towards the doorway)
#endif
  float fur = smoothstep(.50, .92, g), slow = .5 + .5 * sin(vO.x * 2.3 + 1.3 * sin(vO.z * 2.9 + 1.)) * sin(vO.z * 3.7 + .6);
  vec3 alb = mix(vec3(.78, .36, .29), vec3(.62, .21, .19), slow * .8); alb = mix(alb, vec3(.40, .055, .060), fur * .82); alb = mix(alb, vec3(.46, .10, .085), smoothstep(.05, .7, dep));
  alb *= (.62 + .74 * tn) * (.66 + .34 * smoothstep(.0, .42, h)); alb = mix(alb, vec3(.86, .66, .56), gob * .55 * (1. - dep));
#ifdef TUBE
  alb *= mix(vec3(1.10, .80, .76), vec3(1.), dep);
#endif
  float u = dep > .02 ? .42 * (1. - dep) : .42 + .58 * g, f = uNew * 1.75 - .35 * id - .12, wv = exp(-(u - f) * (u - f) * 90.) * step(.001, uNew);
  if (uMap > 0.) { float s = smoothstep(0., .30, uMap); alb = mix(alb, uDist * (.22 + .95 * dot(alb, vec3(.35, .45, .20))) * 1.25, s * .86); }
  vec3 c = lit(alb, N, V, vK, vY, vL.x * (.72 + .28 * h), vL.y, vL.z, .34, .80 * (.55 + .45 * h));
  float fl = .82 + .18 * sin(uT * (.7 + id) + id * 40.), lamp = uDoor * (.45 + 1.1 * id * id) * fl * mix(lp, 1., smoothstep(.0, .3, dep)); c += lamp * (vec3(2.9, .92, .20) * smoothstep(.06, 1., dep) * (.45 + .7 * h) + alb * vec3(3.2, 1.35, .50) * smoothstep(.66, .12, g) * (1. - .4 * dep));
  c += wv * (alb * vec3(1.5, 1.05, .75) + vec3(.16, .075, .035) * h) * (.5 + .9 * h);
  gl_FragColor = fin(dusk(veil(c), uA), 1.);
}`, { uS: { value: u.s }, uLess: look.less, uMap: look.map, uDist: { value: col.dist[1] }, uDoor: door, uNew: fresh, uTl: { value: H.tile }, uCh: { value: LK.pic(PF, 'cell_h') }, uCt: { value: LK.pic(PF, 'cell_t') } }, { defines: Object.assign(tube ? { TUBE: 1 } : {}, soft ? { DISSOLVE: 1 } : {}) }); part('top', skin(false)); part('tubes', skin(true));
  // what drifts up out of the doorways: drops of slime
  const NM = HI ? 130 : 60, drops = LK.glows(set, { n: NM, size: .040, col: '#ffb06a', min: 2, core: .5, name: 'drops', parent: G }), DR = new Float32Array(NM * 6); { let q = 9; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; r(); r(); for (let i = 0; i < NM; i++) DR.set([...H.mouths[Math.floor(r() * H.mouths.length)], r(), r(), r()], 6 * i); }
  const solid = o => u => LK.wallSolid(set, { s: u.s, look, ...o }); part('net', solid({ df: 60, grain: .3 })); part('pipes', solid({ df: 42, grain: .8 })); part('nerve', solid({ df: 60, grain: .6 })); part('inner', solid({ df: 60, grain: .3 }));
  // the slice: the front's own cut, as thin as a breath. A blade goes down the front (the first part of wall_cut), the slice slides up over it and curls; then it unrolls and floats
  // on to the glass. Without dye it only bends the light a little; dyed it lets the light through in its colours
  const w = H.front[0], h = H.front[1], sg = new THREE.PlaneGeometry(w, h, 24, 96), tx = c => ({ value: LK.pic(PF, 'front_' + c) }), su = { uH: tx('h'), uE: tx('e'), uZ: tx('z'), uDy: { value: new THREE.Vector2(0, 0) }, uC: { value: new THREE.Vector4(0, 0, 0, 0) }, uPx: { value: HI ? 1 / 4096 : 1 / 2048 } }; { const a = sg.index.array; for (let i = 0, j = a.length - 6; i < j; i += 6, j -= 6) for (let k = 0; k < 6; k++) { const t = a[i + k]; a[i + k] = a[j + k]; a[j + k] = t; } }   // (the lowest rows first: what curls over them is drawn later)
  const sl = new THREE.Mesh(sg, LK.mat(set, `uniform vec4 uC; varying vec2 vU; varying float vS; varying vec3 vP, vN; ${LK.GLSL.HAZE} uniform float uT;
void main() { vU = vec2(uv.x, 1. - uv.y); float Y = position.y + ${(h / 2).toFixed(4)}, s = Y - uC.x, a = uC.y * .05, k = position.x * 2.1 + Y * 1.3 + uT * .9; vS = s;   // uC: where the blade's edge is, how much it ripples, how much it is rolled
  float ph = .30 * uC.z, ka = max(1.42 * uC.z * (1. + .10 * sin(position.x * 1.7 + 1.)), 1e-3), b = .42, q = max(s - b, 0.), th = ph + ka * q; vec3 p = vec3(position.x, uC.x + min(s, b) * cos(ph) + (sin(th) - sin(ph)) / ka, max(min(s, b), 0.) * sin(ph) + (cos(ph) - cos(th)) / ka + .016 * uC.z);
  if (s < 0.) p = vec3(position.x, Y, 0.); p.z += a * sin(k) + a * .5 * sin(Y * 3.7 - uT * .7); p.y -= ${(h / 2).toFixed(4)}; vN = normalMatrix * normalize(vec3(-a * 2.1 * cos(k), -sin(th) - a * (1.3 * cos(k) + 1.8 * cos(Y * 3.7 - uT * .7)), cos(th))); vec4 mv = modelViewMatrix * vec4(p, 1.); haze(mv); vP = mv.xyz; gl_Position = projectionMatrix * mv; }`, `uniform float uA, uPx; uniform vec2 uDy; uniform vec4 uC; uniform sampler2D uH, uE, uZ; varying vec2 vU; varying float vS; varying vec3 vP, vN; varying float vHz; ${LK.GLSL.FIN}
void main() { if (vS < 0.) discard; float z = texture2D(uZ, vU).r; if (z < .055) discard; float h = texture2D(uH, vU).r * 1.3, e = texture2D(uE, vU).r * 1.3, w = .55 * (1. - vU.y) + .10 * sin(vU.x * 9. + 2. * sin(vU.y * 7.)) * .5 + .05; vec2 s = smoothstep(vec2(0.), vec2(.30), uDy * 1.32 - w * .9 - .05);
  float gx = texture2D(uZ, vU + vec2(uPx, 0.)).r - z, gy = texture2D(uZ, vU + vec2(0., uPx)).r - z, rim = clamp(gx - gy, -.6, .6); vec3 N = normalize(vN), V = normalize(-vP); if (dot(N, V) < 0.) N = -N; float fr = pow(1. - dot(N, V), 3.), sh = pow(max(dot(reflect(-V, N), normalize(vec3(-.45, .55, .70))), 0.), 24.), wax = uC.z;
  vec3 t = exp(-1.12 * (h * s.x * 1.75 * vec3(1.18, 1.50, .58) + e * s.y * 2.35 * vec3(.085, .60, .34))), lamp = vec3(1.34, 1.27, 1.25); float d = max(s.x * .82, s.y), a = mix(.11 + .16 * z + (.20 + .25 * fr) * wax, .975, d);
  vec3 c = mix(vec3(.34, .42, .52) * (.55 + .6 * z) + rim * .55 + vec3(.30, .27, .24) * wax * (.35 + .9 * max(dot(N, normalize(vec3(-.3, .75, .55))), 0.)), lamp * t * (1. + rim * .10), d) + vec3(.7, .8, .95) * (sh * .5 + fr * .25) * (1. - .7 * d); c = mix(c, vec3(.0085, .0115, .0230), vHz); a *= uA; vec4 o = fin(c, a); gl_FragColor = vec4(o.rgb * a, a); }`, su, { side: THREE.DoubleSide }));
  const over = m => Object.assign(m, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor }); over(sl.material).depthWrite = true; sl.name = 'slice'; sl.position.y = h / 2; sl.renderOrder = 6; sl.frustumCulled = false; G.add(sl);
  // the glass slide: clear, its edges ground, one end frosted for the pencil; and the microscope's lamp behind it, once there is colour to see
  const GW = w + .62, GE = .78, GH = h + .40, gu = { uG: { value: new THREE.Vector2(0, 0) } }, gl = new THREE.Mesh(new THREE.PlaneGeometry(GW + GE, GH), LK.mat(set, `varying vec2 vQ; varying vec3 vP; void main() { vQ = position.xy + vec2(${(GE / 2).toFixed(3)}, 0.); vec4 mv = modelViewMatrix * vec4(position, 1.); vP = mv.xyz; gl_Position = projectionMatrix * mv; }`, `uniform float uA; uniform vec2 uG; varying vec2 vQ; varying vec3 vP; ${LK.GLSL.FIN} float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() { vec2 c0 = vQ - vec2(${(GE / 2).toFixed(3)}, 0.), q = abs(c0) - vec2(${((GW + GE) / 2 - .06).toFixed(3)}, ${(GH / 2 - .06).toFixed(3)}); float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .06, w = fwidth(d), in1 = 1. - smoothstep(-w, w, d), rim = smoothstep(-.034 - w, -.010, d), st = smoothstep(.42, .5, fract((vQ.x * .8 + vQ.y) * .16 + .42)) * smoothstep(.62, .52, fract((vQ.x * .8 + vQ.y) * .16 + .42)), fw = fwidth(vQ.x), fx = vQ.x - ${(GW / 2).toFixed(3)}, fro = smoothstep(-fw, fw, fx);
  float r = length(vQ / vec2(${(GW * .56).toFixed(3)}, ${(GH * .60).toFixed(3)})), li = uG.y * exp(-pow(r, 5.) * .9); vec3 c = vec3(.35, .52, .60) * rim * (.45 + .5 * uG.y) + vec3(.012, .017, .024) + vec3(.10, .14, .19) * st * .30 * (1. - uG.y); float a = .10 + .35 * rim;
  c = mix(c + vec3(1.50, 1.42, 1.39) * li * (1. - rim * .5), vec3(.30, .325, .345) * (.80 + .16 * h2(floor(vQ * 170.))) * (.45 + .35 * uG.y), fro * (1. - rim * .6)); a = max(a, max(li, fro * .92));
  { vec2 g = vec2(fx - .10, vQ.y - ${(GH / 2 - .34).toFixed(3)}); float ln = 0.; for (int i = 0; i < 3; i++) { float y = g.y + float(i) * .17; ln = max(ln, smoothstep(.011, .006, abs(y)) * step(0., g.x) * step(g.x, i == 1 ? .38 : .56)); } c *= 1. - .55 * ln * fro; }
  a *= in1 * uA * uG.x; gl_FragColor = vec4(fin(c, 1.).rgb * a, a); }`, gu, { side: THREE.DoubleSide })); over(gl.material).depthWrite = false; gl.name = 'glass'; gl.position.set(GE / 2, h / 2, 0); gl.renderOrder = 5; G.add(gl);
  // the blade: a strip of polished steel, its edge ground to nothing
  const BW = w + .9, BH = .74, bg = new THREE.BufferGeometry(), bu = { uB: { value: 0 } }; { const p = [], n = [], ix = [], prof = [[0, 0], [.075, .011], [BH, .016], [BH, -.030], [.075, -.014], [0, 0]]; for (let i = 0; i < prof.length - 1; i++) { const a = prof[i], b = prof[i + 1], o = p.length / 3, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nn = [0, -(b[1] - a[1]) / l, (b[0] - a[0]) / l]; for (const [q, x] of [[a, -1], [a, 1], [b, 1], [b, -1]]) { p.push(x * BW / 2, q[0], q[1]); n.push(...nn); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3); } for (const x of [-1, 1]) { const o = p.length / 3; for (const q of prof.slice(0, 5)) { p.push(x * BW / 2, q[0], q[1]); n.push(x, 0, 0); } for (let k = 1; k < 4; k++) x > 0 ? ix.push(o, o + k + 1, o + k) : ix.push(o, o + k, o + k + 1); } bg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); bg.setIndex(ix); }
  const bl = new THREE.Mesh(bg, LK.mat(set, `varying vec3 vP, vN, vO; void main() { vO = position; vec4 mv = modelViewMatrix * vec4(position, 1.); vP = mv.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * mv; }`, `uniform float uA, uB; varying vec3 vP, vN, vO; ${LK.GLSL.FIN} float h1(float x) { return fract(sin(x * 127.1) * 43758.5); }
void main() { if (grid(gl_FragCoord.xy) >= uB * 1.05) discard;
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 V = normalize(-vP), N = normalize(vN), R = reflect(-V, N); float y = vO.y * 420., f = fract(y), br = mix(h1(floor(y)), h1(floor(y) + 1.), f * f * (3. - 2. * f)) * clamp(1.5 - fwidth(y) * .6, 0., 1.), ed = 1. - smoothstep(.070, .078, vO.y), k = R.y * .9 + R.x * .22 + (br - .5) * .10 + ed * .28;
  float e = .10 + .80 * smoothstep(.10, .32, k) * smoothstep(.78, .42, k) + 1.3 * smoothstep(.40, .46, k + R.x * .1) * smoothstep(.54, .47, k + R.x * .1) + .22 * smoothstep(-.6, .1, k); vec3 c = e * vec3(.50, .56, .64) * (.82 + .30 * br) + vec3(.75, .85, 1.) * exp(-vO.y * 260.) * .9; gl_FragColor = fin(dusk(c, uA), 1.); }`, bu, { side: THREE.DoubleSide, defines: { DISSOLVE: 1 } })); bl.name = 'blade'; bl.rotation.x = .30; bl.frustumCulled = false; G.add(bl);
  // what the labels point at, and how high the wall stood at twenty
  const fz = H.d + .02, yS = [H.ysub - 1.3, H.ymm - 1.3], bx = H.w + .10, AT = { tubes: [-1.72, .98, .42], soft2: [-1.30, .20, .30], muscle: [.35, -1.0, fz], follicle: [H.follicle[0], H.follicle[1] - 1.3, fz] }, PL = { tubes: [-1.98, 1.20, .52], soft2: [-1.52, .40, .46], muscle: [.35, -.78, fz + .25] };
  const pins = LK.pins(set, 'wall', [...Object.keys(PL).map(k => ({ key: k, a: PL[k], b: AT[k] })), { on: P => P.wall_tell, a: [bx, yS[1], fz], b: [bx, yS[0], fz], dot: 0, w: .004 }, { on: P => P.wall_tell, a: [bx - .09, yS[1], fz], b: [bx + .03, yS[1], fz], dot: 0, w: .004 }, { on: P => P.wall_tell, a: [bx - .09, yS[0], fz], b: [bx + .03, yS[0], fz], dot: 0, w: .004 }, { on: P => P.wall_tell * clamp(P.wall_age * 6, 0, 1), a: [-H.w, H.h - 1.3, fz], b: [H.w + .03, H.h - 1.3, fz], dot: 0, dash: 14, w: .0032, col: '#ffcf8a' }]);
  let age = 0;
  return Object.assign(set, {
    face: H.d,
    params: { wall_a: 0, wall_night: 0, wall_new: 0, wall_cut: 0, wall_blue: 0, wall_pink: 0, wall_glass: 0, wall_dim: 0, wall_map: 0, wall_age: 0, wall_tell: 0 },
    labels: [LK.tell('wall', 'soft', 'softl', 'submucosa', () => age), { at: 'then', cls: 'amb', alpha: S => S.wall_tell * clamp(S.wall_age * 6 - .5, 0, 1), text: () => ['', typeof T === 'function' ? T('lbl.then') : 'at 20'] }],
    update(P, t) { age = clamp(P.wall_age, 0, 1); look.less.value = H.less * age; look.map.value = P.wall_map; const c = clamp(P.wall_cut, 0, 1), cut = clamp((c - .10) / .46, 0, 1), ye = h * (1 - cut) - .10 * cut, un = clamp((c - .60) / .40, 0, 1), un2 = un * un * (3 - 2 * un), un3 = clamp((c - .68) / .32, 0, 1), f3 = un3 * un3 * (3 - 2 * un3); sl.visible = c > .10; su.uDy.value.set(P.wall_blue, P.wall_pink); su.uC.value.set(ye, Math.sin(un * Math.PI), 1 - un2, 0); sl.position.z = H.d + .003 + 1.25 * f3; gl.visible = P.wall_glass > .01; gu.uG.value.set(P.wall_glass, .92 * clamp(Math.max(P.wall_blue, P.wall_pink) * 1.8, 0, 1)); gl.position.z = sl.position.z - .035;
      const bi = clamp(c / .10, 0, 1), bo = clamp((c - .56) / .10, 0, 1); bu.uB.value = Math.min(bi * 1.4, 1) * (1 - bo); bl.visible = bu.uB.value > .01; bl.position.set(0, ye + .75 * (1 - bi) * (1 - bi) - .30 * bo * bo, H.d + .004); if (P.wall_tell > .01) { const y = yS[1] - H.less * age; pins.put(3, [bx, y, fz]); pins.put(4, [bx - .09, y, fz], [bx + .03, y, fz]); } pins.tick(P); const n = P.wall_night, dm = 1 - .82 * P.wall_dim; door.value = n; fresh.value = P.wall_new; set.uMood.value.set((.86 - .76 * n) * dm, (.90 - .60 * n) * dm);
      drops.m.visible = n > .01; if (n > .01) { for (let i = 0; i < NM; i++) { const j = 6 * i, w = (t * (.045 + .05 * DR[j + 4]) + DR[j + 3]) % 1, k = DR[j + 5] * 6.283; drops.put(i, DR[j] + .07 * w * Math.sin(k + w * 5), DR[j + 1] - .10 + .55 * w * (1 - .25 * w), DR[j + 2] + .07 * w * Math.cos(k * 1.7 + w * 4), n * Math.min(1, w * 6) * (1 - w) * .9, .6 + .8 * DR[j + 5]); } drops.done(); } },
    anchors: { sheet: [0, 1.42, 2.35], lining: [.6, 1.0, 1.1], soft: [bx + .03, (yS[0] + yS[1]) / 2, fz], then: [H.w + .05, H.h - 1.3, fz], muscle: PL.muscle, tubes: PL.tubes, soft2: PL.soft2, pipes: PL.soft2, follicle: [H.follicle[0], H.follicle[1] - 1.3, 1.1] },
    cam: { default: [-24, 20, 6.6, 0, -.1, 0], fly: [-34, 24, .92, -.30, 1.25, .40], fly2: [-14, 21, 1.02, .62, 1.24, .16], fly3: [-8, 33, 1.10, .80, 1.22, .05], tubes: [-34, 14, 2.5, -1.1, .85, .4], pipes: [-30, 22, 2.1, -1.45, -.05, .7], front: [0, 0, 6.4, .40, .02, 1.1], slice: [-31, 13, 5.7, .15, -.12, 1.5], sheet: [0, 0, 6.9, .28, .03, 2.35], muscle: [-14, 6, 2.3, -.2, -.85, 1.1] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole'], ['tubes', 'Tubes'], ['pipes', 'Pipes'], ['fly', 'From above'], ['slice', 'The slice']] }, { key: 'slice', label: 'A slice', options: [['0', 'None'], ['1', 'Clear'], ['2', 'Blue'], ['3', 'Blue and pink']] }, { key: 'age', label: 'Age', options: [['0', '20'], ['.5', '45'], ['1', '70']] }, { key: 'light', label: 'Light', options: [['0', 'Day'], ['1', 'Evening']] }, { key: 'see', label: 'Show', options: [['live', 'Alive'], ['map', 'Districts']] }],
    explore(c) { return { wall_cut: c.slice === '0' ? 0 : 1, wall_blue: +c.slice > 1 ? 1 : 0, wall_pink: +c.slice > 2 ? 1 : 0, wall_glass: c.slice === '0' ? 0 : 1, wall_age: +c.age, wall_tell: 1, wall_night: +c.light, wall_map: c.see === 'map' ? 1 : 0 }; },
  });
};
SETS.wall.prep = () => { const h = LK.hi() ? '_hi' : ''; return LK.need('wall' + h, 'wallpic' + h) && LK.pics('wallpic' + h, ['front_c', 'front_z', 'front_d', 'rest_c', 'rest_z', 'rest_d', 'front_h', 'front_e'].map(c => [c, { near: c.slice(-2) === '_d', rgb: c.slice(-2) === '_c' }]).concat([['cell_h', { tile: 1 }], ['cell_t', { tile: 1 }]])); };
