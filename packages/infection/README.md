# The stowaway

How an infection finds its way to you: a flu virus that cannot take a single step, followed in one unbroken zoom from the world's airline network, down to the arrivals hall of
Vienna's airport, into a nose, onto a cell, into its nucleus, and out again; then the same way once more, with a link of it cut at every scale.

Made by the app's authors. British English. No patient data; the outbreak is a model, no forecast.

- `src/SPEC.md`: the design: the one world, its scales, what each must keep to, the colours, the sources and their terms.
- `src/score.mjs`: every word, the voice's lengths, the way of the view and everything that moves; it writes `src/timeline.json`, `src/text.json` and `src/sets/way.js`.

Build: `node packages/infection/src/score.mjs && node packages/infection/src/build.mjs && node tools/packages/scan.mjs`, then
`node tools/packages/check.mjs packages/infection --load`.
