// Inside the ripe follicle: a round hall, the egg on its hill; the wall over there thins, tears, and the egg goes out (src/README.md, "room").
//   room_in    0 the size and place of the hollow in the cut ovary (OVARY3D_DATA.place.ripe) .. 1 the hall round you
//   room_thin  0 .. 1  the wall pales and lets light through where it will open
//   room_tear  0 .. 1  the opening, and what is outside: light and the fringe
//   room_out   0 the egg on its hill .. 1 out through the opening, the white light over everything
// Only the inner faces of the wall are drawn, so the page's camera may stand outside and look in, as into a doll's house. A stand-in: models/room.mjs.
SETS.room = function (K) {
  const { THREE, clamp, lerp } = K, M = MODELS.meta('room'), A = n => MODELS.arr('room', n), geo = n => MODELS.geo('room', n), set = K.newSet('room'), fx = FX.of(set), G = new THREE.Group(), PL = OVARY3D_DATA.place.ripe, st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  set.group.add(G); const uThin = { value: 0 }, uTear = { value: 0 }, uOut = { value: 0 }, TV = M.TEAR, v3 = a => `vec3(${a.map(x => x.toFixed(4)).join(', ')})`;
  const mesh = (g, o) => { const m = new THREE.Mesh(g, FX.solid(set, Object.assign({ geo: g }, o))); m.frustumCulled = false; G.add(m); return m; };
  const wall = mesh(geo('wall'), { wrap: .5, thin: 0, coat: .7, grain: { tile: 5, scale: 5, bump: .75, col: .30, rough: .15 }, uniforms: { uThin, uTear }, head: 'varying vec3 vO; uniform float uThin, uTear;', move: 'vO = p;',
    body: `vec3 q = normalize(vO), T = ${v3(TV)}; float an = acos(clamp(dot(q, T), -1.0, 1.0)); vec3 U = normalize(cross(T, vec3(0.0, 1.0, 0.0))), W = cross(U, T); float az = atan(dot(q, W), dot(q, U)), ed = uTear * 0.40 * (1.0 + 0.22 * sin(3.0 * az + 1.0) + 0.10 * sin(7.0 * az)); if (an < ed) discard;
    float th = uThin * smoothstep(0.75, 0.12, an), red = clamp((m.col.r - m.col.g - 0.15) * 2.0, 0.0, 1.0); m.col = mix(m.col, vec3(0.95, 0.80, 0.62), 0.75 * th); m.emi += vec3(0.55, 0.10, 0.04) * red * 0.35 * (1.0 - th) + vec3(1.0, 0.72, 0.42) * th * 0.42 + vec3(1.0, 0.85, 0.65) * smoothstep(ed + 0.14, ed, an) * smoothstep(0.0, 0.1, uTear) * 0.9;` });
  const EG = new THREE.Group(); G.add(EG); const on = m => { EG.add(m); return m; };
  const egg = on(mesh(geo('egg'), { wrap: .6, thin: .6, coat: .5 })); egg.scale.setScalar(M.EGGR);
  const zona = on(new THREE.Mesh(geo('egg'), FX.glass(set, { geo: geo('egg'), cover: .04, edge: .5, col: '#dfe6ee' }))); zona.scale.setScalar(M.EGGR * 1.28); zona.renderOrder = 56; zona.frustumCulled = false;
  const cl = A('cloud'), eyeAt = new THREE.Vector3(.0, .45, .9).normalize(), cg = FX.inst(geo('cell'), cl.length / 5); let nc = 0; { const P = cg.attributes.iPos.array, C = cg.attributes.iTint.array, d = new THREE.Vector3(); for (let i = 0; i < cl.length; i += 5) { d.set(cl[i], cl[i + 1], cl[i + 2]); const l = d.length(); if (d.normalize().dot(eyeAt) > .62) continue; const k = M.EGGR * 1.24; P.set([cl[i] * k, cl[i + 1] * k, cl[i + 2] * k, cl[i + 3] * M.EGGR], 4 * nc); C.set([255, 235, 225, 255 * clamp((l - 1.1), 0, 1)], 4 * nc); nc++; } cg.instanceCount = nc; }
  on(mesh(cg, { wrap: .6, thin: .5, coat: .4, uniforms: { uOut }, head: 'uniform float uOut;', move: 'at.w *= smoothstep(0.1, 0.9, uA); at.xyz *= 1.0 + 0.5 * uOut * tint.a + 0.03 * sin(uT * 0.8 + 20.0 * at.x + 13.0 * at.y);' }));
  const mo = A('motes'), motes = FX.beads(set, mo.length / 5, { rough: .3, wrap: .5, split: false, minPx: .6, move: 'P += 0.05 * vec3(sin(uT * 0.21 + 40.0 * iAux.y), sin(uT * 0.17 + 25.0 * iAux.y), cos(uT * 0.19 + 31.0 * iAux.y)); r *= smoothstep(0.1, 0.9, uA);' }); for (let i = 0; i < mo.length / 5; i++) { motes.at.iPos.set(mo.subarray(5 * i, 5 * i + 4), 4 * i); if (Math.hypot(mo[5 * i], mo[5 * i + 1] - .03, mo[5 * i + 2] - .55) < .38) motes.at.iPos[4 * i + 3] = 0; motes.at.iCol.set([255, 226, 170, 120], 4 * i); motes.at.iAux[4 * i + 1] = 255 * mo[5 * i + 4]; } motes.sent(); G.add(motes);
  // outside: the fringe, lit, and the light
  const NF = 9, fg = FX.inst(geo('frond'), NF); { const P = fg.attributes.iPos.array, Q = fg.attributes.iQuat.array, T = new THREE.Vector3(...TV), U = new THREE.Vector3().crossVectors(T, new THREE.Vector3(0, 1, 0)).normalize(), W = new THREE.Vector3().crossVectors(U, T), q = new THREE.Quaternion(), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
    for (let i = 0; i < NF; i++) { const a = i / NF * 6.283; dir.copy(U).multiplyScalar(Math.cos(a)).addScaledVector(W, Math.sin(a)); p.copy(T).multiplyScalar(1.95).addScaledVector(dir, .75); P.set([p.x, p.y, p.z, .75], 4 * i); q.setFromUnitVectors(up, dir.multiplyScalar(-1).addScaledVector(T, -.35).normalize()); Q.set([q.x, q.y, q.z, q.w], 4 * i); } }
  const fr = mesh(fg, { wrap: .6, thin: .5, coat: .5, side: THREE.DoubleSide, emi: [.20, .06, .05], move: 'p.xz += 0.12 * p.y * p.y * vec2(sin(uT * 0.8 + 5.0 * at.x), cos(uT * 0.6 + 4.0 * at.y));' });
  const glow = FX.glow(set, 2, { light: 1.6, fall: 3 }); G.add(glow);
  const mix3 = (a, b, t) => a.map((x, i) => lerp(x, b[i], t)), MID = M.EGG.map((x, i) => .45 * x + .35 * TV[i]), far = TV.map(x => x * 1.55), eg = [0, 0, 0];
  const path = k => { for (let i = 0; i < 3; i++) { const a = lerp(M.EGG[i], MID[i], k), b = lerp(MID[i], far[i], k); eg[i] = lerp(a, b, k); } return eg; };
  return Object.assign(set, {
    mood: { top: '#2a1710', low: '#140a08', pool: '#6b4028', size: 1.2, up: .1 },
    params: { room_in: 1, room_thin: 0, room_tear: 0, room_out: 0 },
    update(S, t) {
      const e = st(0, 1, S.room_in), here = st(.1, .9, set.uA.value) + 1e-4; egg.scale.setScalar(M.EGGR * here); zona.scale.setScalar(M.EGGR * 1.28 * here); set.xr.in = st(.1, 1, S.room_in); const tr = clamp(S.room_tear, 0, 1), o = clamp(S.room_out, 0, 1); G.scale.setScalar(lerp(PL[3] / M.HALL, 1, e)); G.position.set(PL[0] * (1 - e), PL[1] * (1 - e), .06 * (1 - e));
      uThin.value = clamp(S.room_thin, 0, 1); uTear.value = tr * (1 + .5 * o); uOut.value = o; const p = path(st(0, 1, o)); EG.position.set(p[0], p[1], p[2]); EG.rotation.set(.3 * o, .06 * t % 6.283, 0); fr.visible = tr > .01;
      const g = glow.at, w = st(.55, 1, o); g.iPos.set([TV[0] * 1.45, TV[1] * 1.45, TV[2] * 1.45, .35 + .9 * tr + 3.2 * w], 0); g.iCol.set([255, 232, 200, 255 * clamp(.75 * tr + .25 * w, 0, 1)], 0); g.iPos.set([TV[0] * 1.2, TV[1] * 1.2, TV[2] * 1.2, 4.5 * w], 4); g.iCol.set([255, 246, 232, 255 * w], 4); glow.visible = tr > .003; if (glow.visible) glow.sent();
      fx.gain(.85, 1.0 + .5 * o, .9, 1);
    },
    anchors: { egg: () => path(st(0, 1, uOut.value)), hill: M.HILL.map(x => x * .95), opening: TV.map(x => x * 1.05), wall: [-.98, .25, -.35], fluid: [-.35, .30, .1], center: [0, 0, 0] },
    labels: [],
    // (ripe: the ovary's own; in: from outside, through the wall that is not drawn; seat: where you sit in a headset, inside)
    cam: { default: [0, 4, 3.3, 0, 0, 0], in: [0, 4, 3.3, 0, 0, 0], ripe: [-8, 8, 1.9, -.42, .28, 0], hill: [-6, 10, 2.1, .05, -.25, -.35], tear: [-10, -2, 2.3, .22, .22, -.35], seat: [0, 3, .55, 0, 0, 0] },
    xr: { unit: 1.6, seat: 'seat', in: 1 },   // (in: how far the headset has gone into the hall: room_in)
    controls: [],
    explore: () => ({ room_in: 1, room_thin: 0, room_tear: 0, room_out: 0 }),
    api: () => ({}),
  });
};
SETS.room.prep = ms => MODELS.prep('room', ms);
