// STAND-IN. A person as a whole-body PET scan: organs that glow by how much tracer they hold inside a clear skin, threads
// from organ to organ, rewired by disease. body_pet: the person of the tower's top floor grows from there (join.top, join.topH)
// to the middle of the room over its first third, then the scan lights up. body_zoom: into the stomach, which comes to the
// middle and opens.
SETS.body = function (K) {
  const { THREE, v3, prog, smooth, lerp } = K, set = K.newSet('body'), A = STAND(K, set), J = FUTURE_DATA.join, HIGH = 2.0, S0 = J.topH / HIGH;
  // [key, place, size, colour at rest, tracer 0 to 1]: the person 2 high, their middle at the origin (arms and legs of the skin below)
  const OR = [['brain', [0, 0.83, 0.0], [0.082, 0.075, 0.095], 1], ['thyroid', [0, 0.6, 0.035], [0.028, 0.018, 0.012], 0.25], ['lungs', [-0.078, 0.42, 0], [0.058, 0.125, 0.06], 0.12], ['heart', [0.03, 0.375, 0.045], [0.048, 0.056, 0.042], 0.85],
    ['liver', [-0.065, 0.25, 0.03], [0.095, 0.052, 0.06], 0.42], ['stomach', [0.07, 0.235, 0.045], [0.05, 0.06, 0.036], 0.35], ['spleen', [0.125, 0.25, -0.035], [0.028, 0.045, 0.026], 0.32], ['pancreas', [0.02, 0.185, 0.0], [0.07, 0.016, 0.018], 0.2],
    ['kidneys', [-0.078, 0.16, -0.045], [0.026, 0.05, 0.026], 0.9], ['intestine', [0, 0.05, 0.035], [0.095, 0.075, 0.05], 0.3], ['marrow', [0, 0.0, -0.06], [0.022, 0.3, 0.018], 0.3], ['bladder', [0, -0.1, 0.03], [0.042, 0.036, 0.036], 1]];
  const IX = Object.fromEntries(OR.map((o, i) => [o[0], i])), PAIR = { lungs: 1, kidneys: 1 }, HOT = q => K.ramp([[0, FX.lin('#3a1d4a')], [0.25, FX.lin('#8f2f5a')], [0.55, FX.lin('#e0632f')], [0.85, FX.lin('#ffc04a')], [1, FX.lin('#fff0c8')]], q);
  const SICK = [1, 0.8, 1, 0.35, 0.7, 1, 1.9, 1.5, 0.75, 1.9, 2.3, 1];   // each organ's tracer in disease, times its own in health
  const ball = new THREE.SphereGeometry(1, 28, 20), org = [];
  OR.forEach(([k, p, s, q], i) => { for (const m of PAIR[k] ? [1, -1] : [1]) { const u = { uHot: { value: 0 }, uOpen: { value: 0 } }, c = HOT(q), e = A.solid(ball, { col: ['#c9958c', '#b06a5a', '#c48f92', '#a5362e', '#8a3f33', '#c77f72', '#7c3a45', '#d0a06a', '#8f4a3c', '#cf9583', '#d8cbb0', '#c9b27c'][i], rough: 0.42, coat: 0.4, wrap: 0.4, uniforms: u, head: 'uniform float uHot, uOpen; varying vec2 vRim;', move: 'vRim = p.xy;', body: `if (uOpen > 0.0) { float q = length(vRim) - uOpen; if (q < 0.0) discard; m.emi += vec3(0.9, 0.35, 0.18) * exp(-q * 14.0); }   // (the stomach opens like an iris)\n m.emi += vec3(${c.map(x => x.toFixed(4)).join(', ')}) * uHot * (0.35 + 0.65 * max(m.n.z, 0.0));` }); e.position.set(p[0] * m, p[1], p[2]); e.scale.set(...s); org.push({ i, m: e, u, q, s, y: p[1] }); } });
  // ---- the skin: a clear shell of rounds
  const cap = (r, l, x, y, z, tilt, sx) => { const g = new THREE.CapsuleGeometry(r, l, 10, 26); g.rotateZ(tilt || 0); if (sx) g.scale(sx, 1, 1); return A.part(g, '#ffffff', x, y, z); };
  const skin = new THREE.Mesh(K.merge([A.part(new THREE.SphereGeometry(0.108, 32, 24).scale(0.92, 1.2, 1.02), '#ffffff', 0, 0.84, 0.005), cap(0.05, 0.08, 0, 0.67, 0), cap(0.12, 0.42, 0, 0.29, 0, 0, 1.45), cap(0.046, 0.62, 0.262, 0.17, 0, 0.13), cap(0.046, 0.62, -0.262, 0.17, 0, -0.13), cap(0.07, 0.78, 0.092, -0.5, 0, 0.02), cap(0.07, 0.78, -0.092, -0.5, 0, -0.02)]), null);
  skin.material = FX.glass(set, { geo: skin.geometry, col: '#bcd3e6', cover: 0.03, edge: 0.4, rough: 0.2 }); skin.renderOrder = 30; A.root.add(skin);
  const man = A.solid(PERSON(K, A), { col: '#d8c3a5', rough: 0.6, wrap: 0.25 }); man.position.y = -HIGH / 2; man.scale.setScalar(HIGH);
  // ---- the threads: [organ, organ, in health, in disease] (illustrative, as in the tour)
  const TIE = [['thyroid', 'heart', 0.85, 0], ['heart', 'lungs', 0.6, 0.25], ['thyroid', 'brain', 0.4, 0], ['brain', 'heart', 0.45, 0], ['liver', 'pancreas', 0.95, 0], ['stomach', 'pancreas', 0.55, 0], ['kidneys', 'intestine', 0.8, 0], ['kidneys', 'liver', 0.55, 0], ['thyroid', 'pancreas', 0.5, 0], ['heart', 'liver', 0.5, 0], ['marrow', 'spleen', 0.4, 0.75], ['kidneys', 'bladder', 0.7, 0.35], ['stomach', 'intestine', 0.5, 0], ['pancreas', 'marrow', 0.3, 0],
    ['pancreas', 'intestine', 0, 1], ['brain', 'marrow', 0, 0.5], ['spleen', 'kidneys', 0, 0.3], ['kidneys', 'marrow', 0, 0.65], ['liver', 'lungs', 0, 0.4]];
  const u = { uState: { value: 0 } }, bend = (a, b, k) => { const o = [(k % 2 ? 1 : -1) * (0.26 + 0.05 * (k % 3)), 0, 0.2 + 0.06 * (k % 4)]; return Array.from({ length: 25 }, (_, i) => { const v = i / 24, s = Math.sin(Math.PI * v); return [lerp(a[0], b[0], v) + o[0] * s, lerp(a[1], b[1], v), lerp(a[2], b[2], v) + o[2] * s]; }); };
  const ties = A.threads(TIE.map(([a, b, h, d], k) => ({ pts: bend(OR[IX[a]][1], OR[IX[b]][1], k), w: 0.0045, col: d > h ? '#ff3f78' : '#ffb868', light: h, free: d })), { minPx: 1, light: 1.1, pulse: [0.35, 1, 60, 1.5], uniforms: u, head: 'uniform float uState;', move: 'light = mix(iCol.a, iAux.w, uState) * uLine.y;' });
  const P5 = OR[IX.stomach][1], anchors = { head: () => A.at(0, 0.98, 0), feet: () => A.at(0, -0.98, 0) }; OR.forEach(([k, p]) => { anchors[k] = () => A.at(p[0], p[1], p[2]); }); const LAB = { brain: 1, heart: 1, liver: 1, stomach: 1, kidneys: 1, bladder: 1, intestine: 1 };
  return Object.assign(set, {
    mood: { top: '#0d1018', low: '#07070a', pool: '#2a2c44', size: 0.95, up: 0.05 },
    params: { body_pet: 1, body_net: 0, body_state: 0, body_zoom: 0 },
    update(S) {
      const p = S.body_pet, g = prog(p, 0, 0.35), z = smooth(S.body_zoom), change = prog(p, 0.3, 0.45); u.uState.value = S.body_state;
      if (z > 0) A.zoom(A.lg(1, 26, z), P5[0], P5[1], P5[2], lerp(P5[0], 0, z), lerp(P5[1], 0, z), lerp(P5[2], 0, z)); else A.zoom(A.lg(S0, 1, g), 0, -HIGH / 2, 0, 0, lerp(J.top[1], -HIGH / 2, g), 0);
      man.visible = change < 0.995; man.scale.setScalar(HIGH * Math.max(0.001, 1 - change)); skin.visible = change > 0.002 && z < 0.5; skin.material.uniforms.uMore.value.y = 0.4 * change * (1 - prog(z, 0, 0.5));
      for (const o of org) { const on = prog(p, 0.4 + 0.25 * (0.9 - o.y), 0.65 + 0.25 * (0.9 - o.y)), k = prog(p, 0.3, 0.45) * (o.i === 5 ? 1 : 1 - prog(z, 0.1, 0.6)); o.u.uOpen.value = o.i === 5 ? 1.05 * prog(S.body_zoom, 0.8, 1) : 0; o.m.visible = k > 0.002 && o.u.uOpen.value < 1.04; o.m.scale.set(o.s[0] * k, o.s[1] * k, o.s[2] * k); o.u.uHot.value = on * o.q * lerp(1, SICK[o.i], S.body_state) * (1 - 0.7 * z); }
      ties.visible = S.body_net > 0.002 && z < 0.4; ties.material.uniforms.uGrow.value = S.body_net; ties.material.uniforms.uLine.value.y = 1.1 * (1 - prog(z, 0, 0.4));
    },
    anchors, labels: OR.filter(o => LAB[o[0]]).map(([k, p]) => ({ text: () => [T('organ.' + k), ''], at: k, cls: '', alpha: S => prog(S.body_net, 0.2, 0.7) * (1 - prog(S.body_zoom, 0, 0.15)) })),
    cam: { default: [2, 6, 3.6, 0, 0.1, 0], front: [0, 5, 4.0, 0, 0.0, 0], person: [2, 6, 3.9, 0, 0.14, 0], net: [14, 7, 2.6, 0, 0.3, 0], stomach: [-6, 6, 3.4, 0, 0, 0], side: [70, 6, 4.0, 0, 0, 0] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['front', T('body.v.front')], ['net', T('body.v.net')], ['side', T('body.v.side')]] }, { key: 'state', label: T('ctl.state'), options: [['health', T('body.s.health')], ['disease', T('body.s.disease')]] }],
    explore: c => ({ body_pet: 1, body_net: c.view === 'net' || c.state === 'disease' ? 1 : 0, body_state: c.state === 'disease' ? 1 : 0, body_zoom: 0 }),
    api: () => ({ organs: OR.length }),
  });
};
