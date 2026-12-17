// Does a change of the studio's program text change what its headset code or its panels do? The studio's own twin of
// tools/engine/xrsame.mjs and panelsame.mjs (step E2a of the studio's move onto the shared engine: the proof E2b rests on,
// before it replaces the studio's copies in tools/studio/engine/e8_xr.js and e9_panels.js by the shared parts). It opens
// the generated test scene (#studio&scenes=tools/studio/test/scenes&scene=test, as the smoke test does; never the owner's
// scenes) in two copies of the app in headless Chromium, stops the page's frame loop, and drives the studio by hand on a
// fixed 1/60 s clock with a seeded Math.random, recording state value by value and comparing the two copies. A real
// headset is still the only test of controllers, comfort, placement and sessions.
// Why a tool of its own, not a key of xrsame and panelsame: those two drive a story's view (orbit, X.scene, SCENES, the
// globe, xrMinD, the story's sets and picks) and hold a table per story; the studio has none of that (its scene is life
// size, its things are items with records, editing, groups, corners, Hold it, its own sticks, its pane paints and hover
// patches). Its moments share their helpers' ways (served the same way, the same settings and seeded start, the fixed
// clock, the pretend session, controllers aimed by their matrices, inner functions reached through HOST.cur.peek and by
// rebinding names) and the two tools hand `--keys studio` to this one, so the commands stay theirs:
//   node tools/engine/xrsame.mjs <before dir> <after dir> --exact --keys studio [--out dir]
//   node tools/engine/panelsame.mjs <before dir> <after dir> --keys studio [--out dir]
// What it drives (xr: every moment once with editing off, a visitor, and again with editing on where it differs):
// - setup: three shapes (one a visitor may carry, one locked), an empty, a cut-out on the box and a group of a shape and
//   the empty added to the test scene in both copies, the box pressable by a visitor; the presenting state pretended
//   (renderer.xr.isPresenting, its reference space, the render a no-op), a pretend XRFrame whose viewer pose is the head
//   and whose floor pose is the floor's height, so the studio's own frame(now, xrFrame) runs whole, xrIdle and xrUpdate in it;
// - enter: xrEnterScene from a state made dirty first (XR's fields, the rig, the stars, the panels, the labels, the
//   keyboard), in explore and story mode, from the start screen with and without the shell's home, in a room, in AR;
//   the font check's promise awaited (TXW cleared, the labels dropped);
// - place: the head at the smoke test's first seat (XR_SEATS[0]: x 1.8, z 1.8, 1.6 m up, turned 37 degrees), Recenter,
//   frames of xrPlace through frame(), a second seat, the floor's height, a floor pose that throws, a station's frame with
//   and without the room's matrix, the walk offset, Recenter anchored (free moving off and on), xrRecenterAsk plain,
//   anchored and at a placing station, an anchor held, Free moving switched on and off (the scene moved and not), away
//   and behind the Stories cards (xrIdle's idle frames), a room left (xrFreshStart), the cards opened and closed by the
//   room, the base layer's height and foveation, xrFreshStart in its four ways;
// - point: one frame at a time at each kind of thing (each item, a cube's corner, a shape's, the floor, nothing, a panel
//   button twice, the panel off its buttons, the foot bar, a screen's bar, the shell's things through a stand-in for
//   HOST.collab.ray, the main panel in the shell's menu), from the seat and from a controller 20 cm over the floor and
//   under it, inside the figure's box, away from the station, the Stories cards open, story mode, the world hidden by
//   the goggles, the pick switched off, the second controller;
// - press: a press and release through the real path (c.wantPress, xrPoint's xrPress, xrRelease) on each kind, still and
//   dragged: a visitor's press (pressable or not), editing's select, again on a group's member, a cube's corner, the
//   floor and nothing (select('')), STU.pick set, paint mode, the Stories cards open, a panel button (its click), the
//   panel off a button, the foot's story track dragged, a screen's bar (stood in: these moments end on the crate, the
//   item being nearer than the bar's stand-in; the bar that wins is in 'late'), the shell's press;
// - grip: carry an item (moved and turned), a group's member (the group), a locked item and group (refused), a cube's and
//   a shape's corner, the panel (Free moving off and on, the sticks' spin, switched while carried), Hold it and Record
//   its movement on nothing, a visitor's carry, both hands sizing an object and a group, a sound's reach, the stories
//   open, a menu hover, the anchor locked, the room's lock on the grip, a lock and a removal while carried, the
//   controller gone while it carries, the controller's own events (selectstart/selectend while carrying: trigOnly,
//   squeeze, connected, disconnected);
// - sticks: the walk and turn (steps, smooth, flick armed, on the panel), AR, the Stories cards, the pane scrolled,
//   moving with the sticks (stickMove: walk, steps, smooth, a ship flying), the sticks while carrying (size, push, spin,
//   tilt, the trigger's swap, a group, the other hand's stick);
// - labels: the hover's and the selection's labels (labelPaint, labelTex, labelRedraw, labelSend, a long name made
//   wider), the label modes face, fixed, hidden, labels of their own size in every class (labelSprite, labelSign,
//   labelRedraw, dropSprite), the card modes and the panel modes, DEV.labels and DEV.panel off, the stars;
// - end: xrEnded from a dirty state (carrying, the stories open, away, the room scan's walls), again with no session,
//   a second enter; xrStart with the session's request, setSession and getReferenceSpace stood in (its reset listener
//   called, xrFloor's local floor), refused, and failing after; xrAdopt with and without the shell's pose; xrWarm;
// - late (the review of 5 December 2026; a block of its own after the others, so every earlier moment kept its values):
//   a screen's bar that wins the ray, nearer than the item, within xrPoint's 0.02 m margin and just past it (the hover's
//   kind asserted: a moment whose hover is not the kind it is there for throws, which fails the run in the base),
//   pressed (accepted with its buzz, refused), the seek bar dragged by steps over and under 0.002, gripped; the panels
//   ticked behind the Stories cards while the frame idles, the shell's menu mirroring them; the controllers' look in
//   full; the shell's home with every function on it logged through xrEnterScene, xrFreshStart and xrEnded (its detach).
// - e2b (step E2b, 5 December 2026; a block of its own after 'late'): what the shared session parts ask the studio, each
//   through its path: the font check's promise clearing the text widths (xrFontsIn: TXW), a new wearer while a controller
//   was lost (xrFreshHome: xrLost), the page's arrows off the selection as a session begins (xrOn('enter', tcAttach)), a
//   panel drag let go with and without an end of its own (xrDragEnd, through a stand-in region on the main card).
// Each moment records what a person would see or feel and the state behind it: the rig, the scene's frame, every item's
// pose in the room (its holder's world matrix, not its record) and its record, the panel's pose, XR's fields, each
// controller's hover (kind, id, corner, point, the panel's x and y, the ray's length, the dot), its press and grab,
// the selection and the hover, the extra labels (words, sprite, sign, picture), the stars, Undo's depth, what the frame
// called that is felt, heard or sent (haptics through the pretend gamepad, sfxPlay by name, HOST.collab.effect and
// press, select, the shell's stand-ins) and how often each piece E2b moves was called (CNT: a name rebound in the
// studio's scope; a const cannot be rebound, and those are printed); since the review also each panel's redraw state (pr:
// paints, texture version, uploads, patches, fades, a hash of the signature it was painted at), each label's sprite and
// sign material and the sign's geometry (spm, sgm), and a hash of each controller's look (lk: its ray's, tip's and dot's
// materials and geometries; in full in the moment ctl:look), none of which the no-op render shows.
// panels (panelsame's way): every moment sets its state, runs 4 frames by hand (frame(now) on the fixed clock, then
// panelTick on both panels as xrUpdate does, then a real render of the two panels alone, so their textures go to the
// GPU and the patches, texSubImage2D, really run), paints both panels afresh (panelPaint) with every canvas call logged
// (method, arguments, fill and stroke style, alpha, font, alignment) and the picture hashed, records the signature, the
// regions, the redraw counts over the moment (draws, whole uploads, band sends, pane paints, hover patches, patches),
// whether the panel as the ticks left it equals the fresh paint (false: a stale panel), the HTML twin (the page's pane
// text, built with the session off), then a quiet stretch of 120 frames (a panel that redraws there redraws by itself).
// The moments: the intro (story mode) at times through it, playing and at its end, explore mode on every tab, editing off
// and on, nothing selected, each kind of item selected (the item card), the group, a long scene name (fitTitle), the
// header's ways (anchored, a room placing, an All stories circle, no home), the footer's (editing, AR, moving with the
// sticks, the room's grip hint, no scene), a hover patch on a button and off one, the scroll, a fade, wrapLines and
// fitText at two widths, panelSend with and without a pane, and after each kind of change that should repaint.
// (T3, last in the block) frame by frame (H.S: each frame's counts, patched pixels, the bars' and picker's timers, and both
// panels' hover and pixels): a hover while idle (the frame its light comes in), a hover within 60 ms of a paint, the box's
// bar ticking while the ray moves, a fade while the ray moves on the footer, the footer's clock over a second while the ray
// moves, the colour picker following a drag while the ray moves.
// Steady: in every block performance.now is a fixed clock that steps 1/60 s once a frame and Math.random a seeded
// generator (and seeded from the page's start), both put back at the block's end. Base against base reports 0 with
// --exact (NOISE names any value left out, with its reason). A moment that throws is recorded as thrown with its message
// and compared like a value; the run fails if a moment throws in the first copy that EXPECT does not expect to throw.
// A count of calls that differs fails the run too, unless CNT_OK names it with a reason (the counts were the only trace
// of xrIdle's panelTick behind the cards; a shared part that rightly calls a piece more or less often goes into CNT_OK).
// The two tools refuse the studio key with another key, --origin, --b-hash, --b-texts, --live or --only (exit 2); the studio
// is in no default batch. Each mode has a browser context of its own (the xr page's draft of the scene in localStorage
// once reached a later panels page). Before E2b, 89 changes made one at a time to both files (56 pieces) were tried:
// 68 were seen and 21 not; the review's late block and records since catch some of those.
// (T4) Each label's record also holds its words and style as labelWords reads them (lw) and its texture's flags (tf:
// mipmaps, filters, anisotropy, wrap, repeat, offset, flip, premultiplied alpha, format, and whether the sprite's and the
// sign's material show that texture). What reaches the shared compileLate is watched in every block (calls and the largest
// texture, printed, not compared: a copy without compileLate has none), and an object that is not a label's sprite or sign
// (or the warm-up's scene), or a texture that is neither a label's (at most 64 px tall, 8192 wide) nor a panel's own, fails
// the run: compileLate sends every texture it is given in one frame, so a
// model's picture must never reach it (the studio's warmModel and its WUP queue are for those). The 'warm' moment records
// what each compile walks, its lights and its objects with materials (not the scene's children). Since v290 a label's
// texture goes to the card when the label is made (the shared compileLate), not at its first draw; the pretend render
// sends a shown label's texture as a real render would (H.upLabels), so in both copies it is on the card in the same frame.
// ONE_SIDE (E2b) names a value that is in one copy only because a shared part the studio takes carries a field it never
// reads (XR.tipT); present in both copies such a value is compared as ever.
// Each block waits first for the GLB heads the Add pane asked for (glbRec): they end on the network's time and count up
// STU.libRev, which the main card's signature holds.
// usage: node tools/studio/same.mjs <xr|panels|all> <before dir> <after dir> [--exact] [--out dir] [--against file]
// --exact: no rounding, numbers equal within 1e-9 x max(1, |a|) (default: rounded to 4 places, within 2e-3 x max(1, |a|)).
// --out dir: the records as JSON (studio-xr.json, studio-panels.json: { before, after }).
// --against file: the first copy's record read from such a file (an --out of an earlier run of the same tree) instead of
//   opened: a deliberate change's run opens only its own copy.
// A block that does not end in 60 s keeps the moments it finished, is recorded as thrown (with the moment it was in, when
// the page still answers) and stops that copy. SAME_TRACE=1 prints each block and moment as it starts.
// One run: xr about 15 s, panels about 23 s, both copies (printed).
// What no moment reaches yet (5 December 2026: of 91 changes made one at a time, 89 real, these 20 changed no value; the
// review's late block since reaches xrIdle's panels behind the cards, the screen's bar, the labels' and controllers'
// materials and the home's detach):
// e8: xrRecenter's and xrSettings' panel spin, xrGrab's spin start and carry's size-stick spin (the panel spun by the
// sticks), xrLetGo's re-grip by the other hand, holdSticks' reach cap and axes across a swap, stickWalk's turn re-arming
// and its panel case, xrSceneRot and xrFace with free moving off (the studio calls
// xrFace nowhere), labelSend's version check, xrEnded's away picker; e9: wrapLines' measuring near the limit and fitTitle's
// steps (shared parts since v289: tools/engine/textsame.mjs tries them), panelHover's nothing-drawn case, sigHead's header
// hover, the story dot's fade steps, the item card's lock mark
// (a locked item's card not in view) and the bar's lit playhead (no bar hovered). A change there passes unseen.
// Never run in the studio, so never reached: what needs AUD (drawMain's Sound button, the sound in sigMain and sigHead,
// audioSync's work): the studio has no narration and AUD stays null (tools/studio/engine/e10_app.js), so a change there
// changes nothing the studio does.
import fs from 'fs';
import http from 'http';
import path from 'path';
const ARGS = process.argv.slice(2), opt = n => { const i = ARGS.indexOf(n); return i >= 0 ? ARGS[i + 1] : null; };
const MODE = ARGS[0];
if (!['xr', 'panels', 'all'].includes(MODE) || !ARGS[1] || !ARGS[2] || (MODE === 'all' && ARGS.includes('--against'))) { console.log('usage: node tools/studio/same.mjs <xr|panels|all> <before dir> <after dir> [--exact] [--out dir] [--against file]'); process.exit(2); }
const A = path.resolve(ARGS[1]), B = path.resolve(ARGS[2]);
const OUT = opt('--out'), AGAINST = opt('--against'), EXACT = ARGS.includes('--exact');
const TOL = EXACT ? 1e-9 : 2e-3;
const HASH = '#studio&scenes=tools/studio/test/scenes&scene=test';
const BLOCK_MS = 60000;   // (the longest block takes about 3 s)
// values left out of the comparison: [a pattern of the flattened name, the reason] (printed)
const NOISE = [
  // (T3) the studio takes the shared sigFoot (tools/engine/e6_panels.js): its story signature puts the whole seconds after
  // \u0001 ('s' + playing + key + slides + '\u0001' + seconds) where the studio's own put them first; the same text, the
  // same pixels, the same paints (the footer's pixels, hover and counts are still compared), only the string differs
  ['^(xr|panels):.+\\.(v\\.panels\\.1\\.sig|v\\.sig\\.1)$', 'the footer\'s signature: the shared sigFoot puts the story\'s seconds after \\u0001 (T3), the same text and pixels'],
  ['^xr:.+\\.st\\.pr\\.1\\.7$', 'the footer\'s P.last hash: the shared sigFoot\'s signature (T3), the seconds after \\u0001'],
];
// moments that may throw in the first copy: [a pattern of the moment's name, the reason] (printed)
const EXPECT = [];
// counts of calls (a moment's cnt) that may differ without failing the run: [a pattern of the flattened name, such as
// 'xr:g:box\\.cnt\\.carry', the reason] (printed). Empty: every count that differs fails
const CNT_OK = [];
// (E2b) values that exist in one copy only because a shared part the studio takes carries a field or scratch name the
// studio never reads: [a pattern of the flattened name, the reason] (printed). A name matched here passes only while it is
// missing in one copy; present in both, it is compared like any other value
const ONE_SIDE = [
  ['^xr:[^.]+\\.st\\.XR\\.tipT$', 'the shared XR (e5_xr XR, taken in E2b) holds tipT, the tip\'s 100 ms (xrTip); the studio\'s tip is xrTip~2, none, and nothing in it reads or writes XR.tipT'],
];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.wav': 'audio/wav', '.glb': 'model/gltf-binary' };
const serve = dir => new Promise(res => {
  const s = http.createServer((q, r) => {
    const p = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!p.startsWith(dir) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(p).pipe(r);
  }).listen(0, '127.0.0.1', () => res(s));
});

// ---------------------------------------------------------------- in the page --
// LIB runs one block in the studio's scope (HOST.cur.peek): the fixed clock and the seeded generator, the pretend
// presenting state, the helpers handed to the block (H), the moment runner (H.M), the stand-ins put back after each
// moment (H.swap) and everything put back at the block's end. A block returns its moments' records.
const LIB = async function (block, O) {
  const EXACT = O.exact, r = v => (typeof v === 'number' ? (EXACT ? v : +v.toFixed(4)) : v), ra = a => Array.from(a, r);
  const W = window.__ss || (window.__ss = { T: 1e7, seed: 12345 });
  const pn0 = performance.now, mr0 = Math.random, SW = [];
  performance.now = () => W.T;
  Math.random = () => { W.seed = (Math.imul(W.seed, 1664525) + 1013904223) >>> 0; return W.seed / 4294967296; };
  // a stand-in for o[k] (a value, or a getter with get: true), put back by unswap
  const swap = (o, k, v, get) => {
    const d = Object.getOwnPropertyDescriptor(o, k);
    SW.push(() => { if (d) Object.defineProperty(o, k, d); else delete o[k]; });
    Object.defineProperty(o, k, get ? { get: v, configurable: true, enumerable: true } : { value: v, configurable: true, writable: true, enumerable: true });
  };
  const unswap = n => { while (SW.length > n) SW.pop()(); };
  const js = (v, d = 0, seen = new Set()) => {
    if (v === null || v === undefined || typeof v === 'boolean' || typeof v === 'string') return v;
    if (typeof v === 'number') return r(v);
    if (typeof v === 'function') return undefined;
    if (v.isVector3 || v.isQuaternion || v.isVector2) return ra(v.toArray());
    if (v.isMatrix4) return ra(v.elements);
    if (v.isObject3D) return '[' + (v.type || 'Object3D') + ']';
    if (typeof HTMLElement !== 'undefined' && v instanceof HTMLElement) return '[' + v.tagName + ']';
    if (ArrayBuffer.isView(v)) return v.length > 64 ? '[' + v.length + ' numbers]' : ra(v);
    if (v instanceof Map) return js([...v.entries()], d, seen);
    if (v instanceof Set) return js([...v], d, seen);
    if (seen.has(v) || d > 5) return '[cycle]';
    seen.add(v);
    let o;
    if (Array.isArray(v)) o = v.slice(0, 64).map(x => { const y = js(x, d + 1, seen); return y === undefined ? null : y; });
    else { o = {}; for (const k of Object.keys(v)) { const y = js(v[k], d + 1, seen); if (y !== undefined) o[k] = y; } }
    seen.delete(v);
    return o;
  };
  const scalars = o => { const s = {}; for (const k of Object.keys(o || {})) { const v = o[k]; if (v === null || ['number', 'string', 'boolean'].includes(typeof v)) s[k] = r(v); } return s; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
  const tick = () => { W.T += 1000 / 60; };
  const pose = o => { o.updateWorldMatrix(true, false); const p = V(), q = new THREE.Quaternion(), s = V(); o.matrixWorld.decompose(p, q, s); return [ra(p.toArray()), ra(q.toArray()), ra(s.toArray())]; };
  // what a moment logs: what is felt (the pretend gamepad's haptics), heard (sfxPlay), sent (HOST.collab.effect and press)
  // or done by the shell's stand-ins, in order; and how often each piece E2b moves was called (CNT)
  const LOG = [], CNT = {}, NOWRAP = [];
  const S0 = { render: GL.renderer.render, pres: GL.renderer.xr.isPresenting, ref: GL.renderer.xr.getReferenceSpace };
  const H = { r, ra, js, scalars, V, UP, tick, pose, swap, LOG, CNT, NOWRAP, W, S0, O, onUndo: f => SW.push(f) };
  const wrapped = [];
  // (T4) what reaches compileLate (the shared part that compiles a late object and sends every texture it holds to the
  // card at once, no size cap), where the studio has one: calls, the largest texture, and each texture that is neither a
  // label's (56 px tall: at most 64 tall, 8192 wide) nor a panel's own (XR.panels' textures; the studio's largest is the
  // main card's 1024 x 1200): a model's picture there would be sent whole in one frame (warmModel and its queue, WUP, are
  // the studio's way for those). Not a compared value (a copy without compileLate has none): printed, and a texture past
  // the cap fails the run
  const CL = { n: 0, w: 0, h: 0, bad: [] };
  try {
    if (typeof compileLate === 'function') {
      const cl0 = compileLate;
      const clw = function (o) {
        CL.n++;
        const see = t => { if (!t || !t.isTexture || !t.image) return; const w = t.image.width || 0, h = t.image.height || 0; if (w * h > CL.w * CL.h) { CL.w = w; CL.h = h; }
          if (!((h <= 64 && w <= 8192) || XR.panels.some(P => P.tex === t)) && CL.bad.length < 8) CL.bad.push((window.__sameAt || '?') + ': ' + w + ' x ' + h); };
        try { if (o && o.traverse) o.traverse(x => { for (const m of [].concat(x.material || [])) { see(m.map); for (const k in m.uniforms || {}) see(m.uniforms[k].value); } }); } catch (e) { /* seen as far as it went */ }
        // (T4 review) only a label's sprite or sign (a sprite, or a mesh labelSign marks with its aspect, neither with
        // children) or the warm-up's own scene may reach it: an owner's model fails the run whatever its textures' size
        // (the test scene's models have small pictures, so the size cap alone missed warmModel calling compileLate)
        const lab = o && !(o.children && o.children.length) && (o.isSprite || (o.isMesh && o.userData && o.userData.aspect != null));
        if (!lab && !(o && o === XR.warmed) && CL.bad.length < 8) CL.bad.push((window.__sameAt || '?') + ': not a label (' + ((o && (o.type || o.constructor && o.constructor.name)) || typeof o) + (o && o.name ? ' ' + o.name : '') + ')');
        return cl0.apply(this, arguments);
      };
      eval('compileLate = clw'); wrapped.push(() => { eval('compileLate = cl0'); });
    }
  } catch (e) { CL.bad.push('compileLate could not be watched: ' + e.message); }
  // a name in the studio's scope rebound for the block: counted (cnt) or logged with its arguments (log); put back after
  H.wrap = (names, how) => {
    for (const n of names) {
      let o;
      try { o = eval(n); } catch (e) { continue; }   // (a name this copy does not have)
      if (typeof o !== 'function') continue;
      const w = how === 'log' ? function (...a) { LOG.push([n, js(a.map(x => (x && x.g && x.ray ? 'c' + x.i : x)))]); CNT[n] = (CNT[n] || 0) + 1; return o.apply(this, a); }
        : function (...a) { CNT[n] = (CNT[n] || 0) + 1; return o.apply(this, a); };
      try { eval(n + ' = w'); wrapped.push(() => { eval(n + ' = o'); }); } catch (e) { NOWRAP.push(n); }
    }
  };
  // a moment: its code run (a throw recorded as thrown, its message compared like a value), then the block's record
  // (H.rec), the log and the counts; the stand-ins it made put back after
  const OUTM = window.__sameOut = {};
  H.M = async (name, fn) => {
    const n0 = SW.length, o = {};
    window.__sameAt = name; if (window.__sameTrace) console.log('(same: moment ' + name + ')');
    LOG.length = 0; for (const k of Object.keys(CNT)) delete CNT[k];
    try { const v = await fn(); if (v !== undefined) o.v = js(v); } catch (e) { o.thrown = String((e && e.message) || e).slice(0, 200); }
    try { if (H.rec) o.st = H.rec(); } catch (e) { o.recErr = String((e && e.message) || e).slice(0, 200); }
    o.log = LOG.slice(); o.cnt = Object.assign({}, CNT);
    unswap(n0);
    OUTM[name] = o;
  };
  try {
    // (review) a GLB's head read for the Add pane (glbRec, e7b_upload.js) ends on the network's time and then counts up
    // STU.libRev, which the main card's signature holds: awaited here, before the block, it no longer lands before one
    // block in one copy and after it in the other (the xr records' panel state, pr, showed it in press:e)
    if (typeof GLBREC !== 'undefined') await Promise.race([Promise.all([...GLBREC.values()].map(e => e.p).filter(Boolean)), new Promise(res => setTimeout(res, 5000))]);
    await block(H);
    return JSON.stringify({ out: OUTM, nowrap: NOWRAP, cl: CL });
  } finally {
    unswap(0);
    for (const f of wrapped.reverse()) try { f(); } catch (e) { /* put back */ }
    GL.renderer.render = S0.render; GL.renderer.xr.isPresenting = S0.pres; GL.renderer.xr.getReferenceSpace = S0.ref;
    performance.now = pn0; Math.random = mr0;
  }
};

// the pieces E2b moves (tools/studio/engine/e8_xr.js, e9_panels.js) and the parts they call there: how often each is
// called in a moment is recorded (CNT; a name that is a const cannot be rebound and is printed)
const MOVED = ['xrPlace', 'xrRoomBase', 'xrRecenterAsk', 'xrRecenter', 'xrIdle', 'xrWarm', 'xrSceneRot', 'xrFace', 'xrSettings', 'labelWords',
  'labelPaint', 'labelTex', 'labelRedraw', 'labelSend', 'labelAspect', 'labelSprite', 'labelSign', 'dropSprite', 'placeLabelXR', 'xrController',
  'xrPress', 'xrRelease', 'xrGrab', 'holdHover', 'xrLetGo', 'carry', 'trigFree', 'holdStick', 'holdSticks', 'stickScroll', 'stickWalk', 'stickMove',
  'xrPoint', 'xrBegin', 'xrUpdate', 'xrStart', 'xrEnterScene', 'xrFreshStart', 'xrAdopt', 'xrFloor', 'xrEnded', 'xrSetup',
  'textBlock', 'fitTitle', 'vButton', 'panelTick', 'panelFade', 'panelSend', 'panelHover', 'sigMain', 'sigHead', 'drawMain', 'drawStoryPane',
  'drawStoryEl', 'drawExplorePane', 'drawBlock', 'drawBar', 'barsTick', 'panelPatch', 'sigFoot', 'drawFoot', 'wrapLines', 'fitText'];
// logged with their arguments, in order: what is heard (sfxPlay), selected, refused, pressed, recorded, said
const LOGGED = ['sfxPlay', 'select', 'lockRefused', 'pressFire', 'screenBarPress', 'recBegin', 'recEnd', 'xrMsg', 'gogTaken', 'gogBack', 'xrLandingClose'];
// (in the page) the shared part of every block: the names rebound, the shell's things that a person notices logged
// (what is sent to the room, the address, the Stories screen), a picture's hash
const BASE = async function (H) {
  const { LOG, js, swap } = H;
  H.wrap(H.O.moved, 'cnt'); H.wrap(H.O.logged, 'log');
  const logIt = (o, k, n) => { const f = o && o[k]; if (typeof f !== 'function') return; swap(o, k, function (...a) { LOG.push([n, js(a)]); return f.apply(this, a); }); };
  logIt(HOST.collab, 'effect', 'collab.effect'); logIt(HOST.collab, 'press', 'collab.press');
  logIt(HOST, 'setUrl', 'setUrl'); logIt(HOST, 'openPicker', 'openPicker'); logIt(HOST, 'closePicker', 'closePicker');
  // every part of a texture sent on its own (labelSend's and panelPatch's texSubImage2D): where and how large
  const gl = GL.renderer.getContext(), ts = gl.texSubImage2D;
  swap(gl, 'texSubImage2D', function (...a) { LOG.push(['texSub', a.length >= 9 ? [a[2], a[3], a[4], a[5]] : [a[2], a[3], a[6] && a[6].width, a[6] && a[6].height]]); return ts.apply(this, a); });
  H.hash = cv => { try { const d = new Uint32Array(cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data.buffer); let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return (h >>> 0).toString(16); } catch (e) { return 'nohash'; } };
  // a stand-in for HOST.room inheriting the shell's, with the methods given
  H.room = o => swap(HOST, 'room', Object.create(HOST.room || {}, Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v, configurable: true, writable: true }]))));
  // the shell's home able to host the Stories screen (a stand-in when the page has none), or none
  H.home = on => { if (!on) swap(HOST, 'home', null); else if (!xrHomeOK()) swap(HOST, 'home', { api: 2, hosted() {}, detach: () => LOG.push(['home.detach']) }); };
  // a name in the studio's scope rebound for the moment (eval here: the studio's scope)
  H.rebind = (n, f) => { const o = eval(n); eval(n + ' = f'); H.onUndo(() => { eval(n + ' = o'); }); };
  // textures put on the GPU by a real render of a small scene that holds them (the presenting state off for it, into a
  // render target of its own): the patches (texSubImage2D: labelSend, panelPatch) then really run, as in a headset
  H.gpu = texes => {
    const R = GL.renderer, xr = R.xr, sc = new THREE.Scene(), cam = H.CAM || (H.CAM = new THREE.PerspectiveCamera(60, 1, 0.1, 10));
    const T = H.RT || (H.RT = new THREE.WebGLRenderTarget(16, 16)), rt = R.getRenderTarget(), pres = xr.isPresenting, ms = [];
    for (const t of texes) { if (!t) continue; const m = new THREE.Mesh(H.PG || (H.PG = new THREE.PlaneGeometry(1, 1)), new THREE.MeshBasicMaterial({ map: t })); m.position.z = -2; m.frustumCulled = false; sc.add(m); ms.push(m.material); }
    xr.isPresenting = false; R.setRenderTarget(T);
    try { H.S0.render.call(R, sc, cam); } finally { R.setRenderTarget(rt); xr.isPresenting = pres; for (const m of ms) m.dispose(); }
  };
};
// (in the page) the headset's helpers: the presenting state pretended (renderer.xr.isPresenting, its reference space, the
// render a no-op), the pretend XRFrame (the viewer's pose the head, a floor's pose its height), frames of the studio's own
// frame(now, xrFrame), the controllers (a pretend gamepad whose haptics are logged; aimed by their matrices), the points
// of things, and the record of a moment
const XRH = async function (H) {
  const { r, ra, js, scalars, V, UP, tick, pose, swap, LOG, W } = H;
  const xr = GL.renderer.xr;
  // (T4) the render a no-op but for the labels: a label's texture shown (its sprite or sign visible in the scene) and not on
  // the GPU yet, or changed whole since (its version), is sent there as a real render would send it (H.gpu), so a label's
  // later part sends (labelSend's texSubImage2D) run as in a headset, made in the frame it is first drawn or earlier
  const shown = o => { for (let x = o; x; x = x.parent) { if (!x.visible) return false; if (x === GL.scene) return true; } return false; };
  H.upLabels = () => { const R = GL.renderer, ts = [];
    for (const L of [...ST.labels, ...LBL.sets, ...LBL.extra, ...(XR.tip ? [XR.tip] : [])]) { const t = L.ltex && L.ltex.tex; if (!t || !(shown(L.sprite) || shown(L.sign))) continue; const pr = R.properties.get(t); if (!pr.__webglTexture || pr.__version !== t.version) ts.push(t); }
    if (ts.length) H.gpu(ts); };
  xr.isPresenting = true; GL.renderer.render = function () { H.upLabels(); };
  const REF = { ls: [], addEventListener(t, f) { REF.ls.push([t, f]); } };
  xr.getReferenceSpace = () => REF;
  H.REF = REF;
  H.headP = V(1.8, 1.6, 1.8); H.yaw = 37 * Math.PI / 180; H.floorAt = 0;
  H.seat = (k = 0) => { const S = [[1.8, 1.8, 37], [-1.8, 1.8, -128]][k]; H.headP.set(S[0], 1.6, S[1]); H.yaw = S[2] * Math.PI / 180; };
  const HQ = () => new THREE.Quaternion().setFromAxisAngle(UP, H.yaw);
  H.FR = { getViewerPose: () => { const q = HQ(); return { transform: { position: { x: H.headP.x, y: H.headP.y, z: H.headP.z }, orientation: { x: q.x, y: q.y, z: q.z, w: q.w } } }; },
    getPose: s => { if (s && s.bad) throw new Error('(a floor pose that throws)'); return s && s.floor ? { transform: { position: { x: 0, y: H.floorAt, z: 0 } } } : null; } };
  H.fr = (n = 1) => { for (let i = 0; i < n; i++) { tick(); frame(W.T, H.FR); } };
  H.S = (o = {}) => ({ environmentBlendMode: o.blend || 'opaque', renderState: { baseLayer: { framebufferHeight: 1680, fixedFoveation: 0 } }, inputSources: [], addEventListener() {}, removeEventListener() {},
    requestReferenceSpace: k => (o.nofloor ? Promise.reject(new Error('(no local floor)')) : Promise.resolve({ floor: true, k })), end: () => { LOG.push(['session.end']); return Promise.resolve(); } });
  H.src = (i, o = {}) => ({ targetRayMode: 'tracked-pointer', handedness: o.hand || (i ? 'left' : 'right'), hand: o.tracked ? {} : undefined,
    gamepad: o.nopad ? null : { axes: o.axes || [0, 0, 0, 0], buttons: [{ pressed: !!o.trig, value: o.trig ? 1 : 0 }], hapticActuators: [{ pulse: (s, ms) => LOG.push(['buzz', i, r(s), ms]) }] } });
  H.on = (i, o) => { const c = XR.ctrls[i]; c.src = H.src(i, o); c.g.visible = true; c.g.matrixAutoUpdate = false; return c; };
  H.axes = (i, a, trig) => { const c = XR.ctrls[i]; if (c.src && c.src.gamepad) { c.src.gamepad.axes = a; if (trig !== undefined) c.src.gamepad.buttons[0] = { pressed: trig, value: trig ? 1 : 0 }; } };
  // each controller at the head plus an offset in the head's frame (or at a place in the room: abs)
  H.off3 = [V(0.15, -0.25, -0.2), V(-0.15, -0.25, -0.2)]; H.abs = [null, null];
  H.pos = i => (H.abs[i] ? H.abs[i].clone() : H.off3[i].clone().applyQuaternion(HQ()).add(H.headP));
  H.look = (i, p, d) => { const g = XR.ctrls[i].g; g.matrix.lookAt(p, d.clone().add(p), UP); g.matrix.setPosition(p); g.matrixWorld.copy(g.matrix); H.last = [i, p.clone().add(d)]; };
  H.aim = (i, x, y, z) => H.look(i, H.pos(i), V(x, y, z).applyQuaternion(HQ()));
  H.aimAt = (i, q) => { const p = H.pos(i); H.look(i, p, q.clone().sub(p)); };
  // the aim turned about the vertical by a (radians) from the point last aimed at (a drag)
  H.turn = (i, a) => { const p = H.pos(i), q = H.last[1]; H.look(i, p, q.clone().sub(p).applyAxisAngle(UP, a)); H.last[1] = q; };
  H.it = id => STU.items.get(id);
  // the middle of what the ray finds of an item (an object's unseen box, a look's hit or mesh), in the room
  H.wc = id => { GL.world.updateMatrixWorld(true); const it = H.it(id), L = it.look || {}, o = it.kind === 'o' ? it.proxy : L.hit || L.mesh || L.fill || it.holder; const b = new THREE.Box3().setFromObject(o); return b.isEmpty() ? it.holder.getWorldPosition(V()) : b.getCenter(V()); };
  H.corner = (id, k) => { GL.world.updateMatrixWorld(true); const L = H.it(id).look; return L && L.corners && L.corners[k] ? L.corners[k].getWorldPosition(V()) : null; };
  // a point on a panel in the room: the middle of the first region whose id matches re (with a function, no drag unless
  // drag), else (re null) a point where no region is
  H.panelPt = (P, re, drag) => {
    P.mesh.updateWorldMatrix(true, false);
    const g = P.mesh.geometry.parameters, at = (x, y) => P.mesh.localToWorld(V((x / P.w - 0.5) * g.width, (0.5 - y / P.h) * g.height, 0));
    if (re) { for (const q of P.regions) { const x = q.x + q.w / 2, y = q.y + q.h / 2; if (new RegExp(re).test(q.id) && (drag ? q.drag : q.fn && !q.drag) && P.at(x, y) === q) return Object.assign(at(x, y), { u: x, v: y }); } return null; }
    for (let y = P.h - 40; y > 0; y -= 37) for (let x = 60; x < P.w; x += 97) if (!P.at(x, y)) return Object.assign(at(x, y), { u: x, v: y });
    return null;
  };
  // (review, 5 December 2026) how a thing is drawn, which the no-op render shows nowhere: its material's flags and its
  // geometry (the parameters, and a hash of the index and each attribute)
  const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(16); };
  const hx = a => { let h = 2166136261; for (let i = 0; i < a.length; i++) h = Math.imul(h ^ (Math.round(a[i] * 1e6) | 0), 16777619); return a.length + ':' + (h >>> 0).toString(16); };
  const mat = m => (m ? { type: m.type, color: m.color ? m.color.getHex() : null, opacity: r(m.opacity), transparent: m.transparent, depthTest: m.depthTest, depthWrite: m.depthWrite, alphaTest: r(m.alphaTest),
    side: m.side, blending: m.blending, visible: m.visible, map: !!m.map, toneMapped: m.toneMapped, fog: m.fog, sizeAttenuation: m.sizeAttenuation === undefined ? null : m.sizeAttenuation, vertexColors: m.vertexColors, linewidth: m.linewidth === undefined ? null : r(m.linewidth) } : null);
  const geo = g => (g ? { type: g.type, params: g.parameters ? js(g.parameters) : null, index: g.index ? hx(g.index.array) : null, attrs: Object.keys(g.attributes).sort().map(k => k + '=' + hx(g.attributes[k].array)) } : null);
  H.fnv = fnv; H.mat = mat; H.geo = geo;
  const lab = L => (L ? { txt: js(L.txt), show: L.show, o: r(L.o),
    sp: L.sprite ? [L.sprite.visible, r(L.sprite.material.opacity), pose(L.sprite), ra(L.sprite.center.toArray()), r(L.sprite.userData.aspect), L.sprite.renderOrder, !!L.sprite.parent] : null,
    sg: L.sign ? [L.sign.visible, pose(L.sign), ra(L.sign.geometry.attributes.position.array), r(L.sign.userData.aspect), !!L.sign.parent] : null,
    tex: L.ltex ? [L.ltex.uw, L.ltex.cw, r(L.ltex.aspect), L.ltex.fixed, L.ltex.tip, L.ltex.cv.width, L.ltex.cv.height, r(L.ltex.tex.repeat.x), L.ltex.tex.version, H.hash(L.ltex.cv)] : null,
    spm: L.sprite ? mat(L.sprite.material) : null, sgm: L.sign ? [mat(L.sign.material), L.sign.renderOrder, geo(L.sign.geometry)] : null,
    // (T4) its words and style as the headset's code reads them (labelWords, its count put back: a record calls nothing it
    // counts), its texture's flags, the canvas's size and the sprite's material map being its texture
    lw: (() => { const c0 = H.CNT.labelWords; let w; try { w = JSON.stringify(labelWords(L)); } catch (e) { w = 'ERR ' + e.message; } if (c0 === undefined) delete H.CNT.labelWords; else H.CNT.labelWords = c0; return w; })(),
    tf: L.ltex ? (t => [t.generateMipmaps, t.minFilter, t.magFilter, t.anisotropy, t.wrapS, t.wrapT, ra(t.repeat.toArray()), ra(t.offset.toArray()), t.flipY, t.premultiplyAlpha, t.format, t.type, t.encoding,
      !!(L.sprite && L.sprite.material.map === t), !!(L.sign && L.sign.material.map === t)])(L.ltex.tex) : null } : null);
  H.lab = lab;
  // a controller's look in full (its ray, its tip and whatever else hangs on it, and the dot): the 'ctl:look' moment; each
  // moment's record keeps a hash of it (lk), so a look changed at run time shows too
  H.ctlLook = c => ({ g: c.g.children.map(o => ({ type: o.type, ro: o.renderOrder, vis: o.visible, mat: mat(o.material), geo: geo(o.geometry) })),
    dot: { type: c.dot.type, ro: c.dot.renderOrder, mat: mat(c.dot.material), geo: geo(c.dot.geometry) } });
  H.ctl = c => ({ h: c.hover ? { k: c.hover.kind, id: c.hover.id, corner: c.hover.corner, key: c.hover.key, frac: r(c.hover.frac), p: c.hover.point ? ra(c.hover.point.toArray()) : null,
    x: r(c.hover.x), y: r(c.hover.y), P: c.hover.P ? XR.panels.indexOf(c.hover.P) : undefined, menu: c.hover.menu, inside: c.hover.inside, hold: c.hover.hold, rec: c.hover.rec } : null,
    z: r(c.ray.scale.z), dot: c.dot.visible, ds: r(c.dot.scale.x), dq: ra(c.dot.quaternion.toArray()), dp: c.dot.visible ? ra(c.dot.position.toArray()) : null, rv: c.ray.visible,
    hk: c.hk === undefined ? 'u' : c.hk, wp: c.wantPress, press: c.press ? { kind: c.press.kind, id: c.press.id, seek: c.press.seek, frac: r(c.press.frac) } : null,
    grab: c.grab ? js(Object.assign({}, c.grab, { base: undefined, two: c.grab.two ? js(c.grab.two) : undefined })) : null, scrollT: r(c.scrollT), moveArm: c.moveArm, tmod: c.tmod, gv: c.g.visible, src: !!c.src,
    lk: fnv(JSON.stringify(H.ctlLook(c))) });
  H.rec = () => ({ XR: scalars(XR), v: [XR.head, XR.headQ, XR.globeOff, XR.globeBase, XR.target, XR.rot, XR.camLocal, XR.signL, XR.signH].map(x => ra(x.toArray())), walk: js(XR.walk), kbd: js(XR.kbd),
    rig: pose(GL.rig), world: pose(GL.world), wv: GL.world.visible, panel: pose(XR.panelGroup), pv: XR.panels.map(P => [P.mesh.visible, P.want, P.inScene, P.mesh.renderOrder, P.hover]),
    stars: [GL.stars.visible, r(GL.stars.material.size)], app: [APP.mode, r(APP.t), APP.playing], stu: [STU.sel, STU.hover, js(STU.hotCorner), STU.edit, editOn()], undo: UNDO.length,
    items: (() => { const o = {}; for (const it of STU.items.values()) o[it.id] = [pose(it.holder), it.holder.visible, !!it.carry, r(it.carryR || 0), js(it.rec), it.shown]; return o; })(),
    ctl: XR.ctrls.map(H.ctl), lbl: LBL.extra.map(lab).concat([lab(XR.tip)]), body: document.body.classList.contains('xr'), lastNow: r(lastNow), inRoom: XR.inRoom,
    // (review) each panel's redraw state: paints, its texture's version, whole uploads, pane paints, patches, hover patches,
    // fades and the signature it was last painted at, so a tick missed (or added) shows as a value, not only as a count
    pr: XR.panels.map(P => [P.nd || 0, P.tex ? P.tex.version : null, P.full || 0, P.paned || 0, P.patched || 0, P.hovPatched || 0, P.faded || 0, fnv(String(P.last || ''))]) });
  // the scene as most moments want it: explore mode, nothing selected, the head at the seat, recentred, the scene walked a
  // metre toward you (the head outside the doorway cube), controller 0 on and aimed ahead, controller 1 off
  H.ready = (edit, walk = 1) => {
    if (APP.mode !== 'explore') APP.enterExplore();
    setEdit(edit); select(''); XR.stories = false; XR.hold = XR.rec = '';
    for (const c of XR.ctrls) { xrLetGo(c); c.press = null; c.wantPress = false; }
    H.abs = [null, null]; H.seat(); xrRecenter(); XR.walk.z = walk; XR.needRecenter = false;
    H.on(0); XR.ctrls[1].src = null; XR.ctrls[1].g.visible = false; H.aim(0, 0.3, 0.6, -1); H.fr(2);
  };
};

// ---------------------------------------------------------------- the blocks --
// (both tools) items added to the test scene in both copies: three shapes (the crate a visitor may carry, the post
// locked), an empty, a cut-out on the box, a group of the ball and the empty; the box pressable by a visitor
const SETUP = async function (H) {
  await H.M('setup', () => {
    const add = (id, kind, rec) => putItem(id, kind, norm(kind, rec, id));
    add('shp901', 'p', { name: 'Crate', shape: 'cube', p: [0.5, 0.25, -0.9], size: [0.3, 0.3, 0.3], grab: true });
    add('shp902', 'p', { name: 'Ball', shape: 'sphere', p: [-0.6, 0.3, -1.4], size: [0.3, 0.3, 0.3] });
    add('shp903', 'p', { name: 'Post', shape: 'cylinder', p: [1.4, 0.5, -0.5], size: [0.25, 1, 0.25], locked: true });
    add('emp901', 'e', { name: 'Point', p: [-1.1, 1.2, -1.1] });
    add('cut901', 'x', { name: 'Notch', on: 'box001', p: [0.1, 0.1, 0.25], size: [0.2, 0.2, 0.2] });
    add('grp901', 'g', { name: 'Pair', items: ['shp902', 'emp901'] });
    setRec('box001', { press: { do: [{ on: 'fig001', what: 'show' }] } });
    for (let i = 0; i < 10; i++) { H.tick(); itemsStep(1 / 60, H.W.T); }
    return [...STU.items.keys()];
  });
};
// (xr) a session entered, from the state its 'end' and 'enter' clean-ups put back made dirty first
const X_ENTER = async function (H) {
  const { M, swap, LOG, UP } = H;
  const dirt = () => {
    XR.stories = true; XR.on = false; XR.needRecenter = false; XR.fov = true; XR.tipI = 7; XR.free = !xrFreeOn(); XR.lm = 'dirt'; XR.cm = 'dirt'; XR.inRoom = 'dirt'; XR.inStory = 'dirt';
    GL.rig.position.set(0.3, 0.2, -0.4); GL.rig.quaternion.setFromAxisAngle(UP, 0.7);
    GL.stars.material.size = 0.77; GL.stars.visible = false;
    for (const P of XR.panels) { P.mesh.visible = false; P.last = 'dirt'; }
    XR.kbd.open = true;
    for (const L of [...ST.labels, ...LBL.sets, ...LBL.extra]) { L.o = 0.5; if (L.el) L.el.style.opacity = 1; }
    $('#tip').style.opacity = 1; document.body.classList.remove('xr');
  };
  const own = () => ({ tip: $('#tip').style.opacity, els: [...ST.labels, ...LBL.sets, ...LBL.extra].map(L => [L.o, L.el ? L.el.style.opacity : null, !!L.ltex, !!L.sprite]), tc: !!(GL.tc && GL.tc.object),
    cls: document.body.className, last: XR.panels.map(P => P.last), fontOK: XR.fontOK, lv: HOST.landingVR, mode: XR.mode, clear: XR.clear });
  const enter = (o = {}) => { XR.session = H.S(o); XR.mode = o.mode || 'immersive-vr'; dirt(); xrEnterScene(); return own(); };
  // (first: the font check's promise awaited, so it never lands between later moments)
  await M('enter:fonts', async () => { XR.fontOK = 0; select('box001'); updateExtraLabels(); xrUpdate({}); const a = enter(); await document.fonts.ready; for (let i = 0; i < 5; i++) await new Promise(res => setTimeout(res, 20)); return [a, own()]; });
  await M('enter:explore', () => { select(''); return enter(); });
  await M('enter:explore:edit', () => { setEdit(true); select('box001'); const v = enter(); setEdit(false); return v; });
  await M('enter:story', () => { APP.enterStory(0); APP.t = 2; APP.playing = false; return enter(); });
  await M('enter:start:home', () => { APP.enterExplore(); H.home(true); swap(HOST, 'landingVR', true); return enter(); });
  await M('enter:start:nohome', () => { APP.enterExplore(); H.home(false); swap(HOST, 'landingVR', true); return enter(); });
  await M('enter:start:picking', () => { APP.enterExplore(); H.home(true); swap(HOST, 'picking', true); return enter(); });
  await M('enter:start:room', () => { APP.enterExplore(); H.home(true); swap(HOST, 'landingVR', true); H.room({ away: () => false, inRoom: () => true }); return enter(); });
  await M('enter:ar', () => { APP.enterExplore(); return enter({ blend: 'alpha-blend', mode: 'immersive-ar' }); });
  await M('enter:ar:blend', () => enter({ blend: 'additive' }));
  await M('enter:vr', () => { const v = enter(); XR.inRoom = false; return v; });
};
// (xr) placing: Recenter, frames, the floor, a station, the walk, Free moving, away and the cards, a fresh start
const X_PLACE = async function (H) {
  const { M, swap, LOG, V, UP, pose, r } = H;
  H.on(0); XR.ctrls[1].src = null; H.aim(0, 0.3, 0.6, -1);
  await M('recenter', () => { H.seat(); xrRecenter(); });
  await M('place:frames', () => { const L = []; for (let i = 0; i < 8; i++) { H.fr(1); L.push(pose(GL.world)); } return L; });
  await M('place:ask:seat1', () => { H.seat(1); return [xrRecenterAsk(), H.fr(2)]; });
  await M('place:seat0', () => { H.seat(0); XR.needRecenter = true; H.fr(2); });
  await M('ask:anchored', () => { swap(HOST.anchor, 'on', () => true, true); swap(HOST.anchor, 'again', () => { LOG.push(['anchor.again']); }); const v = xrRecenterAsk(); XR.needRecenter = false; return v; });
  await M('ask:station', () => { XR.walk.x = 0.3; XR.walk.z = -0.2; XR.walk.yaw = 0.4; H.room({ placing: () => true, recenter: () => { LOG.push(['room.recenter']); return 'rc'; } }); return xrRecenterAsk(); });
  const saved = { off: [0.1, -0.05, 0.2], s: 1.3, q: [0, 0.3827, 0, 0.9239], pp: [-0.4, 0.1, -0.7], pr: 0.5, pq: null };
  await M('recenter:saved', () => { swap(HOST.anchor, 'saved', () => saved); xrRecenter(); });
  await M('recenter:saved:free', () => { swap(HOST.anchor, 'saved', () => saved); swap(HOST.xr, 'free', () => true); xrRecenter(); });
  await M('recenter:saved:pq', () => { swap(HOST.anchor, 'saved', () => Object.assign({}, saved, { s: 0, pq: [0.1, 0.2, 0, 0.9747] })); xrRecenter(); });
  await M('recenter:plain', () => { XR.walk.x = 0.2; xrRecenter(); H.fr(1); });
  await M('anchor:held', () => { swap(HOST.anchor, 'held', () => true); XR.needRecenter = true; H.seat(1); H.fr(1); return XR.needRecenter; });
  await M('anchor:back', () => { H.seat(0); XR.needRecenter = true; H.fr(2); });
  await M('floor', () => { XR.floorSpace = { floor: true }; H.floorAt = -0.05; H.fr(3); });
  await M('floor:throws', () => { XR.floorSpace = { bad: true }; H.fr(1); });
  await M('floor:none', () => { XR.floorY = null; H.fr(1); });
  const m = new THREE.Matrix4().makeRotationY(0.3).setPosition(0.5, 0, -0.4);
  await M('station:matrix', () => { swap(HOST.anchor, 'frame', () => ({ p: [1.2, 1.6, 0.9], yaw: 0.6, room: true })); H.room({ matrix: () => m }); XR.walk.x = 0.1; XR.walk.yaw = 0.2; H.fr(2); });
  await M('station:nomatrix', () => { swap(HOST.anchor, 'frame', () => ({ p: [1.2, 1.6, 0.9], yaw: 0.6, room: true })); H.room({ matrix: () => null }); H.fr(2); });
  await M('station:throws', () => { swap(HOST.anchor, 'frame', () => ({ p: [1.2, 1.6, 0.9], yaw: 0.6, room: true })); H.room({ matrix: () => { throw new Error('(test)'); } }); H.fr(1); });
  await M('anchor:frame', () => { swap(HOST.anchor, 'frame', () => ({ p: [0.4, 1.6, -0.3], yaw: -0.4 })); H.fr(2); });
  await M('recenter:back', () => { XR.needRecenter = true; H.fr(2); });
  await M('walk', () => { XR.walk.x = 0.4; XR.walk.z = -0.3; XR.walk.yaw = 0.5; H.fr(2); });
  await M('free:on:moved', () => { XR.globeOff.set(0.2, 0, -0.1); XR.panelGroup.rotation.set(0.2, 0.9, 0.1); swap(HOST.xr, 'free', () => true); H.fr(2); });
  await M('free:off', () => { XR.panelGroup.rotation.set(0.2, 0.9, 0.1); H.fr(2); });
  await M('free:on:still', () => { XR.globeOff.set(0, 0, 0); swap(HOST.xr, 'free', () => true); H.fr(1); });
  await M('free:off:still', () => H.fr(1));
  await M('baselayer', () => { XR.fov = false; XR.viewH = 1; XR.session.renderState.baseLayer.fixedFoveation = 0; H.fr(1); return XR.session.renderState.baseLayer.fixedFoveation; });
  await M('away:idle', () => { H.room({ away: () => true, inRoom: () => true }); const L = []; for (let i = 0; i < 70; i++) { H.fr(1); if (i % 10 === 9) L.push([XR.idleK, r(XR.awayT), GL.world.updateMatrixWorld === _xrNoWalk, APP.playing]); } return L; });
  await M('room:left', () => { H.home(true); H.fr(2); return [XR.stories, XR.inStory]; });
  await M('cards:idle', () => { XR.stories = false; H.home(true); H.room({ cards: () => true }); const L = []; for (let i = 0; i < 70; i++) { H.fr(1); if (i % 10 === 9) L.push([XR.idleK, r(XR.awayT), XR.stories, GL.world.updateMatrixWorld === _xrNoWalk]); } return L; });
  await M('cards:closed', () => { H.home(true); H.room({ cards: () => false, away: () => false, inRoom: () => true }); H.fr(1); const v = [XR.stories, XR.inRoom]; XR.inRoom = false; return v; });
  await M('cards:nohome', () => { XR.stories = false; H.home(false); H.room({ cards: () => true }); H.fr(1); return XR.stories; });
  await M('wake', () => { XR.stories = false; H.fr(3); return [XR.idleK, r(XR.awayT)]; });
  const dirtyHands = () => { XR.kbd.open = true; XR.kbd.q = 'ab'; const c = XR.ctrls[0]; c.press = { kind: 'item' }; c.wantPress = true; c.grab = { target: 'panel', ps: 0.3 }; XR.pSpin = 0.4; lastNow = 99; };
  await M('fresh:home', () => { APP.enterExplore(); dirtyHands(); H.home(true); xrFreshStart(); });
  await M('fresh:nohome', () => { APP.enterExplore(); dirtyHands(); H.home(false); xrFreshStart(); });
  await M('fresh:mine', () => { APP.enterExplore(); dirtyHands(); swap(HOST.collab, 'mine', () => true); xrFreshStart(); });
  await M('fresh:roomonly', () => { APP.enterExplore(); dirtyHands(); H.room({ away: () => false, inRoom: () => true }); xrFreshStart(); });
  await M('fresh:story', () => { APP.enterStory(0); APP.t = 3; dirtyHands(); H.home(false); xrFreshStart(); });
};
// (xr) pointing, a frame at a time, at each kind of thing (H.O.p: editing on)
const X_POINT = async function (H) {
  const { M, swap, LOG, V, r } = H, ed = H.O.p, e = ed ? 'e:' : 'v:';
  H.ready(ed);
  const c = XR.ctrls[0];
  for (const [n, id] of [['box', 'box001'], ['fig', 'fig001'], ['snd', 'snd001'], ['cube', 'cube01'], ['crate', 'shp901'], ['ball', 'shp902'], ['post', 'shp903'], ['point', 'emp901'], ['notch', 'cut901']])
    await M(e + 'pt:' + n, () => { H.aimAt(0, H.wc(id)); H.fr(1); });
  await M(e + 'pt:box:again', () => { H.aimAt(0, H.wc('box001')); H.fr(1); });
  if (ed) {
    await M(e + 'pt:cube:corner', () => { select('cube01'); H.fr(1); const q = H.corner('cube01', 6); if (!q) return 'no corner'; H.aimAt(0, q); H.fr(1); });
    await M(e + 'pt:crate:corner', () => { select('shp901'); H.fr(1); const q = H.corner('shp901', 3); if (!q) return 'no corner'; H.aimAt(0, q); H.fr(1); });
    await M(e + 'pt:notch:sel', () => { select('cut901'); H.fr(1); H.aimAt(0, H.wc('cut901')); H.fr(1); });
    await M(e + 'pt:unsel', () => { select(''); H.fr(1); });
  }
  await M(e + 'pt:floor', () => { H.aim(0, 0.1, -1, -0.5); H.fr(1); });
  await M(e + 'pt:nothing', () => { H.aim(0, 0.2, 1, 0.3); H.fr(1); });
  await M(e + 'pt:far', () => { H.aim(0, 0, -0.02, -1); H.fr(1); });
  await M(e + 'pt:btn', () => { const q = H.panelPt(XR.main, '^tab:'); if (!q) return 'no button'; H.aimAt(0, q); H.fr(1); });
  await M(e + 'pt:btn:again', () => { H.fr(1); });
  await M(e + 'pt:btn:other', () => { const q = H.panelPt(XR.main, '^tab:items'); if (!q) return 'no button'; H.aimAt(0, q); H.fr(1); });
  await M(e + 'pt:panel:off', () => { const q = H.panelPt(XR.main, null); if (!q) return 'no place'; H.aimAt(0, q); H.fr(1); return [q.u, q.v]; });
  await M(e + 'pt:foot', () => { const q = H.panelPt(XR.foot, null); if (!q) return 'no place'; H.aimAt(0, q); H.fr(1); });
  await M(e + 'pt:bar', () => { const q = H.wc('shp901'); H.rebind('screenRay', (rc, now) => ({ id: 'shp901', key: 'seek', frac: 0.4, point: q.clone(), dist: q.distanceTo(c.o) })); H.aimAt(0, q); H.fr(1); });
  await M(e + 'pt:bar:behind', () => { const q = H.wc('box001'); H.rebind('screenRay', (rc, now) => ({ id: 'shp901', key: 'play', frac: 0.1, point: q.clone(), dist: 40 })); H.aimAt(0, q); H.fr(1); });
  await M(e + 'pt:shell', () => { swap(HOST.collab, 'ray', (i, o, d, near) => { LOG.push(['ray', i, r(near)]); return i === 0 ? { kind: 'shell', point: o.clone().add(d), dist: 1 } : null; }); H.aimAt(0, H.wc('box001')); H.fr(1); });
  await M(e + 'pt:menu', () => { swap(HOST.collab, 'ray', (i, o, d, near) => (i === 0 ? { panel: 'main', u: 0.5, v: 0.9, point: o.clone().add(d), dist: 0.8 } : null)); H.aimAt(0, H.wc('box001')); H.fr(1); });
  await M(e + 'pt:menu:btn', () => { const R = XR.main.regions.find(q => /^tab:/.test(q.id)); swap(HOST.collab, 'ray', (i, o, d) => (i === 0 && R ? { panel: 'main', u: (R.x + R.w / 2) / XR.main.w, v: 1 - (R.y + R.h / 2) / XR.main.h, point: o.clone().add(d), dist: 0.8 } : null)); H.fr(1); });
  await M(e + 'pt:menu:other', () => { swap(HOST.collab, 'ray', (i, o, d) => (i === 0 ? { panel: 'zz', u: 0.5, v: 0.5, point: o.clone().add(d), dist: 0.7 } : null)); H.fr(1); });
  await M(e + 'pt:low', () => { H.abs[0] = V(H.headP.x, 0.2, H.headP.z); H.aimAt(0, H.wc('box001')); H.fr(1); });
  await M(e + 'pt:low:floor', () => { H.abs[0] = V(H.headP.x, 0.2, H.headP.z); H.aim(0, 0, -0.3, -1); H.fr(1); });
  await M(e + 'pt:under', () => { H.abs[0] = V(H.headP.x, -0.2, H.headP.z); H.aim(0, 0, 0.2, -1); H.fr(1); });
  await M(e + 'pt:under:down', () => { H.abs[0] = V(H.headP.x, -0.2, H.headP.z); H.aim(0, 0, -1, -0.2); H.fr(1); });
  await M(e + 'pt:inside', () => { H.abs[0] = H.wc('fig001'); H.aim(0, 0.6, 0.8, 0.2); H.fr(1); });
  H.abs[0] = null;
  await M(e + 'pt:away', () => { H.room({ away: () => true, inRoom: () => true }); H.aimAt(0, H.wc('box001')); H.fr(1); const v = XR.inRoom; XR.inRoom = false; return v; });
  await M(e + 'pt:stories', () => { XR.stories = true; H.aimAt(0, H.wc('box001')); H.fr(1); XR.stories = false; });
  await M(e + 'pt:story', () => { APP.enterStory(0); APP.playing = false; H.aimAt(0, H.wc('box001')); H.fr(1); const v = H.ctl(c); APP.enterExplore(); return v; });
  await M(e + 'pt:goggles', () => { const F = new Proxy({}, { get: (t, k) => (k === 'on' || k === 'shown' ? () => true : k === 'owner' ? () => 'studio' : () => null) }); swap(HOST, 'flight', F); H.aimAt(0, H.wc('box001')); H.fr(1); });
  await M(e + 'pt:nopick', () => { DEV.pick = false; H.aimAt(0, H.wc('box001')); H.fr(1); DEV.pick = true; });
  await M(e + 'pt:c1', () => { H.fr(4); H.on(1); H.aimAt(1, H.wc('fig001')); H.aimAt(0, H.panelPt(XR.main, '^tab:') || H.wc('box001')); H.fr(1); });
  await M(e + 'pt:c1:panel', () => { H.aimAt(1, H.panelPt(XR.main, '^tab:items') || H.wc('box001')); H.aimAt(0, H.wc('box001')); H.fr(1); });
  await M(e + 'pt:gone', () => { c.src = null; H.fr(1); });
  await M(e + 'pt:hidden', () => { H.on(0); c.g.visible = false; H.fr(1); c.g.visible = true; });
  await M(e + 'pt:nogamepad', () => { H.on(0, { nopad: true }); H.aimAt(0, H.wc('box001')); H.fr(1); H.on(0); });
};
// (xr) a press and release through the real path on each kind, still and dragged (H.O.p: editing on)
const X_PRESS = async function (H) {
  const { M, swap, LOG, V, r } = H, ed = H.O.p, e = ed ? 'e:' : 'v:';
  H.ready(ed);
  const c = XR.ctrls[0];
  // aim (a function), a frame, the trigger (wantPress, the next frame's xrPoint presses), mid, a drag (the aim turned) or
  // not, away (the aim off the panels), the release; what each step left
  const press = (aim, o = {}) => {
    aim(); H.fr(1); const R = { h: H.ctl(c).h };
    if (o.direct) { o.direct(); xrPress(c); } else { c.wantPress = true; H.fr(1); }
    R.p = H.ctl(c).press;
    if (o.mid) o.mid();
    if (o.drag) { H.turn(0, o.drag); H.fr(o.frames || 1); R.d = H.ctl(c).press; }
    if (o.away) { H.aim(0, 0.2, 1, 0.3); H.fr(1); }
    xrRelease(c); R.a = H.ctl(c).press; R.tab = X.tab; R.t = r(APP.t);
    return R;
  };
  const at = id => () => H.aimAt(0, H.wc(id));
  for (const [n, id] of [['box', 'box001'], ['fig', 'fig001'], ['crate', 'shp901'], ['ball', 'shp902'], ['cube', 'cube01'], ['post', 'shp903']]) {
    await M(e + 'pr:' + n, () => press(at(id)));
    await M(e + 'pr:' + n + ':drag', () => press(at(id), { drag: 0.15 }));
  }
  if (ed) {
    await M(e + 'pr:ball:again', () => press(at('shp902')));
    await M(e + 'pr:cube:corner', () => { select('cube01'); H.fr(1); return press(() => H.aimAt(0, H.corner('cube01', 6) || H.wc('cube01'))); });
    await M(e + 'pr:pick:floor', () => { swap(STU, 'pick', { id: 'cube01', what: 'show' }); return press(() => H.aim(0, 0.1, -1, -0.5)); });
    await M(e + 'pr:pick:nothing', () => { swap(STU, 'pick', { id: 'cube01', what: 'show' }); return press(() => H.aim(0, 0.2, 1, 0.3)); });
  }
  await M(e + 'pr:floor', () => { select('box001'); return press(() => H.aim(0, 0.1, -1, -0.5)); });
  await M(e + 'pr:nothing', () => { select('box001'); return press(() => H.aim(0, 0.2, 1, 0.3)); });
  await M(e + 'pr:nothing:stories', () => { select('box001'); XR.stories = true; const v = press(() => H.aim(0, 0.2, 1, 0.3), { direct: () => { c.hover = null; } }); XR.stories = false; return v; });
  await M(e + 'pr:nothing:story', () => { select('box001'); APP.enterStory(0); APP.playing = false; const v = press(() => H.aim(0, 0.2, 1, 0.3), { direct: () => { c.hover = null; } }); APP.enterExplore(); return v; });
  await M(e + 'pr:stories:item', () => { XR.stories = true; const v = press(at('box001'), { direct: () => { c.hover = { kind: 'item', id: 'box001', point: H.wc('box001') }; } }); XR.stories = false; return v; });
  await M(e + 'pr:paint:item', () => { swap(PAINT, 'on', true); return press(at('box001')); });
  await M(e + 'pr:paint:panel', () => { swap(PAINT, 'on', true); return press(() => H.aimAt(0, H.panelPt(XR.main, '^tab:items') || H.wc('box001'))); });
  await M(e + 'pr:tab', () => press(() => H.aimAt(0, H.panelPt(XR.main, '^tab:items') || H.wc('box001'))));
  await M(e + 'pr:tab:back', () => press(() => H.aimAt(0, H.panelPt(XR.main, '^tab:scene') || H.wc('box001'))));
  await M(e + 'pr:tab:moved', () => press(() => H.aimAt(0, H.panelPt(XR.main, '^tab:add') || H.wc('box001')), { drag: 0.05 }));
  await M(e + 'pr:tab:away', () => press(() => H.aimAt(0, H.panelPt(XR.main, '^tab:add') || H.wc('box001')), { away: true }));
  await M(e + 'pr:panel:off', () => press(() => H.aimAt(0, H.panelPt(XR.main, null) || H.wc('box001'))));
  await M(e + 'pr:mode', () => press(() => H.aimAt(0, H.panelPt(XR.main, '^mode$') || H.wc('box001'))));
  await M(e + 'pr:track', () => { APP.enterStory(0); APP.playing = false; H.fr(4); const q = H.panelPt(XR.foot, '^track$', true); if (!q) return 'no track'; const v = press(() => H.aimAt(0, q), { drag: 0.04, frames: 3 }); return v; });
  await M(e + 'pr:play', () => { const q = H.panelPt(XR.foot, '^play$'); if (!q) return 'no play'; return press(() => H.aimAt(0, q)); });
  await M(e + 'pr:intro', () => { const v = press(() => H.aimAt(0, H.panelPt(XR.main, '^mode$') || H.wc('box001'))); H.fr(2); return v; });
  if (APP.mode !== 'explore') APP.enterExplore();
  await M(e + 'pr:recenter', () => press(() => H.aimAt(0, H.panelPt(XR.main, '^recenter$') || H.wc('box001'))));
  XR.needRecenter = false;
  const bar = (key, frac) => { const q = H.wc('shp901'); H.rebind('screenRay', () => ({ id: 'shp901', key, frac: H.frac === undefined ? frac : H.frac, point: q.clone(), dist: q.distanceTo(c.o) })); };
  await M(e + 'pr:bar:play', () => { bar('play', 0.1); return press(at('shp901')); });
  await M(e + 'pr:bar:seek', () => { bar('seek', 0.4); H.frac = undefined; const v = press(at('shp901'), { mid: () => { H.frac = 0.6; }, drag: 0.001, frames: 2 }); H.frac = undefined; return v; });
  await M(e + 'pr:bar:stories', () => { bar('play', 0.1); XR.stories = true; const v = press(at('shp901'), { direct: () => { c.hover = { kind: 'bar', id: 'shp901', key: 'play', frac: 0.1, point: H.wc('shp901') }; } }); XR.stories = false; return v; });
  await M(e + 'pr:shell', () => { swap(HOST.collab, 'ray', (i, o, d) => (i === 0 ? { kind: 'shell', point: o.clone().add(d), dist: 1 } : null)); swap(HOST.collab, 'press', i => { LOG.push(['collab.press', i]); }); return press(at('box001')); });
  await M(e + 'pr:other', () => press(at('box001'), { direct: () => { c.hover = { kind: 'zz', point: c.o.clone().add(c.d) }; } }));
  await M(e + 'pr:held:trig', () => { H.aimAt(0, H.wc('shp901')); H.fr(1); c.g.dispatchEvent({ type: 'selectstart' }); H.fr(1); const a = H.ctl(c); c.g.dispatchEvent({ type: 'selectend' }); return [a.wp, a.press]; });
};
// (xr) grips: carrying items, groups, corners, the panel, Hold it, recording, both hands, refusals, losses, the
// controller's own events (editing on, then a visitor)
const X_GRIP = async function (H) {
  const { M, swap, LOG, V, r, UP } = H;
  H.ready(true);
  const [c, d] = XR.ctrls;
  const sq = (k, on) => k.g.dispatchEvent({ type: on ? 'squeezestart' : 'squeezeend' });
  // aim, the grip, the hand moved (and turned) for some frames, the grip let go; what each step left
  const carryRun = (aim, o = {}) => {
    aim(); H.fr(1); sq(c, true); const R = { g: H.ctl(c).grab, sel: STU.sel };
    if (o.mid) o.mid();
    H.off3[0] = V(0.25, -0.15, -0.25); if (o.turn) H.turn(0, o.turn); else aim(); H.fr(o.frames || 2);
    R.m = [H.ctl(c).grab, STU.hover];
    if (o.end) o.end();
    sq(c, false); H.off3[0] = V(0.15, -0.25, -0.2); R.after = [H.ctl(c).grab, UNDO.length];
    return R;
  };
  const at = id => () => H.aimAt(0, H.wc(id));
  await M('g:box', () => carryRun(at('box001'), { turn: 0.3 }));
  await M('g:fig', () => carryRun(at('fig001')));
  await M('g:crate', () => carryRun(at('shp901'), { turn: -0.2, frames: 3 }));
  await M('g:ball:group', () => { select(''); return carryRun(at('shp902'), { turn: 0.2 }); });
  await M('g:ball:sel', () => { select('shp902'); return carryRun(at('shp902')); });
  await M('g:group:sel', () => { select('grp901'); XR.hold = 'grp901'; return carryRun(() => H.aim(0, 0.2, 1, 0.3)); });
  await M('g:post:locked', () => carryRun(at('shp903')));
  await M('g:group:locked', () => { setRec('shp902', { locked: true }); select(''); const v = carryRun(at('shp902')); setRec('shp902', { locked: undefined }); return v; });
  await M('g:cube', () => { select(''); return carryRun(at('cube01')); });
  await M('g:cube:corner', () => { select('cube01'); H.fr(1); const q = H.corner('cube01', 6); return carryRun(() => H.aimAt(0, q || H.wc('cube01'))); });
  await M('g:crate:corner', () => { select('shp901'); H.fr(1); const q = H.corner('shp901', 3); return carryRun(() => H.aimAt(0, q || H.wc('shp901'))); });
  await M('g:notch:corner', () => { select('cut901'); H.fr(1); const q = H.corner('cut901', 5); return carryRun(() => H.aimAt(0, q || H.wc('cut901'))); });
  await M('g:snd', () => { select(''); H.aimAt(0, H.wc('snd001')); H.fr(1); c.hover = { kind: 'item', id: 'snd001', point: H.wc('snd001') }; sq(c, true); H.on(1); H.axes(1, [0, 0, 0, -1]); H.aim(1, -0.5, 0, -1); H.fr(20); const v = [H.ctl(c).grab, r(H.it('snd001').carryR)]; H.axes(1, [0, 0, 0, 0]); sq(c, false); d.src = null; d.g.visible = false; return v; });
  const pp = () => H.aimAt(0, H.panelPt(XR.main, null) || H.wc('box001'));
  await M('g:panel', () => carryRun(pp, { turn: 0.1, mid: () => { H.axes(0, [0, 0, 0.8, 0]); }, frames: 10, end: () => H.axes(0, [0, 0, 0, 0]) }));
  await M('g:panel:push', () => carryRun(pp, { mid: () => { H.axes(0, [0, 0, 0, -0.9]); }, frames: 10, end: () => H.axes(0, [0, 0, 0, 0]) }));
  await M('g:panel:free', () => { swap(HOST.xr, 'free', () => true); H.fr(1); return carryRun(pp, { turn: 0.2, mid: () => { H.axes(0, [0, 0, 0.8, 0]); }, frames: 6, end: () => H.axes(0, [0, 0, 0, 0]) }); });
  await M('g:panel:switch', () => { H.fr(1); return carryRun(pp, { mid: () => { swap(HOST.xr, 'free', () => true); }, frames: 3 }); });
  await M('g:panel:switch:off', () => { swap(HOST.xr, 'free', () => true); H.fr(1); return carryRun(pp, { mid: () => { swap(HOST.xr, 'free', () => false); }, frames: 3 }); });
  await M('g:panel:back', () => { H.fr(2); xrRecenter(); XR.walk.z = 1; H.fr(1); });
  await M('g:hold', () => { select('shp901'); XR.hold = 'shp901'; H.fr(1); return carryRun(() => H.aim(0, 0.2, 1, 0.3), { turn: 0.1 }); });
  await M('g:hold:panel', () => { select('shp901'); XR.hold = 'shp901'; H.fr(1); const v = carryRun(pp); const k = XR.hold; XR.hold = ''; return [v, k]; });
  await M('g:hold:other', () => { select('shp901'); XR.hold = 'box001'; H.fr(1); return carryRun(() => H.aim(0, 0.2, 1, 0.3)); });
  await M('g:hold:lost', () => { select('shp901'); XR.hold = 'shp901'; select('box001'); H.fr(1); return XR.hold; });
  await M('g:rec', () => { select('shp901'); XR.rec = 'shp901'; H.fr(1); return carryRun(() => H.aim(0, 0.2, 1, 0.3), { turn: 0.2, frames: 6 }); });
  await M('g:two:box', () => {
    select(''); H.on(1); H.aimAt(0, H.wc('box001')); H.aimAt(1, H.wc('box001')); H.fr(1); sq(c, true); sq(d, true); const a = [H.ctl(c).grab, H.ctl(d).grab];
    H.off3[1] = V(-0.35, -0.25, -0.2); H.off3[0] = V(0.35, -0.25, -0.2); H.aimAt(0, H.wc('box001')); H.aimAt(1, H.wc('box001')); H.fr(2); const b = [H.ctl(c).grab, H.ctl(d).grab];
    sq(d, false); H.fr(1); const e = H.ctl(c).grab; sq(c, false); H.off3 = [V(0.15, -0.25, -0.2), V(-0.15, -0.25, -0.2)]; d.src = null; d.g.visible = false; return [a, b, e, UNDO.length];
  });
  await M('g:two:group', () => {
    select(''); H.on(1); H.aimAt(0, H.wc('shp902')); H.aimAt(1, H.wc('emp901')); H.fr(1); sq(c, true); sq(d, true);
    H.off3[1] = V(-0.4, -0.25, -0.2); H.off3[0] = V(0.4, -0.25, -0.2); H.fr(2); const b = [H.ctl(c).grab, H.ctl(d).grab];
    sq(c, false); H.fr(1); const e = H.ctl(d).grab; sq(d, false); H.off3 = [V(0.15, -0.25, -0.2), V(-0.15, -0.25, -0.2)]; d.src = null; d.g.visible = false; return [b, e, UNDO.length];
  });
  await M('g:stories', () => { XR.stories = true; const v = carryRun(at('box001')); XR.stories = false; return v; });
  await M('g:menu', () => { swap(HOST.collab, 'ray', (i, o, dd) => (i === 0 ? { panel: 'main', u: 0.5, v: 0.6, point: o.clone().add(dd), dist: 0.8 } : null)); return carryRun(at('box001')); });
  await M('g:anchor:panel', () => { swap(HOST.anchor, 'locked', () => true); return carryRun(pp); });
  await M('g:anchor:item', () => { swap(HOST.anchor, 'locked', () => true); return carryRun(at('shp901')); });
  await M('g:roomlock', () => { H.room({ inRoom: () => true, gripLocked: () => true }); const v = carryRun(at('shp901')); XR.inRoom = false; return v; });
  await M('g:bar', () => { const q = H.wc('shp901'); H.rebind('screenRay', () => ({ id: 'shp901', key: 'play', frac: 0.1, point: q.clone(), dist: q.distanceTo(c.o) })); return carryRun(at('shp901')); });
  await M('g:lock:mid', () => carryRun(at('shp901'), { mid: () => setRec('shp901', { locked: true }), end: () => setRec('shp901', { locked: undefined }) }));
  await M('g:removed', () => { putItem('tmp901', 'p', norm('p', { name: 'Temp', shape: 'cube', p: [0.1, 0.25, -1.1], size: [0.2, 0.2, 0.2] }, 'tmp901')); H.fr(1); const q = H.wc('tmp901'); return carryRun(() => H.aimAt(0, q), { mid: () => removeItem('tmp901') }); });
  await M('g:gone', () => carryRun(at('shp901'), { mid: () => { c.src = null; } }));
  H.on(0);
  await M('g:trig:carry', () => { H.aimAt(0, H.wc('shp901')); H.fr(1); sq(c, true); c.g.dispatchEvent({ type: 'selectstart' }); const a = c.wantPress; H.axes(0, [0, 0, 0, 0], true); H.fr(2); c.g.dispatchEvent({ type: 'selectend' }); H.axes(0, [0, 0, 0, 0], false); const b = H.ctl(c); sq(c, false); return [a, b.press, STU.sel]; });
  await M('g:trig:hand', () => { H.on(0, { tracked: true }); H.aimAt(0, H.wc('shp901')); H.fr(1); sq(c, true); c.g.dispatchEvent({ type: 'selectstart' }); const a = c.wantPress; c.g.dispatchEvent({ type: 'selectend' }); sq(c, false); H.on(0); return [a, STU.sel]; });
  await M('g:press:then:grip', () => { const q = H.panelPt(XR.main, '^tab:add'); H.aimAt(0, q || H.wc('box001')); H.fr(1); c.wantPress = true; H.fr(1); const a = H.ctl(c).press; sq(c, true); const b = [H.ctl(c).press, H.ctl(c).wp]; sq(c, false); xrRelease(c); return [a, b, X.tab]; });
  await M('g:disconnected', () => { H.aimAt(0, H.wc('shp901')); H.fr(1); sq(c, true); c.g.dispatchEvent({ type: 'disconnected' }); const v = H.ctl(c); return v; });
  await M('g:connected', () => { c.g.dispatchEvent({ type: 'connected', data: H.src(0) }); c.g.visible = true; H.fr(1); return [!!c.src, c.ray.visible]; });
  await M('g:connected:screen', () => { c.g.dispatchEvent({ type: 'connected', data: Object.assign(H.src(0), { targetRayMode: 'screen' }) }); const v = c.ray.visible; c.g.dispatchEvent({ type: 'connected', data: H.src(0) }); return v; });
  // (bounded: with a hold never let go, Undo may refuse and the list never shrinks; then what is left is recorded)
  await M('g:undo', () => { const n = UNDO.length; let i = 0; while (UNDO.length && i++ < 500) undo(); return UNDO.length ? [n, UNDO.length] : n; });
  // a visitor: an item anyone may move (the crate), one nobody may (the figure)
  H.ready(false);
  await M('vg:crate', () => carryRun(at('shp901'), { turn: 0.2, frames: 3 }));
  await M('vg:fig', () => carryRun(at('fig001')));
  await M('vg:box', () => carryRun(at('box001')));
  await M('vg:panel', () => carryRun(pp, { turn: 0.1 }));
};
// (xr) the sticks: the walk and turn, the pane's scroll, moving with the sticks, and the sticks on what is carried
const X_STICKS = async function (H) {
  const { M, swap, LOG, V, r } = H;
  H.ready(true);
  const [c, d] = XR.ctrls;
  H.on(1);
  const away = () => { H.aim(0, 0.9, 0.3, 0.3); H.aim(1, -0.9, 0.3, 0.3); };
  const run = (n, f) => { for (let i = 0; i < n; i++) { H.fr(1); if (f) f(i); } return [js2(XR.walk), XR.turnArm, c.moveArm, d.moveArm]; };
  const js2 = w => [r(w.x), r(w.z), r(w.yaw)];
  const zero = () => { H.axes(0, [0, 0, 0, 0], false); H.axes(1, [0, 0, 0, 0], false); };
  // the right controller held by the shell (HOST.extras.claims since v373: an extra's spaceship flying; an older tree read
  // HOST.ships.flying, so a copy from before it is held its own way)
  const held = () => { if (HOST.extras && HOST.extras.claims) swap(HOST.extras, 'claims', s => !!(s && s.handedness === 'right')); else swap(HOST, 'ships', { flying: () => true }); };
  await M('st:walk', () => { away(); H.axes(1, [0, 0, 0.3, -0.9]); const v = run(10); zero(); return v; });
  await M('st:walk:small', () => { away(); H.axes(1, [0, 0, 0.1, -0.1]); const v = run(3); zero(); return v; });
  await M('st:turn:steps', () => { away(); swap(HOST.xr, 'turn', () => 'steps'); H.axes(0, [0, 0, 0.9, 0]); const a = run(3); H.axes(0, [0, 0, 0.1, 0]); const b = run(1); H.axes(0, [0, 0, -0.9, 0]); const e = run(2); H.axes(0, [0, 0, 0.5, 0]); const f = run(1); zero(); return [a, b, e, f]; });
  await M('st:turn:smooth', () => { away(); swap(HOST.xr, 'turn', () => 'smooth'); H.axes(0, [0, 0, 0.7, 0]); const a = run(10); H.axes(0, [0, 0, 0.1, 0]); const b = run(1); zero(); return [a, b]; });
  await M('st:turn:ship', () => { away(); held(); swap(HOST.xr, 'turn', () => 'steps'); H.axes(0, [0, 0, 0.9, 0]); const v = run(3); zero(); return v; });
  await M('st:panel:turn', () => { swap(HOST.xr, 'turn', () => 'steps'); H.aimAt(0, H.panelPt(XR.main, null) || H.wc('box001')); H.axes(0, [0, 0, 0.5, 0]); const v = run(2); zero(); return v; });
  // (a tall pane: the box's card)
  await M('st:scroll', () => { select('box001'); X.tab = 'item'; dirty(); H.fr(6); H.aimAt(0, H.panelPt(XR.main, null) || H.wc('box001')); H.axes(0, [0, 0, 0, 0.8]); const v = run(20); zero(); return [v, X.scroll.item || 0, X.scrollMax.item || 0, r(c.scrollT)]; });
  await M('st:scroll:up', () => { H.aimAt(0, H.panelPt(XR.main, null) || H.wc('box001')); H.axes(0, [0, 0, 0, -0.5]); run(10); zero(); return [X.scroll.item || 0, js2(XR.walk)]; });
  await M('st:scroll:end', () => { H.aimAt(0, H.panelPt(XR.main, null) || H.wc('box001')); H.axes(0, [0, 0, 0, 1]); run(60); zero(); return [X.scroll.item || 0, X.scrollMax.item || 0]; });
  await M('st:scroll:short', () => { X.tab = 'scene'; dirty(); H.fr(6); H.aimAt(0, H.panelPt(XR.main, null) || H.wc('box001')); H.axes(0, [0, 0, 0, 0.8]); const v = run(5); zero(); return [v, X.scroll.scene || 0, r(c.scrollT)]; });
  await M('st:ar', () => { away(); XR.clear = false; H.axes(1, [0, 0, 0.3, -0.9]); const v = run(5); zero(); XR.clear = true; return v; });
  await M('st:stories', () => { away(); XR.stories = true; H.axes(1, [0, 0, 0.3, -0.9]); const v = run(3); zero(); XR.stories = false; return v; });
  await M('st:story', () => { away(); APP.enterStory(0); APP.playing = false; H.axes(1, [0, 0, 0.3, -0.9]); const v = run(3); zero(); APP.enterExplore(); return v; });
  const moving = () => { swap(HOST.xr, 'walking', () => true); swap(HOST.xr, 'walkSelf', () => true); };
  await M('mv:walk', () => { away(); moving(); H.axes(1, [0, 0, 0.4, -0.8]); const v = run(10); zero(); return v; });
  await M('mv:walk:small', () => { away(); moving(); H.axes(1, [0, 0, 0.1, -0.1]); const v = run(2); zero(); return v; });
  await M('mv:steps', () => { away(); moving(); swap(HOST.xr, 'turn', () => 'steps'); H.axes(0, [0, 0, 0.8, 0]); const a = run(3); H.axes(0, [0, 0, 0.1, 0]); const b = run(1); H.axes(0, [0, 0, -0.7, 0]); const e = run(2); zero(); return [a, b, e]; });
  await M('mv:smooth', () => { away(); moving(); swap(HOST.xr, 'turn', () => 'smooth'); H.axes(0, [0, 0, -0.6, 0]); const v = run(8); zero(); return v; });
  await M('mv:ship', () => { away(); moving(); held(); H.axes(0, [0, 0, 0.8, 0]); const v = run(3); zero(); return v; });
  await M('mv:panel', () => { moving(); H.aimAt(0, H.panelPt(XR.main, null) || H.wc('box001')); H.axes(0, [0, 0, 0, 0.8]); const v = run(5); zero(); return [v, X.scroll[X.tab] || 0]; });
  await M('mv:ar', () => { away(); moving(); XR.clear = false; H.axes(1, [0, 0, 0.3, -0.9]); const v = run(3); zero(); XR.clear = true; return v; });
  await M('mv:away', () => { away(); moving(); H.room({ away: () => true, inRoom: () => true }); H.axes(1, [0, 0, 0.3, -0.9]); const v = run(2); zero(); XR.inRoom = false; return v; });
  // what is carried: the size stick (the other hand's left stick), the push stick (the carrying hand's right), the tilt
  // and the spin, the carrying hand's trigger swapping them; Free moving off and on; a group; the sticks moving you
  const grabCrate = id => { H.aimAt(0, H.wc(id || 'shp901')); H.aim(1, -0.9, 0.3, 0.3); H.fr(1); c.g.dispatchEvent({ type: 'squeezestart' }); };
  const letGo = () => { zero(); H.fr(1); c.g.dispatchEvent({ type: 'squeezeend' }); };
  const crate = () => { const it = H.it('shp901'); return [H.pose(it.holder), r((c.grab || {}).kz), r((c.grab || {}).reach), (c.grab || {}).sw, (c.grab || {}).spOn, (c.grab || {}).tlOn]; };
  await M('hs:size', () => { grabCrate(); H.axes(1, [0, 0, 0, -0.9]); H.fr(20); const v = crate(); letGo(); return v; });
  await M('hs:tilt', () => { grabCrate(); H.axes(1, [0, 0, 0.9, 0]); H.fr(15); const v = crate(); letGo(); return v; });
  await M('hs:push', () => { grabCrate(); H.axes(0, [0, 0, 0, -0.9]); H.fr(10); const a = crate(); H.axes(0, [0, 0, 0, 0.9]); H.fr(10); const v = [a, crate()]; letGo(); return v; });
  await M('hs:spin', () => { grabCrate(); H.axes(0, [0, 0, 0.9, 0]); H.fr(15); const v = crate(); letGo(); return v; });
  await M('hs:swap', () => { grabCrate(); H.axes(0, [0, 0, 0, -0.9], true); H.fr(10); const a = crate(); H.axes(1, [0, 0, 0.9, 0]); H.fr(10); const v = [a, crate()]; letGo(); return v; });
  await M('hs:free', () => { swap(HOST.xr, 'free', () => true); H.fr(1); grabCrate(); H.axes(1, [0, 0, 0.9, -0.5]); H.axes(0, [0, 0, 0.6, 0]); H.fr(15); const v = crate(); letGo(); return v; });
  await M('hs:cube', () => { select(''); grabCrate('cube01'); H.axes(1, [0, 0, 0.9, -0.5]); H.fr(10); const v = H.pose(H.it('cube01').holder); letGo(); return v; });
  await M('hs:group', () => { select(''); grabCrate('shp902'); H.axes(1, [0, 0, 0.9, -0.6]); H.axes(0, [0, 0, 0.5, 0.4]); H.fr(12); const v = [H.ctl(c).grab, H.pose(H.it('shp902').holder)]; letGo(); return v; });
  await M('hs:walking', () => { grabCrate(); moving(); H.axes(1, [0, 0, 0.3, -0.9]); H.fr(6); const v = [crate(), js2(XR.walk)]; letGo(); return v; });
  await M('hs:other', () => { H.aimAt(1, H.wc('box001')); H.fr(1); d.g.dispatchEvent({ type: 'squeezestart' }); grabCrate(); H.aimAt(1, H.wc('box001')); H.axes(1, [0, 0, 0, -0.9]); H.fr(10); const v = [crate(), H.ctl(d).grab]; letGo(); d.g.dispatchEvent({ type: 'squeezeend' }); return v; });
  await M('hs:both', () => { H.aimAt(1, H.wc('shp901')); grabCrate(); H.aimAt(1, H.wc('shp901')); d.g.dispatchEvent({ type: 'squeezestart' }); H.axes(1, [0, 0, 0, -0.9], true); H.fr(6); const v = [crate(), H.ctl(d).grab]; d.g.dispatchEvent({ type: 'squeezeend' }); letGo(); return v; });
  await M('hs:undo', () => { const n = UNDO.length; while (UNDO.length) undo(); return n; });
};
// (xr) the labels: the hover's and the selection's (made, redrawn in place, sent in part, made wider), the shell's label
// and card modes, the panel modes, DEV.labels and DEV.panel off, labels of their own size in every class
const X_LABELS = async function (H) {
  const { M, swap, LOG, r, pose } = H;
  H.ready(true);
  const c = XR.ctrls[0], [Lh, Ls] = LBL.extra;
  // (the labels' textures on the GPU, so labelSend's texSubImage2D runs as in a headset)
  const up = () => H.gpu(LBL.extra.map(L => L.ltex && L.ltex.tex));
  const f = (n = 1) => { H.fr(n); up(); };
  const L2 = () => LBL.extra.map(H.lab);
  await M('lb:hover', () => { H.aimAt(0, H.wc('box001')); f(2); return [STU.hover, L2()]; });
  await M('lb:hover:other', () => { H.aimAt(0, H.wc('fig001')); f(2); return L2(); });
  await M('lb:select', () => { select('fig001'); f(2); return L2(); });
  await M('lb:hover:sel', () => { H.aimAt(0, H.wc('fig001')); f(2); return L2(); });
  await M('lb:hover:group', () => { H.aimAt(0, H.wc('shp902')); f(2); return L2(); });
  await M('lb:select:group', () => { select('grp901'); f(2); return L2(); });
  await M('lb:select:cut', () => { select('cut901'); f(2); return L2(); });
  await M('lb:select:locked', () => { select('shp903'); f(2); return L2(); });
  // (T4 review) the pool's first widening (a name of 74 characters, about 1,406 px: 1,536 by the studio's steps of 256)
  await M('lb:wide', () => { setRec('shp901', { name: 'A crate with a name that is long, but not so long as the one before it, here' }); select('shp901'); f(2); return L2(); });
  await M('lb:long', () => { setRec('shp901', { name: 'A crate with a very long name indeed, longer than any label has room for at its usual width, and longer still' }); select('shp901'); f(2); return L2(); });
  await M('lb:short', () => { setRec('shp901', { name: 'Crate' }); f(2); return L2(); });
  await M('lb:same', () => { f(3); return L2(); });
  await M('lb:nothing', () => { select(''); H.aim(0, 0.2, 1, 0.3); f(2); return L2(); });
  await M('lb:again', () => { select('box001'); H.aimAt(0, H.wc('fig001')); f(2); return L2(); });
  for (const m of ['face', 'fixed', 'hidden']) await M('lb:mode:' + m, () => { swap(HOST.xr, 'labels', () => m); f(2); return [XR.lm, L2()]; });
  await M('lb:dev:off', () => { DEV.labels = false; f(2); const v = L2(); DEV.labels = true; return v; });
  await M('lb:story', () => { APP.enterStory(0); APP.playing = false; f(2); const v = L2(); APP.enterExplore(); return v; });
  await M('lb:unsent', () => { select('fig001'); H.aimAt(0, H.wc('box001')); H.fr(2); return L2(); });
  // (T4 review) a dropped label gives its texture back to the card: the card's texture count falls by those of the dropped
  // labels' textures that were on it (fell - up, 0; a bare count differs between the copies, where a label's texture goes
  // to the card at another moment, and by the tool's own helper H.gpu)
  const gone = Ls => { const R = GL.renderer, m0 = R.info.memory.textures, up = Ls.filter(L => L && L.ltex && R.properties.get(L.ltex.tex).__webglTexture).length; return () => [up > 0, m0 - R.info.memory.textures - up]; };
  await M('lb:fonts', () => { const Ls = [...ST.labels, ...LBL.sets, ...LBL.extra], g = gone(Ls); Ls.forEach(dropSprite); const d = g(); f(2); return [d, L2()]; });
  for (const m of ['shown', 'fixed', 'hidden']) await M('lb:cards:' + m, () => { swap(HOST.xr, 'cards', () => m); f(2); return [XR.cm, XR.panels.map(P => [P.mesh.visible, P.want, P.inScene, P.mesh.renderOrder, P.mesh.material.alphaTest])]; });
  for (const m of ['controls', 'hidden', 'shown']) await M('lb:panels:' + m, () => { swap(HOST, 'panels', { get: () => m }); f(2); return XR.panels.map(P => [P.mesh.visible, P.want]); });
  await M('lb:devpanel:off', () => { DEV.panel = false; const n = XR.panels.map(P => P.nd); X.tab = 'items'; dirty(); f(4); const v = XR.panels.map((P, i) => [P.nd - n[i], P.mesh.visible]); DEV.panel = true; X.tab = 'scene'; dirty(); return v; });
  // labels of their own size: one in each class, made, redrawn longer and shorter, as a sprite and as a sign, dropped
  const own = [];
  for (const cls of ['', 'mag', 'amb', 'grn', 'cyn', 'tip']) {
    await M('lb:own:' + (cls || 'plain'), () => {
      const L = { kind: 'set', el: labelEl('', cls), set: 'stage', at: [0.2, 1.3, -1.2], txt: ['Bold ' + cls, 'and the rest', cls], o: -1, show: 1 };
      own.push(L);
      const t = labelTex(L), a = [t.cw, t.uw, r(t.aspect), t.tip, H.hash(t.cv)];
      const sp = labelSprite(L), sg = labelSign(L);
      H.gpu([t.tex]);
      L.txt = ['Bold ' + cls + ' and longer', 'and a longer rest than before', cls]; labelRedraw(L);
      const b = H.lab(L);
      L.txt = ['B', '', cls]; labelRedraw(L);
      const d = H.lab(L);
      L.txt = ['', 'rest only', cls]; labelRedraw(L);
      placeLabelXR(L, 0.7, {}); const e = H.lab(L);
      swap(HOST.xr, 'labels', () => 'fixed'); XR.lm = 'fixed'; placeLabelXR(L, 0.5, {}); const g = H.lab(L);
      XR.lm = 'hidden'; placeLabelXR(L, 0.5, {}); const h = H.lab(L);
      XR.lm = xrLabelMode();
      return [a, sp.renderOrder, sg.renderOrder, b, d, e, g, h];
    });
  }
  await M('lb:own:words', () => own.map(L => { L.txt = null; const w = labelWords(L); return w; }));
  await M('lb:own:drop', () => { const g = gone(own); const v = own.map(L => { dropSprite(L); dropSprite(null); const v = [L.sprite, L.sign, L.ltex]; L.el.remove(); return v; }); return [g(), v]; });
  // the hover's label redrawn without its texture on the GPU (sent whole), and with WebGL 2's part send
  // labelSend on a label's texture not on the GPU yet (sent whole), then on it (sent in part)
  const Lf = { kind: 'extra', el: labelEl('', ''), set: 'stage', at: [0, 1.2, -1], txt: ['Fresh', 'label', ''], o: -1, show: 1 };
  await M('lb:send:whole', () => { const o = labelTex(Lf), v0 = o.tex.version; labelSend(o, 40); return [o.tex.version - v0, o.cw, o.uw]; });
  await M('lb:send:part', () => { const o = labelTex(Lf); H.gpu([o.tex]); const v0 = o.tex.version; labelSend(o, 40); Lf.txt = ['Fresh and longer', 'label', '']; labelRedraw(Lf); const v = [o.tex.version - v0, o.uw, H.r(o.tex.repeat.x)]; dropSprite(Lf); Lf.el.remove(); return v; });
  await M('lb:aspect', () => { const o = Lh.ltex || labelTex(Lh); labelSprite(Lh); labelSign(Lh); o.uw = 300; labelAspect(Lh); return H.lab(Lh); });
  await M('lb:stars', () => { f(1); return [GL.stars.visible, r(GL.stars.material.size)]; });
};
// (xr) the end of a session and its start: xrEnded dirty and again, xrStart with the shell's request stood in, refused
// and failing after; xrAdopt with and without the shell's pose; xrWarm
const X_END = async function (H) {
  const { M, swap, LOG, V, r } = H;
  H.ready(true);
  const c = XR.ctrls[0], d = XR.ctrls[1];
  const end = () => [document.body.classList.contains('xr'), XR.on, XR.session, XR.mode, XR.clear, GL.world.visible, GL.stars.visible, XR.stories, WALLS.src];
  await M('end:carrying', () => {
    H.on(1); H.aimAt(0, H.wc('shp901')); H.aimAt(1, H.wc('box001')); H.fr(1);
    c.g.dispatchEvent({ type: 'squeezestart' }); H.fr(2); XR.hold = 'shp901';
    swap(WALLS, 'src', 'xr'); H.home(true);
    xrEnded(); return end();
  });
  await M('end:again', () => { xrEnded(); return end(); });
  const enter = (o = {}) => { XR.session = H.S(o); XR.mode = o.mode || 'immersive-vr'; xrEnterScene(); H.on(0); H.aim(0, 0.3, 0.6, -1); H.fr(2); };
  await M('end:stories', () => { enter(); XR.stories = true; H.home(true); xrEnded(); return end(); });
  await M('end:away', () => { enter(); H.room({ away: () => true, inRoom: () => true }); xrEnded(); return end(); });
  await M('end:nohome', () => { enter(); H.home(false); xrEnded(); return end(); });
  // xrStart: the shell's request and the renderer's session stood in (its reset listener called after)
  const start = async (o = {}) => {
    const S = H.S(o.s || {}), ref = { ls: [], addEventListener(t, f) { ref.ls.push([t, f]); } };
    swap(HOST.xr, 'request', o.refuse ? (() => Promise.reject(new Error('(refused)'))) : (m => { LOG.push(['request', m]); return Promise.resolve(S); }));
    swap(navigator, 'xr', navigator.xr || { requestSession: () => Promise.reject(new Error('(none)')) });
    const xr = GL.renderer.xr;
    swap(xr, 'setReferenceSpaceType', t => { LOG.push(['refType', t]); });
    swap(xr, 'setSession', o.fail ? (() => Promise.reject(new Error('(setSession failed)'))) : (s => { LOG.push(['setSession', s === S]); return Promise.resolve(); }));
    swap(xr, 'getReferenceSpace', () => ref);
    const se = console.error; console.error = (...a) => LOG.push(['console.error', String(a[0] && a[0].message || a[0])]);
    try { await xrStart(o.mode || 'immersive-vr'); for (let i = 0; i < 3; i++) await Promise.resolve(); await new Promise(res => setTimeout(res, 0)); } finally { console.error = se; }
    const v = [end(), ref.ls.map(x => x[0]), !!XR.floorSpace, HOST.session === S, HOST.mode, HOST.landingVR];
    for (const [t, f] of ref.ls) if (t === 'reset') { XR.needRecenter = false; f(); v.push(XR.needRecenter); }
    return v;
  };
  await M('start:vr', async () => { xrEnded(); return start(); });
  await M('start:on', async () => start());
  await M('start:ar', async () => { xrEnded(); return start({ mode: 'immersive-ar', s: { blend: 'alpha-blend' } }); });
  await M('start:nofloor', async () => { xrEnded(); return start({ s: { nofloor: true } }); });
  await M('start:refused', async () => { xrEnded(); swap(HOST, 'landingVR', true); return start({ refuse: true }); });
  await M('start:fails', async () => { xrEnded(); return start({ fail: true }); });
  await M('start:noxr', async () => { xrEnded(); swap(navigator, 'xr', undefined); await xrStart('immersive-vr'); return end(); });
  // xrAdopt: the shell's session and inputs, with and without the pose it kept
  const adopt = p => {
    xrEnded();
    const S = H.S();
    swap(HOST, 'session', S); swap(HOST, 'mode', 'immersive-vr'); swap(HOST, 'inputs', [H.src(0), H.src(1)]); swap(HOST, 'xrPose', p);
    const ref = { ls: [], addEventListener(t, f) { ref.ls.push([t, f]); } };
    swap(GL.renderer.xr, 'getReferenceSpace', () => ref);
    xrAdopt();
    return [end(), XR.needRecenter, H.pose(GL.rig), H.r(XR.size), XR.globeOff.toArray().map(r), H.pose(XR.panelGroup), ref.ls.map(x => x[0]), XR.ctrls.map(x => [!!x.src, x.ray.visible])];
  };
  await M('adopt:pose', () => adopt({ rp: V(0.3, 0, -0.2), rq: new THREE.Quaternion().setFromAxisAngle(H.UP, 0.4), off: V(0.1, 0.05, -0.2), s: 1.4, rot: [0, 0.2, 0, 0.98], pp: [-0.5, 0.1, -0.8], pr: 0.6, pq: null }));
  await M('adopt:pose:q', () => adopt({ rp: V(0, 0, 0), rq: new THREE.Quaternion(), off: V(0, 0, 0), q: [0, 0.1, 0, 0.995], pp: [-0.5, 0.1, -0.8], pr: 0, pq: [0, 0.2, 0, 0.98] }));
  await M('adopt:nopose', () => adopt(null));
  await M('adopt:frames', () => { H.seat(); H.fr(3); return [H.pose(GL.world), XR.needRecenter]; });
  // (T4) what each compile walks (its lights and each object with a material, as three.js's compile traverses the scene it
  // is given), not the scene's children: the shared compileLate hands a stand-in that traverses the object it is given
  await M('warm', () => { const L = []; swap(GL.renderer, 'compile', (sc, cam) => { const a = []; sc.traverse(o => { if (o.isLight) a.push(o.type); else if (o.material) a.push(o.type + ':' + o.material.type); }); L.push(a); }); XR.warmed = null; xrWarm(); return [L, !!XR.warmed]; });
  await M('warm:throws', () => { swap(GL.renderer, 'compile', () => { throw new Error('(test)'); }); XR.warmed = null; xrWarm(); return !!XR.warmed; });
  await M('end:last', () => { xrEnded(); return end(); });
};
// (xr) moments added by the review of 5 December 2026, in a block of their own after every other one, so that each
// earlier moment keeps the history it had (the fixed clock and the seeded generator run on from block to block):
// - a screen's bar that wins the ray: the stand-in's distance is the item pick's own (rayPick or visitPick, just before
//   screenRay in xrPoint) plus a step, so the bar is nearer, within the 0.02 m margin, or just past it; pointed at, pressed
//   (screenBarPress stood in: accepted, the buzz, or refused), the seek bar dragged by a step between 0.002 and 0.02, one
//   under 0.002 and one over, and gripped; each moment fails the run (a throw in the base) if the hover is not the kind
//   it is there for (the moments xr:*:pt:bar, xr:*:pr:bar:* and xr:g:bar above end on the item: their bar is never nearer);
// - the panels ticked behind the Stories cards while the frame idles (xrIdle): a change on the card made while idle;
// - the controllers' look in full;
// - the shell's home with each of its functions logged (the real one called) through xrEnterScene, xrFreshStart and
//   xrEnded (its detach), and the rig's children after
const X_LATE = async function (H) {
  const { M, swap, LOG, js, r } = H;
  const enter = () => { XR.session = H.S(); XR.mode = 'immersive-vr'; xrEnterScene(); };
  enter();
  const c = XR.ctrls[0];
  // the item pick xrPoint made just before screenRay (the same raycaster), kept for the stand-in's distance
  const rp = rayPick, vp = visitPick;
  const pickKept = () => { H.ih = null; H.rebind('rayPick', (...a) => (H.ih = rp(...a))); H.rebind('visitPick', (...a) => (H.ih = vp(...a))); };
  const bar = (key, dd, frac) => {
    pickKept();
    const q = H.wc('shp901');
    H.rebind('screenRay', () => ({ id: 'shp901', key, frac: H.frac === undefined ? frac : H.frac, point: q.clone(), dist: (H.ih ? H.ih.dist : q.distanceTo(c.o)) + dd }));
  };
  const barPress = ok => H.rebind('screenBarPress', (id, key, frac) => { LOG.push(['bar.press', id, key, r(frac)]); return ok; });
  const kind = k => { const h = H.ctl(c).h; if (!h || h.k !== k) throw new Error('the hover is ' + (h ? h.k : 'nothing') + ', not ' + k); return h; };
  const at = () => H.aimAt(0, H.wc('shp901'));
  for (const ed of [false, true]) {
    const e = ed ? 'e:' : 'v:';
    H.ready(ed); H.frac = undefined;
    await M(e + 'pt:bar:near', () => { bar('seek', -0.2, 0.4); at(); H.fr(1); return [kind('bar'), r(H.ih && H.ih.dist)]; });
    await M(e + 'pt:bar:margin', () => { bar('seek', 0.015, 0.4); at(); H.fr(1); return kind('bar'); });
    await M(e + 'pt:bar:past', () => { bar('seek', 0.025, 0.4); at(); H.fr(1); return kind('item'); });
    await M(e + 'pt:bar:off', () => { bar('play', -0.2, 0.1); at(); H.fr(1); kind('bar'); H.aim(0, 0.2, 1, 0.3); H.fr(1); return H.ctl(c).h; });
    await M(e + 'pr:bar:play:near', () => { bar('play', -0.2, 0.1); barPress(true); at(); H.fr(1); const a = kind('bar'); c.wantPress = true; H.fr(1); const p = H.ctl(c).press; xrRelease(c); return [a, p, H.ctl(c).press, STU.sel, UNDO.length]; });
    await M(e + 'pr:bar:refused', () => { bar('next', -0.2, 0.9); barPress(false); at(); H.fr(1); kind('bar'); c.wantPress = true; H.fr(1); const p = H.ctl(c).press; xrRelease(c); return [p, STU.sel]; });
    await M(e + 'pr:bar:seek:near', () => {
      bar('seek', -0.2, 0.4); barPress(true); at(); H.fr(1); kind('bar'); c.wantPress = true; H.fr(1); const L = [H.ctl(c).press];
      for (const f of [0.41, 0.4115, 0.4135, 0.4135, 0.38]) { H.frac = f; H.fr(1); L.push(H.ctl(c).press); }
      xrRelease(c); H.frac = undefined; L.push(H.ctl(c).press); return L;
    });
    await M(e + 'pr:bar:seek:other', () => { bar('play', -0.2, 0.2); barPress(true); at(); H.fr(1); kind('bar'); c.wantPress = true; H.fr(1); H.frac = 0.5; H.fr(2); const v = H.ctl(c).press; xrRelease(c); H.frac = undefined; return v; });
    await M(e + 'g:bar:near', () => { bar('play', -0.2, 0.1); barPress(true); at(); H.fr(1); kind('bar'); c.g.dispatchEvent({ type: 'squeezestart' }); H.fr(2); const v = [H.ctl(c).grab, STU.sel, H.pose(H.it('shp901').holder)]; c.g.dispatchEvent({ type: 'squeezeend' }); return v; });
  }
  // behind the Stories cards, idle (over 1 s of frames there), the shell's menu mirroring the studio's panels (its Story
  // tab: panelTick paints a hidden main card or footer then): editing switched off, which changes the footer's hint (the
  // main card says only 'stories' there); the panels go on being painted
  await M('cards:idle:change', () => {
    H.ready(true); X.tab = 'scene'; dirty(); H.fr(4);
    XR.stories = false; H.home(true); H.room({ cards: () => true }); swap(HOST.collab, 'mirroring', () => true);
    H.fr(70);
    const i0 = [XR.idleK, GL.world.updateMatrixWorld === _xrNoWalk, XR.stories], n0 = XR.panels.map(P => P.nd || 0);
    select('box001'); setEdit(false); H.fr(10);
    return [i0, XR.idleK, GL.world.updateMatrixWorld === _xrNoWalk, XR.panels.map((P, i) => [(P.nd || 0) - n0[i], H.fnv(String(P.last || '')), H.hash(P.cv)])];
  });
  // the controllers as they are drawn
  await M('ctl:look', () => { H.ready(true); H.on(1); H.fr(1); return XR.ctrls.map(H.ctlLook); });
  // the shell's home, every function on it logged with what it returned (the real one called)
  const homeLog = () => {
    const R = HOST.home;
    if (!xrHomeOK()) { H.home(true); return false; }
    const W = Object.create(R);
    for (const k of Object.keys(R)) { const d = Object.getOwnPropertyDescriptor(R, k); if (d && typeof d.value === 'function') W[k] = function (...a) { const v = d.value.apply(R, a); LOG.push(['home.' + k, js(a), js(v)]); return v; }; }
    swap(HOST, 'home', W);
    return true;
  };
  const rig = () => [GL.rig.children.length, GL.rig.children.map(o => o.type + ':' + o.children.length).join(','), !!GL.rig.parent];
  await M('home:enter', () => { const a = homeLog(); APP.enterExplore(); swap(HOST, 'landingVR', true); enter(); H.on(0); H.aim(0, 0.3, 0.6, -1); H.fr(2); return [a, XR.stories, XR.inStory, rig()]; });
  await M('home:fresh', () => { homeLog(); H.fr(1); xrFreshStart(); H.fr(2); return [XR.stories, XR.inStory, rig()]; });
  await M('home:end', () => { homeLog(); XR.stories = true; H.fr(2); const a = rig(); xrEnded(); return [a, rig(), HOST.home.shown(), XR.stories]; });
  await M('home:end:closed', () => { enter(); H.on(0); H.aim(0, 0.3, 0.6, -1); H.fr(2); homeLog(); XR.stories = false; H.fr(2); const a = rig(); xrEnded(); return [a, rig(), HOST.home.shown()]; });
};

// (xr, E2b) what the shared session parts ask the studio, each through the path it takes there (a block of its own after
// 'late', so every earlier moment keeps its values): the font check's promise clearing the text widths (xrFontsIn), a
// new wearer ending what a lost controller left open (xrFreshHome), the page's arrows taken off as a session begins
// (xrOn('enter')), a panel drag's own end as it is let go (xrDragEnd, through a stand-in region)
const X_E2B = async function (H) {
  const { M, LOG } = H;
  const enter = () => { XR.session = H.S(); XR.mode = 'immersive-vr'; xrEnterScene(); };
  H.ready(true);
  await M('e2b:fonts', async () => {
    XR.fontOK = 0; TXW.m.set('(dirt)', 1); TXW.n = 1; enter(); const a = [XR.fontOK, TXW.m.has('(dirt)')];
    await document.fonts.ready; for (let i = 0; i < 5; i++) await new Promise(res => setTimeout(res, 20));
    return [a, XR.fontOK, TXW.m.has('(dirt)'), TXW.n];
  });
  await M('e2b:fresh:lost', () => { XR.lost = true; xrFreshStart(); return XR.lost; });
  await M('e2b:enter:arrows', () => {
    APP.enterExplore(); setEdit(true); XR.on = false; select('box001'); tcAttach();
    const a = !!(GL.tc && GL.tc.object); if (!a) throw new Error('the page\'s arrows are not on the selection');
    enter(); return [a, !!(GL.tc && GL.tc.object), XR.on];
  });
  await M('e2b:drag:end', () => {
    H.ready(true); const c = XR.ctrls[0];
    c.press = { kind: 'panel', P: XR.main, id: '(drag)', r: { id: '(drag)', drag: () => LOG.push(['drag']), end: () => LOG.push(['drag.end']) } };
    xrRelease(c); const a = c.press;
    c.press = { kind: 'panel', P: XR.main, id: '(drag)', r: { id: '(drag)', drag: () => LOG.push(['drag']) } };
    xrRelease(c); return [a, c.press];
  });
};

// (panels) the panels' helpers: frames by hand on the fixed clock (frame(now) with the session off, then both panels
// ticked as xrUpdate does, then their textures put on the GPU when they changed), the redraw counts, a fresh paint with
// every canvas call logged, and the moment's record
const PH = async function (H) {
  const { r, js, swap } = H, P2 = () => [XR.main, XR.foot];
  const up = { m: -1, f: -1 };
  const gpu = () => { if (XR.main.tex.version !== up.m || XR.foot.tex.version !== up.f) { H.gpu([XR.main.tex, XR.foot.tex]); up.m = XR.main.tex.version; up.f = XR.foot.tex.version; } };
  H.frames = n => { const rr = GL.renderer.render; GL.renderer.render = () => {}; try { for (let i = 0; i < n; i++) { H.tick(); frame(H.W.T, null); panelTick(XR.main, H.W.T); panelTick(XR.foot, H.W.T); GL.renderer.render = rr; gpu(); GL.renderer.render = () => {}; } } finally { GL.renderer.render = rr; } };
  H.cnt = () => P2().map(P => [P.nd || 0, P.tex.version, P.faded || 0, P.paned || 0, P.hovPatched || 0, P.patched || 0, P.full || 0]);
  const RD = (a, b) => a.map((x, j) => x.map((v, k) => v - b[j][k]));
  H.RD = RD;
  // a paint of P afresh as panelTick paints it whole, every call on its context logged with the state it draws in; the
  // canvas and what the paint lays out put back after (the panel left as the ticks left it)
  const DRAW = ['fill', 'stroke', 'fillText', 'strokeText', 'fillRect', 'strokeRect', 'clearRect', 'drawImage', 'clip', 'arc', 'rect', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'arcTo', 'beginPath', 'closePath', 'save', 'restore', 'setTransform', 'translate', 'rotate', 'scale', 'roundRect', 'ellipse', 'setLineDash', 'createLinearGradient', 'createRadialGradient'];
  const PAINTS = new Set(['fill', 'stroke', 'fillText', 'strokeText', 'fillRect', 'strokeRect', 'drawImage', 'clearRect']);
  const FD = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');
  const arg = a => (typeof a === 'number' ? (H.O.exact ? a : +a.toFixed(3)) : typeof a === 'string' ? a : a && a.width !== undefined && a.height !== undefined ? '[canvas ' + a.width + 'x' + a.height + ']' : Array.isArray(a) ? a.map(arg).join(',') : typeof a);
  H.fresh = P => {
    const ctx = P.ctx, keep = { img: ctx.getImageData(0, 0, P.w, P.h), regions: P.regions, bars: P.bars, pickers: P.pickers, drawn: P.drawn, paneEnd: P.paneEnd, fb: P.fb, hd: P.hd };
    const log = [], own = {};
    for (const m of DRAW) {
      if (typeof ctx[m] !== 'function') continue;
      own[m] = Object.getOwnPropertyDescriptor(ctx, m);
      const f = ctx[m];
      ctx[m] = function (...a) {
        let s = m + '(' + a.map(arg).join(',') + ')';
        if (PAINTS.has(m)) { const fs = this.fillStyle, ss = this.strokeStyle; s += ' ' + [typeof fs === 'string' ? fs : '[grad]', typeof ss === 'string' ? ss : '[grad]', arg(this.globalAlpha), FD.get.call(this), this.textAlign, this.textBaseline, arg(this.lineWidth)].join(' '); }
        if (log.length < 4000) log.push(s);
        return f.apply(this, a);
      };
    }
    let err = '';
    try {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, P.w, P.h); ctx.globalAlpha = 1; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
      P.regions = []; P.bars = []; P.pickers = []; P.drawn = []; P.paneEnd = 0;
      panelPaint(ctx, P);
    } catch (e) { err = String((e && e.message) || e).slice(0, 200); }
    finally { for (const m of Object.keys(own)) { if (own[m]) Object.defineProperty(ctx, m, own[m]); else delete ctx[m]; } }
    const out = { hash: H.hash(P.cv), log, n: log.length, err, regions: P.regions.map(q => [q.id, r(q.x), r(q.y), r(q.w), r(q.h), !!q.fn, !!q.drag]), bars: (P.bars || []).length, paneEnd: r(P.paneEnd) };
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.putImageData(keep.img, 0, 0);
    Object.assign(P, { regions: keep.regions, bars: keep.bars, pickers: keep.pickers, drawn: keep.drawn, paneEnd: keep.paneEnd, fb: keep.fb, hd: keep.hd });
    return out;
  };
  // the HTML twin: the page's pane as renderPanes builds it now (the session off)
  H.html = () => { try { renderPanes(); const p = $('#pane-' + X.tab); return p ? [X.tab, p.innerHTML.length, H.fnv(p.innerHTML), p.textContent.replace(/\s+/g, ' ').trim().slice(0, 400)] : [X.tab, null]; } catch (e) { return ['thrown', String(e.message || e).slice(0, 120)]; } };
  H.fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(16); };
  // a moment: its state set (set, then 4 frames ticked), the redraws over them, each panel as the ticks left it and a
  // fresh paint of it, the HTML twin, then a quiet stretch of 120 frames and its redraws
  H.P = (name, set, o = {}) => H.M(name, () => {
    const c0 = H.cnt();
    const v = set ? set() : undefined;
    H.frames(o.frames || 4);
    const rd = RD(H.cnt(), c0), sc = H.scalars(X);
    const panels = P2().map(P => { const left = H.hash(P.cv), sig = P.sig(), f = H.fresh(P); return { sig, hover: P.hover, left, same: left === f.hash, f }; });
    const html = H.html();
    const c1 = H.cnt(); H.frames(o.quiet === undefined ? 120 : o.quiet);
    if (o.post) o.post();
    return { v, rd, quiet: RD(H.cnt(), c1), panels, html, X: sc, app: [APP.mode, r(APP.t), APP.playing], stu: [STU.sel, STU.edit, editOn(), STU.scene], xr: [XR.stories, XR.needRecenter, XR.clear, XR.free] };
  });
  // (T3) frame by frame: the state set, then n frames, before each its step act(i): each frame's counts (H.cnt's, and the
  // patched pixels, the bars' and the picker's timers P.tb and P.tk) and each panel's hover and pixels as the ticks left
  // them; at the end whether each panel equals a fresh paint
  H.S = (name, set, n, act, o = {}) => H.M(name, () => {
    const v = set ? set() : undefined, fr = [], c3 = () => P2().map(P => [P.patchPx || 0, P.tb || 0, P.tk || 0]);
    for (let i = 0; i < n; i++) { if (act) act(i); const c0 = H.cnt(), x0 = c3(); H.frames(1); fr.push([RD(H.cnt(), c0), RD(c3(), x0), P2().map(P => [P.hover, H.hash(P.cv)])]); }
    const panels = P2().map(P => { const left = H.hash(P.cv), f = H.fresh(P); return [left === f.hash, f.hash]; });
    if (o.post) o.post();
    return { v, fr, panels };
  });
  // a button of a panel pressed (its region's function), after the panels caught up; the state after 4 frames
  H.press = (name, set, pn, id) => H.M(name, () => {
    if (set) set();
    H.frames(4);
    const P = XR[pn], f = H.fresh(P);
    const R = P.regions.find(q => q.id === id);
    if (!R) return 'no region';
    if (typeof R.fn !== 'function') return 'no function';
    const c0 = H.cnt(), st0 = XR.stories, nr0 = XR.needRecenter, a0 = AUD && typeof AUD.on === 'function' ? AUD.on() : null;
    R.fn();
    H.frames(4);
    const out = { rd: RD(H.cnt(), c0), X: H.scalars(X), app: [APP.mode, r(APP.t), APP.playing], stu: [STU.sel, STU.edit], xr: [XR.stories, XR.needRecenter, XR.kbd.open], sig: P2().map(Q => Q.sig()),
      after: P2().map(Q => { const left = H.hash(Q.cv), g = H.fresh(Q); return [g.hash, left === g.hash, g.regions.length]; }), f: f.regions.length };
    XR.stories = st0; XR.needRecenter = nr0;
    if (a0 !== null && AUD.on() !== a0) audioToggle();
    return out;
  });
};
// (panels) the moments
const P_ALL = async function (H) {
  const { swap, LOG, r, RD } = H;
  const story = t => () => { XR.stories = false; if (APP.mode !== 'story') APP.enterStory(0); APP.playing = false; APP.t = t; };
  const expl = (tab, ed) => () => { XR.stories = false; APP.playing = false; if (APP.mode !== 'explore') APP.enterExplore(); setEdit(!!ed); if (tab) { X.tab = tab; pickTab(tab); } };
  H.home(true);
  // the intro: at times through it, playing, at its end, and a fade
  for (const f of [0.02, 0.1, 0.3, 0.5, 0.7, 0.9, 0.99]) await H.P('story:' + Math.round(f * 100), story(T_END * f));
  await H.P('story:playing', () => { story(T_END * 0.2)(); APP.playing = true; }, { post: () => { APP.playing = false; } });
  await H.P('story:fade', () => { story(T_END * 0.05)(); APP.playing = true; }, { frames: 12, quiet: 0, post: () => { APP.playing = false; } });
  await H.P('story:end', story(T_END));
  await H.P('story:anchored', () => { story(T_END * 0.5)(); swap(HOST.anchor, 'on', () => true, true); });
  await H.P('story:free', () => { story(T_END * 0.5)(); XR.free = true; }, { post: () => { XR.free = xrFreeOn(); } });
  await H.P('story:room', () => { story(T_END * 0.5)(); H.room({ inRoom: () => true, gripHint: 'In this room: hold both grips to move the story.' }); });
  await H.P('story:hover:play', () => { story(T_END * 0.5)(); XR.foot.hover = 'play'; }, { post: () => { XR.foot.hover = null; } });
  await H.P('story:hover:track', () => { story(T_END * 0.5)(); XR.foot.hover = 'track'; }, { post: () => { XR.foot.hover = null; } });
  await H.P('story:noaudio', () => { story(T_END * 0.5)(); H.rebind('AUD', null); });
  // explore: every tab, editing off and on
  for (const ed of [false, true]) for (const t of TABS.map(x => x[0])) await H.P('tab:' + t + (ed ? ':e' : ''), expl(t, ed));
  await H.P('tab:paint:on', () => { swap(PAINT, 'on', true); expl('paint', true)(); }, { post: () => { X.tab = 'scene'; } });
  await H.P('tab:paint:off', () => { expl('scene', true)(); });
  // the item card for each kind, editing on; nothing selected; the group
  for (const id of ['box001', 'fig001', 'snd001', 'cube01', 'shp901', 'shp902', 'shp903', 'emp901', 'cut901', 'grp901']) await H.P('item:' + id, () => { expl('item', true)(); select(id); });
  await H.P('item:visitor', () => { expl('item', false)(); select('box001'); });
  await H.P('item:none', () => { expl('item', true)(); select(''); });
  await H.P('items:sel', () => { expl('items', true)(); select('shp902'); pickTab('items'); });
  await H.P('items:cube', () => { expl('items', true)(); select('cube01'); pickTab('items'); });
  await H.P('items:locked', () => { expl('items', true)(); select('shp903'); pickTab('items'); });
  // the box's bar (its Spin loop) ticking on its own, and the quiet after
  await H.P('bar', () => { expl('item', true)(); select('box001'); }, { frames: 30 });
  await H.P('bar:hover', () => { expl('item', true)(); select('box001'); const b = XR.main.bars && XR.main.bars[0]; if (b) XR.main.hover = b.id; return b ? b.id : null; }, { post: () => { XR.main.hover = null; } });
  // the scroll: the box's card scrolled, by X.scroll and by the More and Up buttons
  await H.P('scroll:200', () => { expl('item', true)(); select('box001'); X.scroll.item = 200; });
  await H.P('scroll:max', () => { expl('item', true)(); select('box001'); X.scroll.item = 1e6; });
  await H.press('scroll:down', () => { expl('item', true)(); select('box001'); X.scroll.item = 0; }, 'main', 'scroll:down');
  await H.press('scroll:up', () => { expl('item', true)(); select('box001'); X.scroll.item = 400; }, 'main', 'scroll:up');
  await H.P('scroll:back', () => { X.scroll.item = 0; });
  // hover patches: a tab pointed at (the one on show and another), a header button, off again
  await H.P('hover:on', () => { expl('scene', true)(); XR.main.hover = 'tab:scene'; });
  await H.P('hover:other', () => { XR.main.hover = 'tab:items'; });
  await H.P('hover:head', () => { XR.main.hover = 'mode'; });
  await H.P('hover:off', () => { XR.main.hover = null; });
  await H.P('hover:item', () => { expl('item', true)(); select('shp901'); const q = XR.main.regions.find(x => x.fn && !/^tab:|^scroll|^sound|^recenter|^stories|^mode/.test(x.id)); XR.main.hover = q ? q.id : null; return q ? q.id : null; }, { post: () => { XR.main.hover = null; } });
  // the header's ways
  await H.P('head:anchored', () => { expl('scene', true)(); swap(HOST.anchor, 'on', () => true, true); });
  await H.P('head:placing', () => { expl('scene', true)(); H.room({ placing: () => true }); });
  await H.P('head:allhere', () => { expl('scene', true)(); H.room({ placing: () => true, allHere: () => true, allBack: () => LOG.push(['allBack']) }); });
  await H.P('head:roomonly', () => { expl('scene', true)(); H.room({ away: () => false, inRoom: () => true }); });
  await H.P('head:nohome', () => { expl('scene', true)(); H.home(false); });
  await H.P('head:long', () => { expl('scene', true)(); swap(STU, 'scene', 'A scene whose name is far too long for the header of the panel, so it is made smaller and then cut'); });
  await H.P('head:mid', () => { expl('scene', true)(); swap(STU, 'scene', 'A scene of a middling long name here'); });
  await H.P('head:noscene', () => { expl('scene', false)(); swap(STU, 'scene', ''); });
  await H.P('head:noaudio', () => { expl('scene', true)(); H.rebind('AUD', null); });
  // the footer's ways
  await H.P('foot:visitor', expl('scene', false));
  await H.P('foot:visitor:ar', () => { expl('scene', false)(); XR.clear = false; }, { post: () => { XR.clear = true; } });
  await H.P('foot:visitor:move', () => { expl('scene', false)(); swap(HOST.xr, 'walking', () => true); swap(HOST.xr, 'walkSelf', () => true); XR.on = true; }, { post: () => { XR.on = false; } });
  await H.P('foot:edit', expl('scene', true));
  await H.P('foot:edit:free', () => { expl('scene', true)(); XR.free = true; }, { post: () => { XR.free = xrFreeOn(); } });
  await H.P('foot:edit:ar', () => { expl('scene', true)(); XR.clear = false; XR.on = true; }, { post: () => { XR.clear = true; XR.on = false; } });
  await H.P('foot:edit:move', () => { expl('scene', true)(); swap(HOST.xr, 'walking', () => true); swap(HOST.xr, 'walkSelf', () => true); XR.on = true; }, { post: () => { XR.on = false; } });
  await H.P('foot:grip', () => { expl('scene', true)(); H.room({ inRoom: () => true, gripHint: 'Locked in this room: ask the room\'s staff.' }); swap(HOST.anchor, 'locked', () => true); });
  // the Stories screen
  await H.P('stories', () => { expl('scene', true)(); XR.stories = true; }, { post: () => { XR.stories = false; } });
  // the drawing helpers at two widths
  await H.M('wrap', () => {
    const cv = document.createElement('canvas'); cv.width = 600; cv.height = 100; const ctx = cv.getContext('2d');
    const T = 'Trigger: select (pointing at nothing: none, or the model you stand in). Grip: carry and turn; both grips size an object.';
    const o = [];
    for (const w of [520, 180]) for (const px of [22, 30]) { setFont(ctx, vfont(px)); o.push([w, px, wrapLines(ctx, T, w), fitText(ctx, T, w), fitText(ctx, 'short', w)]); }
    setFont(ctx, vfont(26, 700)); o.push(wrapLines(ctx, 'Averyveryverylongwordwithnospaceinitatall and more', 120));
    o.push(textBlock(ctx, T, 10, 10, 300, 22, 30, VC.ink, 400, 2), fitTitle(ctx, 'A title too long for its room on the card', 10, 10, 240, 30, 36, VC.ink, 700, 24), fitTitle(ctx, 'Short', 10, 10, 240, 30, 36, VC.ink, 700, 24, true));
    return [o, H.hash(cv)];
  });
  // panelSend: rows of the main card sent alone (the band sends), with and without the pane's flag
  await H.M('send', () => { expl('scene', true)(); H.frames(4); const c0 = H.cnt(); panelSend(XR.main, [[0, 200, XR.main.w, 120], [0, 400, XR.main.w, 60]]); const a = RD(H.cnt(), c0); panelSend(XR.main, [[0, 120, XR.main.w, 300]], true); return [a, RD(H.cnt(), c0)]; });
  await H.M('patch:fresh', () => { const t = XR.main.tex; t.needsUpdate = true; const c0 = H.cnt(); const cv = document.createElement('canvas'); cv.width = 64; cv.height = 32; panelPatch(XR.main, cv, 10, 10); return RD(H.cnt(), c0); });
  // the click-through: the header's, the tabs' and the footer's buttons at explore mode (editing off and on) and the
  // footer's in story mode
  for (const ed of [false, true]) {
    const ids = (() => { expl('scene', ed)(); H.frames(4); return XR.main.regions.filter(q => q.fn && !q.drag && (/^tab:/.test(q.id) || HEAD_IDS.includes(q.id))).map(q => q.id); })();
    for (const id of ids) await H.press('click:' + (ed ? 'e:' : 'v:') + id, () => { expl('scene', ed)(); }, 'main', id);
  }
  for (const id of ['play', 'prev', 'next', 'slides']) await H.press('click:foot:' + id, story(T_END * 0.5), 'foot', id);
  await H.press('click:story:mode', story(T_END * 0.5), 'main', 'mode');
  await H.M('back', () => { APP.enterExplore(); setEdit(false); select(''); X.tab = 'scene'; dirty(); H.frames(4); return H.cnt(); });
  // (T3, before the studio takes the shared panelTick) what one shared update could change and no moment above records,
  // frame by frame (H.S): a hover while the panel is idle (the frame its light comes in), a hover within 60 ms of a paint
  // (the throttle), the box's bar ticking while the ray moves across the card's buttons, a fade running while the ray moves
  // on the footer, the footer's clock going over a second while the ray moves, the colour picker following a drag while
  // the ray moves
  const offM = { post: () => { XR.main.hover = null; } }, offF = { post: () => { APP.playing = false; XR.foot.hover = null; } };
  const cyc = (P, i, k) => { const L = [...new Set(P.regions.filter(q => q.fn).map(q => q.id))]; return L.length ? L[Math.floor(i / k) % L.length] : null; };
  await H.S('t3:idle', () => { expl('scene', true)(); XR.main.hover = null; H.frames(12); }, 6, i => { if (i === 1) XR.main.hover = 'tab:items'; }, offM);
  await H.S('t3:soon', () => { expl('scene', true)(); XR.main.hover = null; H.frames(12); }, 10, i => { if (i === 0) XR.main.hover = 'tab:items'; if (i === 1) XR.main.hover = 'tab:add'; if (i === 6) XR.main.hover = null; }, offM);
  const seek = (k, f) => { for (let sc = 0; sc <= 2400; sc += 60) { X.scroll.item = sc; H.frames(4); if ((XR.main[k] || []).length) break; } return [X.scroll.item, (XR.main[k] || []).length, f ? f() : null]; };   // (scrolled until it shows in full)
  await H.S('t3:bar', () => { expl('item', true)(); select('box001'); XR.main.hover = null; return seek('bars'); }, 30, i => { if (i % 3 === 0) XR.main.hover = cyc(XR.main, i, 3); }, { post: () => { XR.main.hover = null; X.scroll.item = 0; } });
  await H.S('t3:fade', () => { story(T_END * 0.05)(); APP.playing = true; XR.foot.hover = null; }, 18, i => { if (i % 3 === 0) XR.foot.hover = ['play', 'prev', 'next', null, 'track', 'play'][i / 3]; }, offF);
  await H.S('t3:clock', () => { story(Math.floor(T_END * 0.5) + 0.9)(); XR.foot.hover = null; H.frames(4); APP.playing = true; }, 14, i => { if (i % 4 === 1) XR.foot.hover = ['prev', 'next', 'play', null][(i - 1) / 4]; }, offF);
  await H.S('t3:picker', () => { expl('item', true)(); select('shp901'); XR.main.hover = null; XR.on = true; let ok = 'no button'; for (let sc = 0; sc <= 2400 && ok === 'no button'; sc += 60) { X.scroll.item = sc; H.frames(4); const q = XR.main.regions.find(x => x.id === 'cpk:shape'); if (q && q.fn) { q.fn(); ok = !!CPK.open; } } return seek('pickers', () => [ok, CPK.open && CPK.open.tgt]); }, 18, i => { if (CPK.open) cpkSet(CPK.h + 0.013, CPK.s, CPK.v); if (i % 3 === 0) XR.main.hover = cyc(XR.main, i, 3); }, { post: () => { XR.main.hover = null; cpkCancel(); X.scroll.item = 0; XR.on = false; } });   // (XR.on: a headset's picker closes without a session, cpkTick)
};

// ---------------------------------------------------------------- the runner --
const XR_BLOCKS = [['enter', X_ENTER], ['place', X_PLACE], ['point:v', X_POINT, { p: false }], ['point:e', X_POINT, { p: true }], ['press:v', X_PRESS, { p: false }],
  ['press:e', X_PRESS, { p: true }], ['grip', X_GRIP], ['sticks', X_STICKS], ['labels', X_LABELS], ['end', X_END], ['late', X_LATE], ['e2b', X_E2B]];
const PANEL_BLOCKS = [['panels', P_ALL]];
const SETTINGS = { collabAutoWelcome: 'off', collabAutoAll: 'off', tutorialHold: 'off', runAuto: 'off', collabAskDefault: 'walk', collabMenus: 'full' };
const PREP = `(() => { const W = window.__ss || (window.__ss = { T: 1e7, seed: 12345 }), pn0 = performance.now, mr0 = Math.random;
  performance.now = () => W.T; Math.random = () => { W.seed = (Math.imul(W.seed, 1664525) + 1013904223) >>> 0; return W.seed / 4294967296; };
  const rr = GL.renderer.render; GL.renderer.render = () => {};
  // (the scene's clock, each item's time shown and the page pane's last build from the fixed clock: they were real times)
  try { HOST.renderer.setAnimationLoop(null); lastNow = 0; STU.t0 = W.T; X.drawn = 0; for (const it of STU.items.values()) if (typeof it.shownAt === 'number') it.shownAt = W.T; for (let i = 0; i < 30; i++) { W.T += 1000 / 60; frame(W.T, null); } } finally { GL.renderer.render = rr; performance.now = pn0; Math.random = mr0; }
  return 1; })()`;
const flat = (o, pre, acc) => { if (o && typeof o === 'object') { const ks = Object.keys(o); if (!ks.length) acc[pre] = Array.isArray(o) ? '[]' : '{}'; for (const k of ks) flat(o[k], pre + '.' + k, acc); } else acc[pre] = o; return acc; };
let browser = null;
async function record(dir, modes) {
  const s = await serve(dir), errs = [], out = {}, nowrap = new Set(), t0 = Date.now(), cl = { n: 0, w: 0, h: 0, bad: [] };
  try {
    for (const mode of modes) {
      // (a context of its own for each mode: with both in one, the xr page's draft of the scene, kept in localStorage on a
      // real-time delay, reached the panels page in some runs and not in others)
      const ctx = await browser.newContext({ viewport: { width: 960, height: 600 }, serviceWorkers: 'block' });
      await ctx.addInitScript(S => { try { for (const [k, v] of Object.entries(S)) localStorage.setItem(k, v); } catch (e) { /* none */ } let s = 987654321; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }, SETTINGS);
      const p = await ctx.newPage();
      p.on('pageerror', e => errs.push(mode + ': ' + (e.stack || e.message).split('\n')[0]));
      if (process.env.SAME_TRACE) { await p.addInitScript(() => { window.__sameTrace = 1; }); p.on('console', m => { if (/^\(same: /.test(m.text())) console.error(m.text()); }); }
      p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(mode + ': console: ' + m.text().slice(0, 160)); });
      await p.goto(`http://127.0.0.1:${s.address().port}/index.html?nosw${HASH}`);
      await p.waitForFunction(() => typeof HOST === 'object' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.peek && HOST.cur.peek('LOAD.done'), null, { timeout: 120000 });
      await p.waitForFunction(() => HOST.cur.peek('STUDIO.ready()'), null, { timeout: 120000, polling: 100 });
      await new Promise(res => setTimeout(res, 1500));
      await p.evaluate(src => HOST.cur.peek(src), PREP);
      const blocks = [['setup', SETUP]].concat(mode === 'xr' ? XR_BLOCKS : PANEL_BLOCKS);
      for (const [name, blk, o] of blocks) {
        const O = Object.assign({ exact: EXACT, moved: MOVED, logged: LOGGED }, o || {});
        const src = `(${LIB.toString()})(async H => { await (${BASE.toString()})(H); ${mode === 'xr' ? `await (${XRH.toString()})(H);` : `await (${PH.toString()})(H);`} await (${blk.toString()})(H); }, ${JSON.stringify(O)})`;
        let res, hung = false;
        if (process.env.SAME_TRACE) console.error(`(${mode} ${name} at ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
        // (a block that does not end in BLOCK_MS, a moment waiting for ever or a loop: the moments it finished kept, the
        // block recorded as thrown with the moment it was in, and the rest of this copy's blocks not run)
        let timer;
        const late = new Promise((_, no) => { timer = setTimeout(() => no(new Error('timed out')), BLOCK_MS); });
        try { res = JSON.parse(await Promise.race([p.evaluate(src => HOST.cur.peek(src), src), late])); clearTimeout(timer); }
        catch (e) {
          clearTimeout(timer);
          const msg = String(e.message || e).split('\n')[0].slice(0, 200);
          hung = msg === 'timed out';
          let part = null;
          if (hung) part = await Promise.race([p.evaluate(() => JSON.stringify({ out: window.__sameOut || {}, at: window.__sameAt || '' })).then(JSON.parse), new Promise(r => setTimeout(() => r(null), 5000))]).catch(() => null);
          if (part) for (const [k, v] of Object.entries(part.out)) out[mode + ':' + k] = v;
          out[mode + ':' + name + ':BLOCK'] = { thrown: hung ? `timed out after ${BLOCK_MS / 1000} s${part ? ' in ' + part.at : ' (the page did not answer)'}` : msg };
          if (hung) { errs.push(mode + `: the ${name} block timed out; the blocks after it not run`); break; }
          continue;
        }
        for (const [k, v] of Object.entries(res.out)) out[mode + ':' + (name === 'setup' ? 'setup' : k)] = v;
        for (const n of res.nowrap) nowrap.add(n);
        if (res.cl) { cl.n += res.cl.n; if (res.cl.w * res.cl.h > cl.w * cl.h) { cl.w = res.cl.w; cl.h = res.cl.h; } cl.bad.push(...res.cl.bad.map(b => mode + ' ' + name + ' ' + b)); }
      }
      await Promise.race([p.close(), new Promise(r => setTimeout(r, 5000))]);
      await Promise.race([ctx.close(), new Promise(r => setTimeout(r, 5000))]);
    }
  } finally { s.close(); }
  return { out, nowrap: [...nowrap].sort(), errs, ms: Date.now() - t0, cl };
}
const near = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= TOL * Math.max(1, Math.abs(a)) : a === b);
const noise = k => NOISE.find(([re]) => new RegExp(re).test(k));
const t00 = Date.now();
const MODES = MODE === 'all' ? ['xr', 'panels'] : [MODE];
console.log(`studio same: ${A} against ${B}; ${MODES.join(' and ')}; the test scene, a fixed clock and a seeded Math.random; ${EXACT ? 'exact (within 1e-9)' : 'rounded to 4 places (within 2e-3)'}`);
for (const [re, why] of NOISE) console.log(`   left out: /${re}/ (${why})`);
for (const [re, why] of EXPECT) console.log(`   may throw in the first copy: /${re}/ (${why})`);
for (const [re, why] of CNT_OK) console.log(`   a count of calls that may differ: /${re}/ (${why})`);
for (const [re, why] of ONE_SIDE) console.log(`   may be in one copy only: /${re}/ (${why})`);
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let rA, rB;
try {
  if (AGAINST) { const j = JSON.parse(fs.readFileSync(AGAINST, 'utf8')); rA = Object.assign({ ms: 0, errs: [], nowrap: [] }, j.before); console.log(`   the first copy read from ${AGAINST}`); }
  else rA = await record(A, MODES);
  rB = await record(B, MODES);
} finally { await browser.close(); }
let bad = 0;
const unexpected = Object.entries(rA.out).filter(([k, v]) => v.thrown && !EXPECT.some(([re]) => new RegExp(re).test(k)));
const fA = {}, fB = {};
for (const [k, v] of Object.entries(rA.out)) flat(v, k, fA);
for (const [k, v] of Object.entries(rB.out)) flat(v, k, fB);
const mA = Object.keys(rA.out).length, mB = Object.keys(rB.out).length;
console.log(`moments: ${mA} in the first copy, ${mB} in the second; values: ${Object.keys(fA).length} and ${Object.keys(fB).length}; ${(rA.ms / 1000).toFixed(1)} s and ${(rB.ms / 1000).toFixed(1)} s`);
const thrownB = Object.entries(rB.out).filter(([, v]) => v.thrown).map(([k, v]) => k + ': ' + v.thrown);
const thrownA = Object.entries(rA.out).filter(([, v]) => v.thrown).map(([k, v]) => k + ': ' + v.thrown);
if (thrownA.length) console.log(`thrown in the first copy (${thrownA.length}):\n   ` + thrownA.join('\n   '));
if (thrownB.length && thrownB.join() !== thrownA.join()) console.log(`thrown in the second copy (${thrownB.length}):\n   ` + thrownB.join('\n   '));
const diff = [], left = new Set(), oneUsed = new Set();
for (const k of new Set([...Object.keys(fA), ...Object.keys(fB)])) {
  if (near(fA[k], fB[k])) continue;
  const nz = noise(k);
  if (nz) { left.add(nz[0]); continue; }
  const os = (fA[k] === undefined) !== (fB[k] === undefined) && ONE_SIDE.find(([re]) => new RegExp(re).test(k));
  if (os) { oneUsed.add(os[0]); continue; }
  diff.push(k);
}
// by moment, and by what differs (the state, the log, the counts of calls)
const byM = new Map();
for (const k of diff) { const m = k.split('.')[0]; if (!byM.has(m)) byM.set(m, []); byM.get(m).push(k); }
const cntOnly = [...byM.entries()].filter(([, ks]) => ks.every(k => /\.cnt\./.test(k))).map(([m]) => m);
const real = [...byM.keys()].filter(m => !cntOnly.includes(m));
// (review, 5 December 2026) a count of calls that differs fails the run too, unless CNT_OK names it: the counts are the
// only trace of some calls (xrIdle's panelTick behind the cards was one), and a count a shared part may rightly change
// is listed there with its reason
const cntBad = diff.filter(k => /\.cnt\./.test(k) && !CNT_OK.some(([re]) => new RegExp(re).test(k)));
const cntUsed = new Set(diff.filter(k => /\.cnt\./.test(k)).map(k => (CNT_OK.find(([re]) => new RegExp(re).test(k)) || [])[0]).filter(Boolean));
console.log(`differ: ${real.length} moments (${diff.filter(k => !/\.cnt\./.test(k)).length} values)${cntOnly.length ? `; ${cntOnly.length} more where only the counts of calls differ` : ''}${cntBad.length ? `; ${cntBad.length} counts of calls differ that CNT_OK does not name` : ''}`);
for (const m of real.slice(0, 60)) { const ks = byM.get(m).filter(k => !/\.cnt\./.test(k)); console.log(`   ${m}: ${ks.length} values, ${ks.slice(0, 3).map(k => k.slice(m.length + 1) + ' ' + String(JSON.stringify(fA[k])).slice(0, 80) + ' -> ' + String(JSON.stringify(fB[k])).slice(0, 80)).join('; ')}`); }
for (const m of cntOnly.slice(0, 30)) { const ks = byM.get(m); console.log(`   (counts) ${m}: ${ks.slice(0, 4).map(k => k.slice(m.length + 5) + ' ' + fA[k] + ' -> ' + fB[k]).join('; ')}`); }
if (rA.nowrap.length || rB.nowrap.length) console.log(`not counted (not rebindable): ${[...new Set([...rA.nowrap, ...rB.nowrap])].join(', ')}`);
if (rA.errs.length) console.log(`page errors in the first copy: ${rA.errs.slice(0, 8).join(' | ')}`);
if (rB.errs.length) console.log(`page errors in the second copy: ${rB.errs.slice(0, 8).join(' | ')}`);
// (T4) what reached compileLate in each copy (not compared: printed), and a texture past a label's or a panel's size fails
for (const [n, rr] of [['first', rA], ['second', rB]]) { const c = rr.cl || { n: 0, w: 0, h: 0, bad: [] }; console.log(`compileLate in the ${n} copy: ${c.n} calls, the largest texture ${c.w} x ${c.h}${c.bad.length ? `; PAST THE CAP (only a label's sprite or sign; a texture a label's, 64 tall, 8192 wide, or a panel's own): ${c.bad.slice(0, 6).join(' | ')}` : ''}`); }
if ((rB.cl && rB.cl.bad.length) || (rA.cl && rA.cl.bad.length)) { console.log('COMPILELATE: something other than a label\'s sprite or sign, or a texture larger than a label\'s or a panel\'s, reached compileLate'); bad++; }
if (unexpected.length) { console.log(`UNEXPECTED: ${unexpected.length} moments threw in the first copy`); bad++; }
if (real.length) bad++;
if (cntBad.length) { console.log(`COUNTS: ${cntBad.length} counts of calls differ (in ${new Set(cntBad.map(k => k.split('.')[0])).size} moments) that CNT_OK does not name`); bad++; }
// (an error only the second copy shows fails the run)
const newErrs = rB.errs.filter(e => !rA.errs.includes(e));
if (newErrs.length) { console.log(`NEW: ${newErrs.length} page errors only in the second copy`); bad++; }
if (OUT) { fs.mkdirSync(OUT, { recursive: true }); for (const mode of MODES) { const pick = r => ({ out: Object.fromEntries(Object.entries(r.out).filter(([k]) => k.startsWith(mode + ':'))), nowrap: r.nowrap, errs: r.errs.filter(e => e.startsWith(mode + ':')) }); fs.writeFileSync(path.join(OUT, `studio-${mode}.json`), JSON.stringify({ before: pick(rA), after: pick(rB) })); } }
console.log(`studio same: ${bad ? 'DIFFERS' : 'the same'} (${real.length} moments differ${cntBad.length ? `, ${cntBad.length} counts of calls` : ''}${left.size ? `, ${left.size} noise patterns used` : ''}${cntUsed.size ? `, ${cntUsed.size} CNT_OK patterns used` : ''}${oneUsed.size ? `, ${oneUsed.size} ONE_SIDE patterns used` : ''}) in ${((Date.now() - t00) / 1000).toFixed(1)} s`);
process.exit(bad ? 1 : 0);
