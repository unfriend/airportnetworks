// The bench: a wax block with a piece of ovary, a blade, warm water, a glass slide; the slice is cut, floats, lies on the glass, takes its two dyes and stands up as
// the page (src/README.md, "bench").
//   bench_cut    0 .. 1  the block goes down past the blade and one slice curls off
//   bench_float  0 .. 1  the slice uncurls on the water
//   bench_on     0 .. 1  it lies on the glass slide
//   bench_dye1, bench_dye2   0 .. 1  the tide of blue, the tide of pink
//   bench_up     0 .. 1  the dyed slice stands up and grows to the page's place and size (sets/page.js: 2.2 x 1.4 about 0, facing you), the bench goes dark
// A stand-in: models/bench.mjs. The slice shows the page's own young picture (data/page.bin, `young`), so the join is one picture.
SETS.bench = function (K) {
  const { THREE, clamp, lerp } = K, geo = n => MODELS.geo('bench', n), set = K.newSet('bench'), fx = FX.of(set), st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, uGone = { value: 0 }, OFF = { uniforms: { uGone }, head: 'uniform float uGone;', last: 'vOn *= 1.0 - uGone;' };
  const mesh = (n, o) => { const m = new THREE.Mesh(geo(n), FX.solid(set, Object.assign({ geo: geo(n) }, OFF, o))); m.name = n; m.frustumCulled = false; set.group.add(m); return m; };
  const FY = -.42, wax = mesh('wax', { wrap: .6, thin: .5, coat: .3 }), cass = mesh('cassette', {}), blade = mesh('blade', { metal: 1, coat: .3, grain: { tile: 1, scale: 3, bump: .1, rough: .2 } }), tray = mesh('tray', { coat: .5 }), slide = mesh('slide', { coat: 1 });
  const water = new THREE.Mesh(geo('water'), FX.solid(set, Object.assign({ geo: geo('water'), coat: 1 }, OFF, { body: 'm.n = normalize(m.n + 0.03 * vec3(sin(vP.x * 40.0 + uT), 0.0, sin(vP.z * 34.0 - uT * 0.8)));' }))); set.group.add(water); water.frustumCulled = false;
  tray.position.set(-.04, FY + .05, .08); water.position.copy(tray.position); blade.position.set(-.86, -.115, .215); slide.position.set(.86, FY + .04, .12); slide.rotation.x = -Math.PI / 2;
  const floor = FX.floor(set, { r: 2.6, y: FY, col: '#3b3f48', rough: .4 }); set.group.add(floor); floor.frustumCulled = false;
  // the slice: a sheet; where each point of it lies is worked out from the params in the shader: on the block, curling, on the water, on the glass, upright
  const NX = 44, NY = 28, g = new THREE.BufferGeometry(), P = [], V = [], I = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { P.push(i / NX - .5, .5 - j / NY, 0); V.push(i / NX, j / NY); if (i < NX && j < NY) { const a = j * (NX + 1) + i; I.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => +(i % 3 === 2)), 3)); g.setAttribute('aUv', new THREE.Float32BufferAttribute(V, 2)); g.setIndex(I);
  const uGo = { value: new THREE.Vector4(0, 0, 0, 0) }, uDye = { value: new THREE.Vector2(0, 0) }, tex = MODELS.tex('page', 'young'), uBlk = { value: 0 };
  const slice = new THREE.Mesh(g, FX.solid(set, { geo: g, uv: true, side: THREE.DoubleSide, rough: .5, uniforms: { uGo, uDye, uPic: { value: tex }, uBlk }, head: 'uniform vec4 uGo; uniform vec2 uDye; uniform sampler2D uPic; uniform float uBlk;',
    move: `vec2 s = p.xy; float cut = uGo.x, fl = uGo.y, on2 = uGo.z, upp = uGo.w; vec2 z0 = vec2(0.33, 0.21);
    vec3 a = vec3(-0.86 + s.x * z0.x, uBlk + s.y * z0.y, 0.185), an = vec3(0.0, 0.0, 1.0); float cr = max(0.0, cut * 1.02 - (0.5 + s.y)) * z0.y, th = cr / 0.05; if (cr > 0.0) { a.y = -0.10 + 0.05 * sin(th) ; a.z = 0.19 + 0.05 * (1.0 - cos(th)) + 0.10 * cut * cr / z0.y; an = vec3(0.0, -sin(th), cos(th)); }
    float w = 0.005 * sin(9.0 * s.x + uT * 1.1) * sin(7.0 * s.y - uT * 0.9) * (1.0 - on2); vec3 b = vec3(-0.04 + s.x * 0.50, ${(FY + .092).toFixed(3)} + w, 0.08 - s.y * 0.32), c = vec3(0.80 + s.x * 0.40, ${(FY + .056).toFixed(3)}, 0.12 - s.y * 0.255), e = vec3(s.x * 2.2, s.y * 1.4, 0.0); e.z = 0.10 * e.x * e.x - 0.02;
    vec3 up3 = vec3(0.0, 1.0, 0.0); p = mix(a, b, fl) + vec3(0.0, 0.34 * sin(3.1416 * fl), 0.0); n = normalize(mix(an, up3, fl)); p = mix(p, c, on2) + vec3(0.0, 0.26 * sin(3.1416 * on2), 0.0); p = mix(p, e, upp) + vec3(0.0, 0.25 * sin(3.1416 * upp), 0.0); n = normalize(mix(n, vec3(0.0, 0.0, 1.0), upp));`,
    body: `vec3 h = texture2D(uPic, vUv).rgb; if (h.r + h.g + h.b < 0.06) discard; h *= h; float lum = dot(h, vec3(0.3, 0.5, 0.2)), nuc = clamp((h.b - h.r) * 3.0 + 0.25 - lum * 0.5, 0.0, 1.0); float edge = 0.06 * sin(vUv.y * 21.0) + 0.04 * sin(vUv.y * 47.0 + 1.0), d1 = smoothstep(-0.12, 0.05, uDye.x * 1.3 - vUv.x - edge - 0.05), d2 = smoothstep(-0.12, 0.05, uDye.y * 1.3 - vUv.x + edge - 0.05);
    vec3 pale = mix(vec3(0.62, 0.58, 0.52), vec3(0.80, 0.77, 0.71), lum), blue = mix(vec3(0.62, 0.66, 0.80), vec3(0.10, 0.08, 0.30), nuc); m.col = mix(mix(pale, blue, d1), h, d2 * d1); m.emi += m.col * mix(0.10, 0.75, uGo.w); m.col *= mix(1.0, 0.25, uGo.w);` })); slice.frustumCulled = false; set.group.add(slice);
  return Object.assign(set, {
    mood: { top: '#12161d', low: '#090b0f', pool: '#344050', size: 1.1, up: .1 },
    params: { bench_cut: 1, bench_float: 1, bench_on: 1, bench_dye1: 1, bench_dye2: 1, bench_up: 0 },
    update(S) {
      const c = clamp(S.bench_cut, 0, 1), b = .02 + .10 * (1 - c) - .02, u = st(0, 1, S.bench_up); uBlk.value = b; wax.position.set(-.86, b, .05); cass.position.set(-.86, b, -.12); uGo.value.set(c, st(0, 1, S.bench_float), st(0, 1, S.bench_on), u); uDye.value.set(clamp(S.bench_dye1, 0, 1), clamp(S.bench_dye2, 0, 1)); uGone.value = st(.35, .95, u); slice.visible = c > .01;
      const stay = uGone.value < .99; for (const m of [wax, cass, blade, tray, water, slide, floor]) m.visible = stay; fx.gain(1.05 * (1 - .6 * u), 1 - .5 * u, 1, 1);
    },
    anchors: { block: [-.86, .24, .05], blade: [-.60, -.18, .28], slice: [-.86, -.10, .32], water: [-.04, FY + .1, .40], slide: [.86, FY + .06, .28], up: [0, 0, 0], center: [0, 0, 0] },
    labels: [],
    // (up: the page's default)
    cam: { default: [0, 14, 3.7, 0, -.05, 0], cut: [20, 13, 1.9, -.70, -.10, .1], water: [-6, 34, 1.9, .10, -.32, .05], dye: [8, 40, 1.75, .72, -.36, .1], up: [0, 2, 2.75, 0, 0, 0] },
    controls: [],
    explore: () => ({ bench_cut: 1, bench_float: 1, bench_on: 1, bench_dye1: 1, bench_dye2: 1, bench_up: 0 }),
    api: () => ({}),
  });
};
SETS.bench.prep = ms => MODELS.prep('bench page', ms);
