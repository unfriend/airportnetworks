//#use head GL
// the sets, in the order the Scene control lists them (each sets/<name>.js defines SETS.<name>; list the files in build.mjs)
const SET_ORDER = ['balls', 'molfar', 'molmid', 'molnear', 'labels', 'meshes', 'lines', 'points', 'pics'];
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
const STRIP_FIT = 0.9;
//#use FRAME frameOf buildScene buildSet sceneJoin BUILD buildMs buildTurn PRIME primeCheck primeStep updateSets~3 _vd viewDir
//#use narrowK lowK applyCamera _yA keepCamera resize LV updateLight
//#use MOLS molLoad molParse molMaterial molInstanced molCoarse BALLD MOLC LABELD
