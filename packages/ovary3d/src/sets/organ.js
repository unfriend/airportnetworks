// The ovary, closed with its tube and fringe, or its front off; it holds the store, it ages, one follicle in it ripens (src/README.md, "organ").
//   organ_open    0 closed .. 1 the front half lifted away: the cut face
//   organ_tube    0 .. 1  the tube with its fringe, the ligament, the stalk, the sheet
//   organ_age     20 .. 70 (years): how many of each kind follow the study's lines (OVARY3D_DATA.level), the ovary shrinks to .62 of its length, paler, furrowed
//   organ_store   0 .. 1  the share of the resting follicles left (1 at birth, .23 at puberty, .0007 at 51); shown: this times the follicles' line at organ_age
//   organ_kind_vessel, _macrophage, _albicans, _follicle   0 .. 1  a kind lit, the others dimmed
//   organ_ripe    0 .. 1  the month's follicle: small .. ripe and bulging (the room's place: OVARY3D_DATA.place.ripe)
//   organ_net     0 .. 1  threads between neighbors, seen through the closed ovary
//   organ_tags    0 .. 1  explore mode's count tags
// A stand-in: models/organ.mjs. A follicle is a bowl standing in a hole the cut face leaves out, so it can come, grow and go.
SETS.organ = function (K) {
  const { THREE, clamp, lerp } = K, D = OVARY3D_DATA, M = MODELS.meta('organ'), A = n => MODELS.arr('organ', n), geo = n => MODELS.geo('organ', n), set = K.newSet('organ'), fx = FX.of(set), G = new THREE.Group(), U = {}, u = (n, v) => (U[n] = { value: v });
  const st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  set.group.add(G);
  u('uRipe', new THREE.Vector4(M.RIPE[0], M.RIPE[1], M.CUT, .03)); u('uOld', 0); u('uShare', new THREE.Vector4(1, 1, 1, 1)); u('uTube', 1); u('uPick', new THREE.Vector4(1, 1, 1, 1)); u('uRest', new THREE.Vector2(1, 1)); u('uDim', 1);   // (uShare, uPick: vessel, macrophage, albicans, follicle)
  // the shape's own words: swollen round the ripe follicle, furrowed with age; how much of a copy is there; a kind lit or dimmed
  const HEAD = `uniform vec4 uRipe, uShare, uPick; uniform float uOld, uTube, uDim; uniform vec2 uRest;
float grow(float rk, float s) { return rk < 0.0 ? 1.0 : clamp((s * 1.06 - rk) / 0.06, 0.0, 1.0); }
float room4(vec2 q) { return smoothstep(uRipe.w, uRipe.w + 0.05, distance(q, uRipe.xy)); }
vec3 shape(vec3 p, inout vec3 n) { float w = uOld * 0.05 * abs(sin(9.0 * p.x + 3.0 * sin(7.0 * p.y + 2.0 * p.z)) * sin(8.0 * p.y + 4.0 * p.z)); p *= 1.0 - w; vec3 c = vec3(uRipe.xy, 0.0), d = p - c; float l = length(d), R = uRipe.w * 1.07, k = 0.10 * smoothstep(0.03, 0.2, uRipe.w) + 1e-4, h = max(k - abs(l - R), 0.0) / k, f = max(l, R) + h * h * k * 0.25; n = normalize(mix(n, d / max(l, 1e-4), smoothstep(R * 1.12, R * 0.9, l))); return c + d / max(l, 1e-4) * f; }
vec3 aged(vec3 c) { return mix(c, vec3(dot(c, vec3(0.4, 0.45, 0.15))) * vec3(1.12, 1.02, 0.90), 0.55 * uOld); }
vec3 lit(vec3 c, float k) { return c * mix(1.0, 0.16, clamp(1.0 - k, 0.0, 1.0)); }`;
  const solid = (name, o) => { const g = o.geo || geo(name), m = new THREE.Mesh(g, FX.solid(set, Object.assign({ geo: g, wrap: .45, thin: .4, coat: .55 }, o, { uniforms: U, head: HEAD + (o.head || '') }))); m.name = name; m.frustumCulled = false; (o.on || G).add(m); return m; };
  const skin = { tile: 3, scale: 7, bump: .16, col: .12, rough: .18 }, SKIN = { grain: skin, move: 'p = shape(p, n);', body: 'm.col = aged(m.col) * uDim;' };
  const back = solid('back', SKIN), lid = solid('lid', SKIN), tubeOut = { grain: skin, side: THREE.DoubleSide, last: 'vOn *= uTube;', body: 'm.col *= uDim;' };
  const tube = solid('tube', tubeOut), fringe = solid('fringe', Object.assign({}, tubeOut, { move: 'float dn = clamp((0.45 - p.y) * 1.6, 0.0, 1.0); p += vec3(0.05 * sin(uT * 0.9 + 7.0 * p.z), 0.0, 0.05 * cos(uT * 0.7 + 6.0 * p.x)) * dn * dn;' }));
  // the cut face: what lies inside a follicle is left out
  const fg = geo('face'); { // (each point's nearest follicle: x, y, size, chance; worked out here, since packing a mesh puts its points in another order)
    const P = fg.attributes.position, [lo, size] = fg.userData.box, F = A('fol'), near = new Float32Array(4 * P.count);
    for (let v = 0; v < P.count; v++) { const x = lo[0] + P.array[3 * v] / 65535 * size[0], y = lo[1] + P.array[3 * v + 1] / 65535 * size[1]; let b = 5, bd = 1e9; for (let i = 5; i < F.length; i += 5) { const d = Math.hypot(x - F[i], y - F[i + 1]) - F[i + 3]; if (d < bd) { bd = d; b = i; } } near.set([F[b], F[b + 1], F[b + 3], F[b + 4]], 4 * v); }
    fg.setAttribute('aNear', new THREE.BufferAttribute(near, 4)); }
  const face = solid('face', { grain: { tile: 3, scale: 9, bump: .22, col: .22, rough: .2 }, head: '\n#ifdef attribute\nattribute vec4 aNear;\n#endif\nvarying vec4 vNear; varying vec2 vXY; varying float vGap;', move: 'vNear = aNear; vNear.z *= grow(aNear.w, uShare.w) * room4(aNear.xy); p = shape(p, n); n = vec3(0.0, 0.0, 1.0); vXY = p.xy; vGap = distance(vXY, vNear.xy) - vNear.z;',
    // (vGap: how far from the follicle's edge, straight between the points: where two follicles' lands meet, the place itself would run from one to the other)
    body: 'if ((vGap < 0.006 && distance(vXY, vNear.xy) < vNear.z * 0.985) || distance(vXY, uRipe.xy) < uRipe.w * 0.985) discard; m.col = aged(m.col) * uDim;' });
  // the copies: [x, y, z, size, chance] each
  const copies = (name, list, kind, o = {}) => { const n = list.length / 5, g = FX.inst(geo(name), n), P = g.attributes.iPos.array, Q = g.attributes.iQuat.array, C = g.attributes.iTint.array; for (let i = 0; i < n; i++) { P.set(list.subarray(5 * i, 5 * i + 4), 4 * i); const a = i * 2.4; if (!o.still) Q.set([0, 0, Math.sin(a), Math.cos(a)], 4 * i); C[4 * i + 3] = Math.max(0, list[5 * i + 4]) * 255; }
    return solid(name, Object.assign({ geo: g, move: `at.w *= grow(tint.a, uShare.${kind}) * room4(at.xy); ${o.move || ''}`, body: `m.col = lit(aged(m.col), uPick.${kind}); m.emi += m.col * 0.5 * max(uPick.${kind} - 1.0, 0.0);` }, o.mat)); };
  const F0 = A('fol'), big = [], tiny = []; for (let i = 1; i < F0.length / 5; i++) (F0[5 * i + 3] > .047 ? big : tiny).push(...F0.subarray(5 * i, 5 * i + 5));
  const bowls = copies('bowl', new Float32Array(big), 'w'), smalls = copies('small', new Float32Array(tiny), 'w'), scars = copies('scar', A('scar'), 'z', { move: 'at.z -= 0.35 * at.w;' }), vessels = copies('vessel', A('ves'), 'x');
  const ripe = solid('bowl', { move: 'p = p * uRipe.w; p.xy += uRipe.xy; p.z += uRipe.z;', body: 'm.col = lit(aged(m.col), uPick.w);' });
  const LU = M.lutein, lut = solid('lutein', { body: 'm.col = lit(aged(m.col), uPick.z) * mix(vec3(1.0), vec3(1.0, 1.25, 1.6), uOld); m.sun *= 1.0;' }); lut.position.set(LU[0], LU[1], LU[2] - .03);
  // the store, and the macrophages
  const dots = (list, col, o) => { const n = list.length / 5, b = FX.beads(set, n, Object.assign({ rough: .35, coat: .6, wrap: .4, minPx: .7, split: false, uniforms: U, head: HEAD }, o)), c = FX.lin(col).map(v => Math.round(255 * Math.sqrt(v))); for (let i = 0; i < n; i++) { b.at.iPos.set(list.subarray(5 * i, 5 * i + 4), 4 * i); b.at.iCol.set([...c, 0], 4 * i); b.at.iAux[4 * i + 1] = Math.floor(list[5 * i + 4] * 255); b.at.iAux[4 * i + 2] = Math.floor((list[5 * i + 4] * 255 % 1) * 255); } b.sent(); G.add(b); return b; };
  // (the chance in two bytes: a thousandth has to be told from two)
  const rest = dots(A('rest'), '#f7dca6', { move: 'float rk = iAux.y + iAux.z / 255.0; r *= clamp((uRest.x - rk) * 400.0 + 0.5, 0.0, 1.0) * room4(P.xy) * uRest.y; col *= mix(1.0, 0.16, clamp(1.0 - uPick.w, 0.0, 1.0));' }), mac = dots(A('mac'), D.col.macrophage, { move: 'r *= grow(iAux.y, uShare.y) * room4(P.xy) * (1.0 + 0.5 * max(uPick.y - 1.0, 0.0)); col = col * mix(1.0, 0.16, clamp(1.0 - uPick.y, 0.0, 1.0)); lit = 0.5 * max(uPick.y - 1.0, 0.0);' });
  // the network inside the closed ovary: neighbors among the things on the cut
  const pts = [...F0].reduce((o, v, i, a) => { if (i % 5 === 0) o.push([a[i], a[i + 1], .06]); return o; }, []); for (const n of ['scar', 'ves']) { const a = A(n); for (let i = 0; i < a.length; i += 5) pts.push([a[i], a[i + 1], .06]); }
  const R = K.rng(9); pts.forEach(p => { p[2] = (R() - .5) * .5 * Math.sqrt(Math.max(0, 1 - (p[0] / .98) ** 2 - (p[1] / .62) ** 2)); });
  const pair = []; pts.forEach((p, i) => pts.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), j]).sort((a, b) => a[0] - b[0]).slice(1, 4).forEach(([, j]) => { if (i < j || !pair.some(e => e[0] === j && e[1] === i)) pair.push([i, j]); }));
  const net = FX.links(set, pair.length, { light: 0, minPx: .9 }); pair.forEach(([i, j], k) => { net.at.iA.set([...pts[i], .0035], 4 * k); net.at.iB.set([...pts[j], .0035], 4 * k); net.at.iCol.set([255, 205, 130, 255], 4 * k); }); net.sent(); net.material.depthTest = false; net.renderOrder = 63; G.add(net); const netLight = net.material.uniforms.uLine.value;
  const cur = { age: 20 }, nameOf = k => T('kn.' + k), tag = k => () => [nameOf(k), T('y.count', D.count(k, 'rf', cur.age), D.count(k, 'seg', cur.age))];
  const LV = {}; for (const k of D.KEYS) { let m = 0; for (let a = 20; a <= 70; a += 5) m = Math.max(m, D.level(k, a)); LV[k] = m; }
  const share = (k, age) => clamp(D.level(k, age) / LV[k], 0, 1);
  return Object.assign(set, {
    mood: { top: '#191014', low: '#0a0709', pool: '#472c33', size: 1.05, up: .05 },
    params: { organ_open: 0, organ_tube: 1, organ_age: 20, organ_store: .23, organ_kind_vessel: 0, organ_kind_macrophage: 0, organ_kind_albicans: 0, organ_kind_follicle: 0, organ_ripe: 0, organ_net: 0, organ_tags: 0 },
    update(S, t) {
      const o = clamp(S.organ_open, 0, 1), age = clamp(S.organ_age, 20, 70), old = st(36, 72, age), rp = clamp(S.organ_ripe, 0, 1), tb = clamp(S.organ_tube, 0, 1), nt = clamp(S.organ_net, 0, 1);
      cur.age = Math.round(age); G.scale.setScalar(1 - .38 * clamp((age - 30) / 40, 0, 1) ** 1.4); U.uOld.value = old; U.uRipe.value.w = lerp(.03, M.RIPE[3], rp * rp * (3 - 2 * rp));
      U.uShare.value.set(share('vessel', age), share('macrophage', age), share('albicans', age), share('follicle', age)); U.uRest.value.set(clamp(S.organ_store, 0, 1) * share('follicle', age), 1);
      const a = S.organ_kind_vessel, b = S.organ_kind_macrophage, c = S.organ_kind_albicans, d = S.organ_kind_follicle, m = clamp(Math.max(a, b, c, d), 0, 1); U.uPick.value.set(1 - m + 2 * a * m, 1 - m + 2 * b * m, 1 - m + 2 * c * m, 1 - m + 2 * d * m); U.uDim.value = 1 - .62 * m;
      const e = st(0, 1, o); lid.visible = e < .995; lid.position.set(0, 1.5 * e * e, .85 * e); lid.rotation.x = -.9 * e; lid.scale.setScalar(1 - st(.62, 1, e));
      const inn = o > .004; face.visible = bowls.visible = smalls.visible = scars.visible = vessels.visible = ripe.visible = lut.visible = rest.visible = mac.visible = inn;
      { const k = LU[3] * st(0, .25, U.uShare.value.w) * st(U.uRipe.value.w, U.uRipe.value.w + .05, Math.hypot(LU[0] - U.uRipe.value.x, LU[1] - U.uRipe.value.y)); lut.scale.setScalar(Math.max(k, 1e-4)); }
      U.uTube.value = tb; tube.visible = fringe.visible = tb > .01; net.visible = nt > .003; netLight.y = 1.3 * nt; { const q = 1 - .72 * nt; fx.gain(1.05 * q, .95 * q, lerp(1, .4, nt), 1); }
    },
    anchors: { center: [0, 0, 0], tube: [.70, 1.0, -.2], fringe: [-1.35, .12, .2], cortex: [.86, .20, .08], medulla: [-.05, .02, .08], follicle: [.30, .33, .10], resting: [-.90, -.12, .08], ripe: [M.RIPE[0], M.RIPE[1], .1], lutein: [LU[0], LU[1], .16], scar: [A('scar')[0], A('scar')[1], .1], vessel: [A('ves')[0], A('ves')[1], .1], egg: D.place.egg },
    labels: [['follicle', 'follicle', 'amb'], ['scar', 'albicans', ''], ['vessel', 'vessel', 'mag'], ['medulla', 'macrophage', 'grn']].map(([at, k, cls]) => ({ text: tag(k), at: k === 'macrophage' ? [-.30, -.12, .1] : at, cls, alpha: S => clamp(S.organ_tags, 0, 1) })),
    // (whole: the egg's `far`; ripe: the room's `ripe`; fringe: the room's `out`; joins share their six numbers)
    cam: { default: [-10, 10, 3.3, 0, .02, 0], whole: [-14, 8, 5.0, .12, .12, 0], face: [-4, 5, 2.75, 0, 0, 0], ripe: [-8, 8, 1.9, -.42, .28, 0], fringe: [-30, 10, 3.0, -.75, .35, .1], closed: [-16, 12, 3.4, 0, 0, 0] },
    controls: [{ key: 'view', label: T('y.view'), options: [['open', T('y.open')], ['closed', T('y.closed')], ['whole', T('y.tube')]] }],
    explore: c => ({ organ_open: c.view === 'open' || !c.view ? 1 : 0, organ_tube: c.view === 'whole' ? 1 : 0 }),
    api: () => ({ share, age: () => cur.age }),
  });
};
SETS.organ.prep = ms => MODELS.prep('organ', ms);
