// The web: every protein of the authors' map a drop on one orb web, the best connected in the middle, the loners at the rim (data/web.bin: src/data/gen.mjs; notes/web.md). The drops are water: each shows
// the sky under it upside down. Touch one and the web shakes as a net does; the light that runs through the drops is the map's own: step by step from partner to partner.
SETS.web = K => {
  const set = K.newSet('web'), A = STAND(K, set), D = EXPO.web(), P = D.P, J = EXPO.join, C = EXPO.colours, st = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, x) => a + (b - a) * x, V4 = (...a) => ({ value: new THREE.Vector4(...a) });
  FX.of(set).gain(1, 1, 1, 1);
  const W = ORB({ spokes: D.web.spokes, turns: D.web.turns, r0: D.web.r0, r1: D.web.r1 }), at = new Float32Array(3 * P), wide = i => (D.web.drop[0] + D.web.drop[1] * Math.sqrt(D.deg[i] / D.deg[0])) * .80; for (let i = 0; i < P; i++) at.set(W.at(D.turn[i], D.ang[i] / 65536), 3 * i);
  const spot = i => [at[3 * i], at[3 * i + 1], at[3 * i + 2]];
  // uWeb: how much is spun, how much dew has settled, the breeze's time, how much of the web is dimmed; uTouch: three touches (the rim's, the middle's, the hand's): x, y, seconds since (under 0: none), how hard
  const uWeb = V4(0, 0, 0, 0), uT0 = V4(0, 0, -1, 0), uT1 = V4(0, 0, -1, 0), uT2 = V4(0, 0, -1, 0), uPat = V4(0, 0, 0, 0), uIll = V4(0, 0, 0, 0), uHarm = V4(0, 0, 0, 0), uns = { uWeb, uT0, uT1, uT2, uPat, uIll, uHarm };
  const SHAKE = `
uniform vec4 uWeb, uT0, uT1, uT2, uPat, uIll, uHarm;
float wWave(vec2 p, vec4 T, float k) { float d = distance(p, T.xy), s = T.z - d * 0.55; if (s <= 0.0) return 0.0; return T.w * exp(-d * k - 0.85 * s) * sin(8.5 * s) * min(1.0, 5.0 * s); }
vec3 wShake(vec3 p) { float w = wWave(p.xy, uT0, 9.0) + wWave(p.xy, uT1, 0.9) + wWave(p.xy, uT2, uT2.w > 0.05 ? 0.9 : 5.0), rim = smoothstep(1.12, 0.75, length(p.xy - vec2(0.0, 0.1))); float a = 0.0045 * (sin(uT * 0.7 + 2.0 * p.x) + 0.6 * sin(uT * 1.13 + 3.0 * p.y)); return vec3(0.25 * w * p.y, 0.35 * w * p.x, w + a) * (0.25 + 0.75 * rim); }`;
  const net = A.threads(W.curves({ w: .00085, col: '#cfdde8', light: .42 }), { light: 1, minPx: .75, uniforms: uns, head: '#ifdef attribute\n' + SHAKE + '\n#endif', move: `
  { float q = iAux.w, spun = q < 0.05 ? smoothstep(0.0, 1.0, uWeb.x * 3.5 - 0.6 * iAux.y) : smoothstep(q, q + 0.05, uWeb.x * 1.75 - 0.62); light *= spun * (1.0 - 0.72 * uWeb.w); vec3 a = wShake(A.xyz), b = wShake(B.xyz); A.xyz += a; B.xyz += b; Ta += 0.0 * a; }` }); net.name = 'silk';
  const drops = A.beads(P, { minPx: .55, order: 2, uniforms: Object.assign({ uSky: { value: new THREE.Color(...FX.lin('#dfeaf2')) }, uDeep: { value: new THREE.Color(...FX.lin('#17303f')) } }, uns), head: `#ifdef attribute
attribute vec4 iSt, iHi, iAs;
${SHAKE}
float wRun(float n, float s, float far) { return n > 7.5 ? 0.0 : exp(-pow((s - 0.62 * n) * 2.6, 2.0)) * (n < 0.5 ? 1.0 : pow(far, n - 1.0)); }
#endif
uniform vec3 uSky, uDeep;`, move: `
  { vec3 a = wShake(P); P += a; float h = iAux.w, q = 0.1 + 0.9 * (1.0 - (iSt.w * 255.0 + 0.5) / ${D.web.turns}.0), s = smoothstep(0.0, 1.0, (uWeb.y * 1.55 - q * 1.0 - 0.45 * h) * 6.0); r *= s;
    float run = uT0.w * 50.0 * wRun(iSt.x * 255.0, uT0.z, 0.10) + uT1.w * 18.0 * wRun(iSt.y * 255.0, uT1.z, 0.72) + (uT2.w > 0.0 ? wRun(iSt.z * 255.0, uT2.z, 0.6) : 0.0); run = min(run, 1.0);
    vec3 dew = vec3(0.80, 0.90, 0.97); col = dew; lit = 0.0; float dim = uWeb.w, on1 = 0.0; vec3 c1 = vec3(0.0);
    vec4 pw = uPat * iHi; on1 = max(max(pw.x, pw.y), max(pw.z, pw.w)); c1 = pw.x > 0.0 ? ${'vec3(' + FX.lin(EXPO.pats[0]).map(v => v.toFixed(3)).join(', ')}) : pw.y > 0.0 ? ${'vec3(' + FX.lin(EXPO.pats[1]).map(v => v.toFixed(3)).join(', ')}) : pw.z > 0.0 ? ${'vec3(' + FX.lin(EXPO.pats[2]).map(v => v.toFixed(3)).join(', ')}) : ${'vec3(' + FX.lin(EXPO.pats[3]).map(v => v.toFixed(3)).join(', ')});
    { float oz = uIll.y * iAs.y, as = uIll.x * iAs.x; if (oz > on1) { on1 = oz * 0.8; c1 = ${'vec3(' + FX.lin(C.ozone).map(v => v.toFixed(3)).join(', ')}); } if (as > 0.0 && as >= on1 * 0.99) { on1 = as; c1 = ${'vec3(' + FX.lin(C.asthma).map(v => v.toFixed(3)).join(', ')}); r *= 1.0 + 0.9 * as; } }
    { float ma = uIll.z * iAs.z, mb = uIll.w * iAs.w; if (ma > on1) { on1 = ma; c1 = ${'vec3(' + FX.lin(C.thread).map(v => v.toFixed(3)).join(', ')}); } if (mb > on1) { on1 = mb; c1 = ${'vec3(' + FX.lin(C.asthma).map(v => v.toFixed(3)).join(', ')}); r *= 1.0 + 0.6 * mb; } }
    float any = max(max(max(uPat.x, uPat.y), max(uPat.z, uPat.w)), max(max(uIll.x, uIll.y), max(uIll.z, uIll.w)));
    if (uHarm.x > 0.0) { float e = iSt.w * 255.0, hm = iHi.w * 0.0 + iAux.z; vec3 hc = mix(vec3(0.05, 0.10, 0.15), mix(vec3(0.75, 0.14, 0.02), vec3(1.0, 0.55, 0.12), smoothstep(0.55, 1.0, hm)), smoothstep(0.05, 0.6, hm)); on1 = max(on1, uHarm.x * (0.15 + 0.85 * hm)); c1 = mix(c1, hc, uHarm.x); any = max(any, uHarm.x * 0.8); }
    col = mix(dew * (1.0 - 0.62 * any), c1, on1); lit = on1 * 0.85; r *= 1.0 + 0.55 * on1 * (1.0 - uHarm.x); vec3 gold = vec3(1.0, 0.72, 0.36); col = mix(col, gold, 0.85 * run); lit = max(lit, run); r *= 1.0 + 0.5 * run; shade = 1.0 - 0.6 * any * (1.0 - on1); }`,
    body: `{ vec3 S = N - V * dot(N, V), G = normalize(-0.55 * V - 1.35 * S); float up = smoothstep(-0.45, 0.85, G.y - 0.30 * G.x), e = smoothstep(0.62, 1.0, q); vec3 c = mix(uDeep, uSky, up * up) * (1.0 - 0.72 * e); c *= mix(vec3(1.0), vCol.rgb * 1.15, 0.9); c += uSky * 0.55 * pow(1.0 - z, 5.0);
      vec3 hh = normalize(vec3(-0.576, 0.613, 0.539) + V); c += vec3(1.0, 0.95, 0.88) * (2.6 * pow(max(dot(N, hh), 0.0), 140.0)); c += uSky * 0.5 * pow(max(dot(N, normalize(vec3(0.5, -0.62, 0.45))), 0.0), 9.0); c = c * vSh + vCol.rgb * (vCol.a * (0.45 + 0.9 * z)); gl_FragColor = uAR > 0.5 ? vec4(fxFin(c), vOn * a) : vec4(fxFin(mix(vBk, c, vOn)), a); return; }` }); drops.name = 'drops';
  const iSt = new Uint8Array(4 * P), iHi = new Uint8Array(4 * P), iAs = new Uint8Array(4 * P), more = (e, n, a) => { const b = new THREE.InstancedBufferAttribute(a, 4, true); e.geometry.setAttribute(n, b); return b; }, ax = drops.at.iAux; let sd = 9; const R = () => (sd = (sd * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < P; i++) { drops.put(i, at[3 * i], at[3 * i + 1], at[3 * i + 2], wide(i) * .5 * (.85 + .3 * R()), C.dew, 0); ax[4 * i] = 255; ax[4 * i + 2] = D.harm[D.turn[i]]; ax[4 * i + 3] = 255 * R(); iSt.set([Math.min(D.stepLone[i], 255), Math.min(D.stepHub[i], 255), 255, D.turn[i]], 4 * i); }
  for (let k = 0; k < 4; k++) for (const i of D.pat(k)) iHi[4 * i + k] = 255; for (const i of D.ozone) iAs[4 * i + 1] = 255; for (const i of D.asthma) iAs[4 * i] = 255; more(drops, 'iHi', iHi); const bSt = more(drops, 'iSt', iSt), bAs = more(drops, 'iAs', iAs); drops.sent();
  // the map's own threads from the drop that was touched to its partners: bows before the web
  const FAN = 2600, fan = A.links(FAN, { light: .9, minPx: .7, uniforms: uns, head: '#ifdef attribute\n' + SHAKE + '\n#endif', move: '{ vec3 a = wShake(A.xyz), b = wShake(B.xyz); A.xyz += a; B.xyz += b; }' }); fan.name = 'partners'; let fanOf = -1, fanN = 0;
  function partners(i) { if (fanOf === i) return; fanOf = i; fanN = 0; const L = D.links; for (let k = 0; k < L.length && fanN < FAN; k += 2) if (L[k] === i || L[k + 1] === i) { const j = L[k] === i ? L[k + 1] : L[k]; fan.put(fanN++, spot(i), spot(j), .0007, '#ffd9a0', 1); } fan.geometry.instanceCount = fanN; fan.sent(); }
  // from asthma's drops to ozone's, the shortest ways, drop by drop: bows that stand out from the web
  const paths = (() => { const L = []; let o = 0; for (let k = 0; k < D.pathN.length; k++) { const n = D.pathN[k]; for (let j = 0; j + 1 < n; j++) { const a = spot(D.path[o + j]), b = spot(D.path[o + j + 1]), d = Math.hypot(a[0] - b[0], a[1] - b[1]); L.push({ pts: Array.from({ length: 9 }, (_, i) => { const f = i / 8, h = 4 * f * (1 - f); return [mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f) + .004 + h * (.05 + .30 * d)]; }), w: .0011, col: C.thread, light: .7, free: Math.min(1, j / 4), seed: (k * .618) % 1 }); } o += n; } return L; })();
  const ways = A.threads(paths, { light: 1, minPx: .8, hot: .2, pulse: [.35, 1, 90, 1.6], uniforms: uns, move: '{ float g = clamp(uIll2 * 3.2 - iAux.w * 4.0, 0.0, 1.0); if (iAux.x > g) light = 0.0; }'.replace('uIll2', 'uHarm.y'), head: '#ifdef attribute\nuniform vec4 uHarm;\n#endif' }); ways.name = 'steps';
  const big = A.solid(new THREE.SphereGeometry(1, 40, 28), { col: '#cfe2ee', rough: .06, coat: 1 }); big.name = 'one drop';
  const hub = spot(D.hub), lone = spot(D.lone), mean = l => { const p = [0, 0, 0]; for (const i of l) for (let c = 0; c < 3; c++) p[c] += at[3 * i + c] / l.length; return p; }, as = mean(D.asthma), oz = (() => { const near = Array.from(D.ozone).filter(i => Math.hypot(at[3 * i] - as[0], at[3 * i + 1] - as[1]) < .3); return near.length ? mean(near.slice(0, 40)) : mean(D.ozone); })(), hand = { i: -1, t0: 0 }, api = {
    // explore mode: a drop touched by hand: its steps worked out through the drawn links, its partners' threads
    touch(i, t) { const L = D.links, d = new Uint8Array(P).fill(255); let q = new Set([i]), n = 0; d[i] = 0; while (q.size && n < 6) { const m = new Set(); for (let k = 0; k < L.length; k += 2) { const a = L[k], b = L[k + 1]; if (d[a] === n && d[b] === 255) m.add(b); else if (d[b] === n && d[a] === 255) m.add(a); } n++; for (const j of m) d[j] = n; q = m; } for (let j = 0; j < P; j++) iSt[4 * j + 2] = d[j]; bSt.needsUpdate = true; hand.i = i; hand.t0 = t; hand.fresh = true; },
    mine(a, b) { for (let j = 0; j < P; j++) iAs[4 * j + 2] = iAs[4 * j + 3] = 0; for (const i of a || []) iAs[4 * i + 2] = 255; for (const i of b || []) iAs[4 * i + 3] = 255; bAs.needsUpdate = true; },
    at, spot, hand, D };
  return Object.assign(set, {
    params: { web_in: 0, web_rim: 0, web_mid: 0, web_p0: 0, web_p1: 0, web_p2: 0, web_p3: 0, web_harm: 0, web_asthma: 0, web_ozone: 0, web_steps: 0, web_mine: 0, web_ill: 0 },
    mood: { top: '#0b1118', low: '#070a0f', pool: '#274055', size: .95, up: .1 },
    update(S, t) {
      const y = S.web_in, dim = Math.max(S.web_p0, S.web_p1, S.web_p2, S.web_p3, S.web_asthma, .6 * S.web_harm, S.web_mine);
      uWeb.value.set(y, y, t, .8 * dim); uT0.value.set(lone[0], lone[1], S.web_rim * 5, S.web_rim > 0 && S.web_rim < 1 ? .02 : 0); uT1.value.set(hub[0], hub[1], S.web_mid * 7, S.web_mid > 0 && S.web_mid < 1 ? .055 : 0);
      if (hand.fresh) { hand.t0 = t; hand.fresh = false; } const h = hand.i >= 0 ? t - hand.t0 : -1, hot = hand.i >= 0 && h >= 0 && h < 6; if (hot) uT2.value.set(at[3 * hand.i], at[3 * hand.i + 1], h, .012 + .045 * Math.sqrt(D.deg[hand.i] / D.deg[0])); else uT2.value.set(0, 0, -1, 0);
      uPat.value.set(S.web_p0, S.web_p1, S.web_p2, S.web_p3); uIll.value.set(S.web_asthma, S.web_ozone, S.web_mine, S.web_ill); uHarm.value.set(S.web_harm, S.web_steps, 0, 0);
      const sm = S.web_mid * 7, sr = S.web_rim * 5, f = hot ? st(0, .4, h) * (1 - st(3, 5.5, h)) : S.web_mid > 0 && S.web_mid < 1 ? st(.05, .6, sm) * (1 - st(2.6, 5.5, sm)) : S.web_rim > 0 && S.web_rim < 1 ? st(.05, .5, sr) * (1 - st(3, 4.8, sr)) : 0; fan.visible = f > .001; if (fan.visible) { partners(hot ? hand.i : S.web_mid > 0 && S.web_mid < 1 ? D.hub : D.lone); fan.material.uniforms.uLine.value.y = f * (fanN > 400 ? .20 : fanN > 60 ? .45 : 1); }
      ways.visible = S.web_steps > .001;
      // the drop of the blood's net, from which this one comes: it goes to its place in the middle
      const j = 1 - st(0, .3, y); big.visible = j > .001; if (big.visible) { const e = 1 - j; big.position.set(mix(J.drop.at[0], hub[0], e), mix(J.drop.at[1], hub[1], e), mix(J.drop.at[2], hub[2], e)); big.scale.setScalar(mix(J.drop.r, wide(D.hub) * .5, e)); }
    },
    anchors: { hub: () => hub, lone: () => lone, asthma: () => [as[0], as[1] + .10, as[2] + .05], ozone: () => [oz[0], oz[1] - .08, oz[2] + .05] }, labels: [],
    cam: { default: [0, 4, 2.75, 0, 0, .05], drop: J.drop.view, whole: [0, 4, 2.7, 0, 0, .05], hub: [-10, 6, 1.0, hub[0], hub[1], hub[2]], rim: [16, 2, 1.15, lone[0], lone[1], lone[2]], touchrim: [10, 4, 1.05, lone[0] * .94, lone[1] * .94, lone[2]], touchmid: [-6, 10, 1.9, hub[0], hub[1] - .04, .05], asthma: [as[0] * 22, 4, 1.35, as[0], as[1], as[2]], ozone: [as[0] * 12, 2, .8, oz[0], oz[1], oz[2]] },
    controls: [], api,
  });
};
SETS.web.prep = ms => MODELS.prep('web', ms);
