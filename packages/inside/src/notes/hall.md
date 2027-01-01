# The arrivals hall

Set `hall` (`sets/hall.js`), the hall's light on the two figures (`sets/look.js`, `hallLight`), its models (`models/hall-*.py`,
`models/hall-park.mjs`, `models/hall-shots.mjs`) and data (`data/hall.bin`, 1.4 MB packed).

## What it is

A pavilion of one room on the Prater meadow in Vienna, 32 x 32 m inside (x -16 to 16, z -14 to 18), 6.9 m high, under a flat roof that reaches out
2.4 m all round (its upper side at 7.5 m). Everything sits on a module of 4 m: posts, printed panes, the lights; the glass has a slim bar every 2 m. Glass
stands in front, behind and round the two corners behind you; on the left, further on, panes with a fine white print that breaks the sun, the park pale behind them, and clear slots between them; on the right one
white wall of panels 2 m wide. An arrivals hall by its bones (the glass, a sliding door behind you, one board, five joined seats, one suitcase), a clinic by its
manner (a floor of large ground slabs, thin shadow gaps, light from above that shows no lamp). The ceiling is of pale oak and is the roof's underside outside too; six long lights are
let into it, each a trough a forearm deep with thin blades across, and eight slim round columns carry it in two rows, and over your shoulder there is a roof light of 8 x 8 m. It is one building: what one sees of it from the air is what one stands in.

One time of day: a summer evening, 18:40, the sun low behind you on the left. One bearing everywhere (270), three heights: 10.5 degrees in the hall (it has to
come in under the roof and lie long on the floor), 15 where the park is painted, 22 outdoors and on the roof (`H_SUNO`), as the city's sun is. It comes through the
clear corner, so that the figures stand in a broad field of it and throw their shadows long to the right; the shade is cool and comes from the sky and the lights.

The floor plan's rules: nothing coloured but the evening outside, the oak and the board's small gold; nothing brighter than the figures but the lights.

## Its parameters

- `hall_glass` 0 the clinic in evening sun, 1 the reading room for the glass figures. The windows go first, then the lights, and when it is dark a thin
  line shines along the floor and round the plinths.
- `hall_roof` 0 to 1: the roof opens. The roof light is one lid, a deep dark steel frame with nine panes in it, that lies on a kerb and runs back over the planting on two rails, 8.75 m, in one piece; the view comes in through the opening, and
  nothing else of the house gives way. What one passes is the roof's real thickness: the kerb, a shaft lined with the ceiling's oak stood on end, a thin ledge in it with a line of light. (Until 29 December 2026 two leaves slid apart and the roof parted layer by layer: a
  technical drawing, with the figures cut by its edges.)
- `plinth_w`, `plinth_m` degrees; the plinths stand as high as the figures' feet (`ROOT.w.y`, or `plinth_up`): raised, they are fluted drums. Each is .69 m wide (`DR`, as narrow as their feet let it be) and of a pale limestone, lighter than the floor's resin, with a round edge, the feet's own shade on it (`hFigure`) and the figure's turned with it.
  In glass, when the hall is dark, the edge has a line of light and under the feet lies a soft blue pool of it (`H_NIGHT`).
- The board has a row for each of the five organs one can go all the way into, by the word on the panel's button (`organ.<key>`) and its true size: letters of some .9 of a degree from a headset's seat. `SETS.hall.board` = rows `[organ, size]` replaces them (`HALL.rows`). Until 27 December 2026 it had sixteen in three groups, which nobody could read.
- Not a parameter, but the place: below `lw` -.42 the hall steps back as in a photograph (`uStep`): the same white, a quarter darker, a little cooler, and out of
  focus (the page's lens; in a headset the pictures' smaller copies). It was dimmed warmly at first, and looked brown and closed. From outside it is
  as bright as inside and a little warmer: a lit house in the evening. `set.lit` (0 to 1) says how much of the light on the figures is the hall's; it is gone at `lw` -1.
- The arrivals board on a page is whole in the picture or not there (`stand`: farther back where the picture is narrow; `beside`: out of it once one is close to a figure);
  in a headset it stands a little aside (`HALL.aside`). When it is dark a small pool of light lies round each plinth (`hPool`) and the far floor stays nearly black.
- With the real room behind it (AR) one is at home as long as the two are figurines: only the plinths' shade lies on one's own floor (`shade`). On the way out the house comes in one order, tied to `lw` alone (`uFront`): as figurines nothing lies under the two plinths but one's own floor; from .04 a stone comes out from under them and grows into the floor (to .24), the walls, columns, seats and the board rise out of it (`hSink`, from .215), and the roof, which lies drawn back on to the walls, closes again once one is above it (next line); all of it stands at `OUTSIDE.WHOLE` (.383), before the seat reaches the ceiling (.405), and only then the park itself stands round it. Till then one sees the painted park, and only through the windows (`hWin`). `test-outside.mjs --house` holds it: no hundredth of the way changes more than half as much again as those beside it. Never two grounds at once; coming down the same way back.
- The painted evening behind the walls rises with them and sinks again from `lw` .380 to .405 (`rise` in `sets/hall.js`), as the real park takes over: `test-outside.mjs --house` holds the two to one step.
- The roof never comes down past the eye. Its window, kerb and oak lining are drawn wider to all sides, `uMouth` times (4.8 at the most: then they lie on the walls), and back again when one is over them (`hRoof`; `lw` .52 to .74; on the way out from a closed room it opens from .29 to .40). Until 1 January 2027 the whole slab sank from fourteen metres up: a beige board across the view at `lw` .45, a black band between it and the walls at .33. In a room of one's own the painted evening behind the windows rises over their tops with thin edges (`uFront.z`), and what has not risen lies five centimetres under the floor and throws no shade on it (the baked light is taken out there: a black oval lay left of the card).
- The sky behind the windows is a photographed one (`models/hall-sky.py`: Poly Haven's *Kloppenheim 06* and *Hilly Terrain 01*, pure sky, CC0), the same as over the town (`models/vienna/sky.py`). The one before was one cloud streak laid over and over, all of them slanting one way.
- The board's words go out of focus into a plain dark board as the hall steps back (`uStep` 0 to .25): half sharp they were smeared bars.
- The reading room's dark (`hall_glass`) lifts by itself on the way out (`lw` .02 to .30): one leaves through the roof into the evening, and a black hall in a sunlit park looked like a fault.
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
- the slabs are laid by hand, as far as one sees: a joint nine millimetres wide, each slab a hair out of level (what it mirrors breaks at the joints) and a little more or less polished than the next;
- what makes it a building is one mesh in the round (`fitOf`): eight columns with their shadows in the painted floor (`hRow`) and a soft contact shade (`hFeet`), the white steel over the glass, a long oak seat let into
  the white wall with a line of light under its top, two pairs of oak doors with their bars. The wall is washed from a slot under the ceiling's edge. From `lw` 1.3 on, under a closed roof, none of it is drawn;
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
- The roof's planting as patches of noise (camouflage, from above), cushions of stonecrop after them (a pattern from 20 m), and a thin dry meadow (the meadow's own colour: the roof read as a pit in it): low rust and grey-green stonecrop now, `hRoofSkin`, behind a pale parapet, with the house's shade on the grass.
- Etched panes on the left wall that let light through and nothing else: from a headset's seat above the floor only grass was behind them, and they read as murk.
- A warm dusk behind an open body (brown; the hall is white now, and soft).
- The figures in the shade between two bands of sun: they stood in a flat noon with an evening outside. They stand in the sun now, and what they stood in is their own long shadow.
- A house that was a pavilion inside and a white box outside, seen into through a window: a grey tray with two pegs.
- A park of its own colour through the glass (pale, hazy, 19 dots a degree): the outdoors' own evening now, 25 dots a degree.
- Ray-traced glass and floor for the page alone.

- Two roof leaves that slid apart while the roof parted in layers (panels in halves, the figures cut by their edge): one lid on a kerb over an oak shaft.
- A seamless floor, a bare white wall and lamps as flat white strips: a room with no size.

## Still weak

- The leaves' shade on the printed panes comes again every 9.6 m, and the trees behind the house are paler than those before it (they stand against the sun's side in the haze).
- The birches and the lawn's sheet are lit once, for one evening: with `hall_glass` they only darken.
- The outdoors' own shadow of the house on its meadow is that of a solid box; the house lets the sun through under its roof.
- What the front glass gives back of the room is laid on the evening in a headset (no pane lies over the view), so posts have none of it.
