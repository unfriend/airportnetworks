// Sound check on the page's Stories screen (the headset has its own panel): what the sound
// system is doing, refreshed twice a second while open; #soundcheck in a link opens it
HOST.soundCheck = function (open) {
  const el = document.getElementById('sndcheck');
  el.hidden = !open;
  document.getElementById('btnSndCheck').setAttribute('aria-expanded', open ? 'true' : 'false');
  clearInterval(this.sndTimer);
  if (open) { this.sndTimer = setInterval(() => this.soundCheckShown(), 500); this.soundCheckShown(); }
};
HOST.soundCheckShown = function () {
  const el = document.getElementById('sndcheck');
  if (!el || el.hidden || HOST.picking === false) return;
  const p = HOST.audio.pref;
  el.querySelectorAll('[data-snd]').forEach(b => { if (/^(auto|webaudio|media)$/.test(b.dataset.snd)) b.setAttribute('aria-pressed', b.dataset.snd === p ? 'true' : 'false'); });
  // the sound effects (sfx.js) on or off and the narration on or off (in a shared room the room's), and the effects'
  // volume (this device's own)
  const fx = el.querySelector('[data-snd="sfx"]'), vol = el.querySelector('#sfxVol'), vo = el.querySelector('[data-snd="voice"]');
  if (fx && HOST.sfx) {
    const on = HOST.sfx.on(), t = 'Sound effects: ' + (on ? 'on' : 'off');
    fx.setAttribute('aria-pressed', on ? 'true' : 'false'); if (fx.textContent !== t) fx.textContent = t;
    if (document.activeElement !== vol) vol.value = String(Math.round(HOST.sfx.volume() * 100));
  }
  if (vo) { const L = HOST.collab && HOST.collab.look && HOST.collab.look(), on = L ? L.voice !== false : HOST.xr.voice(), t = 'Narration: ' + (on ? 'on' : 'off'); vo.setAttribute('aria-pressed', on ? 'true' : 'false'); if (vo.textContent !== t) vo.textContent = t; }
  const t = HOST.audio.report().join('\n');
  const pre = el.querySelector('pre');
  if (pre.textContent !== t) pre.textContent = t;
};
// Repeat (Stories screen, page and headset): 'all' starts the next story when one ends (after
// the last, the first), 'one' starts the same story again; 'off' opens explore mode as usual.
// Remembered on this device, so a kiosk stays set up; #repeat=all or #repeat=one in a link sets it.
HOST.settings.def({ key: 'repeat', store: 'storyRepeat', def: 'off', kind: 'pick', values: ['off', 'all', 'one'], link: 'repeat', get: () => HOST.repeat, set: v => HOST.setRepeat(v) });
HOST.repeat = HOST.settings.load('repeat');
HOST.setRepeat = function (mode) {
  this.repeat = /^(all|one)$/.test(mode) ? mode : 'off';
  HOST.settings.save('repeat', this.repeat);
  document.querySelectorAll('#picker [data-repeat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.repeat === this.repeat ? 'true' : 'false'));
  document.querySelector('#picker .repeat .hint').textContent = {
    off: 'Repeat all plays the stories one after another, without end. Repeat one plays the story you pick again and again.',
    all: 'Each story is followed by the next, and the last by the first.',
    one: 'The story you pick starts again each time it ends.',
  }[this.repeat];
};
// the buttons: pressing the lit one turns Repeat off
HOST.toggleRepeat = function (mode) { this.setRepeat(this.repeat === mode ? 'off' : mode); };
