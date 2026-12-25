//#use head GL
// the sets, in the order they appear in the story
const SET_ORDER = ['letters', 'tree', 'rule', 'stem'];
// sets drawn in another set's frame: the stems stand on the species tree's tips and their fields in front of its root,
// so the two always turn together
const FRAME = { stem: 'tree' };
// how much further back the page's camera stands (the engine's narrowK for a narrow screen); on a wide one the family tree
// a little (TOPS), so the letters at its highest branch's tip end below the top bar's buttons. A headset has its own size
const TOPS = .09;
const narrowK = () => (GL.wide && !GL.bare ? 1 + TOPS * (APP.mode === 'story' ? evalTrack('tree_a', storyT(APP.t)) : XS.tree_a || 0)
  : !(GL.nf > 1) ? 1 : 1 + (GL.nf - 1) * clamp((1 - (GL.aspect || 1)) / 0.5, 0, 1));
//#use STRIP_FIT frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir lowK applyCamera _yA keepCamera resize
//#use LV updateLight
