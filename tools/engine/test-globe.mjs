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
// - with no waypoint at all globeCamAt gives explore's first view (a story with no globe event);
// - explore mode: orbitZoom keeps the height within GLOBE.zoom, flyTo's latitude is held off the poles (GLOBE.flyLat),
//   orbitStep writes into orbit.cur, orbitDrag keeps the latitude within GLOBE.maxLat;
// - globeSet (the whole look with a land mask handed in: no canvas here): its anchors, places' heights (placeH), point(at),
//   views, shows, its sphere and glow faded with the set; label() on its point by number or a place by name, faded by
//   labelFade through the engine's own anchorOf;
// - the globe template (tools/packages/template-globe) copied to a made-up package and built by its own build (the whole
//   program compiles; --check; its needs refused below 350, the floor since T1's words parts (338 F3's standard parts, 341 F4's controls); the panel's legend lines
//   and the timeline check);
// - legendHTML: a line a swatch, data-at for a time, data-line for a timeline line;
// - the timeline's globe events (tools/engine/timeline.mjs's norm: TL_KINDS and tlNorm as the shell runs them): a view by
//   name or an ll, not both, an ll of 3 to 5 numbers with a height over 0, way only 'east'.
// usage: node tools/engine/test-globe.mjs   (exits 1 on a failure)
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { parts } from './parts.mjs';
import { resolve } from './groups.mjs';
import fs from 'fs';
import os from 'os';
import { spawnSync } from 'child_process';
import { norm, storyFaults, extract } from './timeline.mjs';
import { compiles } from './story.mjs';
import { loadThree, threeRev } from '../lib/three.mjs';   // (three.js stage 1: THREE_REV picks the copy, three-compat.js applied)
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
const require = createRequire(import.meta.url);
const THREE = loadThree(null, threeRev(), ROOT);
const { makeKit } = require(path.join(ROOT, 'tools', 'engine', 'kit.js'));
const K = makeKit(THREE);
let bad = 0, checks = 0;
const ok = (c, m, more) => { checks++; if (!c) { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const J = x => JSON.stringify(x);

// ---- the parts, as a story takes them (each group's names in its order; the whole look and globeSet: the land's mask is
// handed in, as globePrep leaves it on the options, so no canvas is asked for)
const names = (g, area) => resolve('//#use @' + g, area).text.match(/^\/\/#use .+$/gm).flatMap(l => l.slice(7).trim().split(/\s+/));
const take = (area, list) => { const P = parts(area); return list.map(n => { if (!P.has(n)) throw new Error(`tools/engine/${area}.js has no part ${n}`); return P.get(n); }).join('\n'); };
const LOOK = names('globe-look', 'e2_scene');
const text = [
  take('e2_scene', [...LOOK, 'globeSet', 'globePose', 'applyCamera~2']),
  take('e3_story', ['anchorOf', 'label'].concat(names('globecam', 'e3_story'), ['legendHTML'])),
  take('e4_explore', names('globe-orbit', 'e4_explore')),
].join('\n');
// (what the parts read from a story: its globe options GLOBE, the engine's GL, ST and orbit, view(), EXV; label's labelEl)
const node = new Function('THREE', 'K', 'opts', `
const { clamp, smooth } = K, D2R = Math.PI / 180;
const GLOBE = globeOptions(opts);
const GL = { camera: new THREE.PerspectiveCamera(40, 1.6, 0.01, 100), world: new THREE.Group(), sets: {}, fit: 1 };
const ST = { wp: [], labels: [] }, EXV = [0, 0, 3, 0, 0, 0], SETVIEWS = {};
const view = (k, n) => SETVIEWS[k + '.' + n];
const labelEl = (html, cls) => ({ html, cls });
const X = { scene: 'globe' }, APP = { t: 0 };
${text}
return { GLOBE, GL, ST, SETVIEWS, globeOptions, globeXYZ, globeLL, globeKm, globeGLSL, globeRings, globePose, globeToView, globeFromView, globeCam, globeSetCam,
  buildCamera, globeCamAt, storyCam, globeShows, labelFade, label, anchorOf, globeSet, orbit, orbitZoom, orbitStep, orbitDrag, flyTo, legendHTML, GLOBE_LAND, GLOBE_LAKES };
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
  // labelFade: the camera in the world's frame, then in the set's (its group's matrix); the labels made by the shared label
  // on the set's points, so the engine's anchorOf finds them (a point is resolved to its place when the label is made)
  const set = { group: new THREE.Group(), anchors: { centre: [0, 0, 0] }, labels: [], shows: (p, cc) => G.globeShows(p, cc, 1), point: w => (w === 'front' ? front : w === 'back' ? back : null) };
  G.GL.sets.globe = set;
  G.GL.camera.position.set(0, 0, 3.5); G.GL.camera.updateMatrixWorld(true); G.GL.world.updateMatrixWorld(true);
  const cw = G.labelFade(null).clone();
  ok(near(cw.z, 3.5, 1e-12), 'labelFade(null): the camera in the world\'s frame');
  const made = {};
  for (const w of ['front', 'back']) { G.label('globe', w, '<b>' + w + '</b>', 0, 9); made[w] = G.ST.labels[G.ST.labels.length - 1]; }
  ok(made.front.at === front && made.back.at === back && J(G.anchorOf('globe', made.front.at)) === J(front), 'label: a set\'s point (not an anchor) stored as its place, which anchorOf gives back', J(made.front.at));
  const L = w => made[w];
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
  const cur = o.cur, from = o.from.slice();
  G.orbitStep(o.t0 + 0.5 * o.dur * 1000);
  ok(o.cur === cur && o.cur[1] > Math.min(from[1], o.to[1]) && o.cur[1] < Math.max(from[1], o.to[1]), 'orbitStep: half way, written into orbit.cur (no new array)', J(o.cur.slice(0, 3)));
  G.orbitStep(o.t0 + 2 * o.dur * 1000);
  ok(o.to === null && o.cur === cur && near(o.cur[1], 75) && near(o.cur[2], 2), 'orbitStep: there at the end, the glide done', J(o.cur.slice(0, 3)));
  G.orbitDrag(0, 1e6);
  ok(o.cur[1] === 80, 'orbitDrag: the latitude held within GLOBE.maxLat (80 unsaid)', o.cur[1]);
  const G3 = node(THREE, K, { flyLat: [1, -90, 90], maxLat: 60, dragSpeed: [1, 0, 1] });
  G3.flyTo(89, 10, 1);
  ok(near(G3.orbit.to[1], 89), 'flyTo: a story\'s own GLOBE.flyLat (the latitude as it is)', G3.orbit.to[1]);
  G3.orbit.to = null; G3.orbit.cur[0] = 0; G3.orbit.cur[2] = 2;
  G3.orbitDrag(10, 1e6);
  ok(G3.orbit.cur[1] === 60 && near(G3.orbit.cur[0], -10), 'orbitDrag: a story\'s own GLOBE.maxLat and dragSpeed (a degree a pixel at height 1)', J(G3.orbit.cur.slice(0, 2)));
}
// ---- no waypoint at all: explore's first view
{
  const G4 = node(THREE, K, { explore: [12, 34, 1.5, 5, 6] });
  G4.buildCamera([]);
  ok(J(G4.globeCamAt(3)) === J([12, 34, 1.5, 5, 6]) && J(G4.storyCam(3).slice(12, 17)) === J([12, 34, 1.5, 5, 6]), 'globeCamAt with no waypoint: GLOBE.explore (no throw)', J(G4.globeCamAt(3)));
}
// ---- globeSet: the Earth as a set, the whole look (the land's mask handed in, as globePrep leaves it)
{
  ok(G.globeRings(G.GLOBE_LAND).length > 100 && G.globeRings(G.GLOBE_LAKES).length > 10, 'GLOBE_LAND and GLOBE_LAKES read as rings', G.globeRings(G.GLOBE_LAND).length);
  const W = 64, mask = { stage: 'done', W, mask: new Uint8Array(W * W / 2) };
  const G5 = node(THREE, K, { r: 2, mask, explore: [30, 10, 2.2, 0, 0], views: { europe: [50, 12, 0.9] }, places: { vienna: [48.2, 16.4], low: [0, 0, 0], high: [0, 90, 0.5] } });
  G5.GL.sets.earth = G5.globeSet(K, G5.GLOBE, 'earth');
  const s = G5.GL.sets.earth, nr = p => Math.hypot(...p);
  ok(s.key === 'earth' || s.name === 'earth' || s.group, 'globeSet: a set made (K.newSet)');
  ok(J(Object.keys(s.anchors)) === J(['centre', 'vienna', 'low', 'high']) && near(nr(s.anchors.vienna), 2 * 1.004, 1e-9), 'globeSet: anchors centre and each place, a place with no height at placeH (0.004 radii) over the surface', J(Object.keys(s.anchors)));
  ok(near(nr(s.anchors.low), 2, 1e-12) && near(nr(s.anchors.high), 3, 1e-12), 'globeSet: a place\'s own height, 0 kept as 0', nr(s.anchors.low));
  const tk = s.point('35.7_139.7'), back = G5.globeLL(tk);
  ok(near(back[0], 35.7, 1e-9) && near(back[1], 139.7, 1e-9) && s.point('LHR') === null, 'globeSet: point(\'lat_lon\') a place by number, anything else none', J(back));
  ok(J(Object.keys(s.cam)) === J(['default', 'europe']) && J(s.cam.default) === J(G5.globeToView([30, 10, 2.2])) && J(s.cam.europe) === J(G5.globeToView([50, 12, 0.9])), 'globeSet: views default (explore) and each of GLOBE.views', J(s.cam));
  ok(s.keepClear === true && s.globe.sphere && s.globe.atmMat && s.mats.length === 2 && s.mats.every(m => /gl_FragColor\.a \*= uSetA/.test(m.fragmentShader)), 'globeSet: the sphere and the glow, both faded with the set', s.mats && s.mats.length);
  ok(s.shows(s.anchors.vienna, { x: 0, y: 0, z: 0 }) !== undefined && s.shows(G5.globeXYZ(0, -90, 0.004, 2), { x: 0, y: 0, z: 7 }) === 1, 'globeSet: shows (globeShows at its radius)');
  const none = node(THREE, K, { mask, atmosphere: false });
  ok(none.globeSet(K, none.GLOBE).globe.atmMat === null, 'globeSet: atmosphere false, no glow');
  // a label on Vienna by name and one on Tokyo by number, through label and labelFade as a story makes them
  G5.label('earth', 'vienna', '<b>Vienna</b>', 0, 9); G5.label('earth', '35.7_139.7', '<b>Tokyo</b>', 0, 9);
  const [lv, lt] = G5.ST.labels;
  ok(lv.at === 'vienna' && Array.isArray(lt.at) && near(G5.globeLL(lt.at)[1], 139.7, 1e-9), 'label: an anchor kept by name, a point by number taken as its place', J([lv.at, lt.at]));
  G5.GL.camera.position.copy(new THREE.Vector3(...G5.globeXYZ(48.2, 16.4, 3, 2))); G5.GL.camera.updateMatrixWorld(true); G5.GL.world.updateMatrixWorld(true);
  s.group.updateMatrix();
  const c = G5.labelFade(null).clone();
  ok(G5.labelFade(lv, c) === 1 && G5.labelFade(lt, c) < 1, 'labelFade: over Vienna, Vienna shows and Tokyo is turning away behind the globe', G5.labelFade(lt, c));
  s.group.rotation.y = Math.PI; s.group.updateMatrix();
  ok(G5.labelFade(lv, c) === 0, 'labelFade: the set turned half round (its matrix changed: inverted again), Vienna behind', G5.labelFade(lv, c));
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

// ---- the timeline check: a legend's line named by a string is a panel line (legendHTML writes its data-line)
{
  const d = ev => ({ v: 1, chapters: [{ key: 'a', name: 'A', a: 0, b: 10 }], ev });
  const T = "const h = legendHTML([[CYAN, 'Hubs', 'leg.hubs'], ['#fff', 'More', 4]]);";
  ok(storyFaults(d([{ what: 'line', t: 2, line: 'leg.hubs' }]), T).out.length === 0, 'storyFaults: a legend item\'s line name is a panel line');
  ok(storyFaults(d([{ what: 'line', t: 2, line: 'leg.hbus' }]), T + " const x = 'leg.hbus';").out.length === 1, 'storyFaults: a mistyped line name is still reported in a story that uses legendHTML');
  ok(storyFaults(d([{ what: 'line', t: 2, line: 'leg.x' }]), "legendHTML(ITEMS); const q = 'leg.x';").out.length === 0, 'storyFaults: a legend of items made elsewhere: a quoted word may be its line');
}

// ---- the globe template (tools/packages/template-globe), as an author copies it, built by its own build
{
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'globe-test-')), pkg = path.join(TMP, 'packages', 'gtpl'), src = path.join(pkg, 'src');
  fs.mkdirSync(src, { recursive: true });
  fs.cpSync(path.join(ROOT, 'tools', 'packages', 'template-globe'), src, { recursive: true });
  // (the whole program, no engine: the proof against engine.js is a real story's --check; needs as the globe parts')
  fs.writeFileSync(path.join(pkg, 'story.json'), JSON.stringify({ key: 'gtpl', api: 1, version: '0.1.0', title: 'Globe template', kick: 'Test', col: '#8fd3ff', desc: 'The globe template, built.', authors: 'x', list: 'hidden', needs: 320 }, null, 2) + '\n');
  const run = (...a) => { const r = spawnSync(process.execPath, [path.join(src, 'build.mjs'), ...a, '--root', ROOT], { cwd: ROOT, encoding: 'utf8' }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; };
  let r = run();
  ok(r.code === 0 && /wrote packages\/gtpl\/main\.js/.test(r.out) && /shape, v 1\)/.test(r.out), 'the globe template builds as a made-up package (main.js, its shape recorded)', r.out);
  r = run('--check');
  ok(r.code === 0, 'the globe template: --check passes', r.out);
  const main = fs.existsSync(path.join(pkg, 'main.js')) ? fs.readFileSync(path.join(pkg, 'main.js'), 'utf8') : '';
  ok(compiles(main) === null, 'the globe template: the whole program compiles', compiles(main));
  // (F4: its set makes the pins, the toggle and slider's param, around globeSet's set)
  ok(/SETS\.earth = K => \{[^]*?\bset = globeSet\(K, GLOBE, 'earth'\)/.test(main) && /^function globeSet\(/m.test(main) && /^function labelFade\(/m.test(main) && /^function legendHTML\(/m.test(main) && /^const GLOBE_LAND = /m.test(main), 'the globe template: its set, globeSet, labelFade, legendHTML and the land in the program');
  // (its timeline as data since 7 December 2026: timeline.json pasted as TIMELINE, the labels two of its events, the
  // legend's lines named by the data)
  const TL = extract(main), labs = TL ? TL.ev.filter(e => e.what === 'label').map(e => e.at).join(' ') : '';
  // (T1: the legend's words and the labels' the story's words, T('<key>') and {<key>}, src/text.json pasted as TEXT)
  const TX = /^const TEXT = (\{.*\});$/m.exec(main), tx = TX ? JSON.parse(TX[1]) : null;
  ok(labs === 'vienna 35.7_139.7' && /legendHTML\(\[\[CYAN, T\('places\.vienna'\), 'places\.vienna'\], \[AMBER, T\('places\.tokyo'\), 'places\.tokyo'\]\]\)/.test(main)
    && TL.ev.filter(e => e.what === 'label').map(e => e.html).join(' ') === '{lbl.vienna} {lbl.tokyo}' && tx && tx.strings['lbl.vienna'].en === '<b>Vienna</b>'
    && TL.ev.some(e => e.what === 'line' && e.line === 'places.tokyo') && /^ {2}tlRun\(wp, cam, /m.test(main), 'the globe template: its labels on a place by name and by number and its legend, timed as data (TIMELINE, tlRun), their words the story\'s (TEXT)', labs);
  const sj = path.join(pkg, 'story.json'), j = JSON.parse(fs.readFileSync(sj, 'utf8'));
  fs.writeFileSync(sj, JSON.stringify(Object.assign(j, { needs: 319, engine: 1 })) + '\n');
  run(); r = run('--check');
  ok(r.code === 1 && /needs is 319/.test(r.out), 'the globe template put together when it opens with needs 319: refused (the globe parts are 320\'s)', r.out.slice(0, 300));
  // (since 7 December 2026 the template also takes the one-line settings' parts, STRIP_FIT, DEF_MORE and MORPH, which are
  // 321's: CLEAN_PARTS in tools/engine/story.mjs; so 320 is refused too)
  fs.writeFileSync(sj, JSON.stringify(Object.assign(j, { needs: 320, engine: 1 })) + '\n');
  run(); r = run('--check');
  ok(r.code === 1 && /needs is 320/.test(r.out) && /STRIP_FIT/.test(r.out), 'the globe template put together when it opens with needs 320: refused (the settings\' parts are 321\'s)', r.out.slice(0, 300));
  // (F3, 8 December 2026: the template's plumbing is the standard story and explore mode's parts, 338's: STD_PARTS; so
  // 337 is refused too, and 338 is the floor)
  fs.writeFileSync(sj, JSON.stringify(Object.assign(j, { needs: 337, engine: 1 })) + '\n');
  run(); r = run('--check');
  ok(r.code === 1 && /needs is 337/.test(r.out) && /buildExplore/.test(r.out) && !/STRIP_FIT/.test(r.out), 'the globe template put together when it opens with needs 337: refused (the standard parts are 338\'s)', r.out.slice(0, 300));
  // (F4, 8 December 2026: its controls described once in XDEF, NUM, TOGGLE, xParams ..., 341's: CTL_PARTS; so 338 is
  // refused too, naming those parts and no standard part, and 341 is the floor)
  fs.writeFileSync(sj, JSON.stringify(Object.assign(j, { needs: 338, engine: 1 })) + '\n');
  run(); r = run('--check');
  ok(r.code === 1 && /needs is 338/.test(r.out) && /\bNUM\b/.test(r.out) && /xParams/.test(r.out) && !/buildExplore/.test(r.out), 'the globe template put together when it opens with needs 338: refused (the controls\' parts are 341\'s)', r.out.slice(0, 300));
  // (T1, 9 December 2026: its words as data, LANGS, T, setLang ..., 350's: LANG_PARTS; so 341 is refused too, naming those
  // parts and no control's part, and 350 is the floor)
  fs.writeFileSync(sj, JSON.stringify(Object.assign(j, { needs: 341, engine: 1 })) + '\n');
  run(); r = run('--check');
  ok(r.code === 1 && /needs is 341/.test(r.out) && /\bLANGS\b/.test(r.out) && /setLang/.test(r.out) && !/\bxParams\b/.test(r.out), 'the globe template put together when it opens with needs 341: refused (the words\' parts are 350\'s)', r.out.slice(0, 300));
  fs.writeFileSync(sj, JSON.stringify(Object.assign(j, { needs: 350, engine: 1 })) + '\n');
  run(); r = run('--check');
  ok(r.code === 0, 'the globe template put together when it opens with needs 350: taken (the floor itself)', r.out.slice(0, 300));
  if (!process.argv.includes('--keep')) fs.rmSync(TMP, { recursive: true, force: true }); else console.log('kept ' + TMP);
}

console.log(bad ? `${checks - bad} of ${checks} checks passed, ${bad} FAILED` : `${checks} of ${checks} checks passed`);
process.exit(bad ? 1 : 0);
