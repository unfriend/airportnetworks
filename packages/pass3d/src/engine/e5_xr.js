//#extend -xrCaption
// The default headset code (tools/engine/defaults/e5_xr.js) with where you stand in this story. (Not in engine/e7_app.js: what an //#extend file
// writes there comes after the story's return, where a const or a let is never set)
// ------------------------------------------------------- standing in it --
// In a headset two scenes are as big as in life, and you stand in them (the engine's xrStandIn, at once: the scenes change in the dark): the school,
// 6.4 m from its middle, where the shark passes two metres in front of you; and the crowd at night, in the gap in front of the one with the first candle. In
// passthrough, and in every other scene, the scene floats in front of you as in the other stories.
//#use xrStandIn
let XR_IN = 1, standK = '';
const STAND = { sea: [30, 0, 6.4, 0, -.35, 0], you: null };
function xrStand() {
  XR.inW = 0; if (!XR.clear) return false;
  let b = 0; for (const k in GL.sets) { const s = GL.sets[k], a = s.group.visible && s.uA ? s.uA.value : 0; if (a > b) { b = a; standK = k; } }
  const Y = GL.sets.you; if (!STAND.you && Y) { const e = Y.eyeAt(Y.FRONT, 2.65, 1.62); STAND.you = [Y.FRONT * 57.29578, 0, Math.hypot(e[0], e[2]), 0, e[1], 0]; }
  const v = STAND[standK]; if (!v) return false; XR.inW = 1; XR_IN = standK === 'you' ? 1 / Y.U : 1; return v;
}
// ---------------------------------------------------- the subtitles' words --
// xrCaption is this story's own: the line on show for the subtitles (the page's and a headset's).
// text.json's .say lines spell four proteins' names as the synthetic voice has to read them; the subtitles show the names themselves. The lines, the recordings and their
// timings stay as they are: a line with such a name is handed over with a stand-in for its element, which holds the words to show (a line's at and out are its own)
const SPELT = { Rass: 'RAS', Raff: 'RAF', Meck: 'MEK', Erk: 'ERK' }, _spelt = /\b(?:Rass|Raff|Meck|Erk)(?![\wÀ-ž])/g, _shown = new WeakMap();
function shownWords(els) {
  let o = _shown.get(els);
  if (!o) _shown.set(els, o = els.map(e => {
    const s = e.el.dataset.say || '', q = s.replace(_spelt, w => SPELT[w]); if (q === s) return e;
    const el = document.createElement('p'); el.dataset.say = q; return Object.create(e, { el: { value: el } });
  }));
  return o;
}
const xrCaption = () => {
  if (APP.mode !== 'story' || XR.stories || xrAway()) return null;
  const s = storyT(APP.t), c = CH.find(x => s >= x.a && s < x.b) || CH[CH.length - 1], it = ST.items.find(x => x.ch === c);
  return it ? { s, end: c.b, els: shownWords(it.els), narrT } : null;
};
