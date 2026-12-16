// Headless smoke test for every story (the main set and the Experiments set) and the studio (the design room is parked since v217).
//   node tools/smoke.mjs [base-url] [--only <words> | --block <id>]     (default http://127.0.0.1:8123/; --help, --list, --blocks)
//   node tools/smoke-all.mjs [base-url]     (the whole test block by block, two at a time, one table)
// Serve the folder first (npx http-server -p 8123 -c-1 .). Needs Playwright;
// set PLAYWRIGHT_MODULE to its path if it is installed globally, and
// CHROMIUM_PATH to use a specific Chromium build. Exits 1 on any page error.
// --only <words>: only the steps whose names start with the words, and the blocks that hold them (--only studio: the
// studio's pages, about a quarter of the run; --only 'studio texture swaps': the trigger cubes that change pictures;
// --only 'studio cube starts': the trigger cubes that start a clip, a sound, a recorded path or a motion;
// --only 'studio cube switches': trigger cubes that switch other cubes off and on (and sequences and presses that do), v154;
// --only 'studio edit speed': what the studio's edit mode no longer does every frame, a minute;
// --only 'studio everyone', 'studio walls', 'studio shows', 'studio examples': cubes for everyone, things on walls, AR or VR
// only, and the example scenes (v137);
// --only 'phone ar': a phone's AR session, its menu button and sheet; --only trackers: the PC's trackers in the shell;
// --only 'frame rate': the refresh rate asked for, the station cards' and the menu's uploads, foveation and resolution;
// --only 'auto quality': the automatic quality's steps, the refresh rate as one, v145;
// --only 'sharp text': the story's panels as WebXR quad layers (on by default in Quest Browser, v176), on a pretend Quest with pretend layers, v174;
// --only 'update the room': Update the room's buttons, the order and a reload by it, v136;
// --only 'studio xp': the Bliss XP room, the studio's first example scene, v137;
// --only 'studio tour': the studio tour, an example scene with a stand for each thing the studio does, v199;
// --only 'studio guide': the tracker guide, an example scene of ways to wear trackers, and the Experiments set's link cards, v200;
// --only 'studio paint': paintings, strokes drawn in the air with a ribbon, a tube, a glow pen or a spray can, v144;
// --only 'studio sequences': timelines of events on items (kind q), shared on the room's clock, v146;
// --only 'studio press': an object's or shape's reactions to a press and to being pointed at, shared by a stamp, v146;
// --only 'studio network': networks (Small World): people through an arch as nodes, threads by lingering, a game by the stone, the room's outcome, v259;
// --only 'studio sends': sends to the output page (MIDI and OSC): send entries, the cards, HOST.cur.out's events and actions, sw and bt, v157;
// --only 'studio streams': streams on a card (values of an item to the output page as MIDI and OSC), out.value(), v158;
// --only 'studio loops': loops on the beat: the room's beat with bars, paths and sequences on the beat, Record on the beat, press and send events, Record events, v158;
// --only 'studio trails': trails of light behind items and people's hands, for everyone at the circle, v158;
// --only 'studio walks': an object's clip played by the distance it covers (As it moves), its stride and standing, v164;
// --only 'studio live': the room's live sound heard (Opus frames encoded in the test, decoded by the shell) and a studio item set to Live sound, v162;
// --only 'talk': Talk between people in a room (the words, the dialog's row, talkers heard from frames encoded in the test, from their heads in a pretend headset), v178;
// --only 'studio screens': video and audio players with a playlist (WebM clips made with ffmpeg), v143;
// --only 'studio links': link cards and the shell's link gate (HOST.link): the address rule, a page's click, a pretend headset's two presses, the kept place, v297;
// --only 'studio datanet': data networks (kind w, slice N2): the test scene's pack and tables, pointing, selecting, the card, its picture and link, the room's wr.<id>, a pretend headset's hands)
// --only 'studio dnetconv': a dataset converted in the Upload pane (slice N3): its row, Cancel, uploaded into data/<name>/ with a relay of its own, placed and picked, again replaced; a ZIP download without a relay; an upload answered 503 once sent again, Cancel during a wait to try again
// --only 'studio prefabs': prefabs (slices P1 and P2, 7 December 2026): Save as prefab... (a group's card, an item's), the file, the shelf, placing (fresh ids, references kept inside each copy, one Undo step), a full scene, &visit, a read-only source, Remove, another scene's prefab with its files brought in, a pretend headset off the origin; slices P3 and P4 (8 December 2026): a picture taken as it is saved (on a page and in the pretend headset; not mostly background; its members' materials as a model picture's), shown on its card here and in another scene, one saved before P3 still shown, Remove taking its picture too; Download (one ZIP) and Upload a prefab... into another scene (a name clash under from-<scene>/, the same file used), again (nothing written), the Upload pane's prefab row, neither offered in a headset; slice P5 (8 December 2026): linked copies (the link kept, carried by the room, moved with its copy, Duplicate's; the prefab saved again followed in place by every copy as one Undo step, Undo keeping the old; Unlink; a hand change unlinking; Save as prefab... from a copy under another name and under its prefab's, in its own frame; the layout saved and read again; the prefab removed); row SM (8 December 2026): Move the scene to this circle moving a screen, a link card and a data network (its card where it was left), a linked copy of only those its pose, Undo taking the card back with its network; refused for a locked screen, their locked plain group and a change open here
// A step that throws fails with its message and the run goes on (v218); --only that matches no block or step fails.
// --skip-missing: what this machine lacks (ffmpeg for the studio's screens, a shell without HOST.collab.trkIn) is skipped
// and stays green; without it, a missing one fails (v218).
// --list: print every block and step name (read from this file's text, the step names as written) and exit.
const ARGS = process.argv.slice(2), ONLY_AT = ARGS.indexOf('--only'), ONLY = ONLY_AT >= 0 ? ARGS[ONLY_AT + 1] || '' : '';
// --block <id>: exactly one block (its id as --blocks prints it), every step in it, nothing else (tools/smoke-all.mjs runs
// the whole test so, a block at a time)
const BLOCK_AT = ARGS.indexOf('--block'), BLOCK = BLOCK_AT >= 0 ? ARGS[BLOCK_AT + 1] || '' : '';
// --three <rev> (three.js stage 1, plan row TJ): every page's /three.min.js answered with that copy and three-compat.js
// (tools/lib/three.mjs routeThree; 187, the default since the flip, routes nothing; 128 serves three-r128.min.js)
const THREE_AT = ARGS.indexOf('--three'), { routeThree, threeArg } = await import('./lib/three.mjs'), SMOKE_THREE = threeArg(ARGS);
const SMOKE_ROOT = (await import('node:url')).fileURLToPath(new URL('..', import.meta.url));   // (this checkout: the copies' files)
if (ARGS.includes('--help') || ARGS.includes('-h')) {
  console.log(`node tools/smoke.mjs [base-url] [options]     (base-url: default http://127.0.0.1:8123/, a plain file server of this folder)
  --list               every block and step name, as written (nothing starts)
  --blocks             every block's id, one a line (the ids --block takes; the stories' ids from packages/; nothing starts)
  --block <id>         exactly that block and every step in it (stories: their key; see --blocks)
  --only <words>       the steps whose names start with the words and the blocks whose ids start with them (or that the
                       words start with); a match of nothing fails and prints the blocks
  --skip-missing       what this machine lacks (ffmpeg, a tracker hook) is skipped, said, not failed
  --three <rev>        three.js stage 1: every page's /three.min.js answered with that copy (128; 187, the default, routes
                       nothing) and three-compat.js
  --help               this
  env: SHOTS=<dir> pictures; SMOKE_SHOW=1 a failure's text under its line; PLAYWRIGHT_MODULE, CHROMIUM_PATH
  The whole run takes about 1.5 h: node tools/smoke-all.mjs runs it block by block, k at a time.`);
  process.exit(0);
}
const SKIP_MISSING = ARGS.includes('--skip-missing');
if (ARGS.includes('--list')) {
  const fs = await import('node:fs'), { fileURLToPath } = await import('node:url');
  const text = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8'), q = /\bstep\((['"`])((?:\\.|(?!\1)[^\\])*)\1/g;
  for (const line of text.split('\n')) {
    const b = /^if \((?:runs|inGroup)\((['"])(.*?)\1\)/.exec(line);
    if (b) console.log('block ' + b[2]);
    for (const m of line.matchAll(q)) console.log((/^\s/.test(line) ? '  step ' : 'step ') + m[2]);
  }
  process.exit(0);
}
// the block ids (--blocks, and the list printed when --only matches nothing): the file's runs('...') and inGroup('...')
// blocks, and each of the app's stories on either set of cards (its steps, its load and anchored placement) by its key
const blockIds = async () => {
  const fs = await import('node:fs'), { fileURLToPath } = await import('node:url'), path = await import('node:path');
  const me = fileURLToPath(import.meta.url), root = path.resolve(path.dirname(me), '..'), text = fs.readFileSync(me, 'utf8');
  const ids = [...text.matchAll(/^if \((?:runs|inGroup)\((['"])(.*?)\1\)/gm)].map(m => m[2]);
  let keys = [];
  try {
    // (the app's own packages are those the index's order names, each one's story.json order: STORY_KEYS below,
    // HOST.stories()' with app set)
    const ix = JSON.parse(fs.readFileSync(path.join(root, 'packages/index.json'), 'utf8')), order = ix.order || [];
    keys = order.filter(k => ix.packages.some(m => m.key === k && m.list !== 'hidden'));
  } catch (e) { /* no index: the stories left out */ }
  return [...new Set([ids[0], ...keys, ...ids.slice(1)])];   // (the stories' steps come right after the start page's)
};
if (ARGS.includes('--blocks')) { for (const id of await blockIds()) console.log(id); process.exit(0); }
// (--block or --only with no words after it would match everything and start the whole run of 1.5 h: refused, with the ids)
for (const [at, flag] of [[BLOCK_AT, '--block'], [ONLY_AT, '--only']]) {
  if (at >= 0 && (!ARGS[at + 1] || ARGS[at + 1].startsWith('--'))) {
    console.log(`${flag} needs a block id or words after it (nothing ran). The blocks:\n  ` + (await blockIds()).join('\n  '));
    process.exit(1);
  }
}
const base = ARGS.filter((a, i) => !a.startsWith('--') && (ONLY_AT < 0 || i !== ONLY_AT + 1) && (BLOCK_AT < 0 || i !== BLOCK_AT + 1) && (THREE_AT < 0 || i !== THREE_AT + 1))[0] || 'http://127.0.0.1:8123/';
// The pretend headsets' seats (the owner, 27 November 2026, after a headset fault no test saw because every pretend
// headset stood at the origin facing -z: "put the test headsets about 180 cm in each direction around origin so that we
// catch things like this in future runs"): [x, z, yaw in degrees] of the head in the session's 'local' space, the head
// at 1.6 m, turned by a yaw that is no multiple of 90 degrees. A context takes the next one in turn (browser.newContext
// below), so two headsets in one block stand apart.
const XR_SEATS = [[1.8, 1.8, 37], [-1.8, 1.8, -128], [1.8, -1.8, 143], [-1.8, -1.8, -52]];
// In the page (an init script, before any fake): window.__xrSeat, the one place a pretend headset's head comes from.
// Every fake below takes its head, eyes and controllers through it, so the controllers move with the head:
//   m(mat, lift): a column-major 4x4 held by the head (viewer, eye, grip, ray; in the head's frame, lift added to its
//     height first) into the reference space; p({x,y,z}) a head-frame point, q({x,y,z,w}) a head-frame turn likewise;
//   pose(mat): an XRPose's transform (matrix, position, orientation) of a matrix; x, z, yaw (radians), deg; H: the head
//   height a fake whose head stood at y = 0 is lifted by (1.6 m; 0 at the origin); origin: true at the origin.
// At the origin (seat null) every function is the identity and H is 0: what the fakes did before (27 November 2026).
function XR_SEAT(at) {
  const s = at || [0, 0, 0], yaw = s[2] * Math.PI / 180, c = Math.cos(yaw), n = Math.sin(yaw);
  const M = new Float32Array([c, 0, -n, 0, 0, 1, 0, 0, n, 0, c, 0, s[0], 0, s[1], 1]);
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let v = 0; for (let k = 0; k < 4; k++) v += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = v; } return o; };
  const quat = m => {
    const t = m[0] + m[5] + m[10];
    if (t > 0) { const k = 0.5 / Math.sqrt(t + 1); return { x: (m[6] - m[9]) * k, y: (m[8] - m[2]) * k, z: (m[1] - m[4]) * k, w: 0.25 / k }; }
    if (m[0] > m[5] && m[0] > m[10]) { const k = 2 * Math.sqrt(1 + m[0] - m[5] - m[10]); return { x: 0.25 * k, y: (m[4] + m[1]) / k, z: (m[8] + m[2]) / k, w: (m[6] - m[9]) / k }; }
    if (m[5] > m[10]) { const k = 2 * Math.sqrt(1 + m[5] - m[0] - m[10]); return { x: (m[4] + m[1]) / k, y: 0.25 * k, z: (m[9] + m[6]) / k, w: (m[8] - m[2]) / k }; }
    const k = 2 * Math.sqrt(1 + m[10] - m[0] - m[5]); return { x: (m[8] + m[2]) / k, y: (m[9] + m[6]) / k, z: 0.25 * k, w: (m[1] - m[4]) / k };
  };
  const hy = Math.sin(yaw / 2), hw = Math.cos(yaw / 2), H = at ? 1.6 : 0;
  window.__xrSeat = { x: s[0], z: s[1], yaw, deg: s[2], H, origin: !at, M, mul, quat,
    m: (m, lift) => { const a = new Float32Array(m); a[13] += lift || 0; return at ? mul(M, a) : a; },
    p: v => ({ x: c * v.x + n * v.z + s[0], y: v.y, z: -n * v.x + c * v.z + s[1] }),
    q: v => ({ x: hw * v.x + hy * v.z, y: hw * v.y + hy * v.w, z: hw * v.z - hy * v.x, w: hw * v.w - hy * v.y }),
    pose: m => ({ matrix: m, position: { x: m[12], y: m[13], z: m[14], w: 1 }, orientation: quat(m) }) };
}
// (a block of steps runs when --only names it, a step of it or nothing)
const runs = tag => (BLOCK ? tag === BLOCK : !ONLY || tag.startsWith(ONLY) || ONLY.startsWith(tag));
// a group of top-level steps that is no runs() block (with --only their names choose them, as before); with --block, its id
const inGroup = id => !BLOCK || id === BLOCK;
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
// every page here starts with the headsets' welcome off (v124, Getting around: once a session, in front of a pretend
// headset's view, which the steps that read pixels or panels back do not expect) and the tutorial's narration hold off
// (v173: it waits for the voice only in a real session, but every test page says so); browser.newPage makes its context
// through browser.newContext, so this covers both. And with the studio's textures JPEG/PNG at most 2,048 px (v151: a page
// makes KTX2 by default, which a plain GLTFLoader cannot read back), as the steps written before it expect; the KTX2
// steps' pages ask for none ({ studioTex: null }: the default, KTX2 up to 8k)
// Every context is one pretend headset standing at its own seat (XR_SEAT, below): the next of XR_SEATS in turn, or the
// origin with { xrSeat: 'origin' } for a check that truly needs it (say why where it is asked)
const newContext = browser.newContext.bind(browser);
let seatN = 0;
browser.newContext = async (o = {}) => {
  const { studioTex = 'img2', xrSeat, ...rest } = o, ctx = await newContext(rest);
  await routeThree(ctx, SMOKE_THREE, SMOKE_ROOT);
  await ctx.addInitScript(t => { try { localStorage.setItem('collabAutoWelcome', 'off'); localStorage.setItem('collabMenus', 'full'); localStorage.setItem('tutorialHold', 'off'); localStorage.setItem('runAuto', 'off'); if (t) localStorage.setItem('studioTexKind', t); } catch (e) { /* storage blocked */ } }, studioTex);
  // (SMOKE_SEAT=origin puts every pretend headset back at the origin: to tell a red the seat brings out from one it does not)
  await ctx.addInitScript(XR_SEAT, xrSeat === 'origin' || process.env.SMOKE_SEAT === 'origin' ? null : XR_SEATS[seatN++ % XR_SEATS.length]);
  return ctx;
};
const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
const errors = [];
page.on('pageerror', e => errors.push(e.stack || e.message));
page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(m.text()); });
let stepsRun = 0;
const step = async (name, fn, always) => { if (!BLOCK && ONLY && !always && !name.startsWith(ONLY)) return; stepsRun++; const n = errors.length; try { await fn(); } catch (e) { errors.push(name + ': ' + (e.stack || e.message)); } console.log((errors.length > n ? 'FAIL ' : 'ok   ') + name); if (errors.length > n && process.env.SMOKE_SHOW) console.log(errors.slice(n).map(e => '     ' + String(e).slice(0, 1500)).join('\n')); };
const smokeStep = step;

// (v219: what the start page asks for, from its first request: a story's file or a narration is a failure below)
const startReqs = [];
const onStartReq = r => startReqs.push(r.url());
page.on('request', onStartReq);
await page.goto(base + 'index.html');
// (v220: watched until the service worker is active, two minutes at most, and 4 s at least: its install takes every
// listed story's main.js and miniatures, sw.js takeMains, in the worker; the page itself still asks for none. v219 watched
// 4 s, and the page's own ask came after 30 s)
const startT0 = Date.now();
const startSW = await page.evaluate(() => Promise.race([navigator.serviceWorker ? navigator.serviceWorker.ready.then(r => !!(r && r.active)) : false, new Promise(r => setTimeout(() => r(false), 120000))])).catch(() => false);
await page.waitForTimeout(Math.max(0, 4000 - (Date.now() - startT0)));
page.off('request', onStartReq);
// the stories (HOST.list as the page has it: stories/list.js's STORY_LIST and the app's own story packages, those the
// index's order names (an order in their story.json), so a story added, removed or moved into a package needs no change here; v171, v185; the steps that
// test one story by name are that story's own; a story's file is HOST.meta(k)'s: stories/<k>.js or packages/<k>/main.js),
// and the pages that are not stories (STORY_EXTRA:
// the studio since v217, when the design room was parked), which keep the same hook lines as every story: each check of those lines covers both
// (v188: the Experiments set's own stories too, HOST.stories; a card there is clicked after its set is opened, HOST.menu)
const STORY_KEYS = await page.evaluate(() => HOST.stories().filter(s => !s.pkg || s.app).map(s => s.key));
if (STORY_KEYS.length < 2) { console.log('FAIL the page gives no list of stories (stories/list.js)'); process.exit(1); }
const EXTRA = await page.evaluate(() => (self.STORY_EXTRA || []).map(s => s.key));
// The program the shell runs for a story (or a page in STORY_EXTRA, or 'home': home.js), as text, for the checks that read
// the lines every story keeps (the hook lines, the session line, the away lines). Since v282 a story whose index entry says
// engine is its own text with //#use lines, put together by engine.js when it opens (HOST.loadLate): its main.js alone
// lacks the shared lines, so it is put together here the same way (HOST.engine.assemble, with the parts engine.js keeps
// apart that it names, the globe's land) before a check reads it; any other file (the studio's stories/studio.js, built
// whole) as it is fetched. progIn(p) gives page p window.__prog(key) (each key's text once a page load) and
// window.__prog(null, text): a made-up story's text put together, a check's proof that it can fail. Call it before a
// p.evaluate that uses it (a page that went elsewhere since needs it again). A program that cannot be had (engine.js or
// the land refused, missing or old, a file that is not there) throws, naming the key and saying it is that, not a hook line
// missing: the check that asked fails with that text, never as a story that lost its lines
const progIn = p => p.evaluate(() => {
  if (window.__prog) return;
  const got = {};
  const no = (k, why) => new Error('progIn: no program for ' + k + ' (' + why + '; not a missing hook line)');
  const text = async (k, url) => { const r = await fetch(url); if (!r.ok) throw no(k, url + ' gave ' + r.status); return r.text(); };
  const whole = async (k, t) => {
    const E = await HOST.mods.load('engine', true);
    if (!E || typeof E.assemble !== 'function') throw no(k, HOST.mods.failed('engine') ? 'engine.js did not load' : E ? 'engine.js has no assemble' : 'engine.js was refused as another release\'s, or made no HOST.engine');
    const away = HOST.mods.away(t), came = await Promise.all(away.map(m => HOST.mods.load(m, true)));
    if (away.some((m, i) => !came[i])) throw no(k, 'the parts engine.js keeps apart did not come: ' + away.filter((m, i) => !came[i]).join(', '));
    HOST.mods.join();
    try { return E.assemble(t, E.parts, E.kit); } catch (e) { throw no(k, 'engine.js could not put it together: ' + e.message); }
  };
  const one = async k => {
    if (k === 'home') return text(k, 'home.js');
    const m = HOST.meta(k), pk = m && m.pkg && HOST.packages.get(k);
    const t = await text(k, m && m.pkg ? m.base + 'main.js' : 'stories/' + k + '.js');
    return pk && pk.engine ? whole(k, t) : t;
  };
  window.__prog = (k, made) => (k === null ? whole('a made-up story', made) : got[k] || (got[k] = one(k)));
});
