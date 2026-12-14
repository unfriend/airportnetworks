# The worn-headset list

Part of the spec for the three.js move (plan row TJ; `docs/spec/README.md`). What only a person wearing a Quest 3 can
check: the bench holds back every join a headset makes by itself, nobody wears its headsets, and a headset lying on a
table neither sleeps like a worn one nor has real hands (CLAUDE.md, "What the bench cannot show"). Run at each gate of
the three.js move (stage 1's end, each feature of stage 2) on the release under test, on `dev`, before `main` moves.

**Time:** about 30 to 45 minutes. **Who:** the owner, on q3u (or any Quest 3 that is not in bench mode). **Before:**
the release under test loaded (the headset menu's Debug tab names it), developer mode on, a second device (a laptop
page or a second headset) for the room steps, the room's relay password at hand. Note the time each step starts: the
headset's own run log is read afterwards (`node tools/notes/notes.mjs list`, then `pull <id> --out <dir>`), and its
`putback`, `room`, `session` and `aligned` events say what happened where the eye could not.

**A step passes** when everything in its *Pass* column holds. Anything else is written down with the time and a
developer note from the headset (its voice says what was seen); the gate does not pass until it is understood.

| # | Step (in this order) | Pass | Keep rows |
| --- | --- | --- | --- |
| W1 | **Standby and waking.** Open a story in VR, play a minute, take the headset off and wait until it sleeps (about 1 minute; the screen goes dark). Put it on again after 2 minutes. Point at the panel and press with each controller in turn; press Play and Pause. Then the same in AR. | The story is where it was, paused or playing as left; both controllers' rays move and their presses land at once, without opening the Meta menu; no frozen picture, no eye stuck to the head; in AR the scene stays where it was in the room. | 1, 2, 4, 20 |
| W2 | **Leaving AR through the Meta menu.** Enter AR in a story, then press the Meta button and choose to leave (Exit or Quit to the browser). Enter AR again, three times in all. | AR comes back each time with the room visible (depth and passthrough as before), Sharp text unchanged, no step down in the headset settings; the Debug tab shows no AR strike. | 9, 7, 12 |
| W3 | **A room rejoin.** Join a shared room from the headset (the laptop page in it too), calibrate (spot A, spot B), open a story at a circle. Let the headset sleep (as W1) for 3 minutes, wake it. Then close the browser tab, open the app again from its card and accept the room. | After waking: still in the room, aligned (the crosses where they were, the laptop's marker where the laptop is), the circle's story on show, no fall back to the Stories cards. After reopening: one rejoin, the place found again without a new calibration, no join repeated every 10 s (the run log shows one `room` join). | 18, 19, 20, 21, 22, 29 |
| W4 | **Hands and controllers after standby.** Put the controllers down and use hands; let the headset sleep and wake (as W1); pinch on the panel and on the scene; pick the controllers up again. Then in the room of W3, put a second headset down unworn on a table for 2 minutes. | Hands and controllers each take over within a second and press where they point; the hands in the mirror and in people's bodies lie along the controller, not a quarter turned; the unworn headset's hands fade as still, no hands stuck in the air, no ray tip drawn mid-eye. | 4, 14, 15, 16 |
| W5 | **A hand in front of the scene in AR.** In AR with occlusion on (the headset settings), open a story with a scene at arm's length; move a hand slowly through it, then hold it in front of the panel; then walk so a table edge cuts the scene. | The hand hides the scene behind it and only that (smooth edges as set); no flicker or lag of the hand's outline over a second; the panel is hidden by the hand too; depth sensing never pauses (the room stays visible throughout). | 12 |
| W6 | **Sharp text up close.** With Sharp text on, open a story's panel, step close until it fills half the view, read a line of small print; open the headset menu and its Settings tab; let a chapter change while reading. | The text is crisp at reading distance and close up, the same as before the release under test; no blur for a frame when the panel changes, no stutter when a chapter's panel is redrawn. | 7, 8, 37 |
| W7 | **A story hand-over.** From the shell's Stories screen in VR open a story; from it go to another story through the menu; return to the Stories screen; open the studio; while one story is still loading, pick another. Then do it once in AR. | Each change happens inside the one session (no leave and re-enter), the loading card is drawn while a story builds, the controllers keep working throughout, the place does not jump; a pick made during loading opens the story picked; the address bar is not touched while in the headset (on leaving, the address is the last story's). | 3, 5, 6, 34, 37 |
| W8 | **Grip and placement.** In a story hold the grip and move the scene, turn it, let go; size it with both grips; Recenter; move your head close to the scene and walk round it; then in a life-size story (the pass story) grip the panel. | The scene follows the hand and stays where it is let go; Recenter puts it in front of you; with the head close nothing moves away, shrinks or vanishes (only the story's own gentle dims); in the life-size story only the panel moves. | 13, 6 |
| W9 | **Comfort.** Play one long story whole (the exposome or the dive), standing, then sitting; use the sticks to move and turn. | No judder or dropped frames that the eye notices at chapter changes, no step down of quality during an ordinary chapter (the Debug tab's quality level stays), no sickness from the sticks' moves; sound plays and the narration follows the subtitles. | 10, 11, 38, 39 |

## Afterwards

- Pull the headset's run log and the room's (W3) and keep them with the gate's notes in the headset-runs page of the day.
- A failed step names its keep rows: the fault is looked for in their code first (`docs/spec/keep.md`, the *Where the
  fix lives* column).
- What this list cannot reach either: other people's headsets in the same room at an event, Quest 3S and Pico, a
  network that drops; say so in the gate's notes.
