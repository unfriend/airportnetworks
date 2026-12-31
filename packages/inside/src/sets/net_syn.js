// The synapse as a network (net_small.js): 44 proteins of the two nerve cells, in the frame of the gap (br_syn.js) and along its own bent line, the sending side above, the listening side below, each on its own side of the gap at every width: it grows and shrinks
// about the gap's own line.
// It comes in on the wall's picture, before the gap stands as shapes, and stays while the upper cell's cut draws back behind it.
SETS.net_small = function (K) { return netSmallSet(K, SETS.net_small.with()); };
SETS.net_small.bits = function* (K) { return yield* netSmallSet.bits(K, SETS.net_small.with()); };
SETS.net_small.with = () => {
  const mid = MODELS.arr('br_syn', 'mid'), n = mid.length / 4, S0 = mid[0], S1 = mid[4 * (n - 1)];
  // the gap's middle line at x nanometres along it, and y across it (the line of br_syn.js: along, x, y, its turn)
  const bend = (x, y, z) => { const q = Math.max(0, Math.min(n - 1.001, (x - S0) / (S1 - S0) * (n - 1))), i = Math.floor(q), f = q - i, g = k => mid[4 * i + k] * (1 - f) + mid[4 * i + 4 + k] * f, a = g(3); return [g(1) + y * Math.sin(a), g(2) + y * Math.cos(a), z]; };
  return { TRIP, net: 'synapse', fill: [.5, 3], front: 45, bend, mid: bend(5, 0, 20), world: SETS.net_small.world };
};
SETS.net_small.world = Object.assign({}, SETS.br_syn.world, { lw: [-5.35, -5.6, -7.62, -7.8] });
SETS.net_small.prep = ms => MODELS.prep('br_syn', ms);
