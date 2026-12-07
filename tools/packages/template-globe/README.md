# A globe story package's sources (the globe template)

The template for a story whose scene is the Earth: `tools/packages/template/` with its set replaced by the globe
(7 December 2026; the airports story's look, from the shared globe parts in `tools/engine/`). Everything the template's
`README.md` says holds here (starting, the defaults, the rules, the timeline as data); this folder differs in five files:

- `sets/earth.js`: the Earth as a set (`globeSet`, its land drawn in the load's steps by `globePrep`), with a View
  control for explore mode (Whole, Europe).
- `engine/e2_scene.js`: your own copy of the default with the globe's options (`const GLOBE = globeOptions({ ... })`:
  explore's first view, named views, named places; colours and limits unsaid are the airports story's) and the lines
  `//#use @globe-look` and `//#use globeSet globePrep`.
- `timeline.json`: a two-chapter story on the globe as data: the camera on its views (`cam` events, `"view": "europe"`,
  `spin` in degrees of longitude), a label on a place by name (`"at": "vienna"`, one of `GLOBE.places`) and one by number
  (`"at": "35.7_139.7"`), a sound from a place, and the panel's lines (`line` events), the legend's among them.
- `engine/e3_story.js`: its words, each line named for the data, the labels fading as their place turns behind the
  globe (`labelFade`), and a legend in the panel (`legendHTML`, each line's time the data's: `[colour, words,
  'places.vienna']`).
- `engine/e4_explore.js`: the template's explore mode with the Earth as its scene.

Copy it as the template (`tools/packages/AUTHORING.md`, section 2, with `template-globe` for `template`), give
`story.json` `"needs": 320` or later, build, scan and check. `tools/packages/AUTHORING.md`, section 13, "A globe story",
says what to change first, and how to go on to the airports story's globe camera (tilted views, the short way round,
explore mode orbiting the globe: `@globecam`, `@globe-orbit`, `globeXR`).
