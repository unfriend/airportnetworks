// The globe template's set: the Earth (tools/engine/e2_scene.js's globeSet, the look the airports story has; its options
// GLOBE in engine/e2_scene.js). Both as functions: a set's file is pasted before engine/e2_scene.js states GLOBE. Its
// anchors are centre and each of GLOBE.places, a place by number is 'lat_lon' (a label's or a sound's at: '35.7_139.7'),
// its views default (GLOBE.explore) and each of GLOBE.views; explore mode's View control picks among them.
SETS.earth = K => Object.assign(globeSet(K, GLOBE, 'earth'), {
  controls: [{ key: 'view', label: 'View', options: [['default', 'Whole'], ['europe', 'Europe']] }],
});
SETS.earth.prep = () => globePrep(GLOBE);   // its land drawn a step at a time in the load's steps
