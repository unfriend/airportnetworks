// a story calls this when it reaches its end; true means Repeat takes over (after a moment on
// the last picture) and the story should just stop, false that it opens explore mode as usual
HOST.ended = function () {
  if (this.repeat === 'off' || this.picking || !this.cur) return false;
  if (this.perfRun && this.perfRun.hold && this.perfRun.hold()) return false;   // (the performance run walks the stories itself: perfrun.js)
  if (this.bench && this.bench.hold && this.bench.hold()) return false;   // (and a bench job: bench.js)
  // a station in a shared room ends as everywhere else in the room: explore mode (no Repeat)
  const st = this.collab && this.collab.live();
  if (st && st.story === this.curKey) return false;
  const cur = this.cur, i = this.list.findIndex(s => s.key === this.curKey);
  // (Repeat all passes an introduction by: an event's loop runs the stories; from the tutorial itself it goes to the first)
  const L = this.list, n = L.length;
  let j = i;
  if (this.repeat === 'all') { let k = 0; do j = (j + 1) % n; while (L[j].intro && ++k < n); }
  const next = this.repeat === 'all' ? L[j].key : this.curKey;
  setTimeout(() => {
    if (this.cur !== cur || this.repeat === 'off' || this.picking) return; // changed meanwhile
    if (next === this.curKey) window.dispatchEvent(new Event('storyrestart'));
    else this.start(next);
  }, 1500);
  return true;
};
HOST.openPicker = function () {
  // (v268: the headset left on the shell's own Stories screen with no story: the start page; HOST.bare)
  if (HOST.bare && HOST.bare.ends()) setTimeout(() => HOST.bare.leave(), 0);
  const pk = document.getElementById('picker');
  if (!pk.hidden) return;
  pk.hidden = false; document.body.classList.add('picking');
  HOST.setUrl(true, 'back');
  window.dispatchEvent(new Event('storypause'));
  HOST.reloadIfUpdated();
  // (v301) a picker with no card (a hidden package opened by itself, check.mjs --load) has nothing to focus
  setTimeout(() => { const c = pk.querySelector('.card.here') || pk.querySelector('.card'); if (c) c.focus(); }, 200);
};
HOST.closePicker = function () {
  const pk = document.getElementById('picker');
  if (pk.hidden || !HOST.curKey) return;   // (v219: no story started yet, the start page: the cards stay, over nothing)
  pk.hidden = true; document.body.classList.remove('picking');
  HOST.soundCheck(false);
  HOST.setUrl(false, 'push');
};
