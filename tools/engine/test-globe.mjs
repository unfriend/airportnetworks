// The globe parts' test (tools/engine/e2_scene.js @globe-look and @globe's camera, e3_story.js @globecam, e4_explore.js
// @globe-orbit, legendHTML and the timeline's globe kind; tools/engine/SPEC.md, "The globe parts"), in Node, the parts'
// text as the builds and engine.js paste it (parts.mjs), three.js and the kit as the stories have them:
// - places: globeXYZ and globeLL turn round, globeKm (London to New York), globeOptions' defaults and a story's own;
// - the camera: globeToView and globeFromView turn round; globePose with no tilt stands over its point at its height and
//   looks at it, tilted it leans back towards the south and stays at its distance; buildCamera~4 unwraps each longitude
//   to the short way round from the one before (across the date line both ways) and 'east' goes on eastward however far,
//   in time order; globeCamAt eases between waypoints (the ends exact, the height on a log scale: the middle of 0.5 and 8
//   is 2) and holds before the first and after the last; globeSetCam turns a set's view back into a globe view;
// - a label's fade behind the globe: globeShows (1 in front, 0 behind, a fade over 3% of the radius at the edge), and
//   labelFade with the camera in the world's frame taken into the set's (a turned globe, a globe scaled by its set);
// - explore mode: orbitZoom keeps the height within GLOBE.zoom, flyTo's latitude is held off the poles;
// - legendHTML: a line a swatch, data-at for a time, data-line for a timeline line;
// - the timeline's globe events (tools/engine/timeline.mjs's norm: TL_KINDS and tlNorm as the shell runs them): a view by
//   name or an ll, not both, an ll of 3 to 5 numbers with a height over 0, way only 'east'.
// usage: node tools/engine/test-globe.mjs   (exits 1 on a failure)
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { parts } from './parts.mjs';
import { resolve } from './groups.mjs';
import { norm } from './timeline.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
const require = createRequire(import.meta.url);
const THREE = require(path.join(ROOT, 'three.min.js'));
const { makeKit } = require(path.join(ROOT, 'tools', 'engine', 'kit.js'));
const K = makeKit(THREE);
let bad = 0, checks = 0;
const ok = (c, m, more) => { checks++; if (!c) { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const J = x => JSON.stringify(x);

// ---- the parts, as a story takes them (each group's names in its order; the look's land and lakes left out: no canvas here)
const names = (g, area) => resolve('//#use @' + g, area).text.match(/^\/\/#use .+$/gm).flatMap(l => l.slice(7).trim().split(/\s+/));
const take = (area, list) => { const P = parts(area); return list.map(n => { if (!P.has(n)) throw new Error(`tools/engine/${area}.js has no part ${n}`); return P.get(n); }).join('\n'); };
const LOOK = names('globe-look', 'e2_scene').filter(n => !['GLOBE_LAND', 'globeMask', 'globeTexture', 'globeMaterial', 'atmosphereMaterial', 'globeSphere', 'globeAtmosphere', 'globeLight'].includes(n));
const text = [
  take('e2_scene', [...LOOK, 'globePose', 'applyCamera~2']),
  take('e3_story', names('globecam', 'e3_story').concat(['legendHTML'])),
  take('e4_explore', names('globe-orbit', 'e4_explore')),
].join('\n');
// (what the parts read from a story: its globe options GLOBE, the engine's GL, ST and orbit, view(), anchorOf, EXV)
const node = new Function('THREE', 'K', 'opts', `
const { clamp, smooth } = K, D2R = Math.PI / 180;
const GLOBE = globeOptions(opts);
const GL = { camera: new THREE.PerspectiveCamera(40, 1.6, 0.01, 100), world: new THREE.Group(), sets: {}, fit: 1 };
const ST = { wp: [] }, EXV = [0, 0, 3, 0, 0, 0], SETVIEWS = {};
const view = (k, n) => SETVIEWS[k + '.' + n];
const anchorOf = (set, at) => (typeof at === 'function' ? at() : GL.sets[set].point(at));
const X = { scene: 'globe' }, APP = { t: 0 };
${text}
return { GLOBE, GL, ST, SETVIEWS, globeOptions, globeXYZ, globeLL, globeKm, globeGLSL, globePose, globeToView, globeFromView, globeCam, globeSetCam,
  buildCamera, globeCamAt, storyCam, globeShows, labelFade, orbit, orbitZoom, flyTo, legendHTML };
`);
const G = node(THREE, K, {});

// ---- places
for (const [la, lo] of [[0, 0], [51.47, -0.45], [-54.8, -68.3], [71.6, 128.9], [10, 179.9], [-33.9, 151.2]]) {
  const p = G.globeXYZ(la, lo, 0.2, 2), back = G.globeLL(p);
  ok(near(Math.hypot(...p), 2.4, 1e-12) && near(back[0], la, 1e-9) && near(back[1], lo, 1e-9), `globeXYZ and globeLL turn round at ${la}, ${lo}`, J(back));
}
ok(J(G.globeXYZ(0, 90, 0, 1).map(v => Math.round(v * 1e9) / 1e9)) === J([0, 0, -1]), 'lon 90 E lies towards -z (the airports story\'s frame)');
const lj = G.globeKm(51.47, -0.45, 40.64, -73.78);
ok(lj > 5500 && lj < 5600, `London Heathrow to New York JFK about 5,550 km (${lj.toFixed(0)})`);
ok(G.GLOBE.r === 1 && G.GLOBE.atmosphere === true && J(G.GLOBE.zoom) === J([0.35, 5]) && J(G.GLOBE.explore) === J([26, -55, 3.5, 0, 0]), 'globeOptions: the airports story\'s look unsaid');
const own = G.globeOptions({ r: 2, ocean: [0, 0, 0.2], atmosphere: false });
ok(own.r === 2 && J(own.ocean) === J([0, 0, 0.2]) && own.atmosphere === false && J(own.ground) === J(G.GLOBE.ground), 'globeOptions: a story\'s own options over the defaults');
ok(G.globeGLSL(1) === '1.0' && G.globeGLSL(0.02) === '0.02' && G.globeGLSL([0.2, 0.45, 1]) === 'vec3(0.2, 0.45, 1.0)', 'globeGLSL writes numbers and colours as GLSL');

// ---- the camera
for (const c of [[26, -55, 3.5, 0, 0], [-40, 170, 0.4, 12, 30], [80, -179, 9, 0, 0]]) {
  const v = G.globeToView(c), b = G.globeFromView(v);
  ok(b.slice(0, 3).every((x, k) => near(x, c[k], 1e-12)), `globeToView and globeFromView turn round at ${J(c)}`, J(b));
}
{
  const P = G.globePose(51.5, -0.1, 0.5, 0, 0), U = G.globeXYZ(51.5, -0.1, 0, 1);
  ok(near(P.C.length(), 1.5, 1e-12) && near(P.T.distanceTo(new THREE.Vector3(...U)), 0, 1e-12), 'globePose, no tilt: 0.5 radii over London, looking at London');
  ok(near(P.C.clone().normalize().dot(new THREE.Vector3(...U)), 1, 1e-12) && P.up.y > 0, 'globePose, no tilt: straight down, north up');
  const T = G.globePose(51.5, -0.1, 0.5, 40, 0), back = G.globeLL([T.C.x, T.C.y, T.C.z]);
  ok(near(T.C.distanceTo(T.T), 0.5, 1e-12) && back[0] < 51.5 && Math.abs(back[1] + 0.1) < 1e-6, 'globePose, tilted 40 degrees: 0.5 radii from London, leaning back towards the south', J(back));
  const H = G.globePose(51.5, -0.1, 0.5, 40, 90), hb = G.globeLL([H.C.x, H.C.y, H.C.z]);
  ok(hb[1] < -0.1 && Math.abs(hb[0] - 51.5) < 3, 'globePose, heading 90: leaning back towards the west', J(hb));
  const G2 = node(THREE, K, { r: 2 }), P2 = G2.globePose(0, 0, 1, 0, 0);
  ok(near(P2.C.x, 4, 1e-12) && near(P2.T.x, 2, 1e-12), 'globePose on a globe of radius 2: heights in its radii');
}
const path_ = (wp, t) => { const s = G.ST; G.buildCamera(wp.map(w => w.slice())); return t === undefined ? s.wp.map(w => w[2]) : G.globeCamAt(t).slice(); };
const W = (t, lon, way) => [t, 10, lon, 1, 0, 0, way];
ok(J(path_([W(0, 170), W(5, -170)])) === J([170, 190]), 'buildCamera~4: 170 to -170 goes east over the date line (190)', J(path_([W(0, 170), W(5, -170)])));
ok(J(path_([W(0, -170), W(5, 170)])) === J([-170, -190]), 'buildCamera~4: -170 to 170 goes west over the date line (-190)', J(path_([W(0, -170), W(5, 170)])));
ok(J(path_([W(0, 10), W(5, 0, 'east')])) === J([10, 360]), 'buildCamera~4: \'east\' from 10 to 0 goes on eastward, round the globe (360)', J(path_([W(0, 10), W(5, 0, 'east')])));
ok(J(path_([W(0, -55), W(5, 120), W(9, -100)])) === J([-55, 120, 260]), 'buildCamera~4: each step the short way from the one before (-55, 120, then 260 not -100)', J(path_([W(0, -55), W(5, 120), W(9, -100)])));
ok(J(path_([W(5, 120), W(0, -55)])) === J([-55, 120]), 'buildCamera~4: in time order, whatever order the waypoints came in');
ok(J(path_([W(0, 0), W(5, 720)])) === J([0, 0]), 'buildCamera~4: a whole turn more is no turn');
{
  const wp = [[0, 0, 0, 0.5, 0, 0], [10, 40, 100, 8, 20, 60]];
  const a = path_(wp, -3), b = path_(wp, 0), m = path_(wp, 5), e = path_(wp, 10), z = path_(wp, 99);
  const same = (x, y) => x.every((v, k) => near(v, y[k], 1e-12));
  ok(same(a, [0, 0, 0.5, 0, 0]) && same(b, a) && same(e, [40, 100, 8, 20, 60]) && same(z, e), 'globeCamAt: the first view before and at its time, the last at and after its time', J([a, b, e, z]));
  ok(near(m[0], 20) && near(m[1], 50) && near(m[2], 2, 1e-12) && near(m[3], 10) && near(m[4], 30), 'globeCamAt: half way, eased; the height on a log scale (0.5 and 8: 2)', J(m));
  const q = path_(wp, 2.5);
  ok(q[0] > 0 && q[0] < 10 && near(q[0], 40 * K.smooth(0.25)), 'globeCamAt: eased in (smooth)', q[0]);
}
{
  G.SETVIEWS['globe.europe'] = G.globeToView([50, 10, 1.2, 0, 0]);
  const wp = [];
  G.globeSetCam(wp)(12, 'globe', 'europe', 30);
  ok(J(wp) === J([[12, 50, 40, 1.2000000000000002, 0, 0]]) || (wp[0][0] === 12 && near(wp[0][1], 50) && near(wp[0][2], 40) && near(wp[0][3], 1.2, 1e-12)), 'globeSetCam: a set\'s named view as a globe view, turned by its spin', J(wp));
}
{
  G.buildCamera([[0, 30, 20, 1, 0, 0], [10, 30, 20, 1, 0, 0]]);
  const v = G.storyCam(5);
  ok(near(v[0], 110) && near(v[1], 30) && near(v[2], 2) && J(v.slice(12, 17)) === J([30, 20, 1, 0, 0]), 'storyCam~3: the engine\'s [az, el, distance] and the globe view whole in v[12] to v[16]', J(v.slice(0, 3)));
}

// ---- a label's fade behind the globe
{
  const c = { x: 0, y: 0, z: 3.5 };
  const front = G.globeXYZ(0, -90, 0.004, 1), back = G.globeXYZ(0, 90, 0.004, 1);
  ok(G.globeShows(front, c, 1) === 1 && G.globeShows(back, c, 1) === 0, 'globeShows: a point facing the camera shows, one on the far side does not');
  // (a label's point 5% of the radius over the surface, walked round over the edge as the camera sees it: 1, then a fade
  // over 3% of the radius as the line from the camera dips into the globe, then 0)
  const S = [];
  for (let lon = -120; lon <= 30; lon += 0.25) S.push(G.globeShows(G.globeXYZ(0, lon, 0.05, 1), c, 1));
  const mid = S.filter(x => x > 0 && x < 1).length;
  if (process.env.SHOWS) console.log(S.map(x => x.toFixed(2)).join(" "));
  ok(S[0] === 1 && S[S.length - 1] === 0 && S.every((x, k) => !k || x <= S[k - 1]) && mid >= 2, `globeShows: fading as a point slips over the edge (${mid} steps of a quarter degree between 1 and 0)`);
  ok(G.globeShows(G.globeXYZ(0, 90, 0, 2), { x: 0, y: 0, z: 7 }, 2) === 0 && G.globeShows(G.globeXYZ(0, -90, 0, 2), { x: 0, y: 0, z: 7 }, 2) === 1, 'globeShows: a globe of radius 2');
  // labelFade: the camera in the world's frame, then in the set's (its group's matrix)
  const set = { group: new THREE.Group(), shows: (p, cc) => G.globeShows(p, cc, 1), point: w => (w === 'front' ? front : w === 'back' ? back : null) };
  G.GL.sets.globe = set;
  G.GL.camera.position.set(0, 0, 3.5); G.GL.camera.updateMatrixWorld(true); G.GL.world.updateMatrixWorld(true);
  const cw = G.labelFade(null).clone();
  ok(near(cw.z, 3.5, 1e-12), 'labelFade(null): the camera in the world\'s frame');
  const L = w => ({ set: 'globe', at: w });
  ok(G.labelFade(L('front'), cw) === 1 && G.labelFade(L('back'), cw) === 0, 'labelFade: London in front shows, the far side does not');
  set.group.rotation.y = Math.PI; set.group.updateMatrix();
  ok(G.labelFade(L('front'), cw) === 0 && G.labelFade(L('back'), cw) === 1, 'labelFade: the globe turned half round, the other way about');
  set.group.rotation.y = 0; set.group.scale.setScalar(2); set.group.updateMatrix();
  ok(G.labelFade(L('front'), cw) === 1 && G.labelFade(L('back'), cw) === 0, 'labelFade: a globe scaled by its set (the camera taken into its frame)');
  G.GL.world.rotation.y = Math.PI; G.GL.world.updateMatrixWorld(true); set.group.scale.setScalar(1); set.group.updateMatrix();
  const cw2 = G.labelFade(null).clone();
  ok(G.labelFade(L('front'), cw2) === 0 && G.labelFade(L('back'), cw2) === 1, 'labelFade: the world turned (a headset\'s rig), the camera taken into it');
  ok(G.labelFade({ set: 'none', at: 'x' }, cw) === 1, 'labelFade: a set with no shows (or none) leaves its label alone');
}

// ---- explore mode
{
  const o = G.orbit;
  ok(J(o.cur.slice(0, 3)) === J([35, 26, 4.5]) && o.cur[6] === 0 && o.cur[7] === 0, 'orbit~2: explore opens at GLOBE.explore', J(o.cur));
  G.orbitZoom(100);
  ok(near(o.cur[2], (1 + G.GLOBE.zoom[1]) * G.GLOBE.r, 1e-9), 'orbitZoom: no farther than GLOBE.zoom\'s far end', o.cur[2]);
  G.orbitZoom(1e-6);
  ok(near(o.cur[2], (1 + G.GLOBE.zoom[0]) * G.GLOBE.r, 1e-9), 'orbitZoom: no nearer than GLOBE.zoom\'s near end', o.cur[2]);
  G.flyTo(89, 10, 1);
  ok(o.to[1] <= 75 && o.to[1] >= -70 && near(o.to[0], 100), 'flyTo: the pole held off (latitude x 0.85, within -70 to 75), lon + 90 its turn', J(o.to.slice(0, 3)));
}

// ---- the legend
{
  const h = G.legendHTML([['#ff0000', 'Hubs', 4.8], [[0, 0.5, 1], 'Europe', 'eu']], 9);
  ok(/^<ul class="legend">/.test(h) && (h.match(/<li /g) || []).length === 2, 'legendHTML: a list of class legend, a line an item');
  ok(/data-at="4.8" data-out="9"/.test(h) && /data-line="eu"/.test(h), 'legendHTML: data-at for a time, data-line for a timeline line, data-out for all', h);
  ok(/background:#ff0000/.test(h) && /background:rgb\(0,128,255\)/.test(h), 'legendHTML: a CSS colour as it is, [r, g, b] as rgb()', h);
}

// ---- the timeline's globe events
{
  const r = norm([{ what: 'globe', t: 3, view: 'europe' }, { what: 'globe', t: 5, ll: [50, 10, 1.2] }, { what: 'globe', t: 8, ll: [50, 10, 1.2, 20, 40], way: 'east' }]);
  ok(r.bad.length === 0 && r.ev.length === 3, 'a globe event: a view by name, an ll of 3 or 5 numbers, way east', J(r.bad));
  const b = norm([{ what: 'globe', t: 3, view: 'europe', ll: [50, 10, 1] }, { what: 'globe', t: 4 }, { what: 'globe', t: 5, ll: [50, 10] },
    { what: 'globe', t: 6, ll: [50, 10, 0] }, { what: 'globe', t: 7, ll: [50, 10, 1], way: 'west' }, { what: 'globe', t: 8, ll: [50, 'x', 1] }]);
  ok(b.ev.length === 0 && b.bad.length === 6, 'globe events refused: both a view and an ll, neither, an ll of 2, a height of 0, way west, a word in the ll', J(b.ev));
}

console.log(bad ? `${checks - bad} of ${checks} checks passed, ${bad} FAILED` : `${checks} of ${checks} checks passed`);
process.exit(bad ? 1 : 0);
