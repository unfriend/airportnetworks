// The globe template's set: the Earth (tools/engine/e2_scene.js's globeSet, the look the airports story has; its options
// GLOBE in engine/e2_scene.js). Both as functions: a set's file is pasted before engine/e2_scene.js states GLOBE. Its
// anchors are centre and each of GLOBE.places, a place by number is 'lat_lon' (a label's or a sound's at: '35.7_139.7'),
// its views default (GLOBE.explore) and each of GLOBE.views; explore mode's View control picks among them.
// A pin stands on each of the data's places, its height (in the globe's radii) and whether it shows two params, earth_pinh
// and earth_pins: explore mode's Pin height slider and Pins switch drive them (each a field of XDEF that names its param,
// engine/e4_explore.js). The story keys neither, so it plays with the defaults below: no pins (earth_pins 0), the globe
// as it was; explore mode starts from the fields' first (pins on) and the pins ease in as it opens. A param's default
// here is its value all through the story unless timeline.json keys it.
SETS.earth = K => {
  const { THREE, clamp } = K, set = globeSet(K, GLOBE, 'earth'), up = new THREE.Vector3(0, 1, 0), geo = new THREE.CylinderGeometry(0.006, 0.006, 1, 8);
  const mat = K.fade(set, new THREE.MeshBasicMaterial({ color: 0xffb43b }));
  const pins = Object.values(GLOBE.places).map(p => {
    const m = new THREE.Mesh(geo, mat), n = new THREE.Vector3(...globeXYZ(p[0], p[1], 0, 1));
    m.quaternion.setFromUnitVectors(up, n);
    set.globe.group.add(m);
    return { m, n };
  });
  return Object.assign(set, {
    params: { earth_pins: 0, earth_pinh: 0.06 },
    update(S) {
      const h = Math.max(0.001, S.earth_pinh), on = clamp(S.earth_pins, 0, 1);
      for (const { m, n } of pins) { m.visible = on > 0.01; m.scale.set(on, h, on); m.position.copy(n).multiplyScalar(1 + h / 2); }
    },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole'], ['europe', 'Europe']] }],
  });
};
SETS.earth.prep = () => globePrep(GLOBE);   // its land drawn a step at a time in the load's steps
