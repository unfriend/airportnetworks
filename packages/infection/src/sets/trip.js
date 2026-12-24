// The way itself (trip_at: seconds along it) and its instrument: the scale you are at, and how fast time runs there. STAND-IN: nothing drawn yet.
SETS.trip = function (K) {
  const set = K.newSet('trip');
  return Object.assign(set, { params: { trip_at: 0 }, update() {}, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] },
    controls: [{ key: 'place', label: T('ctl.place'), options: Object.keys(STOPS).map(k => [k, T('ctl.' + k)]) }],
    explore: c => ({ trip_at: STOPS[c.place || 'globe'], globe_net: 1, globe_day: 40, globe_fold: c.place === 'map' ? 1 : 0, port_land: 1, hall_talk: 1, hall_you: ['nose', 'lawn', 'door', 'ride', 'nucleus'].includes(c.place) ? 1 : 0, head_open: 1, head_air: 1, virus_in: .4, cell_ride: 1, cell_acid: 1, core_copy: 1, core_net: 1 }) });
};
SETS.trip.prep = () => FX.prep();
// (on a page the middle of the picture stands clear of the panel)
SETS.trip.fit = { default: [0, 0, 0, -.16, 0, 0] };
