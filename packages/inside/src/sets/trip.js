// The way itself: its ruler and the ladder of powers of ten beside it (to come). For now a set with nothing in it, whose frame is the picture's own.
SETS.trip = function (K) { const set = K.newSet('trip'); return Object.assign(set, { params: { trip_at: 0 }, anchors: { origin: [0, 0, 0] }, labels: [], controls: [], explore: () => ({}), cam: { default: [0, 0, 3.6, 0, 0, 0] }, update() {} }); };
