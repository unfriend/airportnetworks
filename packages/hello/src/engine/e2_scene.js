//#use head GL
// the sets, in the order they appear in the story (each sets/<name>.js defines SETS.<name>; list the files in build.mjs)
const SET_ORDER = ['ring', 'path'];
// sets drawn in another set's frame: the path lies on the ring, so the two always turn together
const FRAME = { path: 'ring' };
//#use STRIP_FIT frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
