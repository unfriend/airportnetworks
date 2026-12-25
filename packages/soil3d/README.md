# The one that got away (`soil3d`)

A field trial of a wheat that holds on to its nitrogen, told in one shot without a cut: one grain of fertiliser, one of its atoms, and what becomes of it in the ground. After the story *Holding on to nitrogen* (`packages/soil`), whose data it takes unchanged.

How it is built, who owns which file and how to look at it: `src/SPEC.md`.

## Where things come from

| What | Source | Licence or leave |
| --- | --- | --- |
| Every number of the trial, the kinds of microbe, the network | `packages/soil/src/sets/data.js` and `sdata.js`, taken by the build as they are; the field trial of Marina Montserrat Díez and colleagues (University of Vienna, JIRCAS, University of Thessaly, Université Lyon 1) | unpublished; used with the authors' permission. Nothing is worked out anew here (`src/test-data.mjs` holds it) |
| The enzyme, atom by atom (`src/sets/enzyme-data.js`) | Protein Data Bank 9CL6, ammonia monooxygenase of *Nitrosomonas europaea*; "Structures of methane and ammonia monooxygenases in native membranes", PNAS 2025; electron microscopy, 2.8 ångströms; the atoms that can be seen from outside, by `src/models/enzyme.mjs`. The downloaded files are not in the repository | CC0 |
| What stands round the enzyme, as small surfaces (the same file and tool) | Protein Data Bank 8C8R (coat protein of the marine ammonia-oxidising archaeon *Nitrosopumilus maritimus*, in place on the cell), 9QF4 (ribosome, *Pyrococcus furiosus*), 6QUM (ATP synthase of the archaeal kind, *Thermus thermophilus*), 7ATE (cytochrome c oxidase, *Paracoccus denitrificans*), 1GTM (glutamate dehydrogenase, *Pyrococcus furiosus*), 1PMA (proteasome, *Thermoplasma acidophilum*), 1JNY (elongation factor 1-alpha, *Saccharolobus solfataricus*). Relatives' shapes as stand-ins; which stands where is ours | CC0 |
| The wheat with the borrowed arm | Subbarao et al., "Enlisting wild grass genes to combat nitrification in wheat farming", PNAS 2021 | cited |
| The warming effect of nitrous oxide (273 times that of carbon dioxide over 100 years) | IPCC, Sixth Assessment Report | cited |
| The voice (`audio/narration.mp3`) | synthetic: Kokoro, by `tools/voice/narrate.mjs` | as for the other stories |
| Light (its daylight; the makers of its things and the lens are shared parts), level system, build | `packages/infection/src` of this repository, copied and adapted | ours |

Everything else that is seen is drawn by the code: no photograph, no scan, no picture from the slides.

## What is measured, and what is ours

- **The data's**: leaf green, nitrate, the jars' gas, how many kinds answer what, who is linked with whom, where a light hangs in the net.
- **To true size, drawn after general knowledge**: wheat, root, root hairs (12 micrometres), springtail, threadworm, fungus threads, the archaeon (0.8 micrometres), the second runner, the enzyme (about 10 nanometres), the dividing cell with its 42 chromosomes (28 in the wild grass).
- **Ours**: which plot lies where (the plot map is not given), how tall the wheat is on each day, how the crumbs lie, how many microbes stand on ours, the tints (ammonium amber, nitrate blue, nitrous oxide lilac, the one atom white), the haze round the roots, how fast anything passes.
- **A stand-in, said so on the panel**: the bacterial enzyme for the archaeon's own, which is not fully known; the line of trees and the roofs for a site that is not given.

## Never

A link is not an interaction and nobody is a keystone. We never say that the wheat changes the microbiome, nor that the line changes nothing: *no clear change*, *strong indications, not yet proof*. No number of a single kind in the data, no picture from the slides, no address.
