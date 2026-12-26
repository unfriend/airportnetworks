// What a story fills, states and hears (tools/packages/SPEC.md, "What a story fills, states and hears"; the independence
// plan, slice S1): for the headset code (e5_xr), the panel code (e6_panels) and, since 25 December 2026, the scene (e2_scene)
// and the app (e7_app: the frame, the load), which names each built story still declares itself where a shared part declares
// the same name and the story does not take that part by //#use (it replaces the part, and a change to the part does not
// reach it), and whether that is meant:
// - HOOKS: the names a story fills in by design (the shared part is the default, a story's own declaration its version);
// - TODO: story:name pairs still to be shared, a baseline that only shrinks (a pair in TODO is to-do even when the name
//   is in HOOKS: that story's version does more than the hook means);
// - OWN: story:name pairs that stay the story's own, each with its reason (the owner's list; later slices add to it); in the
//   area e1_head story:part, a part whose work a file of the story's sets does itself (its text is no part's, so no
//   declaration here shows it: the list alone knows);
// - NEW: anything else, a warning (a replacement nobody listed): a new story needs no line in any list here.
// ownCopies(): the other way round, for a change to the parts: which stories keep their own copy of a part that changed, in
// every area; tools/engine/reach.mjs and, after its builds, tools/engine/all.mjs name them.
// And STATED: the names a story may state (a value or a function) that a shared part reads. The rule (binding): a shared
// part reads a stated name only with `typeof <name>` on the same line, its default inline (`typeof XR_NEAREST ===
// 'number' ? XR_NEAREST : ...`), because assemble() pastes only the parts a story names (an older story's text meets a
// newer engine.js, and a default kept as a part of its own would be missing there) and an unset const read without
// typeof throws. A stated function is a `function` declaration (hoisted); a stated value a top-level const no part reads
// at top level. VARIANT_NEEDS: a variant part (name~3) that needs names the story declares, its contract (later slices).
// usage: node tools/engine/hooks.mjs [key ...] [--check] [--root <dir>]
//   prints, per story and area, the replaced names as hook, todo, own and NEW;
//   --check exits 1 when a TODO or OWN pair is no longer replaced (take it out of the list: the list only shrinks) or a
//   line of a part in tools/engine/e*.js uses a STATED name without typeof on that line (and does not declare it); NEW is
//   only a warning; and (S2) when a story takes a variant of VARIANT_NEEDS without declaring a name it needs.
//   tools/engine/all.mjs --check runs it; tools/packages/check.mjs prints a package's list as a note.
// exports: decls, norm, replaces, ownCopies, unguarded, needsMissing, table, HOOKS, STATED, TODO, OWN, VARIANT_NEEDS, AREAS
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { engineFile, hasEngine, DEFAULTABLE } from './groups.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
// a story's engine file of an area as its build reads it (P1-3, tools/engine/groups.mjs): its own or the default of the
// checkout (root's tools/engine/defaults/), its //#use @group lines resolved (by this checkout's groups), an //#extend
// file's default and own lines together (F2); null for none. Deliberately without the row parts the build adds
// (story.mjs storyFiles, which reads this checkout's defaults only, and imports this file): the build adds a part only
// where the story declares none of its names (else the program would declare one twice and no build passes), and none of
// those parts is in VARIANT_NEEDS, so replaces() and needsMissing() read the same with them or without
const storyFile = (root, key, a) => {
  const src = path.join(root, 'packages', key, 'src'), defaults = path.join(root, 'tools', 'engine', 'defaults');
  return fs.existsSync(path.join(src, 'engine')) && hasEngine(src, a, defaults) ? engineFile(src, a, defaults) : null;
};
const storyText = (root, key, a) => { const f = storyFile(root, key, a); return f && f.text; };
// the names the parts on a text's //#use lines declare (any variant of a part counts as taking its names)
const taken = (P, text) => {
  const used = new Set();
  for (const m of text.matchAll(/^\/\/#use (.+)$/gm)) for (const n of m[1].trim().split(/\s+/)) if (P.has(n)) for (const d of decls(P.get(n))) d.names.forEach(s => used.add(s));
  return used;
};
export const AREAS = ['e2_scene', 'e5_xr', 'e6_panels', 'e7_app'];

// the names a story fills in by design, with what each means
export const HOOKS = {
  e2_scene: {
    FRAME: 'the sets that stand in another set\'s frame ({ <set>: <the other> }; the part: { SETS })',
    STRIP_FIT: 'how much of the strip over the panel a scene must fit on a narrow screen held sideways (resize; the part: 0.9)',
    sceneJoin: 'what joins the sets once all are built (a load step; the part: nothing)',
    narrowK: 'how much further back a view stands on a phone held upright (applyCamera; the part: GL.nf)',
  },
  e5_xr: {
    xrPlaceLife: 'places the scene life size round you and says true (the shared xrPlace then returns); false: it floats in front of you',
    xrCap: 'the scene\'s scale from the one the view asks (a story that keeps its scene clear of your head caps it: xrCap~2)',
    xrLifeHome: 'a life-size story\'s scene back to its home place (a new wearer, Recenter)',
    xrLabelH: 'how high a label stands over its point in the headset',
    pickRay: 'what the ray picks in the scene (the story\'s pickable things, nearest first)',
    xrSceneHit: 'what the controller\'s ray hits in the scene (a hover object: kind, point, the story\'s fields; (S4) dist: the ray\'s length where it is not the distance to point, hk: a tick key as the ray comes onto it)',
    xrGrabScene: 'the grip on the scene: what a story does instead of carrying it, true when it took it',
    xrCarryScene: 'the scene while carried (a story that moves something else with the hand)',
    xrSticks: 'the thumbsticks in explore mode (spin and zoom by default)',
    xrTip: 'the tip shown at what the ray points at',
    xrPosed: 'after the controllers are posed each frame (a story\'s own per-frame headset work)',
    xrPointed: 'after the ray has found what it points at each frame',
    xrMinD: 'how close the headset may zoom (else XR_NEAREST, else the scene\'s closest view, at most 0.9)',
    xrStars: 'the stars in the headset and back on the page (xrStars~2: none, a sky or room of the story\'s own; ~3: only in VR, hidden on the page, the tutorial; ~4: no stars at all, robots)',
    // (slice P1-8, step 15: the search parts)
    xrPickSuggestion: 'a suggestion pressed on the headset\'s keyboard (the part: the keyboard closes, #q shows its name, the story\'s searchPick(i, text); endo, lbi and nmd select their gene or protein, lbi fills a route\'s end while routing)',
  },
  e6_panels: {
    drawScenesPane: 'the panel\'s Scenes tab (the story\'s scene cards)',
    drawExplorePane: 'the panel in explore mode (the story\'s own controls)',
    drawFootX: 'the footer\'s extra buttons in explore mode',
    numRow: 'one row of numbers in a pane',
    xrHint: 'the panel\'s hint line under the controls',
    // (slice P1-7, step 13: the parts sigMainX and drawTabPane are the defaults from XDEF and PANES; every story before it
    // writes its own, which stays its version)
    sigMainX: 'explore mode\'s part of the main panel\'s signature (the part: the tab, the scene, the controls, XDEF\'s fields and sigMainXS())',
    drawTabPane: 'explore mode\'s pane for each tab (the part: the tab\'s rows in PANES, drawPane)',
    // (7 December 2026, the provable clean-ups: the one-line settings with the value most stories held are parts; a story
    // with another value states its own, as before)
    sigMainS: 'the story\'s own part of the main panel\'s signature (the part: \'\', nothing beyond the chapter and its lines)',
    XR_HERE: 'the station\'s story for the slideshow, the sound effects and shared rooms (the part: KEY, story.json\'s; the older stories write their key)',
    XR_TITLE: 'the main panel\'s title where the story states no xrTitle() (the part: story.json\'s title, else KEY)',
    XR_STEP_LINES: 'a story point\'s lines at most on the headset\'s panel, with XR_STEP_COL (the part: 4)',
    XR_STEP_COL: 'the colour of a story point without its own (the part, with XR_STEP_LINES: amber)',
    FLOW_BOLD: 'flow\'s chips each measured in its own font (the part: true; the muscle story false)',
  },
};
// (25 December 2026: the app's)
Object.assign(HOOKS, { e7_app: {
  narrationFile: 'where the story\'s recording is (the part: audio/narration.mp3)',
  frameLife: 'a life-size view on the page, which stands neither further back nor shifted (frame; the part: false)',
  frameLow: 'more of explore mode\'s view eased, a function (vn, ke) (frame; the part: nothing, or LOW)',
  frameFloor: 'the story\'s own floor hidden in passthrough, a function (S) (frame; the part: nothing)',
  sfxPos: 'where a sound effect sounds, a place in the scene (the part: a set\'s anchor)',
} });
// the names a story may state that a shared part reads (always with typeof on the same line)
export const STATED = {
  XR_NEAREST: 'a number, the view\'s distance (orbit.cur[2]): xrMinD gives it, the sticks and Zoom stop there, xrPlace places explore mode no nearer',
  XR_FARTHEST: 'a number, the same units: the sticks and Zoom stop there (unstated: 40)',
  XR_DRAG_LAT: 'a flag: the scene is a globe, dragGlobe turns east-west over max(0.3, cos(latitude))',
  // (S2: picking and the nearest view)
  XR_PICK_SET: 'a set key: where xrTip hangs the tip, xrBallHit marks a pick and xrTip~3 and xrSceneHit~2 look a pick up (unstated: X.scene; cdk5 \'net\', lbi \'int\', nmd \'tower\')',
  XR_MIN_SET: 'a set key: whose views xrMinD takes the closest of (unstated: X.scene\'s; cdk5 \'net\': its X.scene names a layout)',
  XR_MIN_SKIP: 'a view name xrMinD leaves out (unstated: none; cdk5 \'inside\', standing inside the map)',
  xrMinNear: 'a function: the story\'s own nearest distance now, 0 for none: xrMinD gives it first (endo, nmd, pet: 5 cm while life size)',
  // (S3: scene moments by kind: functions the shared xrPressScene, xrDrag and xrReleaseScene call by name, each testing the
  // story's own kind; stated, not hooks: no part declares a default, the shared lines are the default)
  xrPressOwn: 'a function (c, h): a press on a hover of the story\'s own kind, true when it took it (xrPressScene then starts no globe drag; dive\'s ladder, pass\'s sea; flock\'s falcon, robots\' crumbs and the tutorial\'s signal, true to every press)',
  xrDragOwn: 'a function (c): each frame while a press that is not a globe\'s is held, a panel\'s too (xrDrag; dive\'s ladder, pass\'s shark)',
  xrReleaseOwn: 'a function (c, p): a press let go, true when it was the story\'s own (xrReleaseScene then does nothing more; dive\'s ladder, pass\'s sea)',
  xrClick: 'a function (c, p): a globe press let go unmoved, in place of the pick\'s click (xrReleaseScene; lbi\'s protein and nmd\'s gene, by index)',
  // (S4: the live rooms point with the shared xrPoint; stated, not a hook: no part declares a default, the shared lines are
  // the default. The hit's own fields dist and hk, which xrPoint reads in place of its ray length and beside its panel
  // tick key, are fields of what the story's xrSceneHit returns, not names)
  xrDot: 'a function (c, hit): the dot at the ray\'s end drawn the story\'s way (its place already set), true when it drew it (xrPoint then leaves it; robots\' dot lies on the floor)',
  // (S5: the panels' hint and footer; read on a redraw (XR_CARRY, xrWhole on a press) or each time panelTick looks at the
  // footer (sigFootS, sigFootX: every 60 ms at most), placed so that each story's signature stays the string it was)
  XR_CARRY: 'a string: what the grip carries in the hint under the story (xrHint; unstated: \'the scene\'; airports \'the globe\', proteins and spatial \'the cell\')',
  sigFootS: 'a function: the story\'s term in the footer\'s story signature, straight after its \'s\' (sigFoot; unstated: none; pass its language)',
  sigFootX: 'a function: the footer\'s explore signature after its \'x\', in place of X.turn (sigFoot; airports and proteins colour, pillars and lines, spatial colour, cell and lines, cdk5 turn and inside, pass language, turn and scene, the tutorial its practice running and its mark)',
  xrWhole: 'a function: the footer\'s Whole scene button (drawFootX; unstated: flyTo(view(X.scene, \'default\')); cdk5 leaves standing inside and flies to its map\'s view, lbi clears its side view first)',
  // (S5, builder B: the main panel, the tabs and the story pane; each read on a redraw only)
  xrTitle: 'a function: the story\'s name at the top of the main panel (drawMain; unstated: XR_TITLE; pass its title in its language)',
  drawMainFoot: 'a function (ctx, P, story): the main panel\'s foot under the story\'s pane or explore mode\'s, the Stories cards excepted (drawMain; unstated: under the story a line and the hint, in explore nothing; dive its surface buttons beside the hint, pass its hint and the language switch)',
  XR_TABS: 'an object of optional fields: px the tabs\' font size (24), inset the underline\'s inset (10), gap from the tabs to the pane (88), foot the room under the pane (34), name(n) a tab\'s label (the name in TABS) (drawExplorePane; lbi px 26, inset 12, gap 92; pass name T, foot 108)',
  storyElDrawn: 'a function (P, el, b): told after each element of the story pane with its band of rows (drawStoryPane; robots notes a line with live numbers, liveBlock)',
  drawStoryEnd: 'a function (ctx, P, x, y, W): drawn under the story pane\'s last element at y (drawStoryPane; robots its room setup)',
  // (S6, builder B: placing; read by xrPlace every frame in a headset and by xrStandIn while the scene stands inside)
  xrSize: 'a function (d): the scene\'s scale for the view\'s distance d, before XR.size (xrPlace; unstated: XR.baseR x clamp((3.6 / d)^0.85, 0.12, 10); cdk5 its map\'s law, XR_UNIT in the story, in explore x clamp((d0 / d)^0.6, 0.3, 6))',
  xrHitR: 'a function (d): the ray\'s ball round the target, in scene units (xrPlace; unstated: 1.15 d / 3.6; cdk5 its map\'s reach, xrBound)',
  xrStand: 'a function (dt): brings the weight of standing inside, XR.inW (0..1), up to date and gives the inside view to stand in, or false (xrPlace, last; xrStandIn then blends the pose; take the part xrStandIn with it; cdk5 its map, whose weight its frame keeps, the exposome its cloud)',
  XR_IN: 'a number: metres a scene unit while standing inside (xrStandIn; unstated: 1.25; cdk5 and the exposome 1.25)',
  // (E2b: the studio, which takes the shared session parts; no story states these, the shared lines are the default)
  xrRecenterRoom: 'a function: Recenter at a placing station, before the room\'s recenter (xrRecenterAsk; unstated: nothing; the studio its stick walk back)',
  xrDragEnd: 'a function (r): a drag on the panel let go, its region given (xrRelease; unstated: nothing; the studio its colour picker\'s end, r.end)',
  xrFloor: 'a function (session): once the session is set (xrStart) or taken over (xrAdopt) (unstated: nothing; the studio asks for the session\'s local floor)',
  xrFontsIn: 'a function: the fonts are in, after XR.fontOK is set and the text memo cleared (xrEnterScene; unstated: nothing; v289: the studio\'s, which cleared TXW, went: xrEnterScene clears it)',
  xrFreshHome: 'a function: a new wearer, in place of xrLifeHome (xrFreshStart; unstated: xrLifeHome(); the studio xrLost, its walk kept)',
  // (T4, v290: the studio's labels on the shared label parts; no story states these, the shared lines are the default)
  labelPool: 'a function (L, cv, ctx, w, H): a label of a pool (L.pool) drawn again in place: its canvas made wider or cleared as far as it was used, before labelPaint draws its plate (labelPaint; unstated, or no L.pool: a redraw clears the whole canvas, or gives false when the words no longer fit; the studio its hover\'s and selection\'s labels, LBLX)',
  pC: 'a function (k, n): a count in the taker\'s profile (dropSprite counts \'labels: dropped\'; unstated: none; the studio its PRF counts)',
  // (T3, v291: one panelTick for the stories, the home and the studio; no story states these, the shared lines are the default)
  PANEL_SIG_FIRST: 'a flag: panelTick builds the look every tick and counts its 60 ms from the last paint (a light comes in the frame it is pointed at while the card is idle; unstated: the throttle first, v236; the studio 1)',
  HOVER_PATCH: 'a number, the default of the bench switch engine.hover: 1 paints and sends only the buttons pointed at before and now (panelHover; unstated: 0, a whole paint; the studio 1)',
  HOVER_OWN: 'a flag: with the hover patch on, each rectangle is painted on a canvas of its own and put on the card (panelHover, v136; unstated: the card painted whole and only the rectangles sent, exactly a whole paint; the studio 1)',
  FADE_WHOLE: 'a flag: a text fade alone is painted whole, its rows sent to the card\'s edges (panelTick, panelFade; unstated: painted clipped to its rows, 26 rows clear of the corners)',
  panelHoverOK: 'a function (P): false where a panel\'s look depends on something its signature does not hold, so a change of what is pointed at paints it whole (panelTick; unstated: true)',
  barsTick: 'a function (P, now): a panel\'s timeline bars drawn again on their own strips while its look is unchanged (panelTick, where P.bars has some; unstated: none; the studio\'s)',
  pickersTick: 'a function (P, now): a panel\'s colour picker drawn again on its own while its look is unchanged (panelTick, where P.pickers has some; unstated: none; the studio\'s)',
  PRF: 'an object: the taker\'s profile, PRF.on (panelTick\'s paint ms; unstated: none; the studio\'s)',
  xrModeBtn: 'a function (story): the main panel\'s mode button as [its words, its width] (drawMain; unstated: Explore now or Replay story, 186; the studio Intro, 110, or To the scene, 186)',
  // (slice P1-7, step 13: the state and the panes described once; COLLAB_V read when the room reads or applies the state,
  // sigMainXS each time panelTick looks)
  COLLAB_V: 'a whole number, the shape of the story\'s shared state: collabState sends it as v and collabApply ignores a state of another v (the parts; unstated: no v, as soil and qubits)',
  sigMainXS: 'a function: an array of terms the explore panes show beyond the tab, the scene, the controls and XDEF\'s fields, after them in the signature (sigMainX; unstated: none; soil gives [XR.on])',
  // (slice P1-8, step 15: the search parts; read on a redraw (KBD) or as a query is typed (searchSkip))
  KBD: 'an object of optional fields for the headset\'s keyboard: hint, noun, tip, row { x, px, cut, note }, digits, space, pair { test, say, label, go } (drawKeyboard; unstated: the defaults there; endo, lbi and nmd state theirs)',
  SEARCH_KEY: 'a key (ev.key): in explore mode it brings up the page\'s search box, its tab first (initKeys; unstated: none; airports \'/\')',
  searchSkip: 'a pattern: a query it matches shows no suggestions on the page (attachSuggest; unstated: none; lbi\'s routes, "TP53 to BRCA1")',
  // (F3, 8 December 2026: the standard story and explore mode, @story-std, @story-end and @explore-std; each a function of
  // the story's own, read when called)
  exploreMore: 'a function (tg, c): explore mode\'s targets after the scene\'s set gave its own, changed in place (exploreTargets, every frame; unstated: none; an XDEF field carried into a set\'s param)',
  tabPicked: 'a function (k): a tab picked by hand, after it is shown (pickTab; unstated: nothing; airports the look the tab talks about)',
  storyVals: 'a function: the values the timeline\'s data names as "$name" ({ L1 } for "$L1"), once as the story builds (storyRun; unstated: none)',
  // (25 December 2026: the openings in the engine's frame and init, tools/engine/SPEC.md, "The openings in frame and init":
  // one meaning each, for any story; what only one story needs goes into one of these, not into a name of its own)
  frameView: 'a function (v, dt, xr): the view this frame is drawn from, given the story\'s camera or explore mode\'s orbit, which it never writes (frame; unstated: that view; the exposome\'s remake turns a flat sheet in a headset, the soil\'s sets the camera at rest while the world turns)',
  frameSets: 'a function (at, S, t, dt, xr): the story\'s own work round the sets\' update, called twice a frame: at \'before\' it (S may still be changed) and \'after\' it, every set in its place, before explore mode\'s asked steps and the headset\'s panels (frame; unstated: nothing)',
  frameDraw: 'a function (S, t, dt, xr): the frame\'s picture drawn the story\'s way, its light set and on the page a lens; true when it drew the picture (frame; unstated or not true: GL.renderer.render; a headset is always drawn straight, whatever it says)',
  loadMore: 'a function (at, label, k): more load steps, an array as LOAD.steps holds them, or nothing: at \'set\', straight after set k\'s programs are compiled (label: that set\'s), at \'scenes\', before the story is written (init, once for each as the load begins; unstated: none)',
  // (25 December 2026: the film layer's load, tools/engine/SPEC.md, "The film layer")
  loadAlso: 'a function (at, ms): the story\'s own work at five places of the film\'s load: at \'files\', the data files just asked for (true: enough for this turn), \'light\', while the load waits for the light, with ms to spare, \'labels\', the labels made, \'explore\', explore mode made, \'gone\', the story left before or after its load (loadFilm; unstated: nothing)',
  TWIN_JOBS: 'a list of lists of sets, [[\'fx\'], [\'net\', \'mac\'], ...]: what each twin works out in a headset, the most wanted first (loadFilm; unstated: the light, then every set that says SETS.<name>.heavy, one a twin)',
  lookMore: 'a function (o, xr): changes what the frame tells the story\'s light, once a frame before it is mixed: o as FX.frame takes it, back (how much further off than the view was made for one stands) among it (lookFrame, the part LOOK; unstated: nothing)',
  panelSays: 'a function: { amber, values, head }, which lines of the panel stand out, the numbers in their words, HTML before the first line (storyHTML, the panel from the script\'s lines; unstated: none)',
  labelEnd: 'a function: px, where something stands at the window\'s right that no label on the page may lie over; such a label stands to the left of its point (placeLabels; unstated: nothing there; the film layer\'s part labelEnd: the ladder of sizes)',
  DATA_FILES: 'a list of names: the files data/<name>.bin in the order they are asked for (loadFilm; unstated: every one the package\'s index names)',
  PAGECARD: 'an object, const PAGECARD = pageCard({ back, ... }) in engine/e2_scene.js: the film\'s page card (init: look(); frame: fit(t, xr); applyTheme: back; unstated: the shell\'s own card and colours)',
  storyTimed: 'a function: the story\'s own timed changes, worked out from the data rather than placed (storyRun, tlRun\'s code: run again when a copy builds a timeline of its own; unstated: none)',
};
// the replacements still to share: the baseline after slice S1 (tools/engine/hooks.mjs --check fails on a pair no longer
// replaced: take it out, the list only shrinks). Corrected against the tree after S0 and v282 (lbi in the form): the
// plan's list plus pass:_xs and tutorial:_xo, scratch vectors of their own whose names the label sampler's part (_xsm)
// declares too (neither story takes it); cdk5's xrCap is its own cap (v282), dive's and zoom's xrCap fill the hook. S4:
// flock's, robots' and the tutorial's xrPoint shared (each fills xrSceneHit; robots states xrDot), the tutorial's
// scratch vector renamed _xgo in its fill-in. S5 (builder A): the hint and the footer shared (airports, proteins and
// spatial state XR_CARRY and sigFootX; cdk5 sigFootX and xrWhole; lbi xrWhole; pass sigFootS and sigFootX; the tutorial
// sigFootX). S5 (builder B): the main panel, the tabs and the story pane shared (dive states drawMainFoot, pass xrTitle,
// drawMainFoot and XR_TABS, lbi XR_TABS with its own pickTab, robots storyElDrawn and drawStoryEnd); pass's scratch vector
// renamed _xfs in its own text. S6 (builder A, step K): cdk5's own cap gone (the owner, 5 December 2026: no limit near
// the head, as in the other stories), so cdk5:xrCap is no longer replaced. S6 (builder B): cdk5's and the exposome's
// placing shared (the engine's xrPlace and xrStandIn; cdk5 states xrSize, xrHitR, xrStand and XR_IN, the exposome xrStand
// and XR_IN): the list is empty, every story's headset and panel code is the shared parts and the hooks it fills
export const TODO = {
  e5_xr: [],
  // (slice P1-8, step 15: the search parts; airports takes the shared keyboard since step 18, its KBD stated; proteins and
  // spatial since plan row PL, 16 December 2026, theirs stated with their searchItem)
  e6_panels: [],
  e2_scene: [],
  e7_app: [],
};
// the replacements that stay a story's own: { area: { 'story:name': 'reason' } } (later slices add them)
// (25 December 2026, the film layer: the two stories with a load of their own)
const OVARY_LOAD = 'its load is another design (sets/calm.js): one program asked for at a time, a file reader that answers questions (AWAY.clerk), its scenes drawn with their own buffers';
const DIVE_LOAD = 'its load is the one the film layer\'s and the living ovary\'s grew out of, with its own order of programs and levels: not taken over yet';
const SOIL_LIGHT = 'its light is a sky with a sun, which every hour and scale of its one world shares, not a studio\'s picture: its own mesh (crumbs of earth, half precision), moods and frame in sets/look.js, on fxMakers and FXMELT';
const OLD_LIGHT = 'its light is of before the film layer (LOOK by moods of its own, the frame\'s share of it in lookFrame): not taken over';
export const OWN = { e1_head: { 'soil3d:fxLight': SOIL_LIGHT }, e2_scene: { 'ovary3d:lookStage': OLD_LIGHT,
  ...Object.fromEntries(['cdk5live', 'endo3d', 'micro3d', 'mutation3d', 'ovary3d', 'pass3d', 'pet3d', 'ppicell3d', 'qubits3d', 'topo3d'].flatMap(k => ['LOOK', 'lookFrame'].map(n => [k + ':' + n, OLD_LIGHT]))) }, e5_xr: {}, e6_panels: {}, e7_app: { 'ovary3d:init': OVARY_LOAD,
  ...Object.fromEntries(['loadPaced', 'loadBeat', 'loadNext', 'loadStep', 'loadSay', 'sendFind', 'sendAsk', 'sendDraw', 'sendPicture', 'init'].map(n => ['dive3:' + n, DIVE_LOAD])) } };
// a variant part's contract: { 'area:part': ['name the story must declare', ...] }; --check fails on a story that takes the
// variant (//#use) and does not declare each name at the top of that area's text
export const VARIANT_NEEDS = {
  // (S2) the index pickers (lbi, nmd): pickRay(o, d) an index (-1 for none), xrPickAt(i) where pick i is drawn in its set's
  // frame, xrTipText(i) the tip's lines (or null)
  'e5_xr:xrSceneHit~2': ['pickRay', 'xrPickAt'],
  'e5_xr:xrTip~3': ['xrTipText', 'xrPickAt'],
};

// top-level declarations of a text: [{ names, body, line }] (a line at column 0 that begins function, const, let or var;
// every name of a const list at brace depth 0; the body runs to its closing brace or semicolon, strings and // comments
// skipped)
export function decls(text) {
  const L = text.split('\n'), res = [];
  for (let i = 0; i < L.length; i++) {
    const m = L[i].match(/^(?:async\s+)?function\s*\*?\s*([\w$]+)|^(?:const|let|var)\s+([\w$]+)/);
    if (!m) continue;
    let d = 0, j = i, q = null;
    for (; j < L.length; j++) {
      const line = L[j];
      for (let k = 0; k < line.length; k++) {
        const c = line[k];
        if (q) { if (c === '\\') { k++; continue; } if (c === q) q = null; continue; }
        if (c === '/' && line[k + 1] === '/') break;
        if (c === "'" || c === '"' || c === '`') { q = c; continue; }
        if ('{(['.includes(c)) d++; else if ('})]'.includes(c)) d--;
      }
      if (q === "'" || q === '"') q = null;
      if (d <= 0 && (m[1] ? /\}\s*(\/\/.*)?$/.test(line) : /;\s*(\/\/.*)?$/.test(line) || /\}\s*(\/\/.*)?$/.test(line))) break;
    }
    const names = [m[1] || m[2]];
    if (!m[1]) {   // (the other names of a const list: a name followed by = at depth 0 of the first line)
      let dd = 0, qq = null; const s = L[i];
      for (let k = 0; k < s.length; k++) {
        const c = s[k];
        if (qq) { if (c === '\\') { k++; continue; } if (c === qq) qq = null; continue; }
        if (c === '/' && s[k + 1] === '/') break;
        if (c === "'" || c === '"' || c === '`') { qq = c; continue; }
        if ('{(['.includes(c)) dd++; else if ('})]'.includes(c)) dd--;
        else if (c === ',' && dd === 0) { const mm = s.slice(k + 1).match(/^\s*([\w$]+)\s*=(?!=)/); if (mm) names.push(mm[1]); }
      }
    }
    res.push({ names, body: L.slice(i, j + 1).join('\n'), line: i + 1 });
    i = j;
  }
  return res;
}
// a text with its // comments taken out (not inside a string; a backslash skips the next character, so a regular
// expression's \/\/ is no comment), each run of spaces folded into one, each line trimmed, blank lines dropped
export function norm(text) {
  return String(text).split('\n').map(line => {
    let q = null, k = 0;
    for (; k < line.length; k++) {
      const c = line[k];
      if (c === '\\') { k++; continue; }
      if (q) { if (c === q) q = null; continue; }
      if (c === "'" || c === '"' || c === '`') { q = c; continue; }
      if (c === '/' && line[k + 1] === '/') break;
    }
    return line.slice(0, k).replace(/\s+/g, ' ').trim();
  }).filter(Boolean).join('\n');
}
// the parts of an area of a checkout: Map name -> text; and the names each declares
const partsCache = new Map();
function partsOf(root, area) {
  const id = root + '\0' + area;
  if (partsCache.has(id)) return partsCache.get(id);
  const P = new Map(), f = path.join(root, 'tools', 'engine', area + '.js');
  if (fs.existsSync(f)) {
    const bits = fs.readFileSync(f, 'utf8').split(/^\/\/#part (\S+)\n/m);
    for (let i = 1; i < bits.length; i += 2) P.set(bits[i], bits[i + 1]);
  }
  const bySym = new Map();
  for (const [n, t] of P) for (const d of decls(t)) for (const s of d.names) { if (!bySym.has(s)) bySym.set(s, []); bySym.get(s).push(n); }
  const r = { P, bySym };
  partsCache.set(id, r);
  return r;
}
// the stories with a built engine file of that area (their own, or a default: groups.mjs)
export function storyKeys(root = ROOT) {
  return fs.readdirSync(path.join(root, 'packages')).sort().filter(k => AREAS.some(a => storyText(root, k, a) !== null));
}
// { <area>: [name ...] }: each name the story's own text of that area declares that a part of the area declares and that
// the story does not take by //#use (any variant of a part counts as taking its names)
export function replaces(root, key, areas = AREAS) {
  const out = {};
  for (const a of areas) {
    const text = storyText(root, key, a);
    out[a] = [];
    if (text === null) continue;
    const { P, bySym } = partsOf(root, a), used = taken(P, text);
    // (a STATED name a part also states, globeXR's XR_NEAREST from a globe story's options since 7 December 2026, is no
    // replacement: a story that states it itself, proteins and spatial, still only states it)
    for (const d of decls(text.replace(/^\/\/#use .+$/gm, ''))) for (const s of d.names) if (bySym.has(s) && !used.has(s) && !(s in STATED) && !out[a].includes(s)) out[a].push(s);
  }
  return out;
}
// the stories that keep their own copy of a part: for [{ area, name }] (parts that changed), Map '<area> <name>' ->
// [[<story>, <the names of the part it declares itself>], ...], the parts with such a story only. A part an //#extend file
// drops (-name) and no variant of which it takes counts too, with no names where its own version stands elsewhere (a set's
// file) or it needs none. Not named: a hook the story fills (HOOKS: its own by design, no copy); and for a variant
// (name~2) a story whose own text shares no line with it, or more with the part itself or another variant
const lines = t => new Set(norm(t).split('\n').filter(l => l.length > 12));
const shared = (A, B) => { let n = 0; for (const l of A) if (B.has(l)) n++; return n; };
// (OWN's e1_head: [<story>, <part>] pairs, what the part makes there told as FX, the name a film story's light has)
const inSets = () => Object.keys(OWN.e1_head).map(p => p.split(':'));
export function ownCopies(root, changed) {
  const out = new Map(), areas = [...new Set(changed.map(c => c.area))];
  for (const k of fs.readdirSync(path.join(root, 'packages')).sort()) {
    const src = path.join(root, 'packages', k, 'src', 'engine');
    if (!fs.existsSync(src)) continue;
    for (const a of areas) {
      if (!DEFAULTABLE.includes(a) && !fs.existsSync(path.join(src, a + '.js'))) continue;
      const f = storyFile(root, k, a), { P } = partsOf(root, a), used = taken(P, f.text), mine = replaces(root, k, [a])[a];
      for (const c of changed) {
        if (c.area !== a || !P.has(c.name)) continue;
        if (a === 'e1_head' && inSets().some(([s, n]) => s === k && n === c.name)) { const id = a + ' ' + c.name; if (!out.has(id)) out.set(id, []); out.get(id).push([k, ['FX']]); continue; }
        const names = decls(P.get(c.name)).flatMap(d => d.names), own = names.filter(n => mine.includes(n)), hooks = HOOKS[a] || {};
        if (names.length && names.every(n => n in hooks)) continue;
        const base = c.name.replace(/~\d+$/, '');
        if (own.length && c.name !== base) {
          const L = lines(decls(f.text).filter(d => d.names.some(n => own.includes(n))).map(d => d.body).join('\n')), here = shared(L, lines(P.get(c.name)));
          if (!here || [...P.keys()].some(n => n !== c.name && n.replace(/~\d+$/, '') === base && shared(L, lines(P.get(n))) > here)) continue;
        }
        if (!own.length && !((f.drops || []).includes(c.name) && !names.some(n => used.has(n)))) continue;
        const id = a + ' ' + c.name; if (!out.has(id)) out.set(id, []); out.get(id).push([k, own]);
      }
    }
  }
  return out;
}
// the lines of the parts (tools/engine/e*.js) that use a stated name without typeof on that line: [{ file, line, name, text }]
export function unguarded(root = ROOT) {
  const bad = [], dir = path.join(root, 'tools', 'engine');
  for (const f of fs.readdirSync(dir).filter(f => /^e\d.*\.js$/.test(f)).sort()) {
    const L = fs.readFileSync(path.join(dir, f), 'utf8').split('\n');
    L.forEach((raw, i) => {
      const line = norm(raw);
      for (const n of Object.keys(STATED)) {
        const re = new RegExp(`(^|[^\\w$.])${n.replace(/\$/g, '\\$')}(?![\\w$])`);
        if (!line || !re.test(line)) continue;
        if (new RegExp(`typeof\\s+${n}\\b`).test(line) || new RegExp(`^(?:export\\s+)?(?:const|let|var|function)\\s+${n}\\b`).test(line)) continue;
        bad.push({ file: `tools/engine/${f}`, line: i + 1, name: n, text: line.slice(0, 160) });
      }
    });
  }
  return bad;
}
// the stories that take a variant of VARIANT_NEEDS and do not declare one of the names it needs: [{ key, area, part, name }]
export function needsMissing(root = ROOT, keys = storyKeys(root)) {
  const bad = [];
  for (const k of keys) for (const a of AREAS) {
    const text = storyText(root, k, a);
    if (text === null) continue;
    const used = new Set();
    for (const m of text.matchAll(/^\/\/#use (.+)$/gm)) for (const n of m[1].trim().split(/\s+/)) used.add(n);
    const own = new Set(decls(text.replace(/^\/\/#use .+$/gm, '')).flatMap(d => d.names));
    for (const [id, names] of Object.entries(VARIANT_NEEDS)) {
      const [ar, part] = id.split(':');
      if (ar !== a || !used.has(part)) continue;
      for (const n of names) if (!own.has(n)) bad.push({ key: k, area: a, part, name: n });
    }
  }
  return bad;
}
// per story and area: { hook, todo, own, new } (the names it replaces, sorted into the lists), and the stale entries
export function table(root = ROOT, keys = storyKeys(root)) {
  const rows = [], stale = [];
  for (const k of keys) {
    const R = replaces(root, k);
    for (const a of AREAS) {
      const row = { key: k, area: a, hook: [], todo: [], own: [], new: [] };
      for (const n of R[a]) {
        const pair = `${k}:${n}`;
        if (TODO[a].includes(pair)) row.todo.push(n);
        else if (Object.prototype.hasOwnProperty.call(OWN[a], pair)) row.own.push(n);
        else if (Object.prototype.hasOwnProperty.call(HOOKS[a], n)) row.hook.push(n);
        else row.new.push(n);
      }
      rows.push(row);
    }
  }
  const all = keys.length === storyKeys(root).length;
  for (const a of AREAS) {
    for (const pair of [...TODO[a], ...Object.keys(OWN[a])]) {
      const [k, n] = pair.split(':');
      if (!all && !keys.includes(k)) continue;
      if (!storyKeys(root).includes(k) || !replaces(root, k)[a].includes(n)) stale.push(`${a} ${pair} (${TODO[a].includes(pair) ? 'TODO' : 'OWN'}) is no longer replaced: take it out of the list`);
    }
  }
  for (const [k, n] of inSets()) if (all || keys.includes(k)) {
    const text = storyText(root, k, 'e1_head') || '';
    if (!text || [...text.matchAll(/^\/\/#use (.+)$/gm)].some(m => m[1].trim().split(/\s+/).includes(n))) stale.push(`e1_head ${k}:${n} (OWN) is no longer the story's own: take it out of the list`);
  }
  return { rows, stale };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const ARGS = process.argv.slice(2), ri = ARGS.indexOf('--root');
  const root = ri >= 0 ? path.resolve(ARGS[ri + 1]) : ROOT;
  const keys = ARGS.filter((a, i) => !a.startsWith('--') && ARGS[i - 1] !== '--root');
  const known = storyKeys(root);
  for (const k of keys) if (!known.includes(k)) { console.log(`no story ${k} with ${AREAS.map(a => a + '.js').join(', ')} in src/engine/ (its own or a default)`); process.exit(1); }
  const { rows, stale } = table(root, keys.length ? keys : known);
  const w = Math.max(...rows.map(r => r.key.length)) + 1, cell = l => l.length ? l.join(' ') : '-';
  let news = 0, todos = 0, hooks = 0, owns = 0;
  console.log(`${'story'.padEnd(w)}area       hook | todo | own | NEW`);
  for (const r of rows) {
    if (!r.hook.length && !r.todo.length && !r.own.length && !r.new.length) continue;
    hooks += r.hook.length; todos += r.todo.length; owns += r.own.length; news += r.new.length;
    console.log(`${r.key.padEnd(w)}${r.area.padEnd(11)}${cell(r.hook)} | ${cell(r.todo)} | ${cell(r.own)} | ${cell(r.new)}`);
  }
  console.log(`${hooks} hooks filled, ${todos} to do, ${owns} own, ${news} NEW${news ? ' (a warning: a replacement no list names, so a change to that part does not reach the story)' : ''}`);
  const ug = unguarded(root);
  for (const u of ug) console.log(`${u.file}:${u.line}: the stated ${u.name} without typeof on its line: ${u.text}`);
  console.log(`stated names (${Object.keys(STATED).join(', ')}): ${ug.length ? ug.length + ' unguarded uses' : 'every use in tools/engine/e*.js has typeof on its line'}`);
  for (const s of stale) console.log(s);
  const nm = needsMissing(root, keys.length ? keys : known);
  for (const m of nm) console.log(`${m.key} takes ${m.part} (${m.area}) but does not declare ${m.name}, which it needs (VARIANT_NEEDS)`);
  if (Object.keys(VARIANT_NEEDS).length) console.log(`variant needs (${Object.keys(VARIANT_NEEDS).join(', ')}): ${nm.length ? nm.length + ' missing' : 'every story that takes one declares what it needs'}`);
  if (ARGS.includes('--check')) process.exit(stale.length || ug.length || nm.length ? 1 : 0);
}
