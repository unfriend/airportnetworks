# The way into the nose (set `ns_cut`, the flu story's `head`) and the ground a virus lands on (`sets/mol_flu.js`)

One flies through the midline of the head into the nose, past the folds, down to the level upper side of the lower one, and there into the lining: its lawn of hairs, the row of cells under it broken open, one cell, and the
skin between its hairs. In the wing (`src/wings/nose.mjs`) the flu story's SITE lies there; its head, its hairs and its virus come with it. Till 30 December 2026 one flew on to a plate, the folds cut across, with a slot beside it.

- **One cut head** (`NOSEHEAD` in ns_cut.js). That story's head is bent to the outline of the head one flies into, hers or his, so that the two are one (`src/models/ns_bend.py` reads how from the two people's own cut heads and writes
  `bend` into `data/ns_air.bin`: right to .02 mm in the middle, .4 mm at worst one place in a hundred; no place moves by more than 3.7 cm). It takes the place of the person's own between -.50 and -.67, in a ball that grows (`SETS.shell.given`),
  once that person's lid is open; below -1.30 it is whole whatever the lid says, for the person's set is not reckoned there. From -1.20 to -1.44 the nose goes back to its own shape, which the passage fits; skull and neck stay bent, as the
  body under them is. Its neck ends where theirs is cut across. The person's cut hair is a mesh of its own (`cut hair` in shell.js) and stays. On the way out to another part of the body the head goes back to the person's own as the view
  turns (`given`, turned): it is made to be seen from the cut's side alone.
- **The passage** (`src/models/ns_air.py`, `data/ns_air.bin`): one mesh of the nose's inside from the nostril to the throat, with folds of our own, for that story's hang even from end to end. Nets: w the walls and folds, s the partition's
  piece that turns in, c and p the patch about our cell, f the front of the lower fold, h what it was cut from. That head turns by 70 degrees about the place (-1.32 to -1.76), so that one looks down the passage from the throat.
  Our lining comes evenly over the same mesh in that head's flesh (-1.46 to -1.60); towards the throat it stays blended into it till -2.16. That head's own walls count 3 % further off meanwhile (`uBack`), or both stand in facets through each
  other. From -2.34 to -2.96 the front of the fold sinks away, and the cut stands there. That head's pictures lie along its cut's own axis, which turns with it (`uCutN`), and steep faces have a grain of their own; its walls keep their plainer net
  till -1.60, and a ring of them stays under the edge of ours at the throat (`clear`), or the room showed through a slit. The partition and the other half come from the side and from behind (`uFrom`); the partition's front edge is one round
  line (`rounded` in ns_air.py). While the lining comes on no depth of its own is drawn first: that head's walls close behind it hide what is further back.
- **The lawn** (`NOSELAWN`): each cell that bears hairs has a tuft of its own, up to 64, which leans its own way and beats in that story's waves (an instance a cell; fewer and wider hairs further off). Here and there a few cells bear none
  and bulge, full of slime. On the tips lies the slime: a clear film in rafts with holes, seen by what it throws back, with specks of dust caught in it (`FILM`, `LUMP`). From -4.33 on that story's own hairs take over close to us.
- **The lining broken open** (`src/models/ns_tissue.py`, plates 5 to 12 of `data/ns_cut.bin`; the cells' insides `ns_cell.py`): cells as standing columns, each with its own rounded front and top, nuclei at many heights, goblet cells, the
  wavy skin under them, loose tissue with its ropes, vessels and glands. The plates two and five millimetres wide go on downward with a finer one's tissue (`loose`, `uFill`). The cut's upper edge turns back over the cells' tops (`aBack`).
  Behind all of it, wherever one looks, is the passage, out of focus (`air`; `wall`, a ball about whoever looks), in one's own room too.
- **The plates** (`NOSEPLATES`): thirteen in one plane, 2.9 cm to 1.3 um wide, one inside the other. Each net ends at the lining's outline. Where one stands nearer to a coarse plate than its picture was made for, fibres out of a finer picture lie
  over it, true to size (`uGrit`; on a cell's cut face a faint grain of sap, `uSap`; the loose tissue of a finer picture in two mirrored layers, the one further from its mirror line counts: `loose`). Under the cell's skin the pictures give way, from a view unit of .60 to .32 um, to what is there: proteins shoulder to shoulder, ribosomes, threads of actin, all at their true size (`uCrowd`;
  `src/models/ns_crowd.py`, a picture of 640 nm that repeats), dimmer the deeper. What swims in the sap and the hairs' feet and roots keep their picture (`swim`, their outlines, from `ns_tissue.py`).
- **The pictures of the cut, two to thirty millimetres wide** (`ns_cut.py`, `paint`): a gland's clusters stand out with a groove round each, a pool of blood has soft lips and no rim; what is wet (glands, ducts, pools, the marrow) is a mask of its
  own in the picture's fourth number, .72 and up, the rest .60 at most. The third plate's heights go flat towards its edge, where the next begins.
- **On the way to the nucleus** the cells' fronts are pressed flat into the cut's plane (`uPress`, -4.56 to -4.80): set back plate by plate there was a step round each.
- **What it costs**: no step of building over 3 ms in the browser; the hairs are put in order by a number each, the nets come in pieces. A net's coarse list is used where its plate is far wider than the view (`more`). At the opened virus its
  inside is drawn first and from the window inwards (`BIN` in flu_in.js): .93 of the chip's time became .88.
- **The nucleus** has five plates of its own over these from -4.7 on (set `ns_nuc`: `lv_cut.md`, "The nose's nucleus"). (`NOSEBALL` and `bowl` in ns_cut.js are left over from before and do nothing now.)
- **Right up at a virus** (from -5.95 to -6.25) a dark plane stands five micrometres behind it, or a room showed between the hairs (`dusk`).
- **The ground** (`NOSESHORE` in mol_flu.js): in the cut's plane each hair stands whole on the basal body the picture shows; between the hairs microvilli, no two alike, their skin studded with proteins, furred with sugars. Under the skin a crowd
  of proteins and a net of actin (`FLU`). Over it the slime's threads (`threads`): one smooth clear tube each, 7 to 24 nm thick, some leaving one and joining the next; behind and over the virus, never before it.
- **Under the skin, from a micrometre off** (`src/models/ns_under.py`, the picture `under`, 2.56 um, repeats sideways): the bristles' sheaves of actin, the web they end in, cables, small bags, bits of the membrane network, ribosomes
  in rings. The crowd of proteins lies over it as a grain. Until 1 January 2027 there was the crowd alone: from a micrometre off a plain brown field. Where each lies is ours.
- **In a headset** the cut fold stands to the right of the card and above it (`aside` in ways/nose.js, -1.4 to -4.0); straight ahead it lay half behind it.
- **The hairs' barrels and rootlets** in the sap are of the sap's own tones, only a little deeper (`uCrowd` in the cut's shader): striped black and white they were the strongest thing under the virus.
- Making it again: `ns_cut.py field`, `ns_air.py base`, `field`, `net`, `air`; `ns_cut.py section`, `tiles`, `cut`, `paint`; `ns_cell.py all`, `wide`; `ns_tissue.py all`; `ns_crowd.py`; `ns_cut.py pack`, and after it `ns_under.py`. `ns_air.py pack` writes `ns_air.bin` without the bend: `ns_bend.py` after it every time, and again after `shell_open.py` (without it the page says the nose could not be fetched).
  Work in `$NS_WORK`. The cells' borders and nuclei stand where the flu story's cut face has them (`carpet.bin`), the hairs' feet where its hairs are rooted. Named in `src/ties.json`.

### Thrown out on the way (30 and 31 December 2026)
- The plate with the folds cut across and the slot beside it, the tails drawn out behind it, the side wall's patch: one does not fly to a picture. The flu story's loaves for folds. Turning by 50 degrees: one looked at the fold's flank.
- Hairs as solid blades standing one by one in rows; waves as bands laid over them. The cells' row as one flat face with a picture on it, and a flat board behind it, whose corners stood dark in the picture.
- Two cut heads, one melting into the other: they showed double from -1.15 to -1.27.
- The slime's threads as rods of 48 nm laid end to end: bent wire.
- A strong grain of sap on the neighbour cells at -5.5: fur. Fibres laid crosswise on the nose's floor: gauze. A bite out of the partition's front for its torn edge: a tip stood in the air.
- The crowd under the skin as a pattern reckoned on the chip out of the microvilli's skin: lights out of focus, then terrazzo.

## What it follows
- Berger, Balum-Azim and Ophir, The normal inferior turbinate, Laryngoscope 113:1192 (2003): the inner lining is thicker than the bone and than the outer lining; the skin under the cells is clear and well marked, thicker on
  the inner side; loose tissue with many defence cells right under it; more glands in the outer lining; pools of blood (venous sinusoids) in the depth; the bone spongy, in woven beams; the arteries lie deepest, by the bone.
- The passage: Gray, Anatomy of the Human Body (1918), figs. 854 to 856 (the lower fold about 4.5 cm long, the middle about 4), and pictures of healthy noses through an endoscope for colour and wetness (PMC11986688, PMC11585926): looked at, not copied.
- The lawn and the broken lining from outside: scanning electron micrographs, Wellcome Collection B0000713, B0000714 (CC BY): looked at, not copied.
- AlSharhan et al., Braz J Otorhinolaryngol 90:101486 (2024), CC BY: sections of the four sides of the fold (looked at, not copied).
- The lining: cells some 50 um tall, all standing on the same skin, their nuclei at many heights; hairs 6 to 7 um; about one cell in five plump and full of slime; small cells at the foot (Beule, GMS Curr Top
  Otorhinolaryngol 9:Doc07, 2010; the flu story's notes/carpet.md).
- The cell, as textbooks of cell biology have it: a basal body of nine triplets under each hair, a striped rootlet from it down into the cell, a foot to one side; right under them a band of mitochondria, for the hairs' beat; the Golgi stacks
  over the nucleus, rough endoplasmic reticulum about it; a large oval nucleus with a nucleolus; tight junctions at the top of each border. A hair is some 0.25 um thick, nine pairs of staves round two; a microvillus 0.1 um, a sheaf
  of actin in it.
- What fills a cell: most proteins 4 to 7 nm, ribosomes some 26, threads of actin 7 thick, about a quarter of the room taken (Milo and Phillips, Cell Biology by the Numbers, 2015).
- Everything drawn from these is our own; no picture is copied, no person's data is in it.

## Illustrative
- Where every gland, pool, vessel and organelle lies is chance; the pools are drawn half open, as in a fold that is a little swollen, and full of blood. The folds and the passage are drawn after anatomy books and pictures of healthy noses, not measured on anybody. The skin under the cells is
  drawn 10 um thick. The bag of a gland some 45 um.
- The colours: fresh tissue, warm, with the nuclei tinted as if stained, mitochondria orange. A tuft has at most 64 hairs where a cell has some two hundred, the fewer and the wider the
  further off; the waves run more evenly than in life.
- The slime's film is drawn as a tenth of a hair's length thick, and in rafts; where its holes and its specks lie is ours, as is the way each thread near the virus runs. The microvilli near the virus are lower than the others, so that one sees it. The sugars are drawn coarser and fewer than they are.
- The proteins in the crowd are true in size, not in kind or number; the nearest are measured shapes, those in the picture behind them lumps of those sizes.

- Where one picture of the lining lies in the next, on a page, a dark line ran along the left and upper rim of the inner one at many widths (-2.5 to -4.1): the page's own soft shade in corners took the little depth between the two for a step. The plate under the inner one now lies back only where the inner one covers it
  (`uKid`), and meets it at its rim. (1 January 2027)
