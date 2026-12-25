// The numbers the story quotes and shows (TRIAL), every one looked up in the trial's data as the story Holding on to nitrogen has it (SOIL_DATA and SDATA, packages/soil/src/sets/): nothing
// scientific is worked out here (rounding, and evening out between two dates for the looks, are all). A helpers file, not a set. Its test: src/test-data.mjs.
//   TRIAL.facts                  what the panel says
//   TRIAL.DAYS                   the five sampling days (1, 15, 24, 53, 70); TRIAL.HEIGHT the crop's height on them, metres (after the growth stages: ours, not measured)
//   TRIAL.green(line, fert, day) how green the leaves are (SPAD): the group means of days 1, 15 and 24 and, for day 70, the slides'; between them evened out (day 53 has no reading)
//   TRIAL.no3(line, fert, day)   nitrate nitrogen, mg a kg of dry soil: the group mean of the nearest of the five days
//   TRIAL.kinds                  the common kinds among the cloud's lights: { fert: Uint8Array (1: answers the fertiliser), line: [the two] }
const TRIAL = (() => {
  const D = SOIL_DATA, S = SDATA, C = D.common, M = D.meta, DAYS = D.design.times.map(t => t.day), HEIGHT = [.40, .60, .80, .92, .92], T70 = 4, r = (v, n) => v.toFixed(n);
  const fed = 1, test = S.lineTest('no3', fed, 2), jar = D.figs.n2o.peaks[0][fed], n2o = S.lineTest('n2o', fed, -1), spad = [0, 1].map(l => [0, 1, 2].map(f => [0, 1, 2].map(t => S.meta('chl', l, f, t).mean).concat(S.chl70(f, l).v)));
  const at = (X, V, d) => { let i = 0; while (i < X.length - 2 && d > X[i + 1]) i++; const u = Math.min(1, Math.max(0, (d - X[i]) / (X[i + 1] - X[i]))); return V[i] + (V[i + 1] - V[i]) * u; }, X4 = [DAYS[0], DAYS[1], DAYS[2], DAYS[T70]];
  const facts = {
    plots: D.design.plots, samples: D.src.samples, dates: DAYS.length, green: [Math.round(S.chl70(0, 0).v), Math.round(S.chl70(0, 1).v)], no3: [r(test[0], 0), r(test[1], 0)], no3p: r(test[2], 3), jar: [r(jar[0], 1), r(jar[1], 1)], n2o: [r(n2o[0], 2), r(n2o[1], 2)], n2op: r(n2o[2], 2),
    kinds: D.src.kinds, kindsRound: Math.round(D.src.kinds / 1e4) * 1e4, drawn: D.cloud.n, common: C.n, byFert: C.diff.fert, byLine: C.diff.line, nodes: D.net.n, links: D.net.links, nullLinks: D.net.null.links,
    lineR2: Math.max(...D.net.mods.filter(m => m.n >= 100).map(m => m.r2.line)), kgN: D.design.ferts[1].kgN,
  };
  const flags = S.common.flags, fert = new Uint8Array(C.n), line = []; for (let i = 0; i < C.n; i++) { fert[i] = flags[i] & 1; if (flags[i] & 4) line.push(i); }
  return { facts, DAYS, HEIGHT, height: d => at(DAYS, HEIGHT, d), green: (l, f, d) => at(X4, spad[l][f], d), no3: (l, f, d) => { let b = 0; DAYS.forEach((x, i) => { if (Math.abs(x - d) < Math.abs(DAYS[b] - d)) b = i; }); return S.meta('no3', l, f, b).mean; }, jar, kinds: { fert, line } };
})();
