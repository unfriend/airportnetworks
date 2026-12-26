// The third scene: the upper plate of that pile, nanometres round SITE: its skin packed with light-harvesting complex II, and one of them with its 42 chlorophylls. Its params, which the
// script and explore mode move: plate_open 0 to 1, its body turns to glass. plate_rain 0 or 1: light falls on it. plate_blue, plate_red, plate_green 0 to 1: that colour of the light: on
// the way from 0 to 1 its first one flies in, at 1 they keep coming. plate_hand 0 to 1: the energy runs on from chlorophyll to chlorophyll. Explore mode's: plate_lamp,
// 0 white, 1 blue, 2 red, 3 green: everything is lit by that colour alone; plate_chl 100 to 0: how much chlorophyll is left, per cent;
// plate_full 0 to 1: the protein's second state, in full sun: it draws a little together, hands nothing on, and what it catches goes off as warmth.
SETS.plate = function (K) {
  const { THREE } = K, set = K.newSet('plate'), L = TRIP.level(set, SETS.plate.world), M = MODELS.meta('leaf'), A = .1, hash = i => { const x = Math.sin(i * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x); };
  const f = FX.of(set).gain(1, 1, 1).fog(3.4, .3); f.panel = true;                                       // (a scene all round you leaves the headset's text panel free)
  const add = (m, name, to = L.g) => { m.name = name; m.frustumCulled = false; to.add(m); return m; }, ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const green = { ...GREENS, rough: .5, wrap: .3, coat: .15 }, TOP = 1.25, LAMP = ['', 'blue', 'red', 'green'];                                // (TOP: how high the skin's surface lies over the middle of the protein)
  // the skin of the plate, as wide as the pile, its middle beside us; round the one we look into it opens (hole), and shows its edge
  // (haze is worked out at a mesh's corners: they lie closer and closer towards the middle, where one looks)
  const flat = (R, cx, cz) => {
    const nr = 44, ns = 84, p = [0, 0, 0], ix = [];
    for (let i = 1; i <= nr; i++) for (let j = 0; j < ns; j++) { const a = j / ns * 2 * Math.PI, x = Math.cos(a), z = Math.sin(a), b = x * cx + z * cz, r = (b + Math.sqrt(b * b - cx * cx - cz * cz + R * R)) * (i / nr) ** 2.6; p.push(r * x, 0, r * z); const k = 1 + (i - 1) * ns + j, l = 1 + (i - 1) * ns + (j + 1) % ns; if (i === 1) ix.push(0, l, k); if (i < nr) ix.push(k, l, k + ns, l, l + ns, k + ns); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(ix); return g;
  };
  const hole = { value: new THREE.Vector4(0, 0, 0, 0) }, skin = add(new THREE.Mesh(flat(226, -30, -40), FX.solid(set, { ...green, col: '#86a865', hole, grain: { tile: 5, scale: .55, bump: .9, col: .35 } })), 'skin'); skin.position.y = TOP;
  const NL = 78, rim = { value: 0 }, edge = add(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 2 * TOP, 96, 1, true), FX.solid(set, { ...green, col: '#6d7f4f', side: THREE.DoubleSide })), 'edge');
  const fat = FX.beads(set, 6 * NL, { rough: .5, wrap: .4, uniforms: { ...GREENS.uniforms, uRim: rim }, head: GREENS.head + ' uniform float uRim;', move: 'P.xz *= uRim + P.y * 0.0; P.xz += 0.06 * sin(uT * 0.8 + float(gl_InstanceID) * vec2(1.7, 2.9)); col *= uLamp;' });   // (the skin is two layers of fat: a row of heads above, one below, their tails between)
  for (let i = 0; i < 6 * NL; i++) { const l = Math.floor(i / NL), a = 6.2832 * ((i % NL) + .5 * (l & 1) + .3 * hash(i)) / NL, head = l === 0 || l === 5, y = [TOP - .1, .7, .3, -.3, -.7, .1 - TOP][l]; fat.at.iPos.set([Math.cos(a), y, Math.sin(a), head ? .34 : .24], 4 * i); fat.at.iCol.set(head ? [214, 206, 150, 0] : [168, 176, 118, 0], 4 * i); }
  add(fat.sent(), 'fat');
  // the plate below it, seen through the hole
  const low = add(new THREE.Mesh(flat(60, 0, 0), FX.solid(set, { ...green, col: '#4d6b38', grain: { tile: 5, scale: .35, bump: 1, col: .5 } })), 'below'); low.position.y = -15;
  // its neighbours: the same protein, turned by chance about its upright axis; they step back from the one we look into, and none comes near your seat
  const P = MODELS.arr('leaf', 'crowd'), N = P.length / 2, NEAR = [0, 10, 40, 180, N], room = { value: 0 }, to = 'length(fxSeat() - (uSI * modelMatrix * vec4(at.xyz, 1.0)).xyz)', crowd = [];
  for (const l of [0, 1, 2, 3, 4]) {                                                                 // (nearest finest; the last: the first 180 again, coarse, for as long as they are small)
    const a = l < 4 ? NEAR[l] : 0, n = l < 4 ? NEAR[l + 1] - a : NEAR[3], g = FX.inst(MODELS.geo('leaf', 'copy', Math.min(l, 3)), n), { iPos, iQuat, iTint } = g.attributes;
    for (let i = 0; i < n; i++) { const w = 6.3 * hash(a + i), t = .7 + .3 * hash(a + i + .4); iPos.setXYZW(i, P[2 * (a + i)] / 100, 0, P[2 * (a + i) + 1] / 100, A); iQuat.setXYZW(i, 0, Math.sin(w / 2), 0, Math.cos(w / 2)); iTint.setXYZW(i, t, .5 + .5 * t, t, 1); }
    crowd.push(add(new THREE.Mesh(g, FX.solid(set, { ...green, geo: g, uniforms: { ...GREENS.uniforms, uRoom: room }, head: GREENS.head + ' uniform float uRoom;', move: `at.y += 0.12 * sin(uT * 0.7 + float(gl_InstanceID)); at.w *= smoothstep(0.85, 1.35, ${to}) * smoothstep(uRoom, uRoom + 2.5, length(at.xz) - 3.0); if (at.w < 0.001) on = 0.0;` })), 'crowd'));
  }
  // the one we came for: solid, then a shell of glass (part: how much of it is there), and in it its pigments: 14 chlorophylls and 4 yellow ones, three times
  const one = new THREE.Group(), solid = { value: 1 }, shell = { value: 0 }, geo = MODELS.geo('leaf', 'body', 0), inner = new THREE.Group(); one.scale.setScalar(A); L.g.add(one);
  const body = add(new THREE.Mesh(geo, FX.solid(set, { ...green, geo, part: solid })), 'body', one), glass = add(new THREE.Mesh(geo, FX.glass(set, { geo, cover: .03, edge: .32, part: shell, uniforms: GREENS.uniforms, head: GREENS.head, body: 'm.col *= uLamp;' })), 'glass', one); add(inner, 'pigments', one);
  const third = (name, o) => { const g = FX.inst(MODELS.geo('leaf', name, 0), 3), B = g.attributes; for (let j = 0; j < 3; j++) { const a = M.turn * j * Math.PI * 2 / 3; B.iPos.setXYZW(j, 0, 0, 0, 1); B.iQuat.setXYZW(j, 0, Math.sin(a / 2), 0, Math.cos(a / 2)); } add(new THREE.Mesh(g, FX.solid(set, { geo: g, rough: .35, wrap: .4, ...o })), name, inner); return B; };
  third('yellow', { col: '#e8a21c' });
  // chlorophyll a is a bluish green, chlorophyll b a yellowish one; what glows is what holds energy (its colour's red says how much)
  const TONE = { CLA: [66, 150, 104], CHL: [112, 158, 52] }, HOT = [255, 196, 84], WARM = [255, 92, 48], chls = M.kind.map((k, i) => third('chl' + i, { body: 'm.emi = m.col * 0.8 * smoothstep(0.2, 0.95, m.col.r);' })), glow = new Float32Array(42), size = new Float32Array(42).fill(1);
  // where each is, by number: 14 a third, the thirds one after the other
  const C = [0, 1, 2].flatMap(j => M.centre.map(([x, y, z]) => { const a = M.turn * j * Math.PI * 2 / 3; return [A * (x * Math.cos(a) + z * Math.sin(a)), A * y, A * (z * Math.cos(a) - x * Math.sin(a))]; })), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // the way out: from one to a near one, always nearer to the place where the energy gathers (the chlorophylls a numbered 610 to 612, on the rim), then on to a neighbour protein
  const way = i => { const j = Math.floor(i / 14), end = C[14 * j + 11], l = [i]; for (let k = 0; k < 7; k++) { const a = l[l.length - 1]; if (a === 14 * j + 11) break; let best = -1, b = 1e9; for (let c = 14 * j; c < 14 * j + 14; c++) if (!l.includes(c) && dist(C[c], end) < dist(C[a], end)) { const w = dist(C[a], C[c]); if (w < b) { b = w; best = c; } } l.push(best); } return l; };
  // the light: LEAD, the first of each colour, then a steady rain. Each has a chlorophyll it is taken by, but green has none: it goes on.  { colour, target, way, turn of its clock }
  const sun = new THREE.Vector3(.38, -1, -.3).normalize(), COL = { blue: [70, 110, 255], red: [255, 62, 44], green: [70, 255, 96] }, KEYS = ['blue', 'red', 'green'], DRY = 17, PER = 5.2, light = [];
  KEYS.forEach((c, n) => { for (let i = 0; i < (c === 'green' ? 7 : 4); i++) { const t = (i * 17 + n * 5 + 2) % 42; light.push({ c, lead: !i, at: c === 'green' ? [6.4 * (hash(i + n) - .5), 0, 6.4 * (hash(i + n + .5) - .5)] : C[t], way: c === 'green' ? null : way(t), turn: (c === 'green' ? i * .618 : i / 4 + .07 * i * i + n * .13) % 1 }); } });
  const LN = light.length, line = FX.links(set, LN, { minPx: 1, maxPx: 5, light: 1.2, hot: .5 }), head = FX.glow(set, LN, { light: 1.1, fall: 9 }), run = FX.glow(set, LN, { light: 1.3, fall: 10 }); [line, head, run].forEach((m, i) => add(m, ['light', 'heads', 'energy'][i]));
  light.forEach((l, i) => { line.at.iCol.set([...COL[l.c], 255], 4 * i); head.at.iCol.set([...COL[l.c], 255], 4 * i); run.at.iCol.set([...HOT, 255], 4 * i); });
  const names = TRIP.names(L, [['protein', [0, 3.6, 0], MARK.one, MARK.open], ['chl', C[12].map((v, k) => v + (k === 1 ? .5 : 0)), MARK.open + 1, MARK.meal2]]);
  return Object.assign(set, {
    mood: { top: '#142510', low: '#070f05', pool: '#48682a', size: 1.3 },
    params: { plate_a: 1, plate_open: 0, plate_rain: 0, plate_blue: 1, plate_green: 1, plate_red: 1, plate_hand: 0, plate_lamp: 0, plate_chl: 100, plate_full: 0 },
    update(S, t) {
      GREEN.set(S); if (!L.put(S)) return;
      const open = S.plate_open, close = L.win(-7.6, -8.1), wide = 7.2 * ss(0, .8, open), s = L.g.scale.x, o = L.g.position; one.visible = L.lw < -7.2; room.value = 5.2 * open; f.fog(3.4 + .3 * open, .3 + .25 * open);
      hole.value.set(o.x, o.y, o.z, wide * s); edge.visible = fat.visible = low.visible = open > .01; if (open > .01) { const r = Math.sqrt(Math.max(.01, wide * wide - TOP * TOP)); edge.scale.set(r + .1, 1, r + .1); rim.value = r; }
      solid.value = 1 - open; shell.value = open; body.visible = open < 1; glass.visible = inner.visible = open > 0; crowd[3].visible = L.lw > -8.2; crowd[2].visible = L.lw < -7.4 && L.lw > -8.36; crowd[0].visible = crowd[1].visible = L.lw < -7.4; crowd[4].visible = !crowd[0].visible;
      // the light: where each is now, and what it leaves
      const full = S.plate_full, tight = 1 - .06 * full; inner.scale.set(tight, 1, tight);
      const rain = S.plate_rain, on = rain > .01 && open > .5; line.visible = head.visible = on; run.visible = on && S.plate_hand + full > .01; glow.fill(0);
      for (let i = 0; i < LN && on; i++) {
        const l = light[i], amount = S.plate_lamp ? +(LAMP[S.plate_lamp] === l.c) : S['plate_' + l.c], some = l.c === 'green', first = amount > .001 && amount < .999, u = l.lead && first ? amount * (some ? 1 : .5) : first || amount < .5 ? -1 : (t / PER + l.turn) % 1;
        // u: 0 to .5 it flies in, .5 to 1 its energy is there (green: it flies all the time)
        const fly = some ? u * 1.7 : u * 2, there = u >= 0 && fly < (some ? 1.7 : 1), d = DRY * (fly - 1), w = there ? 1 : 0, k = 4 * i, [x, y, z] = l.at, tail = Math.min(5, d + DRY);
        const X = x + sun.x * d, Y0 = y + sun.y * d, Z = z + sun.z * d; line.at.iB.set([X, Y0, Z, .05 * w], k); line.at.iA.set([X - sun.x * tail, Y0 - sun.y * tail, Z - sun.z * tail, .012 * w], k); line.at.iCol[k + 3] = w * 255 * ss(.12, .3, some ? u * .9 : u) * (some ? ss(.99, .85, u) : 1); head.at.iPos.set([X, Y0, Z, .75 * w], k); head.at.iCol[k + 3] = line.at.iCol[k + 3];
        run.at.iPos[k + 3] = 0; if (some || u < .5) continue;
        const v = (u - .5) * 2, W = l.way, n = W.length, hand = S.plate_hand * (1 - full), h = v * (n + 1.5), a = Math.min(n - 1, Math.floor(h)), still = (1 - hand) * ss(1, .6, v);   // (v: how much of its stay has gone by; h: which one of its way holds it now)
        glow[W[0]] = Math.max(glow[W[0]], still); for (let j = 0; j < n; j++) glow[W[j]] = Math.max(glow[W[j]], hand * ss(1.1, .15, Math.abs(h - j - .4)));
        if (full > .01) { const c = C[W[0]], q = ss(0, .25, v) * ss(1, .5, v); run.at.iPos.set([c[0] * tight, c[1], c[2] * tight, (1 + 1.6 * v) * full * q], k); }   // (as warmth: a red glow that spreads where it was caught)
        else if (h > n - .4) { const e = Math.min(1, (h - n + .4) / 1.7), c = C[W[n - 1]], q = 1 + 1.6 * e; run.at.iPos.set([c[0] * q, c[1] * (1 - .5 * e), c[2] * q, 1.1 * hand * ss(0, .2, e) * ss(1, .7, e)], k); }   // (it leaves for the neighbour)
      }
      for (let i = 0; i < LN; i++) for (let k = 0; k < 3; k++) run.at.iCol[4 * i + k] = HOT[k] + (WARM[k] - HOT[k]) * full;
      line.sent(); head.sent(); run.sent();
      const left = 42 * S.plate_chl / 100; for (let i = 0; i < 42; i++) size[(i * 19) % 42] = ss(i, i + 1, left);
      for (let i = 0; i < 14; i++) { const B = chls[i], c = TONE[M.kind[i]], T = B.iTint.array; for (let j = 0; j < 3; j++) { const g = glow[14 * j + i]; for (let k = 0; k < 3; k++) T[4 * j + k] = c[k] + (HOT[k] + (WARM[k] - HOT[k]) * full - c[k]) * g; B.iPos.array[4 * j + 3] = size[14 * j + i]; } B.iTint.needsUpdate = B.iPos.needsUpdate = true; }
    },
    anchors: names.anchors, labels: names.labels,
  });
};
// (a unit is a nanometre; it comes in on the pile's upper plate as a view unit falls from 10^-6.4 to 10^-6.8 metres)
SETS.plate.world = { unit: 1e-9, at: SITE, lw: [-6.4, -6.8, -12, -12] };
SETS.plate.prep = ms => MODELS.prep('leaf', ms);
