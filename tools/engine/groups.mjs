// Part groups, shared default engine files and the duplicate-name check of the story builds (slice P1-3; tools/engine/
// SPEC.md, "Groups, defaults and the duplicate-name check"). All three are resolved when a story is built
// (tools/engine/story.mjs): the story's main.js keeps plain //#use lines, so engine.js and the shells that open the
// stories never see a group.
// - A group names a list of parts of one area (GROUPS below). A story's engine file writes `//#use @xr`, and the build
//   puts the group's own lines in its place: plain //#use lines, in the group's order and wrapping (and its comment
//   lines), the very text a story that wrote them out holds. `-name` on the group's line drops a part of it (the story
//   declares its own, or takes it on a line of its own elsewhere); a //#use line the drops empty goes, and with it the
//   comment lines just above it in the group. A line that names a group names only groups and -names, and no part twice
//   (a group once, never beside a group that holds it).
// - A story whose src/engine/ has no e1_head.js, e2_scene.js, e5_xr.js, e6_panels.js or e7_app.js takes the file of that
//   name in tools/engine/defaults/ (all five since 7 December 2026: e5_xr.js is `//#use @xr`, the other four were the
//   template's). A missing file with no default fails the build; e3_story.js and e4_explore.js are always the story's own.
//   An own file that begins with the line //#extend adds its lines to the default instead of replacing it (F2, 8 December
//   2026: extended() below).
// - A film story (26 December 2026) begins its e1_head.js with the line //#extend film: that file adds to the film layer's
//   head, tools/engine/defaults/film/e1_head.js, and each of the other four the story does not have is the film layer's
//   too. One it has says for itself which it adds to: //#extend film, or //#extend for the plain default.
// - twice(): a name declared at top level more than once in a story's program (by a part it takes and again: another
//   part, the same part taken twice, or the story's own text, its sets and the kit; or twice by its own text) fails the
//   build, naming every place: a replaced part the story forgot to drop would otherwise win, or lose, silently by its
//   place. Copied from the studio's guard (tools/studio/build.mjs, "the guard"): top level is column 0, as every engine
//   file writes it, and (unlike the studio's) at the text's own depth of braces.
// usage: node tools/engine/groups.mjs          (each group: its area, size and the stories that name it; each default and
//                                               the stories that take it, extend it, hold a file equal to it, or one that
//                                               differs only in comment and blank lines)
//        node tools/engine/groups.mjs @xr ...  (a group's lines as a story's main.js gets them, its parts' names in order)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parts } from './parts.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
const rel = f => path.relative(ROOT, f).split(path.sep).join('/');
// the engine files a story may leave out (tools/engine/defaults/<name>.js, where one is there)
export const DEFAULTABLE = ['e1_head', 'e2_scene', 'e5_xr', 'e6_panels', 'e7_app'];
export const DEFAULTS = path.join(here, 'defaults');

// ---- the groups: { name: { area, text } }; text: //#use lines (of parts, or of groups of the same area) and comments
const XR_CORE = [
  '//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode',
  '//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf',
  '//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw',
  '//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz',
  '//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry',
  '//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate',
  '//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS',
  '//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup',
].join('\n');
const XR_HOME_COMMENT = '// the shell\'s Stories screen and the sticks on a carried scene or panel (v270)';
export const GROUPS = {
  // e5_xr: the headset, 93 parts: the session, placing, labels, pointing, the grip, the sticks, the panels' frame
  'xr-core': { area: 'e5_xr', text: XR_CORE },
  // e5_xr: the shell's Stories screen and the sticks on a carried scene or panel (v270), 20 parts
  'xr-home': { area: 'e5_xr', text: '//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx' },
  // e5_xr: the whole list of nine stories (micro, mutation, ovary, qubits, soil, topo, and as @xr-core, a blank line and
  // @xr-home: cellstress, crowds, hello), 113 parts; tools/engine/defaults/e5_xr.js
  xr: { area: 'e5_xr', text: ['//#use @xr-core', XR_HOME_COMMENT, '//#use @xr-home'].join('\n') },
  // e5_xr: @xr with xrOn after xrZoom (what a story hears of the headset: xrOn('enter' | 'end' | 'reset', fn)), 114 parts:
  // airports takes it (step 18, its own lines after it); proteins and spatial hold the same list, wrapped otherwise there
  // and with their own code between its lines
  'xr-on': { area: 'e5_xr', text: [XR_CORE.replace(' xrZoom ', ' xrZoom xrOn '), XR_HOME_COMMENT, '//#use @xr-home'].join('\n') },
  // e6_panels: a headset panel's drawing, painting and fades, and the main panel's signature, 21 parts
  panel: { area: 'e6_panels', text: [
    '//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick',
    '//#use panelPaint FADE FADECV panelFade panelSend panelPatch',
    '//#use sigMain',
  ].join('\n') },
  // e7_app: the narration's sync, the slideshow and the sound effects, 26 parts
  audio: { area: 'e7_app', text: [
    '//#use audioSync audioFollow audioLabel audioToggle SLIDE slidesOn slideStop slideVoice slideStep slideTail slideSound',
    '//#use slideNext slideToggle slideSig slideDOM SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep',
    '//#use sfxPos',
  ].join('\n') },
  // e3_story: the story panel's chapter sections and their timed elements (ST.items), 2 parts (slice P1-5): a block inside
  // buildStory, where the story's html (one chapter's panel text a key) is written
  chapters: { area: 'e3_story', text: '//#use chapterSections chapterItems' },
  // e7_app: the start of initEnd (slice P1-5), 3 parts: the labels' lists, the theme, the buttons, the space bar, playing
  // or paused, the shell's pause and restart, the address (hp) and its &t
  init: { area: 'e7_app', text: '//#use initStart initKeys initPlay' },
  // e2_scene: the globe's look (step 19, 7 December 2026: the globe parts), 17 parts: the land and lakes, the options, the
  // land's picture, the surface's and the glow's shaders and meshes, the light, a point's fade behind it, places and km;
  // what pass and the exposome take (their globes are made by the airports story's buildScene and their own set)
  'globe-look': { area: 'e2_scene', text: [
    '//#use GLOBE_LAND globeOptions globeBytes globeRings globeW globeMask globeTexture globeGLSL globeMaterial atmosphereMaterial',
    '//#use globeSphere globeAtmosphere globeLight globeShows globeXYZ globeLL globeKm',
  ].join('\n') },
  // e2_scene: @globe-look, a globe as a set (globeSet, globePrep) and the globe's camera on a page (globePose, applyCamera~2),
  // 21 parts: a globe story's e2_scene.js takes it in place of applyCamera, after const GLOBE = globeOptions({ ... })
  globe: { area: 'e2_scene', text: ['//#use @globe-look', '//#use globeSet globePrep globePose applyCamera~2'].join('\n') },
  // e3_story: a globe story's camera ([lat, lon, height, tilt, heading] waypoints, eased, the longitude unwrapped) and its
  // labels' fade behind the globe, 9 parts, in place of buildCamera, storyCam and setYaw
  globecam: { area: 'e3_story', text: '//#use globeToView globeFromView globeCam globeSetCam buildCamera~4 globeCamAt storyCam~3 setYaw~2 labelFade' },
  // e4_explore: a globe story's explore camera and its view in a shared room, 8 parts, in place of orbit, flyTo, orbitStep,
  // collabView and collabSetView
  'globe-orbit': { area: 'e4_explore', text: '//#use orbit~2 flyTo~2 orbitStep~2 orbitZoom orbitDrag globeOrbitFrom collabView~3 collabSetView~3' },
  // e1_head: the network viewer's data half (V1, 8 December 2026), 3 parts: the graph maths, a network as data (a pack) and
  // the viewer's state, hints, card fields and controls (NETVS); no three.js, so Node tests run it
  'netview-data': { area: 'e1_head', text: '//#use NETG NETK NETVS' },
  // e2_scene: the network viewer itself (V1), 4 parts: what may be drawn, labels in batches, a pack drawn (NETD) and the
  // live viewer (NETV: its loading, the card, the tip, picking and pressing through hooks); needs @netview-data
  netview: { area: 'e2_scene', text: '//#use DRAW LABELD NETD NETV' },
  // e2_scene: a network as a story's set (V3, 9 December 2026), 5 parts: its own view, the headset eye's projection, the set
  // on the viewer (seekable: its layouts blended by its params) and its making in the load's steps; needs @netview and netGen
  netset: { area: 'e2_scene', text: '//#use netView0 netEyeP11 netSet netPrepRead netPrep' },
  // e3_story: the standard story (F3, 8 December 2026), 74 parts: the story's words by key and language (T1: @lang, with
  // the chapters named and labels' {<key>} put in, in the language on show: tlChapters~2, label~2), the chapters from the
  // timeline's data and the narration's timing, the timeline file's too (tlNarration, F6: with no recording yet the
  // story's own clock, a voice's once tools/voice/narrate.mjs has written it there), the params at rest and keyed, the
  // views, the camera, the labels, the timeline as data and the page's timeline; a story's engine/e3_story.js takes it
  // first, then holds its content alone (NARROW, its words: storyHTML() and buildStory with @story-end). A part dropped
  // (-name) is the story's own
  'story-std': { area: 'e3_story', text: [
    '//#use head',
    '// the story\'s words by key and language (T1: src/text.json), before the chapters, which are named in the language on show',
    '//#use @lang',
    '// the chapters and the narration\'s timing, both the timeline\'s data (src/timeline.json: its chapters and its narration)',
    '//#use TL_KINDS tlNorm tlChapters~2 TLX CH tlNarration storyT narrT T_END chNarrT',
    '//#use DEF_MORE C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift',
    '//#use FIT narrowOf anchorOf API f2 word listOf inkCol swCol',
    '//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label~2 sfxSpan buildSetLabels labelText',
    '//#use tlLines tlCheck tlBuild tlRun tlAt tlApply',
    '//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE',
    '//#use lastTick updateTimeline',
  ].join('\n') },
  // e3_story: the end of buildStory (F3), 3 parts, a block where the story's panel is written: the story panel from the
  // story's words (panelWrite: storyPanel, from the story's storyHTML(); T1 in place of @chapters), the part cam and
  // everything timed built (storyRun: tlRun with the story's storyVals() and storyTimed())
  'story-end': { area: 'e3_story', text: ['//#use panelWrite', '//#use cam storyRun'].join('\n') },
  // e3_story: the story's words by key and language (T1, 9 December 2026), 10 parts: the story's languages and the one on
  // show on this device (LANGS, langStart, LANG), a word by its key (T), a number as the language writes it (num), a chapter's
  // name (chName), the switch on the page's story panel (langSwitch) and the panel written from the story's words with it
  // (storyPanel), the switch as a row of explore mode's panes (langRows) and the switch itself (setLang); before CH, which
  // tlChapters~2 names in the language on show (@story-std holds it; airports takes it on a line of its own)
  lang: { area: 'e3_story', text: '//#use LANGS langStart LANG T num chName langSwitch storyPanel langRows setLang' },
  // e4_explore: the standard explore mode (F3), 74 parts: the state (X from XDEF), the scenes and their controls, the
  // targets the sets ease to, the shared state, the page's panel (buildExplore, pickTab, renderAll, the Scene tab's rows
  // sceneRows) and its panes, and the canvas with nothing to pick (the four stubs); a story's engine/e4_explore.js takes it
  // last, after its SCENES, TABS, XDEF, COLLAB_V and PANES, which X and the panes read as the program starts. (F4, 8
  // December 2026) XDEF's controls described once: the sliders and switches from XDEF (NUM, TOGGLE), their setters by hand
  // and readouts, the fields carried into the params (xParams in exploreTargets~2), a room's value within a slider's ends
  // (xOk~2) and the field and toggle rows (paneRows~2)
  'explore-std': { area: 'e4_explore', text: [
    '//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst X XS STEP orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT',
    '// each control described once (F4): a field\'s slider, switch and param, from XDEF',
    '//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams',
    '//#use exploreTargets~2 exploreStep pushState openScene setCtl ctlSound showView flyTo orbitStep flyNear sceneCtl',
    '//#use collabView collabSetView xOk~2 xApply collabState collabApply',
    '//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows',
    '//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter updateExtraLabels',
    '// nothing to pick: a story with things to pick drops these four (-pickWith -pickPos -pickText -choosePick), writing its own',
    '//#use pickWith pickPos pickText choosePick',
    '//#use _rc pickAt bindCanvas',
  ].join('\n') },
  // e4_explore: a network story's Network tab (V3, 9 December 2026), 17 parts: the viewer's controls as the panes' rows, its
  // sliders and tests for XDEF, explore mode's view and selection, the card's switch, the signature, and the network picked and pressed
  // (four parts in place of @explore-std's stubs, which the story drops with STEP: -STEP -pickWith -pickPos -pickText
  // -choosePick); before the story's XDEF, which takes NETNUM and netOk
  'netview-pane': { area: 'e4_explore', text: [
    '//#use NETP NETPD NETNUM netOk netOf netViewX netSelX netSelSetX netCardX netPress netRows netSig',
    '// the network picked, pointed at and pressed, in place of the four stubs',
    '//#use pickWith~2 pickPos~2 pickText~2 choosePick~2',
  ].join('\n') },
  // e1_head: a cell's data half (S1, 9 December 2026), 1 part: the cell's model, its places, a story's proteins read and
  // placed by their documented place, and a protein's move (CELLK); no three.js, so Node tests run it
  'cell-data': { area: 'e1_head', text: '//#use CELLK' },
  // e2_scene: a cell drawn as a story's set (S1), 3 parts: many balls in one draw (BALLD: the proteins; a story that takes
  // BALLD on a line of its own drops it here, -BALLD), the cell's skins (CELLD) and the set (cellSet: seekable, its
  // organelles, proteins, a place alone, a protein selected and its moves by its params); needs @cell-data
  cell: { area: 'e2_scene', text: '//#use BALLD CELLD cellSet' },
  // e4_explore: a cell story's Cell tab (S1), 8 parts: its fields' tests, the cell set, a place's chip pressed, the rows, and
  // the proteins picked, pointed at and pressed (four parts in place of @explore-std's stubs, which the story drops with STEP:
  // -STEP -pickWith -pickPos -pickText -choosePick)
  'cell-pane': { area: 'e4_explore', text: [
    '//#use cellOk cellOf cellPress cellRows',
    '// the proteins picked, pointed at and pressed, in place of the four stubs',
    '//#use pickWith~3 pickPos~3 pickText~3 choosePick~3',
  ].join('\n') },
  // e1_head: proteins' data half (S2, 9 December 2026), 1 part: a story's proteins read from its lines and a crowd of them
  // packed in a cube, seeded (PROTK); no three.js, so Node tests run it
  'prot-data': { area: 'e1_head', text: '//#use PROTK' },
  // e2_scene: proteins drawn as a story's set (S2), 9 parts: the structure files loaded and read (MOLS, molLoad, molParse,
  // molMaterial), each one's coarse balls (molCoarse), many balls in one draw (BALLD: a story that takes it elsewhere, @cell
  // among them, drops it here, -BALLD), a crowd at three distances (MOLC) and the set (protPrep, protSet: one protein at
  // three distances and the crowd, seekable); needs @prot-data
  prot: { area: 'e2_scene', text: '//#use MOLS molLoad molParse molMaterial molCoarse BALLD MOLC protPrep protSet' },
  // e4_explore: a protein story's Protein tab (S2), 10 parts: its fields' tests, the protein set, a chip's params and press,
  // the rows, the pick's memo key (pickSig: the headset's still rays not tested again), and the molecules picked, pointed at
  // and pressed (four parts in place of @explore-std's stubs, which the story drops with STEP: -STEP -pickWith -pickPos
  // -pickText -choosePick)
  'prot-pane': { area: 'e4_explore', text: [
    '//#use protOk protOf protKindP protPress protRows protSig',
    '// the molecules picked, pointed at and pressed, in place of the four stubs',
    '//#use pickWith~4 pickPos~4 pickText~4 choosePick~4',
  ].join('\n') },
  // e1_head: the body's data half (S3, 9 December 2026), 2 parts: the organs a story may show, each placed by anatomy with
  // its system, size and turn, a story's organs read from its lines, a model's pick spheres (BODYK), and micro's organ models
  // (ORGANK); no three.js, so Node tests run them
  'body-data': { area: 'e1_head', text: '//#use BODYK ORGANK' },
  // e2_scene: the body drawn as a story's set (S3), 3 parts: lbi's figure as a PET scan, its points made a slice a step
  // (bodyCloud), the making in the load's steps (bodyPrep) and the set (bodySet: the scan, the organs in it, one system alone,
  // an organ selected and brought out, seekable); needs @body-data
  body: { area: 'e2_scene', text: '//#use bodyCloud bodyPrep bodySet' },
  // e4_explore: a body story's Body tab (S3), 9 parts: its fields' tests, the body set, a system's chip pressed, the rows, the
  // pick's memo key (pickSig) and the organs picked, pointed at and pressed (four parts in place of @explore-std's stubs,
  // which the story drops with STEP: -STEP -pickWith -pickPos -pickText -choosePick)
  'body-pane': { area: 'e4_explore', text: [
    '//#use bodyOk bodyOf bodyPress bodyRows bodySig',
    '// the organs picked, pointed at and pressed, in place of the four stubs',
    '//#use pickWith~5 pickPos~5 pickText~5 choosePick~5',
  ].join('\n') },
  // e1_head: the zoom's data half (S4, 9 December 2026), 1 part: a chain of levels across scales, which are drawn at a view's
  // size and how much (two at most), where each stands, the root's tilt, the scale bar's round length and words, a
  // timeline's pace and explore mode's glide (ZOOMK); no three.js, so Node tests run it
  'zoom-data': { area: 'e1_head', text: '//#use ZOOMK' },
  // e2_scene: the zoom as a story's set (S4), 11 parts: the build budget and the card's warm-up for the hidden levels (BUILD,
  // buildMs, buildTurn, PRIME, primeCheck, primeStep: a story whose updateSets~3 takes them already drops them here, -BUILD
  // ...), a level's own kit (zoomKit), the canvas and the scale bar (zoomDraw), the making in the load's steps (zoomPrep,
  // zoomMake) and the set (zoomSet: its levels' sets in holders, faded and placed by Z, seekable); needs @zoom-data and the
  // groups of the levels' own sets (@globe-look with globeSet and globePrep, @body, @cell, @prot ...)
  zoom: { area: 'e2_scene', text: '//#use BUILD buildMs buildTurn PRIME primeCheck primeStep zoomKit zoomDraw zoomPrep zoomMake zoomSet' },
  // e4_explore: a zoom story's Zoom tab (S4), 12 parts: its fields' tests, the zoom set, the selection's param, a level's chip
  // pressed, the rows, the tab kept up to date while the view glides and the headset panel's signature for it (the story's
  // exploreMore calls zoomTick, its sigMainXS is zoomPanelSig), the pick's memo key (pickSig) and the things picked, pointed
  // at and pressed on the largest level on show (four parts in place of @explore-std's stubs, which the story drops with
  // STEP: -STEP -pickWith -pickPos -pickText -choosePick)
  'zoom-pane': { area: 'e4_explore', text: [
    '//#use zoomOk zoomOf zoomSelP zoomPress zoomRows zoomTick zoomPanelSig zoomSig',
    '// the things picked, pointed at and pressed, in place of the four stubs',
    '//#use pickWith~6 pickPos~6 pickText~6 choosePick~6',
  ].join('\n') },
  // e1_head: data and sources (S5, 9 December 2026), 1 part: a story's data pack decoded once and looked up by field, item
  // and column, each number's source with it (what, who, where, how it was got, what it is shown under), and the pack
  // checked (DATAK); no three.js, so Node tests run it (tools/engine/datak.mjs)
  'data-data': { area: 'e1_head', text: '//#use DATAK' },
  // e2_scene: the numbers a set draws made pickable (S5), 1 part: a spot a number, kept where the number is drawn, and the
  // ray's nearest (dataSpots: set.datav); needs @data-data's lookup for the tab
  data: { area: 'e2_scene', text: '//#use dataSpots' },
  // e4_explore: a data story's Sources tab (S5), 12 parts: the lookup (the story's LOOK), its fields' tests, the set whose
  // numbers a pick reads, a field's chip and a source's row pressed, the rows, the pick's memo key (pickSig), the sources'
  // list on the page (listHtml, itemAttrs: a list row's, which the build cannot add to a story's own e4_explore.js; the
  // headset's drawList it adds to e6_panels.js; a story with list rows of its own takes them here too) and the numbers
  // picked, pointed at and pressed (four parts in place of @explore-std's stubs, which the story drops with STEP: -STEP
  // -pickWith -pickPos -pickText -choosePick)
  'data-pane': { area: 'e4_explore', text: [
    '//#use dataLook dataOk dataOf dataPress dataRows dataSig',
    '// the sources\' list on the page',
    '//#use itemAttrs listHtml',
    '// the numbers picked, pointed at and pressed, in place of the four stubs',
    '//#use pickWith~7 pickPos~7 pickText~7 choosePick~7',
  ].join('\n') },
};
// e3_story: the standard story of a film (26 December 2026), 74 parts: @story-std with what the sets say themselves of their views and params (FIT~2, which gives NARROW too, and DEF_MORE~2) and the
// panel written from the script's lines (storyHTML; what a story may add: panelSays)
GROUPS['story-film'] = { area: 'e3_story', text: GROUPS['story-std'].text.replace('//#use DEF_MORE C', '//#use DEF_MORE~2 C').replace('//#use FIT narrowOf', '//#use FIT~2 narrowOf') + '\n//#use storyHTML' };

const USE = /^\/\/#use (.+)$/;
const toks = line => line.trim().split(/\s+/);
// (own keys only: @toString or @constructor is no group)
const isGroup = g => Object.prototype.hasOwnProperty.call(GROUPS, g);
// a group's lines with the drops taken out: [text] (a //#use line left with no part goes, with the comments just above it)
function groupLines(g, drops, stack = []) {
  if (!isGroup(g)) throw new Error(`no group @${g} (tools/engine/groups.mjs: ${Object.keys(GROUPS).map(n => '@' + n).join(' ')})`);
  if (stack.includes(g)) throw new Error(`the group @${g} names itself (${[...stack, g].map(n => '@' + n).join(' > ')})`);
  const out = [];
  let pend = [];
  for (const l of GROUPS[g].text.split('\n')) {
    const m = USE.exec(l);
    if (!m) { if (l && !/^\/\//.test(l)) throw new Error(`the group @${g} holds a line that is neither //#use nor a comment: ${l}`); pend.push(l); continue; }
    const t = toks(m[1]);
    let lines;
    if (t.some(n => n[0] === '@')) {
      if (!t.every(n => n[0] === '@')) throw new Error(`the group @${g}: a //#use line naming a group names only groups: ${l}`);
      lines = t.flatMap(n => {
        const h = n.slice(1);
        if (isGroup(h) && GROUPS[h].area !== GROUPS[g].area) throw new Error(`the group @${g} (${GROUPS[g].area}) names @${h}, a group of ${GROUPS[h].area}`);
        return groupLines(h, drops, [...stack, g]);
      });
    } else {
      const keep = t.filter(n => !drops.has(n));
      lines = !keep.length ? [] : keep.length === t.length ? [l] : ['//#use ' + keep.join(' ')];
    }
    if (lines.length) out.push(...pend, ...lines);
    pend = [];
  }
  return out.concat(pend);
}
// a group's part names, in order
export function groupNames(g) {
  return groupLines(g, new Set()).flatMap(l => { const m = USE.exec(l); return m ? toks(m[1]) : []; });
}
// every group well formed: its parts in its area's parts file, no part twice, no group of another area
export function checkGroups() {
  const bad = [];
  for (const g of Object.keys(GROUPS)) {
    try {
      const names = groupNames(g), P = parts(GROUPS[g].area), seen = new Set();
      for (const n of names) {
        if (!P.has(n)) bad.push(`@${g}: tools/engine/${GROUPS[g].area}.js has no part ${n}`);
        if (seen.has(n)) bad.push(`@${g} names ${n} twice`);
        seen.add(n);
      }
    } catch (e) { bad.push(e.message); }
  }
  return bad;
}

// a story's engine file with its group lines resolved: { text, uses: [{ name, line, via }] } (via: the group line's text,
// for a part a group brought; line: the line of the file that named it). Throws, naming the file and the line, on an
// unknown group, a group of another area, a -name not in the line's groups, a line that mixes groups and parts, a group
// line that drops every part, groups on one line that name a part twice, or an indented //#use line naming a group (it
// would be neither expanded nor taken out). A line ending in \r (a checkout with Windows line ends) is read without it,
// and the group's lines it becomes end in \r too. map (an //#extend file, F2): for each line of text, [file, line, from
// the default]: messages name that file and line, and each use carries file and def (true: a line of the default)
export function resolve(text, area, file = `engine/${area}.js`, map = null) {
  const out = [], uses = [];
  text.split('\n').forEach((whole, i) => {
    const at = map ? `${map[i][0]} line ${map[i][1]}` : `${file} line ${i + 1}`, cr = whole.endsWith('\r') ? '\r' : '', line = cr ? whole.slice(0, -1) : whole;
    const where = map ? { line: map[i][1], file: map[i][0], def: map[i][2] } : { line: i + 1 };
    if (/^\s+\/\/#use\s(.*\s)?[@-]\S/.test(line)) throw new Error(`${at}: an indented //#use line with a group or a -name; write it at column 0`);
    const m = USE.exec(line);
    if (!m) { out.push(whole); return; }
    const t = toks(m[1]), gs = t.filter(n => n[0] === '@'), drops = t.filter(n => n[0] === '-');
    if (!gs.length && !drops.length) { out.push(whole); for (const n of t) uses.push({ name: n, ...where, via: null }); return; }
    if (!gs.length) throw new Error(`${at}: ${drops.join(' ')} with no group: a -name drops a part of a group named on the same line (//#use @group -name)`);
    const plain = t.filter(n => n[0] !== '@' && n[0] !== '-');
    if (plain.length) throw new Error(`${at}: a //#use line naming a group names only groups and -names; put ${plain.join(' ')} on a //#use line of its own`);
    const D = new Set(drops.map(n => n.slice(1)));
    let lines, all;
    try {
      for (const n of gs) if (isGroup(n.slice(1)) && GROUPS[n.slice(1)].area !== area) throw new Error(`@${n.slice(1)} is a group of ${GROUPS[n.slice(1)].area}, not of ${area}`);
      all = gs.flatMap(n => groupNames(n.slice(1)));
      lines = gs.flatMap(n => groupLines(n.slice(1), D));
    } catch (e) { throw new Error(`${at}: ${e.message}`); }
    const two = [...new Set(all.filter((n, k) => all.indexOf(n) !== k))];
    if (two.length) throw new Error(`${at}: ${gs.join(' ')} name ${two.slice(0, 3).join(' ')}${two.length > 3 ? ` and ${two.length - 3} more` : ''} twice: name each group once, and no group beside one that holds it`);
    for (const d of D) if (!all.includes(d)) throw new Error(`${at}: -${d}: ${gs.join(' ')} has no part ${d}`);
    if (!lines.some(l => USE.test(l))) throw new Error(`${at}: the drops leave ${gs.join(' ')} no part`);
    out.push(...lines.map(l => l + cr));
    for (const l of lines) { const u = USE.exec(l); if (u) for (const n of toks(u[1])) uses.push({ name: n, ...where, via: line }); }
  });
  return { text: out.join('\n'), uses };
}

// ---- //#extend (F2, 8 December 2026): an own engine file that adds to the default instead of replacing it
// A story's own src/engine/<f>.js (f one of DEFAULTABLE) whose first line is //#extend is read as the default
// tools/engine/defaults/<f>.js with the own file's lines in it: the default's lines up to and with its last //#use line,
// then the own file's lines after its first, then the rest of the default (e1_head: the key, the files' addresses, SETS and
// the line //@@SETS@@, so the own parts come before the sets; e7_app: the closing of HOST.register's function; e2_scene,
// e5_xr and e6_panels: nothing, the own lines come last). So the default's later changes reach the story, as they reach a
// story that takes it whole. -name on the //#extend line (any number) drops a part from the default's //#use lines, as on
// a group's line: a plain line left with no part goes, with the comment lines just above it (not a section's header, a
// line beginning // ---- or // ====); a group line of the default holding the part gets the -name; a variant is dropped by
// its whole name (-head~2, never -head). The own lines may name groups (resolved as anywhere). Refused, the file and the
// line named: //#extend on any line but the first; on a file with no default (e3_story, e4_explore, or a default not
// there); a word on it that is no -name; a -name the default does not take (naming the variant it takes, if one); a part
// the own lines name that the default (after the drops) takes too (drop it there to take it here, in its place among the
// own lines); and, as for every story, a name declared twice (twice(): a variant beside the default's part, or the
// story's own const beside a default's part, says to write the -name on the //#extend line).
// The word film first on that line (//#extend film -fxLight) is the film layer's default in place of the plain one:
// tools/engine/defaults/film/<f>.js, itself most often an //#extend of the plain default. In a film story every engine file of
// its own says which it means, as the wrong one shows in a headset only: //#extend film adds to the film layer's, //#extend
// plain to the plain default, //#extend none stands in place of both; any other first line is refused (wordOf).
const EXTEND = /^\/\/#extend(?=\s|$)/, FILM = /^\/\/#extend[ \t]+film(?=\s|$)/, WORD = /^\/\/#extend[ \t]+(film|plain|none)(?=\s|$)/;
export const isExtend = raw => EXTEND.test(raw);
// a first line that all but says //#extend (//#extends film, // #extend film, //extend film): refused, or the file would be read as one that stands in place of the default
function almost(raw, name) {
  const l = raw.split('\n')[0].replace(/\r$/, ''), m = EXTEND.test(l) ? null : /^\uFEFF?\s*\/\/+\s*(#?)\s*([A-Za-z]+)\s*(.*)$/.exec(l), w = m && m[2].toLowerCase(), W = 'extend';
  if (!m || w === 'use' || !(m[1] || /^(?:$|(?:film|plain|none)\s*$|(?:(?:film|plain)\s+)?-[\w$~]+(?:\s|$))/.test(m[3]))) return;
  const D = [...W, ''].map((_, j) => j); let d = D;   // (how many letters it is off)
  for (let i = 1; i <= w.length; i++) { const p = d; d = [i]; for (let j = 1; j <= W.length; j++) d[j] = Math.min(p[j] + 1, d[j - 1] + 1, p[j - 1] + (w[i - 1] === W[j - 1] ? 0 : 1)); }
  if (d[W.length] <= 2 || w.startsWith(W)) throw new Error(`${name} line 1: ${l.trim()} is not a first line the build knows. A file that adds to the default of its name begins with //#extend, one of a film story with //#extend film, written so: nothing before it, no space after the slashes, then -names to drop, if any`);
}
// whether a story is a film story: its own e1_head.js says so on its first line
export const isFilm = src => { const f = path.join(src, 'engine', 'e1_head.js'), raw = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; almost(raw, rel(f)); return FILM.test(raw); };
// which default an own engine file's first line names: film, plain, none (it stands alone), or '' where it is no film story's and names none
function wordOf(src, f, raw, name) {
  almost(raw, name);
  if (!DEFAULTABLE.includes(f)) return '';   // (extended() says that it has no default at all)
  const w = (WORD.exec(raw) || [])[1] || '', film = isFilm(src);
  if (!film && w === 'film') throw new Error(`${name} line 1: //#extend film adds to the film layer's ${f}.js, but the story is no film story: its src/engine/e1_head.js does not begin with //#extend film`);
  if (!film && w) throw new Error(`${name} line 1: //#extend ${w} is a film story's (its src/engine/e1_head.js begins with //#extend film): here ${w === 'none' ? 'leave the line out, the file stands in place of the default as it is' : 'write //#extend alone'}`);
  if (film && !w) throw new Error(`${name} line 1: in a film story an engine file of its own says which default it goes with: //#extend film adds to the film layer's (tools/engine/defaults/film/${f}.js), which is what you want most often; //#extend plain to the plain one, without the film layer's; //#extend none stands in place of both`);
  return w;
}
// a default as the build reads it, { file, raw, lines: [{ l, at }] }: the plain one, or the film layer's (film: true), its own //#extend carried out; null where there is none
export function defaultFile(area, defaults = DEFAULTS, film = false) {
  const file = film ? path.join(defaults, 'film', area + '.js') : path.join(defaults, area + '.js');
  if (!DEFAULTABLE.includes(area) || !fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file, 'utf8');
  if (!EXTEND.test(raw)) return { file, raw, lines: raw.split('\n').map((l, i) => ({ l, at: [rel(file), i + 1, true] })) };
  if (!film) throw new Error(`${rel(file)}: a default is never an //#extend file itself (only the film layer's are)`);
  const x = extended(raw, rel(file), area, defaults);
  return { file, raw: x.raw, composed: true, lines: x.raw.split('\n').map((l, i) => ({ l, at: [x.map[i][0], x.map[i][1], true] })) };
}
function extended(ownRaw, ownName, area, defaults) {
  const OL = ownRaw.split('\n'), at = n => `${ownName} line ${n}`;
  for (let i = 1; i < OL.length; i++) if (/^\s*\/\/#extend(?=\s|$)/.test(OL[i])) throw new Error(`${at(i + 1)}: //#extend stands only on the file's first line`);
  const film = FILM.test(ownRaw), def = defaultFile(area, defaults, film);
  if (!def) throw new Error(`${at(1)}: //#extend${film ? ' film' : ''} adds to the default of the same name, and tools/engine/defaults/${film ? 'film/' : ''} has none${DEFAULTABLE.includes(area) ? ` (no ${area}.js)` : ` (${area}.js is always the story's own: write it whole)`}`);
  const words = OL[0].replace(/\r$/, '').slice('//#extend'.length).trim().split(/\s+/).filter(Boolean).slice(WORD.test(ownRaw) ? 1 : 0), bad = words.filter(w => !/^-[\w$~]+$/.test(w));
  if (bad.length) throw new Error(`${at(1)}: //#extend takes only -names, the default's parts to drop (//#extend -sigMainS -XR_TITLE), after the word film where the default is the film layer's: not ${bad.join(' ')}`);
  const drops = new Set(words.map(w => w.slice(1))), found = new Set(), defName = rel(def.file), D = def.lines;
  let last = -1;
  D.forEach((d, i) => { if (USE.test(d.l.replace(/\r$/, ''))) last = i; });
  if (last < 0) last = D.length - 2;   // (a default with no //#use line: the own lines at its end)
  for (let i = 0; i < D.length; i++) {
    const cr = D[i].l.endsWith('\r') ? '\r' : '', m = USE.exec(D[i].l.replace(/\r$/, ''));
    if (!m || !drops.size) continue;
    const t = toks(m[1]);
    if (t.some(n => n[0] === '@')) {   // a group line: the drops its groups hold, written on it
      const held = [...drops].filter(d => t.some(g => g[0] === '@' && isGroup(g.slice(1)) && groupNames(g.slice(1)).includes(d)));
      held.forEach(d => found.add(d));
      const more = held.filter(d => !t.includes('-' + d));
      if (more.length) D[i].l = D[i].l.replace(/\r$/, '') + ' ' + more.map(d => '-' + d).join(' ') + cr;
      continue;
    }
    const keep = t.filter(n => !drops.has(n));
    t.filter(n => drops.has(n)).forEach(n => found.add(n));
    if (keep.length === t.length) continue;
    if (keep.length) { D[i].l = '//#use ' + keep.join(' ') + cr; continue; }
    D[i].gone = true;
    // (the comment lines just above it go with it, up to a blank line, a //#use or //@@ line, or a section's header, a
    // line beginning // ---- or // ====, which stays: e7_app's "// ---- narration --" outlives -narrationFile ...)
    for (let j = i - 1; j >= 0 && !D[j].gone && /^\/\/(?!#use |@@| ?[-=]{4})/.test(D[j].l); j--) D[j].gone = true;
  }
  const miss = [...drops].filter(d => !found.has(d));
  if (miss.length) {
    // (a variant is dropped by its whole name, -head~2: a -name whose plain name or another variant the default takes is
    // told the name to write)
    const base = n => n.replace(/~\d+$/, ''), all = D.flatMap(d => { const m = USE.exec(d.l.replace(/\r$/, '')); return m ? toks(m[1]).flatMap(n => (n[0] === '@' ? (isGroup(n.slice(1)) ? groupNames(n.slice(1)) : []) : n[0] === '-' ? [] : [n])) : []; });
    const near = [...new Set(miss.flatMap(d => all.filter(n => n !== d && base(n) === base(d))))];
    throw new Error(`${at(1)}: ${miss.map(d => '-' + d).join(' ')}: ${defName} takes no part ${miss.join(', ')}${near.length ? `; it takes ${near.join(', ')}: a variant is dropped by its whole name (${near.map(n => '-' + n).join(' ')})` : ''} (its //#use lines: node tools/engine/groups.mjs prints a group's parts)`);
  }
  const body = OL.slice(1).map((l, i) => ({ l, at: [ownName, i + 2, false] }));
  if (body.length && body[body.length - 1].l === '') body.pop();   // (the own file's last newline: the default's next line follows)
  const L = [...D.slice(0, last + 1), ...body, ...D.slice(last + 1)].filter(d => !d.gone);
  return { raw: L.map(d => d.l).join('\n'), map: L.map(d => d.at), extends: defName, drops: [...drops] };
}
// a story's engine file f (e1_head, e5_xr ...) as the build reads it: its own (src/engine/<f>.js), the default
// (tools/engine/defaults/<f>.js), or the default with the own lines of an //#extend file, groups resolved. { text, raw,
// file, isDefault, uses, area } and for an //#extend file extends (the default's path), drops (its -names) and lines (for
// each line of raw: [file, line, whether it is the default's]); file: the path from the repository root (an //#extend
// file's own); raw: the text before the groups are resolved (an //#extend file's: the default's and its own lines
// together). defaults: another checkout's defaults folder (tools/engine/hooks.mjs --root)
export function engineFile(src, f, defaults = DEFAULTS) {
  const own = path.join(src, 'engine', f + '.js');
  if (!fs.existsSync(own)) {
    const film = isFilm(src), d = defaultFile(f, defaults, film);
    if (!d && film && DEFAULTABLE.includes(f)) throw new Error(`${rel(path.join(defaults, 'film', f + '.js'))} is missing: a film story that has no ${f}.js of its own takes that one, and the plain default would leave the film layer's out without a word`);
    if (!d) throw new Error(`${rel(own)} is missing${DEFAULTABLE.includes(f) ? ` and tools/engine/defaults/ has no ${f}.js` : `: ${f}.js is always the story's own`}`);
    const r = resolve(d.raw, f, rel(d.file), d.composed ? d.lines.map(x => x.at) : null);
    return { text: r.text, raw: d.raw, file: rel(d.file), isDefault: true, uses: r.uses, area: f };
  }
  const isDefault = false, raw = fs.readFileSync(own, 'utf8'), name = rel(own), w = wordOf(src, f, raw, name);
  if (w === 'none') {
    const L = raw.split('\n'); if (L[0].trim() !== '//#extend none') throw new Error(`${name} line 1: //#extend none stands alone: nothing is taken, so there is nothing to drop`);
    const r = resolve(L.slice(1).join('\n'), f, name, L.slice(1).map((l, i) => [name, i + 2, false])); return { text: r.text, raw: L.slice(1).join('\n'), file: name, isDefault, uses: r.uses, area: f };
  }
  if (EXTEND.test(raw)) {
    const x = extended(raw, name, f, defaults), r = resolve(x.raw, f, name, x.map);
    // (a part named by the default and again by the own lines: refused, as twice() would refuse its names)
    const byDef = new Map(r.uses.filter(u => u.def).map(u => [u.name, u])), two = r.uses.filter(u => !u.def && byDef.has(u.name));
    if (two.length) throw new Error(two.map(u => `${u.file} line ${u.line}: ${u.name} is taken by ${x.extends} too (line ${byDef.get(u.name).line}): take it off this line, or write -${u.name} on the //#extend line to take it here`).join('\n'));
    return { text: r.text, raw: x.raw, file: name, isDefault, uses: r.uses, area: f, extends: x.extends, drops: x.drops, lines: x.map };
  }
  { const i = raw.split('\n').findIndex(l => /^\s*\/\/#extend(?=\s|$)/.test(l)); if (i >= 0) throw new Error(`${name} line ${i + 1}: //#extend stands only on the file's first line`); }
  const r = resolve(raw, f, name);
  return { text: r.text, raw, file: name, isDefault, uses: r.uses, area: f };
}
// whether a story has an engine file of that area (its own or a default)
export function hasEngine(src, f, defaults = DEFAULTS) {
  return fs.existsSync(path.join(src, 'engine', f + '.js')) || (DEFAULTABLE.includes(f) && fs.existsSync(path.join(defaults, f + '.js')));
}

// who takes a default (film: the film layer's), for the reports (below, tools/engine/takenby.mjs): { want: its text, take, ext: [{ who, drops }], same, near } of the stories [{ who, src }]; null where
// there is no such default. same: an own file that reads as the default does (it may go; a film story's head may not: its first line says that it is one)
export function defaultTakers(f, film, list, defaults = DEFAULTS) {
  const d = defaultFile(f, defaults, film);
  if (!d) return null;
  const norm = t => t.split('\n').filter(l => /\S/.test(l) && !/^\s*\/\/(?!#use |@@)/.test(l)).join('\n'), R = { want: resolve(d.raw, f, rel(d.file)).text, take: [], ext: [], same: [], near: [] };
  for (const { who, src } of list) {
    const mine = fs.existsSync(path.join(src, 'engine', f + '.js')), e = mine || hasEngine(src, f, defaults) ? engineFile(src, f, defaults) : null;
    if (!mine) { if (e && e.file === rel(d.file)) R.take.push(who); continue; }
    if (e.extends && e.extends !== rel(d.file)) continue;
    if (e.text === R.want && !(film && f === 'e1_head')) R.same.push(who);
    else if (e.extends) R.ext.push({ who, drops: e.drops });
    else if (norm(e.text) === norm(R.want)) R.near.push(who);
  }
  return R;
}

// ---- the duplicate-name check
// the names a text declares at top level (column 0 and at the text's own depth of braces, base: e1_head's own text is
// inside HOST.register's function, 1; outside comments, strings, template literals and regular expressions): [{ name,
// line }] (a function, a class, each declarator of a const, let or var at depth 0 of its first line). (The depth, which the
// studio's guard does not count: airports', proteins' and spatial's sets/model.js, pasted inside a function of their own,
// declare GL, $, buildScene ... at column 0 without meeting the parts'.)
const KW = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await']);
function declNames(l) {
  let m = /^(?:async\s+)?function\s*\*?\s*([\w$]+)/.exec(l) || /^class\s+([\w$]+)/.exec(l);
  if (m) return [m[1]];
  if (!(m = /^(?:const|let|var)\s+/.exec(l))) return [];
  const names = [];
  let d = 0, q = null, head = true, pat = '';   // each declarator at depth 0: its name, or the names of its { } or [ ] pattern
  for (let k = m[0].length; k < l.length; k++) {
    const c = l[k];
    if (q) { if (c === '\\') k++; else if (c === q) q = null; continue; }
    if (c === '/' && l[k + 1] === '/') break;
    if (c === '/' && l[k + 1] === '*') { const e = l.indexOf('*/', k + 2); if (e < 0) break; k = e + 1; continue; }
    if (c === '\'' || c === '"' || c === '`') { q = c; continue; }
    if (head) {
      if (d === 0 && /[\w$]/.test(c)) { const w = /^[\w$]+/.exec(l.slice(k, k + 200))[0]; names.push(w); k += w.length - 1; head = false; continue; }
      if ('{['.includes(c)) { d++; continue; }
      if ('}]'.includes(c)) { if (--d === 0) { names.push(...pat.replace(/[\w$]+\s*:/g, '').replace(/=[^,}\]]*/g, '').match(/[\w$]+/g) || []); pat = ''; head = false; } continue; }
      if (d > 0) { pat += c; continue; }
      continue;
    }
    if ('{(['.includes(c)) d++; else if ('})]'.includes(c)) d--; else if (c === ',' && d === 0) head = true;
  }
  return names;
}
export function topLevel(text, base = 0) {
  const res = [], n = text.length, tpl = [];   // tpl: for each template literal whose ${} we are in, the braces open inside it
  let i = 0, prev = '', line = 1, start = true, depth = 0;   // prev: the last token's kind ('id', 'kw', 'num', 'str' or the punctuator)
  const lines = (a, b) => { for (let k = a; k < b; k++) if (text.charCodeAt(k) === 10) line++; };
  const template = () => {   // from just after a backtick, or a ${}'s closing brace, to the closing backtick or the next ${
    while (i < n) {
      const c = text[i];
      if (c === '\\') { lines(i, i + 2); i += 2; continue; }
      if (c === '`') { i++; prev = 'str'; return; }
      if (c === '$' && text[i + 1] === '{') { i += 2; tpl.push(0); prev = '{'; return; }
      if (c === '\n') line++;
      i++;
    }
  };
  while (i < n) {
    if (start) {
      start = false;
      if (!tpl.length && depth === base && /[cfvla]/.test(text[i])) { const e = text.indexOf('\n', i); for (const name of declNames(text.slice(i, e < 0 ? n : e))) res.push({ name, line }); }
    }
    const c = text[i], d = text[i + 1];
    if (c === '\n') { line++; i++; start = true; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
    if (c === '/' && d === '/') { const e = text.indexOf('\n', i); i = e < 0 ? n : e; continue; }
    if (c === '/' && d === '*') { const e = text.indexOf('*/', i + 2), s = e < 0 ? n : e + 2; lines(i, s); i = s; continue; }
    if (c === '\'' || c === '"') {
      let j = i + 1;
      while (j < n && text[j] !== c && text[j] !== '\n') { if (text[j] === '\\') { lines(j + 1, j + 2); j++; } j++; }
      i = text[j] === c ? j + 1 : j; prev = 'str'; continue;
    }
    if (c === '`') { i++; template(); continue; }
    if (c === '{') { if (tpl.length) tpl[tpl.length - 1]++; else depth++; prev = '{'; i++; continue; }
    if (c === '}') {
      if (tpl.length && tpl[tpl.length - 1] === 0) { tpl.pop(); i++; template(); continue; }
      if (tpl.length) tpl[tpl.length - 1]--; else depth--;
      prev = '}'; i++; continue;
    }
    if (c === '/') {   // a regular expression where a value may start (after '}' too, as the studio's strip reads it)
      if (prev === '' || prev === 'kw' || (prev !== 'id' && prev !== 'num' && prev !== 'str' && prev !== ')' && prev !== ']')) {
        let j = i + 1, cls = false;
        while (j < n && text[j] !== '\n') { const x = text[j]; if (x === '\\') { j += 2; continue; } if (cls) { if (x === ']') cls = false; } else if (x === '[') cls = true; else if (x === '/') break; j++; }
        if (j < n && text[j] === '/') { j++; while (j < n && /[a-z]/i.test(text[j])) j++; i = j; prev = 'str'; continue; }
      }
      prev = '/'; i++; continue;
    }
    if (/[A-Za-z_$\u0080-￿]/.test(c)) { let j = i + 1; while (j < n && /[\w$\u0080-￿]/.test(text[j])) j++; prev = KW.has(text.slice(i, j)) ? 'kw' : 'id'; i = j; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(d))) { let j = i + 1; while (j < n && /[\w.]/.test(text[j])) j++; prev = 'num'; i = j; continue; }
    prev = c; i++;
  }
  return res;
}
// the check: files, engineFile()'s for each of the story's engine files; own, [[where(line, name), text]] of the story's
// other text pasted into its program (the sets, the kit). [] when no name is declared twice at top level, else one message
// a name, each place named (a part: its area and name, the file and line that took it, the group line it came by) and
// what to do
export function twice(files, own = []) {
  const by = new Map(), say = (n, p) => { if (!by.has(n)) by.set(n, []); by.get(n).push(p); };
  for (const f of files) {
    const P = parts(f.area);
    for (const u of f.uses) {
      if (!P.has(u.name)) continue;   // (expand names an unknown part)
      // (u.file and u.def: an //#extend file's use, from the default's lines or the own file's; u.added: a part the build added
      // for the rows of PANES, story.mjs rowAdds)
      for (const d of topLevel(P.get(u.name))) say(d.name, { part: u.name, area: f.area, file: u.file || f.file, isDefault: f.isDefault, ext: u.def ? f.file : null, added: !!u.added, line: u.line, via: u.via });
    }
  }
  // (the story's own declarations count whether a part declares the name or not: no built story declares a name twice
  // at top level, 6 December 2026, so two of its own fail too, which the studio's guard leaves alone; an //#extend file's
  // lines are named by the file and line each came from, the default's or its own)
  const lineOf = (f, n) => (f.lines && f.lines[n - 1] ? `${f.lines[n - 1][0]} line ${f.lines[n - 1][1]}` : `${f.file} line ${n}`);
  for (const f of files) for (const d of topLevel(f.raw.replace(/^\/\/#use .*$/gm, ''), f.area === 'e1_head' ? 1 : 0)) say(d.name, { at: lineOf(f, d.line) });
  for (const [where, t] of own) for (const d of topLevel(t)) say(d.name, { at: where(d.line, d.name) });
  const out = [];
  for (const [n, ps] of by) {
    if (ps.length < 2) continue;
    const place = p => p.at || `the part ${p.area} ${p.part} (${p.added ? `added by the build for the rows of PANES to ${p.file}` : `${p.file} line ${p.line}`}${p.via ? `, ${p.via.trim()}` : ''})`;
    const fix = [...new Set(ps.filter(p => !p.at).map(p => p.added ? `declare no ${n} of the story's own, or take a part that declares it on a //#use line of ${p.file} (the build then adds none)`
      : p.isDefault
      ? `give the story its own engine/${p.area}.js beginning //#extend -${p.part} (it takes ${p.file}; tools/engine/SPEC.md, "Extending a default")`
      : p.ext ? `write -${p.part} on the //#extend line (${p.ext} line 1)`
      : p.via ? `write -${p.part} on the group's line (${p.file} line ${p.line})` : `take ${p.part} off the //#use line (${p.file} line ${p.line})`))];
    if (ps.some(p => p.at)) fix.push(fix.length ? 'take out the story\'s own' : 'take out one of the story\'s own');
    out.push(`${n} is declared at top level ${ps.length} times: ${ps.map(place).join(' and ')}. Keep one: ${fix.join('; or ')}`);
  }
  return out;
}

// ---- the report
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const asked = process.argv.slice(2).filter(a => a[0] === '@');
  if (asked.length) {
    for (const g of asked) {
      if (!isGroup(g.slice(1))) { console.log(`no group ${g} (${Object.keys(GROUPS).map(n => '@' + n).join(' ')})`); process.exit(1); }
      console.log(`${g} (${GROUPS[g.slice(1)].area}, ${groupNames(g.slice(1)).length} parts):\n${groupLines(g.slice(1), new Set()).join('\n')}`);
    }
    process.exit(0);
  }
  const bad = checkGroups();
  for (const b of bad) console.log(b);
  const keys = fs.readdirSync(path.join(ROOT, 'packages')).sort().filter(k => fs.existsSync(path.join(ROOT, 'packages', k, 'src', 'engine')));
  const named = new Map(Object.keys(GROUPS).map(g => [g, []]));
  for (const k of keys) {
    const src = path.join(ROOT, 'packages', k, 'src');
    for (const f of fs.readdirSync(path.join(src, 'engine')).filter(f => f.endsWith('.js'))) {
      for (const m of fs.readFileSync(path.join(src, 'engine', f), 'utf8').matchAll(/^\/\/#use (.*@.*)$/gm))
        for (const t of toks(m[1])) if (t[0] === '@' && named.has(t.slice(1))) named.get(t.slice(1)).push(k + (/ -/.test(' ' + m[1]) ? ` (${toks(m[1]).filter(x => x[0] === '-').join(' ')})` : ''));
    }
  }
  for (const [g, ks] of named) console.log(`@${g.padEnd(8)} ${GROUPS[g].area.padEnd(10)} ${String(groupNames(g).length).padStart(3)} parts  ${ks.length ? ks.join(', ') : '(no story names it)'}`);
  // (near: the same but for whole comment lines and blank lines (//#use and //@@ lines kept): without its own file such a
  // story's main.js changes in those lines only, so whether it goes is a choice, its comments lost)
  for (const film of [false, true]) for (const f of DEFAULTABLE) {
    const R = defaultTakers(f, film, keys.map(k => ({ who: k, src: path.join(ROOT, 'packages', k, 'src') })));
    if (!R) continue;
    const { take, same, near } = R, ext = R.ext.map(e => e.who + (e.drops.length ? ` (${e.drops.map(d => '-' + d).join(' ')})` : ''));
    console.log(`defaults/${film ? 'film/' : ''}${f}.js: taken by ${take.length ? take.join(', ') : 'no story'}${ext.length ? `; extended (//#extend${film ? ' film' : ''}) by ${ext.join(', ')}` : ''}; the same text in ${same.length ? same.join(', ') + ' (each may go)' : 'no story\'s own file'}${near.length ? `; the same but for comment and blank lines in ${near.join(', ')}` : ''}`);
  }
  process.exit(bad.length ? 1 : 0);
}
