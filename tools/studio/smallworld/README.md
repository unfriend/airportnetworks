# Small World (example scene)

`examples/small-world/` (v259; the owner, 2 December 2026: "max creativity and make it a fun game too"): a room, life size
(AR passthrough for groups), where the people become a network: the studio's networks (`docs/agents/studio.md`,
"Networks"). Made by `node tools/studio/smallworld/make.mjs` (`--check` says whether the folder is current; `--sheet
<file.png>` a contact sheet of the models' pictures); never edit the folder by hand.

Open it: the studio's Scene pane, *Examples*, *Open* beside `small-world`, page or headset; or
`index.html#studio&scenes=examples&scene=small-world`. You start at its entrance facing into it (-z).

## The room

- You start inside the welcome's cube (each person's own): the spoken welcome plays once (`sounds/voice-00.mp3`). A
  *stay* cube over the whole floor switches the welcome's cube off once you have walked in, so it does not play again
  until the scene is opened again.
- Ahead, the **arch** (`arc001`, its cube `cba001`, 2.4 m tall): walk through it to become a node. Its sign at its right
  says the owner's words (`NET_SIGNS.arch`), among them that who is in, and who you stand close to, is shared with this
  room until the next game or Forget: the scene opts in to sharing by holding a network.
- The **floor**: a dusk disc 6 m across, its middle 4.6 m ahead (`CZ`), shown in VR only (in AR the real floor shows),
  and a faint ring at its edge with twelve warm marks (in AR too). The studio's grid is hidden.
- The **stone** (`stn001`) in the middle: press it to play (its press pulses it once, for everyone: the shared press
  that starts a game); pointing at it pulses it for you. A small plaque: *Press to play / Please walk.*
- The **board** (`brd001`) on its stand at the far side: its screen is a material named `NetBoard`, 1.6 x 0.9 m, its
  middle 1.95 m up, whose picture in the file is the idle card (*SMALL WORLD / Stand close to someone and a thread joins
  you. / Press the stone to play.*); the studio draws the network's words on it as they change (each device its own: the weave's *{n} colours left.*,
  the shortcut's *Nobody is far from you.* or *Your shortcut is made.*). At the end the web rises over the stone as a
  constellation about 2.8 m across, the hub in the middle and a ring a hop.
- The **bench** (`bnc001`, its cube `cbb001`) outside the ring on the left: a head inside its cube (sitting or standing
  by it) is not a node. Its sign: *Watch from here*.
- Eight **lantern-keepers** (the network's stand-ins, `nodes` in this order; the last go first as people join, so people
  + keepers shown = max(people, 8)):
  1. to 3. three walkers (`kpw001` to `kpw003`) on looping recorded paths of 30 s on the room's clock (alike everywhere):
     walker 1 stands by keeper 1, walks in and meets walker 2; walker 3 mirrors it on the right, 9.5 s later; walker 2
     goes round behind between them. Within 24.5 s of any weave's start they make one chain, keeper 1, walker 1, walker
     2, walker 3, keeper 2, and never another thread (`layout.mjs` `walkCheck` replays the referee's rule for every start
     each half second of a loop and ten minutes on; keepers that must not meet keep 1.49 m apart at least);
  4. the follower (`kpf001`, Follow at your left, 0.8 m: it soon links with you);
  5. and 6. keepers 1 and 2 (`kps001`, `kps002`), the chain's ends;
  7. the shy one (`kpy001`, Keep away by 1.4 m within 0.9 m of its place: linking with it is a game of tag);
  8. keeper 3 (`kps003`), alone by the bench: an island to bring in.
- **The network** (`net001`): near 1.1 m, hold 1.5 s, fill 8, beat 1.2 s, weave 45 s, shortcut 25 s; its events: the
  count pulses the stone; two islands joining play a swell; one world plays a shimmer and every keeper cheers (clip
  *Cheer*, two hops); each spark plays a crackle; the shortcuts' start a far call; the end a warm chord. Each node's own
  note, a new thread's two-note chime, the count's ticks, the spark's notes hop by hop and the chord at one world are the
  engine's own, pitched live (`netChime`), so they are not files here.
- One group (`gsmall`, *Small World (everything)*) holds every placed item, so the whole room moves as one to fit a
  real room; nothing is locked (a lock would refuse the group's move).

## How it is made

- `page.html` and `parts.js`: the models, built in headless Chromium with three.js r128's own glTF exporter and loader and
  the Bliss XP room's kit (`tools/studio/xp/kit.js`, loaded, not copied): the keepers in four robe colours (442
  triangles, two draws: the body lit, the lantern unlit; clips *Idle*, *Walk*, *Cheer*), the arch, the bench, the stone,
  the board, the floor, the ring and the three signs (dark boards of pale words, one unlit draw each).
- `sounds.mjs`: the five sounds, synthesised (mono 16-bit WAV at 11,025 Hz), short and gentle, one-shots only.
- `layout.mjs`: the signs' words (the main conversation's, verbatim), the keepers' walks and their check, and
  `layout.json` (`makeLayout`), every record in the studio's own shape.
- `script.json`: the spoken welcome (the main conversation's words, verbatim; v261: the keepers count too, even the shy
  one, and *And please walk. Nobody needs to run.*). `voice.mjs` speaks it with Kokoro
  (`af_heart`, as `tools/voice/README.md` sets it up) into `voice/00.mp3` (32.5 s); `make.mjs` then adds it as
  `sounds/voice-00.mp3` with the welcome's two cubes. Without `voice/`, the scene has no welcome.
- Budgets: a keeper under 600 triangles, any other model under 10,000, the scene under 20,000 as placed, pictures at most
  1,024 px, the folder under 1.5 MB. As built: 17 objects, 5,428 triangles and 28 draws as placed (the network adds 3 or
  4 of its own), 30 files, 0.80 MB.
- Everything is our own, made in code and seeded: no owner's files, no real products, logos, people or music.

To speak the welcome again (once the voice is set up as `tools/voice/README.md` says):

```sh
export VOICE_PYTHON=~/kokoro/venv/bin/python KOKORO_DIR=~/kokoro
node tools/studio/smallworld/voice.mjs && node tools/studio/smallworld/make.mjs
```

## Status (2 December 2026)

Released as networks-v259 to v262 on `dev` (FORMAT networks-64). The smoke block `studio network` and the collab round
`--smallworld` pass on v262.

- On the Quest 3 (v261, AR, 120 Hz, the keepers alone, nobody wearing it): every stretch at 8.33 to 8.36 ms, GPU 48 to
  50 % busy; one 18.6 ms frame at the first frame of the end, when the constellation is laid out. The board's words read
  from 2.5 m. v262's shrunk sky rings and "Watch the shortcuts." have not been on a headset.
- Open: in a room with no headset at the circle there is no referee, so no new threads form there; catching the shy
  keeper alone within the 45 s weave is tight; "Room best" does not say how many nodes it was set with (that would
  change the room's state); with the keepers alone the web is a chain, so the constellation draws as a line.
- Untested: real people as nodes and linking by standing close, the arch and the bench with real heads, several
  headsets and the referee's hand-over, comfort, the rings and the constellation over passthrough. Unheard: every chime
  and sound, the keepers' cheers, the spoken welcome.
