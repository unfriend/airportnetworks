//#use head GL
// the sets, in the order the Scene control lists them (each sets/<name>.js defines SETS.<name>; list the files in build.mjs)
const SET_ORDER = ['balls', 'molfar', 'molmid', 'molnear', 'labels', 'meshes', 'lines', 'points', 'pics', 'hidden'];
//#use STRIP_FIT FRAME frameOf buildScene buildSet sceneJoin BUILD buildMs buildTurn PRIME primeCheck primeStep updateSets~3 _vd viewDir
//#use narrowK lowK applyCamera _yA keepCamera resize LV updateLight
//#use MOLS molLoad molParse molMaterial molInstanced molCoarse BALLD MOLC LABELD
