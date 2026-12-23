// What stays behind: the folded wall, the golden body, the white scar, and round it the older ones (src/README.md, "mark").
//   mark_gold   0 collapsed, dark red with its clot .. 1 the golden corpus luteum
//   mark_white  0 .. 1  it shrinks to a third and pales to the glassy white scar
//   mark_diary  0 .. 1  the older scars round it come into light, one after another
//   mark_last   0 .. 1  all but the one white scar gone into the dark: the story's last picture
// A stand-in: models/mark.mjs.
SETS.mark = function (K) {
  const { THREE, clamp, lerp } = K, A = n => MODELS.arr('mark', n), geo = n => MODELS.geo('mark', n), set = K.newSet('mark'), fx = FX.of(set), st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const uStage = { value: new THREE.Vector2(0, 0) }, uDiary = { value: 0 }, uLast = { value: 0 }, U = { uStage, uDiary, uLast }, head = 'uniform vec2 uStage; uniform float uDiary, uLast; varying vec3 vO;';
  const mesh = (g, o) => { const m = new THREE.Mesh(g, FX.solid(set, Object.assign({ geo: g, uniforms: U, head }, o))); m.frustumCulled = false; set.group.add(m); return m; };
  const bed = mesh(geo('bed'), { wrap: .4, thin: .2, coat: .5, grain: { tile: 3, scale: 5, bump: .28, col: .22, rough: .2 }, last: 'vOn *= 1.0 - uLast;', move: 'vO = p;', body: 'float d = length(vO.xy); m.col *= mix(1.0, 0.55, uDiary * smoothstep(0.4, 1.6, d)) * mix(0.55, 1.0, smoothstep(0.35, 0.95, d));' });
  const body = mesh(geo('folds'), { wrap: .5, thin: .7, coat: .8, grain: { tile: 4, scale: 5, bump: .16, col: .10, rough: .15 }, move: 'vO = p;',
    body: 'float k = m.col.r, c = smoothstep(0.75, 0.15, length(vO.xy)); vec3 red = mix(vec3(0.16, 0.015, 0.012), vec3(0.62, 0.20, 0.12), k) * mix(1.0, 0.30, c), gold = mix(vec3(0.42, 0.11, 0.02), vec3(0.93, 0.52, 0.10), k), white = mix(vec3(0.55, 0.42, 0.32), vec3(0.93, 0.87, 0.77), k); m.col = mix(mix(red, gold, uStage.x), white, uStage.y); m.emi += m.col * 0.10 * uStage.y;' });
  const O = A('old'), n = O.length / 5, g = FX.inst(geo('scar'), n); for (let i = 0; i < n; i++) { g.attributes.iPos.array.set(O.subarray(5 * i, 5 * i + 4), 4 * i); const a = i * 1.7; g.attributes.iQuat.array.set([Math.sin(a) * .6, 0, Math.cos(a) * .8, 0], 4 * i); { const Q = g.attributes.iQuat.array, l = Math.hypot(Q[4 * i], Q[4 * i + 2]); Q[4 * i] /= l; Q[4 * i + 2] /= l; } g.attributes.iTint.array[4 * i + 3] = 255 * (i + .5) / n; }
  const old = mesh(g, { wrap: .5, thin: .6, coat: .8, last: 'vOn *= 1.0 - uLast;', move: 'vO = vec3(tint.a);', body: 'float k = smoothstep(vO.x * 0.8, vO.x * 0.8 + 0.2, uDiary); m.col *= mix(0.35, 1.0, k); m.emi += m.col * 0.45 * k;' });
  return Object.assign(set, {
    mood: { top: '#1a1010', low: '#0a0707', pool: '#46292a', size: 1, up: .05 },
    params: { mark_gold: 0, mark_white: 0, mark_diary: 0, mark_last: 0 },
    update(S, t) {
      const a = clamp(S.mark_gold, 0, 1), b = clamp(S.mark_white, 0, 1), l = clamp(S.mark_last, 0, 1); uStage.value.set(st(0, 1, a), st(.1, .9, b)); uDiary.value = clamp(S.mark_diary, 0, 1); uLast.value = l;
      body.scale.set(1, 1, .72).multiplyScalar(lerp(lerp(.62, .80, st(0, 1, a)), .27, st(0, 1, b)) * lerp(1, .85, l)); body.position.z = lerp(-.02, .06, b) * (1 - l); body.rotation.set(0, .10 * Math.sin(t * .15) + 1.2 * l, 0);
      bed.visible = old.visible = l < .99; fx.gain(lerp(1.05, .75, uDiary.value) * lerp(1, .9, l), lerp(1, .55, uDiary.value) * lerp(1, .5, l), 1, 1);
    },
    anchors: { body: [.30, .45, .35], scar: [.12, .20, .15], clot: [0, 0, .45], old: [O[0], O[1], .1], old2: [O[5], O[6], .1], center: [0, 0, 0] },
    labels: [],
    cam: { default: [-14, 12, 3.7, 0, 0, 0], near: [-14, 12, 3.7, 0, 0, 0], scar: [-10, 9, 2.5, 0, 0, 0], diary: [-4, 5, 4.9, 0, 0, 0], last: [-6, 5, 3.6, 0, 0, 0] },
    controls: [],
    explore: () => ({ mark_gold: 1, mark_white: 0, mark_diary: 0, mark_last: 0 }),
    api: () => ({ old: i => [O[5 * i], O[5 * i + 1], O[5 * i + 2]], n }),
  });
};
SETS.mark.prep = ms => MODELS.prep('mark', ms);
