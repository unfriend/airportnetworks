// ================================================================ EXPLORE ==
const SCENES = ['land', 'slice', 'tops', 'scar'].map(k => [k, T('scene.' + k), T('scene.' + k + '.about')]);
const TABS = [['scenes', T('tab.scenes')]];
const XDEF = {};
const COLLAB_V = 1;
const PANES = { scenes: () => [...sceneRows()] };
//#use @explore-std -STEP
const STEP = new Set([]);
