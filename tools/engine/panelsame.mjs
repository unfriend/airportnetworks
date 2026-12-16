// Does a refactor change the stories' headset panels? Draws each story's main panel and footer (XR.main, XR.foot:
// drawMain/sigMain, drawFoot/sigFoot) off-headset on their canvases, in two copies of the app, at 24 paused story
// moments, one playing moment, explore mode, every tab and scene, the keyboard open on each tab that draws it (a story
// with one: the tabs found by painting each with the keyboard shut and open, a story whose keyboard no tab draws
// reported) and the Stories screen, and compares the change signature, the clickable regions and the pixels exactly.
// Then the click-through: at explore mode and at each tab, every tab button (id tab:...) and every footer button is
// pressed (region.fn(), the moment set up afresh before each) and the state after it compared: X's scalars, APP.mode,
// orbit.to, XR.kbd.open, XR.stories, LANG where the story has it (and more than one language: T1), the main panel's signature. The pass story's moments run twice, the second
// time in German (setLang('de', false): the device's choice not stored). Written for step 1b of the packages plan and
// extended for the independence plan (slice S1).
// Steady: after the story has loaded and its sets have finished building (GL.jobPend), the page's frame loop is stopped;
// each moment then runs on a fixed clock (performance.now steps 1/60 s a frame) and a seeded Math.random, followed by
// FRAMES frames run by hand (frame(now) on that clock) in place of the old 400 ms of real time (the playing moment:
// the same frames, so its story time is the same in both copies). --live keeps the old way (the loop running, 400 ms of
// real time a moment, 50 ms playing, which may differ by itself). Base against base reports 0 differ for every key.
// Slice S5 (the panels' hint, footer, main panel, tabs and story pane): every frame run by hand also ticks both panels
// as a headset's xrUpdate does (panelTick on the fixed clock), and each moment records A REDRAW COUNT for each panel (its
// draws P.nd, whole uploads tex.version and band sends P.faded) over the moment's frames and over a QUIET stretch after
// it (0.4 s in which nothing is changed: a panel that redraws there redraws by itself), compared exactly; story moments
// enter story mode afresh (until S5 the German twins of the story moments ran in explore mode, left there by the moment
// before them); moments of their own per story (EXTRA: the hint free and anchored, curCh not set yet, cdk5 inside and
// out, the tutorial's practice paused, at each mark and running, dive's switch off, robots' room setup offered, each in
// story or explore mode); a moment may set state only round its paint (paint-only: curCh null, robots' fake session)
// and puts its state back after (post). The click-through also runs at the keyboard moments, at two story moments (every
// main and footer button) and at the extra moments that say so, and at explore mode the main panel's header buttons
// (sound, recenter, stories, mode, language, dive's switch) too; each press is made after the panels have caught up
// with the moment (4 frames ticked), and after it 4 frames are ticked and recorded: the redraws the press caused, each
// panel's signature, a hash of a fresh paint of each, and whether the panel as the ticks left it equals that fresh
// paint (false: a stale panel, its signature missed what changed); the press's own effects that last (the Stories
// cards, the sound, the language, dive's switch, Recenter's flag) are put back after. Each key prints what its moments
// reached (REACH: the values of the names its branches test, and the regions some draw) and its quiet stretches that
// redrew. --only <regex>: only the moments whose name matches (a deliberate change's run). (S5, builder B) Also
// drawMain's header in a stand-in room placing at an All stories circle and with the shell's home unable to show the
// Stories screen, a tab pointed at (the one on show and another), lbi's keyboard left open on Scenes, robots' pane too
// long for its room setup; robots' live rows (P.lb, liveBlock) are compared. (The S5 review) robots' room setup is offered
// in a stand-in virtual room (XRR.kind set round the paint), so its room line is drawn ('No room setup found ...'; until
// then roomLine() was '' and the line's place, size, colour and weight went unchecked), and once still being looked for
// (cap:find) and in a real room (cap:real: none offered; cap:real:x: explore names the room).
// usage: node tools/engine/panelsame.mjs <before dir> <after dir> [--keys a,b] [--out dir] [--live] [--b-texts dir] [--no-clicks] [--only re]
//        [--count] [--harvest dir] [--ab name=value,...] [--sweep]
// (slice T1, the shared text memo) Three switches that only report, none of them changes what is compared: --count
// prints for each key, in both copies, the measureText calls and the real font sets (calls of the context's own font
// setter, counted on its prototype before the page loads) of a cold paint (the text memo TXW cleared, where a copy has
// one) and of a warm repaint straight after, for each panel at a story moment, explore mode and each tab; --harvest dir
// writes dir/<key>.json, every distinct call of wrapLines, textBlock, fitText and fitTitle the first copy's moments made
// (its font, text and widths: tools/engine/textsame.mjs --from dir reads them); --ab name=value sets bench switches in
// the SECOND copy (a stand-in HOST.bench.ab), such as engine.text=0 (the memo off: the same pixels, today's counts).
// (--keys studio: the studio's own drive, tools/studio/same.mjs panels, with --out and --against; alone)
// --three <rev>: both copies on that three.js (each page's /three.min.js answered with its tree's copy of it and
// three-compat.js; three.js stage 1, tools/lib/three.mjs); --b-three <rev>: the second copy only. A tree's own default
// (r187, or r128 in a tree from before the flip) routes nothing.
// --out dir: the pictures of each moment that differs. --b-texts dir: the second copy's packages/<key>/main.js served
// from dir (page.route), a base's story texts on this checkout's shell. Run in batches of about 4 keys under
// `timeout 590`: each key's seconds and the run's are printed.
import fs from 'fs'; import http from 'http'; import path from 'path'; import crypto from 'crypto';
import { routeThree, threeArg, defaultRev } from '../lib/three.mjs';
const ARGS = process.argv.slice(2), opt = n => { const i = ARGS.indexOf(n); return i >= 0 ? ARGS[i + 1] : null; };
const A = path.resolve(ARGS[0]), B = path.resolve(ARGS[1]);
const ALL = 'airports,proteins,spatial,lbi,nmd,endo,pet,micro,ovary,qubits,mutation,topo,soil,pass,flock,robots,tutorial,cdk5,dive,exposome,ppicell,zoom,crowds,cellstress,hello';
const KEYS = (opt('--keys') || ALL).split(',');   // (the design room's 'design' until v217: parked)
const CANNOT = {};   // (a story it cannot open, by key, and why: none since the hidden landing package went, v292)
const OUT = opt('--out'), LIVE = ARGS.includes('--live'), CLICKS = !ARGS.includes('--no-clicks');
const THREE_A = threeArg(ARGS), THREE_B = threeArg(ARGS, '--b-three') ?? THREE_A;
const COUNT = ARGS.includes('--count'), HARVEST = opt('--harvest') ? path.resolve(opt('--harvest')) : null;
const ABSET = Object.fromEntries((opt('--ab') || '').split(',').filter(Boolean).map(x => { const i = x.indexOf('='), v = x.slice(i + 1); let j; try { j = JSON.parse(v); } catch (e) { j = v; } return [x.slice(0, i), j]; }));
const BTEXTS = opt('--b-texts') ? path.resolve(opt('--b-texts')) : null;
const SWEEPON = ARGS.includes('--sweep'), HOVAB = !!ABSET['engine.hover'];   // (T3: the pointing sweep; with --ab engine.hover=1 its counts are reported, not compared)
const FRAMES = 4, QUIET = 24, ONLY = opt('--only') ? new RegExp(opt('--only')) : null;
// (the studio's move onto the shared engine, E2a) the studio is not a story: `--keys studio` hands the run to
// tools/studio/same.mjs panels (its own moments in the generated test scene, compared exactly; --out and --against), alone;
// ALL never names it
if (KEYS.includes('studio')) {
  if (KEYS.length > 1 || BTEXTS || LIVE || ONLY) { console.log('panelsame: the studio runs alone (--keys studio), without --b-texts, --live or --only'); process.exit(2); }
  if (THREE_A || THREE_B) { console.log('panelsame: the studio\'s drive (tools/studio/same.mjs) takes no --three or --b-three yet (three.js stage 1, step 5)'); process.exit(2); }
  const { spawnSync } = await import('child_process'), { fileURLToPath } = await import('url');
  const r = spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'studio', 'same.mjs'), 'panels', A, B, '--exact', ...(OUT ? ['--out', OUT] : []), ...(opt('--against') ? ['--against', opt('--against')] : [])], { stdio: 'inherit' });
  process.exit(r.status === null ? 1 : r.status);
}
// (S5) moments of a story's own, after the scenes and the keyboard: [name, src, { clicks, pre, post }]; clicks 'all' (every main
// and footer button), 'hdr' (the main panel's tabs and header buttons and every footer button), 'tf' (tabs and footer);
// pre and post: code run round the paint only (no frame runs with it); post also after the moment's clicks
const STORY = i => `XR.stories = false; XR.kbd.open = false; APP.mode === "story" || APP.enterStory(0); APP.playing = false; APP.t = T_END * ${(i + 0.5) / 24}; `;
const EXPL = 'XR.stories = false; XR.kbd.open = false; APP.playing = false; APP.mode === "explore" || APP.enterExplore(); ';
const HINT = [   // (every story: the hint line's states; HOST.anchor.on is a getter: replaced for the moment, put back)
  ['free', STORY(5) + 'window.__fr = XR.free; XR.free = true; 0', { post: 'XR.free = window.__fr;' }],
  ['anchored', STORY(5) + 'window.__an = Object.getOwnPropertyDescriptor(HOST.anchor, "on"); Object.defineProperty(HOST.anchor, "on", { get: () => true, configurable: true }); 0', { post: 'Object.defineProperty(HOST.anchor, "on", window.__an);' }],
  ['anchored:x', EXPL + 'window.__an = Object.getOwnPropertyDescriptor(HOST.anchor, "on"); Object.defineProperty(HOST.anchor, "on", { get: () => true, configurable: true }); 0', { clicks: 'hdr', post: 'Object.defineProperty(HOST.anchor, "on", window.__an);' }],
  ['free:x', EXPL + 'window.__fr = XR.free; XR.free = true; 0', { post: 'XR.free = window.__fr;' }],
  ['curnull', STORY(5) + '0', { pre: 'window.__cc = curCh; curCh = null;', post: 'curCh = window.__cc;' }],
  // (a later chapter too: pass's hint differs while the fish are life size, its first chapters, and after)
  ['free:t15', STORY(15) + 'window.__fr = XR.free; XR.free = true; 0', { post: 'XR.free = window.__fr;' }],
  ['anchored:t15', STORY(15) + 'window.__an = Object.getOwnPropertyDescriptor(HOST.anchor, "on"); Object.defineProperty(HOST.anchor, "on", { get: () => true, configurable: true }); 0', { post: 'Object.defineProperty(HOST.anchor, "on", window.__an);' }],
  // (in a shared room the room's grip hint takes the hint's place: a stand-in room round the paint, inheriting the
  // shell's, in it and not placing)
  // (gripLocked: the room's lock on the grip, which HOST.anchor.locked(kind) reads in a room: pass's fish hint)
  ...[['room', 5, false], ['room:t15', 15, false], ['room:locked', 5, true]].map(([n, i, lk]) => [n, STORY(i) + '0', { pre: `window.__hr = HOST.room; HOST.room = Object.create(window.__hr || {}, { inRoom: { value: () => true }, placing: { value: () => false }, gripLocked: { value: () => ${lk} }, gripHint: { value: "Grip: the room\'s own hint (a stand-in)" } });`, post: 'HOST.room = window.__hr;' }]),
  // (S5, builder B: drawMain's header in its other branches, for the stories whose drawMain moves: a stand-in room that is
  // placing at an All stories circle (xrAllHere: the Stories button that sends everyone there back to its cards), and the
  // shell's home unable to show the Stories screen (xrHomeOK false: no Stories button), each round the paint only)
  ...[['room:all', 5], ['room:all:x', -1]].map(([n, i]) => [n, (i < 0 ? EXPL : STORY(i)) + '0', { pre: `window.__hr = HOST.room; HOST.room = Object.create(window.__hr || {}, { inRoom: { value: () => true }, placing: { value: () => true }, allHere: { value: () => true }, gripLocked: { value: () => false }, gripHint: { value: "Grip: the room\'s own hint (a stand-in)" } });`, post: 'HOST.room = window.__hr;' }]),
  ...[['nohome', 5], ['nohome:x', -1]].map(([n, i]) => [n, (i < 0 ? EXPL : STORY(i)) + '0', { pre: 'window.__hd = Object.getOwnPropertyDescriptor(HOST, "home"); Object.defineProperty(HOST, "home", { value: null, configurable: true, writable: true });', post: 'if (window.__hd) Object.defineProperty(HOST, "home", window.__hd); else delete HOST.home;' }]),
];
// (robots' room, round the paint: XRR's kind, t0, walls and blocks set, and put back by RBACK)
const RROOM = (kind, t0, w, b) => `window.__xr = [XRR.kind, XRR.t0, XRR.walls, XRR.blocks]; XRR.kind = '${kind}'; XRR.t0 = ${t0}; XRR.walls = ${w}; XRR.blocks = ${b};`;
const RBACK = '[XRR.kind, XRR.t0, XRR.walls, XRR.blocks] = window.__xr;';
// (step 15) the keyboard open on a tab with q typed, [name, q, clicks, more set up first], each put back after (post)
const KQ = (tab, list, post = '') => list.map(([n, q, clicks, more]) => ['kq:' + n, EXPL + `X.tab = "${tab}"; (typeof pickTab === 'function' ? pickTab : showTab)("${tab}"); ${more || ''}XR.kbd.open = true; XR.kbd.q = ${JSON.stringify(q)}; 0`,
  { clicks, post: 'XR.kbd.open = false; XR.kbd.q = ""; ' + post }]);
const EXTRA = {
  cdk5: [
    ['inside', EXPL + 'openScene("bioproc"); setInside(true); 0', { clicks: 'hdr' }],
    ['inside:off', EXPL + 'openScene("bioproc"); setInside(false); 0', { clicks: 'hdr' }],
    // (the footer's Whole scene flies to the scene's own view, sceneCam(): 'default' on the map of processes, else
    // 'centre' or the landscape's 'land')
    ['view:centre:x', EXPL + 'openScene("partners"); 0', { clicks: 'hdr' }],
    ['view:land:x', EXPL + 'openScene("disease"); 0', { clicks: 'hdr' }],
  ],
  // (lbi: a scene that sets X.side, so the footer's whole-view button is pressed with a side to clear)
  tutorial: [
    ['pr:pause', EXPL + 'practiceToggle(false); 0', { clicks: 'hdr' }],
    ...[0, 1, 2, 3, 4].map(i => [`pr:mk:${i}`, EXPL + `practiceToggle(false); practiceMark(${i}, true); 0`, { clicks: i === 0 || i === 4 ? 'hdr' : null }]),
    ['pr:run', EXPL + 'practiceToggle(true); 0', { clicks: 'hdr' }],
  ],
  dive: [
    ['sur:off', STORY(5) + 'diveSurSet(false); 0', { clicks: 'all', post: 'diveSurSet(true);' }],
    ['sur:off:x', EXPL + 'diveSurSet(false); 0', { clicks: 'hdr', post: 'diveSurSet(true);' }],
  ],
  // (robots: its room setup is offered only in a session that can run it: a stand-in session round the paint)
  // (the S5 review: the room line it draws, roomLine(), is '' while XRR.kind is '', so the stand-in room is a virtual one
  // too, found long ago (XRR.t0 far back: 'No room setup found ...'); cap:find a virtual room still being looked for
  // ('Finding your room ...'); cap:real and cap:real:x a real room with walls and furniture (no room setup offered: the
  // story pane draws none; explore names the room). XRR's kind, t0, walls and blocks are put back after)
  robots: [...Array.from({ length: 24 }, (_, i) => [`cap:t${i}`, STORY(i) + '0', { pre: 'window.__xs = XR.session; XR.session = { initiateRoomCapture() {} }; ' + RROOM('virtual', -1e12, 0, 0), post: 'XR.session = window.__xs; ' + RBACK }]),
    ['cap:find', STORY(5) + '0', { pre: 'window.__xs = XR.session; XR.session = { initiateRoomCapture() {} }; ' + RROOM('virtual', 'performance.now() + 1e9', 0, 0), post: 'XR.session = window.__xs; ' + RBACK }],
    ['cap:real', STORY(5) + '0', { pre: 'window.__xs = XR.session; XR.session = { initiateRoomCapture() {} }; ' + RROOM('real', -1e12, 2, 1), post: 'XR.session = window.__xs; ' + RBACK }],
    ['cap:real:x', EXPL + '0', { pre: 'window.__xs = XR.session; XR.session = { initiateRoomCapture() {} }; ' + RROOM('real', -1e12, 1, 3), post: 'XR.session = window.__xs; ' + RBACK }],
    // (S5, builder B: a chapter whose pane leaves no room for the room setup, y + 150 >= P.h - 110: a long paragraph of
    // stand-in text added to the chapter on show round the paint, the stand-in session too, both taken away after)
    ['cap:long', STORY(12) + '0', { pre: 'window.__xs = XR.session; XR.session = { initiateRoomCapture() {} }; window.__lp = document.createElement("p"); window.__lp.textContent = "Stand-in text. ".repeat(300); (ST.items.find(i => i.ch === curCh) || ST.items[0]).sec.appendChild(window.__lp);', post: 'XR.session = window.__xs; window.__lp.remove();' }]],
  // (S5, builder B: the keyboard left open on the Scenes tab: lbi's pane draws the keyboard only on the Proteins tab)
  // (T2: pass's cell tab with each quick protein picked, its partners named by place, and with each move played, the
  // proteins that lose or gain partners: the story's own measures there, drawCellPane; both put back after)
  pass: [...Array.from({ length: 8 }, (_, i) => [`cell:prot:${i}`, EXPL + `X.tab = "cell"; pickTab("cell"); setMove("none"); selectProtein(QUICK_PROT[${i}]); 0`, { post: 'selectProtein(-1); setMove("none");' }]),
    ...Array.from({ length: 7 }, (_, i) => [`cell:move:${i}`, EXPL + `X.tab = "cell"; pickTab("cell"); selectProtein(-1); setMove(MOVE_KEYS()[${i}] || "none"); 0`, { post: 'selectProtein(-1); setMove("none");' }])],
  lbi: [['side:x', EXPL + 'openScene("sankey"); 0', { clicks: 'hdr' }], ['kbdopen:scenes', EXPL + 'X.tab = "scenes"; showTab("scenes"); XR.kbd.open = true; XR.kbd.q = "ab"; 0', { clicks: 'tf', post: 'XR.kbd.open = false; XR.kbd.q = "";' }],
    // (step 15: the search parts) its keyboard with nothing typed (the tip), a route typed (Find route pressed: the route
    // found), a name with suggestions, one with none, and while routing (the From and the To end's hint)
    ...KQ('protein', [['empty', '', 'all'], ['route', 'TP53 TO BRCA1', 'all'], ['tp', 'TP5', 'all'], ['none', 'ZZQX', null],
      ['from', 'EG', null, 'XR.routing = true; XR.pick = "from";'], ['to', 'CAS', 'all', 'XR.routing = true; XR.pick = "to";']], 'xrClearPath(); XR.routing = false;')],
  // (step 15) endo's and nmd's keyboards: nothing typed, a name with digits (its suggestions, Choose pressed), one with none
  endo: KQ('genes', [['empty', '', 'all'], ['snap', 'SNAP2', 'all'], ['none', 'ZZQX', null], ['part', 'SYNAPS', null]]),
  nmd: KQ('genes', [['empty', '', 'all'], ['myh', 'MYH', 'all'], ['none', 'ZZQX', null], ['proc', 'SARCOMERE', null]]),
  // (step 18: airports on the shared keyboard) on the Airport tab nothing typed (the tip), a code with suggestions (Choose
  // pressed: the airport picked), none, a route (Find route pressed: the Paths tab and its route); on the Paths tab the From
  // and the To end's hint, each pick filling its end
  airports: [...KQ('airport', [['empty', '', 'all'], ['am', 'AM', 'all'], ['none', 'ZZQX', null], ['route', 'AMS TO SYD', 'all']], 'xrClearPath(); selectAirport(-1, false);'),
    ...KQ('path', [['from', 'US', 'all', 'XR.pick = "from";'], ['to', 'TIK', 'all', 'XR.pf = A("USH"); XR.pick = "to";']], 'xrClearPath(); XR.pf = XR.pt = -1; XR.pick = "from";')],
  // (plan row PL, 16 December 2026: proteins and spatial on the shared keyboard, their KBD and searchItem stated) the same
  // moments: nothing typed (the tip), a symbol with suggestions (Choose pressed), none, a path (Find path pressed: the
  // Paths tab and its path, its ends filled); on the Paths tab the From and the To end's hint, each pick filling its end
  proteins: [...KQ('airport', [['empty', '', 'all'], ['tp', 'TP5', 'all'], ['none', 'ZZQX', null], ['route', 'TP53 TO BRCA1', 'all']], 'xrClearPath(); selectAirport(-1, false);'),
    ...KQ('path', [['from', 'EG', 'all', 'XR.pick = "from";'], ['to', 'BRC', 'all', 'XR.pf = NET.code.indexOf("TP53"); XR.pick = "to";']], 'xrClearPath(); XR.pf = XR.pt = -1; XR.pick = "from";')],
  spatial: [...KQ('protein', [['empty', '', 'all'], ['eg', 'EG', 'all'], ['none', 'ZZQX', null], ['route', 'EGF TO SRF', 'all']], 'xrClearPath(); selectProtein(-1, false);'),
    ...KQ('path', [['from', 'SR', 'all', 'XR.pick = "from";'], ['to', 'SR', 'all', 'XR.pf = NET.sym.indexOf("EGF"); XR.pick = "to";']], 'xrClearPath(); XR.pf = XR.pt = -1; XR.pick = "from";')],
};
const STORY_CLICKS = ['t3', 't18'];
// buttons drawn and compared but not pressed, by id: [a pattern, the reason] (printed)
const NOPRESS = [['^sound$', 'the shell\'s sound switch (audioToggle, HOST.audio.toggle): its label follows the audio context, which resumes in real time, not on the fixed clock (base against base differed); the button itself is compared with the panel']];   // (story moments whose every main and footer button is pressed)
// what each key's moments reached (printed): [label, an expression in the story's scope]; and regions some draw
const REACH_ALL = [['mode', 'APP.mode'], ['curCh', 'curCh ? 1 : null'], ['playing', 'APP.playing'], ['free', 'XR.free'], ['anchor', 'HOST.anchor.on'], ['stories', 'XR.stories'], ['kbd', 'XR.kbd.open'], ['homeOK', 'xrHomeOK()']];
const REACH = {
  airports: [['color', 'X.color'], ['pillars', 'X.pillars']], proteins: [['color', 'X.color'], ['pillars', 'X.pillars']], spatial: [['color', 'X.color'], ['cell', 'X.cell']],
  cdk5: [['inside', 'X.inside'], ['turn', 'X.turn'], ['scene', 'X.scene'], ['sceneCam', 'sceneCam()']], lbi: [['tab', 'X.tab'], ['side', 'X.side']],
  pass: [['LANG', 'LANG'], ['lifeOn', 'GL.lifeOn'], ['tab', 'X.tab'], ['scene', 'X.scene'], ['turn', 'X.turn']],
  tutorial: [['run', 'PR.run'], ['mk', 'PR.mk']], dive: [['DSUR', 'DSUR.on']], robots: [['capture', 'typeof canCapture === "function" && canCapture()'], ['live', '(ST.items.find(i => i.ch === curCh) || ST.items[0]).sec.querySelectorAll("[data-live]").length']],
};
const REGS = { dive: ['^sur:'], robots: ['^room:setup$'], pass: ['^lang:', '^home$'], cdk5: ['^home$'], lbi: ['^home$', '^tab:'], tutorial: ['^play$', '^next$'] };
// values of the click-through left out of the comparison, by key: [a pattern of the flattened name, the reason] (printed)
const NOISE = {
  pass: [['^\\.to\\.\\d+$', 'orbit.to after a click: explore mode\'s camera follows the fish school (following, e4_explore.js), a live simulation whose state when the tool stops the frame loop differs between two pages; the panels themselves are compared in full']],
};
// (S5) text in a signature that is real time, by key: [a pattern, its stand-in, the reason] (printed): replaced in both
// copies' signatures (moments and clicks) before they are compared
const SIGNORM = {
  ppicell: [['Built in \\d+ ms', 'Built in N ms', 'the cell\'s build time (s.ms, measured in real time while the page loaded), in sigMainX straight after explore mode is first entered (the click-through\'s Explore now at a story moment); the panel\'s pixels are compared in full']],
};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
const serve = dir => new Promise(res => { const s = http.createServer((q, r) => {
  const p = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(dir) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(r);
}).listen(0, '127.0.0.1', () => res(s)); });
const sA = await serve(A), sB = await serve(B), url = s => `http://127.0.0.1:${s.address().port}/`;
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const settle = ms => new Promise(r => setTimeout(r, ms));
// (each block in the story's scope, HOST.cur.peek: the fixed clock and the seeded generator, put back at its end)
const WRAP = body => LIVE ? `(() => { ${body} })()` : `(() => {
  const W = window.__ps || (window.__ps = { T: 1e7, seed: 12345 }), pn0 = performance.now, mr0 = Math.random;
  performance.now = () => W.T; Math.random = () => { W.seed = (Math.imul(W.seed, 1664525) + 1013904223) >>> 0; return W.seed / 4294967296; };
  // (frames by hand: the story's frame on the fixed clock; the scene's picture is not drawn, as nothing here reads it)
  // (S5: and both panels ticked after each, as xrUpdate does in a headset; CNT: their draws, whole uploads and band sends)
  const frames = n => { const rr = GL.renderer.render; GL.renderer.render = () => {}; try { for (let i = 0; i < n; i++) { W.T += 1000 / 60; frame(W.T, null); if (XR.main) { panelTick(XR.main, W.T); panelTick(XR.foot, W.T); } } } finally { GL.renderer.render = rr; } };
  const CNT = () => [XR.main, XR.foot].map(P => [P.nd || 0, P.tex.version, P.faded || 0]);
  const HSH = P => { const d = new Uint32Array(P.ctx.getImageData(0, 0, P.w, P.h).data.buffer); let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return (h >>> 0).toString(16); };
  const FRESH = P => { const ctx = P.ctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, P.w, P.h); ctx.globalAlpha = 1; ctx.textBaseline = 'top'; ctx.textAlign = 'left'; P.regions = []; panelPaint(ctx, P); };
  const RD = (a, b) => a.map((x, j) => x.map((v, k) => v - b[j][k]).join('/')).join(' ');
  try { ${body} } finally { performance.now = pn0; Math.random = mr0; } })()`;
// (S5) live simulations held still at the start, by key: [code, the reason] (printed)
const HELD = {
  pass: ['{ const F = GL.sets.fish, o = F.update; F.update = function (S, ...a) { return o.call(this, Object.assign({}, S, { fish_hunt: 0, fish_shark: 0 }), ...a); }; }', 'no shark sent (the fish set\'s update given fish_hunt and fish_shark 0): a shark\'s coming and going follow the live simulation\'s steps, whose clock and fraction (tSim, acc) come from the real-time frames each page drew before the loop stopped; with the quiet stretches (S5) base against base differed about one run in seven at such a step (the fish pane\'s shark count, X.so, and sigMainX\'s sharks()). The shark lines are the fish pane\'s, the story\'s own drawTabPane, which no slice moves'],
};
const PREP = key => WRAP(`HOST.renderer.setAnimationLoop(null); lastNow = 0; if (typeof X.t0 === 'number') X.t0 = W.T; if (typeof X.sway === 'number') X.sway = 0; ${HELD[key] ? HELD[key][0] + ';' : ''} frames(30); return 1;`);
// paint both panels as panelTick would, and return what they show
const PAINT = (pre = '', post = '') => `(() => { const out = {}; ${pre}
  for (const [n, P] of [['main', XR.main], ['foot', XR.foot]]) {
    const ctx = P.ctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, P.w, P.h);
    ctx.globalAlpha = 1; ctx.textBaseline = 'top'; ctx.textAlign = 'left'; P.regions = [];
    let err = '';
    try { panelPaint(ctx, P); } catch (e) { err = String(e); }
    out[n] = { sig: P.sig(), img: P.cv.toDataURL(), regions: JSON.stringify(P.regions.map(r => [r.id, Math.round(r.x), Math.round(r.y), Math.round(r.w), Math.round(r.h)])), err, lb: JSON.stringify(P.lb || null) };
  }
  ${post}
  return JSON.stringify(out); })()`;
// the click: the moment set up again, the panels painted (their regions and functions), one button pressed, the state
// (S5) after the panels caught up with the moment (frames ticked), and then: the redraws the press caused over 4 ticked
// frames, each panel's signature and fresh paint, and whether the panel as left equals the fresh paint (else stale);
// then the press's lasting effects put back (the cards, the sound, the language, dive's switch, Recenter's flag)
const CLICK = (src, pn, id) => WRAP(`${src}; frames(${FRAMES});
  const st0 = XR.stories, nr0 = XR.needRecenter, l0 = typeof LANG === 'undefined' ? null : LANG, a0 = typeof AUD !== 'undefined' && AUD && typeof AUD.on === 'function' ? AUD.on() : null, d0 = typeof DSUR === 'object' ? DSUR.on : null;
  const P = XR['${pn}'], ctx = P.ctx; ctx.setTransform(1, 0, 0, 1, 0, 0); P.regions = []; try { panelPaint(ctx, P); } catch (e) { /* the paint's error is compared above */ }
  const R = P.regions.find(r => r.id === ${JSON.stringify(id)});
  let err = '';
  const c0 = CNT();
  if (!R) err = 'no region'; else if (typeof R.fn !== 'function') err = 'no function'; else try { R.fn(); } catch (e) { err = String(e).slice(0, 160); }
  const sc = {}; for (const k of Object.keys(X)) { const v = X[k]; if (v === null || ['number', 'string', 'boolean'].includes(typeof v)) sc[k] = v; }
  const M = XR.main; let sig = ''; try { sig = M.sig(); } catch (e) { sig = 'sig error'; }
  const out = { err, X: sc, mode: APP.mode, to: orbit.to ? Array.from(orbit.to) : null, kbd: XR.kbd.open, stories: XR.stories, lang: typeof LANG === 'undefined' || (typeof LANGS !== 'undefined' && LANGS.length < 2) ? null : LANG, sig, rc: XR.needRecenter };
  try { frames(${FRAMES}); out.rd = RD(CNT(), c0);
    out.after = [XR.main, XR.foot].map(Q => { const left = HSH(Q); FRESH(Q); const fresh = HSH(Q); return [Q.sig(), fresh, left === fresh, Q.regions.length]; });
  } catch (e) { out.afterErr = String(e).slice(0, 160); }
  try { XR.stories = st0; XR.needRecenter = nr0;
    if (l0 !== null && LANG !== l0) setLang(l0, false);
    if (a0 !== null && AUD.on() !== a0) audioToggle();
    if (d0 !== null && DSUR.on !== d0) diveSurSet(d0);
  } catch (e) { out.undoErr = String(e).slice(0, 160); }
  return JSON.stringify(out);`);
// (--harvest) every distinct call of the four text helpers, recorded in the story's scope (each name rebound to a recorder
// that calls the story's own function): the font the context has (its own getter), the text (a text that is no string
// as its type and value) and the widths (a width that is no finite number as a word)
const HARV = `(() => { if (window.__thv) return 0; const R = window.__thv = new Map(), FD = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');
  const N = v => (typeof v === 'number' && Number.isFinite(v) ? v : { n: String(v) }), T = v => (typeof v === 'string' ? v : { t: typeof v, v: String(v) });
  const rec = a => { if (R.size < 300000) { const k = JSON.stringify(a); if (!R.has(k)) R.set(k, 1); } };
  const w0 = wrapLines, b0 = textBlock, f0 = fitText, t0 = fitTitle;
  wrapLines = function (ctx, text, maxW) { rec(['w', FD.get.call(ctx), T(text), N(maxW)]); return w0.apply(this, arguments); };
  textBlock = function (ctx, text, x, y, maxW, px, lh, color, weight, maxLines) { rec(['b', T(text), N(maxW), px, lh, weight === undefined ? null : weight, maxLines === undefined ? null : maxLines]); return b0.apply(this, arguments); };
  fitText = function (ctx, text, maxW) { rec(['f', FD.get.call(ctx), T(text), N(maxW)]); return f0.apply(this, arguments); };
  fitTitle = function (ctx, text, x, y, maxW, px, lh, color, weight, min, two) { rec(['t', T(text), N(maxW), px, lh, weight === undefined ? null : weight, min, !!two]); return t0.apply(this, arguments); };
  return 1; })()`;
// (--count) a panel painted as panelTick paints it whole, cold (the memo cleared) and then warm, its calls counted
const COUNTPAINT = `(() => { const C = window.__cnt, out = {};
  const paint = P => { const ctx = P.ctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, P.w, P.h); ctx.globalAlpha = 1; ctx.textBaseline = 'top'; ctx.textAlign = 'left'; P.regions = []; C.m = 0; C.f = 0; try { panelPaint(ctx, P); } catch (e) { return [-1, -1]; } return [C.m, C.f]; };
  for (const [n, P] of [['main', XR.main], ['foot', XR.foot]]) { if (typeof TXW === 'object' && TXW && typeof TXW.clear === 'function') TXW.clear(); const cold = paint(P), warm = paint(P); out[n] = [...cold, ...warm]; }
  return JSON.stringify(out); })()`;
// (T3, --sweep) the pointing sweep, after a moment's own record, in the story's scope on the fixed clock. Its own run
// (the click-through and the moments' records stay as they were; with --no-clicks the run is mostly the sweep). Steps:
// both panels painted whole through panelTick (P.last emptied), the clock moved on 0.5 s by frames (frame() and the
// panels, as a headset's xrUpdate ticks them) with the story playing in story mode (its text and fades move as they do
// while playing) and the live simulations running, then for each panel (main, then foot) its region ids, each once:
// nothing to a, a to b (neighbours), b to nothing, ..., each step the hover set as xrUpdate sets it (P.hover = the id
// under the ray) and 5 ticks (panelTick on both panels, 1/60 s apart, so the 60 ms throttle passes; robots' livePatch
// too, which a headset's frame calls after xrUpdate); then 'run': 70 frames (1.2 s) with nothing pointed at. After each
// step: the panel's pixels as the ticks left them (hash), whether a fresh whole paint of the same state on a canvas of
// its own (P's fields kept and put back) is the same byte for byte (stale when not), whether the pixels the texture
// would hold equal the canvas (a shadow canvas: a whole upload, a new tex.version at a tick's end, copies the canvas,
// each panelPatch call draws its rectangle into it; stale texture when not), the signature, the regions, and what the
// step did: draws P.nd, whole uploads tex.version, band sends P.faded, patches and patched pixels (counted at
// panelPatch, whether or not the texture is on a GPU: what a headset would send), hover patches P.hovPatched. The panel
// pointed at must equal its fresh paint in each copy; the other panel and 'run' may lag as designed (the foot's knob within
// its second, a moment's stand-in put back), so there the two copies' answers are compared; the texture must equal the
// canvas, but that with the hover patches on (--ab engine.hover=1) it may lag away from the rectangles a step sent (what the
// signature does not hold, the foot's knob within its second, a fade between its steps, which a whole upload carries
// along: counted and printed), never next to one (a patch torn at its edge). Hello takes about 25 s with --no-clicks.
// (the T3 review) With --ab engine.hover=1 the counts are not compared, but a key fails where the second copy's sweep pointed
// at a panel's regions and that panel made no hover patch, and where the switch flipped while the story runs (FLIP) is not
// followed: a panelTick that read the switch once passed before.
const SWEEP = (pre, post) => WRAP(`
  const CTXST = ['lineCap', 'lineJoin', 'miterLimit', 'lineDashOffset', 'lineWidth', 'strokeStyle', 'fillStyle', 'shadowBlur', 'shadowColor', 'shadowOffsetX', 'shadowOffsetY', 'globalCompositeOperation', 'imageSmoothingEnabled', 'imageSmoothingQuality', 'filter', 'direction', 'fontKerning', 'letterSpacing', 'wordSpacing', 'textRendering', 'fontStretch', 'fontVariantCaps', 'font'];
  const S = window.__sw || (window.__sw = { cv: document.createElement('canvas'), sh: new Map(), sv: new Map(), rs: new Map(), pc: 0, px: 0 });
  if (!S.on) { S.on = 1; const o = panelPatch; panelPatch = function (P, cv, x, y) { S.pc++; S.px += cv.width * cv.height; if (S.rs.has(P)) S.rs.get(P).push([x, y, cv.width, cv.height]); const sh = S.sh.get(P); if (sh) { const c = sh.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(x, y, cv.width, cv.height); c.drawImage(cv, x, y); } return o.apply(this, arguments); }; }
  const PS = [XR.main, XR.foot];
  for (const P of PS) if (!S.sh.has(P)) { const c = document.createElement('canvas'); c.width = P.w; c.height = P.h; S.sh.set(P, c); S.sv.set(P, -1); }
  const sync = () => { for (const P of PS) if (P.tex.version !== S.sv.get(P)) { S.sv.set(P, P.tex.version); const c = S.sh.get(P).getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, P.w, P.h); c.drawImage(P.cv, 0, 0); } };
  const tk = n => { for (let i = 0; i < n; i++) { W.T += 1000 / 60; for (const P of PS) panelTick(P, W.T); if (typeof livePatch === 'function') livePatch(); sync(); } };
  const fr = n => { const rr = GL.renderer.render; GL.renderer.render = () => {}; try { for (let i = 0; i < n; i++) { W.T += 1000 / 60; frame(W.T, null); for (const P of PS) panelTick(P, W.T); if (typeof livePatch === 'function') livePatch(); sync(); } } finally { GL.renderer.render = rr; } };
  const px = (cv, w, h) => new Uint32Array(cv.getContext('2d').getImageData(0, 0, w, h).data.buffer);
  const hs = d => { let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return (h >>> 0).toString(16); };
  const hz = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(16); };
  const eq = (a, b) => { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
  const fresh = P => { const cv = S.cv = document.createElement('canvas'); cv.width = P.w; cv.height = P.h;   // (a canvas of its own each time: a context's state left by another paint is not a fresh paint's)
    const c = cv.getContext('2d'), keep = {}; for (const k of Object.keys(P)) if (k !== 'ctx') keep[k] = P[k];
    // (the panel's own context carries what its last paint left, lineCap and the like, into its next whole paint: a paint
    // that sets no line cap, the search field's magnifier, comes out as that left it; so the fresh paint starts from it too)
    const pc = P.ctx; for (const k of CTXST) if (k in pc) try { c[k] = pc[k]; } catch (e) { /* not settable */ } c.setLineDash(pc.getLineDash());
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, P.w, P.h); c.globalAlpha = 1; c.textBaseline = 'top'; c.textAlign = 'left';
    P.regions = []; if (P.drawn) P.drawn = []; if (P.bars) P.bars = []; if (P.pickers) P.pickers = [];
    P.cx = c;   // (P.ctx is the scratch context meanwhile: a story's paint that draws through P.ctx, crowds' readBlock, draws there too)
    try { panelPaint(c, P); } catch (e) { return null; } finally { for (const k of Object.keys(P)) if (k !== 'ctx' && !(k in keep)) delete P[k]; for (const k in keep) P[k] = keep[k]; }
    return px(cv, P.w, P.h); };
  const cnt = () => PS.map(P => [P.nd || 0, P.tex.version, P.faded || 0, P.hovPatched || 0]).concat([[S.pc, S.px]]);
  // (the texture against the canvas: 1 the same; 'lag' different only away from the rectangles sent in the step, what the
  // signature does not hold and a whole upload would have carried along (the foot's knob within its second); 0 different
  // next to a rectangle sent, a patch torn at its edge)
  const tex = (P, left, sh) => { if (eq(left, sh)) return 1; const R = S.rs.get(P) || [];
    for (let i = 0; i < left.length; i++) if (left[i] !== sh[i]) { const x = i % P.w, y = (i - x) / P.w; for (const r of R) if (x >= r[0] - 1 && x < r[0] + r[2] + 1 && y >= r[1] - 1 && y < r[1] + r[3] + 1) return 0; }
    return 'lag'; };
  const rec = (name, c0) => { const c1 = cnt(); const o = { n: name, d: c1.map((x, j) => x.map((v, k) => v - c0[j][k])), p: [] };
    for (const P of PS) { const left = px(P.cv, P.w, P.h), f = fresh(P), sh = px(S.sh.get(P), P.w, P.h);
      if (f && !eq(left, f) && name.startsWith(P === XR.main ? 'main:' : 'foot:') && !S.dump) S.dump = [name, P.cv.toDataURL(), S.cv.toDataURL()];   // (--out: the first stale step's pictures)
      o.p.push([hs(left), f ? (eq(left, f) ? 1 : 0) : 'paint error', tex(P, left, sh), hz(P.sig()), hz(JSON.stringify(P.regions.map(r => [r.id, Math.round(r.x), Math.round(r.y), Math.round(r.w), Math.round(r.h)])))]); }
    return o; };
  const out = [];
  for (const P of PS) { P.hover = null; P.last = ''; }
  fr(5);
  const pl = APP.playing; if (APP.mode === 'story') APP.playing = true; fr(30); APP.playing = pl; fr(5);
  ${pre}
  if (${JSON.stringify(!!pre)}) { for (const P of PS) P.last = ''; tk(5); }   // (a moment's stand-in, which its signature may not hold, painted and sent whole first)
  for (const [j, P] of PS.entries()) {
    const ids = [...new Set(P.regions.map(r => r.id))], seq = [];
    for (let i = 0; i < ids.length; i += 2) { seq.push(ids[i]); if (i + 1 < ids.length) seq.push(ids[i + 1]); seq.push(null); }
    for (const id of seq) { const c0 = cnt(); for (const Q of PS) S.rs.set(Q, []); P.hover = id; tk(5); out.push(rec((j ? 'foot' : 'main') + ':' + id, c0)); }
  }
  ${post}
  { const c0 = cnt(); for (const Q of PS) S.rs.set(Q, []); for (const P of PS) P.hover = null; fr(70); out.push(rec('run', c0)); }
  return JSON.stringify(out);`);
// (T3 review, --sweep with --ab engine.hover=1) the switch flipped while the story runs, in the second copy only: at explore
// mode, the main panel pointed at its first 4 regions (each, then nothing; 5 ticks each) with engine.hover 0, then 1, then 0
// again, the hover patches of each stretch counted; they must follow the switch (0, above 0, 0): a panelTick that read the
// switch once (at load, or at the first tick) and kept it fails. The switch is put back after
const FLIP = WRAP(`${EXPL}frames(${FRAMES});
  const P = XR.main, tk = n => { for (let i = 0; i < n; i++) { W.T += 1000 / 60; panelTick(XR.main, W.T); panelTick(XR.foot, W.T); if (typeof livePatch === 'function') livePatch(); } };
  P.hover = null; P.last = ''; tk(5);
  const ids = [...new Set(P.regions.map(r => r.id))].slice(0, 4), v0 = window.__ab['engine.hover'], out = [];
  try { for (const v of [0, 1, 0]) { window.__ab['engine.hover'] = v; P.hover = null; tk(5); const c0 = P.hovPatched || 0; for (const id of ids) { P.hover = id; tk(5); P.hover = null; tk(5); } out.push((P.hovPatched || 0) - c0); } }
  finally { window.__ab['engine.hover'] = v0; P.hover = null; tk(5); }
  return JSON.stringify([ids.length, out]);`);
const flat = (o, pre = '', acc = {}) => { if (o && typeof o === 'object') { for (const k of Object.keys(o)) flat(o[k], pre + '.' + k, acc); } else acc[pre] = o; return acc; };
const h = s => crypto.createHash('md5').update(s).digest('hex').slice(0, 8);
async function open(ctx, base, key, errs, which) {
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push((e.stack || e.message).split('\n')[0]));
  await p.goto(`${base}index.html?nosw#${key}&t=0`);
  await p.waitForFunction(k => typeof HOST === 'object' && HOST.curKey === k && HOST.cur && HOST.cur.peek('LOAD.done'), key, { timeout: 240000 });
  const rev = await p.evaluate(() => (typeof THREE === 'object' ? THREE.REVISION : ''));
  if (rev !== String(ctx.threeRev)) errs.push(`the page runs three.js r${rev}, not r${ctx.threeRev}`);
  if (!LIVE) await p.waitForFunction(() => HOST.cur.peek('!GL.jobPend'), null, { timeout: 90000, polling: 250 }).catch(() => errs.push('still building after 90 s'));
  await settle(1500);
  if (!LIVE) await p.evaluate(s => HOST.cur.peek(s), PREP(key));
  // (the switches in window.__ab, which the stand-in reads at each call: the sweep's flip changes them while the story runs)
  if (which === 'B' && Object.keys(ABSET).length) await p.evaluate(o => { window.__ab = Object.assign({}, o); HOST.bench = Object.assign(Object.create(HOST.bench || null), { ab: (n, d) => (Object.prototype.hasOwnProperty.call(window.__ab, n) ? window.__ab[n] : d) }); }, ABSET);
  if (which === 'A' && HARVEST) await p.evaluate(s => HOST.cur.peek(s), HARV);
  return p;
}
const peek = (p, src) => p.evaluate(s => HOST.cur.peek(s), src);
const mkctx = async (texts, rev, tree) => {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 600 }, serviceWorkers: 'block' });
  await routeThree(ctx, rev, tree); ctx.threeRev = rev || defaultRev(tree);
  if (!LIVE) await ctx.addInitScript(() => { let s = 987654321; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; });
  // (--count: measureText and the font setter counted on the prototype, before any page script takes the setter)
  if (COUNT) await ctx.addInitScript(() => { const C = window.__cnt = { m: 0, f: 0 }, CP = CanvasRenderingContext2D.prototype, mt = CP.measureText, fd = Object.getOwnPropertyDescriptor(CP, 'font');
    CP.measureText = function (t) { C.m++; return mt.call(this, t); };
    Object.defineProperty(CP, 'font', { configurable: true, enumerable: fd.enumerable, get: fd.get, set(v) { C.f++; fd.set.call(this, v); } }); });
  if (texts) await ctx.route(/\/packages\/([a-z][a-z0-9-]*)\/main\.js(\?|$)/, async (route, req) => {
    const k = new URL(req.url()).pathname.split('/').slice(-2)[0], f = path.join(texts, 'packages', k, 'main.js');
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'no ' + f });
    return route.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'Cache-Control': 'no-store' }, body: fs.readFileSync(f, 'utf8') });
  });
  return ctx;
};
console.log(`panelsame: ${A} against ${B}${BTEXTS ? ` (its story texts from ${BTEXTS})` : ''}; ${LIVE ? 'live (the loop running, real time: the playing moment may differ by itself)' : `a fixed clock and a seeded Math.random, ${FRAMES} frames by hand a moment`}; signature, regions and pixels exact${CLICKS ? '; the click-through' : ''}`);
if (THREE_A || THREE_B) console.log(`   three.js: before r${THREE_A || defaultRev(A)}, after r${THREE_B || defaultRev(B)}`);
for (const [re, why] of NOPRESS) console.log(`   not pressed: ${re} (${why})`);
for (const [k, L] of Object.entries(SIGNORM)) for (const [re, to, why] of L) console.log(`   in signatures for ${k}: /${re}/ read as '${to}' (${why})`);
for (const [k, [c, why]] of Object.entries(HELD)) console.log(`   held still for ${k}: ${c} (${why})`);
for (const [k, why] of Object.entries(NOISE)) console.log(`   left out for ${k}: ${why.map(x => x[0] + ' (' + x[1] + ')').join('; ')}`);
const t00 = Date.now();
let bad = 0;
for (const key of KEYS) {
  if (CANNOT[key]) { console.log(`${key.padEnd(10)} cannot be opened: ${CANNOT[key]}`); continue; }
  const t0 = Date.now();
  const cA = await mkctx(null, THREE_A, A), cB = await mkctx(BTEXTS, THREE_B, B);
  const eA = [], eB = [];
  let pA, pB;
  try { [pA, pB] = await Promise.all([open(cA, url(sA), key, eA, 'A'), open(cB, url(sB), key, eB, 'B')]); }
  catch (e) { console.log(key, 'did not load', e.message.split('\n')[0]); bad++; await cA.close(); await cB.close(); continue; }
  const base = [];
  for (let i = 0; i < 24; i++) base.push(['t' + i, STORY(i) + '0', { clicks: STORY_CLICKS.includes('t' + i) ? 'all' : null }]);
  base.push(['playing', 'APP.t = T_END * 0.3; APP.playing = true; 0']);
  base.push(['explore', EXPL + '0', { clicks: 'hdr' }]);
  const tabs = JSON.parse(await peek(pB, 'JSON.stringify(typeof TABS === "undefined" ? [] : TABS.map(t => t[0]))'));
  for (const t of tabs) base.push(['tab:' + t, `APP.playing = false; APP.mode === "explore" || APP.enterExplore(); X.tab = ${JSON.stringify(t)}; (typeof pickTab === 'function' ? pickTab : showTab)(${JSON.stringify(t)}); 0`, { clicks: 'tf' }]);
  // (S5, builder B: a tab pointed at, the tab on show and another, round the paint: the tab strip's hover)
  if (tabs.length > 1) for (const [n, t] of [['hover:on', tabs[0]], ['hover:off', tabs[1]]]) base.push([n, `APP.playing = false; APP.mode === "explore" || APP.enterExplore(); X.tab = ${JSON.stringify(tabs[0])}; (typeof pickTab === 'function' ? pickTab : showTab)(${JSON.stringify(tabs[0])}); 0`, { pre: `window.__hv = XR.main.hover; XR.main.hover = ${JSON.stringify('tab:' + t)};`, post: 'XR.main.hover = window.__hv;' }]);
  const scenes = JSON.parse(await peek(pB, 'JSON.stringify(typeof SCENES === "undefined" ? [] : SCENES.map(t => t[0]))'));
  for (const s of scenes) base.push(['scene:' + s, `X.tab = TABS && TABS.some(t => t[0] === 'scenes') ? 'scenes' : X.tab; typeof showTab === 'function' && showTab(X.tab); openScene(${JSON.stringify(s)}); 0`]);
  // (the keyboard, a story that has one (KROWS): drawn only on the tabs that search (lbi 'protein', nmd and endo 'genes',
  // airports and proteins 'airport' and 'path', spatial 'protein' and 'path'), so the tabs that draw it are found in both
  // copies (each tab painted with the keyboard shut and open: a tab whose picture changes) and each gets a moment; the
  // lists must match, and a story with KROWS whose keyboard no tab draws is reported, so a keyboard not drawn cannot pass)
  const pre = [];
  if (await peek(pB, 'typeof KROWS !== "undefined"')) {
    const kt = t => `APP.playing = false; APP.mode === "explore" || APP.enterExplore(); X.tab = ${JSON.stringify(t)}; (typeof pickTab === 'function' ? pickTab : showTab)(${JSON.stringify(t)}); `;
    const found = await Promise.all([pA, pB].map(async p => {
      const L = [];
      for (const t of tabs) {
        const im = [];
        for (const on of [false, true]) { await peek(p, WRAP(`${kt(t)}XR.kbd.open = ${on}; XR.kbd.q = ${on ? '"ab"' : '""'}; frames(${FRAMES}); return 0;`)); im.push(JSON.parse(await peek(p, PAINT())).main.img); }
        if (im[0] !== im[1]) L.push(t);
      }
      await peek(p, WRAP('XR.kbd.open = false; XR.kbd.q = ""; return 0;'));
      return L;
    }));
    if (found[0].join() !== found[1].join()) pre.push(`kbd: the keyboard drawn on tabs ${found[0].join(',') || 'none'} | ${found[1].join(',') || 'none'}`);
    if (!found[0].length || !found[1].length) pre.push(`kbd: a story with KROWS whose keyboard no tab draws (${found[0].length ? 'after' : 'before'})`);
    for (const t of [...new Set([...found[0], ...found[1]])]) base.push(['kbd:' + t, `${kt(t)}XR.kbd.open = true; XR.kbd.q = "ab"; 0`, { clicks: 'tf', post: 'XR.kbd.open = false; XR.kbd.q = "";' }]);
  }
  for (const m of [...HINT, ...(EXTRA[key] || [])]) base.push(m);
  base.push(['stories', 'XR.kbd.open = false; XR.stories = true; 0']);
  const moments = base.map(m => m.slice());
  // (the pass story in German too: the device's language, not stored; T1, 9 December 2026: a story on the shared words parts
  // only where it lists German, LANGS, and its language compared only where it has more than one, as above)
  if (await peek(pB, 'typeof setLang === "function" && typeof LANG !== "undefined" && (typeof LANGS === "undefined" || LANGS.includes("de"))')) {
    moments.push(['de', 'XR.stories = false; setLang("de", false); 0']);
    for (const [n, src, o] of base) moments.push(['de:' + n, src, o]);
  }
  const run = ONLY ? moments.filter(m => ONLY.test(m[0])) : moments;
  const reachX = [...REACH_ALL, ...(REACH[key] || [])], REACHSRC = `JSON.stringify([${reachX.map(r => `(() => { try { return ${r[1]}; } catch (e) { return 'err'; } })()`).join(', ')}])`;
  const reached = reachX.map(() => new Map()), regSeen = (REGS[key] || []).map(() => []), quiet = [];
  const diffs = [...pre], clicked = [], ids = new Set();
  const SWT = { ms: 0, steps: 0, stale: { before: 0, after: 0 }, tstale: { before: 0, after: 0 }, lag: { before: 0, after: 0 }, tot: [0, 1].map(() => [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0]]), hp: [[0, 0], [0, 0]] };   // (hp: the second copy's steps pointing at a region of each panel, and that panel's hover patches)
  for (const [n, src, o = {}] of run) {
    const body = src.replace(/; 0$/, '; return 0;');
    const r = await Promise.all([pA, pB].map(async p => {
      let rd, rq, rc;
      try { if (LIVE) await peek(p, src); else [rd, rc] = JSON.parse(await peek(p, WRAP(`const c0 = CNT(); const v = (() => { ${body} })(); frames(${FRAMES}); return JSON.stringify([RD(CNT(), c0), ${REACHSRC}]);`))); } catch (e) { return { e: String(e).split('\n')[0] }; }
      if (LIVE) await settle(n.endsWith('playing') ? 50 : 400);
      let out; try { out = JSON.parse(await peek(p, PAINT(o.pre ? WRAP(o.pre + ' return 0;') + ';' : '', o.pre && o.post ? WRAP(o.post + ' return 0;') + ';' : ''))); } catch (e) { return { e: 'paint: ' + String(e).split('\n')[0] }; }
      if (!LIVE) try { rq = await peek(p, WRAP(`const c0 = CNT(); frames(${QUIET}); return RD(CNT(), c0);`)); } catch (e) { rq = 'error ' + String(e).split('\n')[0]; }
      out.rd = rd; out.rq = rq; out.reach = rc ? JSON.parse(rc) : null;
      return out;
    }));
    if (r[0].e || r[1].e) { if (r[0].e !== r[1].e) diffs.push(`${n}: step error ${r[0].e} | ${r[1].e}`); continue; }
    if (r[0].rd !== r[1].rd) diffs.push(`${n}: redraws over the moment (main draws/uploads/sends foot ...) ${r[0].rd} | ${r[1].rd}`);
    if (r[0].rq !== r[1].rq) diffs.push(`${n}: redraws over the quiet stretch ${r[0].rq} | ${r[1].rq}`);
    if (JSON.stringify(r[0].reach) !== JSON.stringify(r[1].reach)) diffs.push(`${n}: reached ${JSON.stringify(r[0].reach)} | ${JSON.stringify(r[1].reach)}`);
    if (r[1].rq && !/^0\/0\/0 0\/0\/0$/.test(r[1].rq)) quiet.push(`${n} ${r[1].rq}`);
    (r[1].reach || []).forEach((v, j) => { const k = JSON.stringify(v); if (!reached[j].has(k)) reached[j].set(k, n); });
    const allRegs = [...JSON.parse(r[1].main.regions), ...JSON.parse(r[1].foot.regions)].map(x => x[0]);
    (REGS[key] || []).forEach((re, j) => { const m = allRegs.filter(id => new RegExp(re).test(id)); if (m.length) regSeen[j].push(n); });
    for (const pn of ['main', 'foot']) {
      const a = r[0][pn], b = r[1][pn], d = [];
      for (const [re, to] of SIGNORM[key] || []) for (const x of [a, b]) x.sig = x.sig.replace(new RegExp(re, 'g'), to);
      if (a.err !== b.err) d.push(`err ${a.err} | ${b.err}`);
      if (a.sig !== b.sig) { let i = 0; while (a.sig[i] === b.sig[i]) i++; i = Math.max(0, i - 30); d.push(`sig ${i ? '...' : ''}${a.sig.slice(i, i + 120)} | ${b.sig.slice(i, i + 120)}`); }
      if (a.regions !== b.regions) d.push(`regions ${h(a.regions)} ${h(b.regions)}`);
      if (a.lb !== b.lb) d.push(`live blocks ${a.lb.slice(0, 80)} | ${b.lb.slice(0, 80)}`);   // (S5: robots' rows with live numbers, P.lb: liveBlock)
      if (a.img !== b.img) {
        d.push(`img ${h(a.img)} ${h(b.img)}`);
        if (OUT) { fs.mkdirSync(OUT, { recursive: true }); for (const [w, x] of [['before', a], ['after', b]]) fs.writeFileSync(path.join(OUT, `${key}-${n.replace(/:/g, '_')}-${pn}-${w}.png`), Buffer.from(x.img.split(',')[1], 'base64')); }
      }
      if (d.length) diffs.push(`${n} ${pn}: ${d.join('; ')}`);
    }
    // (T3) the pointing sweep: step names, pixels, signature and regions compared; each copy's panels must equal a fresh
    // paint and the texture its canvas (stale otherwise); the counts compared too, unless --ab engine.hover=1 (reported)
    if (SWEEPON && !LIVE) {
      const ts = Date.now();
      const sw = await Promise.all([pA, pB].map(async p => { try { return JSON.parse(await peek(p, SWEEP(o.pre || '', o.pre && o.post ? o.post : ''))); } catch (e) { return { e: String(e).split('\n')[0] }; } }));
      SWT.ms += Date.now() - ts;
      if (OUT) for (const [w, p] of [['before', pA], ['after', pB]]) { const dm = await p.evaluate(() => { const d = window.__sw && window.__sw.dump; if (d) window.__sw.dump = 0; return d || null; }); if (dm) { fs.mkdirSync(OUT, { recursive: true }); dm.slice(1).forEach((u, k) => fs.writeFileSync(path.join(OUT, `${key}-${n.replace(/:/g, '_')}-stale-${w}-${dm[0].replace(/[^a-z0-9]+/gi, '_')}-${k ? 'fresh' : 'left'}.png`), Buffer.from(u.split(',')[1], 'base64'))); } }
      if (sw[0].e || sw[1].e) diffs.push(`${n} sweep: error ${sw[0].e || ''} | ${sw[1].e || ''}`);
      else {
        for (const x of sw[1]) for (const j of [0, 1]) { if (x.n.startsWith((j ? 'foot' : 'main') + ':') && !x.n.endsWith(':null')) SWT.hp[j][0]++; SWT.hp[j][1] += x.d[j][3]; }
        if (sw[0].map(x => x.n).join() !== sw[1].map(x => x.n).join()) diffs.push(`${n} sweep: steps ${sw[0].map(x => x.n).join(',').slice(0, 120)} | ${sw[1].map(x => x.n).join(',').slice(0, 120)}`);
        else sw[0].forEach((a, i) => {
          const b = sw[1][i], d = [];
          SWT.steps++;
          for (const j of [0, 1]) {
            const pn = j ? 'foot' : 'main', pa = a.p[j], pb = b.p[j];
            if (pa[0] !== pb[0]) d.push(`${pn} img ${pa[0]} ${pb[0]}`);
            // (the panel pointed at must equal its fresh paint in each copy; the other panel, and both in 'run', may lag by
            // design, as today: the foot's knob moves within a second, a stand-in put back behind the signature's back,
            // so there only the two copies' answers are compared)
            const mine = a.n.startsWith(pn + ':');
            for (const [w, q] of [['before', pa], ['after', pb]]) { if (mine && q[1] !== 1) { d.push(`${pn} stale ${w} (${q[1]})`); SWT.stale[w]++; } if (q[2] === 'lag') SWT.lag[w]++; else if (q[2] !== 1) { d.push(`${pn} texture stale ${w}`); SWT.tstale[w]++; } }
            if (!HOVAB && pa[2] !== pb[2]) d.push(`${pn} texture ${pa[2]} | ${pb[2]}`);
            if (!mine && pa[1] !== pb[1]) d.push(`${pn} lag ${pa[1]} | ${pb[1]}`);
            if (pa[3] !== pb[3]) d.push(`${pn} sig`);
            if (pa[4] !== pb[4]) d.push(`${pn} regions`);
          }
          if (!HOVAB && JSON.stringify(a.d) !== JSON.stringify(b.d)) d.push(`counts ${JSON.stringify(a.d)} | ${JSON.stringify(b.d)}`);
          for (const [w, x] of [[0, a], [1, b]]) x.d.forEach((v, j) => v.forEach((c, k) => { SWT.tot[w][j][k] += c; }));
          if (d.length) diffs.push(`${n} sweep ${a.n}: ${d.join('; ')}`);
        });
      }
    }
    // the click-through at explore mode and each tab (and their German twins): every tab button and every footer button;
    // (S5) at explore mode also the main panel's header buttons, at the keyboard moments as at a tab, at the story
    // moments STORY_CLICKS and the extra moments that say so every main and footer button
    if (CLICKS && !LIVE && o.clicks) {
      const HDR = /^(tab:|sound$|recenter$|stories$|mode$|lang:|sur:)/;
      const pickM = o.clicks === 'all' ? () => true : o.clicks === 'hdr' ? x => HDR.test(x[0]) : x => /^tab:/.test(x[0]);
      const regs = [...JSON.parse(r[1].main.regions).filter(pickM).map(x => ['main', x[0]]), ...JSON.parse(r[1].foot.regions).map(x => ['foot', x[0]])].filter(x => !NOPRESS.some(q => new RegExp(q[0]).test(x[1])));
      const setup = WRAP(`const v = (() => { ${body} })(); return v;`);   // (the moment's state, then the frames CLICK ticks)
      for (const [pn, id] of regs) {
        ids.add(`${pn}:${id}`);
        const s = await Promise.all([pA, pB].map(async p => { try { return JSON.parse(await peek(p, CLICK(setup, pn, id))); } catch (e) { return { e: String(e).split('\n')[0] }; } }));
        clicked.push(`${n}>${id}`);
        for (const [re, to] of SIGNORM[key] || []) for (const x of s) { if (typeof x.sig === 'string') x.sig = x.sig.replace(new RegExp(re, 'g'), to); if (Array.isArray(x.after)) for (const q of x.after) q[0] = q[0].replace(new RegExp(re, 'g'), to); }
        const a = JSON.stringify(s[0]), b = JSON.stringify(s[1]);
        const left = (NOISE[key] || []).map(x => new RegExp(x[0]));
        if (a !== b) { const fa = flat(s[0]), fb = flat(s[1]), ks = [...new Set([...Object.keys(fa), ...Object.keys(fb)])].filter(k => fa[k] !== fb[k] && !left.some(re => re.test(k)));
          if (ks.length)
          diffs.push(`click ${n} ${pn}:${id}: ${ks.slice(0, 6).map(k => { const x = JSON.stringify(fa[k]) || '', y = JSON.stringify(fb[k]) || ''; let i = 0; while (i < x.length && x[i] === y[i]) i++; i = Math.max(0, i - 40); return `${k} ${i ? '...' : ''}${x.slice(i, i + 140)} | ${y.slice(i, i + 140)}`; }).join('; ')}`); }
      }
    }
    if (o.post && !LIVE) await Promise.all([pA, pB].map(p => peek(p, WRAP(o.post + ' return 0;')).catch(e => diffs.push(`${n}: post error ${String(e).split('\n')[0]}`))));
  }
  // (T3 review) with the hover patches on in the second copy, a panel the sweep pointed at must have been patched there (a
  // panelTick that read the switch only once passed with 0 hover patches: the counts are only reported); a panel with no
  // regions is no failure. Then the switch flipped while the story runs (FLIP): its patches must follow it
  let flip = null;
  if (SWEEPON && HOVAB && !LIVE) {
    SWT.hp.forEach(([st, hp], j) => { if (st > 0 && hp === 0) diffs.push(`sweep: engine.hover on in the second copy, but its ${j ? 'foot' : 'main'} panel made 0 hover patches in ${st} steps pointing at its regions (the switch not read each tick?)`); });
    const ts = Date.now();
    try { flip = JSON.parse(await peek(pB, FLIP)); } catch (e) { flip = null; diffs.push(`flip: error ${String(e).split('\n')[0]}`); }
    SWT.ms += Date.now() - ts;
    if (flip && flip[0] > 0 && !(flip[1][0] === 0 && flip[1][1] > 0 && flip[1][2] === 0)) diffs.push(`flip: engine.hover switched off, on, off while the story runs, the main panel pointed at ${flip[0]} regions: hover patches ${flip[1].join('/')}, wanted 0, above 0, 0 (the switch not read each tick?)`);
  }
  console.log(`${key.padEnd(10)} ${run.length} moments${base.some(m => /^kbd:/.test(m[0])) ? ` (the keyboard on ${base.filter(m => /^kbd:/.test(m[0])).map(m => m[0].slice(4)).join(', ')})` : ''}, ${clicked.length} clicks: ${diffs.length ? diffs.length + ' differ' : 'same'}${eA.length || eB.length ? ` errors before ${eA.length} after ${eB.length}` : ''} [${((Date.now() - t0) / 1000).toFixed(0)} s]`);
  if (CLICKS && !LIVE) console.log(`   buttons pressed: ${[...ids].join(' ')}`);
  console.log(`   reached: ${reachX.map((x, j) => `${x[0]} ${[...reached[j]].map(([v, m]) => `${v}(${m})`).join(' ')}`).join(' | ')}`);
  if ((REGS[key] || []).length) console.log(`   regions drawn: ${REGS[key].map((re, j) => `${re} at ${regSeen[j].length ? regSeen[j].length + ' moments, first ' + regSeen[j][0] : 'none'}`).join(' | ')}`);
  console.log(`   quiet stretches that redrew (main draws/uploads/sends foot ...): ${quiet.length ? quiet.slice(0, 8).join('; ') + (quiet.length > 8 ? ` and ${quiet.length - 8} more` : '') : 'none'}`);
  if (SWEEPON && !LIVE) { const f = t => `main ${t[0].join('/')} foot ${t[1].join('/')} patches ${t[2][0]} px ${t[2][1]}`;
    console.log(`   sweep: ${SWT.steps} steps in ${(SWT.ms / 1000).toFixed(0)} s; stale before ${SWT.stale.before} after ${SWT.stale.after}; texture stale before ${SWT.tstale.before} after ${SWT.tstale.after} (lagging away from the rectangles sent: before ${SWT.lag.before} after ${SWT.lag.after}); counts (draws/whole uploads/band sends/hover patches) before: ${f(SWT.tot[0])} | after: ${f(SWT.tot[1])}${HOVAB ? ` (engine.hover on in the second copy: counts reported, not compared; steps pointing at a region / hover patches there: main ${SWT.hp[0].join('/')} foot ${SWT.hp[1].join('/')}; switch flipped off, on, off at explore: ${flip ? (flip[0] ? `hover patches ${flip[1].join('/')} over ${flip[0]} regions` : 'no regions on the main panel') : 'not run'})` : ''}`); }
  for (const d of diffs.slice(0, 12)) console.log('   ' + d);
  for (const e of [...new Set(eB)].slice(0, 3)) console.log('   after error: ' + e);
  if (diffs.length) bad++;
  if (COUNT && !LIVE) {   // (reporting only: after every comparison of the key)
    const states = [['t5', STORY(5) + '0'], ['explore', EXPL + '0'], ...tabs.map(t => ['tab:' + t, `APP.playing = false; APP.mode === "explore" || APP.enterExplore(); X.tab = ${JSON.stringify(t)}; (typeof pickTab === 'function' ? pickTab : showTab)(${JSON.stringify(t)}); 0`])];
    if (await peek(pB, 'typeof setLang === "function" && typeof LANG !== "undefined"')) states.push(...states.map(([n, src]) => ['de:' + n, 'XR.stories = false; setLang("de", false); ' + src]));
    console.log(`   counts (measureText calls / real font sets: main cold, main warm, foot cold, foot warm; before | after):`);
    const tot = [[0, 0, 0, 0], [0, 0, 0, 0]];
    for (const [n, src] of states) {
      const c = await Promise.all([pA, pB].map(async p => { try { await peek(p, WRAP(src.replace(/; 0$/, '; frames(' + FRAMES + '); return 0;'))); return JSON.parse(await peek(p, COUNTPAINT)); } catch (e) { return null; } }));
      if (!c[0] || !c[1]) { console.log(`     ${n.padEnd(16)} could not be counted`); continue; }
      const f = o => `${o.main[0]}/${o.main[1]} ${o.main[2]}/${o.main[3]} ${o.foot[0]}/${o.foot[1]} ${o.foot[2]}/${o.foot[3]}`;
      c.forEach((o, j) => { tot[j][0] += o.main[2] + o.foot[2]; tot[j][1] += o.main[3] + o.foot[3]; tot[j][2] += o.main[0] + o.foot[0]; tot[j][3] += o.main[1] + o.foot[1]; });
      console.log(`     ${n.padEnd(16)} ${f(c[0]).padEnd(28)} | ${f(c[1])}`);
    }
    console.log(`   counts in all, warm repaints: measures ${tot[0][0]} | ${tot[1][0]}, font sets ${tot[0][1]} | ${tot[1][1]}; cold paints: measures ${tot[0][2]} | ${tot[1][2]}, font sets ${tot[0][3]} | ${tot[1][3]} (${states.length} states)`);
    if (await peek(pB, 'typeof setLang === "function" && typeof LANG !== "undefined"')) await peek(pB, 'setLang("en", false), 0').catch(() => {});
  }
  if (HARVEST && !LIVE) {
    const L = JSON.parse(await pA.evaluate(() => JSON.stringify(window.__thv ? [...window.__thv.keys()] : [])));
    fs.mkdirSync(HARVEST, { recursive: true }); fs.writeFileSync(path.join(HARVEST, key + '.json'), '[' + L.join(',\n') + ']\n');
    console.log(`   harvest: ${L.length} distinct text calls written to ${path.join(HARVEST, key + '.json')}`);
  }
  await cA.close(); await cB.close();
}
console.log(`panelsame: ${KEYS.length} keys, ${bad} differ; ${((Date.now() - t00) / 1000).toFixed(0)} s in all`);
await browser.close(); sA.close(); sB.close();
process.exit(bad ? 1 : 0);
