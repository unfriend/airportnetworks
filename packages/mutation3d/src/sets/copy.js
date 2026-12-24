// Copying DNA: the enzyme that does it in us (human DNA polymerase delta with its sliding ring, Protein Data Bank 6TNY, atom for atom) at work. The old double helix comes in from the
// left and opens; one of its two strands runs into the enzyme, letter after letter finds its partner, and a new double helix leaves through the ring to the right.
//   copy_n     how many letters are made: whole numbers are rests; in the first half of a step the next letter comes in and docks, in the second everything moves on by one
//   copy_fix   0 to 1: what the enzyme does with a wrong letter at EDGE: the end of the new strand swings up to the proofreader, the letter is cut off, the end swings back, the right one comes
//   copy_live  0: as copy_n says (the story), 1: it runs by itself, 2: it waits (explore mode), 3: the wrong letter is taken over to the proofreader and cut off, again and again (explore mode, "Where it checks"); copy_care: how many of its slips it mends then (1 all but one)
//   copy_abc   0 to 1: the letters' names written on the bases near the place of work
//   copy_want  0 to 1: a ghost of the letter that belongs at the place that waits
//   copy_open  0 to 1: the enzyme opens towards the front, so that one looks at the letter going in; 1 to 2: up to the proofreader too
//   copy_calm, copy_mark: how much the enzyme steps back into the dark, how much a slip that got through glows
const COPY = { TEXT: 'ACGTTAGC', FIX: 29, SLIP: 37 };   // (the letters that go wrong at first: numbers 29 and 37 of the new strand; both an A of the text, where a G comes instead)
SETS.copy = function (K) {
  const { clamp } = K, set = K.newSet('copy'), U = .135, H = LK.file('atoms'), G = new THREE.Group(), Q4 = THREE.Quaternion, V3 = THREE.Vector3; G.position.set(-1.7 * U, -.9 * U, 0); set.group.add(G);
  const TW = ATOM.TWIST, RI = ATOM.RISE, TILT = H.tilt, X1 = new V3(1, 0, 0), qT = new Q4().setFromAxisAngle(new V3(0, 1, 0), -Math.PI / 2), FL = new Q4(1, 0, 0, 0), sm = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x)), LET = 'ACGT', WC = [3, 2, 1, 0];
  const enz = ATOM.enz(set, { nm: U, parent: G });
  // the way of the template before it is copied: its frames at every letter from the active site (0) back to where the old helix opens (NS), then the old helix itself
  const NS = 17, NP = 34, ctl = [[-.33, .50, .62], [-.15, .95, 1.45], [-.28, 1.30, 1.98], [-.40, 1.42, 2.6], [-.7, 1.52, 3.5], [-1.6, 1.8, 4.6], [-3.1, 2.4, 5.2], [-5.0, 3.0, 5.0], [-6.6, 3.45, 4.3]].map(a => new V3(...a)), way = new THREE.CatmullRomCurve3(ctl, false, 'centripetal'), LW = way.getLength(), dir = new V3(-.92, .16, -.36).normalize(), fork = new V3(-7.5, 3.1, 3.7);
  const m4 = new THREE.Matrix4(), ex = new V3(), ey = new V3(), ez = new V3(), c0 = new V3(), frameQ = (z, y) => { ez.copy(z).normalize(); ey.copy(y).addScaledVector(ez, -y.dot(ez)).normalize(); ex.crossVectors(ey, ez); return new Q4().setFromRotationMatrix(m4.makeBasis(ex, ey, ez)); };
  const at0 = (s, q, p) => { q.setFromAxisAngle(X1, TILT + TW * s).multiply(qT); p.set(RI * s, 0, 0); };
  const FQ = [], FP = [], OQ = [], OP = []; { const q = new Q4(), p = new V3(); at0(-1, q, p); FQ.push(q.clone().multiply(FL)); FP.push(p.clone());
    const side = new V3(.25, .3, -1);
    for (let u = 1; u < NS; u++) { const t = (u / NS) * .985 + .015, c = way.getPointAt(t), d = way.getTangentAt(t).negate(), y = side.clone().applyAxisAngle(d, .32 * u + .2 * Math.sin(u * 1.7)), f = frameQ(d, y); FQ.push(f); FP.push(c.addScaledVector(ey, -.80)); }
    // the old helix: its pairs' frames, the template's letters running towards the opening
    const y0 = new V3(0, 1, .2), base = frameQ(dir.clone().negate(), y0); const zAx = new V3(0, 0, 1); for (let m = 0; m <= NP; m++) { const f = base.clone().multiply(new Q4().setFromAxisAngle(zAx, -TW * m)); FQ.push(f); FP.push(fork.clone().addScaledVector(dir, RI * m)); }
    // the other old strand: away from the opening, up and back into the dark
    const w2 = new THREE.CatmullRomCurve3([[-7.4, 4.0, 3.5], [-6.9, 5.2, 3.0], [-6.9, 6.8, 1.7], [-7.8, 8.6, .2], [-9.4, 10.4, -1.2], [-11.4, 12.4, -2.6]].map(a => new V3(...a)), false, 'centripetal'), n2 = Math.floor(w2.getLength() / .6); for (let u = 0; u < n2; u++) { const t = u / n2, c = w2.getPointAt(t), d = w2.getTangentAt(t), y = new V3(-.6, .4, .8).applyAxisAngle(d, -.34 * u), f = frameQ(d, y); OQ.push(f); OP.push(c.addScaledVector(ey, -.80)); } }
  const NO = OQ.length, NB = 44, ND = 44, NN = NB + 4 + (NS + NP) + NP + NO + 2 + ND * 2 + 8, nuc = ATOM.nuc(set, NN, { nm: U, parent: G, live: true });
  // the letters' names, in ink on the bases near the place of work: 0 the ghost, 1 the letter on its way in, 2 its partner, then the pairs that are made
  const NI = 9, ink = LK.inks(set, { n: 3 + 2 * NI, text: [...LET], h: .25 * U, near: .68 * U }, G), CB = [[-.06, .27, 0], [-.05, .36, 0], [-.06, .27, 0], [-.05, .36, 0]].map(a => new THREE.Vector3(...a)), name = (n, k, p, q, v) => { cb.copy(CB[k]).applyQuaternion(q).add(p); ink.put(n, k, cb.x * U, cb.y * U, cb.z * U, v); }, cb = new THREE.Vector3();
  // letter j of the new strand (0: the first that is made in the story; those before it are there already), and what stands opposite; j wrong: a G for an A
  const T8 = [...COPY.TEXT].map(c => LET.indexOf(c)), wrongAt = j => j === COPY.SLIP || (j > 60 && (j * 7 + 3) % 43 === 0 && T8[((j % 8) + 8) % 8] === 0), right = j => T8[((j % 8) + 8) % 8], tmpl = j => WC[right(j)];
  // letters that drift about in front, and where the next one comes from
  const rnd = K.rng(31), drift = []; while (drift.length < ND) { const p = [-13 + 29 * rnd(), -8.5 + 19 * rnd(), -9 + 17 * rnd()], away = Math.hypot(p[0] - 1.5, p[1] - 1.5); if (away < 7.2 || (p[2] > 2 && away < 9.5) || Math.hypot(p[0] + 7.5, p[1] - 3.1, p[2] - 3.7) < 3) continue;   // (none before the enzyme: they would stand in its light)
    drift.push({ p, k: Math.floor(rnd() * 4), a: new V3(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), w: .12 + .25 * rnd(), f: rnd() * 6.28 }); }
  const inWay = new THREE.CatmullRomCurve3([[4.6, -4.6, 9.5], [2.6, -2.6, 6.2], [.9, -1.1, 3.2], [-.05, -.25, 1.3], [-.332, 0, 0]].map(a => new V3(...a)), false, 'centripetal'), inLeft = new THREE.CatmullRomCurve3([[-3.6, -8.5, 3.0], [-2.4, -4.6, 2.0], [-1.1, -1.7, 1.0], [-.332, 0, 0]].map(a => new V3(...a)), false, 'centripetal'), outWay = new THREE.CatmullRomCurve3([[0, 0, 0], [.5, -.4, 1.2], [1.8, -1.8, 3.6], [4.6, -4.2, 7], [9, -8, 10]].map(a => new V3(...a)), false, 'centripetal'), site = new V3(...H.site);
  const eye = (az, el) => { const a = az * Math.PI / 180, b = el * Math.PI / 180; return new V3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); }, AX = [eye(-20, -30), eye(-42, -19)];   // (the funnel points where the two close views stand)
  const q1 = new Q4(), q2 = new Q4(), q3 = new Q4(), p1 = new V3(), p2 = new V3(), p3 = new V3(), wob = new V3(); let i = 0;
  const put = (k, p, q, size, free, glow, tint, dim, grey) => nuc.put(i++, k, p.x, p.y, p.z, q, size, free, glow, tint, dim, grey);
  // how much light reaches a letter at this place of the helix: little inside the enzyme and inside the ring
  let openL = 0; const lightAt = s => { const x = RI * s, far = sm((x - 1.2) / 1.4); return openL * (1 - far) + (1 - openL * (1 - far)) * (.55 + .45 * sm((x - .6) / .8) * (1 - .55 * sm((x - 3.4) / .7) * (1 - sm((x - 6.6) / .7)))); };
  // the template's place: u letters before the active site, any number between
  const along = (u, q, p) => { const a = Math.min(Math.floor(u), FQ.length - 2), f = u - a; q.copy(FQ[a]).slerp(FQ[a + 1], f); p.copy(FP[a]).lerp(FP[a + 1], f); };
  // the free letter's way in (f 0 to 1), turning as it comes
  const inQ = new Q4().setFromEuler(new THREE.Euler(1.9, .8, 2.6)); const dock = (f, j, q, p) => { const e = 1 - Math.pow(1 - clamp(f, 0, 1), 1.6); inWay.getPointAt(clamp(e, 0, 1), p); if (openL > .001) p.lerp(inLeft.getPointAt(clamp(e, 0, 1), p3), openL); at0(-1, q3, p3);   // (with the enzyme open it comes from below, not past the eye)
    q.setFromAxisAngle(wob.set(Math.sin(j * 2.1), Math.cos(j * 1.3), .4).normalize(), (1 - e) * 5).multiply(inQ); q.slerp(q3, sm((e - .45) / .52)); };
  // the pair G and T: each a little out of line (the wobble: T to the wide groove's side, G to the other)
  const shift = (p, q, x, y) => { p.add(wob.set(x, y, 0).applyQuaternion(q)); };
  let clock = null; const live = t => { if (!clock) { clock = [0]; for (let j = 0; j < 400; j++) clock.push(clock[j] + 1.15); } return t / 1.15; };
  const place = (S, t) => {
    i = 0; openL = sm(S.copy_open); const abc = clamp(S.copy_abc, 0, 1); ink.put(0, 0, 0, 0, 0, 0); const on = S.copy_live > .5 && S.copy_live < 1.5, chk = S.copy_live > 2.5, n = on ? 60 + live(t) % 320 : chk ? COPY.FIX + .5 : S.copy_n, j0 = Math.floor(n), f = n - j0, fix = on ? 0 : chk ? clamp((t % 11) / 9, 0, 1) : clamp(S.copy_fix, 0, 1), T = j0 + sm((f - .52) / .46), docked = clamp(f / .5, 0, 1), mark = S.copy_mark;
    // the finished helix, out to the right
    for (let k = -2; k < NB - 1; k++) { const j = j0 - 1 - k, s = T - j - 1; if (k < 0 && true) continue; const bad = wrongAt(j), L = lightAt(s), fade = 1 - sm((s - 36) / 6);
      at0(s, q1, p1); let fr = 0; if (fix > 0 && fix < 1 && s < 4) { const pull = sm(fix / .30) * (1 - sm((fix - .58) / .20)); fr = pull * Math.pow(1 - s / 4, 1.3); if (fr > .001) { p2.copy(site); p2.y -= 1.2 + s * .62; p2.x += .15 + .1 * s; p2.z += .2; p2.addScaledVector(AX[1], .45 * openL); p1.lerp(p2, fr); p1.z += 1.3 * Math.sin(fr * Math.PI) * .35; q2.setFromAxisAngle(ez.set(0, 0, 1), -1.45 * fr); q1.premultiply(q2); } }
      if (bad) shift(p1, q1, -.05, .01); put(bad ? 2 : right(j), p1, q1, fade, fr * .6, bad ? mark * .9 : 0, 1, L + (1 - L) * fr, 0); if (k < NI) name(3 + 2 * k, bad ? 2 : right(j), p1, q1, abc * (1 - sm(s - NI + 2)) * (1 - fr));
      at0(s, q1, p1); q1.multiply(FL); if (bad) shift(p1, q1, .15, -.02); put(tmpl(j), p1, q1, fade, fr * .5, bad ? mark * .5 : 0, 0, L, 0); if (k < NI) name(4 + 2 * k, tmpl(j), p1, q1, abc * (1 - sm(s - NI + 2))); }
    // the letter at the active site: on its way in, docked, or moving on with the rest
    { const s = T - j0 - 1, wr = wrongAt(j0) || (j0 === COPY.FIX && fix < .5 && !on), L = lightAt(s); let k = wr ? 2 : right(j0), gone = 0, shown = 1;
      if (j0 === COPY.FIX && !on && fix > 0) {   // the wrong one goes up with the strand's end, is cut off and drifts away; then the right one comes in
        const pull = sm(fix / .30) * (1 - sm((fix - .58) / .20)), cut = clamp((fix - .38) / .30, 0, 1); at0(s, q1, p1); p2.copy(site); p2.y -= .55; p2.z += .2; p2.addScaledVector(AX[1], .45 * openL); p1.lerp(p2, sm(fix / .30)); p1.z += .45 * Math.sin(sm(fix / .30) * Math.PI); q2.setFromAxisAngle(ez.set(0, 0, 1), -1.45 * sm(fix / .30)); q1.premultiply(q2);
        if (cut > 0) { p1.x -= 1.6 * cut * cut + .3 * cut; p1.y += 2.6 * cut * cut; p1.z += 7.5 * cut * cut + .4 * cut; q2.setFromAxisAngle(ex.set(.4, .8, .3).normalize(), cut * 3.5); q1.premultiply(q2); }
        put(2, p1, q1, 1 - sm((cut - .75) / .25), sm(fix / .30), .55 * sm(fix / .2) * (1 - cut), 1, 1, 0); name(1, 2, p1, q1, abc * (1 - sm((cut - .5) / .3))); const g = clamp((fix - .66) / .32, 0, 1); if (g > 0) { dock(g, j0 + .5, q1, p1); put(right(j0), p1, q1, sm(g * 5), 1 - sm((g - .8) / .2), 0, 1, L + (1 - L) * (1 - g), 0); name(1, right(j0), p1, q1, abc * sm((g - .5) / .3)); if (g < .96) put(12, p1, q1, sm(g * 5), 1, 0, 1, 1, 0); }
      } else { if (docked < 1) dock(docked, j0, q1, p1); else at0(s, q1, p1); if (wr) shift(p1, q1, -.05 * sm((docked - .8) * 5), .01); put(k, p1, q1, sm(docked * 6), 1 - sm((docked - .8) / .2), wr ? .35 * mark * docked : 0, 1, L + (1 - L) * (1 - sm(docked)), 0); name(1, k, p1, q1, abc * sm((docked - .55) / .3)); if (docked < 1) put(12, p1, q1, sm(docked * 6), 1, 0, 1, 1, 0); }
      // the ghost of the letter that belongs here
      if (S.copy_want > .01 && docked < .75) { const w = sm(S.copy_want) * (1 - sm(docked / .6)); at0(-1, q1, p1); put(right(j0), p1, q1, .96 * w, .8, .10 + .07 * Math.sin(t * 5), 1, .55, .25); name(0, right(j0), p1, q1, abc * w); }
      // the two phosphates it leaves behind drift off
      const g = clamp((f - .5) / .5, 0, 1); if (f >= .5) { outWay.getPointAt(g * .7, p2); at0(-1, q1, p1); p1.add(p2); q2.setFromAxisAngle(ex.set(.3, .5, .8).normalize(), g * 4); q1.premultiply(q2); put(12, p1, q1, 1 - sm((g - .6) / .4), 1, 0, 1, 1, 0); }
      at0(s, q1, p1); q1.multiply(FL); if (wr && !(j0 === COPY.FIX && fix > .3)) shift(p1, q1, .15 * docked, -.02 * docked); put(tmpl(j0), p1, q1, 1, .2 * (1 - docked), wr ? .3 * mark * docked : 0, 0, L, 0); name(2, tmpl(j0), p1, q1, abc); }
    // the template still to be copied, and the old helix (cut away with the enzyme's front while the proofreader is looked at: it would hang right before it)
    const tr = T - j0, off = sm(S.copy_open - 1); for (let u = 1; u < NS + NP; u++) { const v = u - tr, j = j0 + u, e = (1 - sm((v - NS - NP + 7) / 6)) * (1 - off * sm((v - 1.2) / 1.6)); along(Math.max(v, 0), q1, p1); const ss = 1 - sm((v - NS + 1) / 2); p1.z += ss * .06 * Math.sin(t * 1.1 + u * .8); p1.y += ss * .05 * Math.sin(t * .9 + u * 1.3); put(tmpl(j), p1, q1, e, ss * .55, 0, 0, 1, 0);
      if (v > NS - 1) { const w = v - NS; if (w >= 0) { along(v, q1, p1); q1.multiply(FL); put(right(j), p1, q1, e, 0, 0, 0, 1, 0); } else { along(NS, q1, p1); q1.multiply(FL); q1.slerp(OQ[0], -w); p1.lerp(OP[0], -w); put(right(j), p1, q1, 1 - off, .4, 0, 0, 1, 0); } } }
    for (let u = 0; u < NO - 1; u++) { const v = u + tr, a = Math.floor(v), g = v - a, j = j0 + NS - 1 - u; if (a + 1 >= NO) continue; q1.copy(OQ[a]).slerp(OQ[a + 1], g); p1.copy(OP[a]).lerp(OP[a + 1], g); p1.z += .06 * Math.sin(t * 1.0 + u * .7); put(right(j), p1, q1, (1 - sm((v - NO + 7) / 6)) * (1 - off), .55, 0, 0, 1, 0); }
    // free letters, adrift
    for (const d of drift) { p1.set(d.p[0] + .5 * Math.sin(t * .11 + d.f), d.p[1] + .5 * Math.sin(t * .13 + d.f * 3), d.p[2] + .4 * Math.sin(t * .09 + d.f * 5)); q1.setFromAxisAngle(d.a, d.f + t * d.w); put(d.k, p1, q1, 1, 1, 0, .6, 1, 0); put(12, p1, q1, 1, 1, 0, 1, 1, 0); }
    while (i < NN) nuc.hide(i++); nuc.done(); ink.done(abc > .01);
  };
  set.uHz.value.set(4.2, .16, .55, 0);
  // where the middle of a letter lies: s letters on from the active site, 0 the new strand, 1 the old one (while the thread rests)
  const mid = (s, old, k) => { at0(s, q1, p1); if (old) q1.multiply(FL); wob.set(-.06, k === 0 || k === 2 ? .27 : .36, 0).applyQuaternion(q1).add(p1); return an(wob.x, wob.y, wob.z); };
  const an = (x, y, z) => [G.position.x + U * x, G.position.y + U * y, U * z];
  // what a ray (in the set's own space) meets first: one of the enzyme's parts (0 the copying part, 1 the proofreader, 2 its helpers, 3 the ring): one atom in six is asked
  const EA = LK.array('atoms', 'enz'), EC = LK.array('atoms', 'enzC'), partAt = (O, D) => { let best = -1, near = 1e9; for (let i = 0; i < EC.length; i += 6) { const x = G.position.x + U * EA[4 * i] * .001, y = G.position.y + U * EA[4 * i + 1] * .001, z = U * EA[4 * i + 2] * .001, u = (x - O.x) * D.x + (y - O.y) * D.y + (z - O.z) * D.z; if (u < 0 || u > near) continue; const a = O.x + D.x * u - x, e = O.y + D.y * u - y, f = O.z + D.z * u - z; if (a * a + e * e + f * f < .0022) { near = u; best = EC[i]; } } return best < 0 ? null : { i: best < 2 ? best : best < 5 ? 2 : 3, p: [O.x + D.x * near, O.y + D.y * near, O.z + D.z * near] }; };
  return Object.assign(set, { partAt,
    params: { copy_a: 0, copy_open: 0, copy_want: 0, copy_abc: 0, copy_n: 4, copy_fix: 0, copy_live: 0, copy_mark: 1, copy_calm: 0 },
    update(S, t) { place(S, t); const w = enz.userData.u.uWho.value, c = 1 - .55 * S.copy_calm; for (let k = 0; k < 8; k++) w[k] = k === 1 ? 1 : c; const u = enz.userData.u, o = clamp(S.copy_open, 0, 2); u.uCut.value = sm(o); u.uC0.value.set(-.33, .1, 0); const e = sm(o - 1); u.uC1.value.set(-.33, .1, 0).lerp(site, e); u.uCa.value.copy(AX[0]).lerp(AX[1], e).normalize(); u.uCd.value = .55 + .45 * e; nuc.u.uThin.value = 1 - .24 * sm(o); set.lens = 1 - .5 * e; },
    anchors: { site: an(-.2, -.9, 1.2), proof: an(-1.2, 5.6, .8), ring: an(5.6, 4.6, .5), out: an(10.2, 1.7, 0), fork: an(-7.2, 5.0, 3.9), slip: an(2.4, -1.6, 1), slip0: an(-1.15, -.55, .5), want: an(-1.15, -.35, .4), stays: mid(6, 0, 2), pA: mid(3, 0, 0), pT: mid(3, 1, 3), pC: mid(4, 0, 1), pG: mid(4, 1, 2) },
    cam: { default: [8, 8, 3.1, .05, .05, 0], wide: [-14, 14, 4.4, -.1, .1, 0], site: [-20, -30, .64, -.17, -.10, 0], proof: [-42, -19, 1.0, -.17, .14, 0], out: [28, 6, 1.75, .98, -.10, 0], pairs: [0, -30, .84, .03, -.10, 0], stay: [2, -30, .92, .05, -.10, 0], ring: [74, 12, 2.5, .5, .0, 0] },
    controls: [{ key: 'run', label: 'Copying', options: [['on', 'Runs'], ['off', 'Waits']] }, { key: 'view', label: 'Look at', options: [['default', 'All of it'], ['site', 'Where it copies'], ['proof', 'Where it checks'], ['ring', 'The ring']], cam: true }],
    explore(c) { return { copy_live: c.run === 'off' ? 2 : c.view === 'proof' ? 3 : 1, copy_n: 60.5, copy_fix: 0, copy_mark: 1, copy_open: c.view === 'site' ? 1 : c.view === 'proof' ? 2 : 0, copy_abc: c.view === 'site' || c.view === 'proof' ? 1 : 0 }; },
  });
};
SETS.copy.prep = () => LK.need('atoms');
