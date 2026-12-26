# The arrivals hall

Set `hall` (`sets/hall.js`), the hall's light on the two figures (`sets/look.js`, `hallLight`), its models (`models/hall-*.py`,
`models/hall-park.mjs`) and data (`data/hall.bin`, 0.9 MB packed).

## What it is

A white house of one room on the Prater meadow in Vienna, 32 x 32 m inside (x -16 to 16, z -14 to 18), 6.9 m high, its roof at 7.5 m. An arrivals
hall by its bones (a glass front of 32 m, a sliding door in the back wall, one board, five joined seats, one suitcase), a clinic by its manner (a
seamless floor of ground resin, white panels 2 m wide with thin shadow gaps). Everything sits on a module of 4 m: posts, floor strips, the etched
panes of the left wall, the lights. The ceiling is of pale oak boards that run out through the glass under the roof that reaches out; six long lights
are let into it, and over your shoulder there is a roof light of 8 x 8 m whose two panels slide (`hall_roof`).

One time of day: a summer evening, 18:40, the sun 12.5 degrees up in the west (bearing 274), behind you on the left. It comes through clear slots
between the etched panes and lies in long bands on the floor. The roof is lit by the same sun a little higher (`H_SUNO`), as the outside's city is, so
that the house seen from above agrees with it.

The floor plan's rules: nothing coloured but the evening outside, the oak and the board's small gold; nothing brighter than the figures but the lights.

## Its parameters

- `hall_glass` 0 the clinic in evening sun, 1 the reading room for the glass figures. The windows go first, then the lights, and when it is dark a thin
  line shines along the floor and round the plinths.
- `hall_roof` 0 to 1: the roof light slides open. Above eye height 6.4 m the house from outside is drawn, and none of the view through its windows.
- `plinth_w`, `plinth_m` degrees; the plinths stand as high as the figures' feet (`ROOT.w.y`, or `plinth_up`): raised, they are fluted drums.
- `SETS.hall.board` = rows `[group 0 to 2, name, size, note]` replaces what the board shows (`HALL.rows`).
- Not a parameter, but the place: below `lw` -.42 the hall steps back as in a photograph (`uStep`): the same white, a quarter darker, a little cooler, and out of
  focus (the page's lens; in a headset the pictures' smaller copies). It was dimmed warmly at first, and looked brown and closed. From above, through the open roof, it is
  dimmer than the evening outside, so that the two stand out. `set.lit` (0 to 1) says how much of the light on the figures is the hall's; it is gone at `lw` -1.
- The arrivals board on a page is whole in the picture or not there (`stand`: farther back where the picture is narrow; `beside`: out of it once one is close to a figure);
  in a headset it stands a little aside (`HALL.aside`). When it is dark a small pool of light lies round each plinth (`hPool`) and the far floor stays nearly black.
- `set.stop`: the page's lens is closed down in the hall (figures and board both sharp) and opens as one comes close.

## Two ways of drawing one place

On a page the house, the glass front (one pane, on which the whole evening is worked out a pixel) and the floor (its mirror followed by rays) are drawn
with rich materials. In a headset (`near`, `sets/hall.js`) the same place is drawn for about a quarter of the cost; on a Quest 3 the whole
picture with both figures opened went from 13.7 to 8.8 ms (26 December 2026):

- the light of posts, ceiling, seats and plinths is worked out at the corners; walls read one lightmap;
- the sun on the floor is painted once with the page's own words (`hSunny`), 32 dots a metre, and read; so is the sun on the plinths: the ray that would light a
  point goes on to the floor, and there it is read. With it are painted a tile of the ground resin and one of the oak boards (the page uses that one too);
- the floor's mirror is one look into a small picture of the room, taken from its middle (`look6`: five faces, one a frame, again when the lamps have
  changed), found by the wall the thrown ray meets. The figures are mirrored and shadowed by their own outlines (below); board, seats and posts as soft patches laid on the floor;
- the evening is sheets at their real distances: sky and far wood 190 m, the wheel 146 m, the wood's edge 102 to 48 m, five birches, the garden 24 m, the lawn.
  So it has depth for two eyes, which the page's pane has not. As one comes close to a figure everything grows, and the wood and the sky would pass the far limit of the eye's
  picture: whatever is far is drawn in along its own ray, its order kept (`PULL`, `uFar`);
- no glass lies over the view, only its joints.

`peek('HALL').hs = 1` shows the headset's form on a page: the two must look like one place.

## Data and where it comes from

- `models/hall-place.py`: the house's mesh and its light, both our own. The light is worked out ahead by our own path tracer for four lamps apart (sun, sky and
  evening, ceiling, night), so that they can go up and down apart. It was worked out for a ceiling lit all over; the oak and its long lights came
  later. The floor's light is even in both cases, but it is not the lights' own.
- `models/hall-park.mjs` lists what stands round the hall, `models/hall-park.py` paints it: every tree of dive3's park within 460 m, from the City of Vienna's tree
  register (Datenquelle: Stadt Wien - data.wien.gv.at, CC BY 4.0) and dive3's own planting where the register is silent; the wheel is dive3's own
  model of the Riesenrad (its size and place are facts, its form ours). The glade before the house, the garden with its birches and the booths are invented.
- `models/hall-figures.py`: the outlines of the two figures seen from 32 sides, taken from `data/shell.bin` (its own sources are named there: MakeHuman, CC0;
  Human Reference Atlas and BodyParts3D, CC BY 4.0). **Run it again when the skins change**, then `hall-place.py`, or shadow and mirror show the old bodies;
  `HALL.feet` (where the soles stand, for the contact shade) is measured from the same skins.
- No pictures of real places or people are used.

## To rebuild

    node packages/inside/src/models/hall-park.mjs <folder>            what stands outside (the folder: outside the repository)
    HALL_TMP=<folder> node tools/forms/python.mjs packages/inside/src/models/hall-park.py out      the evening, a picture at a time (minutes each)
    HALL_TMP=<folder> node tools/forms/python.mjs packages/inside/src/models/hall-figures.py       the outlines
    HALL_TMP=<folder> node tools/forms/python.mjs packages/inside/src/models/hall-place.py         the house, its light, data/hall.bin

## What was thrown out

- A ceiling lit all over (white on white: the figures' heads were lost in it).
- Figures as capsules in shadow and mirror (their own outlines now).
- One see-through pane over the whole view in a headset (half of the hall's cost).
- The roof's planting as patches of noise (camouflage, from above; it is cushions of stonecrop now, `hRoofSkin`), and round clouds over the roof window.
- A warm dusk behind an open body (brown; the hall is white now, and soft).
- The sun's bands falling on the figures too (they stand in the shade between two bands, and only lost their edge).
