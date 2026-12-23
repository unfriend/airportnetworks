// STAND-IN. A tower of eight glass floors, a small thing on each from DNA to a person. tower_len 0: one lit disc, where the
// settled map lies (join.discY, radius 1); as it grows that disc shrinks to its floor and the others rise from it. The person
// stands on the top floor with their feet at join.top, join.topH high, where the body chapter begins.
SETS.tower = function (K) {
  const { THREE, v3, prog, smooth, lerp } = K, set = K.newSet('tower'), A = STAND(K, set), J = FUTURE_DATA.join, NF = 8, DY = 0.265, Y0 = J.top[1] - 7 * DY, FR = 0.42, HOME = 2, TAU = 2 * Math.PI, R = K.rng(8);
  const fy = k => Y0 + DY * k, FC = ['#19c6bd', '#22b3c8', '#2ba1d2', '#3a90da', '#4a86ff', '#6f86f0', '#a08ae0', '#d9a066'];
  const floors = [], rims = []; for (let k = 0; k < NF; k++) { const g = new THREE.Group(); A.root.add(g); floors.push(g); const e = A.solid(new THREE.CylinderGeometry(FR, FR, 0.012, 72), { col: '#222b38', rough: 0.18, coat: 0.8 }, g); e.position.y = -0.007; rims.push(A.threads([{ pts: Array.from({ length: 73 }, (_, i) => [FR * Math.cos(i / 72 * TAU), 0, FR * Math.sin(i / 72 * TAU)]), w: 0.004, col: FC[k], light: 1 }], { minPx: 1.1 }, g)); }
  // ---- the things on the floors: plain bodies of about the right size
  const put = (k, geo, o, x, y, z, s) => { const e = A.solid(geo, o, floors[k]); e.position.set(x || 0, y || 0, z || 0); e.scale.setScalar(s || 1); return e; }, TH = { rough: 0.45, coat: 0.2 };
  for (let i = 0; i < 9; i++) { const a = i * 0.68; put(0, new THREE.BoxGeometry(0.17, 0.012, 0.022).rotateY(a), Object.assign({ col: i % 2 ? '#e0663a' : '#3a9ad0' }, TH), 0, 0.03 + 0.018 * i, 0); }
  for (let i = 0; i < 3; i++) put(1, new THREE.IcosahedronGeometry(0.055, 2), Object.assign({ col: ['#d98a4a', '#5aa0c8', '#c8606a'][i] }, TH), 0.17 * Math.cos(i * 2.1), 0.055, 0.17 * Math.sin(i * 2.1));
  put(2, new THREE.CylinderGeometry(0.03, 0.045, 0.1, 18), Object.assign({ col: '#e0b75a' }, TH), 0, 0.05); for (let i = 0; i < 6; i++) put(2, new THREE.SphereGeometry(0.035, 16, 12), Object.assign({ col: i % 2 ? '#c8562f' : '#d8953a' }, TH), 0.05 * Math.cos(i / 6 * TAU), 0.125, 0.05 * Math.sin(i / 6 * TAU));
  put(3, new THREE.CapsuleGeometry(0.055, 0.15, 8, 20).rotateZ(Math.PI / 2), Object.assign({ col: '#c4533c' }, TH), 0, 0.06);
  put(4, new THREE.SphereGeometry(0.095, 28, 20), Object.assign({ col: '#c98fb0', wrap: 0.4 }, TH), 0, 0.08); put(4, new THREE.SphereGeometry(0.05, 20, 14), Object.assign({ col: '#6d4d9c' }, TH), 0.16, 0.05, 0.12);
  for (let i = 0; i < 19; i++) { const q = Math.ceil((Math.sqrt(12 * i + 9) - 3) / 6), a = q ? (i / (6 * q)) * TAU : 0; put(5, new THREE.CylinderGeometry(0.034, 0.034, 0.07, 6), Object.assign({ col: i % 3 ? '#d98aa0' : '#b45f86' }, TH), 0.074 * q * Math.cos(a), 0.035, 0.074 * q * Math.sin(a)); }
  put(6, new THREE.SphereGeometry(0.07, 24, 18).scale(1, 1.2, 0.85), Object.assign({ col: '#b8352f' }, TH), 0, 0.09); put(6, new THREE.TorusGeometry(0.045, 0.014, 10, 20, Math.PI), Object.assign({ col: '#d0665a' }, TH), 0.01, 0.16);
  const man = put(7, PERSON(K, A), { col: '#d8c3a5', rough: 0.6, wrap: 0.25 }, 0, 0, 0, J.topH);
  // ---- time, a thread that winds round with nine marks; networks on four floors; medicine from the side; the groups' bands; the ties
  const TW = u => { const a = -1.4 + TAU * 1.75 * u; return [0.6 * Math.sin(a), lerp(fy(0) - 0.02, fy(7) + 0.12, u), 0.6 * Math.cos(a)]; }, TT = [-6, -3, -2, 0, 1.78, 4.4, 4.94, 7.02, 9.4].map(l => (l + 6.6) / 16.5);
  const time = A.threads([{ pts: Array.from({ length: 161 }, (_, i) => TW(i / 160)), w: 0.005, col: '#ffcf8a', light: 0.9 }], { minPx: 1.1, pulse: [0.12, 2, 80, 1.5] }), marks = A.beads(9, { rough: 0.3, glow: 2.2 });
  const NETS = [[1, '#46d9ff'], [4, '#3ee08f'], [6, '#ff7ad9'], [7, '#ffb43b']], nl = [], nb = []; NETS.forEach(([f, col], n) => { const P = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU + n, r = 0.24 + 0.13 * R(); return [r * Math.cos(a), fy(f) + 0.05 + 0.1 * R(), r * Math.sin(a)]; }); P.forEach((p, i) => { nb.push([p, col, n]); for (const j of [(i + 1) % 14, (i + 5) % 14]) nl.push({ pts: [p, v3.add(v3.mul(v3.add(p, P[j]), 0.5), [0, 0.03, 0]), P[j]], w: 0.0022, col, light: 0.8 }); }); });
  const webs = A.threads(nl, { minPx: 0.9 }), dots = A.beads(nb.length, { rough: 0.3, glow: 2 }), MED = [[1, 0.42, '#3ee08f'], [4, 0.05, '#ffd9a0'], [7, -0.35, '#8fd3ff']].map(([f, , col], k) => ({ p: [0.93, fy([6, 4, 1][k]) + 0.08, 0.22], f: [6, 4, 1][k], col }));
  const med = MED.map(m => A.solid(new THREE.SphereGeometry(0.075, 28, 20), { col: m.col, rough: 0.25, coat: 0.7 })), reach = A.threads(MED.flatMap(m => [0, 1].map(j => ({ pts: Array.from({ length: 15 }, (_, i) => { const v = i / 14; return [lerp(m.p[0], 0.3, v), lerp(m.p[1], fy(Math.min(7, m.f + j)) + 0.07, smooth(v)), lerp(m.p[2], 0.1, v)]; }), w: 0.004, col: m.col, light: 0.9 }))), { minPx: 1.1, pulse: [0.5, 1, 50, 1.5] });
  const RG = [['#46d9ff', 1, 2, 0.5], ['#3ee08f', 4, 5, 0.5], ['#ffb43b', 7, 7, 0.5], ['#ff7ad9', 0, 7, 0.68]], bands = RG.map(([col, a, b, r]) => A.threads(Array.from({ length: 7 }, (_, i) => ({ pts: Array.from({ length: 73 }, (_, k) => [r * Math.cos(k / 72 * TAU), lerp(fy(a) - 0.01, fy(b) + 0.17, i / 6), r * Math.sin(k / 72 * TAU)]), w: i % 6 ? 0.0018 : 0.005, col, light: i % 6 ? 0.35 : 1 })), { minPx: 0.9 }));
  const SY = []; for (let i = 0; i < 26; i++) { const a = RG[i % 4], b = RG[(i + 1 + i % 3) % 4], t0 = R() * TAU, t1 = t0 + 0.7 * (R() - 0.5), ya = lerp(fy(a[1]), fy(a[2]) + 0.15, R()), yb = lerp(fy(b[1]), fy(b[2]) + 0.15, R()); SY.push({ pts: Array.from({ length: 15 }, (_, k) => { const v = k / 14, r = lerp(a[3], b[3], v) + 0.12 * Math.sin(Math.PI * v), q = lerp(t0, t1, v); return [r * Math.cos(q), lerp(ya, yb, v), r * Math.sin(q)]; }), w: 0.0028, col: a[0], light: 0.8 }); }
  const syn = A.threads(SY, { minPx: 1, pulse: [0.35, 1, 60, 1.8] }), stirM = A.moved(), stirN = A.moved(), grow = (e, v) => { e.visible = v > 0.002; e.material.uniforms.uGrow.value = v; };
  const anchors = { top: J.top, person: [0, J.top[1] + J.topH, 0], disc: [0, J.discY, 0] }; for (let k = 0; k < NF; k++) anchors['floor' + k] = [FR + 0.02, fy(k) + 0.03, 0.05]; TT.forEach((u, i) => { anchors['time' + i] = TW(u); }); RG.forEach((g, k) => { anchors['rg' + (k + 1)] = [g[3], lerp(fy(g[1]), fy(g[2]) + 0.16, k === 3 ? 0.42 : 0.5), 0.1]; }); MED.forEach((m, k) => { anchors['med' + k] = [m.p[0], m.p[1] + 0.09, m.p[2]]; });
  return Object.assign(set, {
    mood: { top: '#0f1a26', low: '#080a0e', pool: '#2c4358', size: 1, up: 0.05 },
    params: { tower_len: 1, tower_time: 0, tower_net: 0, tower_med: 0, tower_rg: 0, tower_syn: 0 },
    update(S) {
      const g = S.tower_len, a = prog(g, 0, 0.35);
      for (let k = 0; k < NF; k++) { const up = k === HOME ? 1 : prog(g, 0.25 + 0.075 * Math.abs(k - HOME), 0.55 + 0.075 * Math.abs(k - HOME)), f = floors[k]; f.visible = k === HOME || up > 0.002; f.position.y = lerp(J.discY, fy(k === HOME ? k : lerp(HOME, k, up)), a); const s = lerp(1 / FR, 1, a) * (k === HOME ? 1 : Math.max(0.001, up)); f.scale.set(s, k === HOME ? Math.max(0.05, prog(g, 0.3, 0.5)) : Math.max(0.001, up), s); }
      grow(time, S.tower_time); marks.visible = time.visible; if (marks.visible && stirM(S.tower_time)) { TT.forEach((u, i) => { const p = TW(u); marks.put(i, p[0], p[1], p[2], 0.02 * prog(S.tower_time, u * 0.95, u * 0.95 + 0.06), '#ffcf8a', 0.8); }); marks.sent(); }
      grow(webs, S.tower_net); dots.visible = webs.visible; if (dots.visible && stirN(S.tower_net)) { nb.forEach(([p, col, n], i) => dots.put(i, p[0], p[1], p[2], 0.013 * prog(S.tower_net, 0.18 * n, 0.4 + 0.18 * n), col, 0.7)); dots.sent(); }
      med.forEach((e, k) => { const v = prog(S.tower_med, 0.15 * k, 0.4 + 0.15 * k); e.visible = v > 0.002; e.scale.setScalar(Math.max(0.001, v)); e.position.set(MED[k].p[0] + 0.5 * (1 - v), MED[k].p[1], MED[k].p[2]); }); grow(reach, prog(S.tower_med, 0.35, 1));
      bands.forEach((e, k) => grow(e, prog(S.tower_rg, 0.2 * k, 0.4 + 0.2 * k))); grow(syn, S.tower_syn);
    },
    anchors,
    labels: Array.from({ length: NF }, (_, k) => ({ text: () => [T('tower.f' + k), T('tower.s' + k)], at: 'floor' + k, cls: 'cyn', alpha: S => prog(S.tower_len, 0.6 + 0.04 * k, 0.72 + 0.04 * k) * (1 - S.tower_time) * (1 - S.tower_rg) * (1 - S.tower_net) * (1 - S.tower_med) }))
      .concat(TT.map((u, i) => ({ text: () => [T('tower.t' + i), T('tower.u' + i)], at: 'time' + i, cls: 'amb', alpha: S => prog(S.tower_time, u * 0.95, u * 0.95 + 0.06) * (1 - S.tower_net) })))
      .concat(NETS.map(([f, col], n) => ({ text: () => [T('tower.n' + n), ''], at: 'floor' + f, cls: '', alpha: S => prog(S.tower_net, 0.18 * n, 0.4 + 0.18 * n) * (1 - S.tower_med) })))
      .concat(MED.map((m, k) => ({ text: () => [T('tower.m' + k), ''], at: 'med' + k, cls: 'grn', alpha: S => prog(S.tower_med, 0.3 + 0.15 * k, 0.5 + 0.15 * k) })))
      .concat(RG.map((g, k) => ({ text: () => [T('tower.g' + k), T('tower.h' + k)], at: 'rg' + (k + 1), cls: ['cyn', 'grn', 'amb', 'mag'][k], alpha: S => prog(S.tower_rg, 0.2 * k + 0.2, 0.4 + 0.2 * k) }))),
    cam: { default: [15, 12, 4.5, 0, 0.06, 0], disc: [8, 28, 3.4, 0, -0.2, 0], tower: [15, 12, 4.5, 0, 0.06, 0], low: [6, 8, 2.6, 0.1, -0.55, 0], high: [10, 14, 2.4, 0.1, 0.65, 0], groups: [12, 10, 4.7, 0, 0.05, 0], person: [2, 6, 3.9, 0, 0.14, 0] },
    controls: [{ key: 'view', label: T('ctl.view'), options: [['tower', T('tower.v.tower')], ['low', T('tower.v.low')], ['high', T('tower.v.high')]] }, { key: 'show', label: T('ctl.show'), options: [['none', T('ctl.none')], ['time', T('tower.w.time')], ['net', T('tower.w.net')], ['med', T('tower.w.med')], ['rg', T('tower.w.rg')]] }],
    explore: c => ({ tower_len: 1, tower_time: c.show === 'time' ? 1 : 0, tower_net: c.show === 'net' ? 1 : 0, tower_med: c.show === 'med' ? 1 : 0, tower_rg: c.show === 'rg' ? 1 : 0, tower_syn: c.show === 'rg' ? 1 : 0 }),
    api: () => ({ floors: NF, man: man.scale.x }),
  });
};
