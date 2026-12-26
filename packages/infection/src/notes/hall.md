# hall: the arrivals hall, the two who meet, and the breath between them

Widths 75 to .25 m a view unit, story seconds 94 to 126, 311 to 326 and 343 to 354. An invented hall, invented people, an ordinary winter evening and the foggy morning two days later.

- **The two** (`models/hall-two.mjs`, `hall-two.py`, `hall_cloth.py` -> `data/halltwo.bin`): built from MakeHuman's base body, its targets, clothes and hair. The heads are their own mixtures of many targets, not a portrait of anybody. The coats' skirts, cuffs, collar, scarf, scarf ends and mask are made here. They move by a small skeleton in the vertex shader and by shapes for the mouth, the eyelids and the laugh, all worked out from the time alone. Your outline on the plane z = 0 is `models/you-profile.json`: the head set is cut to it, so it stays as it is.
- **The people** (`models/hall-crowd.mjs`, `hall-crowd.py` -> `data/hallcrowd.bin`): the same source, two levels of detail; the table WHO in `sets/hall.js` says who stands where, evening and morning.
- **The hall** (`models/hall-place.py` -> `data/hallplace.bin`): 84 by 60 m, 15 to 17 m high, our own drawing. Its light is worked out ahead for an evening and a morning (at the corners of the mesh; the floor as a picture). Behind the glass is a painted picture of fog with lamps, bare trees and cars. One roof pane (x -1 to 5, z 18 to 24) stands open, and the view passes through it both ways: whoever moves the way's keys at `arrive.you` or `cut.time` keeps the eye inside it.
- **The breath**: drops and soft veils in one instanced mesh. Fourteen words leave the mouth in turn, each a jet that slows, widens, curls and rises; the mouth moves with the same words. Params: `hall_talk`, `hall_spread`, `hall_in` (drawn in at the nostrils), `hall_mask`, `hall_air`, `hall_home` (the friend stays away), `hall_you` (your head opens), `hall_day`.

Illustrative: the drops are drawn far too large and far too few, and in the story's colour; real breath cannot be seen here. How a jet slows and rises is a simple formula that looks right, not a flow computation and not fitted to a measurement. It was not laid beside pictures of real speech. How much a mask or fresh air holds back is shown as "less", never as a number.

Rebuild (Python with numpy, scipy, numba, embreex, pillow, meshoptimizer; the MakeHuman folder named by `HALL_SRC`, a scratch folder by `HALL_TMP`, the downloads' folder by `FUTURE_SRC`): `hall-two.mjs`, then `hall-two.py`; `hall-crowd.mjs`, then `hall-crowd.py`; `hall-place.py` alone.

Sources: MakeHuman community base mesh, targets, clothes, hair and skins, CC0 (github.com/makehumancommunity/makehuman and the system assets pack of 14 April 2024, fetched 24 December 2026). Everything else is our own. Credit line: "People made from MakeHuman community assets (CC0). Droplets are drawn far too large."

Weak: the friend's coat is plain and stiff at the back and his hanging sleeve bunches at the cuff; hair is cards, and your hairline looks cut from very near; hands move as a whole, the fingers hardly; the people behind are fit to be seen from 3 m, not from 1. Never seen in a headset yet.

## Second round: the two friends, and what the open head no longer needs

- **Coats** (`src/models/hall_coat.py`): each is built, not simulated. The body is a ring at every height about the person's own outline, taken
  over its hollows and let fall straight from the chest; the sleeve is a tube of its own set into it at the shoulder, with folds at the elbow; lapel,
  collar, welt, cuff and buttons are pieces with thickness. A coat is lit while it is still fine and thinned after, with its light and the distance
  from its edge as things to keep: thinned first, the hems tore. Seam and stitching are drawn by that distance (`vRim`), the wool by a small weave in
  metres. How such a coat is cut was looked up in the Metropolitan Museum's open pictures (public domain; an overcoat of 1835 to 1845, 155762);
  nothing of them is in the story.
- **Hairline**: the hair thins out strand by strand by its distance from where the *visible* hair ends (read from the picture's alpha, not from
  the mesh's edge), over darker roots painted on the skin, with some short loose hairs at forehead, ear and neck.
- **Faces and hand**: the smile raises brows and cheeks and narrows the eyes; at rest, and with the head open, every movement is nought, so the outline
  is still `you-profile.json`. His fingers have bends of their own and two slow movements. `hall_joy` (`script.mjs`) says how merry they are.
- **The breath by day** only takes light away (a multiplying layer): it shows against the bright floor and window and cannot colour a dark coat.
  Nothing of it is drawn within 1.05 view units of the seat.
- **Coarse levels**: after the fine index each mesh has a coarse one over the same points (`fine`, `few` in the data), chosen by `few()` in `update`.
  The hall, the crowd: at `hall_you` over .5; the two friends at .985. For the friends only faces that a head at the seat could see are kept (rays, `shown`):
  the face stays as fine as it is, coat and shoes are thinned. He has a second one for his fade at 348 s, seen from further off. A test by which way a
  face is turned was tried first and lost the inside of the coat.
- **Signs**: letters 5 mm before their board flickered at 17 m; they stand 45 mm off it now and are never thinned.
- **`seat.mjs`** once said 0.02 m at 105 s (before the opening changed and moved the times by 3.4 s; since then it does not): a piece of the baggage belt 25 m off, thinner than one of its pixels, gets a wrong depth. With N = 200 or 320, or
  turned by a third of a degree, the same second reads 1.10 m; the nearest wall or thing of the building is 8 m away.
- **Pictures**: 26.7 MB in all (skin 8.4, hair 5.6, floors 6.1, signs 3.1, outside 2.8, ceiling 0.7).
