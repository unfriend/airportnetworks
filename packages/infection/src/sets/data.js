// The numbers the story quotes (INF_DATA.facts), worked out from its data or taken from the paper named beside each, never typed into the text;
// src/test-data.mjs works them out again. A file of sets/ that is not a set.
//   INF_DATA.outbreak()    the story's own outbreak: from Chicago, 120 days (sets/epi.js), made once
//   INF_DATA.colours       what a colour means, the same at every scale: carry, the stowaway and whoever carries it; shut, a cut or a door that keeps it out
const INF_DATA = (() => {
  const { NET, A } = AIRNET, ORD = A('ORD'), VIE = A('VIE'); let out = null, less = null, f = null;
  const outbreak = () => out || (out = EPI.run(ORD, { days: 120 })), fewer = () => less || (less = EPI.run(ORD, { days: 160, cut: .9 }));
  const facts = () => {
    if (f) return f; const r = outbreak(), fit = EPI.fit(r), c = fewer();
    return (f = { airports: NET.N, routes: NET.E, fitKm: Math.round(100 * fit.km), fitMap: Math.round(100 * fit.d), vienna: Math.round(r.at[VIE]), later: Math.round(c.at[VIE] - r.at[VIE]),
      letters: 13588,        // the eight segments of A/California/07/2009 (H1N1), NCBI NC_026431 to NC_026438 (checked by test-data.mjs)
    });
  };
  return { from: 'ORD', to: 'VIE', ORD, VIE, outbreak, fewer, get facts() { return facts(); }, colours: { carry: '#ff4d6d', shut: '#46d9ff' } };
})();
