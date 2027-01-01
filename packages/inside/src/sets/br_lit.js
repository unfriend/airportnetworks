// Four cells lit in the cut beside the measured one (the way down the brain: src/notes/br_cell.md): of the second, the third, the fifth and the sixth layer, each with its trunk going up to the brain's skin and its tuft
// under it, the way cells filled with a dye stand out of a thick slice, so that one sees how the layers belong together. Drawn by us (models/br_lit.py), laid into the cut by the net its picture is laid by; the gold one is
// measured (br_cell.js). They grow out of their bodies as one comes near, go into the crowd's own tone as that comes forward (br_grove.js), and leave the picture by growing past its edge.
SETS.br_lit = function (K) {
  const { THREE } = K, smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, set = K.newSet('br_lit'), L = TRIP.level(set, SETS.br_lit.world), M = MODELS.meta('br_lit'), A = n => MODELS.arr('br_lit', n);
  FX.of(set).gain(1.2, .6, .8);
  // uLit: how far they have grown from their bodies, micrometres; how much they shine by themselves
  const uLit = { value: new THREE.Vector2(0, 1) }, mat = FX.solid(set, { col: '#ffffff', rough: .55, wrap: .45, thin: .4, near: 1, uniforms: { uLit }, head: BR.LINE + '#ifdef attribute\nattribute float aFar;\n' + BR.crown() + '#endif\nuniform highp vec2 uLit; varying float vT;', move: 'p = under_(p); ' + BR.THICK('0.85', 'smoothstep(0.0, 160.0, uLit.x - aFar) * smoothstep(0.16, 0.42, r_ / w_)', M.thick) + ' vT = thin_; vCol.rgb = aC.rgb * aC.rgb;', body: 'm.emi += m.col * (0.85 * uLit.y); m.col *= mix(0.6, 1.0, vT); m.emi *= mix(0.72, 1.0, vT);' });
  // (aFar: how far each corner is from its own cell's body, so that a cell grows out of it; from afar every second point will do)
  const g = /*cut*/ BR.lines(THREE, { p: A('p'), r: A('r'), n: A('n'), s: A('s'), c: A('c'), step: M.step, most: M.thick });   // (a branch comes when it is wide enough to be seen, the thickest first: drawn at one least width from afar, all of them made a snowflake of each cell)
  { const of = A('w'), n = A('n'), s = A('s'), P = g.attributes.position.array, far = new Float32Array(P.length / 3), at = []; for (let i = 0, k = 0; i < n.length; i++) { const v = 3 * (k + s[i] * (n[i] >> 1)); if (at[of[i]] === undefined) at[of[i]] = [P[v], P[v + 1], P[v + 2]]; const b = at[of[i]]; for (const e = k + n[i] * s[i]; k < e; k++) far[k] = Math.hypot(P[3 * k] - b[0], P[3 * k + 1] - b[1], P[3 * k + 2] - b[2]); } g.setAttribute('aFar', new THREE.BufferAttribute(far, 1)); }
  const all = [2, 1].map((every, i) => { const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new THREE.BufferAttribute(g.userData.pick(() => every), 1)); const m = new THREE.Mesh(q, mat); m.frustumCulled = false; m.visible = false; m.name = 'lit cells' + ['', ', from nearer'][i]; L.g.add(m); return m; });
  BR.free(THREE, set.group); return Object.assign(set, {
    mood: { top: '#2a1b19', low: '#0e0908', pool: '#65443a', size: 1.0 }, params: {},
    update(S) { if (!L.put(S)) return; const lw = L.lw; all[0].visible = lw > -2.86; all[1].visible = !all[0].visible; uLit.value.set(2700 * smooth(-2.32, -2.62, lw), 1 - .75 * smooth(-3.05, -3.6, lw)); },
  });
};
SETS.br_lit.world = { unit: 1e-6, at: [0, 0, 0], q: BR.q, lw: [-2.3, -2.34, -3.86, -3.9] };
SETS.br_lit.prep = ms => MODELS.prep('br_lit', ms);
