# The stowaway

How an infection finds its way to you: a flu virus that cannot take a single step, followed in one unbroken zoom from the world's airline network, down to the arrivals hall of
Vienna's airport, into a nose, onto a cell, into its nucleus, and out again; then the same way once more, with a link of it cut at every scale.

Made by the app's authors. British English. No patient data; the outbreak is a model, no forecast.

- `src/SPEC.md`: the design: the one world, its scales, what each must keep to, the colours, the sources and their terms.
- `src/script.mjs`: every word, the way of the view and everything that moves, by the line it belongs to; `node tools/story/score.mjs infection` writes `src/timeline.json`, `src/text.json`'s story part and `src/sets/way.js` from it (`tools/story/README.md`, "The script").

Build: `node tools/story/score.mjs infection && node packages/infection/src/build.mjs && node tools/packages/scan.mjs`, then
`node tools/packages/check.mjs packages/infection --load`.

## Sources and their terms

Only numbers and shapes worked out from these are in the package, never the downloads; how each was made is in `src/notes/<set>.md`.

- Airports and routes: OpenFlights, 2014 (ODbL). Earth, city lights, sea ice, relief: NASA Earth Observatory (Blue Marble, Black Marble 2016), NASA GIBS, NOAA NCEI (ETOPO 2022),
  NOAA CoastWatch, JAXA, Natural Earth.
- The outbreak and the distance that turns it into a wave: worked out here after Brockmann and Helbing, *Science* 342:1337 (2013). A model, not a forecast.
- The people: MakeHuman community assets (CC0), mixed anew; portraits of nobody.
- The inside of the head: BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution 4.0 International (this line travels with anything made from it).
- The lining of the airway: drawn after open electron micrographs (Dartmouth Electron Microscope Facility, public domain; Wellcome Collection, CC BY). None of the pictures is in the files.
- The virus, the hooks, the scissors, the motors, the threads, the gate and the ribosomes: Protein Data Bank (CC0): 3LZG, 4B7R, 1QU1, 6Y5G, 6Y5K, 4BBL, 4WSB, 1IGT, 7Z8F, 6DPU, 6WM2, 7R5J, 4UG0.
- The map of proteins: Menche et al., *Science* 347:1257601 (2015), © AAAS 2015, used with the permission of Jörg Menche, an author. The flu's partners: IntAct, Del Toro et al., *Nucleic Acids Res.* 50:D648 (2022) (CC BY 4.0).
- What the story says about flu: Lakdawala et al., *Nature* 526:122 (2015); Harris et al., *PNAS* 103:19123 (2006); Cohen et al., *Virology Journal* 10:321 (2013); Lakadamyali et al., *PNAS*
  100:9280 (2003); Benton et al., *Nature* 583:150 (2020).
