# A starter extra

A folder to copy, not an extra itself: nothing here is installed or served (the shell lists only `extras/<name>/`).

1. Copy this folder to `extras/<name>/` (a lower-case letter, then 1 to 30 lower-case letters, digits or `-`; not
   `flight`, `index`, `shell`, `story`, `stories` or `none`).
2. Run `node tools/packages/scan.mjs`: it writes `extras/index.json` with your extra in it (no `VERSION`, no release).
3. Open the app in a headset, enter VR or AR and open the menu: Settings has a row *My extra: on*, which puts a small
   glowing ball 1 m in front of you.

Then make it your own: `extra.json` (its title, description, menu row; the folder's name is its key, so `key` may be
left out), `main.js` (its code: `HOST.extras.register(function (X) { ... return { ... }; })`). Everything an extra may
say in `extra.json` and every hook it may return: `extras/README.md`. To take it away again, delete the folder and run
the scan.

Its sounds come with it in a file of their own (`extra.json`'s `sounds`, run before `main.js`):

```js
SFX_LIB.define({ '<name>-ding': { kind: 'game', gap: 200, level: 0.4, desc: 'A ding.', make(x) { SFX_LIB.parts.bell(x, 880, 0, 0.05, 0.5, 0.2); return x.t + 0.6; } } });
```

and play with `HOST.sfx.play('<name>-ding', { at: [x, y, z] })` (never an audio context of its own). Each sound's name
starts with your extra's key and a `-`: the shell's sounds and every extra's share one table, and a name already taken
stays the first one's.

The three controls kept for extras, the right stick clicked twice (`stick2`), A on the right controller (`a`) and, for one
that runs, B (`b`), are claimed in `extra.json`'s `controls`. Several extras may claim the same one: where two or more
claim the double click it asks which to bring out, each with its own little live model (the `card` hook), and A and B go to
the one that is out. `b`, `card`, `X.choosing()` and `X.how()` need shell 405 (`needs`).
