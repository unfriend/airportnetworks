// Does a refactor change what the stories' headset code does? Drives each story's headset code by hand in two copies of
// the app and compares the recorded state, value by value. Written for step 1b of the packages plan and extended for the
// independence plan (slice S1: the proof every later slice rests on); a real headset is still the only test of
// controllers, comfort and sessions.
// What it drives, in each copy (a pretend session object; controllers aimed by setting their matrices):
// - after the story has loaded, explore mode has opened and its sets have finished building (GL.jobPend, the cards'
//   queue is not waited for), the page's frame loop is stopped and 30 frames run by hand on a fixed clock, so both copies start alike;
// - xrEnterScene with the state the stories' 'enter' and 'end' listeners put back made dirty first (XRF, XRR and its
//   seen list, XR.lifeOff, lifeTo and lifeAt, XR.room, pf and pt: a first pretend session starts clean, where every reset
//   is a no-op) and recorded straight after (enterOwn), each value no listener touched then put back; the head seated where the smoke test's first pretend headset sits (XR_SEATS[0]: x 1.8, z 1.8, 1.6 m
//   up, turned 37 degrees; --origin: at the origin, as before), xrRecenter, 8 xrPlace frames (place), the head moved
//   0.6 m toward the scene's middle and 8 more (place2: the cap is fitted to where the scene was placed, not to the head);
// - the ray in nine directions (the hover, the ray's length, the dot, its size and turn: dq), one aim at the first thing
//   the story picks (a sweep round the scene's middle), labels and the tip; a trigger press and release at the middle;
//   three grip-and-carry runs; a panel grip; Recenter;
// - (S2) the tip across its 100 ms rule on the fixed clock: away, back on the first pick, a second pick at once, the first
//   again, a frame each (tipRun: the tip's id, time, words, set, point and its sprite and sign);
// - the sticks (axes 0, 0, 0.6, -0.6 for 10 frames: orbit.cur, XR.lifeOff, the rig) and the footer's Zoom (xrZoom(0.5):
//   orbit.to, xrMinD()); (S2) xrMinD for every scene (SCENES' and the sets' keys), life size off and on (XR.room), and
//   Zoom at half the distance from every view of every set (minD, zoomViews);
// - the press table: for each kind of thing a story's scene press handles (PRESS below, and the first pick the sweep
//   found, pressed still and dragged), a press through xrBegin with c.wantPress, one frame with the aim moved, xrRelease:
//   c.press, orbit.to and held, X's scalars and a log of the story functions the press called (CALLS, wrapped by name
//   through HOST.cur.peek; a name that cannot be rebound is printed); (S3) also orbit.held after the press, buzz and the
//   globe's startDrag and dragGlobe in the log, every story's press at the scene's middle and on a panel button, each
//   still and dragged (GEN), dive's globe and story-mode ladder, pass's sea through its real hover and its globe;
//   (S3, the live rooms) the sets' scatter, crumbs and signal with what each answered, and every effect the press sent
//   (HOST.collab.effect, not the quiet ones); a press made straight through xrPress on a made-up hover (direct), for
//   the branches pointing never reaches: the Stories cards open, a kind not the story's, a pile off the floor, a node
//   out of range; flock with four falcons in the air; (S3, the review) lbi's and nmd's index click on 0 and -1, pass's
//   sea press with the Stories cards open, the sea held and in story mode, dive's ladder held off its plane (awayAim,
//   probe), still and moved;
// - cdk5: a pick held, the scene switched, one frame: the tip's id and text;
// - (S4) every record of a controller also has the hover's x, y, z, menu, panel (P), u, v, the dot's place while shown,
//   the tick key (c.hk) and the hover ticks since the last record; and the point table (O.a.pt): xrPoint's branches a
//   frame at a time (the scene at aims round the room and from a controller 20 cm over the floor, a key's own points
//   (PTAIM) with and without the panels, a controller under the floor, a key's points in story mode (PTSTORY: the
//   tutorial's target), a panel's button twice, the panel off its buttons, the shell's things through a
//   stand-in for HOST.collab.ray, away from the station, the Stories cards open, the world hidden, story mode, the
//   controller gone or hidden while it carries, a carrying hand's trigger, a press held and moved, a slider held and
//   moved in explore and story mode, the sticks in each of their conditions, the second controller), each with the view,
//   the rig, the world, X's scalars and what the frame called that a person feels or sees (buzz, xrPress, carry, xrLetGo);
// - PRE: nmd, endo, pet once more life size; lbi with a path's ends; cdk5 standing inside; the exposome in its cloud's
//   inside view; each followed by the same drive;
// - story mode at T_END x 0.1, 0.5 and 0.9 (and the exposome inside its cloud chapter): 8 frames of xrPlace and the
//   sets' update each, recorded as place2;
// - (S6) placing (PLACE below): the story's own frame(now) run in a pretend presenting session, so the frame hands
//   xrPlace its dt as in a headset, each frame's GL.world position, quaternion and scale, XR.R, XR.hitR, XR.target,
//   XR.globeBase, XR.inW, XR.inV and the cap recorded: every key in story mode (after a long gap and after lastNow = 0)
//   and explore (its default view, nearer than any zoom, far out); cdk5 and the exposome before, while and after standing
//   inside, through the ease in and out of Stand inside and From inside, at other sizes, moved and turned by the hands,
//   moving freely, at the size law's bounds, the exposome's cap easing as a keepClear set appears;
// - (S2) xrStars on and off from dirty stars (shown and hidden, an odd size), XR.clear true and false: GL.stars' visible
//   and size (a story with no stars: a stand-in object for the call) (starsT);
// - xrOnReset (the reference space reset): XR.needRecenter, XRR.reset and XRR.move where XRR exists; (S2) first from that
//   state made dirty, with a transform, one that throws, none and no event (resetT);
// - (T4) each label's look (looks(): words and style as labelWords reads them, the canvas's size and a hash of its
//   pixels, the texture's and the sprite's and sign's material flags, sizes, the sign's corners, L.ltex's numbers), after
//   the nine-way sweep (lk), the first pick (lkPick) and the press table (lkEnd); and a block of its own (lbls): every
//   chapter at seven moments in story mode with the sets' update and xrUpdate (labels made as a headset makes them),
//   explore mode, and in the nine stories whose explore labels are kind 'extra' (SEL) a selection made by the story's
//   own code, two frames of xrUpdate, each followed by looks(); (review) two frames in 3D (XR.lm 'fixed'), and three
//   rounds of every made label dropped (dropSprite) and made again, with the card's texture count before and after;
// - END: xrFreshStart, the same state made dirty again (and robots in its box room), xrEnded, and XRR and XRF where
//   they exist, the same record (own), robots' room kind and the player's pose.
// Steady: in every block performance.now is a fixed clock that steps 1/60 s once a simulated frame (never a call) and
// Math.random a seeded generator (and seeded from the page's start), both put back at the block's end. A value that
// still differs between two runs of one folder is the tool's fault: base against base reports 0 with --exact for every
// key it opens (NOISE below names any value left out of the comparison, with its reason, printed in the output).
// Not covered: xrStart/xrAdopt (a real session), two-hand resize, robots' room capture, pass's fingertip.
// usage: node tools/engine/xrsame.mjs <before dir> <after dir> [--keys a,b] [--exact] [--origin] [--out dir]
// (--keys studio: the studio's own drive, tools/studio/same.mjs xr, with --exact, --out and --against; alone)
//                                      [--b-hash h] [--b-texts dir]
// --exact: no rounding, numbers equal within 1e-9 x max(1, |a|) (default: rounded to 4 places, within 2e-3 x max(1, |a|)).
// --origin: the head and the controllers at the session's origin, as before S1. --out dir: each key's records as JSON.
// --b-hash h: the second copy opened with #<key>&t=0&h (one folder, two ways of one story: `. . --keys hello --b-hash layer=on`).
// --three <rev>: both copies on that three.js (each page's /three.min.js answered with its tree's copy of it and
//   three-compat.js; three.js stage 1, tools/lib/three.mjs); --b-three <rev>: the second copy only. A tree's own default
//   (r187, or r128 in a tree from before the flip) routes nothing.
// --b-texts dir: the second copy's packages/<key>/main.js served from dir (page.route), so a base's story texts run on
//   this checkout's shell and engine.js (service workers are blocked in both contexts).
// Run in batches of a few keys under `timeout 590`: each key's seconds and the batch's are printed.
import fs from 'fs';
import http from 'http';
import path from 'path';
import { routeThree, threeArg, defaultRev } from '../lib/three.mjs';
const ARGS = process.argv.slice(2), opt = n => { const i = ARGS.indexOf(n); return i >= 0 ? ARGS[i + 1] : null; };
const A = path.resolve(ARGS[0]), B = path.resolve(ARGS[1]);
const OUT = opt('--out'), BHASH = opt('--b-hash'), BTEXTS = opt('--b-texts') ? path.resolve(opt('--b-texts')) : null;
const EXACT = ARGS.includes('--exact'), ORIGIN = ARGS.includes('--origin');
const THREE_A = threeArg(ARGS), THREE_B = threeArg(ARGS, '--b-three') ?? THREE_A;
// every story the tool can open
const ALL = 'airports,proteins,spatial,lbi,nmd,endo,pet,micro,ovary,qubits,mutation,topo,soil,pass,flock,robots,tutorial,cdk5,dive,exposome,ppicell,zoom,crowds,cellstress,hello';
const KEYS = (opt('--keys') || ALL).split(',');   // (the design room's 'design' until v217: parked)
// (the studio's move onto the shared engine, E2a) the studio is not a story: `--keys studio` hands the run to
// tools/studio/same.mjs (its own moments in the generated test scene, the same switches), alone; ALL never names it
if (KEYS.includes('studio')) {
  if (KEYS.length > 1 || BHASH || BTEXTS || ORIGIN) { console.log('xrsame: the studio runs alone (--keys studio), without --origin, --b-hash or --b-texts'); process.exit(2); }
  if (THREE_A || THREE_B) { console.log('xrsame: the studio\'s drive (tools/studio/same.mjs) takes no --three or --b-three yet (three.js stage 1, step 5)'); process.exit(2); }
  const { spawnSync } = await import('child_process'), { fileURLToPath } = await import('url');
  const r = spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'studio', 'same.mjs'), 'xr', A, B, ...(EXACT ? ['--exact'] : []), ...(OUT ? ['--out', OUT] : []), ...(opt('--against') ? ['--against', opt('--against')] : [])], { stdio: 'inherit' });
  process.exit(r.status === null ? 1 : r.status);
}
const CANNOT = {};   // (a story it cannot open, by key, and why: none since the hidden landing package went, v292)
const TOL = EXACT ? 1e-9 : 2e-3;
// values left out of the comparison, by key and a pattern of the flattened name, each with its reason (printed)
// (pass, the review of S3: the shark a press sends in sea-send starts at the school's middle height, CEN[1] in
// sets/fish.js launch, which the live simulation moves on every real frame the page drew before the drive; the two pages
// run side by side and draw a different count of them, so base against base differed by a frame's swim, 0.0004 m, in
// about one run in three; x, z, the velocity and the aim stay compared)
// (dive, S6: a move by hand stamps X.zts with the room's or the wall clock's whole ms (HOST.collab.now or Date.now, which
// the fixed clock does not cover); the two pages press at different wall times, seconds apart when one waits for the
// other: 0 differ in a batch where they ran side by side, 6 differ (the presses' X.zts only) when they did not; that a
// stamp is written is still compared, by every other value of the press)
const NOISE = { pass: [['presses\\.sea-send\\.log\\.\\d+\\.1\\.1\\.p\\.1$', 'the shark\'s start height in sea-send\'s effect: the live school\'s height, moved by the real frames each page drew before the drive'],
    ['\\.full\\.\\d+ The school[^.]*\\.s[pg]\\.3\\.\\d+$', '(T4) the school\'s label\'s size: a life-size label\'s height follows its distance, and it hangs at the live school\'s middle, moved by the real frames each page drew before the drive (its words, picture and flags stay compared)']],
  flock: [['\\.full\\.\\d+ Falcon[^.]*\\.s[pg]\\.3\\.\\d+$', '(T4) the falcon\'s label\'s size: a life-size label\'s height follows its distance, and it rides the live flock\'s falcon, moved by the real frames each page drew before the drive (its words, picture and flags stay compared)']],
  qubits: [['^\\.a\\.lk(End)?\\.words\\.\\d+$', '(T4 review) the words of a label not yet made in the sweep and the press table: a function label (sets/pairs.js) whose count follows the eased gene count, which the real frames before the drive move (239 or 240 genes shown); the made labels\' words, pictures and flags stay compared']],
  dive: [['presses\\.[^.]+\\.X\\.zts$', 'a press\'s X.zts: the wall clock\'s ms of a move by hand (HOST.collab.now or Date.now), not the fixed clock']] };
// a second drive in another state: the code run first (in the story's scope), and whether the view it sets is kept (else
// orbit.cur is rounded as for the first drive)
const PRE = {
  nmd: { src: 'X.room = true; X.scene = "tower";' },
  endo: { src: 'X.gap = true; X.scene = "syn";' },
  pet: { src: 'X.life = true; X.scene = "scan";' },
  // (a path's two ends: the first two proteins of the map, the route run as the Paths tab runs it)
  lbi: { src: 'runRoute(0, 1); orbit.to = null;' },
  // (standing inside the map, as Stand inside does, without the fly: the inside view taken at once, inW as the story's
  // frame sets it once inside, line 174 of e7_app.js)
  cdk5: { src: 'openScene("bioproc"); setInside(true, false); orbit.cur = view("net", sceneCam()).slice(); orbit.to = null; XR.inW = 1; XR.inV = orbit.cur;', keep: true },
  exposome: { src: 'showView("cloud", "inside"); orbit.cur = view("cloud", "inside").slice(); orbit.to = null;', keep: true },
};
// the press table's kinds a story's scene press handles, besides the first pick the sweep finds (pressed still, and
// dragged past the moved threshold): name, how the hover comes (hit: the story's xrSceneHit rebound to return it, for a
// story whose pointing calls xrSceneHit; aim: a direction in the head's frame, the ray's own hover), code run first
// (pre), between the press's frame and the drag's (mid) and after the release (post; E is the entry, for a value kept)
// (S3) dive's ladder is pressed through the real diveLadderHit by the sweep's 'pick' and 'pick-dragged' (the first thing
// the sweep finds is the ladder: still, it clicks; dragged, the drag's own diveLadderHit moves the target); 'ladder' and
// 'ladder-z' are made-up hovers whose drag reads the real hit; 'ladder-story' a ladder press in story mode (nothing, and
// no globe drag). pass's 'sea-life*' entries take the real hover: GL.lifeOn set as the story's frame sets it once the fish
// show, the story's own xrSceneHit; 'sea-life-drop' turns the shark off between press and drag (the drag lets go). Each
// also has a globe press, still and dragged, through its real hover (dive: the direction the sweep's third aim finds the
// globe; pass: the globe scene with the fish off, GL.lifeOn false, aimed at the view's target where it now is: target)
const SEA = '({ kind: "sea", point: c.d.clone().multiplyScalar(4).add(c.o) })';
const LIFE = 'E.l0 = GL.lifeOn; GL.lifeOn = true;';
// (pass: the globe opened and placed, its fly taken at once, as the story's frames would place it)
const GLOBE = 'openScene("globe"); if (orbit.to) orbit.cur = orbit.to.slice(); orbit.to = null; for (let i = 0; i < 8; i++) { tick(); xrPlace(orbit.cur, 1 / 60); }';
// (S3, the live rooms) direct: code run once the hover's frame is done, then xrPress(c) straight away (not the next
// frame's wantPress, whose pointing would take the hover again): the Stories cards open (XR.stories set for the press
// only, put back in mid), a made-up kind no story handles, robots' pile off its floor, the tutorial's node out of range
const STORIES = 'E.s0 = XR.stories; XR.stories = true;', UNSTORIES = 'XR.stories = E.s0;';
const OTHER = 'c.hover = { kind: "zz", point: c.o.clone().add(c.d) };';
// (S3, the review) the branches the entries above left unreached: lbi's and nmd's index click on index 0 (it clicks) and
// -1 (nothing), a made-up globe hover pressed straight away; pass's sea press, through its real hover, with the Stories
// cards open, with the sea held by a grip (seaHeld: this controller's grab set for the press only) and in story mode
// (APP.mode set for the press only); dive's ladder, pressed through its real hover (found: the sweep's first pick), held
// while the aim turns away from the ladder's plane (away, aimed by awayAim: the loose hit is null there, probe records
// it), still (no move, then the click) and after a move (no target from a null hit)
const IDX = i => `c.hover = { kind: "globe", i: ${i}, point: c.o.clone().add(c.d) };`;
const LOOSE = '(() => { DLAD.loose = true; try { return diveLadderHit(c.o, c.d); } finally { DLAD.loose = false; } })()';
const OFFLAD = 'look(pos(), pos().sub(GL.sets.scale.group.getWorldPosition(V(0, 0, 0))));';
// (S5, builder B) a press on the main panel's tab button to, from the tab from, in explore mode with the keyboard open;
// rec: the tab and the keyboard after
const TABPRESS = (from, to) => [{ n: `tab-${to}`, pre: `APP.mode === "explore" || APP.enterExplore(); showTab("${from}"); XR.kbd.open = true;`, panel: `^tab:${to}$`, rec: '[X.tab, XR.kbd.open]', post: 'XR.kbd.open = false;' }];
const PRESS = {
  dive: [{ n: 'ladder', hit: '({ kind: "ladder", z: SCALE_MARKS[2].L, mark: 2, point: c.o.clone().add(c.d) })' },
    { n: 'ladder-z', hit: '({ kind: "ladder", z: SCALE_MARKS[3].L, mark: -1, point: c.o.clone().add(c.d) })', drag: 0.1 },
    { n: 'ladder-story', pre: 'APP.mode = "story";', hit: '({ kind: "ladder", z: SCALE_MARKS[2].L, mark: 2, point: c.o.clone().add(c.d) })', post: 'APP.mode = "explore";' },
    { n: 'ladder-off', found: true, away: true, awayAim: OFFLAD, probe: LOOSE },
    { n: 'ladder-off-moved', found: true, drag: 0.1, away: true, awayAim: OFFLAD, probe: LOOSE },
    { n: 'globe', aim: [0.25, -0.15, -1.2] }, { n: 'globe-dragged', aim: [0.25, -0.15, -1.2], drag: 0.1 }],
  pass: [{ n: 'sea-shark', pre: 'openScene("fish"); X.shark = true;', hit: SEA },
    { n: 'sea-send', pre: 'X.shark = false;', hit: SEA },
    { n: 'sea-life', pre: 'X.shark = true; ' + LIFE, aim: [0.3, 0.3, -1], post: 'GL.lifeOn = E.l0;' },
    { n: 'sea-life-drop', pre: 'X.shark = true; ' + LIFE, mid: 'X.shark = false;', aim: [0.3, 0.3, -1], post: 'GL.lifeOn = E.l0;' },
    { n: 'sea-life-send', pre: 'X.shark = false; ' + LIFE, aim: [0.3, 0.3, -1], post: 'GL.lifeOn = E.l0;' },
    { n: 'sea-stories', pre: 'X.shark = true; ' + LIFE, aim: [0.3, 0.3, -1], direct: STORIES, mid: UNSTORIES, post: UNSTORIES + ' GL.lifeOn = E.l0;' },
    { n: 'sea-held', pre: 'X.shark = true; ' + LIFE, aim: [0.3, 0.3, -1], direct: 'E.g0 = c.grab; E.gs = true; c.grab = { target: "sea" };', mid: 'c.grab = E.g0; E.gs = false;', post: 'if (E.gs) c.grab = E.g0; GL.lifeOn = E.l0;' },
    { n: 'sea-held-send', pre: 'X.shark = false; ' + LIFE, aim: [0.3, 0.3, -1], direct: 'E.g0 = c.grab; E.gs = true; c.grab = { target: "sea" };', mid: 'c.grab = E.g0; E.gs = false;', post: 'if (E.gs) c.grab = E.g0; GL.lifeOn = E.l0;' },
    { n: 'sea-story-mode', pre: 'X.shark = true; ' + LIFE, aim: [0.3, 0.3, -1], direct: 'E.m0 = APP.mode; APP.mode = "story";', mid: 'APP.mode = E.m0; E.m0 = null;', post: 'if (E.m0) APP.mode = E.m0; GL.lifeOn = E.l0;' },
    { n: 'sea-other', pre: 'openScene("globe");', hit: SEA },
    { n: 'globe', pre: 'E.l0 = GL.lifeOn; GL.lifeOn = false; ' + GLOBE, target: true, post: 'GL.lifeOn = E.l0;' },
    { n: 'globe-dragged', pre: 'E.l0 = GL.lifeOn; GL.lifeOn = false;', target: true, drag: 0.1, post: 'GL.lifeOn = E.l0;' }, ...TABPRESS('fish', 'outbreak'), ...TABPRESS('outbreak', 'cell')],
  flock: [{ n: 'sky', aim: [0.3, 0.3, -1] },
    { n: 'sky-stories', aim: [0.3, 0.3, -1], direct: STORIES, mid: UNSTORIES, post: UNSTORIES },
    { n: 'other-kind', aim: [0.3, 0.3, -1], direct: OTHER },
    { n: 'sky-full', pre: 'for (let i = 0; i < 8 && GL.sets.flock.scatter(null); i++);', aim: [0.3, 0.3, -1] }],
  robots: [{ n: 'floor', aim: [0.2, -1, -0.8] },
    { n: 'floor-stories', aim: [0.2, -1, -0.8], direct: STORIES, mid: UNSTORIES, post: UNSTORIES },
    { n: 'other-kind', aim: [0.2, -1, -0.8], direct: OTHER },
    { n: 'floor-off', aim: [0.2, -1, -0.8], direct: 'c.hover = { kind: "floor", x: 50, z: 50, point: c.o.clone().add(c.d) };' }],
  // (S5, builder B: a tab of the main panel pressed through the real press path, the keyboard open: lbi's pickTab closes it)
  lbi: [{ n: 'idx-0', direct: IDX(0) }, { n: 'idx-none', direct: IDX(-1) }, ...TABPRESS('scenes', 'protein'), ...TABPRESS('protein', 'scenes')],
  nmd: [{ n: 'idx-0', direct: IDX(0) }, { n: 'idx-none', direct: IDX(-1) }],
  tutorial: [{ n: 'floor', aim: [0, -1, -0.5] },
    { n: 'node-stories', direct: 'c.hover = { kind: "node", id: 1, point: c.o.clone().add(c.d) }; ' + STORIES, mid: UNSTORIES, post: UNSTORIES },
    { n: 'node-made', direct: 'c.hover = { kind: "node", id: 3, point: c.o.clone().add(c.d) };' },
    { n: 'node-out', direct: 'c.hover = { kind: "node", id: 12, point: c.o.clone().add(c.d) };' },
    { n: 'other-kind', direct: OTHER }],
};
// where the first pick is aimed at, for a story whose picks the sweep round the scene's middle does not reach (a point in
// the room, in the story's scope): the tutorial's second node (its network shows in explore mode)
const PICKAT = { tutorial: 'GL.sets.guide.group.localToWorld(new THREE.Vector3(...GL.sets.guide.anchors.node1()))' };
// (S4) the point table's own points of a key (a point in the room, in the story's scope), each aimed at for two frames:
// the tutorial's hub, a node of the grown network (only once it has sprouted) and its target (only while it shows)
const GUIDEAT = a => `GL.sets.guide.group.localToWorld(new THREE.Vector3(...GL.sets.guide.anchors.${a}()))`;
// (the hub, then node 3 and node 7 straight after it: the tick key changes from node to node; between the hub and node 3:
// past both, onto the floor behind)
const PTAIM = { tutorial: { node0: GUIDEAT('node0'), node3: GUIDEAT('node3'), node7: GUIDEAT('node7'), target: GUIDEAT('target'),
  between: `GL.sets.guide.group.localToWorld(new THREE.Vector3(...GL.sets.guide.anchors.node0()).add(new THREE.Vector3(...GL.sets.guide.anchors.node3())).multiplyScalar(0.5))` } };
// (S4) a key's points aimed at in story mode, at the story time t names (an expression in the story's scope),
// the sets updated once at that time (as STORY does), each for a frame with and without the panels: the tutorial's target, which shows only in story mode (its chapter
// 'point', from 5 s to 23 s in: F.target), so the guide's hit of kind 'target' is reached
const PTSTORY = { tutorial: { t: 'CH.find(c => c.key === "point").a + 10', aims: { target: GUIDEAT('target'), node0: GUIDEAT('node0') } } };
// the story functions a press may call, logged by name (a name the story does not have is skipped)
// (S3: also buzz, so its place among the calls shows, startDrag and dragGlobe, the globe's own path, and renderAll; the
// controller pressing is logged as ['c', its press's kind], the rest of an argument as it is)
const CALLS = ['showTab', 'diveTarget', 'diveLadderClick', 'steerRay', 'sendShark', 'sendFalcon', 'crumbsOut', 'sendSignal', 'xrClickProtein', 'xrClickGene', 'xrClickPick', 'choosePick', 'buzz', 'startDrag', 'dragGlobe', 'renderAll'];
// (S3) entries every story gets after its own: a press at the scene's middle, still and dragged (whatever kind the hover
// there is: a kind no story function of S3 handles in most stories), and a press on a button of the story's panel (the
// first button of the main panel, else the foot bar, with no slider), still and dragged, let go after the aim has moved
// off the panels (away: one more frame held there), so no button's action runs; a panel press is recorded as its kind,
// id, slider flag and moved
const GEN = [{ n: 'middle' }, { n: 'middle-dragged', drag: 0.1 }, { n: 'panel', panel: true, away: true }, { n: 'panel-dragged', panel: true, drag: 0.02, away: true }];
// (S3: each logged with what it answered, after its arguments)
const METHODS = [['fish', 'steer'], ['robots', 'crumbs'], ['flock', 'falcon'], ['flock', 'scatter'], ['guide', 'signal']];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
const serve = dir => new Promise(res => {
  const s = http.createServer((q, r) => {
    const p = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!p.startsWith(dir) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(p).pipe(r);
  }).listen(0, '127.0.0.1', () => res(s));
});
// ---------------------------------------------------------------- in the page --
// (each block is evaluated in the story's scope by HOST.cur.peek; LIB opens it: the rounding, the fixed clock, the
// seeded generator, a JSON of anything with functions and cycles dropped; END puts the clock and the generator back)
const LIB = `
  const EXACT = ${EXACT}, r = v => typeof v === 'number' ? (EXACT ? v : +v.toFixed(4)) : v, ra = a => Array.from(a, r);
  const W = window.__xs || (window.__xs = { T: 1e7, seed: 12345 });
  const pn0 = performance.now, mr0 = Math.random;
  performance.now = () => W.T;
  Math.random = () => { W.seed = (Math.imul(W.seed, 1664525) + 1013904223) >>> 0; return W.seed / 4294967296; };
  const tick = () => { W.T += 1000 / 60; };
  const js = (v, d = 0, seen = new Set()) => {
    if (v === null || v === undefined || typeof v === 'boolean' || typeof v === 'string') return v;
    if (typeof v === 'number') return r(v);
    if (typeof v === 'function') return undefined;
    if (v.isVector3 || v.isQuaternion || v.isVector2) return ra(v.toArray());
    if (v.isMatrix4) return ra(v.elements);
    if (v.isObject3D) return '[' + (v.type || 'Object3D') + ']';
    if (ArrayBuffer.isView(v)) return v.length > 64 ? '[' + v.length + ' numbers]' : ra(v);
    if (seen.has(v) || d > 5) return '[cycle]';
    seen.add(v);
    let o;
    if (Array.isArray(v)) o = v.slice(0, 64).map(x => { const y = js(x, d + 1, seen); return y === undefined ? null : y; });
    else { o = {}; for (const k of Object.keys(v)) { const y = js(v[k], d + 1, seen); if (y !== undefined) o[k] = y; } }
    seen.delete(v);
    return o;
  };
  const scalars = o => { const s = {}; for (const k of Object.keys(o || {})) { const v = o[k]; if (v === null || ['number', 'string', 'boolean'].includes(typeof v)) s[k] = r(v); } return s; };
  const upd = () => { GL.world.updateMatrix(); GL.rig.updateMatrix(); };
  const st = () => { upd(); return { w: ra(GL.world.matrix.elements), R: r(XR.R), hitR: r(XR.hitR), tg: ra(XR.target.toArray()), off: ra(XR.globeOff.toArray()),
    size: r(XR.size), rot: ra(XR.rot.toArray()), rig: ra(GL.rig.matrix.elements), room: XR.room, cap: XR.cap === undefined ? 'u' : r(XR.cap),
    stars: GL.stars ? [GL.stars.visible, GL.stars.material.size] : null, wv: GL.world.visible, stories: XR.stories, tipI: XR.tipI, held: orbit.held,
    on: XR.on, body: document.body.classList.contains('xr'), mode: APP.mode, scene: X.scene, inW: XR.inW === undefined ? 'u' : r(XR.inW),
    life: XR.lifeOff ? [ra(XR.lifeOff.toArray()), ra(XR.lifeTo.toArray()), XR.lifeAt] : null, pf: XR.pf, pt: XR.pt, pick: XR.pick }; };
  const done = () => { performance.now = pn0; Math.random = mr0; };
  // (T4) a label's look, read only (nothing made that the story has not made): its kind, words and style as the headset's
  // code reads them (labelWords), and where it has a picture (L.ltex) the canvas's size and a hash of its pixels, the
  // texture's flags, the numbers and flags of L.ltex (aspect, uw, cw ...), and its sprite's and sign's material flags,
  // size, centre (not its place: a set's anchor in a story moment differs between two runs of one folder in cdk5, the
  // exposome and zoom; the place is compared where the other records take it), draw order and the sign's corners; looks(): every label the story holds (LBL.extra, the tip,
  // LBL.sets, ST.labels), made ones in full (at most 160, keyed by their place and first words), the words of the rest (at most 200)
  const hsh = d => { let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return (h >>> 0).toString(36); };
  const lkTex = t => (t ? [t.generateMipmaps, t.minFilter, t.magFilter, t.anisotropy, t.wrapS, t.wrapT, ra(t.repeat.toArray()), ra(t.offset.toArray()), t.flipY, t.premultiplyAlpha, t.format, t.type, t.encoding, t.version] : null);
  const lkMat = m => (m ? [m.type, m.transparent, m.depthTest, m.depthWrite, r(m.opacity), m.blending, r(m.alphaTest), m.side, m.visible, !!m.map] : null);
  const lkObj = (o, T) => (o ? [o.visible, o.renderOrder, null, ra(o.scale.toArray()), o.center ? ra(o.center.toArray()) : null, r(o.userData.aspect), lkMat(o.material),
    !!(T && o.material && o.material.map === T.tex), o.isMesh && o.geometry.attributes.position ? ra(o.geometry.attributes.position.array) : null, o.isMesh && o.geometry.attributes.uv ? ra(o.geometry.attributes.uv.array) : null, o.parent === GL.world] : null);
  const lkWords = L => { try { return JSON.stringify(labelWords(L)); } catch (e) { return 'ERR ' + e.message; } };
  const lookL = L => { const T = L.ltex, cv = T && T.cv;
    let px = null;
    if (cv && cv.width && cv.height) { try { px = hsh(cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data); } catch (e) { px = 'ERR ' + e.message; } }
    return { k: L.kind || (L === XR.tip ? 'tip' : null), w: lkWords(L), fn: !!L.fn, pool: L.pool === undefined ? 'u' : L.pool, cv: cv ? [cv.width, cv.height] : null, px,
      t: T ? lkTex(T.tex) : null, lt: T ? scalars(T) : null, sp: lkObj(L.sprite, T), sg: lkObj(L.sign, T) }; };
  const looks = () => { const all = [...LBL.extra, ...(XR.tip ? [XR.tip] : []), ...LBL.sets, ...(typeof ST === 'object' && ST.labels ? ST.labels : [])];
    const made = all.filter(L => L.ltex || L.sprite || L.sign);
    return { n: all.length, made: made.length, extra: LBL.extra.length, extraMade: LBL.extra.filter(L => L.ltex).length, full: Object.fromEntries(made.slice(0, 160).map((L, i) => { let w = ''; try { w = labelWords(L).slice(0, 2).join(' '); } catch (e) { /* */ } return [i + ' ' + w.replace(/[^A-Za-z0-9 ]+/g, ' ').trim().split(/ +/).slice(0, 3).join(' '), lookL(L)]; })), words: all.filter(L => !(L.ltex || L.sprite || L.sign)).slice(0, 200).map(lkWords) }; };
  // the headset state a story puts back when a session begins or ends (xrOn 'enter' and 'end'), made dirty first, so a
  // listener that forgets a line shows (a first pretend session starts clean, where every reset is a no-op); own() records
  // it; the returned function puts back each value no listener touched (still the dirt), so later blocks run as before
  const DIRT = { y: 1.2, ft: 5, kind: 'real', sig: 'x', t: 3, t0: 2, walls: 2, blocks: 3, ns: 4, room: 'dirt', pf: -7, pt: -8, seen: '(dirt)' };
  const dirty = (roomToo) => {
    const keep = [];
    const put = (o, k, v) => { const had = Object.prototype.hasOwnProperty.call(o, k), old = o[k]; o[k] = v; keep.push(() => { if (o[k] === v) { if (had) o[k] = old; else delete o[k]; } }); };
    if (typeof XRF === 'object' && XRF) { put(XRF, 'y', DIRT.y); put(XRF, 't', DIRT.ft); }
    if (typeof XRR === 'object' && XRR) {
      for (const k of ['kind', 'sig', 't', 't0', 'walls', 'blocks', 'ns']) put(XRR, k, DIRT[k]);
      for (const k of ['reset', 'capture']) put(XRR, k, true);
      XRR.seen.push(DIRT.seen); keep.push(() => { const i = XRR.seen.indexOf(DIRT.seen); if (i >= 0) XRR.seen.splice(i, 1); });
    }
    if (XR.lifeOff) {
      const lo = XR.lifeOff.toArray(), lt = XR.lifeTo.toArray(), D1 = [0.31, 0.07, -0.23], D2 = [0.17, 0, -0.41];
      XR.lifeOff.fromArray(D1); XR.lifeTo.fromArray(D2);
      keep.push(() => { if (XR.lifeOff.toArray().join() === D1.join()) XR.lifeOff.fromArray(lo); if (XR.lifeTo.toArray().join() === D2.join()) XR.lifeTo.fromArray(lt); });
      put(XR, 'lifeAt', 'dirt');
    }
    put(XR, 'room', DIRT.room); put(XR, 'pf', DIRT.pf); put(XR, 'pt', DIRT.pt);
    // (robots: a room that is not the model living room, for the end listener to put back)
    if (roomToo && GL.sets.robots && GL.sets.robots.room && GL.sets.robots.setRoom) GL.sets.robots.setRoom(typeof BOX_ROOM === 'object' ? BOX_ROOM : { kind: 'box', floor: [[-2, -2.5], [2, -2.5], [2, 2.5], [-2, 2.5]] });
    return () => { for (const f of keep.reverse()) f(); };
  };
  const own = () => ({ XRR: typeof XRR === 'object' && XRR ? js(XRR) : null, XRF: typeof XRF === 'object' && XRF ? js(XRF) : null,
    life: XR.lifeOff ? [ra(XR.lifeOff.toArray()), ra(XR.lifeTo.toArray()), XR.lifeAt] : null, room: XR.room, pf: XR.pf, pt: XR.pt,
    robotsRoom: GL.sets.robots && GL.sets.robots.room ? GL.sets.robots.room().kind : null });
`;
// after the load: the frame loop stopped, 30 frames by hand on the fixed clock (frame(now) reads the same clock)
// (X.t0, where a story keeps when explore mode opened, by the page's clock, and X.sway, the sway's own clock: put on the
// fixed clock first)
const PREP = `(() => { ${LIB} try { HOST.renderer.setAnimationLoop(null); lastNow = 0; if (typeof X.t0 === 'number') X.t0 = W.T; if (typeof X.sway === 'number') X.sway = 0; for (let i = 0; i < 30; i++) { tick(); frame(W.T, null); } return JSON.stringify({ ok: true }); } finally { done(); } })()`;
const EX = (key, keep) => `(() => { ${LIB} try {
  const O = {}, NOWRAP = [];
  orbit.to = null;
  if (!${!!keep}) orbit.cur = orbit.cur.map((v, i) => i === 0 ? 30 : Math.round(v * 10) / 10);   // (the idle sway: the same view in both copies)
  XR.session = { environmentBlendMode: 'opaque', renderState: {}, addEventListener() {}, removeEventListener() {} }; XR.mode = 'immersive-vr';
  { const undirty = dirty(false); xrEnterScene(); O.enterOwn = own(); undirty(); }
  O.enter = st();
  XR.stories = false;
  const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
  const SEAT = ${ORIGIN ? 'null' : '{ p: [1.8, 1.6, 1.8], yaw: 37 * Math.PI / 180 }'};
  const seat = () => { if (SEAT) { XR.head.set(...SEAT.p); XR.headQ.setFromAxisAngle(UP, SEAT.yaw); } else { XR.head.set(0, 0, 0); XR.headQ.set(0, 0, 0, 1); } };
  seat();
  xrRecenter(); O.recenter = st();
  for (let i = 0; i < 8; i++) { tick(); xrPlace(orbit.cur, 1 / 60); }
  O.place = st();
  // the head moved 0.6 m toward the scene's middle: the scene stays where it was placed
  GL.world.updateMatrixWorld(true);
  const wc0 = new THREE.Vector3().setFromMatrixPosition(GL.world.matrixWorld);
  if (SEAT) {
    XR.head.add(wc0.clone().sub(XR.head).normalize().multiplyScalar(0.6));
    for (let i = 0; i < 8; i++) { tick(); xrPlace(orbit.cur, 1 / 60); }
    O.place2 = st();
    seat();
  }
  const c = XR.ctrls[0];
  c.src = { gamepad: { axes: [0, 0, 0, 0], buttons: [], hapticActuators: [] }, targetRayMode: 'tracked-pointer', handedness: 'right' };
  c.g.visible = true; c.g.matrixAutoUpdate = false;
  // the controller held at the head (SEAT) plus an offset in the head's frame; aim(x, y, z): a direction in the head's
  // frame; aimAt(p): toward a point in the room
  const HQ = () => new THREE.Quaternion().setFromAxisAngle(UP, SEAT ? SEAT.yaw : 0);
  let at = V(0, 0, 0);
  const pos = () => (SEAT ? at.clone().applyQuaternion(HQ()).add(XR.head) : at.clone());
  const look = (p, d) => { c.g.matrix.lookAt(p, d.clone().add(p), UP); c.g.matrix.setPosition(p); c.g.matrixWorld.copy(c.g.matrix); };
  const aim = (x, y, z) => look(pos(), V(x, y, z).applyQuaternion(HQ()));
  const aimAt = q => { const p = pos(); look(p, q.clone().sub(p)); };
  const aimTurn = (q, a) => { const p = pos(), d = q.clone().sub(p).applyAxisAngle(UP, a); look(p, d); };
  const frm = () => { tick(); xrBegin(null, 1 / 60); };
  // (S4) the hover tick: the story's sfxPlay('hover', ...) counted and its point kept, read and cleared by each record
  const TK = { n: 0, at: null };
  let sfx0 = null;
  try { if (typeof sfxPlay === 'function') { sfx0 = sfxPlay; sfxPlay = function (n, ...a) { if (n === 'hover') { TK.n++; TK.at = a[1] && a[1].toArray ? ra(a[1].toArray()) : js(a[1]); } return sfx0.call(this, n, ...a); }; } } catch (e) { NOWRAP.push('sfxPlay'); }
  const tkRead = () => { const v = [TK.n, TK.at]; TK.n = 0; TK.at = null; return v; };
  // a controller's record (cc: XR.ctrls[0] unless named): the hover's fields every reader of it uses (kind, i, id, pk,
  // key, point; (S4) x, y of a panel's, x, z of robots' floor, menu, the panel P as its index in XR.panels, u, v and
  // panel of a shell hit), the ray's length, the dot (shown, size, turn and (S4) where it is while shown), (S4) the tick
  // key c.hk and the ticks since the last record, the press and the grab. Not the hover's dist and hk (S4): only xrPoint
  // reads them, and what it makes of them is recorded (the ray's length z, the tick key hk and the ticks)
  const ctl = (cc = c) => ({ h: cc.hover ? { k: cc.hover.kind, i: cc.hover.i, id: cc.hover.id, pk: cc.hover.pk ? JSON.stringify(cc.hover.pk) : cc.hover.pk, key: cc.hover.key, p: cc.hover.point ? ra(cc.hover.point.toArray()) : null,
    x: r(cc.hover.x), y: r(cc.hover.y), z: r(cc.hover.z), menu: cc.hover.menu, P: cc.hover.P ? XR.panels.indexOf(cc.hover.P) : undefined, u: r(cc.hover.u), v: r(cc.hover.v), panel: cc.hover.panel } : null,
    z: r(cc.ray.scale.z), dot: cc.dot.visible, ds: r(cc.dot.scale.x), dq: ra(cc.dot.quaternion.toArray()), dp: cc.dot.visible ? ra(cc.dot.position.toArray()) : null,
    hk: cc.hk === undefined ? 'u' : cc.hk, tk: tkRead(), press: cc.press ? cc.press.kind : null, grab: cc.grab ? cc.grab.target : null });
  // (S2) the tip: its id and time, and its words, set, point (an index picker's is a closure: called), sprite and sign
  const tipRec = () => { const T = XR.tip; let a = T ? T.at : null; if (typeof a === 'function') a = a();
    const sp = T && T.sprite, sg = T && T.sign, o3 = o => (o ? [o.visible, ra(o.position.toArray()), ra(o.scale.toArray())] : null);
    return [js(XR.tipI), r(XR.tipT), T ? [JSON.stringify(T.txt), T.set, a ? ra(a) : null, o3(sp), o3(sg)] : null]; };
  const wc = new THREE.Vector3().setFromMatrixPosition(GL.world.matrixWorld);
  O.pts = [];
  aimAt(wc); frm(); O.pts.push(ctl());
  for (const d of [[0.3, -0.2, -1.2], [0.25, -0.15, -1.2], [0.35, -0.25, -1.2], [-0.56, 0.04, -0.86], [0, -1, -0.3], [0.2, -1, -0.8], [0, 0.5, -1], [1, 0, 0]]) { aim(...d); frm(); O.pts.push(ctl()); }
  xrUpdate({});
  O.lbl = [...LBL.extra, ...LBL.sets, ...(XR.tip ? [XR.tip] : [])].slice(0, 12).map(L => [L.sprite ? [L.sprite.visible, ra(L.sprite.scale.toArray())] : null, L.sign ? [L.sign.visible, ra(L.sign.scale.toArray())] : null]);
  O.tip = XR.tip ? JSON.stringify(XR.tip.txt) : null;
  O.lk = looks();
  // the first thing the story picks: rings of aims round the scene's middle, the first whose hover names a pick
  const pickable = h => !!h && h.kind !== 'panel' && h.kind !== 'shell' && (h.pk != null || (typeof h.i === 'number' && h.i >= 0) || (h.kind !== 'globe' && h.kind !== 'sky' && h.kind !== 'floor' && h.kind !== 'sea'));
  let found = null;
  const turnOf = (u, v) => { const p = pos(), d = wc.clone().sub(p).normalize(), side = d.clone().cross(UP).normalize(), up = side.clone().cross(d).normalize();
    return d.add(side.multiplyScalar(u)).add(up.multiplyScalar(v)).normalize(); };
  ${ORIGIN ? '' : `if (${JSON.stringify(PICKAT[key] || '')}) { GL.world.updateMatrixWorld(true); const q = eval(${JSON.stringify(PICKAT[key] || '0')}), d = q.clone().sub(pos()).normalize(); look(pos(), d); frm(); found = { n: -1, d }; }
  else for (let ring = 0, n = 0; ring <= 6 && !found; ring++) for (let a = 0; a < Math.max(1, ring * 8) && !found; a++, n++) {
    const u = ring * 0.035 * Math.cos(a / Math.max(1, ring * 8) * 2 * Math.PI), v = ring * 0.035 * Math.sin(a / Math.max(1, ring * 8) * 2 * Math.PI);
    look(pos(), turnOf(u, v)); frm();
    if (pickable(c.hover)) found = { n, d: turnOf(u, v) };
  }
  O.pickAim = found ? Object.assign({ n: found.n }, ctl()) : null;
  if (found) { xrUpdate({}); O.pickTip = [XR.tipI, XR.tip ? JSON.stringify(XR.tip.txt) : null]; O.lkPick = looks(); }
  // (S2) the tip across its 100 ms rule (v236): a second pick found first (frames without xrUpdate leave the tip alone),
  // then a frame each with xrUpdate: away (hidden at once), back on the first pick (held until 100 ms after the tip last
  // changed), the second pick at once (held, then its words), the first again; each frame the tip's id, time, words, set,
  // point (a closure called) and its sprite and sign
  if (found) {
    const idOf = h => (h.pk != null ? JSON.stringify(h.pk) : h.i);
    look(pos(), found.d); frm(); const id1 = c.hover ? idOf(c.hover) : null;
    let d2 = null;
    for (let ring = 1; ring <= 6 && !d2; ring++) for (let a = 0; a < ring * 8 && !d2; a++) {
      const u = ring * 0.035 * Math.cos(a / (ring * 8) * 2 * Math.PI), v = ring * 0.035 * Math.sin(a / (ring * 8) * 2 * Math.PI), d = turnOf(u, v);
      look(pos(), d); frm();
      if (pickable(c.hover) && idOf(c.hover) !== id1) d2 = d;
    }
    const run = [];
    const step = (n, d, k, untilChange) => { for (let i = 0; i < k; i++) { const was = XR.tipI; if (d) look(pos(), d); else aim(1, 0.2, 0.3); frm(); xrUpdate({}); run.push([n, i, ...tipRec()]); if (untilChange && XR.tipI !== was) break; } };
    step('away', null, 1); step('back', found.d, 10, true);
    if (d2) { step('second', d2, 8, false); step('first', found.d, 8, false); }
    O.tipRun = { second: !!d2, run };
  }`}
  // the trigger at the scene's centre, held a frame, then let go
  aimAt(wc); frm(); c.wantPress = true; frm(); O.press = ctl(); O.pressSt = st();
  xrRelease(c); O.release = ctl(); O.relSt = st();
  // the grip on the scene, the hand moved, let go
  for (const [n, d] of [[null], [0.3, -0.2, -1.2], [0, -1, -0.3]].entries()) {
    at = V(0, 0, 0); d[0] === null ? aimAt(wc) : aim(...d); frm(); xrGrab(c, true); const g = ctl();
    at = V(0.1, 0.05, 0); d[0] === null ? aimAt(wc) : aim(...d); frm(); frm();
    O['grab' + n] = [g, ctl(), st()]; xrGrab(c, false); O['let' + n] = [ctl(), st()];
  }
  // the grip on the panel
  at = V(0, 0, 0); aim(-0.56, 0.04, -0.86); frm(); xrGrab(c, true); O.pgrab = ctl();
  at = V(0, 0.1, 0); aim(-0.56, 0.04, -0.86); frm(); O.panel = [ra(XR.panelGroup.position.toArray()), ra(XR.panelGroup.quaternion.toArray())]; xrGrab(c, false);
  at = V(0, 0, 0);
  xrRecenter(); O.recenter2 = st();
  ${ORIGIN ? '' : `// the sticks: right stick right and up for 10 frames, aimed away from the scene and the panel; then the footer's Zoom
  aim(1, 0.2, 0.3); c.src.gamepad.axes = [0, 0, 0.6, -0.6];
  for (let i = 0; i < 10; i++) frm();
  c.src.gamepad.axes = [0, 0, 0, 0];
  O.sticks = { cur: ra(orbit.cur), life: XR.lifeOff ? ra(XR.lifeOff.toArray()) : null, rig: [ra(GL.rig.position.toArray()), ra(GL.rig.quaternion.toArray())], held: orbit.held };
  if (typeof xrZoom === 'function') { xrZoom(0.5); O.zoom = { to: orbit.to ? ra(orbit.to) : null, minD: typeof xrMinD === 'function' ? r(xrMinD()) : 'none' }; }   // (flock, robots, tutorial: no Zoom)
  // (S2) the nearest view: xrMinD for every scene (the story's SCENES keys and its sets' keys), life size off and on
  // (XR.room), and Zoom at half the distance from every view of every set, life size off and on; each put back after
  if (typeof xrMinD === 'function') {
    const sc0 = X.scene, room0 = XR.room, cur0 = orbit.cur.slice(), to0 = orbit.to, md = {}, zm = {};
    const names = [...new Set([...Object.keys(GL.sets), ...(typeof SCENES !== 'undefined' && Array.isArray(SCENES) ? SCENES.map(s => (Array.isArray(s) ? s[0] : s && (s.key || s.id))) : [])])].filter(s => typeof s === 'string');
    try {
      for (const room of [false, true]) for (const s of names) { X.scene = s; XR.room = room; let v; try { v = r(xrMinD()); } catch (e) { v = 'ERR ' + e.message; } md[(room ? 'life:' : '') + s] = v; }
      X.scene = sc0;
      if (typeof xrZoom === 'function') for (const room of [false, true]) {
        XR.room = room;
        for (const k of Object.keys(GL.sets)) {
          const cm = GL.sets[k] && GL.sets[k].cam;
          if (!cm || typeof cm !== 'object') continue;
          for (const v of Object.keys(cm)) { if (!Array.isArray(cm[v])) continue; orbit.cur = cm[v].slice(); let z; try { xrZoom(0.5); z = orbit.to ? r(orbit.to[2]) : null; } catch (e) { z = 'ERR ' + e.message; } zm[(room ? 'life:' : '') + k + ':' + v] = z; }
        }
      }
    } finally { X.scene = sc0; XR.room = room0; orbit.cur = cur0; orbit.to = to0; }
    O.minD = md; O.zoomViews = zm;
  }
  orbit.cur = orbit.to ? orbit.to.slice() : orbit.cur; orbit.to = null;
  // the press table
  const LOG = [], WR = [];
  const logArgs = a => Array.from(a, x => (x === c ? ['c', c.press ? c.press.kind : null] : js(x)));
  const pj = p => (p && p.kind === 'panel' ? { kind: 'panel', id: p.id, slider: !!(p.r && p.r.drag), moved: js(p.moved) } : js(p));
  // a point on the first button (no slider) of the main panel, else the foot bar, in the room: the middle of the region
  // ((S5) or the button whose id matches re)
  const panelPt = re => { for (const P of [XR.main, XR.foot]) { if (!P || !P.mesh || !P.mesh.visible) continue;
    const g = P.mesh.geometry.parameters;
    for (const q of P.regions) { const x = q.x + q.w / 2, y = q.y + q.h / 2; if (!q.fn || q.drag || P.at(x, y) !== q || (re && !new RegExp(re).test(q.id))) continue;
      P.mesh.updateWorldMatrix(true, false); return P.mesh.localToWorld(V((x / P.w - 0.5) * g.width, (0.5 - y / P.h) * g.height, 0)); } }
    return null; };
  ${CALLS.map(n => `try { if (typeof ${n} === 'function') { const o = ${n}; ${n} = function (...a) { LOG.push(['${n}', logArgs(a)]); return o.apply(this, a); }; WR.push(() => { ${n} = o; }); } } catch (e) { NOWRAP.push('${n}'); }`).join('\n  ')}
  for (const [s, m] of ${JSON.stringify(METHODS)}) { const S = GL.sets[s]; if (S && typeof S[m] === 'function') { const o = S[m]; S[m] = function (...a) { const e = [s + '.' + m, logArgs(a)]; LOG.push(e); const v = o.apply(this, a); e.push(js(v)); return v; }; WR.push(() => { S[m] = o; }); } }
  if (HOST.collab && typeof HOST.collab.effect === 'function') { const o = HOST.collab.effect; HOST.collab.effect = function (...a) { if (!a[2]) LOG.push(['effect', logArgs(a)]); return o.apply(this, a); }; WR.push(() => { HOST.collab.effect = o; }); }
  const PR = [...${JSON.stringify(PRESS[key] || [])}, ...${JSON.stringify(GEN)}].map(e => Object.assign({}, e));
  if (found) { PR.unshift({ n: 'pick', found: true }, { n: 'pick-dragged', found: true, drag: 0.1 }); }
  O.presses = {};
  const sh0 = typeof xrSceneHit === 'function' ? xrSceneHit : null;
  for (const E of PR) {
    LOG.length = 0;
    const R = { };
    try {
      if (E.pre) eval(E.pre);
      at = V(0, 0, 0);
      let base;
      if (E.panel) { xrUpdate({}); const q = panelPt(typeof E.panel === 'string' ? E.panel : null); R.button = !!q; if (!q) throw new Error('no panel button'); aimAt(q); base = q; }
      else if (E.target) { GL.world.updateMatrixWorld(true); const q = XR.target.clone().applyMatrix4(GL.world.matrixWorld); aimAt(q); base = q; }
      else if (E.found) { look(pos(), found.d); base = pos().add(found.d); }
      else if (E.aim) { aim(...E.aim); base = pos().add(V(...E.aim).applyQuaternion(HQ())); }
      else { aimAt(wc); base = wc.clone(); }
      if (E.hit) { const make = eval('(c => ' + E.hit + ')'); xrSceneHit = make; }   // (in the story's scope: its names)
      frm(); R.hover = ctl();
      if (E.direct) { eval(E.direct); R.dhover = c.hover ? c.hover.kind : null; xrPress(c); } else { c.wantPress = true; frm(); }
      R.press = pj(c.press); R.heldP = orbit.held;
      if (E.mid) eval(E.mid);
      aimTurn(base, E.drag || 0.01); frm(); R.drag = pj(c.press);
      if (E.away) { if (E.awayAim) eval(E.awayAim); else aim(1, 0.2, 0.3); frm(); R.away = [pj(c.press), c.hover ? c.hover.kind : null]; }
      if (E.probe) R.probe = js(eval(E.probe));
      xrRelease(c); R.after = pj(c.press);
      if (E.rec) R.rec = js(eval(E.rec));
    } catch (e) { R.err = String(e).slice(0, 160); }
    if (E.hit && sh0) xrSceneHit = sh0;
    try { if (E.post) eval(E.post); } catch (e) { R.postErr = String(e).slice(0, 160); }
    c.press = null; c.wantPress = false;
    R.to = orbit.to ? ra(orbit.to) : null; R.held = orbit.held; R.X = scalars(X); R.log = LOG.slice();
    O.presses[E.n] = R;
    orbit.to = null; orbit.held = false;
  }
  for (const f of WR) f();
  O.nowrap = NOWRAP;
  O.lkEnd = looks();
  // cdk5: a pick held, the scene switched, one frame: the tip
  if (${key === 'cdk5'} && found) {
    look(pos(), found.d); frm(); xrUpdate({});
    const was = [XR.tipI, XR.tip ? JSON.stringify(XR.tip.txt) : null], other = SCENES.map(s => s[0]).find(s => s !== X.scene), wasRec = tipRec();
    openScene(other); frm(); xrUpdate({});
    O.cdk5Tip = { was, other, now: [XR.tipI, XR.tip ? JSON.stringify(XR.tip.txt) : null], wasRec, nowRec: tipRec() };
  }
  // (S4) the point table: every branch of xrPoint, a frame (xrBegin) at a time, each recorded with the controller's record
  // (ctl), the trigger still waiting (wp), the view (orbit.cur, to, held), XR.lifeOff, the rig, X's scalars and a log of
  // what the frame called that a person feels or sees (buzz, xrPress, carry, xrLetGo, a slider's drag; the hover ticks
  // are in ctl): the scene at the middle and at aims round the room (PTAIM: a key's own points), a button of the panel
  // two frames running (the tick, then none), the panel where no button is, the shell's things through a stand-in for
  // HOST.collab.ray (the menu's Story tab on a button and off one, a shell hit, a panel name the story lacks; the near it
  // was given is kept), away from the station, the Stories cards open, the world hidden, story mode, the controller gone
  // (no source, hidden) while it carries, the trigger of a carrying hand, a scene press held and moved, a slider held and
  // moved, the sticks in each of their branches, and the second controller
  {
    const PT = {}, PL = [], PW = [], c1 = XR.ctrls[1];
    ${['buzz', 'xrPress', 'carry', 'xrLetGo'].map(n => `try { if (typeof ${n} === 'function') { const o = ${n}; ${n} = function (...a) { PL.push(['${n}', a[0] && a[0].g ? 'c' + a[0].i : js(a[0])]); return o.apply(this, a); }; PW.push(() => { ${n} = o; }); } } catch (e) { NOWRAP.push('pt:${n}'); }`).join('\n    ')}
    const pt = (cc = c) => { upd(); return Object.assign(ctl(cc), { wp: cc.wantPress, cur: ra(orbit.cur), to: orbit.to ? ra(orbit.to) : null, held: orbit.held, t: r(APP.t), mode: APP.mode, lo: XR.lifeOff ? ra(XR.lifeOff.toArray()) : null,
      rig: [ra(GL.rig.position.toArray()), ra(GL.rig.quaternion.toArray())], w: ra(GL.world.matrix.elements), X: scalars(X), log: PL.splice(0) }); };
    const PTE = (n, f) => { const R = {}; try { f(R); } catch (e) { R.err = String(e).slice(0, 160); } c.wantPress = false; if (c.press) xrRelease(c); c.press = null; if (c.grab) xrGrab(c, false); if (c.src && c.src.gamepad) c.src.gamepad.axes = [0, 0, 0, 0]; at = V(0, 0, 0); PT[n] = R; };
    const fr = (R, k, cc) => { frm(); R[k] = pt(cc); };
    const off = () => { aim(1, 0.2, 0.3); frm(); PL.length = 0; tkRead(); };
    const lookC = (cc, p, d) => { cc.g.matrix.lookAt(p, d.clone().add(p), UP); cc.g.matrix.setPosition(p); cc.g.matrixWorld.copy(cc.g.matrix); };
    xrUpdate({});
    // a point on a panel (the main panel, else the foot bar) where its at() gives what want(r) asks: [x, y, P] in the canvas
    const panelXY = want => { for (const P of [XR.main, XR.foot]) { if (!P || !P.mesh || !P.mesh.visible) continue;
      for (let j = 1; j < 24; j++) for (let i = 1; i < 12; i++) { const x = P.w * i / 12, y = P.h * j / 24, q = P.at(x, y); if (want(q)) return [x, y, P]; } }
      return null; };
    const btnXY = () => { for (const P of [XR.main, XR.foot]) { if (!P || !P.mesh || !P.mesh.visible) continue;
      for (const q of P.regions) { const x = q.x + q.w / 2, y = q.y + q.h / 2; if (q.fn && !q.drag && P.at(x, y) === q) return [x, y, P]; } } return null; };
    const toRoom = b => { const P = b[2], g = P.mesh.geometry.parameters; P.mesh.updateWorldMatrix(true, false); return P.mesh.localToWorld(V((b[0] / P.w - 0.5) * g.width, (0.5 - b[1] / P.h) * g.height, 0)); };
    const BTN = btnXY(), BLANK = panelXY(q => !q), NOFN = panelXY(q => q && !q.fn && !q.drag);
    let SLD = null; for (const P of [XR.main, XR.foot]) { if (SLD || !P || !P.mesh || !P.mesh.visible) continue; for (const q of P.regions) if (q.drag && q.w > 40 && P.at(q.x + q.w / 2, q.y + q.h / 2) === q) { SLD = { P, q }; break; } }
    PT.found = { btn: !!BTN, blank: !!BLANK, nofn: !!NOFN, slider: SLD ? SLD.q.id : null, c1: !!c1 };
    // the scene: its middle and aims round the room (down near the horizon, straight down, up, far along the floor) and
    // the key's own points
    PTE('scene', R => { off(); aimAt(wc); fr(R, 'mid');
      for (const [k, d] of [['h6', [0, -0.06, -1]], ['h4', [0, -0.04, -1]], ['down', [0.01, -1, 0.01]], ['up', [0, 0.3, -1]], ['far', [0, -0.2, -1]], ['back', [0.2, -0.5, 1]]]) { aim(...d); fr(R, k); }
      at = V(0, -1.4, 0); for (const [k, d] of [['low4', [0, -0.04, -1]], ['low6', [0, -0.06, -1]]]) { aim(...d); fr(R, k); } at = V(0, 0, 0);   // (the controller 20 cm over the floor: a shallow ray meets it near)
      at = V(0, -1.7, 0); aim(0, -1, -0.3); fr(R, 'under'); at = V(0, 0, 0);   // (S4: the controller 10 cm under the floor, aimed down: the floor is behind it)
      for (const [k, s] of ${JSON.stringify(Object.entries(PTAIM[key] || {}))}) { let q = null; try { GL.world.updateMatrixWorld(true); q = eval(s); } catch (e) { R[k] = 'no point: ' + String(e).slice(0, 80); }
        if (q) { aimAt(q); fr(R, k); fr(R, k + '2'); const pm = XR.panelMeshes.map(m => m.visible); XR.panelMeshes.forEach(m => { m.visible = false; }); try { fr(R, k + '-nopanel'); } finally { XR.panelMeshes.forEach((m, i) => { m.visible = pm[i]; }); } } } });
    // (S4) a key's own points in story mode (PTSTORY), then explore mode again
    PTE('story-aim', R => { const PS = ${JSON.stringify(PTSTORY[key] || null)}; if (!PS || typeof APP.enterStory !== 'function') return; off();
      try { APP.enterStory(eval(PS.t)); APP.playing = false; { const ts = storyT(APP.t); updateSets(storyState(ts), ts, 1 / 60, true); } frm(); R.t = r(APP.t);
        for (const [k, s] of Object.entries(PS.aims)) { let q = null; try { GL.world.updateMatrixWorld(true); q = eval(s); } catch (e) { R[k] = 'no point: ' + String(e).slice(0, 80); }
          if (q) { aimAt(q); fr(R, k); const pm = XR.panelMeshes.map(m => m.visible); XR.panelMeshes.forEach(m => { m.visible = false; }); try { fr(R, k + '-nopanel'); } finally { XR.panelMeshes.forEach((m, i) => { m.visible = pm[i]; }); } } } }
      finally { APP.enterExplore(); xrUpdate({}); } });
    PTE('panel', R => { if (!BTN) return; off(); aimAt(toRoom(BTN)); fr(R, 'btn'); fr(R, 'btn2');
      if (BLANK) { aimAt(toRoom(BLANK)); fr(R, 'blank'); } if (NOFN) { aimAt(toRoom(NOFN)); fr(R, 'nofn'); } aimAt(toRoom(BTN)); fr(R, 'back'); });
    // the shell's things: HOST.collab.ray stood in for (its answers as shared.js makes them)
    const ray0 = HOST.collab.ray;
    const fake = (R, mk) => { HOST.collab.ray = function (i, o, d, near) { (R.near || (R.near = [])).push([i, near === Infinity ? 'Infinity' : r(near)]); return mk(o, d); }; R.fake = HOST.collab.ray !== ray0; };
    const uv = b => [b[0] / b[2].w, 1 - b[1] / b[2].h];
    for (const [n, mk] of [
      ['menu-btn', (o, d) => (BTN ? { kind: 'shell', panel: BTN[2] === XR.main ? 'main' : 'foot', u: uv(BTN)[0], v: uv(BTN)[1], point: d.clone().multiplyScalar(0.9).add(o), dist: 0.9 } : null)],
      ['menu-blank', (o, d) => (BLANK ? { kind: 'shell', panel: BLANK[2] === XR.main ? 'main' : 'foot', u: uv(BLANK)[0], v: uv(BLANK)[1], point: d.clone().multiplyScalar(0.8).add(o), dist: 0.8 } : null)],
      ['shell', (o, d) => ({ kind: 'shell', point: d.clone().multiplyScalar(0.7).add(o), dist: 0.7 })],
      ['shell-nopanel', (o, d) => ({ kind: 'shell', panel: 'zzz', u: 0.5, v: 0.5, point: d.clone().multiplyScalar(0.6).add(o), dist: 0.6 })]]) {
      PTE(n, R => { off(); try { fake(R, mk); aimAt(wc); fr(R, 'scene'); fr(R, 'scene2'); if (BTN) { aimAt(toRoom(BTN)); fr(R, 'panel'); } } finally { HOST.collab.ray = ray0; } });
    }
    // away from its station (HOST.room.away), aimed at the panel and at the scene
    PTE('away', R => { const rm0 = HOST.room, aw0 = rm0 ? rm0.away : null; off();
      try { if (rm0) rm0.away = () => true; else HOST.room = { away: () => true, inRoom: () => false, placing: () => false };
        if (BTN) { aimAt(toRoom(BTN)); fr(R, 'panel'); } aimAt(wc); fr(R, 'scene'); } finally { if (rm0) rm0.away = aw0; else HOST.room = rm0; } });
    // the Stories cards open, the world hidden, story mode: each at the scene and at the panel
    for (const [n, on, un] of [['stories', () => { const v = XR.stories; XR.stories = true; return () => { XR.stories = v; }; }],
      ['world-hidden', () => { const v = GL.world.visible; GL.world.visible = false; return () => { GL.world.visible = v; }; }],
      ['story-mode', () => { const v = APP.mode; APP.mode = 'story'; return () => { APP.mode = v; }; }]]) {
      PTE(n, R => { off(); const back = on(); try { aimAt(wc); fr(R, 'scene'); aim(0.2, -1, -0.8); fr(R, 'floor'); aim(1, 0.2, 0.3); fr(R, 'away'); if (BTN) { aimAt(toRoom(BTN)); fr(R, 'panel'); } } finally { back(); } });
    }
    // the controller gone while it carries the scene (no source; hidden), the trigger of a carrying hand (trigOnly) on the
    // scene and on the panel, a scene press held and moved and let go
    PTE('gone', R => { off(); aimAt(wc); frm(); xrGrab(c, true); R.g = pt(); const s0 = c.src; c.src = null; try { fr(R, 'nosrc'); } finally { c.src = s0; } fr(R, 'back'); });
    PTE('hidden', R => { off(); aimAt(wc); frm(); xrGrab(c, true); R.g = pt(); c.g.visible = false; try { fr(R, 'hid'); } finally { c.g.visible = true; } fr(R, 'back'); });
    PTE('trigonly', R => { off(); aimAt(wc); frm(); xrGrab(c, true); c.wantPress = true; fr(R, 'scene'); xrGrab(c, false); c.wantPress = false;
      if (BTN) { aim(-0.56, 0.04, -0.86); frm(); xrGrab(c, true); c.wantPress = true; aimAt(toRoom(BTN)); fr(R, 'panel'); } });
    PTE('press', R => { off(); aimAt(wc); frm(); c.wantPress = true; fr(R, 'p'); aimTurn(wc, 0.05); fr(R, 'm'); fr(R, 'm2'); xrRelease(c); R.rel = pt(); });
    PTE('slider', R => { if (!SLD) return; const { P, q } = SLD; off(); const y = q.y + q.h / 2;
      aimAt(toRoom([q.x + q.w * 0.3, y, P])); fr(R, 'on'); c.wantPress = true; fr(R, 'p'); aimAt(toRoom([q.x + q.w * 0.6, y, P])); fr(R, 'm');
      aimAt(wc); fr(R, 'offp'); xrRelease(c); R.rel = pt(); });
    // the second controller: at the scene, at the panel's button (its tick), then gone; the first controller aimed away
    PTE('ctrl1', R => { if (!c1) return; aimAt(wc); frm(); const q1 = c.hover && c.hover.point && c.hover.kind !== 'panel' ? c.hover.point.clone() : wc.clone(); off(); c1.src = { gamepad: { axes: [0, 0, 0, 0], buttons: [], hapticActuators: [] }, targetRayMode: 'tracked-pointer', handedness: 'left' };
      c1.g.visible = true; c1.g.matrixAutoUpdate = false; const p1 = () => XR.head.clone().add(V(-0.2, -0.1, -0.1).applyQuaternion(HQ()));
      try { lookC(c1, p1(), q1.clone().sub(p1())); fr(R, 'scene', c1); R.c0 = ctl(c);
        if (BTN) { const q = toRoom(BTN); lookC(c1, p1(), q.clone().sub(p1())); fr(R, 'panel', c1); fr(R, 'panel2', c1); }
        c1.wantPress = true; lookC(c1, p1(), q1.clone().sub(p1())); fr(R, 'press', c1); xrRelease(c1);
      } finally { c1.wantPress = false; c1.press = null; c1.src = null; c1.g.visible = false; }
      fr(R, 'gone', c1); });
    // the sticks: each condition of xrPoint's stick lines (aimed away from the scene and the panel unless said)
    const stk = (R, axes, setup) => { off(); c.src.gamepad.axes = axes; const back = setup ? setup() : null; try { fr(R, 'f1'); fr(R, 'f2'); } finally { if (back) back(); c.src.gamepad.axes = [0, 0, 0, 0]; } };
    PTE('stk', R => stk(R, [0, 0, 0.6, -0.6]));
    PTE('stk-x', R => stk(R, [0, 0, 0.6, 0]));
    PTE('stk-y', R => stk(R, [0, 0, 0, 0.6]));
    PTE('stk-small', R => stk(R, [0, 0, 0.15, -0.15]));
    PTE('stk-2axes', R => stk(R, [0.6, -0.6]));
    PTE('stk-nogp', R => stk(R, [0, 0, 0.6, -0.6], () => { const g = c.src.gamepad; c.src.gamepad = null; return () => { c.src.gamepad = g; }; }));
    PTE('stk-story', R => stk(R, [0, 0, 0.6, -0.6], () => { const v = APP.mode; APP.mode = 'story'; return () => { APP.mode = v; }; }));
    PTE('stk-press', R => stk(R, [0, 0, 0.6, -0.6], () => { aimAt(wc); frm(); c.wantPress = true; frm(); R.p = pt(); return null; }));
    PTE('stk-grab', R => stk(R, [0, 0, 0.6, -0.6], () => { aimAt(wc); frm(); xrGrab(c, true); R.g = pt(); return null; }));
    // (a grab the sticks do not steer: a tracked hand's, which has no stick of its own (stkCarry false); its gamepad's axes
    // pushed all the same, so the grab alone stops the view's stick lines)
    PTE('stk-grab-hand', R => stk(R, [0, 0, 0.6, -0.6], () => { aimAt(wc); frm(); xrGrab(c, true); c.src.hand = {}; R.g = pt(); return () => { delete c.src.hand; }; }));
    PTE('stk-walk', R => stk(R, [0, 0, 0.6, -0.6], () => { const X0 = HOST.xr, w0 = X0 ? X0.walking : null; if (X0) X0.walking = () => true; else HOST.xr = { walking: () => true }; return () => { if (X0) X0.walking = w0; else HOST.xr = X0; }; }));
    // (a controller the shell holds, HOST.extras.hold since v373: an extra's spaceship flying with it; an older tree's
    // HOST.extras.claims since v373, HOST.ships.claims before, so a copy from before it is held its own way)
    PTE('stk-ship', R => stk(R, [0, 0, 0.6, -0.6], () => { const E = HOST.extras; if (E && E.hold) { E.hold('test-hold', { claims: x => x === c.src }); return () => E.release('test-hold'); } const s0 = HOST.ships; HOST.ships = { claims: x => x === c.src }; return () => { HOST.ships = s0; }; }));
    PTE('stk-carry1', R => stk(R, [0, 0, 0.6, -0.6], () => { if (!c1) return null; c1.src = { gamepad: { axes: [0, 0, 0, 0], buttons: [], hapticActuators: [] }, targetRayMode: 'tracked-pointer', handedness: 'left' }; c1.g.visible = false; c1.grab = { target: 'globe' };
      return () => { R.c1 = [c1.grab, c1.hover ? c1.hover.kind : null]; c1.src = null; c1.grab = null; }; }));
    // a slider held and moved in story mode (the foot bar's track: it seeks), then explore mode again
    PTE('slider-story', R => { if (typeof APP.enterStory !== 'function') return; APP.enterStory(T_END * 0.5); APP.playing = false; xrUpdate({});
      let S2 = null; for (const P of [XR.foot, XR.main]) { if (S2 || !P || !P.mesh || !P.mesh.visible) continue; for (const q of P.regions) if (q.drag && q.w > 40 && P.at(q.x + q.w / 2, q.y + q.h / 2) === q) { S2 = { P, q }; break; } }
      R.found = S2 ? S2.q.id : null;
      try { if (S2) { const { P, q } = S2, y = q.y + q.h / 2; off(); aimAt(toRoom([q.x + q.w * 0.3, y, P])); fr(R, 'on'); c.wantPress = true; fr(R, 'p');
        aimAt(toRoom([q.x + q.w * 0.6, y, P])); fr(R, 'm'); aimAt(toRoom(BLANK || [q.x + q.w * 0.6, y - 200, P])); fr(R, 'offp'); aimAt(wc); fr(R, 'offs'); xrRelease(c); R.rel = pt(); } }
      finally { APP.enterExplore(); xrUpdate({}); } });
    for (const f of PW) f();
    O.pt = PT;
  }`}
  if (sfx0) sfxPlay = sfx0;
  c.wantPress = false; c.press = null;
  return JSON.stringify(O);
} finally { done(); } })()`;
// story mode at three moments (and the exposome inside its cloud chapter): 8 frames of xrPlace and the sets' update each
const STORY = key => `(() => { ${LIB} try {
  const O = {}, ts0 = [0.1, 0.5, 0.9].map(f => ['t' + f, T_END * f]);
  if (${key === 'exposome'}) { const ch = CH.find(c => c.key === 'cloud'); if (ch) ts0.push(['cloud', ch.a + 0.8 * (ch.b - ch.a)]); }
  for (const [n, t] of ts0) {
    APP.enterStory(t); APP.playing = false; APP.t = t;
    for (let i = 0; i < 8; i++) { tick(); const ts = storyT(APP.t), S = storyState(ts); xrPlace(storyCam(ts), 1 / 60); updateSets(S, ts, 1 / 60, true); }
    O[n] = st();
  }
  return JSON.stringify(O);
} finally { done(); } })()`;
// (T4) labels made as a headset makes them, and their look: each chapter at seven moments (a tenth to 95 %) in story mode (the sets' update and
// xrUpdate with the story's state, a frame each: its story and set labels made), then in explore mode a selection made
// by the story's own code where it labels what is picked (SEL: the nine stories whose explore labels are LBL.extra, kind
// 'extra', dropped and made again at each selection), two frames of xrUpdate; looks() after each part
const SEL = {
  airports: 'X.pillars = "deg"; selectAirport(NET.degOrd[0], false); updateExtraLabels();',
  proteins: 'X.pillars = "deg"; selectAirport(NET.degOrd[0], false); updateExtraLabels();',
  spatial: 'selectProtein(NET.cProt[0], false); updateExtraLabels();',
  endo: 'selectGene(0, false); updateExtraLabels();',
  lbi: 'openScene("int", false); selectProtein(0, false); updateExtraLabels();',
  micro: 'openScene("body", false); selectOrgan(MD.organs[0].name, false); updateExtraLabels();',
  nmd: 'selectGene(0, false); updateExtraLabels();',
  ovary: 'selectKind(Object.keys(KD)[0], false); updateExtraLabels();',
  pet: 'openScene("organs", false); { const c = ctlOf("organs", "view"); (X.ctl.organs = X.ctl.organs || {}).view = c.options.find(o => /net/i.test(o[0]) || /net/i.test(o[1]))[0]; } X.cmp = PD.D.table2.findIndex(r => !rowNets(r).some(n => n && NET_ALL.includes(n))); updateExtraLabels();',   // (pet: every organ has a label of its own; its explore label is a comparison the paper drew no network for)
};
const LBLS = key => `(() => { ${LIB} try {
  // (T4 review) the programs linked so far (xrWarm's among them), each a short hash of its cache key, sorted
  const progs = () => GL.renderer.info.programs.map(p => { let h = 0; for (const c of p.cacheKey) h = (h * 31 + c.charCodeAt(0)) | 0; return p.name + ' ' + (h >>> 0).toString(36); }).sort();
  const O = { progs: progs() };
  for (const ch of CH) for (const f of [0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 0.95]) {
    const t = ch.a + f * (ch.b - ch.a);
    APP.enterStory(t); APP.playing = false; APP.t = t;
    tick(); const ts = storyT(APP.t), S = storyState(ts); updateSets(S, ts, 1 / 60, true); xrUpdate(S);
  }
  O.story = looks();
  APP.enterExplore(); tick(); xrUpdate({});
  O.explore = looks();
  if (${JSON.stringify(SEL[key] || '')}) {
    try { eval(${JSON.stringify(SEL[key] || '0')}); O.selErr = null; } catch (e) { O.selErr = e.message; }
    tick(); xrUpdate({}); tick(); xrUpdate({});
    O.sel = looks();
  }
  // (T4 review) the labels in 3D (XR.lm 'fixed': each a sign in the scene's depth), two frames, then the faced ones back
  { const lm = XR.lm; XR.lm = 'fixed'; tick(); xrUpdate({}); tick(); xrUpdate({}); O.fixed = looks(); XR.lm = lm; tick(); xrUpdate({}); }
  // (T4 review) dropSprite gives each label's texture back to the card: three times every made label dropped (the GPU's
  // texture count before and after: it must fall by those whose texture was on the card) and made again by two frames
  const R = GL.renderer, mem = () => R.info.memory.textures;
  O.drops = [];
  for (let k = 0; k < 3; k++) {
    const made = [...LBL.extra, ...LBL.sets].filter(L => L.ltex), m0 = mem(), up = made.filter(L => R.properties.get(L.ltex.tex).__webglTexture).length;
    made.forEach(dropSprite); const m1 = mem();
    tick(); xrUpdate({}); tick(); xrUpdate({});
    O.drops.push({ made: made.length, up, fell: m0 - m1, back: mem() - m1, again: [...LBL.extra, ...LBL.sets].filter(L => L.ltex).length });
  }
  O.dropBad = O.drops.filter(d => d.fell !== d.up).length;
  O.progsEnd = progs();
  return JSON.stringify(O);
} finally { done(); } })()`;
// (S6) placing: frames of the story's own frame(now) in a pretend presenting session (XR.on, renderer.xr.isPresenting,
// the render a no-op for the block), so the frame hands xrPlace its dt as a headset's does; each frame records GL.world's
// position, quaternion and scale, XR.R, XR.hitR, XR.target, XR.globeBase, XR.inW, the inside view (XR.inV) and the cap
// (XR.cap, the fit's c). Every key: story mode at T_END x 0.3 (its first frame after a long gap, dt 0.1), the frame after
// lastNow = 0 (dt 0, as after entering), explore. cdk5: story times 5, 10.5, 20, 35, 45, 151, 264, 401 s (before, during
// and after standing inside, the trk and cut close-ups, landCdk5), some again at XR.size 1.37 with the scene moved and
// turned by the hands (XR.globeOff, XR.rot) and moving freely (XR.free); explore at the default view and the nearest zoom,
// each at size 1 and 1.37 moved and turned; Stand inside eased in (40 frames: the weight under and over 0.5) and out
// (40), the snap to 0, again at size 1.37 moved and turned; explore's ease out from 0.012 to the snap. cdk5 and the
// exposome: the story's weight at 0.005, 0.0015 and 0.0005 as the first window opens and closes. The exposome: story times 0.005, 10, 51, 100, 300, 493, 510 s
// (in, during and out of the cloud and end chapters, and outside them), some at size 1.37 moved and turned; explore with
// a keepClear set appearing at a close view (the cell: the cap eases with dt, 20 frames) and leaving, the cloud's From
// inside eased in (40) and out (40), the snap, again at size 1.37 moved and turned; the first frame after the cap was
// reset (XR.cap 0, lastNow 0), a frame after a 5 s gap. The block puts the size, the hands' place and turn, the mode back.
const PLACE = key => `(() => { ${LIB} try {
  const O = {}, xr = GL.renderer.xr, K0 = { pres: xr.isPresenting, on: XR.on, render: GL.renderer.render, free: XR.free };
  const pr = () => ({ p: ra(GL.world.position.toArray()), q: ra(GL.world.quaternion.toArray()), s: ra(GL.world.scale.toArray()), R: r(XR.R), hitR: r(XR.hitR),
    tg: ra(XR.target.toArray()), gb: ra(XR.globeBase.toArray()), inW: XR.inW === undefined ? 'u' : r(XR.inW), inV: XR.inV ? ra(XR.inV) : null,
    cap: XR.cap === undefined ? 'u' : r(XR.cap), fit: XR.fit ? r(XR.fit.c) : null, mode: APP.mode, scene: X.scene, v: APP.mode === 'explore' ? ra(orbit.cur.slice(0, 6)) : null });
  const run = (n, k, f) => { const L = O[n] = []; for (let i = 0; i < k; i++) { tick(); if (f) f(i); frame(W.T, null); L.push(pr()); } };
  // (story time ts to the narration's time: storyT is monotone)
  const tAt = ts => { let a = 0, b = T_END; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (storyT(m) < ts) a = m; else b = m; } return b; };
  const story = t => { APP.enterStory(t); APP.playing = false; APP.t = t; };
  const HANDS = () => { XR.size = 1.37; XR.globeOff.set(0.12, -0.07, 0.21); XR.rot.setFromAxisAngle(new THREE.Vector3(0.3, 1, 0.2).normalize(), 0.4); };
  const UNHANDS = () => { XR.size = 1; XR.globeOff.set(0, 0, 0); XR.rot.identity(); XR.free = K0.free; };
  XR.on = true; xr.isPresenting = true; GL.renderer.render = () => {};
  try {
    UNHANDS();
    if (typeof setInside === 'function') setInside(false, false);
    story(T_END * 0.3); run('st', 3);
    lastNow = 0; run('st0', 2);
    // (explore's view: the scene's authored default where it has one, rounded, its fly dropped: the live simulations'
    // views (flock, pass) otherwise start from where their live flock or school stood, which the real frames each page
    // drew before the drive move)
    APP.enterExplore();
    { const C = GL.sets[X.scene] && GL.sets[X.scene].cam, v = C && Array.isArray(C.default) ? view(X.scene, 'default') : orbit.cur;
      orbit.cur = v.slice(0, 6).map((x, i) => i === 0 ? 30 : Math.round(x * 10) / 10); orbit.to = null; }
    run('ex', 3);
    // (explore's view as a page may share it: nearer than any zoom and far out, the distance taken as it is: xrPlace's
    // floors and the size law's bounds)
    const at = (n, f, h) => { const v = orbit.cur.slice(0, 6); f(v); orbit.cur = v.slice(); orbit.to = null; if (h) HANDS(); run(n, 1); UNHANDS(); };
    const D = (n, d) => at(n, v => { v[2] = d; });
    D('exnear', 0.03); D('exfar', 60);
    // (and the pole, past the placing's pitch clamp; the hands' size, place and turn, then moving freely)
    at('expole', v => { v[1] = 89; }); at('exhands', () => {}, true); XR.free = true; at('exfree', () => {}, true);
    // (cdk5 and the exposome: the story's weight just over and under standing inside's threshold, 0.001, and under 0.01,
    // as the first window opens (win) and closes (wout, also with the hands): the samples at 0, 0.5 and 1 never reached a
    // weight between, so cdk5's threshold made 0.01 passed unseen (the review of S6); the story time found by bisection
    // on the story's own weight (standW, standB) over the window's two ramps; run last, so every earlier frame keeps
    // the history it had)
    const ramps = fn => { const S0 = ST.stand[0], wAt = (w, a, b, up) => { for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if ((fn(m) < w) === up) a = m; else b = m; } return (a + b) / 2; };
      for (const w of [0.005, 0.0015, 0.0005]) {
        story(tAt(wAt(w, S0[0], S0[1], true))); run('win' + w, 2);
        story(tAt(wAt(w, S0[2], S0[3], false))); run('wout' + w, 2); HANDS(); run('whout' + w, 1); UNHANDS();
      } };
    if (${key === 'cdk5'}) {
      for (const ts of [5, 10.5, 20, 35, 45, 151, 264, 383, 401]) { story(tAt(ts)); run('s' + ts, 2); }
      for (const ts of [10.5, 20, 151, 401]) { story(tAt(ts)); HANDS(); run('h' + ts, 2); XR.free = true; run('f' + ts, 1); UNHANDS(); }
      APP.enterExplore(); setInside(false, false);
      const dv = view('net', 'default').slice(0, 6);
      for (const [n, d] of [['def', dv[2]], ['near', xrMinD()]]) {
        const v = dv.slice(); v[2] = d;
        orbit.cur = v.slice(); orbit.to = null; run('x' + n, 2);
        orbit.cur = v.slice(); orbit.to = null; HANDS(); run('xh' + n, 2); XR.free = true; run('xf' + n, 1); UNHANDS();
      }
      // (a page's views: the size law's bounds, the floor of 5 cm, a target off the map (the limit's widest scale), the pole)
      const dv0 = () => { orbit.cur = dv.slice(); orbit.to = null; };
      dv0(); D('xtiny', 0.03); dv0(); D('xclose', 0.1); dv0(); D('xfar', 60); dv0(); at('xoff', v => { v[2] = 1; v[3] = 2.5; v[4] = 0; v[5] = 0; }); dv0(); at('xoffclose', v => { v[2] = 0.1; v[3] = 2.5; v[4] = 0; v[5] = 0; });
      dv0(); at('xpole', v => { v[1] = 89; }); dv0(); at('xhclose', v => { v[2] = 0.1; }, true);
      const inside = (n, k, h) => {
        openScene('bioproc', false); setInside(false, false); XR.inW = 0;
        orbit.cur = view('net', sceneCam()).slice(); orbit.to = null; if (h) HANDS();
        setInside(true, false); orbit.cur = view('net', sceneCam()).slice(); orbit.to = null; run(n + 'in', k);
        setInside(false, false); orbit.cur = view('net', sceneCam()).slice(); orbit.to = null; run(n + 'out', k);
        XR.inW = 0.00205; run(n + 'snap', 2); UNHANDS();
      };
      inside('i', 40, false); inside('ih', 20, true);
      // (explore's ease out from 0.012 through every weight under 0.01 down to the snap at 0.002, frame by frame)
      openScene('bioproc', false); setInside(false, false); orbit.cur = view('net', sceneCam()).slice(); orbit.to = null; XR.inW = 0.012; run('itail', 46);
      ramps(standW);
    }
    if (${key === 'exposome'}) {
      for (const ts of [0.0002, 0.005, 10, 51, 100, 300, 493, 510]) { story(tAt(ts)); run('s' + ts, 2); }
      for (const ts of [10, 51, 510]) { story(tAt(ts)); HANDS(); run('h' + ts, 2); XR.free = true; run('f' + ts, 1); UNHANDS(); }
      APP.enterExplore();
      const close = k => { openScene(k, false); const cs = Object.entries(GL.sets[k].cam || {}).filter(([n, c]) => n !== 'inside' && Array.isArray(c)).sort((a, b) => a[1][2] - b[1][2]); orbit.cur = (cs.length ? cs[0][1] : orbit.cur).slice(0, 6); orbit.to = null; };
      const prep = () => { if (typeof xrPrep === 'function') for (let i = 0; i < 50 && xrPrep(50); i++); };
      showView('cloud', 'default'); orbit.cur = view('cloud', 'default').slice(0, 6); orbit.to = null; run('xcloud', 2);
      const cv0 = () => { orbit.cur = view('cloud', 'default').slice(0, 6); orbit.to = null; XR.inW = 0; };
      cv0(); D('xtiny', 0.03); cv0(); D('xclose', 0.1); cv0(); D('xfar', 60); cv0(); at('xpole', v => { v[1] = 89; }); cv0();
      close('cell'); prep(); run('xcell', 20);
      showView('cloud', 'default'); orbit.cur = view('cloud', 'default').slice(0, 6); orbit.to = null; run('xback', 20);
      close('globe'); prep(); HANDS(); run('xhglobe', 12); UNHANDS();
      const inside = (n, k, h) => {
        showView('cloud', 'default'); orbit.cur = view('cloud', 'default').slice(0, 6); orbit.to = null; XR.inW = 0; if (h) HANDS();
        showView('cloud', 'inside'); orbit.cur = view('cloud', 'inside').slice(0, 6); orbit.to = null; run(n + 'in', k);
        showView('cloud', 'default'); orbit.cur = view('cloud', 'default').slice(0, 6); orbit.to = null; run(n + 'out', k);
        XR.inW = 0.00205; run(n + 'snap', 2); UNHANDS();
      };
      inside('i', 40, false); inside('ih', 20, true);
      close('cell'); XR.cap = 0; lastNow = 0; run('first', 3);
      W.T += 5000; run('gap', 2);
      ramps(standB);
    }
  } finally {
    UNHANDS(); xr.isPresenting = K0.pres; XR.on = K0.on; GL.renderer.render = K0.render;
    if (typeof setInside === 'function') setInside(false, false);
    if (typeof XR.inW === 'number') XR.inW = 0;
    APP.mode === 'explore' || APP.enterExplore();
  }
  return JSON.stringify(O);
} finally { done(); } })()`;
const END = `(() => { ${LIB} try {
  // (S2) xrStars on and off, from stars made dirty first (shown and hidden, an odd size), in VR and AR (XR.clear): what
  // it leaves on GL.stars; a story without stars gets a stand-in for the call, so a line that writes to them shows
  const starsT = {}, S0 = GL.stars, c0 = XR.clear, sv = S0 ? [S0.visible, S0.material.size] : null;
  if (!S0) GL.stars = { visible: 'dirt', material: { size: 0.77 } };
  for (const on of [true, false]) for (const clear of [true, false]) for (const vis of [true, false]) {
    GL.stars.visible = vis; GL.stars.material.size = 0.77; XR.clear = clear;
    xrStars(on);
    starsT[(on ? 'on' : 'off') + (clear ? 'VR' : 'AR') + (vis ? 'Shown' : 'Hidden')] = [js(GL.stars.visible), js(GL.stars.material.size)];
  }
  XR.clear = c0; if (S0) { S0.visible = sv[0]; S0.material.size = sv[1]; } else GL.stars = S0;
  // (S2) the reference space reset, from its state made dirty first (XR.needRecenter false, XRR.reset false and
  // XRR.move a stand-in): with a transform, with one that throws, with none, with no event; then as before
  const resetT = {}, rdirt = () => { XR.needRecenter = false; if (typeof XRR === 'object' && XRR) { XRR.reset = false; XRR.move = 'dirt'; } };
  const rrec = () => ({ need: XR.needRecenter, XRR: typeof XRR === 'object' && XRR ? { reset: js(XRR.reset), move: js(XRR.move) } : null });
  const M = { matrix: new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0.25, -0.5, 0.75, 1]) };
  for (const [n, e] of [['transform', { transform: { inverse: M } }], ['throws', { get transform() { throw new Error('(test)'); } }], ['none', { transform: null }], ['noEvent', undefined]]) {
    rdirt(); xrOnReset(e); resetT[n] = rrec();
  }
  rdirt();
  xrOnReset({ transform: null });
  const reset = { need: XR.needRecenter, XRR: typeof XRR === 'object' && XRR ? { reset: js(XRR.reset), move: js(XRR.move) } : null };
  lastNow = 5; xrFreshStart(); const clock = lastNow; const f = [APP.mode, XR.stories, XR.needRecenter, XR.lifeTo ? XR.lifeTo.toArray() : null];
  dirty(true);   // (left dirty where no end listener puts it back: END is the last block)
  xrEnded();
  const o = { f, clock, on: XR.on, own: own(), stars: GL.stars ? [GL.stars.visible, GL.stars.material.size] : null, wv: GL.world.visible, cap: XR.cap, tipI: XR.tipI,
    w: Array.from(GL.world.matrix.elements, r), grabs: XR.ctrls.map(c => c.grab), reset, resetT, starsT };
  if (typeof XRR === 'object' && XRR) o.XRR = js(XRR);
  if (typeof XRF === 'object' && XRF) o.XRF = js(XRF);
  if (GL.sets.robots && GL.sets.robots.room) { const R = GL.sets.robots, p = R.state ? R.state().player : null; o.robots = { room: R.room().kind, player: p ? [r(p.x), r(p.z), r(p.h), r(p.v), p.avatar] : null }; }
  return JSON.stringify(o);
} finally { done(); window.__xs = null; } })()`;
const sA = await serve(A), sB = await serve(B);
const url = s => `http://127.0.0.1:${s.address().port}/`;
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const settle = ms => new Promise(r => setTimeout(r, ms));
async function run(ctx, base, key, errs, hash = '') {
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(key + ': ' + (e.stack || e.message).split('\n').slice(0, 2).join(' | ')));
  p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(key + ': ' + m.text().slice(0, 200)); });
  await p.goto(`${base}index.html?nosw#${key}&t=0${hash ? '&' + hash : ''}`);
  await p.waitForFunction(k => typeof HOST === 'object' && HOST.curKey === k && HOST.cur && HOST.cur.peek('LOAD.done'), key, { timeout: 180000 });
  const rev = await p.evaluate(() => (typeof THREE === 'object' ? THREE.REVISION : ''));
  if (rev !== String(ctx.threeRev)) errs.push(`${key}: the page runs three.js r${rev}, not r${ctx.threeRev}`);
  await p.evaluate(() => HOST.cur.peek('APP.mode === "explore" || APP.enterExplore()'));
  // (the sets still building between frames: both copies wait for them, up to 90 s; the cards' queue, PRIME, is not
  // waited for: it can stay full on a page and changes nothing the tool records)
  const built = await p.waitForFunction(() => HOST.cur.peek('!GL.jobPend'), null, { timeout: 90000, polling: 250 }).then(() => true, () => false);
  await settle(1500);
  const out = {};
  const ms = {};
  Object.defineProperty(out, 'ms', { value: ms, enumerable: false });
  const ev = async (n, s) => { const t0 = Date.now(); try { out[n] = JSON.parse(await p.evaluate(s => HOST.cur.peek(s), s)); } catch (e) { out[n] = 'ERROR ' + e.message.split('\n')[0]; } ms[n] = Date.now() - t0; };
  await ev('prep', PREP);
  if (!built) out.prep = 'still building after 90 s';
  await ev('a', EX(key, false));
  // (PRE on the fixed clock too: a scene opened stamps X.t0)
  if (PRE[key]) { await ev('pre', `(() => { ${LIB} try { ${PRE[key].src} return '1'; } finally { done(); } })()`); await ev('room', EX(key, PRE[key].keep)); }
  if (!ORIGIN) await ev('story', STORY(key));
  if (!ORIGIN) await ev('place', PLACE(key));
  if (!ORIGIN) await ev('lbls', LBLS(key));
  await ev('end', END);
  // (which way the story ran, for a story with the headset layer's switch: printed, not compared)
  Object.defineProperty(out, 'arm', { value: await p.evaluate(k => ((HOST.factories[k] || {}).layer || {}).ran || '', key), enumerable: false });
  await p.close();
  return out;
}
const flat = (o, pre = '', acc = {}) => { if (o && typeof o === 'object') { for (const k of Object.keys(o)) flat(o[k], pre + '.' + k, acc); } else acc[pre] = o; return acc; };
const mkctx = async (texts, rev, tree) => {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 600 }, serviceWorkers: 'block' });
  await routeThree(ctx, rev, tree); ctx.threeRev = rev || defaultRev(tree);
  await ctx.addInitScript(() => {
    try { localStorage.setItem('collabAutoWelcome', 'off'); localStorage.setItem('collabAutoAll', 'off'); localStorage.setItem('tutorialHold', 'off'); localStorage.setItem('runAuto', 'off'); } catch (e) { /* */ }
    // (the page's own Math.random seeded from its start: a story that draws from it while it builds draws alike in both copies)
    let s = 987654321; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  });
  if (texts) await ctx.route(/\/packages\/([a-z][a-z0-9-]*)\/main\.js(\?|$)/, async (route, req) => {
    const k = new URL(req.url()).pathname.split('/').slice(-2)[0], f = path.join(texts, 'packages', k, 'main.js');
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'no ' + f });
    return route.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'Cache-Control': 'no-store' }, body: fs.readFileSync(f, 'utf8') });
  });
  return ctx;
};
const cA = await mkctx(null, THREE_A, A), cB = await mkctx(BTEXTS, THREE_B, B);
console.log(`xrsame: ${A} against ${B}${BTEXTS ? ` (its story texts from ${BTEXTS})` : ''}; ${EXACT ? 'exact: no rounding,' : 'rounded to 4 places,'} tolerance ${TOL} x max(1, |a|); the head ${ORIGIN ? 'at the origin (--origin)' : 'seated at XR_SEATS[0] (1.8, 1.6, 1.8, 37 degrees)'}; a fixed-step clock and a seeded Math.random`);
if (THREE_A || THREE_B) console.log(`   three.js: before r${THREE_A || defaultRev(A)}, after r${THREE_B || defaultRev(B)}`);
for (const [k, why] of Object.entries(NOISE)) console.log(`   left out for ${k}: ${why.map(x => x[0] + ' (' + x[1] + ')').join('; ')}`);
const t00 = Date.now();
let differ = 0, total = 0;
for (const key of KEYS) {
  if (CANNOT[key]) { console.log(`${key.padEnd(10)} cannot be opened: ${CANNOT[key]}`); continue; }
  const t0 = Date.now(), eA = [], eB = [];
  let oA, oB;
  try { [oA, oB] = await Promise.all([run(cA, url(sA), key, eA), run(cB, url(sB), key, eB, BHASH || '')]); }
  catch (e) { console.log(`${key.padEnd(10)} did not open: ${e.message.split('\n')[0]}${eA.length || eB.length ? `\n   errors before: ${[...new Set(eA)].join(' || ') || '-'}\n   errors after:  ${[...new Set(eB)].join(' || ') || '-'}` : ''}`); differ++; continue; }
  const fA = flat(oA), fB = flat(oB), keys = [...new Set([...Object.keys(fA), ...Object.keys(fB)])];
  const left = (NOISE[key] || []).map(x => new RegExp(x[0]));
  const used = keys.filter(k => !left.some(re => re.test(k)));
  const bad = used.filter(k => {
    const a = fA[k], b = fB[k];
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) > TOL * Math.max(1, Math.abs(a));
    return a !== b;
  });
  total += used.length; if (bad.length) differ++;
  const errsIn = Object.entries(fA).filter(([k, v]) => typeof v === 'string' && v.startsWith('ERROR ')).map(([k, v]) => `${k}: ${v}`);
  console.log(`${key.padEnd(10)}${oA.arm || oB.arm ? ` (${oA.arm || '-'} against ${oB.arm || '-'})` : ''} ${used.length} values, ${bad.length} differ${keys.length > used.length ? ` (${keys.length - used.length} left out by name)` : ''} [${((Date.now() - t0) / 1000).toFixed(0)} s: ${Object.entries(oB.ms || {}).map(([n, v]) => n + ' ' + (v / 1000).toFixed(0)).join(', ')}]${bad.length ? ': ' + bad.slice(0, 12).map(k => `${k} ${JSON.stringify(fA[k])} -> ${JSON.stringify(fB[k])}`).join('; ') : ''}`);
  for (const e of errsIn.slice(0, 4)) console.log('   block error: ' + e);
  const nw = (oA.a && oA.a.nowrap) || [];
  if (nw.length) console.log(`   could not rebind (state only for these): ${nw.join(' ')}`);
  if (OUT) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, `xr-${key}.json`), JSON.stringify({ before: oA, after: oB }, null, 1)); }
  const ea = [...new Set(eA)], eb = [...new Set(eB)];
  if (ea.length || eb.length) console.log('   errors before:', ea.join(' || ') || '-', '\n   errors after: ', eb.join(' || ') || '-');
}
console.log(`xrsame: ${KEYS.length} keys, ${total} values compared, ${differ} keys differ; ${((Date.now() - t00) / 1000).toFixed(0)} s in all`);
await browser.close(); sA.close(); sB.close();
process.exit(differ ? 1 : 0);
