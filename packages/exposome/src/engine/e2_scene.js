//#use head GL
// the sets, in the order they appear in the story (each sets/<name>.js defines SETS.<name>; list the files in build.mjs)
const SET_ORDER = ['cloud', 'cell', 'pair', 'clot', 'ppi', 'globe'];
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
const STRIP_FIT = 0.9;
//#use FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
// the globe's look (the shared parts: land, lakes, shaders, meshes, light; sets/globe.js builds this story's globe with them)
//#use @globe-look
