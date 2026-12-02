# The zoom story ("One thread"): handover for a fresh session

Written 1 December 2026 by the session that started the build, so that a new session (which has the relay's
password, `NOTES_TOKEN`, where the first had not) can pick it up. Delete this file when the story is done and
described in `docs/agents/stories.md`.

## What the owner asked for

- A new story: one continuous zoom from the whole Earth's friendship network to people in one city, one person,
  organs, tissue, a cell with the spatial protein-protein interactions, a mitochondrion, a protein machine (ATP
  synthase), back out to the cell, into the nucleus with the chromosomes, down to one protein-coding piece of DNA.
- One network that spans all layers; counts for every object (cells in a body and so on).
- Decisions (the owner, 1 December 2026): a new story, as a package (shell changes allowed if needed); the liver
  as the organ; the whole thing including the globe; commit straight into `dev`; test on the Quest over adb.

## What was decided on the way

- Key `zoom`, title *One thread*, on the Experiments set until the owner has tried it.
- The network across layers is honest about its links: a hierarchy of networks joined by one followed thread.
  Thread hops mean "contains" or "codes for". Each stop shows its own network; measured links (protein binding
  from ppicell's data, subunit contacts from lbi's `atp.js`) look different from links drawn for illustration
  (friendships, city ties, vessels, cell neighbours, chromatin loops), and the panel says which.
- The thread: a friendship ending in Vienna, one person, the liver, one lobule, one liver cell, one
  mitochondrion, one ATP synthase, its alpha chain, the nucleus, chromosome 18, the gene ATP5F1A, and the return
  (message through a pore, a ribosome, import through TOM and TIM, into the machine), then all the way back out.
- The liver tissue is drawn, not topo's authors' data. Chromosomes are territories, not X shapes. The
  mitochondrion is said to be part of a branching web. ATP synthase sits on the ridges of the cristae.
- The zoom scales the world, never `GL.rig`; at most two sets drawn at once; re-centred at every hand-over; the
  scale changes by no more than about one order of magnitude a second for comfort.
- Reused by build-time paste: lbi's `web.js`, `body.js`, `atp.js`, `dna.js`; micro's `organs.js`; ppicell's
  `cell.js` and data. New sets: city, person, liver, tissue, mito, nucleus, chromatin, gene, trip, the thread,
  and `facts.js` (every number, with its source).
- Numbers were to be checked against sources by a facts checker (the first table was from memory): they live in
  `packages/zoom/src/sets/facts.js`.
- The narration below is the main conversation's (Fable's) text; builders may only correct a number from the
  facts table and must list each correction.

## Where the build stands

Nothing is built. The first session started the workflow printed below and the owner stopped it within minutes
("we just started, I want this to run autonomous"): no file of `packages/zoom/` exists, nothing was left
uncommitted. The fresh session builds the whole story from the start.

## What the fresh session does (by itself, without asking)

The owner wants this to run autonomously: do not stop to ask between phases; report at the end.

1. Merge check as usual (the session-start hook's line). `node -e "console.log(process.env.NOTES_TOKEN ? 'token here' : 'no token')"`
   and `node tools/bench/bench.mjs status` (phase *off*: `node tools/bench/bench.mjs send open --to adb --hs <id>`).
2. Run the script below with the Workflow tool as it stands (copy it out of this file; change only `PAD` to the
   new session's scratchpad). Its phases: Foundation (package, zoom driver, thread, the contract
   `packages/zoom/src/SPEC.md`) with the facts checker beside it; seven set builders; the integrator (timeline,
   explore, docs, cheap checks, push to `dev`); the voice (Kokoro, set up in the cloud machine); the headset run
   (`bench.mjs whole zoom`, pictures, budgets); two reviews; one fix round; a second headset run. Builders on
   Opus, checkers on Sonnet, as the script says. About 16 agents; expect some hours and several million tokens.
3. If a phase fails or is cut off, resume the same run (`resumeFromRunId`) rather than start again; if that is
   not possible, `git log --oneline -- packages/zoom` and `packages/zoom/src/SPEC.md` say how far it got, and the
   missing phase's brief is in the script.
4. With the headset idle in bench mode, follow CLAUDE.md's "The headset first": measure as soon as the
   integrator has pushed, and try fixes with `bench.mjs overlay put zoom --build` before a push. A reload onto a
   new release runs the automatic plan first (about 25 minutes): queue behind it.
5. Post every new screenshot to the chat. At the end write the *Status* section below, and report comfort (the
   speed of the zoom, the stereo sense of size), the look in stereo and the voice as untested and unheard until
   the owner has tried them.

## The workflow script (the full brief)

````js
export const meta = {
  name: 'zoom-story-build',
  description: 'Build the new story package "zoom" (Earth to a gene and back), render its voice, measure it on the headset if reachable, review once and fix once',
  phases: [
    { title: 'Foundation', detail: 'package, zoom driver, thread, contract; facts checked on the side', model: 'opus' },
    { title: 'Sets', detail: 'seven builders, one or two sets each', model: 'opus' },
    { title: 'Integrate', detail: 'timeline, thread, explore, checks, push to dev', model: 'opus' },
    { title: 'Voice and headset', detail: 'Kokoro render; bench run if the relay password is here', model: 'sonnet' },
    { title: 'Review', detail: 'science and wording; code, rules and frame time', model: 'sonnet' },
    { title: 'Fix', detail: 'one fix round, push, re-measure', model: 'opus' },
  ],
}

const ROOT = '/home/user/airportnetworks'
const PAD = '/tmp/claude-0/-home-user-airportnetworks/af7a95fe-6bba-5be7-911a-77cba85f97f0/scratchpad'

const RULES = `
STANDING RULES FOR THIS JOB (besides AGENTS.md and CLAUDE.md, which you have):
- Work in ${ROOT} on branch dev. Never rm, unlink, git clean, git reset --hard, git checkout -- <file>, force push, kill. Temporary files and screenshots only in ${PAD}/zoom/ (mkdir -p it). A server or test ends by timeout <s>, never by a kill.
- Do not start agents. Do not write report files with the Write tool: your final text is the report (working notes may be appended by shell redirect to ${PAD}/zoom/notes-<your label>.md as you go, so a cut-off loses nothing).
- Several agents share this checkout. Commit ONLY your own files by explicit path (git add <paths> && git commit -m "..." -- <paths>; if the index is locked wait a few seconds and try again). Never commit packages/zoom/main.js, packages/index.json, sw.js, version.json, whatsnew.json or index.html unless your brief says you own them. Do not push unless your brief says so.
- Big files (any main.js, shared.js, index.html, data.js): Grep and line ranges only. docs/agents/*.md: read the table of contents, then one range.
- The package's contract is packages/zoom/src/SPEC.md (written by the foundation builder): read it first and keep to it. If it is wrong or lacks something you need, say so in your report rather than changing shared files.
- Science: illustrative but correct. Anything drawn rather than measured is said to be so in the panel text ("drawn, not data"). Numbers shown come from packages/zoom/src/sets/facts.js (FACTS) or are computed from data at load; none typed into a set. No patient or variant data. British spelling. No 2D charts.
- Frame time in a headset (120 Hz): few draws (one Points and one LineSegments per network, instancing for repeated things), no per-frame picks or walks or allocation, no depth write while a set fades (fadeDepth), blended see-through layers kept small. A set's update depends only on its params and the time. Aim per stop: under about 150k points, 60k triangles, 30 draws.
- A draw hook never calls getWorld* or updateWorldMatrix on the camera. Never move GL.rig: a zoom scales the world or the sets.
- Headless checks are capped: at most about 12 screenshots at 640x400 through the set harness, once at the end. Do not run the smoke suite; never run "smoke-all.mjs --blocks" bare.
- Report at the end, in under 350 words: files written and committed (hashes), what is reused and from where, numbers (points, triangles, draws, file size), what is illustrative, what you could not do, and anything only a headset can show as UNTESTED.`

const STORY = `
THE STORY (key "zoom", title "One thread", subtitle "From the planet to a gene and back", a new built package packages/zoom/, on the Experiments set until the owner has tried it: story.json list "experiments").
One continuous zoom, and one lit thread followed all the way: the whole Earth's friendship network -> people in one city (Vienna) -> one person -> the organs, to the liver -> a liver lobule and its plates of cells with their neighbour network -> one liver cell with the spatial protein-protein interaction network (ppicell's data) -> a mitochondrion (cristae, its own DNA ring) -> ATP synthase -> back out across the cell to the nucleus (pores; 46 chromosome territories, NOT X shapes; chromosome 18 near the edge) -> chromatin (nucleosomes, loops; a sketch) -> the double helix -> one gene, ATP5F1A (the alpha chain of ATP synthase; exons and introns from public annotation) -> the return: message through a pore, a ribosome builds the chain, import through TOM and TIM into the mitochondrion, into the machine -> pull all the way back out to the Earth.
The network that spans all layers is honest about its links: a hierarchy of networks joined by one thread. Thread hops mean "contains" or "codes for" (always true). Each stop shows its own network with the thread's node glowing in it; links that are measured (protein binding from ppicell's data; subunit contacts curated in lbi's atp.js) and links that are drawn for illustration (friendships, city ties, vessels, cell neighbours, chromatin loops) look different (measured: solid, the story's warm colour; illustrative: fainter, cooler, dashed where cheap) and the panel says which.
Organ: liver throughout. The liver tissue is DRAWN (lobules as hexagons round a central vein, portal triads at the corners, plates of hepatocytes, sinusoids), not topo's authors' data.
A scale read-out is always on screen in the panel and in the headset ("1 mm", and "one of about a million"), from FACTS.
Explore mode after the story: the same ladder under your own control (step up and down the stops, the thread staying lit; each stop turnable), in both pane forms (render* and draw*).

CHAPTERS, with the narration the main conversation wrote. The spoken words go in VERBATIM as the voice's text (data-say or whatever the engine's script format is); numbers in them may be corrected only from FACTS, and you list every such correction in your report. Panel lines are the key points with the exact numbers from FACTS.
1 earth: "Start with everyone. Eight billion people, and between them, friendships. Each of us keeps about a hundred and fifty of them going, and that is enough: pick any two people on Earth, and a handful of handshakes joins them. The lines you see here are drawn for illustration, not measured. We are going to follow one thread out of this network, all the way down, and see how far it goes."
2 city: "Come down to one city. Vienna, about two million people. Homes, schools, places of work, and the ties between them. Most of your friends live close by. A few long ties reach across the world, and those are what make it small. Somewhere in this crowd is one person. Let us follow them."
3 person: "One human. From outside, a single thing. Inside, about thirty trillion cells, and roughly as many bacteria travelling along. Most of your cells are red blood cells, tiny and simple. The rest are built into some eighty organs, wired together by blood vessels and nerves. Our thread goes to the largest organ inside you: the liver."
4 liver: "The liver weighs about a kilo and a half, and a quarter of your blood passes through it every minute. It is built like a honeycomb: around a million small units called lobules, each about a millimetre across, each with a vein at its centre."
5 tissue: "Inside one lobule, liver cells line up in plates, like spokes around the central vein, and blood seeps past them. Every cell touches its neighbours, and that is a network too: who sits next to whom. The liver holds some two hundred billion of these cells. We take one."
6 cell: "One liver cell, a fortieth of a millimetre across. Inside are billions of protein molecules, of about ten thousand kinds. They work by touching one another. Here each dot is one kind of protein, and each line a contact found in the laboratory, placed where in the cell that protein lives. Two proteins can only meet if they are in the same place. Our thread goes to the cell's power stations."
7 mito: "A liver cell has a thousand or two mitochondria. In a living cell they are not separate beans. They join and split, like a branching web. Each has two skins. The inner one is folded deep, again and again, and along the ridges of those folds sit rows of tiny machines. And floating inside is a surprise: a small ring of DNA of the mitochondrion's own."
8 atp: "This is the machine. ATP synthase, twenty millionths of a millimetre tall. It is a turbine. Protons stream through it, the rotor turns, a hundred times a second at full speed, and each turn makes three molecules of ATP, the fuel every cell runs on. You make about your own body weight of it every day. It is built from about thirty protein chains, and here is the odd thing: two of them are made from the little ring of DNA next door. All the others come from far away. We follow one of them, the alpha chain, home."
9 nucleus: "Back out, across the cell, to the nucleus. Its wall is pierced by a few thousand pores. Inside lie two metres of DNA, in forty-six chromosomes. They are not the neat crosses of the textbook. Those only appear when a cell divides. Most of the time each chromosome is a loose cloud that keeps to its own territory. Ours is chromosome eighteen, a small one, near the edge."
10 chromatin: "Go into the cloud. The DNA is wound around small protein spools, thirty million of them in one nucleus, like beads on a string, and the string is gathered into loops. Unwind a loop, and there it is: the double helix, two millionths of a millimetre wide, six billion letters in all."
11 gene: "Here is one gene. It is called ATP5F1A, and it is about twenty thousand letters long. But only patches of it count. Thirteen short pieces, the exons, carry the recipe. The long stretches between them are cut out. About twenty thousand genes like this one code for proteins, and together they fill just over one per cent of your DNA."
12 return: "And now the thread turns round. The gene is copied into a message. The message leaves through a pore. A ribosome, one of ten million in the cell, reads it and builds the chain, about five hundred and fifty links long. The chain is carried to a mitochondrion, pulled through both skins, and takes its place in the machine. The gene we ended on makes the machine we started from."
13 out: "Now pull back. One machine among thousands in a mitochondrion. One mitochondrion among a thousand in a cell. One cell among thirty trillion. One person among eight billion. Networks inside networks, and one thread running through them all, from a friendship across the planet to a few letters of DNA. Each link on the way means something different: knows, contains, touches, binds, codes for. Now it is yours. Stop anywhere, and look around."
Honesty notes for the panel (not spoken): the model of ATP synthase is simplified (lbi's 13 parts; the real enzyme has about 29 chains; three genes ATP5MC1-3 make the same c-ring protein; lbi's set uses older symbols, give the current ones: ATP5F1A, ATP5F1B, ATP5PO); the cell's layout places proteins by compartment, not at measured positions; "thirty trillion cells" is about 84% red blood cells, which have neither nucleus nor mitochondria; the 100 turns a second is a laboratory maximum; the chromatin ladder is a textbook sketch.`

const FOUNDATION = `You are the foundation builder of a new story package. Other builders will write the sets after you, in parallel, against the contract you write, and an integrator finishes; so your job is the skeleton that makes their work fit.
${STORY}
DO, in this order:
1. Read tools/packages/template/README.md and tools/packages/SPEC.md (by its sections), docs/agents/packages.md and docs/agents/stories.md (tables of contents, then the parts on the kit, sets, build budget, keepClear, life size, frame time), packages/lbi/src/SPEC.md's set contract, and how one story that pastes other stories' sets does it (packages/exposome/src/build.mjs or packages/pet/src/build.mjs).
2. Create packages/zoom/ from the template (story.json with list "experiments"; src/ with the engine layer, build.mjs, README.md). The build pastes, unchanged, by path: packages/lbi/src/sets/web.js (the friendship globe), body.js, atp.js, dna.js; packages/micro/src/sets/organs.js (ORGAN3D; cut the gallery as pet's build does); packages/ppicell/src/sets/cell.js with the data it needs (see how exposome reads it; check docs/data-and-permissions.md says nothing against reuse inside the app and say what you found). If pasting one of these whole is too heavy or drags in things it should not, say so in the SPEC and give the set's builder the choice of a thin wrapper.
3. The zoom driver, in the package's own engine layer (not tools/engine/: no other story is rebuilt). One story parameter "zoom" = log10 of the size in metres that fills the view (7.1 for the Earth down to about -9.5 for a base pair), tracked on the timeline like any param and never eased beyond what the track says, so seeking works. A LADDER table of stops {key, set, log10 size, real size text, count text key in FACTS, anchor of the thread's node, anchor it opens from in the parent}. Each stop's set is drawn only within its window of zoom; entering a stop, the child set grows out of its anchor in the parent set while the parent grows past the camera and fades (no depth write while fading), re-centred and re-scaled at every hand-over so numbers stay near 1 (never 16 orders of magnitude in one matrix). In a headset the same: the world scales about the thread's point in front of you, GL.rig never moves, keepClear's 0.35 m holds, and the scale's speed is limited for comfort (no more than about one order of magnitude a second; say the number in the SPEC). At most two sets drawn at once.
4. The thread set ("thread"): one Points and one LineSegments (few draws), the lit node at each stop and the line that runs from the previous stop's node into this one, plus a small "you are here" ladder of the stops at the edge of the view (as 3D marks, not a chart). The scale read-out in the panel and for the headset (render* and draw* twins).
5. packages/zoom/src/sets/facts.js: FACTS = { key: { n, text, src, illustrative? } } with placeholder entries for every number the chapters speak or show (the facts checker's verified table is put in by the gene builder later; mark placeholders clearly).
6. Stub sets, one file each in src/sets/, that satisfy the contract and draw a labelled placeholder (a ring and a few points) with the right anchors: earth, city, person, liver, tissue, cell, mito, atp, nucleus, chromatin, gene, trip. The 13 chapters on a provisional timeline (about 25 to 35 s each) with the narration text above in the engine's script format, the zoom track running through all stops and back out in chapter 13.
7. packages/zoom/src/SPEC.md: the contract every set builder needs, exactly: the set function's shape, units (each set is built about unit-sized in its own frame; its real size is the ladder's), the anchors each set MUST export (name, meaning) and the anchor of its parent it grows from, how a set reads zoom-in progress (a 0..1 param for "arriving" and one for "leaving" so it can add detail as you come close and thin out as you pass through), how it marks its thread node, how it reads FACTS, colours for measured and illustrative links, the per-stop budget, how to run the build (node packages/zoom/src/build.mjs) and the set harness for a picture, and who owns which file. Keep it under 250 lines.
8. Build, node --check, node tools/packages/scan.mjs, node tools/packages/check.mjs packages/zoom --load (once). Add the story's miniature only if the Experiments set needs one (see how hello or crowds does). YOU own and commit: everything in packages/zoom/ including main.js, and packages/index.json (and packages/order.json only if an Experiments story must be in it: check how crowds and hello are listed). Do not push.
${RULES}
In your report also give: the exact contract summary in 15 lines, each stub's anchors, and anything the shell would need (prefer none).`

const NARR = "Eight billion people; about a hundred and fifty friendships; Vienna about two million; about thirty trillion cells and roughly as many bacteria; some eighty organs; the liver about a kilo and a half, a quarter of your blood every minute, around a million lobules each about a millimetre across; two hundred billion liver cells; a liver cell a fortieth of a millimetre across; billions of protein molecules of about ten thousand kinds; a thousand or two mitochondria; ATP synthase twenty millionths of a millimetre tall, a hundred turns a second at full speed, three ATP a turn, your own body weight of ATP a day, about thirty protein chains, two of them from mitochondrial DNA; a few thousand pores; two metres of DNA in forty-six chromosomes; chromosome eighteen, a small one, near the edge; thirty million spools; helix two millionths of a millimetre wide, six billion letters; ATP5F1A about twenty thousand letters long with thirteen exons; twenty thousand protein-coding genes in just over one per cent of the DNA; ten million ribosomes; a chain about five hundred and fifty links long."

const FACTS = `You check numbers for a science story, using web search and PubMed (load them with ToolSearch: "select:WebSearch,WebFetch" and the PubMed tools). Do not answer from memory where a source can be fetched; where you could not fetch one, say "from memory". Do not edit the repository; return text only; start no agents.
A. For each item give: the best round number to SAY, the exact number or range to SHOW, one citable source (authors, year, journal, and a DOI or PMID), and "illustrative" where it is a convention or a rough estimate. Items: world population (end of 2026); stable social ties per person (Dunbar's 150, and 5 close); steps between two people (Travers and Milgram 1969; Facebook 2016, Edunov et al.: say whether 3.57 is intermediaries, so 4.57 steps); Vienna's population; human cells in a body (Sender 2016 PLoS Biol; Hatton 2023, which journal?) and the share that are red blood cells; bacteria in a body (Sender 2016); organs (about 78 to 80, a convention); liver mass; share of cardiac output through the liver (about a quarter: check); lobules in a liver (about a million: check, give the range) and a lobule's width; hepatocytes in a liver; hepatocyte diameter (20 to 30 micrometres); protein molecules per cell and distinct kinds; mitochondria per hepatocyte (1,000 to 2,000: check); mitochondrial DNA (16,569 bp, 37 genes, 13 proteins); ATP synthases per mitochondrion (is there any sourced number? else "thousands, a rough estimate" or drop it); mammalian ATP synthase: chains and kinds, c-ring of 8, height in nm, turns a second (and under what conditions), 3 ATP a turn, ATP made a day; nuclear pores per nucleus; chromosomes; DNA per diploid cell in bp and metres; nucleosomes per nucleus; protein-coding genes (GENCODE current release); coding share of the genome; ribosomes per cell; chromosome 18's length (T2T or GRCh38) and whether it lies near the nuclear edge in interphase (Croft 1999 J Cell Biol: check); GRCh38 lengths in Mb of chromosomes 1 to 22, X and Y (one line).
B. The gene ATP5F1A (alpha subunit of mitochondrial ATP synthase), human, GRCh38, from Ensembl's REST API (https://rest.ensembl.org/lookup/symbol/homo_sapiens/ATP5F1A?expand=1;content-type=application/json) or NCBI Gene: chromosome and band, strand, gene start and end, length in bp, the canonical (MANE Select) transcript id, its exon count, and EVERY exon's start and end (and which parts are coding: CDS start and end), the coding length in bp, the protein length in amino acids (precursor, with its mitochondrial targeting sequence length from UniProt P25705). Return the exon table as compact JSON on one line: {"gene":"ATP5F1A","chr":"18","band":"..","strand":-1,"start":0,"end":0,"transcript":"..","exons":[[0,0]],"cds":[0,0],"aa":553,"mts":43} plus a sentence on where it came from and the release. If the network refuses Ensembl, try NCBI (eutils) or UniProt; if all fail, say so plainly and give what you know from memory marked as such.
C. Also confirm the genes and chromosome bands: ATP5F1B, ATP5PO, ATP5MC1, ATP5MC2, ATP5MC3, MT-ATP6, MT-ATP8.
D. List any phrase in this narration that a number above makes wrong, with the corrected wording kept as close as possible: ${NARR}
At most 1,000 words plus the JSON line.`

const SETS = [
  { key: 'earth-city', files: 'src/sets/earth.js, src/sets/city.js', brief: `EARTH: the stop for chapter 1 and the last pull-back. Use lbi's web.js friendship globe as pasted (a thin wrapper that drives its params and gives the contract's anchors: vienna, at Vienna's real longitude and latitude, 16.37 E 48.21 N); one tie from far away ends in Vienna and is the thread's first link. Its ties are generated: the panel says so. CITY: new. A made-up city in Vienna's rough shape (a river curving through, a ring, denser middle; no map data, no real addresses), a few thousand people as one instanced batch or points standing at homes, with ties of three kinds (household, work or school, friends: mostly short, a few long ones leaving the city towards the globe), seeded so it is the same every time; arriving, the city's light on the globe opens into it; leaving, one person (anchor "person") grows to life size. All ties illustrative. The pass story's fish.js shows a cheap instanced crowd with links.` },
  { key: 'person', files: 'src/sets/person.js', brief: `PERSON and ORGANS (chapters 3 and 4's start). The person arrives as a plain standing figure (a simple instanced or merged mannequin of your own, in the proportions of lbi's body.js figure: do not load bodies.js, it is the shell's), which turns see-through into lbi's body.js point figure as pasted; then micro's ORGAN3D organs appear at the body's own organ anchors, at believable sizes, with a drawn wiring of main vessels (aorta, vena cava, portal vein into the liver, hepatic artery) as the body-scale network (illustrative; say so), organ nodes linked by vessels rather than by lbi's body_net. The liver lights as the thread's node (anchor "liver"); leaving, the liver grows to fill the view. Mind fill: the body's 52k max-blended points are costly close up; thin them as the zoom passes through.` },
  { key: 'liver-tissue', files: 'src/sets/liver.js, src/sets/tissue.js', brief: `LIVER and TISSUE (chapters 4 and 5), both DRAWN and said to be. LIVER: micro's ORGAN3D liver mesh (as pasted) whose surface, as you come close, shows the honeycomb of lobules (hexagons about a millimetre across: a shader pattern or instanced outlines, not a million objects), vessels entering (portal vein, hepatic artery, bile duct, hepatic veins); one lobule lit (anchor "lobule"). TISSUE: one lobule in 3D, not a flat slide: central vein, six portal triads at the corners, plates of hepatocytes one cell thick radiating like spokes with sinusoids between (a few thousand cells, instanced or points with a cell-like sprite), then the neighbour network between touching cells (one LineSegments; computed from your generated positions at build, seeded; illustrative), one cell lit (anchor "cell"). Leaving, that cell grows to fill the view. Look at lbi's tissue.js for how cells grow from specks into cells as you come close, and topo's look.js for the look of cells and links (read only, do not paste topo's data).` },
  { key: 'cell', files: 'src/sets/cell.js (the wrapper of the zoom story, not the file of ppicell)', brief: `CELL (chapters 6, 9's start and 12's stage). ppicell's cell.js and its data as pasted by the build (see packages/ppicell/src/SPEC.md and how exposome uses it): the model cell with its places and the real protein-protein interaction network placed by compartment (Menche 2015 interactome, Human Protein Atlas locations; say so in the panel, with the counts computed from the data at load: proteins drawn, links drawn, of how many). Keep within the headset's budget: draw the share of links ppicell itself draws (about 2,000 to 5,000), not all 141,296. The thread's node: ATP5F1A in the network (it is in the data), lit, with its direct partners (measured links, solid), sitting at the mitochondria; anchors "mito" (one mitochondrion, which opens into the mito set), "nucleus" (the nucleus, which opens into the nucleus set), "pore" (a nuclear pore), "ribosome" (a spot in the cytosol near the nucleus), "tom" (the import site on the mitochondrion). A param that shows the mitochondria as a branching web rather than separate beans if cell.js allows it cheaply; else say in the panel that they are drawn as separate for clarity. Arriving from the tissue: the cell's outline first, then the places, then the network. This set is entered three times (from the tissue, from the mitochondrion going back out, and for the return trip): make arriving and leaving work from each anchor.` },
  { key: 'mito-atp', files: 'src/sets/mito.js, src/sets/atp.js (the wrapper of the zoom story round lbi atp.js)', brief: `MITOCHONDRION (chapter 7): new. One mitochondrion cut open: outer membrane, inner membrane folded into cristae (lamellar folds, a merged mesh of modest triangles, opaque where possible), the matrix, a few rings of mitochondrial DNA (16,569 bp from FACTS; the two ATP synthase genes MT-ATP6 and MT-ATP8 marked on one ring), ATP synthase as rows of paired dots along the RIDGES of the cristae (dimers at the bends, heads facing the matrix; instanced, a few thousand), the other respiratory complexes as plainer dots on the flat faces, TOM and TIM import sites on the skins (anchor "tom"). Arriving, a hint that it is a piece of a branching web (stubs where it joins its neighbours). Anchors: "atp" (one synthase on a ridge, the thread's node), "mtdna", "tom". ATP (chapter 8): lbi's atp.js as pasted, wrapped: the assembled machine in its membrane, rotor turning, protons, ATP coming off; the alpha chain lit as the thread's node (anchor "alpha"); the two subunits coded by mitochondrial DNA marked in a different colour from the nuclear-coded ones and a faint line from them to the mtDNA ring's direction; the subunit contacts from atp.js's EDGES as the measured-or-curated network here. Panel: current gene symbols (ATP5F1A, ATP5F1B, ATP5PO, ATP5MC1 to 3) beside whatever old ones atp.js shows, and that the model is simplified. Do not edit lbi's files.` },
  { key: 'nucleus-chromatin', files: 'src/sets/nucleus.js, src/sets/chromatin.js', brief: `NUCLEUS (chapter 9): new. The nucleus seen from the cell, coming closer: double envelope with pores (a few thousand from FACTS as instanced rings; anchor "pore"), a nucleolus or two, and inside 46 chromosome TERRITORIES: irregular soft clouds (points along a seeded confined random walk per chromosome, each chromosome its own colour, sizes in proportion to the real chromosome lengths from a small table of derived numbers in your set: GRCh38 lengths in Mb for 1 to 22, X, Y; two copies of each), gene-poor small ones such as 18 nearer the edge and gene-rich ones such as 19 nearer the middle (Croft 1999; a tendency, say so). NOT X shapes; a small aside may show, as an inset 3D object off to one side for a moment, the condensed X form that appears only in division (you may take it from lbi's dna.js as pasted if cheap; else leave it out). One copy of chromosome 18 lit (anchor "chr18"). CHROMATIN (chapter 10): new, a textbook sketch and said to be: entering chromosome 18's cloud, the thread of the cloud resolves into loops, a loop into beads on a string (nucleosomes: instanced discs with DNA wound 1.65 turns, linker DNA between), a stretch of the string unwinding into the bare double helix (anchor "helix", where the gene set takes over). No 30 nm fibre claimed. Counts from FACTS.` },
  { key: 'gene-trip', files: 'src/sets/gene.js, src/sets/trip.js, src/sets/facts.js', brief: `FACTS: replace the placeholders in src/sets/facts.js with the facts checker's verified table below (number to say, number to show, source, illustrative flag) and the ATP5F1A exon JSON; list in your report every narration number the table corrects (the integrator applies them to the spoken text). GENE (chapter 11): the double helix (you may use lbi's dna.js helix as pasted for the close view, or your own: B-DNA in proportion, 2 nm wide, 10.5 bp a turn) pulling back along the gene until the whole of ATP5F1A is in view as one long strand laid in a gentle 3D arc or coil (not a flat track): exons as bright thick stretches, introns thin and dim, the promoter end marked, direction of reading shown, all to scale from the exon table (if the table could not be fetched, a clearly marked provisional layout and say so loudly in the report); close in, the letters as coloured rungs (colours only; do not invent a sequence as if it were the real one: say "colours stand for letters"). Then the exons slide together into the message (splicing) as the hand-over to the trip. Anchors: "start", "exon1", "message". TRIP (chapter 12): the return, drawn schematically in its own frame at cell scale, with the cell set faint behind if the contract allows two sets: the message leaving through a nuclear pore, a ribosome (two lobes) reading it while the chain grows bead by bead (about 553 from FACTS, shown as a growing string, not counted out), the chain carried to the mitochondrion and pulled through TOM and TIM (its targeting end first, which is then cut off), folding and taking its place in an ATP synthase head. Deterministic in time so seeking works. Anchors: "pore", "ribosome", "tom", "machine".` },
]

phase('Foundation')
const [foundation, facts] = await parallel([
  () => agent(FOUNDATION, { label: 'foundation', phase: 'Foundation', model: 'opus', effort: 'high' }),
  () => agent(FACTS, { label: 'facts', phase: 'Foundation', model: 'sonnet', effort: 'medium' }),
])
if (!foundation) { return { failed: 'foundation', facts } }
const factsBlock = facts || '(the facts checker returned nothing: keep the placeholders, mark every one "unchecked", and say so)'

phase('Sets')
const built = await parallel(SETS.map(s => () => agent(`You build part of a new story package, packages/zoom/. The foundation builder has made the package, the zoom driver, the thread, stub sets and the contract packages/zoom/src/SPEC.md: READ THE SPEC FIRST. Replace the stub(s) you own with the real set(s): ${s.files}. Six other builders are replacing the other stubs at the same time in this checkout: touch only your own set files (and a doc beside them, src/sets/<name>.md, if useful).
${STORY}
YOUR PART: ${s.brief}
${s.key === 'gene-trip' || s.key === 'nucleus-chromatin' ? 'THE FACTS CHECKER REPORTED:\n' + factsBlock + '\n' : ''}
WHAT THE FOUNDATION BUILDER REPORTED:
${foundation}
Checking: node --check on your files; node packages/zoom/src/build.mjs may be run (another builder's half-written file can break it for a moment: try again, and judge only your own set); one pass of the set harness for up to 12 small pictures of your set at several zoom values (arriving, there, leaving), saved in ${PAD}/zoom/${s.key}/ and looked at by you: list their full paths in your report with one line each on what they show. Commit your set files only (not main.js, not index.json).
${RULES}`, { label: 'set:' + s.key, phase: 'Sets', model: 'opus', effort: 'high' }).then(t => ({ key: s.key, text: t }))))
const sets = built.filter(Boolean).filter(b => b.text)
const lost = SETS.map(s => s.key).filter(k => !sets.find(b => b.key === k))
if (lost.length) log('No report from set builders: ' + lost.join(', '))
const setReports = sets.map(b => '## ' + b.key + '\n' + b.text).join('\n\n')

phase('Integrate')
const integ = await agent(`You are the integrator of the new story package packages/zoom/. The foundation is in, and seven builders have replaced the stub sets (their reports below; builders with no report: ${lost.join(', ') || 'none'}: finish those stubs yourself to a plain but correct state). You own every file in packages/zoom/, packages/index.json, and anything outside the package that proves necessary (prefer nothing; if the shell must change, that is allowed by the owner: then bump VERSION in sw.js, run node tools/release.mjs and rewrite whatsnew.json as AGENTS.md says).
${STORY}
DO:
1. Read packages/zoom/src/SPEC.md and git log for the package; build; fix whatever does not fit between sets (anchors that do not meet, scales, colours of measured against illustrative links, fades that write depth).
2. The timeline: 13 chapters, the zoom track through every stop and back out to the Earth in chapter 13 (the pull-back passes every stop again quickly but within the comfort limit; if the limit makes it too long, cross-fade through the stops in steps rather than break the limit). Cameras per stop. The thread lit throughout, its node handed from stop to stop. The scale read-out and the counts from FACTS on the panel at each stop. Apply the facts corrections the gene builder listed to the spoken text (list them in your report, old and new wording). Panel text: key points and exact numbers, and the honesty notes.
3. Explore mode: the ladder under the user's control (step up, step down, jump to a stop; turn each stop), render* and draw* twins in step, the headset panel the same. collab: state() holds only outcomes (the stop, and what the engine's contract already holds); apply(state()) gives the same state() back; keep the shared hooks exactly as the template has them. If state() has a new shape it is this story's own first shape: check in docs/agents/shared-rooms.md whether a new story's state needs FORMAT bumped in shared.js and do what it says (a FORMAT bump is a shell change: VERSION and release as above).
4. Headset care: at most two sets drawn at once; build budget (sets build between frames, hidden); keepClear; never move GL.rig; no per-frame allocation in update paths you touch. Give the draw counts, points and triangles per stop from renderer.info read in ONE headless pass (numbers, not pictures), knowing headless counts can mislead: the headset run follows.
5. README.md for the package (what it is, sets, what is reused from where, what is drawn and what is data, how to build), a section in docs/agents/stories.md (short; then node tools/docs/toc.mjs), one line in AGENTS.md's story table and the dependants list (zoom reads lbi's web, body, atp, dna; micro's organs; ppicell's cell and data: so those sources' changes need zoom rebuilt; say whether tools/engine/all.mjs builds it, as for crowds), README.txt if the rule about structural changes applies, docs/data-and-permissions.md if it lists each story's data.
6. Cheap checks: node --check on changed files; node packages/zoom/src/build.mjs --check; node tools/packages/scan.mjs --check; node tools/packages/check.mjs packages/zoom --load; node tools/release.mjs --check; node tools/docs/toc.mjs --check. One contact sheet: 13 pictures at 640x400, one per chapter's middle, into ${PAD}/zoom/chapters/ (page hash such as #zoom&t=<s>); list their full paths with a line each.
7. Commit (explicit paths) and PUSH to dev: git push -u origin dev (network error: retry up to 4 times with backoff; rejected: git fetch origin dev && git merge --no-edit FETCH_HEAD, then push; never force). Give the pushed commit hash.
Do NOT render the voice (a later agent does) and do not run the smoke or collab suites.
${RULES}
SET BUILDERS' REPORTS:
${setReports}
FOUNDATION REPORT:
${foundation}`, { label: 'integrate', phase: 'Integrate', model: 'opus', effort: 'high' })

phase('Voice and headset')
const voice = await agent(`Render the synthetic narration of the new story "zoom" (packages/zoom/) in this cloud machine. Read tools/voice/README.md: do its "Setup (once)" if ~/kokoro is not there (outside the repository; it takes a few minutes), then node tools/voice/narrate.mjs zoom and node tools/voice/check.mjs zoom, following the README for what narrate writes (the recording packages/zoom/audio/narration.mp3, chapter timings, NARRATION_SYNC, docs/narration-timings.txt, a rebuild if the README says so). Do not change any spoken words; if check.mjs complains about a word's pronunciation, use the README's way of giving the voice its own spelling and say what you did. Afterwards: node packages/zoom/src/build.mjs --check, node tools/packages/scan.mjs (then --check), node tools/narration.mjs if AGENTS.md's table says docs/narration.md follows the stories. Commit the files the render changed by explicit path and push to dev (git push -u origin dev; rejected: fetch, merge --no-edit FETCH_HEAD, push; never force). Report: each chapter's start, end and length in seconds, the whole length, the verdict of check.mjs, the commit hash; the recording is UNHEARD.
${RULES}`, { label: 'voice', phase: 'Voice and headset', model: 'sonnet', effort: 'medium' })

const BENCH = `Measure the story "zoom" on the owner's Quest through the headset bench. First: node -e "process.exit(process.env.NOTES_TOKEN?0:1)". If that exits 1 the relay's password is not in this machine: report exactly "NO TOKEN: the bench cannot be reached from this session" and stop (do not look for the password anywhere, do not ask the relay without it).
With the token: read the table of contents of tools/bench/SPEC.md and the parts on status, whole, pic, budget, checks, and in CLAUDE.md "The headset first" and "The shorter loop". Then: node tools/bench/bench.mjs status. After the last push to dev wait (a background until-loop that ends only after two quiet checks in a row, never on one failed fetch) until status shows the headset asking again; if the phase is "off": node tools/bench/bench.mjs send open --to adb --hs <id>. If the automatic plan is running after a reload, queue behind it, do not cancel it. Then node tools/bench/bench.mjs whole zoom; read the job (frame time mean and p95 per chapter, missed frames, draws, triangles, points, the GPU-busy rows from adb vrapi); a picture or two per stop with pic into ${PAD}/zoom/headset/ (list full paths); budget zoom and budget --read --against tools/bench/budgets/<device>.json (an OVER row is a finding). A job that stays "running" with the headset idle is cancelled and sent again once. Report as a table: chapter, mean ms, p95 ms, missed, draws an eye, triangles, points, GPU busy; then the findings (any chapter over 8.33 ms mean or with many missed frames, and what the rows say causes it: fill, draws, script). Comfort, the look in stereo and sound stay UNTESTED: say so.
${RULES}`
const bench1 = await agent(BENCH, { label: 'headset', phase: 'Voice and headset', model: 'sonnet', effort: 'medium' })

phase('Review')
const reviews = await parallel([
  () => agent(`Review the new story package packages/zoom/ for SCIENCE AND WORDING. You are a cell biologist and network scientist who distrusts pretty pictures. Read packages/zoom/src/SPEC.md, README.md, src/sets/facts.js, the text of the story (Grep the script in src/), and the source of each set for what it draws and labels. Check: every number against the facts table below; that every illustrative link or object is said to be drawn; that measured and illustrative links look different; chromosomes as territories, not X shapes; ATP synthase at the cristae ridges with heads to the matrix; mtDNA genes MT-ATP6 and MT-ATP8; ATP5F1A on chromosome 18 and its exon layout from the table; current gene symbols; no patient or variant data; British spelling; no 2D chart as a chapter; the spoken text is the main conversation's text except for listed number corrections (compare with the integrator's report). Do not edit anything. Return at most 12 findings, most serious first, each: file and line, what is wrong, the correction; mark each HIGH, MEDIUM or LOW. Then one line on anything that reads well.
FACTS CHECKER'S TABLE:
${factsBlock}
INTEGRATOR'S REPORT:
${integ || '(none)'}
${RULES}`, { label: 'review:science', phase: 'Review', model: 'sonnet', effort: 'medium' }),
  () => agent(`Review the new story package packages/zoom/ for CODE, THE RULES OF THE REPOSITORY AND FRAME TIME. Read packages/zoom/src/SPEC.md and the sources in src/ (the zoom driver in the engine layer, the thread, each set), git log -p for files outside the package that this work touched. Check against AGENTS.md "Rules every change must keep": update depends only on params and time (seek to any time gives the same picture); no per-frame allocation, picks or walks; no getWorld* or updateWorldMatrix on a camera in a draw hook; GL.rig never moved; keepClear; fadeDepth while fading; at most two sets drawn; dispose clears timers and frees geometry; render* and draw* twins in step; collab hooks identical to the template and state() outcomes only, apply(state()) stable; no AudioContext; sfx lines as the template; built files not edited by hand (build --check, scan --check, release --check, toc --check: run these four); sw.js and FORMAT handled if the shell or state shape changed; the docs lines added. Take the numbers of the headset below as the truth about frame time and say what in the code explains each slow chapter and the cheapest fix. Do not edit anything. Return at most 12 findings, most serious first, each: file and line, the fault, the fix; HIGH, MEDIUM or LOW.
HEADSET REPORT:
${bench1 || '(none)'}
INTEGRATOR'S REPORT:
${integ || '(none)'}
${RULES}`, { label: 'review:code', phase: 'Review', model: 'sonnet', effort: 'medium' }),
])
const reviewText = reviews.map((r, i) => '## ' + ['science', 'code'][i] + '\n' + (r || '(no review returned)')).join('\n\n')

phase('Fix')
const fix = await agent(`One fix round on the new story package packages/zoom/ (you own every file in it, packages/index.json, and what the fixes need outside it). The findings of two reviewers and the numbers of the headset are below. Check each HIGH and MEDIUM finding against the source in one pass (a finding may be wrong: say so and why), fix the real ones, and fix every chapter the headset measured as slow by the cheapest means its rows point to (fewer blended layers, thinner points close up, merged draws). LOW findings only where a line or two does it. Do not change the spoken words except a number the facts table requires (then the voice must be rendered again: run node tools/voice/narrate.mjs zoom and node tools/voice/check.mjs zoom as tools/voice/README.md says; ~/kokoro is set up). Then: build, the cheap checks (node --check; build --check; node tools/packages/scan.mjs --check; node tools/packages/check.mjs packages/zoom --load; node tools/release.mjs --check; node tools/docs/toc.mjs --check), commit by explicit path, push to dev (rejected: fetch, merge --no-edit FETCH_HEAD, push; never force). Report: each finding, fixed / not a fault / left (why); the pushed hash.
REVIEWS:
${reviewText}
HEADSET REPORT:
${bench1 || '(none)'}
VOICE REPORT:
${voice || '(none)'}
${RULES}`, { label: 'fix', phase: 'Fix', model: 'opus', effort: 'high' })

const bench2 = (bench1 && !/NO TOKEN/.test(bench1))
  ? await agent(BENCH + '\nThis is the second run, after a fix round. The first run reported:\n' + bench1 + '\nSay for each chapter whether it moved.', { label: 'headset:after', phase: 'Fix', model: 'sonnet', effort: 'medium' })
  : 'not run (no token)'

return { lost, foundation, facts, setReports, integ, voice, bench1, reviewText, fix, bench2 }

````

## Status

- 1 December 2026: stopped by the owner before anything was built; to be run whole by a fresh session.
- 2 December 2026: built whole by the fresh session (the script above, 16 agents, then a short second run of 3)
  and pushed to `dev` (a2bd57e..b89ff10). The story is `packages/zoom/`, 13 chapters, 7:48, on the Experiments
  set, with explore mode; no shell file changed (no new `VERSION`, no `FORMAT`). It is described in
  `docs/agents/stories.md`, `packages/zoom/README.md` and `src/SPEC.md`.
- Deviations from the brief: the keyed param is `zway` (decades travelled along the route; `S.zoom` is worked out
  from it), since the route passes the cell three times; no `keepClear` but a scale cap (`xrCap`, 0.35 m);
  lbi's `dna.js` is not pasted (unused); the facts table corrected six spoken numbers (twelve exons, about
  eighteen thousand letters, "more than eight billion", the blood "your heart pumps", lobules "depending on how
  you count"); after the science review the main conversation reworded six lines (chapter 1's handshakes "where
  it has been measured", chapter 7's web "here we draw them as", chapters 8, 10, 11) and the voice was rendered
  again.
- Headset (Quest 3, v258, three whole runs): every chapter holds 120 Hz (means 8.34 to 8.39 ms, 0.33 missed
  frames a second in the third run). Fixed after the first run: the 62 ms frame in chapter 3 (small meshes of a
  hidden stop sent ahead), the nucleus's fill (chapter 9: GPU busy 71 % to 60 %, missed 23 to 12). Highest GPU
  busy now: the Earth, 69 % (chapters 1 and 13). Honest counts a stop (at 60 % of each chapter): at most 26
  draws, 59k triangles, 52k points.
- Open: `bench.mjs budget` samples 0.05 s into a chapter, where this story still shows the previous stop (its
  hand-overs start 0.5 to 1 s in and last 4 to 10 s), so its rows come out a chapter late and zoom is not in
  `tools/bench/budgets/quest-3.json`; the budget step needs a per-chapter time. On a phone-sized page a chapter's
  heading goes under the read-out once the text needs the room (never half covered). Science review's optional
  points left: "thirty to forty trillion", the 43-link delivery tag unspoken. Smoke, collab and audio suites not
  run (they run before `main` moves).
- Untested and unheard until the owner tries it: the comfort of the zoom (1.0 decade a second at most, stops
  growing past you), the stereo sense of size, the look in stereo, the labels and read-out in the headset, the
  voice. This file can be deleted once the owner has tried the story (the session does not delete files).
