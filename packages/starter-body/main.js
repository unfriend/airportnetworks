//#from e1_head
// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
HOST.register('starter-body', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// The default head (tools/engine/defaults/e1_head.js, its later changes reaching this story) and, after its last //#use
// line, the body's data half: the organs a body story may show, each placed by anatomy, the story's organs read from the
// data's lines, and micro's organ models (BODYK, ORGANK: the group @body-data), here in the head, before the sets
//#use BODYK ORGANK
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'starter-body';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set. It declares one constant, made by a function run once, and ends with its Node export line,
// which the build drops (in the story it is a plain constant inside the story's closure, read by the sets, the scene and
// the text); src/test-data.mjs reads the same file in Node. List it first in build.mjs's SETS, before the sets that read
// it. Every number the story quotes is computed here, once, into STARTER_BODY_DATA.facts, which engine/e3_story.js reads as
// FACTS (with the numbers it counts from the organs as the story reads them): never typed into the text.
//
const STARTER_BODY_DATA = (() => {
  // The organs, one a line, in the order the story shows them: key | name | what it does (read by BODYK.parse;
  // tools/engine/SPEC.md, "The body (S3)"). The key is one of BODYK's organs (each placed by anatomy in the figure, with its
  // model, its body system and its size: tools/engine/e1_head.js, BODYK.ORGANS), the name the story's own word for it, and
  // what it does a short, well-documented line (a textbook's, as a school would say it). These twelve are the LBI tour's
  // network of organs (packages/lbi/src/sets/body.js). Replace them with your own: any of BODYK's thirty, in any order
  const organs = `
brain|Brain|thinks, feels and steers the rest of the body
thyroid|Thyroid|sets the pace of the body's chemistry with its hormones
lungs|Lungs|take in oxygen and give off carbon dioxide
heart|Heart|pumps blood round the body
liver|Liver|stores sugar, makes proteins for the blood and clears waste
stomach|Stomach|churns food with acid and starts to digest it
spleen|Spleen|filters the blood and keeps white blood cells ready
pancreas|Pancreas|makes digestive juices and insulin, which controls blood sugar
kidneys|Kidneys|filter the blood and make urine
intestine|Small intestine|digests food and takes it into the blood
marrow|Bone marrow|makes the blood's cells
bladder|Bladder|holds urine until it is let out
`;
  // the system the third chapter shows alone (a key of BODYK.SYSTEMS) and the organ the fourth brings out (a key above)
  const show = { sys: 'digestion', organ: 'heart' };
  // what the text quotes, computed from the lines above (each read as BODYK.parse reads it: src/test-data.mjs checks that
  // they agree): the organs, and the one brought out, its number in the list, its name and what it does
  const lines = organs.split('\n').map(l => l.trim()).filter(l => l && l[0] !== '#'), keys = lines.map(l => l.split('|')[0].trim());
  const sel = keys.indexOf(show.organ), f = sel >= 0 ? lines[sel].split('|').map(s => s.trim()) : ['', '', ''];
  const facts = { organs: lines.length, sys: show.sys, selIx: sel, selName: f[1].toLowerCase(), selWhat: f[2] };
  return { organs, show, facts };
})();

// The body template's set: a body on the shared parts (tools/engine/e2_scene.js's bodySet; tools/engine/SPEC.md, "The body
// (S3)"): the LBI tour's standing figure as a total-body PET scan, with micro's organ models inside it, each where it lies,
// its organs the data's (sets/data.js, STARTER_BODY_DATA.organs: each one of BODYK's, placed by anatomy). Its options: spot (where
// an organ brought out stands, in front of the chest), focusR (its radius there) and, unsaid here, scan (false: the organs
// alone) and ghost (a ghost organ's alpha). Seekable: body_pet (the tracer: 0 just injected, 1 the steady scan), body_scan
// (the scan's strength, 0 to 1), body_org (the organs shown in the list's order, each easing in over one: 0 none, the
// list's length all), body_names (their names, 0 to 1), body_sys (one body system alone, BODYK.SYSTEMS' number, -1 none: a
// step param), body_sel (an organ selected, its number in the list, -1 none: a step param), body_focus (the selected organ
// brought out to the spot, 0 to 1) and body_turn (it turned, degrees). Its anchors: centre, head, feet, chest, belly,
// injection, aorta (the figure's point on the arch), spot, sel, and each organ as organ:<key> and as its key where that
// is free (all but the aorta: organ:aorta); its views default and side (the whole figure), torso and organ (the
// spot). Explore mode's Body tab drives body_sys, body_sel, body_scan and body_focus through the fields of XDEF
// (engine/e4_explore.js)
const BODY = { organs: STARTER_BODY_DATA.organs, spot: [0, 0.25, 0.42], focusR: 0.22 };
SETS.body = K => bodySet(K, BODY, 'body');
SETS.body.prep = ms => bodyPrep(BODY, ms);   // the figure's points and the organs' models made a slice at a time in the load's steps

// ============================================================= TIMELINE ==
// the timeline as data: src/timeline.json, pasted by the build with its fingerprint (tools/engine/SPEC.md, "The timeline as data")
const TIMELINE = {"v":1,"chapters":[{"key":"title","name":"A body","a":0,"b":16},{"key":"organs","name":"Inside","a":16,"b":32},{"key":"system","name":"One system","a":32,"b":44},{"key":"organ","name":"One organ","a":44,"b":58},{"key":"explore","name":"Explore","a":58,"b":66}],"start":{"body_pet":0,"body_scan":1,"body_org":0,"body_names":0,"body_sys":-1,"body_sel":-1,"body_focus":0,"body_turn":0},"ev":[{"t":0,"on":"camera","what":"cam","set":"body","view":"default","spin":-10},{"t":0.2,"on":"body","what":"show","dur":1.8},{"t":0.5,"on":"body_pet","what":"ramp","dur":9,"from":0,"to":1},{"t":0.6,"on":"panel","what":"line","line":"title.title"},{"t":1.6,"on":"panel","what":"line","line":"title.lede"},{"t":3,"on":"panel","what":"line","line":"title.scan","dur":6},{"t":3,"on":"labels","what":"label","set":"body","at":"injection","html":"{lbl.scan}","dur":5,"cls":"amb"},{"t":3,"on":"sound","what":"cue","name":"grow","set":"body","at":"aorta","opt":{"dur":7,"gain":0.35},"note":"the tracer spreads"},{"t":9,"on":"panel","what":"line","line":"title.where"},{"t":13,"on":"panel","what":"line","line":"title.credits"},{"t":16,"on":"camera","what":"cam","set":"body","view":"torso","spin":6},{"t":16.5,"on":"body_org","what":"ramp","dur":9,"from":0,"to":"$n"},{"t":16.5,"on":"body_names","what":"ramp","dur":2,"from":0,"to":1},{"t":16.5,"on":"sound","what":"cue","name":"grow","set":"body","at":"chest","opt":{"dur":9,"gain":0.3},"note":"the organs come in"},{"t":16.6,"on":"panel","what":"line","line":"organs.title"},{"t":17.5,"on":"panel","what":"line","line":"organs.count"},{"t":24,"on":"panel","what":"line","line":"organs.ghost"},{"t":32.5,"on":"body_sys","what":"jump","from":-1,"to":"$sys"},{"t":32.5,"on":"sound","what":"cue","name":"step","set":"body","at":"belly","note":"one system alone"},{"t":32.6,"on":"panel","what":"line","line":"system.title"},{"t":33.5,"on":"panel","what":"line","line":"system.which"},{"t":38,"on":"panel","what":"line","line":"system.rest"},{"t":43,"on":"body_sys","what":"jump","from":"$sys","to":-1},{"t":44,"on":"body_names","what":"ramp","dur":1.5,"from":1,"to":0},{"t":44.5,"on":"body_sel","what":"jump","from":-1,"to":"$sel"},{"t":44.5,"on":"sound","what":"cue","name":"pick","set":"body","at":"sel","note":"one organ selected"},{"t":44.6,"on":"panel","what":"line","line":"organ.title"},{"t":45,"on":"body_focus","what":"ramp","dur":3,"from":0,"to":1},{"t":45,"on":"body_turn","what":"ramp","dur":12.5,"from":0,"to":150},{"t":45,"on":"camera","what":"cam","set":"body","view":"organ","spin":8},{"t":46,"on":"panel","what":"line","line":"organ.out"},{"t":47.5,"on":"labels","what":"label","set":"body","at":"sel","html":"{lbl.sel}","dur":6,"cls":"cyn"},{"t":51,"on":"panel","what":"line","line":"organ.model"},{"t":56,"on":"body_focus","what":"ramp","dur":2,"from":1,"to":0},{"t":57.9,"on":"body_sel","what":"jump","from":"$sel","to":-1},{"t":58,"on":"camera","what":"cam","set":"body","view":"default","spin":10},{"t":58,"on":"sound","what":"cue","name":"whoosh","set":"body","at":"centre","note":"back to the whole body"},{"t":58.6,"on":"panel","what":"line","line":"explore.title"},{"t":59.5,"on":"panel","what":"line","line":"explore.how"},{"t":62,"on":"panel","what":"line","line":"explore.go"},{"t":66,"on":"camera","what":"cam","set":"body","view":"default","spin":14,"ease":"spin"}],"fp":"e056d439","narration":{"sync":[[0,0],[66,66]],"ends":{}}};

// ================================================================= TEXT ==
// the story's words by key and language: src/text.json, pasted by the build (tools/engine/SPEC.md, "Translations as data (T1)")
const TEXT = {"langs":["en"],"strings":{"ch.title":{"en":"A body"},"ch.organs":{"en":"Inside"},"ch.system":{"en":"One system"},"ch.organ":{"en":"One organ"},"ch.explore":{"en":"Explore"},"title.lede":{"en":"A body story, made from the body template"},"title.scan":{"en":"A whole-body PET scan: a sugar that carries a tracer arrives through the blood and settles where cells use the most."},"title.where":{"en":"The brightest places: the brain, which runs on sugar, the heart's muscle, and the kidneys and bladder, clearing what is left."},"title.credits":{"en":"Made with the app's kit, engine and body parts. The figure is the LBI tour's scan, the organs the microanatomy story's models."},"organs.title":{"en":"Inside"},"organs.count":{"en":"{0} organs, each where it lies in the body, from {1} of its systems."},"organs.ghost":{"en":"The scan cools to a ghost, so the organs show through it."},"system.title":{"en":"One system"},"system.which":{"en":"{0} alone: {1} of the {2} organs pass our food along or break it down."},"system.rest":{"en":"The others fade to ghosts, still in their places."},"organ.title":{"en":"One organ"},"organ.out":{"en":"The {0}, brought out of the body. It {1}."},"organ.model":{"en":"A model, not a scan: its shape after the textbooks, lit and turned so you can see it from every side."},"explore.title":{"en":"Explore"},"explore.how":{"en":"Show one system, turn the scan off or on; point at an organ for its name, press it to select it and bring it out."},"explore.go":{"en":"Explore"},"lbl.scan":{"en":"<b>The tracer</b> · arriving"},"lbl.sel":{"en":"<b>The heart</b> · brought out"},"tab.scenes":{"en":"Scene"},"tab.organs":{"en":"Body"},"scene.body":{"en":"Body"},"scene.body.about":{"en":"A whole-body PET scan with the organs inside it. Point at an organ for its name; press it to select it."},"x.bodyScan":{"en":"Scan"},"x.bodyFocus":{"en":"Bring the organ out"}}};

// the sets, in the order the build names them (src/build.mjs), written by the build (tools/engine/SPEC.md, "One list of sets")
const SET_ORDER = ['body'];

//#from e2_scene
//#use head GL
// (SET_ORDER, the sets in the order the story shows them: the build writes it from build.mjs's list, unless the story
// declares its own; tools/engine/SPEC.md, "One list of sets")
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
//#use STRIP_FIT FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after its last //#use
// line, the body drawn: the LBI tour's figure as a total-body PET scan, its points made a slice a step, and the organs in it
// as a set (bodyCloud, bodyPrep, bodySet: the group @body; tools/engine/SPEC.md, "The body (S3)"). Its options are the set's
// own, in sets/body.js
//#use bodyCloud bodyPrep bodySet
//#from e3_story
// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is
// shared (the group @story-std: tools/engine/SPEC.md, "The standard story and explore mode"); a part it brings that the
// story writes itself is dropped on its line (//#use @story-std -FIT, then const FIT = { ... }). The sets are listed once,
// in build.mjs, which writes SET_ORDER from that list. The chapters and the timed changes are data: timeline.json in this
// folder (src/timeline.json in a package; tools/packages/AUTHORING.md, section 4): each chapter's key, the name on the
// timeline, and where it begins and ends, on story time (seconds), and every event (a set shown, a param ramped, a camera
// waypoint, a label, a panel line, a sound cue). Retime a copy in the studio's lane view and bake it back with
// node tools/engine/bake.mjs <key>. The narration's timing is the timeline's too, its narration (tools/engine/SPEC.md, "The
// narration as data"): the story's own clock until node tools/voice/narrate.mjs <key> writes a synthetic voice's there,
// spoken from each line's data-say (else its words; data-say="" keeps a line silent: tools/voice/README.md, "The script").
// The words are data too: text.json in this folder (src/text.json; tools/engine/SPEC.md, "Translations as data (T1)";
// tools/packages/AUTHORING.md, section 15), each by its key in each of the story's languages ("langs": ["en"]: a language
// more is a column more, every key in it, and the build refuses a key without it), read here by T('<key>', ...values)
// ({0}, {1} ... filled in), a chapter's name by ch.<key>, a label's words by {<key>} in the timeline's label
//#use head
// the story's words by key and language (T1: src/text.json), before the chapters, which are named in the language on show
//#use LANGS langStart LANG T num chName langSwitch storyPanel langRows setLang
// the chapters and the narration's timing, both the timeline's data (src/timeline.json: its chapters and its narration)
//#use TL_KINDS tlNorm tlChapters~2 TLX CH tlNarration storyT narrT T_END chNarrT
//#use DEF_MORE C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
//#use FIT narrowOf anchorOf API f2 word listOf inkCol swCol
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label~2 sfxSpan buildSetLabels labelText
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = { body: { default: 1.1, side: 1.1, torso: 1.2, organ: 1.15 } };
const CYAN = '#46d9ff', AMBER = '#ffb43b';
// the numbers the story quotes, computed once from the data (sets/data.js) and from its organs as the story reads them
// (BODYK.parse: their systems and pairs are BODYK's), never typed into the text: how many body systems the organs belong
// to, the system shown alone, its name and how many of the organs belong to it
const FACTS = STARTER_BODY_DATA.facts;
const ORGS = BODYK.parse(STARTER_BODY_DATA.organs), SYS_IX = BODYK.sysIx(FACTS.sys);
Object.assign(FACTS, { systems: new Set(ORGS.map(o => o.sys)).size, sysIx: SYS_IX, sysName: SYS_IX >= 0 ? BODYK.SYSTEMS[SYS_IX][1] : '',
  inSys: ORGS.filter(o => o.sys === FACTS.sys).length });
// the values timeline.json names as "$name" (tools/engine/SPEC.md, "The timeline as data"): the organs' number, which body_org
// ramps to (all shown), the system shown alone (body_sys) and the organ brought out (body_sel), by number
function storyVals() { return { n: FACTS.organs, sys: FACTS.sysIx, sel: FACTS.selIx }; }

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line
// carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it comes in (and, with a dur,
// when it goes; else at its chapter's end, and in the last chapter never). The headset's panel cannot scroll, so no
// chapter shows more than fits at once: parts that take turns in one place (turns), each fading out as the next comes.
function storyHTML() {
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  return {
    title: `<h1 data-line="title.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="title.lede">${T('title.lede')}</p>
      ${turns(`<p data-line="title.scan">${T('title.scan')}</p>`, `<p data-line="title.where" style="color:${AMBER}">${T('title.where')}</p>`)}
      <p class="credits" data-line="title.credits">${T('title.credits')}</p>`,
    organs: `<h2 data-line="organs.title">${T('organs.title')}</h2>
      <p data-line="organs.count">${T('organs.count', num(FACTS.organs), num(FACTS.systems))}</p>
      <p data-line="organs.ghost">${T('organs.ghost')}</p>`,
    system: `<h2 data-line="system.title">${T('system.title')}</h2>
      <p data-line="system.which" style="color:${AMBER}">${T('system.which', FACTS.sysName, num(FACTS.inSys), num(FACTS.organs))}</p>
      <p data-line="system.rest">${T('system.rest')}</p>`,
    organ: `<h2 data-line="organ.title">${T('organ.title')}</h2>
      <p data-line="organ.out" style="color:${CYAN}">${T('organ.out', FACTS.selName, FACTS.selWhat)}</p>
      <p data-line="organ.model">${T('organ.model')}</p>`,
    explore: `<h2 data-line="explore.title">${T('explore.title')}</h2>
      <p data-line="explore.how">${T('explore.how')}</p>
      <p data-line="explore.go"><button class="btn primary" id="btnGoExplore" type="button">${T('explore.go')}</button></p>`,
  };
}
// the story panel's sections from storyHTML() with the language switch (when the story has more than one language), then
// everything timed, built from the data (@story-end). What is worked out from the data rather than placed goes in a function
// storyTimed() of the story's own (hello's pulses along a path, timed from one of the data's ramps by tlAt), and the values
// the data names as "$name" in storyVals()
function buildStory() {
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
// ================================================================ EXPLORE ==
// Explore mode: the body (a set) with the Body tab: one body system shown alone, the scan on or off, the organ selected and
// brought out (the group @body-pane: tools/engine/SPEC.md, "The body (S3)"), page and headset alike; pointing at an organ
// names it, pressing it selects it (the four pick parts the group brings, in place of @explore-std's stubs, which the last
// line drops with STEP). The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and
// explore mode"); a story adds to it with functions of its own, exploreMore(tg, c) and tabPicked(k)
//#use bodyOk bodyOf bodyPress bodyRows bodySig
// the organs picked, pointed at and pressed, in place of the four stubs
//#use pickWith~5 pickPos~5 pickText~5 choosePick~5
// the scenes: [set, name, words]; each a set of build.mjs's list. Their words, as the tabs' names, are the story's (text.json:
// scene.<set> and scene.<set>.about, tab.<tab>), named again by the language switch (setLang); the Body tab's rows are the
// engine's own words (bodyRows), in English
const SCENES = [
  ['body', T('scene.body'), T('scene.body.about')],
];
// (the Body tab's key, organs, is not the set's name, which tools/packages/new.mjs puts in for body: the tab keeps its key)
const TABS = [['scenes', T('tab.scenes')], ['organs', T('tab.organs')]];
// the shared state beyond the tab, the scene and the sets' controls, each field once (tools/engine/SPEC.md, "Panes and
// state described once"; written out: the build reads its shape off the text). The Body tab's fields (each optional: the tab
// shows a control only where its field is here), each carried into the body set's params in explore mode (param): one body
// system alone (bodySys: its key, '' all; the others' organs ghosts), the organ selected (bodySel: its number in the data's
// list, -1 none; a press sets it by hand), the scan (bodyScan, a switch) and the selected organ brought out (bodyFocus, a
// switch: it eases out of the body and back, a function of its param)
const XDEF = {
  bodySys: { first: '', kind: 'str', ok: bodyOk.sys, param: v => ({ body_sys: BODYK.sysIx(v) }) },
  bodySel: { first: -1, kind: 'int', ok: bodyOk.organ, param: 'body_sel' },
  bodyScan: { first: true, kind: 'bool', toggle: () => T('x.bodyScan'), param: 'body_scan' },
  bodyFocus: { first: false, kind: 'bool', toggle: () => T('x.bodyFocus'), param: 'body_focus' },
};
// the shape of the shared state (FORMAT is the app's: a package that changes its state's shape raises it, and a room's
// state of another v is ignored; the build records the shape in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// each tab's pane described once (tools/packages/AUTHORING.md, section 5): the Scene tab's shared rows with the language
// switch where the story has more than one language (langRows: none with one), and the Body tab's rows (bodyRows)
const PANES = { scenes: () => [...sceneRows(), ...langRows()], organs: bodyRows };
// params that pick something by number jump to their new value instead of easing: the system shown alone, the organ
// selected
const STEP = new Set(['body_sys', 'body_sel']);
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst X XS orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
// each control described once (F4): a field's slider, switch and param, from XDEF
//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams
//#use exploreTargets~2 exploreStep pushState openScene setCtl ctlSound showView flyTo orbitStep flyNear sceneCtl
//#use collabView collabSetView xOk~2 xApply collabState collabApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter updateExtraLabels
//#use _rc pickAt bindCanvas
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
//#use sigMainS
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes): the tab,
// the scene, the controls and XDEF's fields, and sigMainXS()'s terms where the story declares it
//#use sigMainX
// the parts' settings: the station's story and the panel's title, story.json's (XR_HERE, XR_TITLE), a point's lines
// at most and its colour on the headset's panel (XR_STEP_LINES 4, XR_STEP_COL amber), each chip in its own font
// (FLOW_BOLD); a story with its own value writes that const here and takes the name off this line
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
//#use xrHint drawMain
// under the story the line and the hint, and with more than one language the language switch (T1)
//#use drawMainFoot

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the panes described once (PANES, in e4_explore.js), drawn as the
// page's (drawPane)
//#use drawTabPane drawPane flow head~2 vSlider stats

//#use sigFoot drawFoot drawFootX
//#from e7_app
//#use AUD
// ------------------------------------------------------------- narration --
// Captions only, unless the package has a recording, audio/narration.mp3 (the narration's timing matches the story to it:
// src/timeline.json's narration since F6, which tools/voice/narrate.mjs writes with the recording; NARRATION_SYNC in
// e3_story.js before): it plays once the index lists it, and without one no request for it is made. (T1) A recording a
// language: audio/narration.mp3 for the first, audio/narration-<language>.mp3 for another (the first's where it has none),
// changed with the language (audioLang)
//#use narrationName narrationFile~2 hasNarration~2 audioInit~2 audioLang
//#use audioSync audioFollow audioLabel audioToggle SLIDE slidesOn slideStop slideVoice slideStep slideTail slideSound
//#use slideNext slideToggle slideSig slideDOM SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
//#use sfxPos
// ================================================================== APP ==
const APP = {
  mode: 'story', t: 0, playing: true,
  seek(t) { this.t = clamp(t, 0, T_END - 0.01); if (this.mode !== 'story') this.enterStory(this.t); },
  togglePlay() { if (this.mode !== 'story') return; if (this.t >= T_END - 0.05) this.t = 0; this.playing = !this.playing; },
  enterExplore() {
    if (this.mode === 'explore') return;
    this.mode = 'explore';
    document.body.classList.add('exploring');
    $('#btnMode').textContent = 'Replay story';
    // carry on from what the story shows: its look, its camera, its scene
    const ts = storyT(this.t), S = storyState(ts);
    for (const n in DEF) XS[n] = S[n];
    // (the set on show, or the one about to come: a short fade between two of the same set's views shows none)
    const S2 = storyState(Math.min(ts + 1.5, T_END));
    let best = SET_ORDER[0], ba = 0;
    for (const k of SET_ORDER) { const a = Math.max(S[k + '_a'], 0.9 * S2[k + '_a']); if (a > ba + 0.01 && SCENES.some(s => s[0] === k)) { ba = a; best = k; } }
    // the story's view, taken back into the set's own frame (explore shows sets unturned)
    const v = storyCam(ts).slice(0, 6), r = -setYaw(best, ts) * D2R, x = v[3], z = v[5];
    v[0] += r / D2R; v[3] = x * Math.cos(r) + z * Math.sin(r); v[5] = -x * Math.sin(r) + z * Math.cos(r);
    orbit.cur = v; orbit.to = null;
    X.scene = best; X.t0 = performance.now();
    // and pick the scene's controls that come closest to what the story was showing
    const s = GL.sets[best];
    X.ctl[best] = {};
    for (const ct of ctlsOf(best)) {
      let bo = ct.options[0][0], bd = Infinity;
      for (const [v] of ct.options) {
        const c = { t: 1e3 };
        for (const c2 of s.controls || []) c[c2.key] = c2 === ct ? v : ctlValue(best, c2);
        const tg = s.explore ? s.explore(c) : {};
        let d = 0;
        for (const n in tg) if (n in S && !n.endsWith('_a')) d += (tg[n] - S[n]) ** 2;
        if (d < bd) { bd = d; bo = v; }
      }
      X.ctl[best][ct.key] = bo;
    }
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    showTab(X.tab); pushState(); renderAll();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    NEXT.length = 0; pushState();
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

//#use lastNow EXV
//#use frameLife pageIdle frame applyTheme LOAD init loadStep warm
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  // the shared start (initStart, initKeys, initPlay): the theme, the buttons, the space bar, playing or paused, and hp, the
  // address's fields (&t read)
//#use initStart initKeys initPlay
  if (hp.has('explore')) {
    APP.enterExplore();
    // #<key>&explore&scene=<set>&<control key>=<option> (an option by its key or its name), &tab=<tab>, &now (no easing)
    const sc = hp.get('scene');
    if (sc && GL.sets[sc]) openScene(sc, false);
    orbit.cur = view(X.scene, viewCam(X.scene) || 'default'); orbit.to = null;
    for (const c of ctlsOf(X.scene)) {
      const q = String(hp.get(c.key) || '').toLowerCase(), o = q && c.options.find(([v, n]) => v.toLowerCase() === q || String(n).toLowerCase() === q);
      if (o) setCtl(X.scene, c.key, o[0]);
    }
    if (hp.get('tab') && TABS.some(t => t[0] === hp.get('tab'))) pickTab(hp.get('tab'));
    if (hp.has('now')) { Object.assign(XS, exploreTargets()); orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
    renderAll();
  }
  // the frame loop, a headset session taken over, the loading card gone
//#use initGo
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story (storyReturn: the inputs, the caption, the shared room's hooks, arrangements,
// peek and dispose)
//#use storyReturn
});
