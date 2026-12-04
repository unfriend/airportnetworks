// The border of the headset layer (layer.js, HOST.layer; tools/layer/build.mjs): everything that crosses between a story
// and the layer, as data. Version 1 (4 December 2026, the experiment with the example story, packages/hello).
// Each item: mark 'core' (meant to stay: changing its meaning or dropping it raises api) or 'open' (may change at any
// release), group, temp: true when it goes once e6 (the panels) moves into the layer too, and one line of why.
// Version rule: api goes up when a core item changes meaning or goes away; oldest is the lowest api still served. A story
// accepts the layer when oldest <= its api <= api. Nothing is refused: a story may replace any name (put), wrap it
// (get, then put), add its own (put of an unknown name goes to L.extra) and hand in more (extra keys of bind's object are
// kept as L.side). `node tools/layer/build.mjs --use` shows which stories take each item.
const c = (group, why, more) => Object.assign({ mark: 'core', group, why }, more);
const o = (group, why, more) => Object.assign({ mark: 'open', group, why }, more);
const panel = why => o('panels', why, { temp: true });
export const border = {
  api: 1,
  oldest: 1,
  // IN: what the story hands the layer, once, through L.bind(o), before its factory returns. 34 items.
  in: {
    GL: c('frame', 'the frame, by reference: rig, world, renderer, scene, camera, sets, stars'),
    fresh: c('frame', 'an event, "the frame clock restarts": replaces the parts\' write to the story\'s lastNow (see writes)'),
    APP: c('story', 'the clock and the mode: reads mode, t and enterStory(); writes playing'),
    storyT: c('story', 'story time of a chapter\'s start'),
    narrT: o('story', 'narration time (handed on to the panels)'),
    audioSync: o('story', 'follows the narration after a jump'),
    CH: o('story', 'the chapters (find, length)'),
    SLIDE: o('story', 'the slideshow: writes tail'),
    X: o('explore', 'the explore state: only X.scene'),
    orbit: o('explore', 'the explore view: writes to, held, from, t0'),
    choosePick: o('explore', 'a pick made with the ray'),
    pickPos: o('explore', 'where a picked thing is'),
    pickText: o('explore', 'the tip\'s words for a pick'),
    pickWith: o('explore', 'the pick test, handed on'),
    LBL: o('labels', 'the labels (sets, extra)'),
    ST: o('labels', 'the story\'s labels and items'),
    SET_ORDER: o('labels', 'the sets in order'),
    labelPos: o('labels', 'where a label sits'),
    setLabelAlpha: o('labels', 'a label\'s fade'),
    fadeVal: o('labels', 'a set\'s fade at a time'),
    XR_HERE: panel('the story\'s place in the shell\'s panels (a constant string)'),
    makePanel: panel('makes a headset panel'),
    panelTick: panel('draws a panel when its signature changed'),
    panelDepth: panel('a panel\'s depth'),
    drawMain: panel('the main panel\'s drawing, handed on'),
    drawFoot: panel('the foot panel\'s drawing, handed on'),
    sigMain: panel('the main panel\'s signature, handed on'),
    sigFoot: panel('the foot panel\'s signature, handed on'),
    xrLandingClose: panel('back from the Stories screen'),
    vfont: panel('the panels\' font'),
    resize: o('page', 'the page\'s size after a session'),
    applyTheme: o('page', 'the colours after a session'),
    sfxPlay: o('sound', 'a sound effect (through HOST.audio.fx)'),
    sfxN: o('sound', 'a sound effect\'s number'),
  },
  // read with typeof: each stays undefined unless the story has it, so the parts keep today's defaults
  optional: {
    XR_MIN_PLACE: o('optional', 'the nearest a scene is placed (a number)'),
    XR_MAX_D: o('optional', 'the farthest the sticks zoom (a number)'),
    XR_DRAG_LAT: o('optional', 'a drag turns the globe by latitude too (a flag)'),
    labelFade: o('optional', 'a label\'s own fade (L, fc)'),
    pickSig: o('optional', 'a pick\'s own signature (out)'),
  },
  // names the layer's text reads that no layer call reaches, so nothing is handed in for them (found by the free-name scan
  // of layer.js, 4 December 2026: only these, HOST, THREE and the browser's globals)
  unreached: {
    buildMs: o('kit', 'read with typeof by the kit\'s showMs, pasted with clamp (e1_head part K); no part of the layer calls showMs'),
  },
  // HOST: the shell's members the layer itself reads (the layer's other side: a shell change here could break it, and
  // hello's story.json needs: 270 is the only other guard). All open for now; build.mjs --check fails when layer.js reads
  // a HOST member not listed here, or one listed is read no more
  host: {
    anchor: o('host', 'placement anchors: held(), locked(kind)'),
    closePicker: o('host', 'closes the Stories screen'),
    collab: o('host', 'the shared room\'s client'),
    home: o('host', 'the shell\'s own Stories screen in a headset'),
    inputs: o('host', 'the controllers after standby'),
    landingVR: o('host', 'the landing screen in a headset'),
    layer: o('host', 'the layer itself (layer.js sets it)'),
    mode: o('host', 'the page\'s mode'),
    openPicker: o('host', 'opens the Stories screen'),
    panels: o('host', 'the headset panels\' setting'),
    picking: o('host', 'whether the Stories screen is open'),
    room: o('host', 'the shared room: circles, stations, the room\'s keys'),
    session: o('host', 'the XR session'),
    setUrl: o('host', 'the address'),
    ships: o('host', 'the spaceships'),
    xr: o('host', 'the shell\'s headset state'),
    xrPose: o('host', 'the head\'s pose for the room'),
  },
  // the one bare name the parts reassign in the story's scope: inside the layer it is a local sink, and the write becomes
  // a call of the hand-in named in `as` (wrapped round the part named in `by`)
  writes: { lastNow: { by: 'xrFreshStart', as: 'fresh' } },
  // OUT: what the layer hands back. HOST.layer = { api, oldest, xr, xrNames }; HOST.layer.xr() gives L, one per story start
  out: {
    api: c('layer', 'the border\'s version'),
    oldest: c('layer', 'the lowest version still served'),
    xr: c('layer', 'a new instance, L: one per story start, as each factory run is its own closure today'),
    xrNames: c('layer', 'the names the layer\'s e5 text declares (a story checks the ones it takes)'),
    'L.bind': c('mechanism', 'hands the IN items over, once'),
    'L.put': c('mechanism', 'sets a slot (and names[n]): replaces a part for its siblings too; an unknown name goes to L.extra'),
    'L.get': c('mechanism', 'reads a slot (to wrap a part: get, then put)'),
    'L.names': c('mechanism', 'every declared name, by value'),
    'L.side': o('mechanism', 'the whole object bind was given, extra keys kept'),
    'L.extra': o('mechanism', 'what put was given under a name the layer does not declare'),
    XR: c('xr', 'the headset state: its identity and on, mode, session, ctrls, stories, inStory, size, globeOff, free, headQ, rot, main, foot, panelGroup'),
    xrSetup: c('xr', 'makes the controllers and panels'),
    xrWarm: c('xr', 'warms the headset\'s drawing'),
    xrAdopt: c('xr', 'takes over a running session'),
    xrBegin: c('xr', 'a headset frame\'s start'),
    xrUpdate: c('xr', 'a headset frame\'s labels and panels'),
    xrIdle: c('xr', 'whether the headset is idle'),
    xrVisibility: c('xr', 'the session\'s visibility listener'),
    xrCaption: c('xr', 'the story\'s caption hook'),
    xrRecenterAsk: c('xr', 'the story\'s recenter hook'),
    xrPanelPose: c('xr', 'a shared room\'s panel pose'),
    xrSceneRot: c('xr', 'a shared room\'s scene turn'),
    yawOf: c('xr', 'a quaternion\'s yaw'),
    xrRoomOnly: c('room', 'a shared room\'s circles: the room only'),
    xrAway: c('room', 'away from the room'),
    xrCards: c('room', 'the room\'s cards'),
    xrAllHere: c('room', 'everyone at one circle'),
    xrHomeOK: c('room', 'the shell\'s Stories screen can be hosted'),
    '*': o('xr', 'every other declared name (xrSig, xrZoom, xrMsg, xrPlace, dropSprite, labelRedraw among them)'),
  },
};
export default border;
