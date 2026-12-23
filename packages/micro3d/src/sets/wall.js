// A block of the bowel's wall, cut open (data/wall.bin, src/models/wall.py): on top the inside of the bowel with the mouths of its tubes; in front on the left the soft
// parts are gone and the tubes stand free in their net of fine vessels, and one step lower lie the pipes and nerves of the soft layer; at the foot two layers of muscle.
//   wall_night: 1 evening (the daylight low, a warm light down every doorway) .. 0 day; wall_new: a wave of new cells climbs out of the tubes and over the surface (0 to 1: gone past)
//   wall_cut: a thin slice comes away from the front (0 to 1), clear as water; wall_blue, wall_pink: the two dyes seep into it; wall_glass: the glass it lies on
//   wall_stain, wall_dye: the cut faces as a dyed slice shows them; wall_map: the districts, tile by tile; wall_age: from 20 to 70 years: only the soft layer gets
//   thinner, by what the study counted (MICRO_DATA: the share of the wall it takes; checked in src/test-data.mjs)
// The looks of what a cut meets, by kind (gut.py, DOM): air, lining, soft layer, muscle, lymph follicle, blood, outer skin, nerve, fat, the lining between its tubes: each with its darkest and its lightest colour
const TISSUE = {
  lo: ['#000000', '#e6a394', '#c98a7e', '#6e2024', '#cf948a', '#3a0a10', '#9a625c', '#b89a5c', '#e9c987', '#7e2229'],
  hi: ['#000000', '#cd7166', '#eec8b9', '#b84a44', '#f5d3c4', '#a31d22', '#f0c9bf', '#f1e2ba', '#f7dfae', '#d0605a'],
  // the districts: air, lining, soft layer (connective tissue), muscle, lymph follicle, -, outer skin (connective tissue)
  dist: ['#000000', '#ff6f9f', '#4fd3c4', '#f2703a', '#a4e06a', '#ff4444', '#4fd3c4'],
};
SETS.wall = function (K) {
  const { clamp } = K, set = K.newSet('wall'), HI = LK.hi(), SF = HI ? 'wall_hi' : 'wall', PF = HI ? 'wallpic_hi' : 'wallpic', H = LK.file(SF), C = a => a.map(h => LK.V3(LK.rgb(h))); set.uHz = { value: new THREE.Vector4(3.2, .12, .5, 0) };
  const look = { less: { value: 0 }, stain: { value: 0 }, map: { value: 0 }, dye: { value: new THREE.Vector2(1, 1) } }, col = { lo: C(TISSUE.lo), hi: C(TISSUE.hi), dist: C(TISSUE.dist) }, G = new THREE.Group(); set.group.add(G); G.position.y = -1.3; set.look = look;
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
  alb *= (.58 + .80 * tn) * (.50 + .50 * smoothstep(.0, .55, h)); alb = mix(alb, vec3(.86, .66, .56), gob * .55 * (1. - dep));
#ifdef TUBE
  alb *= mix(vec3(1.10, .80, .76), vec3(1.), dep);
#endif
  float u = dep > .02 ? .42 * (1. - dep) : .42 + .58 * g, f = uNew * 1.75 - .35 * id - .12, wv = exp(-(u - f) * (u - f) * 90.) * step(.001, uNew);
  if (uMap > 0.) { float s = smoothstep(0., .12, uMap * 1.13 - h12(floor(vO.xz * 24.))); alb = mix(alb, uDist * (.50 + .55 * h), s); }
  vec3 c = lit(alb, N, V, vK, vY, vL.x * (.72 + .28 * h), vL.y, vL.z, .34, .80 * (.55 + .45 * h));
  float fl = .82 + .18 * sin(uT * (.7 + id) + id * 40.), lamp = uDoor * (.45 + 1.1 * id * id) * fl * mix(lp, 1., smoothstep(.0, .3, dep)); c += lamp * (vec3(2.9, .92, .20) * smoothstep(.06, 1., dep) * (.45 + .7 * h) + alb * vec3(3.2, 1.35, .50) * smoothstep(.66, .12, g) * (1. - .4 * dep));
  c += wv * (alb * vec3(1.5, 1.05, .75) + vec3(.16, .075, .035) * h) * (.5 + .9 * h);
  gl_FragColor = fin(dusk(veil(c), uA), 1.);
}`, { uS: { value: u.s }, uLess: look.less, uMap: look.map, uDist: { value: col.dist[1] }, uDoor: door, uNew: fresh, uTl: { value: H.tile }, uCh: { value: LK.pic(PF, 'cell_h') }, uCt: { value: LK.pic(PF, 'cell_t') } }, { defines: Object.assign(tube ? { TUBE: 1 } : {}, soft ? { DISSOLVE: 1 } : {}) }); part('top', skin(false)); part('tubes', skin(true));
  // what drifts up out of the doorways: drops of slime
  const NM = HI ? 130 : 60, drops = LK.glows(set, { n: NM, size: .040, col: '#ffb06a', min: 2, core: .5, name: 'drops', parent: G }), DR = new Float32Array(NM * 6); { let q = 9; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; r(); r(); for (let i = 0; i < NM; i++) DR.set([...H.mouths[Math.floor(r() * H.mouths.length)], r(), r(), r()], 6 * i); }
  const solid = o => u => LK.wallSolid(set, { s: u.s, look, ...o }); part('net', solid({ df: 60, grain: .3 })); part('pipes', solid({ df: 42, grain: .8 })); part('nerve', solid({ df: 60, grain: .6 })); part('inner', solid({ df: 60, grain: .3 }));
  // the slice: the front's own cut, as thin as a breath: without dye it only bends the light a little, dyed it lets the light through in its colours
  const w = H.front[0], h = H.front[1], sg = new THREE.PlaneGeometry(w, h, 48, 32), tx = c => ({ value: LK.pic(PF, 'front_' + c) }), su = { uH: tx('h'), uE: tx('e'), uZ: tx('z'), uDy: { value: new THREE.Vector2(0, 0) }, uC: { value: new THREE.Vector2(0, 0) }, uPx: { value: HI ? 1 / 4096 : 1 / 2048 } };
  const sl = new THREE.Mesh(sg, LK.mat(set, `uniform vec2 uC; varying vec2 vU; varying vec3 vP, vN; ${LK.GLSL.HAZE} uniform float uT; void main() { vU = vec2(uv.x, 1. - uv.y); vec3 p = position; float a = uC.y * .10, k = p.x * 2.1 + p.y * 1.3 + uT * .9; p.z += a * sin(k) + a * .5 * sin(p.y * 3.7 - uT * .7); vN = normalMatrix * normalize(vec3(-a * 2.1 * cos(k), -a * (1.3 * cos(k) + 1.8 * cos(p.y * 3.7 - uT * .7)), 1.)); vec4 mv = modelViewMatrix * vec4(p, 1.); haze(mv); vP = mv.xyz; gl_Position = projectionMatrix * mv; }`, `uniform float uA, uPx; uniform vec2 uDy, uC; uniform sampler2D uH, uE, uZ; varying vec2 vU; varying vec3 vP, vN; varying float vHz; ${LK.GLSL.FIN}
float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() { float z = texture2D(uZ, vU).r; if (z < .055) discard; float h = texture2D(uH, vU).r * 1.3, e = texture2D(uE, vU).r * 1.3, w = .55 * (1. - vU.y) + .10 * sin(vU.x * 9. + 2. * sin(vU.y * 7.)) * .5 + .05; vec2 s = smoothstep(vec2(0.), vec2(.30), uDy * 1.32 - w * .9 - .05);
  float gx = texture2D(uZ, vU + vec2(uPx, 0.)).r - z, gy = texture2D(uZ, vU + vec2(0., uPx)).r - z, rim = clamp(gx - gy, -.6, .6); vec3 N = normalize(vN), V = normalize(-vP); float fr = pow(1. - abs(dot(N, V)), 3.), sh = pow(max(dot(reflect(-V, N), normalize(vec3(-.45, .55, .70))), 0.), 24.);
  vec3 t = exp(-1.12 * (h * s.x * 1.75 * vec3(1.18, 1.50, .58) + e * s.y * 2.35 * vec3(.085, .60, .34))), lamp = vec3(.80, .775, .785); float d = max(s.x * .82, s.y), a = mix(.11 + .16 * z, .975, d);
  vec3 c = mix(vec3(.34, .42, .52) * (.55 + .6 * z) + rim * .55, lamp * t * (1. + rim * .10), d) + vec3(.7, .8, .95) * (sh * .5 + fr * .25) * (1. - .7 * d); c = mix(c, vec3(.0085, .0115, .0230), vHz); a *= uA; vec4 o = fin(c, a); gl_FragColor = vec4(o.rgb * a, a); }`, su, { side: THREE.DoubleSide }));
  Object.assign(sl.material, { transparent: true, depthWrite: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor }); sl.name = 'slice'; sl.position.y = h / 2; sl.renderOrder = 6; sl.frustumCulled = false; G.add(sl);
  const gu = { uG: { value: 0 } }, gl = new THREE.Mesh(new THREE.PlaneGeometry(w + .75, h + .42), LK.mat(set, 'varying vec2 vQ; varying vec3 vP; void main() { vQ = position.xy; vec4 mv = modelViewMatrix * vec4(position, 1.); vP = mv.xyz; gl_Position = projectionMatrix * mv; }', `uniform float uA, uG; varying vec2 vQ; varying vec3 vP; ${LK.GLSL.FIN} void main() { vec2 b = vec2(${((w + .75) / 2 - .12).toFixed(3)}, ${((h + .42) / 2 - .12).toFixed(3)}), q = abs(vQ) - b; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .10, w = fwidth(d), in1 = 1. - smoothstep(-w, w, d), rim = in1 * smoothstep(-.030 - w, -.012, d), st = smoothstep(.42, .5, fract((vQ.x * .8 + vQ.y) * .16 + .42)) * smoothstep(.62, .52, fract((vQ.x * .8 + vQ.y) * .16 + .42)); vec3 c = (vec3(.30, .42, .55) * rim * .55 + vec3(.05, .07, .10) * in1 * .30 + vec3(.10, .14, .19) * st * in1 * .35) * uA * uG; gl_FragColor = vec4(uFin > .5 ? c * 1.4 : c, 0.); }`, gu, {})); Object.assign(gl.material, LK.ADD); gl.name = 'glass'; gl.position.y = h / 2; gl.renderOrder = 5; G.add(gl);
  let age = 0;
  return Object.assign(set, {
    face: H.d,
    params: { wall_a: 0, wall_night: 0, wall_new: 0, wall_cut: 0, wall_blue: 0, wall_pink: 0, wall_glass: 0, wall_dim: 0, wall_stain: 0, wall_map: 0, wall_age: 0, wall_tell: 0 },
    labels: [LK.tell('wall', 'soft', 'softl', 'submucosa', () => age)],
    update(P, t) { age = clamp(P.wall_age, 0, 1); look.less.value = H.less * age; look.stain.value = P.wall_stain; look.map.value = P.wall_map; const c = clamp(P.wall_cut, 0, 1); sl.visible = c > .001; su.uDy.value.set(P.wall_blue, P.wall_pink); su.uC.value.set(c, Math.sin(Math.min(c * 1.15, 1) * Math.PI)); sl.position.z = H.d + .003 + 1.25 * c; gl.visible = P.wall_glass > .01; gu.uG.value = P.wall_glass; gl.position.z = sl.position.z - .035; const n = P.wall_night, dm = 1 - .82 * P.wall_dim; door.value = n; fresh.value = P.wall_new; set.uMood.value.set((.86 - .76 * n) * dm, (.90 - .60 * n) * dm);
      drops.m.visible = n > .01; if (n > .01) { for (let i = 0; i < NM; i++) { const j = 6 * i, w = (t * (.045 + .05 * DR[j + 4]) + DR[j + 3]) % 1, k = DR[j + 5] * 6.283; drops.put(i, DR[j] + .07 * w * Math.sin(k + w * 5), DR[j + 1] - .10 + .55 * w * (1 - .25 * w), DR[j + 2] + .07 * w * Math.cos(k * 1.7 + w * 4), n * Math.min(1, w * 6) * (1 - w) * .9, .6 + .8 * DR[j + 5]); } drops.done(); } },
    anchors: { sheet: [0, 1.42, 2.35], lining: [.6, 1.0, 1.1], soft: [.6, -.1, 1.1], muscle: [.6, -1.0, 1.1], tubes: [-.9, 1.0, .9], pipes: [-1.5, -.2, 1.0], follicle: [H.follicle[0], H.follicle[1] - 1.3, 1.1] },
    cam: { default: [-24, 20, 6.6, 0, -.1, 0], fly: [-34, 24, .92, -.30, 1.25, .40], fly2: [-14, 21, 1.02, .62, 1.24, .16], fly3: [-8, 33, 1.10, .80, 1.22, .05], tubes: [-34, 14, 2.5, -1.1, .85, .4], pipes: [-30, 22, 2.1, -1.45, -.05, .7], front: [0, 0, 5.4, 0, 0, 1.1], slice: [-24, 9, 5.6, .1, .03, 1.7], sheet: [0, 0, 5.4, 0, .03, 2.35], muscle: [-14, 6, 2.3, -.2, -.85, 1.1] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole'], ['tubes', 'Tubes'], ['pipes', 'Pipes'], ['fly', 'From above'], ['slice', 'The slice']] }, { key: 'slice', label: 'A slice', options: [['0', 'None'], ['1', 'Clear'], ['2', 'Blue'], ['3', 'Blue and pink']] }, { key: 'age', label: 'Age', options: [['0', '20'], ['.5', '45'], ['1', '70']] }, { key: 'light', label: 'Light', options: [['0', 'Day'], ['1', 'Evening']] }, { key: 'see', label: 'Show', options: [['live', 'Alive'], ['map', 'Districts']] }],
    explore(c) { return { wall_cut: c.slice === '0' ? 0 : 1, wall_blue: +c.slice > 1 ? 1 : 0, wall_pink: +c.slice > 2 ? 1 : 0, wall_glass: c.slice === '0' ? 0 : 1, wall_age: +c.age, wall_tell: 1, wall_night: +c.light, wall_map: c.see === 'map' ? 1 : 0 }; },
  });
};
SETS.wall.prep = () => { const h = LK.hi() ? '_hi' : ''; return LK.need('wall' + h, 'wallpic' + h) && LK.pics('wallpic' + h, ['front', 'rest'].flatMap(p => ['h', 'e', 'z', 'd'].map(c => [p + '_' + c, { near: c === 'd' }])).concat([['cell_h', { tile: 1 }], ['cell_t', { tile: 1 }]])); };
