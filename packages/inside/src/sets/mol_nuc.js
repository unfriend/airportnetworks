// The nucleus, from the moment its skin opens to the gene in it: a ball with its gates, a window that opens in it, and in it the DNA on its spools packed into masses with open channels between them, each of the 46
// chromosomes on its own ground. One solid thing from first to last: you come in by the window, nothing is laid over anything else. The masses are one skin in three pieces, finer nearer to the gene; what lies in the
// skin, spool by spool at true size, is one small picture laid on from three sides (models/mol_nuc.py). Over it in the dark of the cell: a few power stations cut open, threads of the skeleton. Lengths: nanometres.
//   molNucSet.prep(ms), mood(lw) (the air round it), bits(K, o): o { TRIP, world, xr(), turn } (turn: how the set lies in the view, a quaternion); spot('chr4' | 'skin', v); BALL: its middle from the gene, and how large it is
const molNucSet = (() => {
  const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, ln = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  const HEAD = `varying highp vec3 vM; varying vec3 vL; uniform highp vec4 uWin, uBall; uniform highp float uOpen;`, FHEAD = 'uniform sampler2D uTile; uniform highp float uWide, uDim, uCream; uniform highp vec4 uGlow; uniform mat3 uTurn;';
  // (uWin: the window's middle, and what this is: 0 a mass, 1 the ball's two skins, whose rings within the window stand at its rim, and the rim itself, where the one turns over into the other: its corners are no places, see shell() there)
  const MOVE = `if (uWin.w > 0.5) { highp vec3 A = uWin.xyz, D; highp float R; highp float l = length(p); if (l > 9000.0) { highp float a = (l - 10000.0) * ${(Math.PI / 600).toFixed(8)}, w = uOpen - ${(28 / 4000).toFixed(6)} * sin(a); highp vec3 B = p / l; D = A * cos(w) + B * sin(w); n = D * cos(a) - (B * cos(w) - A * sin(w)) * sin(a); R = uBall.w + 21.0 * cos(a); }
else { D = p - uBall.xyz; R = length(D); D /= R; float s = dot(n, D) < 0.0 ? -1.0 : 1.0; highp float c = dot(D, A); if (c > cos(uOpen)) D = A * cos(uOpen) + normalize(D - c * A + vec3(1e-5, 0.0, 0.0)) * sin(uOpen); n = D * s; } p = uBall.xyz + D * R; } vM = p; vL = n;`;
  // (each side's picture turned its own way, so that no rows run through; which side: how the face lies, not its corners, or it would be drawn out into streaks; t: slope, how open, whose. uGlow: the light round the gene, its colour and how far it reaches)
  const BODY = `
m.col *= uDim * (1.0 + uGlow.rgb * exp2(-dot(vM, vM) * uGlow.w)); vec3 L = normalize(vL), a = normalize(cross(dFdx(vM), dFdy(vM))); a = normalize(a * (dot(a, L) < 0.0 ? -1.0 : 1.0) + 0.35 * L); a *= a; a *= a; a /= a.x + a.y + a.z; highp vec3 s = vM * uWide;
vec4 tx = texture2D(uTile, vec2(0.8 * s.y + 0.6 * s.z, 0.8 * s.z - 0.6 * s.y)), ty = texture2D(uTile, vec2(0.28 * s.x + 0.96 * s.z, 0.28 * s.z - 0.96 * s.x)), tz = texture2D(uTile, vec2(0.6 * s.x + 0.8 * s.y, 0.6 * s.y - 0.8 * s.x));
vec2 x = (tx.xy - 0.5) * a.x, y = (ty.xy - 0.5) * a.y, z = (tz.xy - 0.5) * a.z, t = tx.zw * a.x + ty.zw * a.y + tz.zw * a.z;
m.n = uTurn * normalize(L * 0.55 + (0.3 + 1.2 * uCream) * (x.x * vec3(0.0, 0.8, 0.6) + x.y * vec3(0.0, -0.6, 0.8) + y.x * vec3(0.28, 0.0, 0.96) + y.y * vec3(-0.96, 0.0, 0.28) + z.x * vec3(0.6, 0.8, 0.0) + z.y * vec3(-0.8, 0.6, 0.0)));
m.col = mix(m.col * (0.9 + t.y), vec3(0.66, 0.55, 0.42) * uDim, smoothstep(0.15, 0.75, t.y) * 0.75 * uCream); t.x = mix(1.0, t.x, 0.35 + 0.65 * uCream); m.open *= t.x; m.sun *= smoothstep(0.10, 0.65, t.x);`;
  // (behind it all: dusk over the ground and dark overhead as long as one looks out over the cell, then the deep blue the gene lies in)
  const MOODS = Array.from({ length: 21 }, (_, i) => { const a = { top: '#020208', low: '#583682', pool: '#4c2f6c', size: 1, up: -.08 }, b = molGeneSet.mood, x = i / 20, h = (p, q) => '#' + [1, 3, 5].map(j => Math.round(parseInt(p.slice(j, j + 2), 16) * (1 - x) + parseInt(q.slice(j, j + 2), 16) * x).toString(16).padStart(2, '0')).join(''); return { top: h(a.top, b.top), low: h(a.low, b.low), pool: h(a.pool, b.pool), size: a.size + (b.size - a.size) * x, up: a.up + (b.up - a.up) * x }; });
  const mood = lw => MOODS[Math.round(20 * sm(-6.3, -6.8, lw))];
  function* bits(K, o) {
    const set = K.newSet('mol_nuc'), L = o.TRIP.level(set, o.world), A = k => MOL.arr('mol_nuc', k), f = FX.of(set).gain(1.15, 1.0, .5), inn = new THREE.Group(), ball = new THREE.Group(), out = new THREE.Group(), all = [], M = MOL.meta('mol_nuc'); L.g.add(inn, ball, out);
    const t = new THREE.DataTexture(new Uint8Array(A('tile')), M.side, M.side, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; t.name = 'mol_nuc/tile'; if (set.own) set.own(t); yield;
    const v1 = x => ({ value: x }), own = (kind, wide, cream) => ({ uTile, uTurn, uOpen, uBall, uGlow: kind ? { value: new THREE.Vector4(0, 0, 0, 1) } : uGlow, uDim: v1(1), uWide: v1(1 / wide), uCream: v1(cream), uWin: { value: new THREE.Vector4(M.win[0], M.win[1], M.win[2], kind) } });
    const uTile = v1(t), uTurn = v1(new THREE.Matrix3()), uOpen = v1(0), uBall = { value: new THREE.Vector4(...M.ball) }, uGlow = { value: new THREE.Vector4(0, 0, 0, 1 / 9e4) }, U = own(0, M.width, 1), W = own(1, M.width * 3.4, 0), M4 = new THREE.Matrix4();
    const skin = (name, g, U, o = {}) => { const geo = MOL.geo('mol_nuc', name, 0), e = new THREE.Mesh(geo, FX.solid(set, Object.assign({ geo, rough: .7, coat: 0, thin: 0, wrap: .3, uniforms: U, head: HEAD, fhead: FHEAD, move: MOVE, body: BODY }, o))); e.frustumCulled = false; e.name = name; g.add(e); all.push(e); return e; };
    skin('skin', ball, W); yield; const mass = []; for (const k of ['mass', 'mid', 'far', 'all']) { const e = skin(k, inn, U); e.name = 'packed ' + k; mass.push(e); yield; }
    const many = (name, k, g, tint, w = 7, l = 0, from = 0, to = 1e9, o = {}) => { const p = A(k).subarray(w * from, Math.min(A(k).length, w * to)), n = p.length / w, e = MOL.crowd(set, MOL.geo('mol_nuc', name, l), n, o); for (let i = 0; i < n; i++) { const o = w * i; e.at.iPos.set([p[o], p[o + 1], p[o + 2], w > 7 ? p[o + 7] : 1], 4 * i); e.at.iQuat.set(p.subarray(o + 3, o + 7), 4 * i); e.at.iTint.set(tint(i), 4 * i); } e.sent(n); e.most = n; e.name = name; g.add(e); all.push(e); return e; };
    const tone = (i, a) => { const v = Math.sin(i * 78.233) * 43758.5453, k = 1 - a * (v - Math.floor(v)); return [255 * k, 250 * k, 255 * k, 40]; }, puck = i => { const c = tone(i, .3); c[3] = 60; return c; }, plain = () => [255, 255, 255, 0];
    const loose = [many('puck', 'pucks', inn, puck, 7, 0, 0, 60), many('puck', 'pucks', inn, puck, 7, 1, 60, 330), many('puck', 'pucks', inn, puck, 7, 2, 330), many('cord', 'cords', inn, () => [255, 255, 255, 70], 8), many('puck', 'pucks', inn, puck, 7, 2)]; yield;
    const gates = [many('gate', 'gates', ball, plain, 7, 0, 0, 56), many('gate', 'gates', ball, plain, 7, 1, 56, M.stay), many('gate', 'gates', ball, plain, 7, 1)], when = A('when'); yield;
    // (what hangs over it comes out of the dark, all of it, and goes back: it has its own haze)
    const air = { uFogK: { value: new THREE.Vector4(0, 9, 1, 0) } }, dusk = i => { const c = tone(i, .25), at = A('mito'), d = Math.hypot(at[7 * i], at[7 * i + 1], at[7 * i + 2]); c[3] = 235 * sm(5e3, 1.8e4, d); return c; }, sky = [many('mito', 'mito', out, dusk, 7, 0, 0, 3, { uniforms: air }), many('mito', 'mito', out, i => dusk(i + 3), 7, 1, 3, 9, { uniforms: air }), many('mito', 'mito', out, i => dusk(i + 9), 7, 2, 9, 1e9, { uniforms: air })]; yield;
    { const g = MOL.geo('mol_nuc', 'tubes', 0), e = MOL.crowd(set, g, 1, { uniforms: air }); e.at.iPos.set([0, 0, 0, 1]); e.at.iQuat.set([0, 0, 0, 1]); e.at.iTint.set([255, 255, 255, 130]); e.sent(1); e.name = 'tubes'; out.add(e); all.push(e); } yield;
    return Object.assign(set, { mood: MOODS[0], params: {}, anchors: {}, labels: [], all, spot: MOL.spots(L.g, { chr4: M.chr4, skin: M.skin }),
      update(S) {
        L.put(S); const lw = L.lw; set.mood = mood(lw); const w = M.win[3] * sm(-5.16, -5.62, lw); f.uMelt.value = 1; uOpen.value = w;
        ball.visible = lw > -7.0; inn.visible = w > .02 && lw > -7.8; { const c = lw > (o.xr() ? -5.9 : -5.76); mass[0].visible = !c; mass[1].visible = !c && lw > -7.42; mass[2].visible = !c && lw > -7.05; mass[3].visible = c; }   // (from far off a coarser one, all in one; further in, the haze has the outer ones)
        // (its gates: those of the window go as its rim comes to them; before they are three pixels wide there are none)
        { let n = 0; while (n < when.length && when[n] > w + .028) n++; const near = lw < -5.76; gates[2].geometry.instanceCount = M.stay + n; gates.forEach((e, i) => { e.visible = lw < -4.75 && lw > -6.42 && near === (i < 2); }); }
        loose.forEach((e, i) => { const n = Math.round(e.most * sm(-6.04, -6.32, lw) * (1 - .6 * sm(-6.7, -6.95, lw)) * (1 - sm(-7.35, -7.75, lw))); e.geometry.instanceCount = n; e.visible = n > 0 && (i === 3 || (i > 3) === (lw > -6.33)); });   // (while they are eight pixels wide and less, one crowd of the plainest has them all)
        const over = o.xr() ? sm(-5.95, -6.11, lw) * (1 - sm(-6.28, -6.46, lw)) : 0; out.visible = over > 0; { const n = 5 * over; air.uFogK.value.set(n, .11 * over + Math.pow(-Math.log2(Math.max(over, .001)), 2 / 3) / (6.5 - n), 1, 0); }   // (as much of what hangs six units off is there as over says)
        uTurn.value.setFromMatrix4(M4.makeRotationFromQuaternion(o.turn));
        // (dim round you, lit at the gene, from where the masses close round you to where the spools are seen one by one)
        const k = sm(-6.2, -6.55, lw) * (1 - sm(-7.0, -7.4, lw)), g = sm(-5.5, -6.0, lw) * (1 - sm(-6.8, -7.25, lw)); U.uDim.value = .92 - .36 * k - .22 * g; U.uCream.value = 1 - .55 * sm(-6.5, -5.9, lw); W.uDim.value = 1 - .45 * sm(-6.2, -6.6, lw); uGlow.value.set(2.3 * g, 1.5 * g, .7 * g, 1 / Math.pow(300 + 230 * ln(-6.5, -5.9, lw), 2));
        { const o = 1 - sm(-6.55, -7.0, lw); f.gain(1.15 + .25 * o, 1 - .45 * o, .5); }
        f.fog(3.0 - .8 * k + 3 * sm(-6.35, -5.9, lw), .13 + .06 * k - .08 * sm(-6.35, -5.9, lw));
      },
    });
  }
  return { prep: () => MOL.prep('mol_nuc'), bits, mood, BALL: [-1900, -2400, 0] };
})();
