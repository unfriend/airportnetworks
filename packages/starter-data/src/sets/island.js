// The data template's set: the data's numbers drawn where they belong, each one pickable (dataSpots: tools/engine/SPEC.md,
// "Data and sources (S5)"). A made-up island with a column at each rain gauge (its place the data's, place), as tall as the
// gauge's rain in a month (rain) or in the year (year), every number looked up (LOOK, engine/e3_story.js) and coloured by
// how it was got (DATAK.colour: the log's cyan, read off the chart amber, the yearly sums green). Its params, all seekable:
// island_grow (the columns rising, one after another: 0 none, 1 all), island_month (the month shown, 0 to 11, easing from
// one month's numbers to the next), island_year (0 a month, 1 the year), island_src (0 plain, 1 coloured by source),
// island_sel (a gauge selected, its number, -1 none: a step param). Its anchors: centre, wet (the wettest gauge's top),
// read (the top of the first gauge read off the chart), sel (the selected gauge's top) and g0, g1 ... (each gauge's top);
// its views default (the whole island) and close. The columns' tops and middles are its spots (set.datav), so pointing at
// one in explore mode names its number and pressing it picks it on the Sources tab (@data-pane)
SETS.island = function (K) {
  const { THREE, clamp, lerp, prog } = K;
  const set = K.newSet('island');
  const n = LOOK.n('gauge'), place = LOOK.col('place'), MM = 0.0018, YR = 0.00022;
  const land = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.92, 0.06, 48), K.fade(set, new THREE.MeshStandardMaterial({ color: 0x3f6b52, roughness: 0.95 })));
  land.position.y = -0.03;
  const sea = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.12, 64), K.fade(set, new THREE.MeshBasicMaterial({ color: 0x1d4a6b, side: THREE.DoubleSide }), 0.6));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -0.055;
  set.group.add(land, sea);
  // a column a gauge, one unit tall, scaled to its number; its colour how its number was got, its glow the selection
  const geo = new THREE.BoxGeometry(0.06, 1, 0.06);
  geo.translate(0, 0.5, 0);
  const cols = [], mats = [], grey = new THREE.Color(0xd8dde6), cMonth = [], cYear = new THREE.Color(DATAK.colour(LOOK.sourceOf('year', 0)));
  for (let i = 0; i < n; i++) {
    const m = K.fade(set, new THREE.MeshStandardMaterial({ color: 0xd8dde6, emissive: 0xd8dde6, emissiveIntensity: 0.12, roughness: 0.5 }));
    const c = new THREE.Mesh(geo, m);
    c.position.set(place[2 * i], 0, place[2 * i + 1]);
    set.group.add(c); cols.push(c); mats.push(m);
    cMonth.push(new THREE.Color(DATAK.colour(LOOK.sourceOf('rain', i))));
  }
  // the numbers' spots: a column's top and its middle, each naming its number (rain and the month on show, or year)
  const spots = dataSpots(set, 'island', 2 * n), top = new Float32Array(n);
  const h = (S, i) => {
    const m = clamp(S.island_month, 0, 11), a = Math.floor(m), b = Math.min(11, a + 1), w = m - a;
    const hm = lerp(LOOK.get('rain', i, a) || 0, LOOK.get('rain', i, b) || 0, w) * MM, hy = (LOOK.get('year', i) || 0) * YR;
    return lerp(hm, hy, clamp(S.island_year, 0, 1)) * prog(S.island_grow, i / n * 0.6, i / n * 0.6 + 0.4);
  };
  const at = i => () => [place[2 * i], top[i] + 0.04, place[2 * i + 1]];
  const read = Math.max(0, [...Array(n).keys()].find(i => LOOK.sourceOf('rain', i) && LOOK.sourceOf('rain', i).how === 'read') || 0);
  const wet = STARTER_DATA_DATA.facts.wettest;
  let SEL = -1;
  const anchors = { centre: [0, 0.1, 0], wet: at(wet), read: at(read), sel: () => (SEL >= 0 && SEL < n ? at(SEL)() : [0, 0.3, 0]) };
  for (let i = 0; i < n; i++) anchors['g' + i] = at(i);
  return Object.assign(set, {
    params: { island_a: 1, island_grow: 1, island_month: 0, island_year: 0, island_src: 1, island_sel: -1 },
    update(S) {
      const yr = S.island_year > 0.5, j = yr ? -1 : Math.round(clamp(S.island_month, 0, 11)), s = clamp(S.island_src, 0, 1);
      SEL = Math.round(S.island_sel);
      for (let i = 0; i < n; i++) {
        const v = h(S, i), c = cols[i], m = mats[i], on = i === SEL;
        top[i] = v;
        c.scale.set(on ? 1.5 : 1, Math.max(0.002, v), on ? 1.5 : 1);
        c.visible = v > 0.001;
        m.color.copy(grey).lerp(yr ? cYear : cMonth[i], s);
        m.emissive.copy(m.color);
        m.emissiveIntensity = on ? 0.7 : 0.12;
        // (while the month eases from one to the next the column is a blend of the two, and its spots name the nearer
        // month: the number picked and read out is that month's, whole, never a blend the data does not hold)
        spots.put(i, yr ? 'year' : 'rain', i, j, place[2 * i], v, place[2 * i + 1], v > 0.01 ? 0.05 : 0);
        spots.put(n + i, yr ? 'year' : 'rain', i, j, place[2 * i], v / 2, place[2 * i + 1], v > 0.12 ? 0.05 : 0);
      }
    },
    datav: spots,
    anchors,
    labels: [],
    cam: { default: [25, 32, 2.7, 0, 0.12, 0], close: [40, 20, 1.8, 0, 0.18, 0] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole'], ['close', 'Close']] }],
    explore() { return { island_grow: 1, island_src: 1 }; },
  });
};
// the columns wait for the data: its deflated field (rain) is read once, at load (LOOK.ready), before the set is made
SETS.island.prep = () => LOOK.done;
