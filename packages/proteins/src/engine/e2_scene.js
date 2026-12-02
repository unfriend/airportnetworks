//#use head GL
// the protein story's model, made once as the story starts (sets/model.js, wrapped by build.mjs as PROTEINS_CELL): its
// network now, its scene when the set is built (sets/cell.js). Its own renderer is never made: the engine's is the one
// (buildScene, below), and the model's scene goes into the set's group
const CM = PROTEINS_CELL({ makeRenderer: () => ({ xr: {}, setPixelRatio() {} }) });
// the model's names the story and its panes use, as the hand-written story had them
const { PPI, NET, A, COMM_NAMES, COMM_COLORS, STATS, bfs, bestPath, connectivity, mulberry, permutation } = CM;
// a bright overlay along interactions (the set fades it with itself), and what the story and explore mode mark on the
// proteins: the glowing set or the path (aPath), the knockouts (aXrm)
const setHighlight = (key, pairs, color, opts) => GL.sets.cell.highlight(key, pairs, color, opts);
const { setClosedAttributes, setPathAttribute, setFocusSet } = CM;
// the sets, in the order they appear in the story: the cell alone
const SET_ORDER = ['cell'];
//#use FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera
// the engine's resize with the hand-written story's framing: no strip fit on a small screen held sideways, and in focus
// mode its own fit
function resize() {
  GL.bare = !!(HOST.focus && HOST.focus());   // focus mode (the shell's): the 3D alone on the page, no panel to clear
  if (GL.renderer.xr.isPresenting) return;
  const w = window.innerWidth, h = window.innerHeight, { renderer, camera } = GL;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const wide = w >= 900;
  GL.wide = wide; GL.aspect = w / h;
  if (GL.bare) camera.setViewOffset(w, h, 0, 0.05 * h, w, h);   // (its middle a little above the page's: more bar below)
  else if (wide) camera.setViewOffset(w, h, -0.14 * w, 0, w, h);
  else camera.setViewOffset(w, h, 0, 0.21 * h, w, h);
  GL.fit = wide ? Math.max(1, 1.55 / (w / h)) : Math.max(1.15, 1.5 / (w / h) * 0.62);
  // (focus mode: the page between the top bar, 48 px, and the bar and subtitles below, 126 px, about the scene's
  // middle at 0.45 h; at fit 1 a scene reaches about 0.95 of the screen's half height up and down, 1 to the sides)
  if (GL.bare) GL.fit = Math.max(1, 0.95 / Math.max(0.25, Math.min(0.45 * h - 48, 0.55 * h - 126) / (0.5 * h)), h / w);
  camera.updateProjectionMatrix();
}
//#use LV updateLight
