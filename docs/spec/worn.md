# The worn-headset list

Part of the spec for the three.js move (plan row TJ; `docs/spec/README.md`). What only a person wearing a Quest 3 can
check: the bench holds back every join a headset makes by itself, nobody wears its headsets, and a headset lying on a
table neither sleeps like a worn one nor has real hands (CLAUDE.md, "What the bench cannot show"). Run at each gate of
the three.js move (stage 1's end, each feature of stage 2) on the release under test, on `dev`, before `main` moves.

**Time:** about 35 to 50 minutes. **Who:** the owner, on q3u (or any Quest 3 that is not in bench mode). **Before:**
the release under test loaded (the headset menu's Debug tab names it), developer mode on, the headset settings *My body:
on* and *Bodies: on* (W4 looks at the mirror's and people's hands) and *Narration: on* (off by default since 24 December
2026; W9 listens to it), a second device (a laptop page or a second headset) for the room steps, the room's relay password at hand. Note the time each step starts: the headset's own run log is read
afterwards (`node tools/notes/notes.mjs list`, then `pull <id> --out <dir>`), and its events say what happened where
the eye could not: `xr` (a session's start and end), `hidden` and `shown` (standby), `blurred` and `unblurred` (the
Meta menu over the page), `inputs` (controllers and hands coming and going), `room` and `putback` (joins and places),
`quality` (a step of automatic quality). Its frame columns (`avg`, `p95`, `max`, `over`, `notes.mjs perf <run id>`) are
the frame-time reading of W6, W7 and W9: compare them with the run log of the release before on the same story.

**A step passes** when everything in its *Pass* column holds. Anything else is written down with the time and a
developer note from the headset (its voice says what was seen); the gate does not pass until it is understood. Write
each step's outcome in the *Result* column of a copy of this table in the gate's notes (the headset-runs page of the
day): *pass* or *fail*, the time it started, the run log's id and any note's id.

| # | Step (in this order) | Pass | Keep rows | Result / time / log and note ids |
| --- | --- | --- | --- | --- |
| W1 | **Standby and waking.** Open a story in VR, play a minute, take the headset off and wait until it sleeps (about 1 minute; the screen goes dark). Put it on again after 2 minutes. Point at the panel and press with each controller in turn; press Play and Pause. Then the same in AR. | The story is where it was, paused or playing as left; both controllers' rays move and their presses land at once, without opening the Meta menu; no frozen picture, no eye stuck to the head; in AR the scene stays where it was in the room. The run log shows `hidden` then `shown`, and no second `xr` start. | 1, 2, 4, 20 | |
| W2 | **Leaving AR through the Meta menu.** Enter AR in a story, then press the Meta button (the right controller's flat button) and, on the system bar that opens, quit the immersive session there (the bar's *Quit* or *Exit*, not the app's own Exit AR button). Enter AR again, three times in all. | AR comes back each time with the room visible (depth and passthrough as before), Sharp text unchanged, no step down in the headset settings; the Debug tab's Sharp text line never shows *AR asks for: ... (less than at first: ...)*. The run log shows a `blurred` just before each `xr` end. | 9, 12 | |
| W3 | **A room rejoin.** First alone: a fresh room (a new code), AR, *Calibrate*, spot A then spot B. Then join the laptop page to it, open a story at a circle. Let the headset sleep (as W1) for 3 minutes, wake it. Then close the browser tab, open the app again from its card and accept the room. | Alone: after spot B both crosses and the line between them stay, and the room panel says it is lined up. After waking: still in the room, aligned (the crosses where they were, the laptop's marker where the laptop is), the circle's story on show, no fall back to the Stories cards. After reopening: one rejoin, the place found again without a new calibration, no join repeated every 10 s (the run log shows one `room` join). | 18, 19, 20, 21, 22, 29 | |
| W4 | **Hands and controllers after standby.** Put the controllers down and use hands; let the headset sleep and wake (as W1); pinch on the panel and on the scene; pick the controllers up again. Then in the room of W3, put a second headset down unworn on a table for 2 minutes. | Hands and controllers each take over within a second and press where they point (the run log's `inputs` events at each change); the hands in the mirror and in people's bodies lie along the controller, not a quarter turned; the unworn headset's hands fade as still, no hands stuck in the air. | 4, 14, 16 | |
| W5 | **A hand in front of the scene in AR.** In AR with occlusion on (the headset settings, *Real world hides: yes*), open a story with a scene at arm's length; move a hand slowly through it, then hold it in front of the panel, first with *Sharp text* on (the default), then with it *off* (the Settings tab); then walk so a table edge cuts the scene. Then let the headset sleep (as W1) for 2 minutes and wake it: the hand again. | The hand hides the scene behind it and only that (smooth edges as set); no flicker or lag of the hand's outline over a second; with Sharp text on the panel is **not** hidden by the hand (a layer drawn over everything, by design, as the menu and labels on top), with Sharp text off it is hidden by the hand as the scene is; after the sleep the hand hides the scene again within a few seconds (the Debug tab's *Real world* line says *depth GPU*, not *depth stopped* or *leave AR*); depth sensing never pauses (the room stays visible throughout). The run log's `occl` events (`node tools/notes/notes.mjs occl <run id>`) say what occlusion did: `session`, `mode`, `state`, and after the sleep `renew` and `back`. | 12 | |
| W6 | **Sharp text up close.** With Sharp text on, open a story's panel, step close until it fills half the view, read a line of small print; open the headset menu and its Settings tab; let a chapter change while reading. | The text is crisp at reading distance and close up, the same as before the release under test; no blur for a frame when the panel changes. Frame time: the run log's `p95` and `over` for the minute of reading no worse than the release before on the same story. | 7, 8 | |
| W7 | **A story hand-over.** From the shell's Stories screen in VR open a story; from it go to another story through the menu; return to the Stories screen; open the studio; while one story is still loading, pick another. Then do it once in AR. | Each change happens inside the one session (no leave and re-enter: one `xr` start in the run log), the loading card is drawn while a story builds, the controllers keep working throughout, the place does not jump; a pick made during loading opens the story picked; the address bar is not touched while in the headset (on leaving, the address is the last story's). Frame time: the run log's `max` at each opening of the Stories screen no worse than the release before. | 3, 5, 6, 37 | |
| W8 | **Grip and placement.** In a story hold the grip and move the scene, turn it, let go; size it with both grips; Recenter; move your head close to the scene and walk round it; then in a life-size story (the pass story) grip the panel. | The scene follows the hand and stays where it is let go; Recenter puts it in front of you; with the head close nothing moves away, shrinks or vanishes (only the story's own gentle dims); in the life-size story only the panel moves. | 13 | |
| W9 | **Comfort.** Play one long story whole (the exposome or the dive), standing, then sitting; use the sticks to move and turn. | No judder or dropped frames that the eye notices at chapter changes, no step down of quality during an ordinary chapter (no `quality` event in the run log, the Debug tab's quality level stays), no sickness from the sticks' moves; sound plays and the narration follows the subtitles. Frame time: the run log's `avg`, `p95` and `over` chapter by chapter no worse than the release before on the same story. | 10, 11, 38 | |
| W10 | **A note without voice.** In the headset's settings for the browser (or when the Quest asks), refuse the microphone to the site; send a developer note from the headset menu; then allow the microphone again. | The note is sent and its notice says *Note sent without voice* and *No voice: ...* with the reason (the microphone refused or not answering), not a silent note. | 41 | |

## Stage 1's additions (v364, on r187)

About 15 minutes, after W1 to W10, on a release with r187 chosen (the Debug tab's *three* row, then *Reload now*). Same
rules as above; write each in the gate's notes.

- **S1. Additive glows over passthrough** look as before (the blend wrap).
- **S2. Name signs in a shared room** are drawn and readable.
- **S3. The studio with the owner's own scenes:** GLB and KTX2 load, the arrows (TransformControls) work, *Convert on a
  laptop* gives a GLB of about the size r128's gave.
- **S4. Lit stories:** lbi and anything Lambert-shaded (r187 shades Lambert per pixel, which compat cannot hold).
- **S5. See-through objects near the eye** (lbi, ppicell): the sort uses the left-eye camera.
- **S6. A note's snapshot head:** about 3 to 4 cm off on r187 (recorded by revision, `docs/spec/keep.md` row 45; mended in
  stage 2).
- **S7. r187's own depth:** the probe pictures from step 2, looked at as a decision for stage 2.
- **S8. The Quest Browser's version** on q3u is written down (the layer's hide was proven on Browser 157).
- **S9. Anything steps 6 to 8 listed.**

## Rows a worn headset cannot show

Some keep rows are faults of a headset nobody wears or of frame times no eye sees; they are held on the bench, not
here:

- Row 15 (a headset lying on a table reports two emulated hands): bench mode only; held by the bench run of
  `docs/headset-runs-2026-12-07.md` part 5. A bench job's pictures after a three.js step show whether a ray tip is drawn
  mid-eye.
- Row 8 (1.5 to 5 ms a frame for a sharp write), row 37 (one slow second frame at a Stories opening) and row 38 (the
  frame-time rules): measured on the bench (`bench.mjs whole <key>`, the `sharp.read` A/B, the budgets). W6, W7 and W9
  add the worn reading from the run log's frame columns, which shows a step back, not its cause.
- Row 39 (AudioParam events piling up on a stopped clock): only an unworn headset's clock stands still; held by a bench
  run (`docs/headset-runs-2026-12-06.md` parts 4 and 5).
- Row 43 (bench mode's end after twelve hours): a bench headset left twelve hours; nothing worn.

## Afterwards

- Pull the headset's run log and the room's (W3) and keep them with the gate's notes in the headset-runs page of the day.
- A failed step names its keep rows: the fault is looked for in their code first (`docs/spec/keep.md`, the *Where the
  fix lives* column).
- What this list cannot reach either: other people's headsets in the same room at an event, Quest 3S and Pico, a
  network that drops, the Quest's own refusal of a ninth saved anchor (keep row 22: it needs nine places saved on one
  site), and the studio's real floor in a room (keep row 44: the bench holds the fixed view only); say so in the
  gate's notes.
