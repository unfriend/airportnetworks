# Spaceships (an extra: `extras/ships/`)

A spaceship mini-game in headsets, not a story: it flies over every story and every circle, alone or in a shared room. The
game is our own (no existing game's names, ships or look). Since v373 an extra (the owner, 17 December 2026: "i want the
planes functionality to be independent modules, like the stories they should be easy to remove or swap out"): the shell's
slot `HOST.extras` runs it (`docs/agents/shell.md`, "Extras"; the contract: `extras/README.md`), and deleting this folder
and running `node tools/packages/scan.mjs` takes it away with nothing left in its place. Until v373 it was the shell's
module `ships.js` (`HOST.ships`, `HOST.mods`) and its sounds were in `sfx.js`.

- **The folder.** `extra.json` (its title, the two controls it claims, `stick2` and `a`, its menu row, `room: true`, `needs`
  373, `load: 'xr'`), `ships.js` (the game: `HOST.extras.register('ships', function (X) { ... })`), `sounds.js` (its eleven
  sounds, run before `ships.js`), this file. In a page its api is `HOST.extras.get('ships')` (null until it has come).

- **Launch and land.** The right stick clicked twice within 0.4 s (`sticks` in `shared.js` hands the control `stick2` to
  the extra that claims it, `HOST.extras.press`, here its `input('stick2')`; where another extra claims it too, v405, the
  double click opens the slot's chooser and the ship's plate there launches or lands it, by its `start` and `toggle`: "Its
  miniature" below; the notices' and the row's words follow, `X.how()`; the left stick's double click is moving with
  the sticks, a single click of either and both at once the menu as before), or the menu's *Spaceship: launch* / *land* row
  (Settings, under Moving with the sticks: the slot's row for its `menu()`, id `extra:ships`); landed again the same way, by the menu's
  Exit and by the session's end. Only in an immersive session (VR or AR) with a tracked controller with a gamepad as the
  right input source; never in camera mode or a phone's AR (`whyNot`: a tracked hand there is told *It needs a controller
  in your right hand*, the row greyed with the reason). The notices say what happens (launch: the controls in a line).
  It acts at the ship's next frame (`toggle`, `S.want`). A story change keeps it flying: its objects hang in the story's
  scene and are taken out before a story is disposed (`HOST.teardown` calls the slot's `detach`, which calls the ship's), as occlusion's are. While a ship flies its right stick steers and is pushed hard, so a press of it counts as a click (the menu's, both at
  once, the double click that lands) only with the stick within 0.5 of its middle as it goes down (`STEERCLK` in
  `sticks`, for whatever the slot's holder steers with: its hold's `steers`); pushed further it is a steer that clicked and counts for nothing (log `steer stick click ignored`, at most once
  a second), leaving nothing half counted. Not flying, while it is down (`down()`: destroyed, the new ship to
  come) and the left stick always, as before. Refused while another holds the controllers (`X.busy()`: the studio's VR
  goggles, *Not while you wear the VR goggles.*), and in presenter mode on a headset that is not the presenter (the slot).
- **Each frame.** `index.html`'s moving with the sticks hooks the session's own `requestAnimationFrame`; once a frame,
  after it has dressed the frame (so the poses are three.js's), it calls `HOST.extras.frame(s, t, f)`, which calls the
  ship's `frame`, before any callback draws. The ship's clocks are that frame's time (ms) and the relay's (`now()`; for tests the frame's: `testClock`).
- **Steering: the right thumbstick** (`stick(x, y)`, `axes(gp)`, its numbers `STICK` and `STEER`, to be tuned on a Quest): the right
  controller's stick (xr-standard's `axes[2]` and `axes[3]`, a pad with two axes its 0 and 1), each axis on its own: a
  dead zone of 0.15, past it the push's share to the power 1.5 (fine near the middle, full at the edge). Pushed right it
  turns right about the vertical (full: 140 degrees a second, round as often as you like), pushed forward (away from you,
  `axes[3]` -1) it dives and pulled back it climbs (full: 60 degrees, the flight pitch eased with 0.25 s; no loops: the owner's rule), as a flight simulator's stick; released, level flight. The ship banks into its turns (up to 50 degrees, eased), which does not change its path. How the controller is held, tilted or pointed counts for nothing (an old Steering setting, `xrShipSteer`, is removed from `localStorage` as `ships.js` loads). The studio's VR goggles (`flight.js`) use the same numbers, a copy of their own.
  The launch notice and the Spaceship row's note say how (`steerWords()`).
- **Beside another extra** (v405). While the slot's chooser is up (`X.choosing()`) the ship takes its controller as at rest and
  flies straight on. A trigger or A still down from choosing it, or from before the launch, does nothing until it is let
  go (`S.hush`). Swapped for another (`stop('switch')`), it lands without its own notice.
- **Its miniature** on the chooser's plate (`card()`): the ship's own model in the pilot's colour, about half as large, flying
  a tight banked circle over the stand with its engine's flame (`JET_V`); picked, it flies faster, its flame grows, the air
  streaks past it (`WIND_V`) and it rolls over once. Three draws, moved by two uniforms and one group's pose: nothing
  allocated a frame.
- **Speed** (`FLY`): always forward at 1.2 m/s; the right grip (`buttons[1].value`) brakes, below 0.9 to 1.2 x (1 - 0.8 g),
  from 0.9 slowly backwards (-0.5 m/s); at most 2.5 m/s2. A (`buttons[4]`, its rising edge, read from the controller it holds each frame; the control `a` its `extra.json`
  claims, so no other extra and no story reads it) boosts when its meter is full: 3.2 m/s at once for 0.8 s, then it recharges for 4 s; braking ends
  a boost.
- **The arena** (`ARENA`): no edge along the floor (the owner's: unlimited range, enemies following; real walls never block): a ship flies anywhere, from 0.15 to 3 m above the floor (in a room the room's
  floor, room coordinates; outside a room the session's own `local-floor`, else the head's height less 1.6 m, taken at
  launch), and at that floor and ceiling it is held, level, until steered away. Nothing real stops it: in AR the room scan's planes do not bounce it (the `bump` sound stays in `sfx.js`, the flight's). Ships pass
  through each other and through people. A new ship stands 0.5 m ahead of the right controller along the head's level
  forward, at its height (held between the floor and the ceiling), flying where the head faces, level.
- **Shooting** (`GUN`): the right trigger held fires bolts from the nose along its heading, at most 5 a second (exactly:
  each an interval after the last), at 8 m/s plus the ship's speed, each living 1.25 s, damage 20; small bright elongated
  bolts in the shooter's colour (drones' red), all in one instanced draw.
- **Shield and health** (`HP`): every ship 100 of each. Damage takes the shield first, what is left the health. The shield
  refills from 2 s after the last hit at 25 a second; health never does. At 0 health it explodes (a burst for about 0.8 s
  and a boom); its pilot sees *Destroyed by <name>* (or *by a drone*) and a countdown on its strip; 5 s later a new ship
  at the controller, full. A hit flashes a ring round it (the shield) or sparks (the hull) and
  buzzes the right controller (0.4, 60 ms).

## Targets, the leader and the shared set

- **Targets, drones and pickups: one shared set, fought together.** 3 targets (slowly drifting glowing crystals, health 40,
  no shield) and drones (another, darker, angular design with red edges and eye; shield 30, health 60): 2 while one pilot
  flies, one more for each further pilot, at most 5. Drones wander at 0.9 m/s, now and then turn towards the nearest
  pilot's ship, and fire a bolt (6 m/s, damage 10) every 1.5 s while a ship is within 4 m and within 20 degrees ahead.
  A destroyed one comes back 8 s later at the set's edge. They stay when more pilots join: everyone shoots the same
  ones, and a destruction is credited to the pilot whose bolt did it. They live within 5 m of the set's middle (`w.c`,
  carried with the set), which follows the flying ships: the leader eases it towards their mean place along the
  floor (a time constant of 1.5 s, at most 3.5 m/s, `ARENA.follow` and `move`; not while frozen for tests), so the
  targets, drones and pickups come along wherever the pilots fly. The targets turn back at its edge and, left behind past
  it, are pulled after it (up to 3.5 m/s); the drones head back to it there and fly faster the further out they are (up to
  3.5 m/s); a new drone or target comes at its edge and a pickup within it. Pickups: one every 15 to 30 s (at random) at a free spot, at most 2 at once, each there
  for 25 s and then gone (shrinking over its last 2 s); a small opaque token turning slowly, each kind its own shape and
  colour: *boost* (an amber chevron: for 15 s the boost recharges in 1 s and lasts 1.2 s), *rapid fire* (a red double
  pyramid: for 12 s 10 shots a second, the same damage), *reinforced shield* (a blue hexagon: +50 on top of the shield, up
  to 150, used first, never refilled, until used up). Taken by flying through it (within 0.25 m of the ship's middle);
  a chime as it is taken and another as it runs out; one of a kind again starts its time again, never piling up. The
  strip says what is on and its time left.
- **The leader.** One per room among the pilots flying (alone or outside a room: this headset): the one flying longest
  (its launch time, as its presence says, the relay's; ties by member id), the same on every device (`pilots`, `leadStep`).
  The leader's headset moves the targets, drones and pickups, fires the drones' bolts, decides every hit on a target or
  drone (anyone's bolts may hit them) and who takes a pickup, and sends the set in its presence. When it lands, leaves or
  is silent for 2 s, the next by the same rule takes over from what it has been drawing (`takeOver`: their places,
  headings, shield and health, the pickups and their times, absolute in the relay's time), so nothing jumps or is born
  again; with nobody flying the set goes, and starts afresh with the next launch. A pickup: the pilot's own headset sees
  its exact ship touch it and sends a claim; the leader gives it to the first claim it receives (its own included) and
  says so to everyone; it goes for everyone and the winner's headset starts it. While a claim waits it is hidden for that
  pilot alone, and shows again after 1 s if it is still there.
- **Shared, and who decides.** The owner decides: each headset its own ship, the leader the shared set.
  - Poses: the ship (and, from the leader, the set: targets, drones, pickups with their times) ride in this headset's
    presence as this extra's part of its extras' field, `x.ships` (until v373 its own field `sh`; `out()`: `{ lt, p, q, v, s, x, h, b, dn, w }`, positions to the mm, turns to 4 decimals,
    shield, extra and health as integers, the boost meter, `dn` the relay's time it was destroyed; `w` the leader's set),
    15 a second with presence's `ts`, so no extra messages; a presence without it has landed. Every other device draws
    them by snapshot interpolation as people's heads are (`SMOOTH.DELAY`, 120 ms, behind the relay's time, between
    samples, at most 100 ms carried on past the last; gone 2 s after the last). A camera's presence carries none.
  - Bolts, hits, destructions, claims and gifts: quiet effects on this extra's room-wide key, `x.ships` (until v373
    `ships`; the relay's `KEY` rule; `shared.js`'s `onFx` hands `x.<key>` to `HOST.extras.fxIn`, which calls the ship's
    `fxIn` with the relay's `by`; the ship sends with its link's `send`; older shells drop a key they do not know, and only `e.<station>` ever reaches a story's effect hook), batched at most 20 a second
    (`NET.flush`, 50 ms: with presence's 15 a member sends at most 35 a second, under the relay's 60, the leader with five
    drones and rapid fire too). A bolt's data is its start, direction, speed, the relay's time and its number (a drone's
    its id), so every device draws it along the same line. Each frame a headset sweeps every live bolt between last
    frame's and this frame's places against its own ship (exact, a sphere of 0.18 m; one heard late swept from its start
    against where the ship was meanwhile, its last 0.6 s kept); the leader also against the targets and drones. A ship's
    own bolts never hit it; drones' hit ships only. A hit goes out (what, by whom, the bolt, the new shield and health),
    and so does a destruction; every device shows the flash and the bars from it. A hit marks its bolt spent everywhere,
    but a hit on a drone or a target only from the leader (or a hit on a ship): a device that missed the leader's presence
    for 2 s (Wi-Fi, the system menu) leads its own copy for that moment and says its hits, and the leader, which never
    takes them, still sweeps that bolt itself, so it counts there. A pickup given goes
    from whatever set a headset holds, its own copy of that moment too. A
    pilot heard is stamped with the page's clock, not the frame's, so a headset whose frames paused (its system menu) does not take everyone for gone on its first frame back.
  - Kills: each device counts, from the destructions it hears, per member the ships and the drones and targets destroyed
    since it joined.
  - Nothing stored: no room key (the move to `x.ships` was `FORMAT` networks-80, with the extras). Peer to peer and a room on this device the same (the Hub passes
    presence and effects).
  - Who sees: every headset in the room every ship, drone, target and bolt, at any circle and whatever its People setting
    (ships are not people), a camera too; pages draw nothing in 3D, and the Shared dialog's people list says *flying a
    ship (shield 80, health 100)* and what each destroyed (redrawn at once when a ship goes down, at most once a second
    for its bars, which the shield's refill changes in nearly every presence). In a room everything is in room
    coordinates (the root hangs at the room's matrix); a headset elsewhere flies in the same room coordinates as its
    avatar; outside a room the renderer's space moved down to the floor. A headset in a room that is not lined up yet
    plays alone in its own frame and takes no one's ships or effects (`offRoom`: they are in room coordinates) until it
    is; a page keeps the ships for its people list (gone 2 s after their last presence, by a timer: a page has no
    frames), but no bolts, and plays none of the game's sounds.

## The controller, the look, sounds and tests

- **The right controller while flying** belongs to the ship: it holds the controllers through the slot (`X.hold(HOLD)` at
  launch, `X.release()` at landing; `HOLD.claims` the right controller, `HOLD.steers` it while not down, `HOLD.let` lands
  it when another takes them: the goggles). `HOST.inputsGuard` asks the slot's holder (`index.html`): the guard's
  listeners, the first on the session, hear its select and squeeze events as ever (so none counts as missed) and stop
  them, so they reach neither three.js (the story) nor the shell's other listeners (the menu, a station's grip); nothing
  is given again for it; but a press whose start reached three.js and the shell before the claim (the trigger or grip
  that launched the ship) gets its end through (`pass`), so the story's controller is not left pressed or holding.
  `HOST.collab.ray` answers for its ray as the shell's, at the controller with nothing to press and
  a distance of 0 (as a camera's), so the story draws no line and it is not sent to the others. The right stick's turn of
  moving with the sticks rests (`index.html`; and the studio's own right stick), and so does the stories' explore
  spin and zoom on that stick (the same line in every story's `xrPoint`, `!(HOST.extras && HOST.extras.claims && HOST.extras.claims(c.src))`
  beside `xrWalking()`; on a shell older than v373 a story built since does not hold off for its ship); the left stick still moves you in VR.
  The left hand is unchanged (the menu, panels, its stick).
- **The look.** Nothing large and see-through (for the frame rate): one lit shader in view space (opaque, the
  same in every story whatever its lights), instanced meshes a kind (ships in their pilots' colours, drones, targets, each
  pickup's kind, bolts, the bars), small additive glows (`Points`: engines, drones' eyes, crystals, pickups) and bursts, and the shield's flashing ring:
  each adds its colour and leaves the layer's alpha alone (`ADD`: `CustomBlending`, colour One and One, alpha Zero and One; never three.js's `AdditiveBlending`, which also adds the glow's alpha, so its whole square, black at the corners, goes opaque over the passthrough: a black halo in AR). The
  ship: a low-poly fighter built in code (a pointed hexagonal body, swept wings, two fins leaning out, a dark cockpit, an
  engine glowing at the back), about 0.2 m long, under 300 triangles, its white parts in its pilot's colour. Over every
  ship two thin bars (shield, with the extra lighter over it, and health) and its pilot's name (others'), over drones the
  same bars, over targets their health; small, opaque, turned to you. The pilot's own strip above the right controller
  (shield, hull, boost meter, kills, what is on; the countdown while down), drawn over everything, and when the ship is
  more than 34 degrees from where you look a small arrow near the edge of the view pointing to it (fixed to the head, as
  the frame-rate read-out is). The Debug tab has a *Spaceships* line (its `line()`, through the slot).
- **Sounds** (`sounds.js` here, `SFX_LIB.define` with `sfx.js`'s parts; kind `game`, at the shell's levels, from where they
  happen through `HOST.sfx.play`'s `at`), each named with the extra's key first (`ships-zap`; `play(name)` in
  `ships.js` adds it): `zap`, `zapLow` (a drone's), `shieldHit`, `hullHit`, `boost`, `boom`, `launch`, `land`,
  `respawn`, `pickup`, `pickupEnd`. No engine sound (the owner's rule: no hums unless
  asked). The sound board lists them under *Extras' sounds*.
- For tests: `HOST.extras.get('ships')` gives `state()` (flying, down, the frame, the ship's pose, speed, turn, the stick (`stick`), shield, extra, health,
  boost, pickups on, the leader, the drones, targets and pickups as drawn here, live bolts, kills, others' ships, what is
  drawn, `rt` the time drawn at, `setC` the shared set's middle), `launch(on)`, `times({...})` (`null` the defaults), `testClock(on)`, `stick`, `axes`,
  `person(id)`, `line()`, and `debug` (`place`, `freeze`, `drone`, `target`, `pickup`, `next`, `clearPicks`, `hurt`,
  `bolt`, `claim`, `track`, `materials`).
- Performance: while nothing flies the groups are hidden and the frame sends nothing to the GPU (one last pass empties
  every count and clears the tags); instanced meshes send only their used range, and nothing when empty. `sfx.js` makes a long
  texture's grains and a bed's chirps in the engine's 100 ms step (`o.defer`, `later`, at most about 30 nodes a task) instead
  of all at once (70 to 200 nodes in one task); the random numbers are drawn first, in the same order, so a sound is the
  same; a render or a dry run, with no scheduler, makes them at once (`tools/sfx-render.mjs` unchanged).
- Tests: the smoke test's *spaceship* steps (`tools/smoke/25-spaceship-goggles.mjs`), `tools/collab.mjs --ships` and
  `tools/perf.mjs`'s `shell:spaceship` (`docs/agents/testing.md`): each reaches the ship as `HOST.extras.get('ships')` and
  passes over with one line when `extras/index.json` does not list it.
- **Untested on a headset**: how the stick feels and its numbers (its dead zone and curve, 140 degrees a second, 60
  degrees of climb, forward to dive), the glows over a real passthrough, the speeds, the boost, the damage and the times, how the ships, bars, strip and arrow
  read, how smooth others' ships look over Wi-Fi (120 ms behind), how the set following the pilots feels, the buzz, the
  frame cost with eight pilots and five drones (under 1 ms of script a frame is the aim), the sounds (unheard: rendered
  only, `node tools/sfx-render.mjs`).

