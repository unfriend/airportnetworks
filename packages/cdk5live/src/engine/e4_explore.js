// ================================================================ EXPLORE ==
// Explore mode: each scene (a set) with its own controls. The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The
// standard story and explore mode").
const SCENES = SET_ORDER.map(k => [k, T('scene.' + k), T('scene.' + k + '.about')]);
const TABS = [['scenes', T('tab.scenes')]];
const XDEF = {};
// the shape of the shared state (the build records it in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
const PANES = { scenes: () => [...sceneRows(), ...langRows()] };
//#use @explore-std
