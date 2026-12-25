//#extend -xrCaption
// The default headset part (tools/engine/defaults/e5_xr.js) with one of its parts as this story's own: the line on show for the subtitles (the page's and a headset's).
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
