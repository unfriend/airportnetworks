# A globe story package's sources (the globe template)

The template for a story whose scene is the Earth: `tools/packages/template/` with its set replaced by the globe
(7 December 2026; the airports story's look, from the shared globe parts in `tools/engine/`). Everything the template's
`README.md` says holds here (starting, the defaults, the rules); this folder differs in four files:

- `sets/earth.js`: the Earth as a set (`globeSet`, its land drawn in the load's steps by `globePrep`), with a View
  control for explore mode (Whole, Europe).
- `engine/e2_scene.js`: your own copy of the default with the globe's options (`const GLOBE = globeOptions({ ... })`:
  explore's first view, named views, named places; colours and limits unsaid are the airports story's) and the lines
  `//#use @globe-look` and `//#use globeSet globePrep`.
- `engine/e3_story.js`: a two-chapter story on the globe: the camera on its views (`cam(t, 'earth', 'europe', spin)`),
  a label on a place by name (`'vienna'`, one of `GLOBE.places`) and one by number (`'35.7_139.7'`), each fading as its
  place turns behind the globe (`labelFade`), and a legend in the panel (`legendHTML`).
- `engine/e4_explore.js`: the template's explore mode with the Earth as its scene.

Copy it as the template (`tools/packages/AUTHORING.md`, section 2, with `template-globe` for `template`), give
`story.json` `"needs": 318` or later, build, scan and check. `tools/packages/AUTHORING.md`, section 13, "A globe story",
says what to change first, and how to go on to the airports story's globe camera (tilted views, the short way round,
explore mode orbiting the globe: `@globecam`, `@globe-orbit`, `globeXR`).
