# The living ovary (`#ovary3d`)

An ovary keeps a diary: every egg it lets go makes a mark, a small white scar. The story goes from one egg into the
ovary, through one month inside a follicle, to 255 donated slices, the two computer readers that learned to read them,
and what fifty years do. It is *The aging ovary* (`packages/ovary`, unchanged) told again in 3D. Eight chapters, 6:38,
then explore mode (*Fifty years*, *One month*, *The page*). American spelling.

- **The work told.** Parijat Chakraborty, Samir Moustafa and André Rendeiro, *Mapping the histological landscape of
  human ovarian aging* (poster; LBI Network Medicine, CeMM, Faculty of Computer Science of the University of Vienna;
  data: GTEx). The numbers are taken from `packages/ovary` as they are: 255 donors aged 20 to 70, the objects marked for
  training, both readers' scores and trends with age. The trend lines, and the share of donors in their 60s with no
  follicle in their slice (about 80 %), were read off the poster's figures and are approximate.
- **Computed.** The counts by age on the fitted lines, the share of the resting follicles left, the number of donors over
  40. Nothing scientific is computed from data in the app.
- **A model.** The ovary that ages is drawn to follow the study's lines, not to scale, and it is drawn from many people,
  different ones at every age: no one ovary was followed. The neighbor network is the study's next step, drawn as an
  illustration.
- **Made up.** The decision trees, the figures in the ribbon of numbers, the paint the second reader lays down, which
  piece of tissue lies on which of the 255 slides.
- **Textbook figures, and their papers** (details: `docs/data-and-permissions.md`):
  - 1 to 2 million follicles at birth, 300,000 to 500,000 at puberty, about 1,000 at 51: ACOG and ASRM, Committee Opinion
    589, Fertil Steril 2014;101(3):633-4, doi:10.1016/j.fertnstert.2013.12.032 (figures as seen in search results that
    quote it; the full text could not be opened);
  - newer counts find fewer at birth: Wallace and Kelsey, PLoS ONE 2010, doi:10.1371/journal.pone.0008772 (about 295,000
    an ovary on average, with very wide differences);
  - an ovary about 3.5 cm long, shaped like an almond: SEER Training Modules, US National Cancer Institute,
    https://training.seer.cancer.gov/anatomy/reproductive/female/ovaries.html;
  - an egg over 0.1 mm: McLaughlin and others, Mol Hum Reprod 2018, doi:10.1093/molehr/gay002; among the largest cells:
    Brayboy and Wessel, Mol Hum Reprod 2016, doi:10.1093/molehr/gav064;
  - months of growth before ovulation: Gougeon, Ann Endocrinol 2010, doi:10.1016/j.ando.2010.02.021, and Hum Reprod 1986,
    doi:10.1093/oxfordjournals.humrep.a136365;
  - about two weeks of corpus luteum: Lenton and others, BJOG 1984, doi:10.1111/j.1471-0528.1984.tb04831.x;
  - no new eggs, as far as known: Telfer and Anderson, Climacteric 2019, doi:10.1080/13697137.2018.1543264;
  - GTEx donors and their families: Carithers and others, Biopreserv Biobank 2015, doi:10.1089/bio.2015.0032;
  - the ovary ages earlier than most organs: Babayev and Duncan, Biol Reprod 2022, doi:10.1093/biolre/ioab241;
  - a ripe follicle about 2 cm: Bello and others, Front Endocrinol 2026, doi:10.3389/fendo.2026.1993949.
  - **TO FILL:** a source for how long the white scars last (Joel and Foraker, Am J Obstet Gynecol 1959,
    doi:10.1016/0002-9378(59)90589-7, could not be read).
- **No person's data.** No slide, picture, id or age of a donor. Every model and every slice is drawn for this story by
  rules; no outside picture or shape is used. The tissue is GTEx's only through the poster's numbers.
- **The voice** is synthetic (Kokoro).
- **As measured** (Quest 3, not worn, 24 December 2026, on trial copies): `docs/headset-runs.md`, parts 142, 144, 145 and
  147 on. A first opening takes about 30 s, a later one about 10 s. Untested: worn, a second person in the room. The voice
  and the sounds are unheard.
- **TO FILL:** the authors' word on the remake, and a scientific contact.

How it is made: `src/README.md`. `node packages/ovary3d/src/build.mjs` writes `main.js`, then `node tools/packages/scan.mjs`.
