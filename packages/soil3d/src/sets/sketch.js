// Explore mode's sketch of the relay (engine/e4_explore.js; the story never shows it): a hundred grains fall on the edge of the trench before a plot and one sees where each ends up. A drawing, not data, and
// the panel says so: only "less than half reaches the wheat" is the authors'; how many go which way with rain, the wheat's brake and the chemical one is ours, by eye. Unit: a metre, round the field's own origin.
//   SKETCH.ends(rain, hold, dcd)   how many of the hundred: [in the wheat, still in the soil, into the air, washed down]
//   sketch_on 0 to 1: it is there;  sketch_run: seconds since the grains were thrown;  sketch_rain, sketch_hold, sketch_dcd 0 or 1 (they jump);  sketch_glow 0 to 1: the roots that seep the wheat's brake
const SKETCH = {
  // [no rain, rain] x [no brake, the wheat's, DCD, both]
  table: [[[42, 24, 18, 16], [48, 28, 12, 12], [50, 30, 10, 10], [53, 32, 8, 7]], [[36, 14, 20, 30], [43, 19, 16, 22], [45, 21, 14, 20], [49, 25, 11, 15]]], relayed: [.80, .55, .45, .28],
  ends: (rain, hold, dcd) => SKETCH.table[rain ? 1 : 0][(hold ? 1 : 0) + (dcd ? 2 : 0)], here: new Float32Array(4), colour: [[250, 172, 58], [250, 172, 58], [186, 140, 255], [70, 140, 255]],
};
SETS.sketch = function (K) {
  const { THREE } = K, set = K.newSet('sketch'), f = FX.of(set), L = TRIP.level(set, SETS.sketch.world), R = FORM.rng(23), n = 100, W = 40, uRun = { value: new THREE.Vector4() };
  // a grain: where it falls, where the relay takes it up (or its root begins), where it ends; when it starts; which colour it has at last. Whoever is asked first goes to the wheat, the next stay, and so on, so a switch
  // moves as few of them as it can
  const G = Array.from({ length: n }, (e, i) => ({ q: (i + .5) / n * 100, x: -1.2 + 2.4 * ((i * .6180339 + .31) % 1), z: .070 + .02 * R(), y: R(), a: R(), b: R(), d: .1 + 1.5 * R(), c: ((i * .381966 + .17) % 1) }));
  const VH = 'attribute vec4 iMid, iEnd; uniform vec4 uRun;', BD = FX.beads(set, n + W, { rough: .35, thin: .4, wrap: .4, minPx: 1.2, glow: 1.1, order: 6, uniforms: { uRun }, vhead: VH, move: `
    { float t0 = uRun.x - iMid.w, kind = floor(iAux.w * 4.0), fall = clamp(t0 / 0.55, 0.0, 1.0), h = iAux.z;
      vec3 A0 = P, M0 = iMid.xyz, E0 = iEnd.xyz; float u1 = clamp((t0 - 0.9) / 1.6, 0.0, 1.0), u2 = clamp((t0 - 2.5 - 0.5 * h) / (kind > 1.5 ? 2.6 : 2.2), 0.0, 1.0); u1 = u1 * u1 * (3.0 - 2.0 * u1); u2 = u2 * u2 * (3.0 - 2.0 * u2);
      P = A0 + vec3(0.0, 1.35 * (1.0 - fall * fall), 0.0); P = mix(P, M0, u1); P = mix(P, E0, u2); P.x += 0.05 * sin(6.2832 * u1 + 40.0 * h) * (1.0 - u2) * u1; if (kind > 1.5 && kind < 2.5) { P.z += 0.10 * u2; P.x += 0.16 * u2 * sin(uT * 0.23 + 30.0 * h); P.y += 0.05 * u2 * sin(uT * 0.4 + 50.0 * h); }
      float hand = smoothstep(0.86, 1.0, u1) * step(0.5, iAux.y), flash = hand * exp2(-pow((t0 - 2.5) * 3.2, 2.0)); vec3 last = kind > 1.5 && kind < 2.5 ? mix(vec3(0.05, 0.22, 0.95), vec3(0.42, 0.24, 0.95), smoothstep(0.1, 0.5, u2)) : vec3(0.05, 0.22, 0.95);
      col = mix(col, last, hand); if (kind < 0.5) col = mix(col, vec3(0.30, 0.75, 0.12), smoothstep(0.35, 0.8, u2)); lit = 0.20 + 0.5 * flash + 0.30 * u2; r *= step(0.0, t0) * (1.0 + 0.7 * flash) * uRun.y;
      if (iAux.x < 0.5) { shade = 1.0; r = iPos.w * uRun.y * uRun.z * step(0.0, uRun.x - iMid.w); P = A0 + vec3(0.0, 1.35 * (1.0 - fall * fall), 0.0); col = vec3(0.80, 0.84, 0.90); lit = 0.05; } else shade = 1.0; }` }); BD.name = 'grains';
  const g0 = BD.geometry, mid = new Float32Array(4 * (n + W)), end = new Float32Array(4 * (n + W)); g0.setAttribute('iMid', new THREE.InstancedBufferAttribute(mid, 4)); g0.setAttribute('iEnd', new THREE.InstancedBufferAttribute(end, 4)); L.g.add(BD);
  const when = new Float32Array(n), kinds = new Uint8Array(n); let was = -1;
  G.forEach((o, i) => { BD.at.iPos.set([o.x, .012, o.z, .0165], 4 * i); BD.at.iCol.set([250, 172, 58, 0], 4 * i); mid[4 * i + 3] = o.d; }); for (let i = n; i < n + W; i++) { BD.at.iPos.set([-1.25 + 2.5 * R(), -.012 - .10 * R() * R(), .075 + .01 * R(), .0085], 4 * i); BD.at.iAux.set([0, 0, 255 * R(), 0], 4 * i); mid[4 * i + 3] = .1 + 1.5 * R(); }
  function lay(rain, hold, dcd) {
    const E = SKETCH.ends(rain, hold, dcd), brakes = (hold ? 1 : 0) + (dcd ? 2 : 0); let c = 0; const to = E.map(v => (c += v));
    G.forEach((o, i) => { let k = 0; while (k < 3 && o.q > to[k]) k++; const relayed = k > 1 || (!k && o.c < SKETCH.relayed[brakes] - .15) ? 1 : 0, row = -1.5 + .25 * Math.max(0, Math.min(11, Math.round((o.x + 1.5) / .25))), lane = .06 * (o.a - .5); kinds[i] = k; when[i] = o.d + 4.6 + .5 * o.b;
      mid.set(k ? [o.x + .12 * (o.a - .5), -.10 - .16 * o.y, o.z + .008] : [row + lane * .6, -.08 - .10 * o.y, .072], 4 * i); end.set(k === 0 ? [row + lane, .22 + .55 * o.y, .02 + .05 * o.b] : k === 1 ? [o.x + .10 * (o.b - .5), -.05 - .27 * o.a, o.z] : k === 2 ? [o.x * 1.05, 1.00 + .42 * o.y, .10 + .1 * o.b] : [o.x + .16 * (o.b - .5), -.50 - .19 * o.a, o.z + .004], 4 * i); end[4 * i + 3] = k; BD.at.iAux.set([255, 255 * relayed, 255 * o.b, 32 + 64 * k], 4 * i); });
    BD.sent(); g0.attributes.iMid.needsUpdate = g0.attributes.iEnd.needsUpdate = true;
  }
  const say = k => () => [SKETCH.here[k] + ' ' + T('lbl.end.' + k)], N1 = TRIP.names(L, [[say(2), [.55, 1.16, .1], 0, 1], [say(0), [.55, .48, .1], 0, 1], [say(1), [.55, -.17, .1], 0, 1], [say(3), [.55, -.56, .1], 0, 1]]); N1.labels.forEach(l => { l.alpha = S => (L.on ? S.sketch_on * FORM.sm(.6, 1.2, S.sketch_run) : 0); });
  return Object.assign(set, N1, { params: { trip_at: 0, sketch_on: 0, sketch_run: 0, sketch_rain: 0, sketch_hold: 0, sketch_dcd: 0, sketch_glow: 0 }, cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S) {
      if (S.sketch_on < .003) { L.g.visible = L.on = false; return; } if (!L.put(S)) return; f.fog(150 / L.w, L.w / 8500); const key = (S.sketch_rain > .5 ? 1 : 0) + (S.sketch_hold > .5 ? 2 : 0) + (S.sketch_dcd > .5 ? 4 : 0); if (key !== was) { was = key; lay(key & 1, key & 2, key & 4); }
      uRun.value.set(S.sketch_run, S.sketch_on, S.sketch_dcd > .5 ? 1 : 0, 0); const h = SKETCH.here; h.fill(0); for (let i = 0; i < n; i++) if (S.sketch_run > when[i]) h[kinds[i]]++;
    } });
};
SETS.sketch.world = { unit: 1, at: [0, 0, 0], lw: [1.0, .8, -1.2, -1.5], when: [[MARK.dig - .5, MARK.jars, .1, .1]] };
