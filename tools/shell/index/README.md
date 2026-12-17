# The parts of `index.html`

`index.html` (the app shell: its head and style, the page, the `HOST` script) is these files joined in the order of
their names, byte for byte, by `node tools/paste.mjs`. Edit a part here, never `index.html` itself, then run
`node tools/paste.mjs` and commit both (`--check` says when they are out of step). A `.js` part is script alone, an
`.html` part holds a tag line. `tools/release.mjs` writes its stamps into the parts that hold them, then pastes.
`node tools/paste.mjs --list index.html` shows which lines each part holds; `--where index.html:<line>` finds a line.

## The parts

Each part is cut where one `HOST.<module>` ends and the next begins (with the comment above it), and named for what it
holds. The order is the load order: `HOST.xr` is one closure in 05, and 06 and 07 add to it with `Object.assign`, so they
must stay after it.

| Part | What it holds |
| --- | --- |
| `01-head-and-style.html` | the head and the shell's CSS |
| `02-body.html` | the page's DOM, the script tags before the shell's script, and its opening |
| `03-host-and-renderer.js` | the `HOST` object (the list, `shell`, `makeRenderer`) and `HOST_REC`, the story's listeners recorded |
| `04-sound.js` | the settings' table `HOST.settings` (its store and the defs of `sfx.js` and `occlusion.js`), `HOST.inXR` and the sound system, `HOST.audio` |
| `05-headset-session-and-quality.js` | `HOST.xr`: what a session asks for, the look and narration settings, refresh rate, automatic quality |
| `06-sticks.js` | moving with the sticks in VR (added to `HOST.xr`) and the bench's fixed view |
| `07-sharp-text.js` | sharp text, the panels as WebXR layers (added to `HOST.xr`) |
| `08-session-and-anchors.js` | the `HOST.session` setter and anchored placement, `HOST.anchor` |
| `09-story-loading.js` | a story's file loaded: `HOST.fingerprint`, `HOST.fp`, `HOST.load`, `HOST.loadSrc`, `HOST.loadLate` |
| `10-story-packages.js` | `HOST.storyApi` and the story packages, `HOST.packages` |
| `11-modules-extras-and-miniatures.js` | the app's root (`HOST.appGen`, `HOST.appRoot`), `HOST.quietly`, the modules on demand (`HOST.mods`) and `HOST.flightLoad`, the extras (`HOST.extras`), `HOST.pkgUrl`, the miniatures (`HOST.lowpoly`, `HOST.lowpolyUrl`) |
| `12-loading-card.js` | the loading card and scene, `HOST.loading`, and `HOST.progress` |
| `13-inputs-guard-and-frame-counts.js` | controllers after standby, `HOST.inputsGuard`, and the story's frame counted, `HOST.perf` |
| `14-starting-and-swapping-stories.js` | `HOST.teardown`, `stories`, `stage`, `meta`, `start`, `run`, `next`, `swap`, `rerun`, `place`, `putPlace`, `go` |
| `15-links-out.js` | the link gate, `HOST.link`, and `#linkend` |
| `16-menu-and-address.js` | the two sets of cards, `HOST.menu`; the address and title: `urlLater`, `addr`, `setUrl`, `chrome`, `count` |
| `17-sound-check-and-repeat.js` | Sound check on the page, `HOST.soundCheck`; Repeat, `HOST.repeat`, `setRepeat`, `toggleRepeat` |
| `18-slideshow-and-panels.js` | the slideshow, `HOST.slides`, and panels per story, `HOST.panels` |
| `19-focus-phones-and-back-button.js` | focus mode, `HOST.focus`; phones and tablets, `HOST.handheld`; the back button, `HOST.hist` |
| `20-developer-mode.js` | developer mode and What is new, `HOST.dev` |
| `21-story-end-and-picker.js` | `HOST.ended` (Repeat at a story's end), `HOST.openPicker`, `HOST.closePicker` |
| `22-live-updates.js` | hot reload and live updates, `HOST.live`, and a room's story this device lacks, `HOST.unknown` |
| `23-cards.html` | the script's end, the tags for `sfx.js`, `shared.js` and `home.js`, and the Stories screen's cards, `HOST.cards` |
| `24-story-copy-and-editor.js` | a story's copy (arrangements) and its editor, `HOST.arrange` |
| `25-start-page.js` | the start page with no story, `HOST.bare` |
| `26-boot-and-offline.html` | the boot, the service worker, `HOST.reloadIfUpdated`, all stories offline (`HOST.offline`), Install, and the page's end |

## From the old parts to the new (17 December 2026)

Until 17 December 2026 there were ten parts. A reference such as `06:1164` (part 06, its line 1164) in
`docs/history/review-2026-12-17/` or an older doc is found here: the old part's lines, and the new part that holds them.
The new part's line is the old line less the first line of the range, plus one, plus the lines the new part holds
before it (only `24-story-copy-and-editor.js` holds two ranges: old 09's 356 lines, then old 10's). `index.html`'s own
lines did not change.

| Old part | Its lines | Now in |
| --- | --- | --- |
| `01-head-and-style.html` | 1-722 | `01-head-and-style.html` |
| `02-body.html` | 1-217 | `02-body.html` |
| `03-host-and-sound.js` | 1-99 | `03-host-and-renderer.js` |
| `03-host-and-sound.js` | 100-782 | `04-sound.js` |
| `04-headset-session-and-quality.js` | 1-777 | `05-headset-session-and-quality.js` |
| `05-sticks-sharp-text-and-anchors.js` | 1-362 | `06-sticks.js` |
| `05-sticks-sharp-text-and-anchors.js` | 363-626 | `07-sharp-text.js` |
| `05-sticks-sharp-text-and-anchors.js` | 627-869 | `08-session-and-anchors.js` |
| `05-sticks-sharp-text-and-anchors.js` | 870-989 | `09-story-loading.js` |
| `06-packages-and-loading.js` | 1-111 | `10-story-packages.js` |
| `06-packages-and-loading.js` | 112-539 | `11-modules-extras-and-miniatures.js` |
| `06-packages-and-loading.js` | 540-701 | `12-loading-card.js` |
| `06-packages-and-loading.js` | 702-967 | `13-inputs-guard-and-frame-counts.js` |
| `06-packages-and-loading.js` | 968-1173 | `14-starting-and-swapping-stories.js` |
| `06-packages-and-loading.js` | 1174-1259 | `15-links-out.js` |
| `06-packages-and-loading.js` | 1260-1409 | `16-menu-and-address.js` |
| `06-packages-and-loading.js` | 1410-1453 | `17-sound-check-and-repeat.js` |
| `06-packages-and-loading.js` | 1454-1521 | `18-slideshow-and-panels.js` |
| `07-focus-phones-and-developer-mode.js` | 1-416 | `19-focus-phones-and-back-button.js` |
| `07-focus-phones-and-developer-mode.js` | 417-624 | `20-developer-mode.js` |
| `07-focus-phones-and-developer-mode.js` | 625-665 | `21-story-end-and-picker.js` |
| `08-live-updates.js` | 1-574 | `22-live-updates.js` |
| `09-cards-and-story-copy.html` | 1-31 | `23-cards.html` |
| `09-cards-and-story-copy.html` | 32-387 | `24-story-copy-and-editor.js` (its lines 1-356) |
| `10-copy-editor-and-offline.html` | 1-499 | `24-story-copy-and-editor.js` (its lines 357-855) |
| `10-copy-editor-and-offline.html` | 500-648 | `25-start-page.js` |
| `10-copy-editor-and-offline.html` | 649-936 | `26-boot-and-offline.html` |

So `06:1164` is `14-starting-and-swapping-stories.js` line 197 (1164 - 968 + 1).
