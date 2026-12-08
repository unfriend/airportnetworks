# A globe story package's sources (the globe template)

The template for a story whose scene is the Earth: `tools/packages/template/` with its set replaced by the globe
(7 December 2026; the airports story's look, from the shared globe parts in `tools/engine/`). Everything the template's
`README.md` says holds here (starting, the defaults, the rules, the timeline as data); this folder differs in these files:

- `sets/data.js` and `build.mjs`: the data names the places (`YOURKEY_DATA.places`, read by `e2_scene.js`'s
  `GLOBE.places`, and counted in `facts` for the words), listed first in `SETS` before the Earth.

- `sets/earth.js`: the Earth as a set (`globeSet`, its land drawn in the load's steps by `globePrep`), with a View
  control for explore mode (Whole, Europe).
- `engine/e2_scene.js`: the default scene extended (its first line `//#extend`, since F2, 8 December 2026: the default's
  lines and its later fixes stay yours) by the globe's options (`const GLOBE = globeOptions({ ... })`: explore's first
  view, named views, named places; colours and limits unsaid are the airports story's) and the lines
  `//#use @globe-look` and `//#use globeSet globePrep`.
- `timeline.json`: a two-chapter story on the globe as data: the camera on its views (`cam` events, `"view": "europe"`,
  `spin` in degrees of longitude), a label on a place by name (`"at": "vienna"`, one of `GLOBE.places`) and one by number
  (`"at": "35.7_139.7"`), a sound from a place, and the panel's lines (`line` events), the legend's among them; and the
  narration's timing (`narration`, F6: the story's own clock until `node tools/voice/narrate.mjs <key>` writes a voice's).
- `engine/e3_story.js`: its words (the count of places from the data, `FACTS.places`), each line named for the data, the labels fading as their place turns behind the
  globe (`labelFade`), and a legend in the panel (`legendHTML`, each line's time the data's: `[colour, words,
  'places.vienna']`).
- `engine/e4_explore.js`: the template's explore mode with the Earth as its scene. Both engine files hold the story's
  content alone, the rest the shared groups `@story-std`, `@story-end` and `@explore-std` (F3, 8 December 2026:
  `tools/engine/SPEC.md`, "The standard story and explore mode"); the set's order is `build.mjs`'s `SETS`.

Start one with `node tools/packages/new.mjs <key> --globe --build` (`--set <name>` names the Earth's set, `earth` when
unsaid; `tools/packages/AUTHORING.md`, "Quick start"), then `node tools/packages/check.mjs packages/<key> --load`. By
hand: copy it as the template (`tools/packages/AUTHORING.md`, section 2, with `template-globe` for `template`), give
`story.json` `"needs": 321` or later, build, scan and check. `tools/packages/AUTHORING.md`, section 13, "A globe story",
says what to change first, and how to go on to the airports story's globe camera (tilted views, the short way round,
explore mode orbiting the globe: `@globecam`, `@globe-orbit`, `globeXR`).
