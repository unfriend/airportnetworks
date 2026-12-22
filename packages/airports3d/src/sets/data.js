// The numbers the story quotes, computed once from the network (AIRNET: the airports story's, pasted by build.mjs before
// this file) into AIRPORTS3D_DATA, never typed into the text; and where the sun stands (sun), which explore mode's clock
// asks. A file of sets/ that is not a set (tools/packages/AUTHORING.md, section 3): in the story a plain constant, and in
// Node src/test-data.mjs gives it AIRNET, cut from the airports story's model as the build cuts it.
const AIRPORTS3D_DATA = (() => {
  const { NET, A, bestPath, connectivity, km } = AIRNET, { deg } = NET;
  // the airports by their number of routes, in bins that double (the Hubs chapter's bars and the Hubs tab's)
  const bins = [[1, 1], [2, 2], [3, 4], [5, 8], [9, 16], [17, 32], [33, 64], [65, 128], [129, 256]].map(([lo, hi]) => ({ lo, hi, n: 0 }));
  let small = 0, big = 0, touch = 0;
  for (let i = 0; i < NET.N; i++) {
    const d = deg[i];
    if (d <= 2) small++;
    if (d >= 129) big++;
    for (const b of bins) if (d >= b.lo && d <= b.hi) b.n++;
  }
  for (let e = 0; e < NET.E; e++) if (deg[NET.eu[e]] >= 129 || deg[NET.ev[e]] >= 129) touch++;
  // the long flight, Ushuaia to Tiksi: its airports, and how far apart its ends are (km, to the nearest ten)
  const path = bestPath(A('USH'), A('IKS')).path, pathKm = Math.round(km(path[0], path[path.length - 1]) / 10) * 10;
  // the share of airport pairs still connected: with every airport open, with the 100 random ones closed, and with the 25,
  // 50, 75 and 100 most central closed
  const closed = list => { const m = new Uint8Array(NET.N); for (const i of list) m[i] = 1; return connectivity(m).pairs; };
  const rob = { base: closed([]), rnd: connectivity(NET.rndFlag).pairs, tgt: [25, 50, 75, 100].map(k => closed(NET.btwOrd.slice(0, k))) };
  // the 32 busiest airports' share of all the routes' ends (the Hubs tab)
  const top = NET.degOrd.slice(0, 32).reduce((s, i) => s + deg[i], 0) / (2 * NET.E);
  // where the sun stands over the Earth, [longitude, latitude] (degrees), on a day of the year (1 to 366) at an hour UTC (0
  // to 24), to about a quarter of a degree: the declination and the equation of time as NOAA's solar calculator works them
  // out (Spencer 1971)
  const sun = (day, hour) => {
    const g = 2 * Math.PI / 365 * (day - 1 + (hour - 12) / 24), c = Math.cos, s = Math.sin;
    const dec = 0.006918 - 0.399912 * c(g) + 0.070257 * s(g) - 0.006758 * c(2 * g) + 0.000907 * s(2 * g) - 0.002697 * c(3 * g) + 0.00148 * s(3 * g);
    const eot = 229.18 * (0.000075 + 0.001868 * c(g) - 0.032077 * s(g) - 0.014615 * c(2 * g) - 0.040849 * s(2 * g));   // (minutes)
    return [-15 * (hour - 12) - eot / 4, dec * 180 / Math.PI];
  };
  return { bins, small, big, touch: touch / NET.E, path, pathKm, rob, top, sun };
})();
if (typeof module !== 'undefined') module.exports = AIRPORTS3D_DATA;
