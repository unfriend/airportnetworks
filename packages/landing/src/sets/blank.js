// The landing's one set: nothing to show. The shared engine parts read the first set (SET_ORDER[0], GL.sets[X.scene],
// SCENES), so the landing keeps one, empty, rather than forking a part; no params, no controls, no labels.
SETS.blank = function (K) {
  const set = K.newSet('blank');
  return Object.assign(set, {
    params: { blank_a: 1 },
    update() {},
    anchors: { mid: [0, 0, 0] },
    labels: [],
    cam: { default: [0, 10, 3, 0, 0, 0] },
    controls: [],
    explore() { return {}; },
  });
};
