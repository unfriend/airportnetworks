// The way into the nose (src/SPEC.md, section 9): the flu story's (packages/infection), from the cut head to the soft palate, one cell of its carpet, and there to one of two ends: a virus at the cell's
// door, or the nucleus. Its frame is the flu story's own about its SITE: the plinth turns until the person's left side faces us.
{
  const UM = 1e-6, NM = 1e-9;
  // the grain of pollen nearest to the middle, as it drifts by (thousandths of a millimetre in the lawn's own frame), or null while none is near
  let grain = null; const LANE = 720, drift = (m, i) => { const x = m.geometry.attributes.iPos.array[4 * i] + m.material.uniforms.uFlow.value + LANE / 2; return x - LANE * Math.floor(x / LANE) - LANE / 2; };
  function pollenAt(set, v) {
    const held = grain && Math.abs(drift(...grain)) < 46; if (!held) { let least = 34; grain = null; for (const k of ['hazel0', 'alder1']) { const m = set.group.getObjectByName(k); if (m) for (let i = 0; i < m.geometry.attributes.iPos.count; i++) { const d = Math.abs(drift(m, i)); if (d < least) { least = d; grain = [m, i]; } } } }
    if (!grain) return null; const [m, i] = grain, p = m.geometry.attributes.iPos.array; m.updateWorldMatrix(true, false); return v.set(drift(m, i), p[4 * i + 1] + 14, p[4 * i + 2]).applyMatrix4(m.matrixWorld);
  }
  WAYS.nose = {
    hand: -.6, opens: 'head', turn: -90, face: 90, clear: -.6,
    keys: [[-.62, [-.045, -.012, 0], 3], [-1.02, [-.035, -.012, 0], 3], [-1.36, [-.024, .002, 0], 5], [-1.9, [-.004, .002, 0], 8], [-2.5, [0, .0004, 0], 12], [-3.9, [0, 0, 0], 25], [-4.4, [0, 5 * UM, 0], 25], [-4.68, [0, 6 * UM, 0], 23]],
    forks: {
      virus: { from: -4.45, keys: [[-4.7, [0, 5 * UM, 0], 23], [-5.6, [0, .4 * UM, 0], 16], [-6.6, [6 * NM, 80 * NM, 0], 12], [-7.1, [12 * NM, 72 * NM, 0], 10]] },
      nucleus: { from: -4.6, keys: [[-4.95, [0, -6 * UM, -1 * UM], 17], [-5.4, [1.1 * UM, -13.6 * UM, -3.1 * UM], 11], [-5.8, [1.35 * UM, -14.9 * UM, -3.4 * UM], 9], [-6.15, [1.45 * UM, -14.1 * UM, -2.95 * UM], 2], [-6.5, [1.5 * UM, -13.35 * UM, -2.65 * UM], -10], [-6.85, [1.5 * UM, -13.2 * UM, -2.6 * UM], -20]] },
    },
    marks: [['head', .23], ['nose', .05], ['aircell', 1.8e-5], ['hair', 7 * UM], ['virus', 1.2e-7], ['hook', 1.35e-8]],
    cards: [[-1.0, 'nose.inside'], [-2.35, 'nose.lining'], [-3.8, 'nose.carpet'], [-6.2, 'nose.virus', 'virus'], [-5.05, 'nose.nucleus', 'nucleus'], [-6.4, 'nose.gate', 'nucleus']],
    // (names on the things themselves, in the picture as it stands at the stop: sets/tags.js; the grain of pollen drifts with the slime: where it is by now, as sets/carpet.js of the flu story carries it)
    tags: {
      palate: [['', [-.202, .434, -.023], 'fold', 1], ['', [.571, -.143, .02], 'palate', 1, -.2]],
      lining: [['', [-.234, -.431, -.132], 'glands', -1, -.12], ['', [.34, -.64, -.198], 'vessel', 1, -.12]],
      carpet: [['carpet', pollenAt, 'pollen', 1, .1], ['', [.005, 0, -.056], 'hairs', 1, .12]],
      virus: [['', [.271, -.071, .416], 'hook', 1, -.1], ['', [-.961, -.577, -1.762], 'sugar', -1, -.1]],
      nucleus: [['', [.122, -.483, .191], 'nucleus', 1, .1], ['', [.292, .451, .638], 'power', 1]],
      gate: [['', [.365, .167, .202], 'gate', 1, .25], ['', [1.222, .07, -.296], 'skin', 1, -.2]],
    },
    stops: { palate: -1.3, lining: -3.1, carpet: -4.5, 'virus/virus': -7.1, 'nucleus/nucleus': -5.3, 'nucleus/gate': -6.85 },
  };
}
