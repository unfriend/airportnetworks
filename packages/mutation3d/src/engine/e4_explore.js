// ================================================================ EXPLORE ==
// Explore mode: each scene (a set) with its own controls. The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The standard story and explore mode"), less the
// parts this story writes itself.
const SCENES = SET_ORDER.map(k => [k, T('scene.' + k), T('scene.' + k + '.about')]);
const TABS = [['scenes', T('tab.scenes')]];
const XDEF = {};
// the shape of the shared state (the build records it in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
const PANES = { scenes: () => [...sceneRows(), ...langRows()] };
//#use @explore-std -openScene -STEP -ctlSound -pickWith -pickPos -pickText -choosePick -updateExtraLabels
//#use statsHtml
// params that pick something by number jump to their new value instead of easing through the ones in between
const STEP = new Set(['copy_live']);
// (sound effects: a control changed)
function ctlSound(k, key, v) { sfxAct('step', k, null); }
function exploreMore(tg, c) { swapStep(tg); }
// Another scene: the one on show goes first, the camera moves in the dark and the new one comes with a short push in, as in the story (two at
// once would cut into each other). SWAP.on: the camera is still to come; SWAP.v: where to, if not the scene's own view
const SWAP = { on: false, v: null, a: SET_ORDER.map(k => [k, k + '_a']) };
function openScene(k, fly = true) {
  if (!GL.sets[k] || !SCENES.some(s => s[0] === k)) return;
  const same = X.scene === k; X.scene = k; X.t0 = performance.now(); if (fly && !same) { SWAP.on = true; SWAP.v = null; sfxAct('whoosh', k, null, { dur: .8 }); } renderAll();
}
function swapStep(tg) {
  let busy = false; for (let i = 0; i < SWAP.a.length; i++) { const [k, a] = SWAP.a[i]; if (k === X.scene || !(XS[a] > 0)) continue; if (XS[a] < .06) XS[a] = 0; else busy = true; }
  if (busy) { tg[X.scene + '_a'] = 0; return; } if (!SWAP.on) return;
  const vn = viewCam(X.scene) || 'default', v = SWAP.v || view(X.scene, vn), f = fitShift(X.scene, vn); SWAP.on = false; SWAP.v = null; orbit.cur = [v[0] - 7, v[1], v[2] * 1.13, v[3], v[4], v[5]]; flyTo(v, 2.2); for (let i = 0; i < 3; i++) EXV[7 + i] = f[i]; GL.nf = narrowOf(X.scene, vn);
}
function tabPicked(k) {}
// ---------------------------------------------------------------- picking --
function pickWith(rc) { return null; }
function pickPos(h) { return h ? h.p : null; }
const pickText = h => ['', ''];
function choosePick(h) {}
const XR_PICK_SET = 'copy';
function updateExtraLabels() { LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = []; }
