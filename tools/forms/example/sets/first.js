// The set that draws the first model (tools/forms/README.md, "A first model"): data/first.bin's cell and protein side by side, each to a scale of
// its own, to copy into packages/<key>/src/sets/ of a story on the film layer (tools/engine/SPEC.md, "What a new film story writes").
SETS.first = function (K) {
  const { THREE } = K, set = K.newSet('first'), M = MODELS.meta('first');
  FX.of(set).gain(1, 1, 1);
  // a mesh of the file with its middle at x, fitted to 1.1 across; its last number: which level (0 the finest; the others for copies further off)
  const stand = (name, x, look) => {
    const geo = MODELS.geo('first', name, 0), at = new THREE.Group(), mesh = new THREE.Mesh(geo, FX.solid(set, { geo, ...look })), s = geo.boundingSphere;
    mesh.position.copy(s.center).negate(); at.scale.setScalar(.55 / s.radius); at.position.set(x, 0, 0); at.add(mesh); set.group.add(at); return at;
  };
  const cell = stand('cell', -.65, { coat: .25, wrap: .3 }), protein = stand('protein', .65, { rough: .5 });
  return Object.assign(set, {
    mood: { top: '#101624', low: '#07080c', pool: '#2d3a55', size: .9 },
    params: { first_turn: 1 },
    update(S, t) { cell.rotation.set(.9, .25 * t * S.first_turn, 0); protein.rotation.y = .25 * t * S.first_turn; },
    anchors: { cell: [-.65, .7, 0], protein: [.65, .7, 0] },
    labels: [{ text: () => ['a red blood cell', M.cell.across.toFixed(1) + ' micrometres across'], at: 'cell' }, { text: () => ['a protein', M.protein.atoms + ' atoms'], at: 'protein' }],
    cam: { default: [20, 14, 3.6, 0, 0, 0] }, controls: [], explore() { return {}; },
  });
};
SETS.first.prep = () => MODELS.prep('first');
