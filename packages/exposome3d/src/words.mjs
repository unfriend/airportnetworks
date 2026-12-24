// Every word of the story, readable, one line a key: node packages/exposome3d/src/words.mjs writes src/text.json from it.
// ch.<key> a chapter's name; <chapter>.<line> the panel's lines (key points and exact numbers, {0} {1} ... looked up in the data as the page runs);
// <chapter>.<line>.say what the voice says with it. British spelling; one speaker; the voice has its own words, the panel the numbers.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const W = `
ch.morning = Morning
ch.hall = Shelves
ch.entry = One molecule
ch.genome = Your genes
ch.pair = Two strangers
ch.fall = Threads
ch.clot = Blood
ch.web = The web
ch.airway = Ozone
ch.europe = Europe
ch.dew = Dew

morning.title = One ordinary morning
morning.lede = What reaches you before breakfast is over, and the threads between it all
morning.breath = One breath: <b>smoke, coffee, the street</b>.
morning.breath.say = Take a breath. It's early, and somebody has just blown out the candle. With that one breath comes a trace of smoke, the smell of coffee, and a little of the street outside.
morning.food = Then toast, a lemon, a pill.
morning.food.say = Then there's breakfast. Toast, a bit too dark on one side. A lemon. And the pill you take without thinking about it.
morning.hands = <b>Caffeine</b> from the cup, <b>limonene</b> from the peel, <b>benzo[a]pyrene</b> from the burnt edge.
morning.hands.say = Every one of these things hands you something. The coffee hands you caffeine. The lemon peel, limonene, which is the smell. And the burnt edge of the toast, a small flat molecule with a bad name. Benzo-a-pyrene.
morning.word = The <b>exposome</b>: everything that reaches you from outside, over a whole life.
morning.word.say = Scientists have a word for all of it together. Everything that reaches you from the outside, over a whole life. They call it the exposome.
morning.web = There is a web in the window. You can't see it yet.
morning.web.say = Oh, and there's a spider's web in that window. You can't see it yet. Keep it in mind.
morning.credits = After Lombardo, Hütter, Unterlass and Menche, <i>Nature Communications</i> 17, 5754 (2026). The three molecules are drawn about a hundred million times too large.

hall.title = Ten thousand strangers
hall.all = <b>{0}</b> substances seen to change something in human genes, most of them drawn as the molecule they are.
hall.all.say = This is its chemical part. Nearly ten thousand substances that have been seen to do something to our genes. And most of them are drawn here as the molecule they really are.
hall.kinds = Pesticides, medicines, metals, spices, hormones, soot.
hall.kinds.say = Weedkillers and medicines. Metals, spices, hormones, soot.
hall.shelf = A chemist's order: one bay for each of {0} families.
hall.shelf.say = How would you put them in order? A chemist knows how. You sort them, mostly, by what they're made of. And every family gets its own shelf.
hall.near = Rings with rings, sugars with sugars.
hall.near.say = It looks wonderfully tidy. It looks like knowledge.
hall.ask = What a thing is made of. <b>Not what it does.</b>
hall.ask.say = But it doesn't tell you the one thing you'd really like to know. What does any of them do to you?
hall.credits = Substances and their genes: the Comparative Toxicogenomics Database, as the authors used it. {0} of the {1} have one structure of their own; mixtures, metals' many forms and proteins stand as a small clump. A substance can belong to several families; it stands in its first. The families are those of the medical library's index (MeSH): most by make, two by what they do or are used for.

entry.title = One molecule from the toast
entry.follow = <b>Benzo[a]pyrene</b>: five flat rings of carbon, at home in fat.
entry.follow.say = So let's follow one. The one from the toast. Say it has made its way into your body. Five flat rings of carbon, and greasy. That's how it slips straight through the skin of a cell.
entry.catch = Caught by the <b>AH receptor</b>, in a pocket deep inside.
entry.catch.say = Inside, a protein is waiting for visitors like this one. It's called the A-H receptor. This is its real shape, measured atom by atom. And deep inside it there's a pocket that fits.
entry.go = It moves to the nucleus, trades its minders for a partner, and grips the <b>DNA</b>.
entry.go.say = Now that it's holding something, it moves to the nucleus, minders and all. There it lets go of them, takes a new partner, and grips the D-N-A.
entry.on = A gene is switched on.
entry.on.say = And a gene is switched on. One small molecule, and your genes have heard about it.
entry.credits = Shapes from the Protein Data Bank: the receptor with benzo[a]pyrene and its minders, 8QMO; on DNA with its partner ARNT, 8XS8; the gate into the nucleus, 7R5J. The cell's skin: a computed sheet of real fats by Suman Samantray (Zenodo 8331752, CC BY 4.0). The gene: CYP1A1. Its enzyme starts to take the molecule apart, and some of the pieces are more reactive than the whole. Sizes to scale with each other, distances not.

genome.title = Sixteen thousand threads
genome.all = Your chromosomes, one of each: each gene at its place.
genome.all.say = These are your chromosomes, one of each kind. Long, long threads, wound up. And nearly every one of your genes has its place here.
genome.bap = Genes this one molecule was seen to change: <b>{0}</b>.
genome.bap.say = And these are the genes our molecule has been seen to change. More than sixteen thousand.
genome.few = Most are quieter: half of all substances here touch <b>{0} genes or fewer</b>.
genome.few.say = It's one of the most studied chemicals there is. Most aren't like that. Half of all the substances on our shelves touch three genes, or fewer.
genome.casp = Turned round: <b>CASP3</b> is touched by {0} substances, the most of any gene.
genome.casp.say = Now turn it round, and pick one gene. Caspase three. When a cell is too badly damaged, this is what takes it apart. And about seventeen hundred different substances pull on it.
genome.tie = Two substances, the same genes?
genome.tie.say = So here's a thought. If two substances pull on the same genes, shouldn't we tie them together?
genome.credits = {0} links between {1} substances and {2} human genes, each from a published experiment (Comparative Toxicogenomics Database). Each light stands where its gene lies on the human genome (GRCh38); nearly nine genes in ten could be placed. CASP3 is also one of the genes most often tested. The chromosomes are to scale in length; how they are wound is our drawing.

pair.title = Two strangers
pair.two = A hormone medicine of 1938, and the poison of a mould on grain.
pair.two.say = Take these two. One is a hormone medicine, made in a laboratory in nineteen thirty-eight. The other is made by a mould that grows on grain. They have nothing to do with each other.
pair.lock = Both fit the pocket of the <b>oestrogen receptor</b>.
pair.lock.say = But look where they go. This is the oestrogen receptor. The first one fits its pocket. And so does the second.
pair.same = {0} and {1} genes; <b>{2} in common</b>. By chance it would be about {3}.
pair.same.say = Same lock. And many of the same genes. Each of them touches more than two hundred and fifty. And ninety-two are the same. By chance, it would be three.
pair.tie = So we tie a thread.
pair.tie.say = That's far more than chance would give. So we tie a thread.
pair.credits = Diethylstilbestrol (PDB 3ERD) and zearalenone (5KRC, a receptor with one building block changed), each as it was measured in the pocket of the oestrogen receptor alpha. By chance: two lists of these lengths drawn blindly from {0} genes. The authors test every pair, and keep a thread only where chance cannot explain it.

fall.title = Let the threads pull
fall.all = <b>{0}</b> pairs. The strongest <b>{1}</b> threads are kept.
fall.all.say = And now we do that for every pair. That's nearly fifty million pairs, and we keep only the strongest threads. About seven hundred thousand.
fall.pull = Now let them pull.
fall.pull.say = Then we let the threads pull.
fall.mixed = The chemist's families are mixed right through: alike in make, alike in effect, <b>hardly related</b>.
fall.mixed.say = Look at the colours. The chemist's families are mixed right through. Over all those pairs, what a molecule is made of tells you very little about which genes it touches.
fall.order = A new order, by what they touch:
fall.order.say = But there's a new order in here. This group touches the immune system. This one, how the body handles fat. And this one, how it clears out medicines.
fall.g0 = the immune system and its signals
fall.g1 = how the body handles fat
fall.g2 = how it clears out drugs
fall.credits = {0} substances have a thread here. {1} large groups hold {2} % of them. Alike in chemistry against alike in genes: a correlation of {3}, where 1 would be a perfect match (from the authors' own analysis). The layout is the authors' own; of the threads the strongest are drawn.

clot.title = Twenty-one that belong together
clot.four = A chain of sugars, a hormone, an X-ray dye, a tranquilliser.
clot.four.say = Let's pull out one small group. Twenty-one substances. A blood thinner from the hospital, which is a long chain of sugars. A hormone from the contraceptive pill. A dye for X-ray pictures. And a tranquilliser. No chemist would ever put these on one shelf.
clot.blood = What they share: <b>how blood clots</b>.
clot.blood.say = What they share is this. Blood, as it clots. A net of fine threads that catches the red cells, and closes the wound.
clot.brake = Heparin ties a brake, <b>antithrombin</b>, to the enzyme that spins the threads.
clot.brake.say = The blood thinner ties a brake onto the very enzyme that spins those threads. And the other three? Each of them has been seen to touch the gene for that same brake.
clot.point = Not which shelf it sits on: <b>which of your systems it disturbs</b>.
clot.point.say = That's the heart of it. It doesn't matter which shelf a molecule sits on. What matters is which of your systems it disturbs.
clot.guess = A new neighbour, once tested: a first guess at what else it touches.
clot.guess.say = And that's useful. Say a new substance gets its first few tests, and it lands in this group. Then we have a first guess at what else it might touch.
clot.credits = {0} of the {1} touch the gene for prothrombin (F2), {2} the one for antithrombin (SERPINC1). Shapes: antithrombin, heparin and thrombin, PDB 1TB6. The pill is shown by its oestrogen, ethinylestradiol. This says what was seen in experiments, not what a medicine does to a patient.

web.title = Where it hits
web.hang = Your proteins: <b>{0}</b> drops, <b>{1}</b> contacts.
web.hang.say = So which disturbances matter most? Picture all your proteins, hanging in a web. Nearly nineteen thousand drops.
web.order = In the middle the best connected, at the rim the loners.
web.order.say = In the middle hang the ones with the most partners. At the rim, the loners.
web.rim = Touch the rim: a few drops move.
web.rim.say = Touch one at the rim, and hardly anything moves.
web.mid = Touch the middle: <b>the whole web shakes</b>.
web.mid.say = Touch one in the middle. And the whole web shakes.
web.where = Where substances hit:
web.where.say = Nearly every substance touches this web somewhere. Many hit a tight group, right in the middle. Some hit only the big hubs. A few, one small corner at the rim. And about a third are scattered all over.
web.p0 = a group in the middle: <b>crocin</b>, the colour of saffron
web.p1 = only the hubs: <b>potassium nitrate</b>, a curing salt
web.p2 = a corner at the rim: <b>gabapentin</b>, a medicine for nerves
web.p3 = scattered: <b>2,3-pentanedione</b>, in coffee's aroma
web.harm = A weak trend: a higher hazard score, a hit <b>nearer the middle</b>.
web.harm.say = And there's a trend, though a weak one. The higher a substance's hazard score, the nearer the middle it tends to hit.
web.credits = The human interactome of the authors. Where a protein hangs is ours: its turn of the spiral by how many partners it has, its side near its partners. Hazard: a score from the NORMAN network for {0} substances; it rises with the best connected target, a weak but clear trend here (r = {1}); well studied substances have more of both. The four examples are our pick.

airway.title = Two neighbours
airway.place = An illness has a place in the web: <b>asthma</b>, {0} proteins.
airway.place.say = An illness has its place in this web, too. These drops belong to asthma.
airway.next = <b>Ozone</b> hits right next door: on average <b>{0} steps</b> away.
airway.next.say = And these are the ones that ozone touches, the gas in summer smog. Right next door. On average, it's less than two steps from one to the other.
airway.tube = In asthma, a small airway narrows, and <b>ozone makes it worse</b>.
airway.tube.say = And doctors know what that means. This is one of the small airways in your lungs. In somebody with asthma, ozone makes the wall swell, and the muscle around it tighten. And there's less and less room for air.
airway.count = There are no lungs in this web. <b>It only counted steps.</b>
airway.count.say = There are no lungs in this web. It only counted steps.
airway.pairs = <b>{0}</b> pairs of substance and illness measured; <b>{1}</b> are close.
airway.pairs.say = So you can do that for every substance, and every illness. Sixty million pairs. More than one and a half million of them came out close.
airway.credits = Close: closer than chance allows, with allowance for so many tests (ozone and asthma: z = {0}; {1} papers in PubMed name both). The airway is drawn after microscope pictures; it is a model, not a patient.

europe.title = Out into the world
europe.up = {0} countries, {1} to {2}.
europe.up.say = But a web isn't people. So let's go up. A long way up. This is Europe, on that same morning.
europe.report = Factories must report what they release into air and water.
europe.report.say = Factories here have to report what they let out, into the air and into the water. So for every country, we know what stands out.
europe.italy = <b>Italy</b>: endrin, among its releases to water. Close to it in the web: <b>bowel cancer</b>, {0} times western Europe's rate.
europe.italy.say = Take Italy, as one example. Among the things that stand out in what it releases to water is endrin, an insect poison that was banned long ago. In the web, endrin sits close to bowel cancer. And in Italy, bowel cancer is a little more common than in western Europe as a whole.
europe.proof = One case proves nothing.
europe.proof.say = Now, one case proves nothing. Countries differ. In how old people get, in what they eat, in how often they're checked. So it was done for every country.
europe.most = In <b>{0} of {1}</b> countries (air) and <b>{2} of {3}</b> (water), what is close is also more common.
europe.most.say = And in about two out of three, the illnesses close to its chemicals are more common there than the ones far away.
europe.where = A tendency, not a proof. <b>It says where to look.</b>
europe.where.say = That's a tendency. It's not a proof. The common illnesses are also the best studied ones, and that alone can pull them close. So it doesn't say what made anybody ill. It says where to look.
europe.credits = Italy is an example, picked for its thread: other cancers are as much more common there. The thread is steps in the web, not a way from the water into anyone. Releases: the European Environment Agency's register, as the authors used it. How common an illness is: the Global Burden of Disease study. The height of a thread: the authors' score of a country's releases, weighted by how central their targets are. Earth: NASA Earth Observatory, NOAA.

dew.title = Dew
dew.back = Back to the table. The coffee is still warm.
dew.back.say = Back to the table. The coffee's still warm.
dew.web = The web was there <b>the whole time</b>.
dew.web.say = And there's the web in the window. It was there the whole time. You can only see it now because of the dew.
dew.map = Thousands of studies, each one a drop.
dew.map.say = That's what this map is. The threads between the things around us were always there. Then came thousands of small studies, each one a drop. And suddenly, you can see them.
dew.not = Not in it: how much, how long, what adds up, and all that <b>nobody has studied yet</b>.
dew.not.say = There's a lot it doesn't know. How much of something you took in. For how long. What happens when it all comes together. And it only knows what somebody has already studied.
dew.last = Not: what are you made of? <b>Who are your neighbours?</b>
dew.last.say = But once the next new molecule has had its first few tests, we can ask it a better question. Not, what are you made of. But, who are your neighbours?
dew.yours = Now the web is yours.
dew.yours.say = And now, the web is yours. Go on. Touch it.
dew.credits = Data: the authors' deposit (Zenodo 18793297, CC BY 4.0), built on the Comparative Toxicogenomics Database, DisGeNET, the NORMAN network, the European Environment Agency and the Global Burden of Disease study. Molecules folded with RDKit. The voice is synthetic (Kokoro). Nothing here is medical advice.
`;
const X = `
tab.scenes = Scenes
scene.table = The table
scene.hall = Shelves and threads
scene.entry = One molecule
scene.genome = Your genes
scene.pair = Two strangers
scene.clot = Blood
scene.web = The web
scene.airway = A small airway
scene.europe = Europe
scene.table.about = A breakfast, just before sunrise. Blow the candle out, let the molecules rise, let the dew fall.
scene.hall.about = {0} substances: as dust in the light, on the chemist's shelves, or where their threads pull them. Point at one for its name.
scene.entry.about = Benzo[a]pyrene from the burnt toast: into the cell, into the receptor, onto the DNA.
scene.genome.about = Every gene where it lies. Choose whose genes are lit.
scene.pair.about = One pocket, two very different guests.
scene.clot.about = Fibrin threads, red cells, and the brake that heparin ties on.
scene.web.about = {0} proteins on one web, the best connected in the middle. Touch it.
scene.airway.about = From the inside: ozone comes in, the wall swells, the muscle tightens.
scene.europe.about = What the factories of {0} countries report, country by country.
x.view = View
x.note = What experiments have seen, not advice. Where a protein or a substance stands says whom it is close to, not where it is in you.
x.clear = Clear
x.s.miss = Nothing here is called "{0}".
x.s.genes = genes touched
x.s.links = threads
x.s.ill = illnesses close by
x.s.group = It belongs with
x.s.line = {0} genes, {1}
kbd.hint = Type a name
kbd.noun = name
kbd.tip = Point and press to type
`;
const strings = {}; for (const l of (W + X).split('\n')) { const m = /^([\w.]+) = (.*)$/.exec(l); if (m) strings[m[1]] = { en: m[2] }; else if (l.trim()) throw new Error('words: ' + l); }
// (a scene's own few words, its labels and controls: src/words/<set>.txt, the same lines)
const own = path.join(here, 'words'); if (fs.existsSync(own)) for (const f of fs.readdirSync(own).sort()) for (const l of fs.readFileSync(path.join(own, f), 'utf8').split('\n')) { const m = /^([\w.]+) = (.*)$/.exec(l); if (m) strings[m[1]] = { en: m[2] }; else if (l.trim()) throw new Error(f + ': ' + l); }
fs.writeFileSync(path.join(here, 'text.json'), '{\n  "about": "One ordinary morning: every word, by its key, English only; written by src/words.mjs (edit that).",\n  "langs": ["en"],\n  "strings": {\n' + Object.entries(strings).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n  }\n}\n');
const said = Object.keys(strings).filter(k => k.endsWith('.say')); console.log(Object.keys(strings).length, 'words;', said.length, 'spoken lines,', said.map(k => strings[k].en.split(/\s+/).length).reduce((a, b) => a + b), 'spoken words');
