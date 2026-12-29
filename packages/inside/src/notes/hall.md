# The arrivals hall

Set `hall` (`sets/hall.js`), the hall's light on the two figures (`sets/look.js`, `hallLight`), its models (`models/hall-*.py`,
`models/hall-park.mjs`, `models/hall-shots.mjs`) and data (`data/hall.bin`, 1.4 MB packed).

## What it is

A pavilion of one room on the Prater meadow in Vienna, 32 x 32 m inside (x -16 to 16, z -14 to 18), 6.9 m high, under a flat roof that reaches out
2.4 m all round (its upper side at 7.5 m). Everything sits on a module of 4 m: posts, etched panes, the lights; the glass has a slim bar every 2 m. Glass
stands in front, behind and round the two corners behind you; on the left, further on, etched panes with clear slots between them; on the right one
white wall of panels 2 m wide. An arrivals hall by its bones (the glass, a sliding door behind you, one board, five joined seats, one suitcase), a clinic by its
manner (a seamless floor of ground resin, thin shadow gaps). The ceiling is of pale oak and is the roof's underside outside too; six long lights are
let into it, and over your shoulder there is a roof light of 8 x 8 m. It is one building: what one sees of it from the air is what one stands in.

One time of day: a summer evening, 18:40, the sun low behind you on the left. One bearing everywhere (270), three heights: 10.5 degrees in the hall (it has to
come in under the roof and lie long on the floor), 15 where the park is painted, 22 outdoors and on the roof (`H_SUNO`), as the city's sun is. It comes through the
clear corner, so that the figures stand in a broad field of it and throw their shadows long to the right; the shade is cool and comes from the sky and the lights.

The floor plan's rules: nothing coloured but the evening outside, the oak and the board's small gold; nothing brighter than the figures but the lights.

## Its parameters

- `hall_glass` 0 the clinic in evening sun, 1 the reading room for the glass figures. The windows go first, then the lights, and when it is dark a thin
  line shines along the floor and round the plinths.
- `hall_roof` 0 to 1: the roof opens. The two leaves of the roof light slide first; then, on the way through it (`lw` 1.34 to .76), the roof itself parts layer by
  layer, the planting, the slab, the beams, the oak, each a hand further than the one under it, so that its cut edge reads as an architect's section (`uCut`,
  `hHole`, `PART`); it closes again over one's head, the oak first (`lw` .40 to .10, `SHUT`). Which layer is where follows the place (`lw`), not the clock: seeking works.
- `plinth_w`, `plinth_m` degrees; the plinths stand as high as the figures' feet (`ROOT.w.y`, or `plinth_up`): raised, they are fluted drums. Each is .69 m wide (`DR`, as narrow as their feet let it be) and of a pale limestone, lighter than the floor's resin, with a round edge, the feet's own shade on it (`hFigure`) and the figure's turned with it.
  In glass, when the hall is dark, the edge has a line of light and under the feet lies a soft blue pool of it (`H_NIGHT`).
- The board has a row for each of the five organs one can go all the way into, by the word on the panel's button (`organ.<key>`) and its true size: letters of some .9 of a degree from a headset's seat. `SETS.hall.board` = rows `[organ, size]` replaces them (`HALL.rows`). Until 27 December 2026 it had sixteen in three groups, which nobody could read.
- Not a parameter, but the place: below `lw` -.42 the hall steps back as in a photograph (`uStep`): the same white, a quarter darker, a little cooler, and out of
  focus (the page's lens; in a headset the pictures' smaller copies). It was dimmed warmly at first, and looked brown and closed. From outside it is
  as bright as inside and a little warmer: a lit house in the evening. `set.lit` (0 to 1) says how much of the light on the figures is the hall's; it is gone at `lw` -1.
- The arrivals board on a page is whole in the picture or not there (`stand`: farther back where the picture is narrow; `beside`: out of it once one is close to a figure);
  in a headset it stands a little aside (`HALL.aside`). When it is dark a small pool of light lies round each plinth (`hPool`) and the far floor stays nearly black.
- With the real room behind it (AR) the house stands whole on its meadow as long as one is outside; the roof goes from `lw` .95 to .56, walls and floor from .56 to .34, with the park, and at home the two
  stand on their plinths in the room one is in, with only the plinths' shade on its floor (`uHouse`, `uRoomy`, `shade`).
- `set.stop`: the page's lens is closed down in the hall (figures and board both sharp) and opens as one comes close.

## How it is drawn

One way for the page and the headset (there were two until 27 December 2026; they never looked quite like one place). Nine tenths of what the hall costs in a headset are pixels, so whatever fills the
view reads a few pictures and reckons little:

- the light of posts, bars, ceiling, seats and plinths is worked out at the corners; the wall reads one lightmap;
- the sun on floor, paving and wall is painted once (`hSunny`, `hSunAll`: posts, bars, the door's frame and the etched panes in its way), 32 dots a metre, and read; so is the sun on the plinths: the ray that
  would light a point goes on to the floor, and there it is read. With it are painted a tile of the ground resin and one of the oak boards;
- the floor's mirror is one look into a small picture of the room, taken from its middle (`look6`: five faces, one a frame, again when the lamps have
  changed), found by the wall the thrown ray meets. The figures are mirrored and shadowed by their own outlines (below); board, seats and posts as soft patches laid on the floor;
- the evening is sheets at their real distances, all the way round: sky and far trees 190 m, the wheel 146 m (its ring turns, its cabins hang), the nearer trees and the few people 74 m, the lawn as it lies. Three birches
  before the front glass are in the round, so that something near moves against it all. As one comes close to a figure everything grows, and the wood and the sky would pass the
  far limit of the eye's picture: whatever is far is drawn in along its own ray, its order kept (`PULL`, `uFar`);
- the glass itself is drawn from outside (sky and lawn in it) and, on a page, from inside (a faint picture of the room); in a headset no pane lies over the view from inside, only posts and bars;
- the roof seen from above is one mesh (`shellOf`): its shader draws planting, gravel, slabs, the section's faces, the oak edge, the metal cap, the paving.

## Data and where it comes from

- `models/hall-place.py`: the house's mesh and its light, both our own. The light is worked out ahead by our own path tracer for four lamps apart (sun, sky and
  evening, ceiling, night), so that they can go up and down apart. It was worked out for a ceiling lit all over; the oak and its long lights came
  later. The floor's light is even in both cases, but it is not the lights' own.
- `models/hall-park.mjs` lists what stands round the hall, `models/hall-park.py` paints it, leaf by leaf and the lawn blade by blade: every tree of dive3's park within 460 m, from the City of Vienna's tree
  register (Datenquelle: Stadt Wien - data.wien.gv.at, CC BY 4.0) and dive3's own planting where the register is silent; the wheel is dive3's own
  model of the Riesenrad (its size and place are facts, its form ours). The glade before the house is invented (trees that would keep the sun off the figures are left out).
- `models/hall-shots.mjs` photographs what the painter takes from the outdoors' own scene (`wings/outside.html`): its sky, the small houses and rides, the few people. **Run it again, then `hall-park.py
  wood far`, when the outdoors' sky or fair changes**, or one evening outside and another through the glass meet at `lw` .3.
- `models/hall-birch.py`: the three birches in the round and the tufts of grass on the roof, both our own.
- `models/hall-figures.py`: the outlines of the two figures seen from 32 sides, taken from `data/shell.bin` (its own sources are named there: MakeHuman, CC0;
  Human Reference Atlas and BodyParts3D, CC BY 4.0). **Run it again when the skins change**, then `hall-place.py`, or shadow and mirror show the old bodies (`--into` writes the outlines straight into `data/hall.bin`,
  with no dead bytes left behind, when nothing else of the hall has changed);
  `HALL.feet` (where the soles stand, for the contact shade) is measured from the same skins.
- No pictures of real places or people are used.

## To rebuild

    node packages/inside/src/models/hall-park.mjs <folder>            what stands outside (the folder: outside the repository)
    node packages/inside/src/models/hall-shots.mjs <folder>/../cap     the outdoors' sky, fair and people
    HALL_TMP=<folder> node tools/forms/python.mjs packages/inside/src/models/hall-park.py far      the evening, a picture at a time (minutes each: wood far ground ferris)
    HALL_TMP=<folder> node tools/forms/python.mjs packages/inside/src/models/hall-birch.py         the birches, the roof's tufts
    HALL_TMP=<folder> node tools/forms/python.mjs packages/inside/src/models/hall-figures.py       the outlines
    HALL_TMP=<folder> node tools/forms/python.mjs packages/inside/src/models/hall-place.py         the house, its light, data/hall.bin

## What was thrown out

- Plinths of the floor's own grey, .90 m wide: from the door two plain ovals on which the feet did not stand.
- A ceiling lit all over (white on white: the figures' heads were lost in it).
- Figures as capsules in shadow and mirror (their own outlines now).
- One see-through pane over the whole view in a headset (half of the hall's cost).
- The roof's planting as patches of noise (camouflage, from above), and cushions of stonecrop after them (a pattern from 20 m): a thin dry meadow now, `hRoofSkin`, with real tufts in it.
- A warm dusk behind an open body (brown; the hall is white now, and soft).
- The figures in the shade between two bands of sun: they stood in a flat noon with an evening outside. They stand in the sun now, and what they stood in is their own long shadow.
- A house that was a pavilion inside and a white box outside, seen into through a window: a grey tray with two pegs.
- A park of its own colour through the glass (pale, hazy, 19 dots a degree): the outdoors' own evening now, 25 dots a degree.
- Ray-traced glass and floor for the page alone.

## Still weak

- The leaves' shade on the etched panes comes again every 9.6 m, and the trees behind the house are paler than those before it (they stand against the sun's side in the haze).
- The birches and the lawn's sheet are lit once, for one evening: with `hall_glass` they only darken.
- The outdoors' own shadow of the house on its meadow is that of a solid box; the house lets the sun through under its roof.
- What the front glass gives back of the room is laid on the evening in a headset (no pane lies over the view), so posts have none of it.
