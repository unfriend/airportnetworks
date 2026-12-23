# The ropes (`src/sets/twin.js`)

The chapters "A rope of fourteen strands" and "The arm and the heart", the way into "What it's good for", and explore mode's scene *Ropes*: a disease group's genes as a rope of silk, a thread a gene, a strand an endotype. Two ropes at most, any two of the thirteen groups (`twin_ga`, `twin_gb`; the story's are congenital myopathies, 240 genes, and hereditary cardiomyopathies, 116).

## What is measured, what is drawn

| Thing | From where |
| --- | --- |
| One thread a gene; which genes are in a group; the strands, their names and how many threads each has | the authors' (`NMD_DATA`, read through `src/sets/data.js`). A strand's thickness is its number of genes |
| The 29 threads that go from one rope into the other | the genes in both groups, counted from the authors' lists. Each is one thread, in both ropes |
| The links | the authors' links between proteins, in whatever tissue, as `MUSCLE_DATA.cross` counts them. `twin_links` 1: the 60 between genes known before, each known in the one group alone. 2: the 484 between genes of the two whole modules, each in the one alone. The 60 are **not** all among the 484: 25 are; the other 35 end at a gene that the walk has since put into both modules, and these go out as the rest come in, so that each number is what is seen |
| The two strands that meet, and the seven threads that join them | the pair of strands with most genes in common, found by counting (endotype 13 and endotype 7, both named for sarcomere organisation) |
| The gold thread | TTN, in both ropes. Its loop from one rope to the other is **drawn** |
| The three strands that come forward | the story's choice (`MUSCLE_DATA.PICKS`); in another group the three with most known genes. Up to five known genes are named, the most visited first |
| Colours | the authors' colour a group; the shade from strand to strand and thread to thread is **drawn** and means nothing |
| Where a strand lies in the rope, how the rope is laid, where along it a thread leaves, the order of the fan, the loose fibres | **drawn**. Nothing is to be read from a place along a rope. In the veil a gene stands near the middle of its partners, only to make the lines cross less |

Any other two groups: at most 520 links are drawn, those between known genes first, then an even pick. Nine of the 78 pairs have more (up to 1,768, motor and sensory nerve with ataxias).

No patient, variant or donor data. Nothing was downloaded into the files: no models, no pictures, no `data/twin.bin`; all is worked out from `data.js` as the scene is built. References looked at only: Gabriel Dawe's Plexus, Tomás Saraceno, Chiharu Shiota, Jesús Rafael Soto; laid rope and silk from general knowledge.

## How it is made

There is no generator to run. `fan`, `place` and `thread` say where a thread runs, from the params and the time. They are written once, in numbers alone, and used twice: as JavaScript for the labels and the ray, and, through `glsl()`, as the vertex shader's own. So in these three: a vector's name begins with `V` and has a declaration to itself, every other name is a number, every number has its point (`2.0`), no other calls than GLSL has.

- A thread is a strip of 56 pieces with a ridge along its middle, turned to the eye; the round shape, the filaments and the silk's sheen (light along the thread, not across it) are the fragment shader's. A thread thinner than two thirds of a pixel is drawn at that and covers less (`alphaToCoverage`; in AR it is drawn full).
- `update` sets about 200 vectors, a strand and a rope at a time, and allocates nothing. `group()` writes the attributes, only when a group changes.
- Shared thread: both ropes draw their own half; as `twin_shared` rises each lets go from its free end inwards, and where the two meet they are one line.
- Coming in from `stack` the rope is `join.rope`'s own lay (twist 2.2, inner 4) and tightens to `LAY` (3.9, -6.5) as it comes; going out, at `twin_part` 1, it is `MUSCLE_DATA.ropeOn` to the number, which is where `arm` takes over. It comes and goes by how thick its threads are, never by fading.
- `SETS.twin.fit`: the page's camera travels all the time from one view to the next, so the frame just before a view's moment is already that view: a view has to hold what is on show before it as well.

## Weak

- Not seen on a headset: the vertex shader is long (each vertex works out its thread twice), and `cost.mjs` counts pixels, not that.
- From 0.4 m a thread of a strand that has come forward is a smooth rod with only a few filaments on it.
- The shared threads all lean the same way, and from the side they are white rather than coloured until close to the ropes.
- The loose fibres are hardly seen from the seat.
- A change of group takes 5 to 110 ms on this machine, at one press.
- In AR what goes back into the dark goes dark, so against a light room it stands out more than on the page.
