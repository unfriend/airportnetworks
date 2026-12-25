// The score: every word of the story, how long the voice takes over it, and everything that moves, said by line ("two seconds into this line"), so that a
// changed sentence moves all that belongs to it. Writes timeline.json, text.json's story part and sets/way.js (the way of the view). Not part of the story itself.
// usage: node packages/soil3d/src/score.mjs            writes the three files
//        node packages/soil3d/src/score.mjs --times    also prints when each line and each mark begins (story seconds, and the recording's, 1.1 times as long)
//        node packages/soil3d/src/score.mjs --way      also prints the way: how fast the width changes and the view travels, and where that is too fast
// The narration's own table (timeline.json, narration) is kept as it is while its last pair is still the story's end; else it is laid out anew by tools/voice/narrate.mjs.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), RATE = 1.1, LEAD = .6, TAIL = .55, GAP = .5;
export const CHAPTERS = [["sack", "Intro"], ["under", "Under the wheat"], ["relay", "The relay"], ["ways", "Two ways out"], ["hold", "Holding on"], ["trial", "The trial"], ["crowd", "The crowd"], ["one", "One that didn't"]];
// [name, the panel's words, the voice's words, the pause after them (s)]. How long the voice takes over them: lengths.json (src/lengths.mjs measures it)
export const LINES = [
  ["sack.title", "The one that got away", "", 0],
  ["sack.lede", "What becomes of a sack of fertiliser", "", 1.6],
  ["sack.hungry", "A wheat field in Japan, early in the morning. It looks full. <b>It is hungry.</b>", "Early morning, in a wheat field in Japan. It looks full. It's hungry.", 0.7],
  ["sack.sack", "What it is short of is <b>nitrogen</b>. So the farmer spreads some.", "What it's short of is nitrogen. So the farmer spreads some. White grains, a whole sack.", 0.8],
  ["sack.half", "<b>Less than half</b> of it ends up in the wheat. This is the story of the rest.", "Here's the odd part. Less than half of it ever ends up in the wheat. This is the story of the rest: the one that got away.", 1.3],
  ["sack.credits", "After the slides and the field trial of Marina Montserrat Díez and colleagues (University of Vienna, JIRCAS, University of Thessaly, Université Lyon 1). The slides put it as \"less than 50 per cent\". Field, soil and microbes are drawn, not photographed.", "", 0],
  ["under.title", "Under the wheat", "", 0],
  ["under.grain", "One grain. It lands, it rains, <b>it is gone</b>.", "Let's follow one grain. It lands. It rains. And it's gone, melted into the ground.", 2.2],
  ["under.ground", "The ground is not solid. It is <b>crumbs</b>, made of smaller crumbs, with water in the corners and air in the halls between them.", "And the ground isn't solid at all. It's crumbs, and crumbs made of crumbs, and in between, a lot of nothing. The water keeps to the corners. The air has the big halls.", 1.2],
  ["under.about", "Springtails, threadworms, an earthworm's burrow: someone is always about.", "Someone's always about.", 2.4],
  ["under.roots", "Here are the ones it was meant for: <b>roots</b>, with hairs about 12 micrometres thick.", "And here are the ones it was meant for. Roots, with hairs finer than yours, feeling along every crumb.", 1.2],
  ["under.clings", "The nitrogen is <b>ammonium</b> now. It clings to the crumbs, and waits.", "Our nitrogen's called ammonium now. It clings to the crumbs. So it stays put, and the root can come and get it.", 1.0],
  ["under.credits", "Sizes are true to the ladder at the edge of the picture. Ammonium is tinted amber here, nitrate blue and nitrous oxide lilac; the one atom we follow is white. The tints are ours: in the ground none of them has a colour.", "", 0],
  ["relay.title", "The relay", "", 0],
  ["relay.else", "Somebody else is hungry too.", "But somebody else is hungry too.", 1.2],
  ["relay.empty", "A spoonful of soil holds <b>billions of microbes</b>. They cover less than a hundredth of its surface.", "You have to look for them. A spoonful of soil holds billions of microbes. And still, the place looks empty.", 1.4],
  ["relay.archaeon", "An <b>archaeon</b>, <i>Nitrososphaera viennensis</i>, 0.8 micrometres wide. It lives on ammonium.", "This one's an archaeon. More than a thousand of them, side by side, would make a millimetre. And ammonium is what it lives on.", 1.0],
  ["relay.takes", "It takes one in, burns it for a little energy, and drops what is left: <b>nitrite</b>.", "It takes one in, burns it for a little energy, and drops what's left: nitrite.", 2.6],
  ["relay.next", "The next one turns nitrite into <b>nitrate</b>. A relay, called nitrification; some, the comammox bacteria, run both legs alone.", "The next one's waiting for exactly that. It makes nitrate. A relay, runner to runner. And some run both legs alone.", 1.4],
  ["relay.credits", "First runners: ammonia-oxidising archaea and bacteria (AOA, AOB); second: nitrite-oxidising bacteria (NOB). The enzyme shown is the bacterial one, ammonia monooxygenase of <i>Nitrosomonas europaea</i> (PDB 9CL6), as a stand-in: the archaeal one is not fully known. It only takes the first step; others finish the leg.", "", 0],
  ["ways.title", "Two ways out", "", 0],
  ["ways.down", "Nitrate does not cling. The next rain <b>washes it down</b>, past the last root.", "And here's the trouble. Nitrate doesn't cling. The next rain takes it down, past the last root, and it's gone for good.", 1.6],
  ["ways.up", "At the hand-overs a little slips out as <b>nitrous oxide</b>, laughing gas. It warms the planet some 270 times as much as the same weight of CO<sub>2</sub>.", "And at the hand-overs, a little slips out as gas. Laughing gas. There's nothing funny about it: it warms the planet some two hundred and seventy times as much as the same weight of C O 2.", 1.4],
  ["ways.again", "So the wheat is hungry again. And the farmer fetches <b>another sack</b>.", "So the wheat's hungry again. And the farmer goes to get another sack.", 1.6],
  ["ways.credits", "Over 100 years nitrous oxide has 273 times the warming effect of carbon dioxide: IPCC, Sixth Assessment Report. Other microbes, which take nitrate apart where air is short, let it out too.", "", 0],
  ["hold.title", "A wheat that holds on", "", 0],
  ["hold.grass", "A wild grass that grows on <b>sand</b>, <i>Leymus racemosus</i>: a distant cousin of wheat.", "Now, a long way from here, there's a grass that grows on sand, where there's nothing to waste. A distant cousin of wheat.", 1.6],
  ["hold.seep", "Its roots release substances that <b>slow the first runner down</b>.", "Its roots seep something into the ground, that slows the first runner down.", 2.2],
  ["hold.arm", "Breeders borrowed <b>one piece of one chromosome</b>, for every cell of an ordinary wheat.", "So breeders borrowed it. One piece of one chromosome, from the wild grass, in every cell of an ordinary wheat.", 2.2],
  ["hold.idea", "Slow the first runner, and the ammonium stays where it is, and the root gets there first. <b>That is the idea.</b>", "The idea's simple. Slow the first runner, and the ammonium stays where it is. And the root gets there first. That's the idea.", 1.6],
  ["hold.credits", "Called biological nitrification inhibition, BNI. Until this trial the evidence was one bacterium in a dish and one day in a field. The wheats are Munal-BNI and Munal-control, the same wheat without the piece: Subbarao et al., <i>PNAS</i> (2021). The dunes are not next door: this grass grows from south-east Europe to Central Asia. Chromosomes and seep are drawn, not measured.", "", 0],
  ["trial.title", "The trial", "", 0],
  ["trial.plots", "<b>{0} plots</b>: half with the new wheat, half with the same wheat without that piece.", "So they tried it, outdoors. Twenty-four plots. Half with the new wheat, half with the same wheat without that piece.", 1.0],
  ["trial.days", "No fertiliser, fertiliser, or fertiliser and a chemical brake (DCD). <b>70 days</b>, {0} samples of soil from the roots.", "Some got nothing. Some got fertiliser. Some got fertiliser and a chemical brake. And then: seventy days.", 3.4],
  ["trial.nitrate", "Fertilised plots, day 24: <b>{0} against {1}</b> milligrams of nitrate nitrogen a kilogram of soil (p = {2}).", "Day twenty-four. Open the ground, under two plots that were fed. Under the new wheat, there's a third less nitrate.", 1.8],
  ["trial.jar", "Nitrous oxide from a jar of that soil: <b>{0} against {1}</b> parts per million at the peak. The field's own value shows no clear difference: {2} against {3}, p = {4}.", "And a jar of its soil breathes out less than a third of the laughing gas. Mind you, the other measurement, from the field, doesn't show that. Nobody knows why yet.", 1.6],
  ["trial.green", "The hungry plots on day 70: <b>{0}</b> for the new wheat's leaves, <b>{1}</b> for the other's (SPAD, a measure of leaf green).", "And by day seventy? Look at the hungry ones, the plots that got nothing. The new wheat's still green. The other one's going yellow.", 2.0],
  ["trial.credits", "The trial is by JIRCAS, Japan; its plot map is not given, so the layout is ours. 250 kilograms of nitrogen a hectare; soil from around the roots. Leaf green and the jars are read off the slides; nitrate and the field's gas are group means. Only day 24 is starred. Used with the authors' permission.", "", 0],
  ["crowd.title", "The crowd", "", 0],
  ["crowd.ask", "Did it change who lives down there?", "Did it change who lives down there? Let's ask them. All of them.", 1.8],
  ["crowd.lights", "Every light is one kind of microbe: about <b>{0} kinds</b> in this field ({1} drawn).", "Every light is one kind of microbe. This one field has about a hundred thousand.", 1.8],
  ["crowd.feed", "Fertiliser: <b>{0} of the {1}</b> common kinds answer.", "Give them fertiliser, and about half of the common ones answer.", 2.2],
  ["crowd.wheat", "The wheat: <b>{0}</b> of {1}.", "Now change the wheat instead.", 3.0],
  ["crowd.two", "No clear change from the wheat line.", "Two. Two, out of more than three thousand.", 1.6],
  ["crowd.hang", "{0} kinds, {1} links ({2} drawn): kinds whose numbers rise and fall together. <b>That is not working together.</b>", "We've hung together the ones that come and go together. They share good days, and bad days. It doesn't mean they work together.", 1.4],
  ["crowd.mix", "Shuffle the samples, and <b>not one link</b> is left: the pattern is real. It follows the feed and the plots; the wheat line explains under 1 per cent of any big group's ups and downs.", "Mix up the samples, and it all falls apart. So the pattern's real. It just isn't about the wheat.", 2.0],
  ["crowd.credits", "Kinds are sequence variants of the 16S rRNA gene; the common ones make up 95 per cent of what was read. The network was built for this story and is not the authors' analysis: Spearman's correlation of at least 0.6, false discovery under 5 per cent. Where a light hangs has no meaning but who its neighbours are; each big group brightens and dims as its kinds did in 12 of the 120 samples.", "", 0],
  ["one.title", "One that didn't", "", 0],
  ["one.so", "A wheat that stays green for longer. Ground that loses less nitrate. A crowd that shows no clear change.", "So: a wheat that stays green for longer. Ground that loses less. And a crowd that hardly seems to notice.", 1.0],
  ["one.hints", "<b>Strong indications, not yet proof.</b>", "Those are strong hints. They aren't proof.", 1.4],
  ["one.next", "What comes next: to <b>mark the atoms</b> and follow them for real, and to read which of the microbes' genes are switched on.", "What's next is to mark the atoms, and follow them for real. One by one, out here, the way we just did in our heads.", 3.2],
  ["one.this", "This one <b>did not get away</b>.", "And this one? This one didn't get away.", 5.5],
  ["one.credits", "After the slides by Marina Montserrat Díez, Tadashi Yoshihashi, Guntur Subbarao Ventaka, Eleftheria Bachtsevani, Dimitrios Karpouzas, Christina Hazard, Melina Kerou and Christa Schleper (University of Vienna; University of Thessaly; Université Lyon 1; JIRCAS, Japan). The BNI wheat: Subbarao et al., PNAS. The trial's data used with the authors' permission. Marking means isotope studies with nitrogen-15. Narration: a synthetic voice (Kokoro).", "", 0],
];
// ---- when each line begins (recording seconds)
const LEN = fs.existsSync(path.join(here, 'lengths.json')) ? JSON.parse(fs.readFileSync(path.join(here, 'lengths.json'), 'utf8')) : {}, long = s => LEN[s] || (console.log('not measured yet (src/lengths.mjs): ' + s.slice(0, 50)), s.split(/\s+/).length / 2.4);
const T = {}, C = {}; let t = 0, ch = '';
for (const [n, , say, pause] of LINES) { const k = n.split('.')[0]; if (k !== ch) { if (ch) { t += GAP; C[ch].b = t; } ch = k; C[k] = { a: t, b: 0 }; } T[n] = say ? t + LEAD : t; if (say) t += LEAD + long(say) + TAIL; t += pause; }
C[ch].b = t + 1; const END = C[ch].b;
// a moment: the line, seconds into it. In story seconds
const r2 = x => Math.round(x * 100) / 100, at = (n, s = 0) => { const a = T[n] !== undefined ? T[n] : C[n] ? C[n].a : NaN; if (!Number.isFinite(a)) throw new Error('no line ' + n); return r2((a + s) / RATE); }, end = r2(END / RATE);
const ev = [{ t: 0, on: 'camera', what: 'cam', set: 'trip', view: 'default' }], start = {};
// a param's moves: first its value at the start, then [line, seconds into it, how long, to]
const move = (p, v0, ...l) => { start[p] = v0; let v = v0; for (const [n, s, dur, to, note] of l) { if (dur) ev.push({ t: at(n, s), on: p, what: 'ramp', dur: r2(dur / RATE), from: v, to, ...(note ? { note } : {}) }); else ev.push({ t: at(n, s), on: p, what: 'key', v: to, ...(note ? { note } : {}) }); v = to; } };
const cue = (n, s, name, set, where, opt, note) => ev.push({ t: at(n, s), on: 'sound', what: 'cue', name, set, at: where, opt, note });
const label = (n, s, dur, set, where, html, cls) => ev.push({ t: at(n, s), on: 'label', what: 'label', set, at: where, html, dur: r2(dur / RATE), ...(cls ? { cls } : {}) });

// ================================================================ the way ==
// [line, seconds into it, what is looked at, how wide (metres a view unit; the picture is about 2.2 units high, the seat 3.6 units before the focus), the turn: ground(down, right)].
// Places: sets/world.js. A tenfold change of width takes at least .8 s of the story (--way says where it does not)
const WAY = [
  // 0 the sack: in the wheat at dawn; the grains fall; along with one
  ['sack', 0, '[.98, .50, -2.1]', .46, 'ground(5, -9)'], ['sack.hungry', 4.5, '[.80, .47, -1.7]', .44, 'ground(6, -6)'], ['sack.sack', 4.6, '[.34, .40, -1.05]', .36, 'ground(9, -1)'], ['sack.half', 5.0, '[.13, .30, -.42]', .19, 'ground(17, 3)'],
  // 1 under the wheat: it lands, melts, and we go down the cut to a hall between the crumbs, to the root, onto the crumb
  ['under.grain', .6, '[.05, .070, -.06]', .070, 'ground(26, 2)'], ['under.grain', 2.6, '[.034, .006, -.0075]', .020, 'ground(30, 0)'], ['under.grain', 5.6, 'GRAIN', .0125, 'ground(33, 0)'], ['under.ground', -.4, '[.034, .0015, -.006]', .0135, 'ground(30, 0)'],
  ['under.ground', 2.4, '[.0375, -.024, -.004]', .021, 'ground(8, 2)'], ['under.ground', 4.6, '[.0338, -.0378, -.0036]', .0088, 'ground(5, 0)'], ['under.ground', 7.2, '[.0337, -.0393, -.0034]', .0046, 'ground(5, 2)'], ['under.ground', 9.4, '[.0339, -.0406, -.0032]', .0030, 'ground(6, 0)'], ['under.about', -.4, '[.0342, -.0408, -.0030]', .0024, 'ground(6, -3)'],
  ['under.about', 2.8, '[.0350, -.0414, -.0026]', .0017, 'ground(7, -4)'], ['under.roots', 2.4, '[.0297, -.0403, -.0018]', .00105, 'ground(8, 0)'], ['under.roots', 7.0, '[.0297, -.0412, -.0017]', .00072, 'ground(12, 2)'], ['under.clings', 2.6, 'at(-6e-5, 6e-5)', .00016, 'ground(17, 2)'], ['under.clings', 7.5, 'at(-1e-5, 1e-5)', 5.2e-5, 'ground(19, 1)'],
  // 2 the relay: over the crumb's skin, mostly empty; the archaeon; into its skin; out again, to the next runner
  ['relay.else', 1.6, 'at(2.2e-5, 6e-6, -3e-5)', 3.6e-5, 'ground(20, 0)'], ['relay.empty', 4.2, 'at(1.0e-5, 3e-6, -1.2e-5)', 1.7e-5, 'ground(21, 0)'], ['relay.empty', 7.6, 'at(1e-6, 8e-7, -1e-6)', 6.0e-6, 'ground(20, -3)'],
  ['relay.archaeon', 1.0, 'at(1e-7, 4e-7)', 1.05e-6, 'ground(15, 0)'], ['relay.archaeon', 6.4, 'at(0, 4.6e-7)', 7.6e-7, 'ground(14, 3)'], ['relay.takes', 1.3, 'ENZ.map((v, i) => v + [-1e-9, 2e-9, 0][i])', 1.35e-8, 'ground(10, 2)'], ['relay.takes', 3.6, 'ENZ.map((v, i) => v + [-1.5e-9, 2.4e-9, 0][i])', 7.0e-9, 'ground(9, 0)'], ['relay.takes', 5.4, 'ENZ.map((v, i) => v + [0, .5e-9, 0][i])', 9.5e-9, 'ground(10, -2)'], ['relay.takes', 8.5, 'at(2.5e-7, 4.4e-7, -5e-8)', 9.0e-7, 'ground(13, 1)'],
  ['relay.next', 1.8, 'at(1.2e-6, 4e-7, -3e-7)', 1.25e-6, 'ground(14, 2)'], ['relay.next', 5.2, 'at(1.0e-6, 4e-7, -6e-7)', 1.9e-6, 'ground(15, 0)'], ['relay.next', 9.0, 'at(-3e-7, 4e-7, -1e-6)', 2.7e-6, 'ground(17, -2)'],
  // 3 two ways out: down with the water past the last root; up again with the gas, through the hall, out between the leaves, over the fields
  ['ways.down', 1.0, 'at(2e-5, 6e-5, 0)', 1.6e-4, 'ground(14, 0)'], ['ways.down', 3.2, '[.036, -.050, -.003]', .0125, 'ground(6, 0)'], ['ways.down', 6.2, '[.047, -.165, -.004]', .029, 'ground(4, 0)'],
  ['ways.up', -.95, '[.056, -.290, -.004]', .046, 'ground(5, 0)'], ['ways.up', .5, '[.047, -.180, -.004]', .15, 'ground(3, 0)'], ['ways.up', 1.7, '[.038, -.075, -.003]', .066, 'ground(3, 0)'], ['ways.up', 5.8, 'at(1.45e-6, 5e-7, -4e-7)', 8e-7, 'ground(14, 0)'], ['ways.up', 6.0, 'at(1.5e-6, 6e-7, -4e-7)', 8e-7, 'ground(14, 0)'],
  ['ways.up', 9.4, '[.0338, -.0388, -.003]', .0068, 'ground(5, 0)'], ['ways.up', 10.2, '[.037, .012, -.010]', .045, 'ground(9, 0)'], ['ways.up', 11.2, '[.05, .36, -.25]', .30, 'ground(8, 0)'], ['ways.up', 12.6, '[.5, 2.6, -5]', 3.4, 'ground(22, -4)'], ['ways.up', 14.1, 'MID', 34, 'ground(34, -8)'],
  ['ways.again', .4, 'MID', 46, 'ground(32, -6)'], ['ways.again', 2.4, '[50, 90, -190]', 190, 'ground(28, 0)'], ['ways.again', 4.3, '[190, 2250, -620]', 850, 'ground(17, 5)'],
  // 4 a wheat that holds on: up through the clouds, over a sea of them (under it the land changes), down over another country to its dunes; the wild grass, its root, into a cell of its tip; the borrowed arm; back out of the wheat's own root tip, up along it
  ['hold.grass', -.5, '[540, 3000, -1390]', 1250, 'ground(13, 10)'], ['hold.grass', 1.3, '[800, 420, -2020]', 420, 'ground(23, 10)'], ['hold.grass', 3.0, 'dune(-6, 3, -20)', 44, 'ground(17, 6)'], ['hold.grass', 5.6, 'dune(0, .36, 0)', 1.25, 'ground(8, 0)'], ['hold.grass', 7.0, 'dune(.01, .10, 0)', .92, 'ground(7, 0)'],
  // (to the slumped edge of the hollow under the tuft, along a bared root to its end; the seep; the grain with the colony; in through the root's side, to the one cell)
  ['hold.seep', -1.5, 'dune(.03, -.10, 0)', .34, 'ground(6, 0)'], ['hold.seep', -.3, 'droot(0, .030, 0)', .066, 'ground(6, 0)'], ['hold.seep', .8, 'droot(.0008, -.0085, 0)', .0115, 'ground(6, 0)'], ['hold.seep', 2.0, 'dcell(1.2e-4, 1e-4, 0)', .0024, 'ground(6, 0)'], ['hold.seep', 2.8, 'dcell(1.6e-4, .9e-4, 3e-5)', .0016, 'ground(6, 0)'],
  ['hold.seep', 3.7, 'dcell(2.4e-4, .9e-4, 1.5e-4)', 2.1e-4, 'ground(8, -4)'], ['hold.seep', 4.5, 'dcell(2.68e-4, 1.2e-4, 2.0e-4)', 3.1e-5, 'ground(9, -4)'], ['hold.arm', -2.0, 'dcell(2.62e-4, 1.2e-4, 1.98e-4)', 3.0e-5, 'ground(10, -6)'], ['hold.arm', -.75, 'dcell(1.75e-4, .7e-4, 1.35e-4)', 2.6e-4, 'ground(12, -11)'],
  ['hold.arm', .5, 'dcell(3e-5, 1e-5, 3e-5)', 7.0e-5, 'ground(18, -18)'], ['hold.arm', 1.6, 'cell(0, 0, 0)', 1.9e-5, 'ground(24, -22)'], ['hold.arm', 2.7, 'cell(1.5e-6, 3e-7, 0)', 7e-6, 'ground(24, -22)'], ['hold.arm', 4.4, 'cell(1.5e-6, 3e-7, 0)', 5.5e-6, 'ground(24, -20)'], ['hold.arm', 6.2, 'cell(0, 0, 0)', 1.5e-5, 'ground(20, -16)'],
  ['hold.idea', -.8, 'cell(0, 2e-6, 0)', 4.5e-5, 'ground(12, -8)'],
  ['hold.idea', 1.4, 'tip(.0002, .0009, 0)', .0011, 'ground(6, 0)'], ['hold.idea', 3.0, '[.0283, -.0462, -.0017]', .0052, 'ground(8, 0)'], ['hold.idea', 4.9, 'at(-6.5e-4, 1.2e-3, 0)', .0017, 'ground(9, 0)'], ['hold.idea', 8.4, 'at(-7e-5, 6e-5, 0)', .00019, 'ground(16, 0)'],
  // 5 the trial: the 24 plots; the first weeks; the ground under two fed ones; two jars; on to day 70 and the hungry ones
  ['trial.plots', .4, '[.034, .02, -.01]', .055, 'ground(24, 0)'], ['trial.plots', 3.6, '[1.2, 0, -9.2]', 10.0, 'ground(43, 5)'], ['trial.plots', 8.0, '[1.4, 0, -9.0]', 9.2, 'ground(40, -1)'], ['trial.days', 4.0, '[1.6, 0, -8.4]', 8.3, 'ground(37, -7)'], ['trial.days', 7.0, '[1.7, .2, -5.4]', 5.2, 'ground(29, -4)'],
  ['trial.nitrate', 1.0, '[1.625, .28, -.3]', 1.7, 'ground(17, 0)'], ['trial.nitrate', 4.2, '[1.625, -.10, 0]', 1.24, 'ground(18, 0)'], ['trial.nitrate', 8.6, '[1.625, -.20, 0]', 1.10, 'ground(15, 2)'],
  ['trial.jar', 2.3, '[1.625, .385, -.22]', .185, 'ground(9, 0)'], ['trial.jar', 9.6, '[1.625, .385, -.22]', .160, 'ground(6, 5)'],
  ['trial.green', 1.3, '[-1.4, .75, -.8]', 2.1, 'ground(17, -2)'], ['trial.green', 3.8, '[-5.875, .55, -1.0]', 1.15, 'ground(11, -2)'], ['trial.green', 8.6, '[-5.875, .55, -.9]', 1.0, 'ground(9, 3)'],
  // 6 the crowd: night; the lights over the plots
  ['crowd.ask', 3.2, '[.6, 1.7, -5.6]', 2.3, 'ground(9, 22)'], ['crowd.ask', 6.4, '[-.6, 2.4, -8.4]', 3.2, 'ground(3, 44)'], ['crowd.lights', 4.0, '[-1.3, 3.9, -10.0]', 3.7, 'ground(-1.5, 59)'], ['crowd.feed', 3.0, '[-1.0, 4.4, -10.4]', 3.9, 'ground(-3, 63)'], ['crowd.two', 0, '[-1.3, 4.4, -10.0]', 3.0, 'ground(-4, 72.5)'], ['crowd.hang', 4.2, '[-.6, 5.3, -10.4]', 4.4, 'ground(-7, 67)'], ['crowd.mix', 6.4, '[-.4, 5.3, -10.2]', 4.1, 'ground(-7.5, 57)'],
  // 7 one that didn't: down to our plant, to the hair; up the root and the stem with the atom, into the ear; sunrise
  ['one.so', 4.0, '[.9, 1.1, -3.4]', 1.9, 'ground(9, -4)'], ['one.hints', 1.4, '[.10, .30, -.10]', .34, 'ground(9, 0)'], ['one.next', 1.4, 'at(-2.0e-4, 2.6e-4, 0)', .00085, 'ground(10, 0)'], ['one.next', 4.0, 'at(-9.0e-4, 1.5e-3, 0)', .0021, 'ground(9, 0)'],
  ['one.next', 6.6, '[.016, -.012, -.012]', .021, 'ground(6, 0)'], ['one.next', 8.2, '[.006, .16, -.030]', .13, 'ground(5, 0)'], ['one.next', 10.0, '[.003, .58, -.042]', .24, 'ground(3, 0)'], ['one.this', .4, 'EAR', .085, 'ground(2, -3)'], ['one.this', 3.4, 'EAR', .078, 'ground(1, -6)'], ['one.this', 8.2, '[.21, .86, -.33]', .34, 'ground(3, 13)'],
];

// how fast time runs: [line, seconds into it, which words (text.json, pace.*)]
const TEMPO = [['sack', 0, 'life'], ['sack.sack', 2.2, 'slow'], ['under.grain', 3, 'minutes'], ['under.ground', 1, ''], ['relay.takes', 1, 'slow'], ['relay.next', 0, ''], ['ways.down', 2, 'days'], ['ways.up', 0, ''], ['trial.days', 6.4, 'week'], ['trial.nitrate', 0, ''], ['trial.green', -.8, 'week'], ['trial.green', 2.2, ''], ['one.next', 3, 'days'], ['one.this', 0, 'life']];
// where explore mode stops on the way
const STOPS = { field: ['sack.hungry', 3], grain: ['under.grain', 4.6], ground: ['under.ground', 5], pore: ['under.about', 1], root: ['under.roots', 5], crumb: ['relay.empty', 5], archaeon: ['relay.archaeon', 5], enzyme: ['relay.takes', 4.6], cell: ['hold.arm', 5.0], plots: ['trial.plots', 7], hungry: ['trial.green', 5], crowd: ['crowd.lights', 6] };
// moments the sets go by themselves (story seconds), each named for what happens: never a typed second inside a set
//   cast: the grains fall; land: ours touches the crumb; rain: the first drops; melt: it begins to melt; gone: it has melted; about: who is about in the hall; clings: the atom rests on our crumb; taken: the archaeon takes it in;
//   dock, spent, drop: at the enzyme: it sits down, it is worked on (hydroxylamine), it leaves into the cell; shed: the archaeon lets it go, as nitrite; passed: the second runner has it; nitrate: it is nitrate; wash: the second rain; lost: the nitrate the rain took is below the last root (ours is not in it);
//   gas: bubbles rise from the pocket deep down, on the way up again; slip: at the second runner ours slips out as nitrous oxide; out: the gas is out of the ground; fly: off to the dunes; over: above the clouds, the land under them is another; graft: nothing but the living cells of a root's tip round us: from here on it is the wheat's; seep: the wheat's roots slow the relay;
//   trial, days: the plots; their first weeks; dig: the ground opens under two fed plots, on day 24; jars; day70: the hungry ones on day 70; night, crowd: the lights rise; feed: who answers the fertiliser; wheat, two: who answers the wheat; hang: links; mix: shuffled; light: first light
//   hair, root, stem, ear: the last atom at the hair, in the root, in the stem, in the ear; sun: the sun's rim
const MARK = {
  cast: ['sack.sack', 2.4], land: ['under.grain', 2.5], rain: ['under.grain', 3.4], melt: ['under.grain', 4.6], gone: ['under.ground', 0], about: ['under.about', 0], clings: ['under.clings', 2.4], taken: ['relay.takes', 0], dock: ['relay.takes', 2.2], spent: ['relay.takes', 3.8], drop: ['relay.takes', 5.0], shed: ['relay.takes', 7.6], passed: ['relay.next', 2.2], nitrate: ['relay.next', 4.4],
  wash: ['ways.down', 1.4], lost: ['ways.down', 9.4], gas: ['ways.up', .6], slip: ['ways.up', 5.8], out: ['ways.up', 10.2], fly: ['ways.again', 5.0], over: ['hold.grass', -1.1], graft: ['hold.arm', 1.0], seep: ['hold.idea', 2.2], trial: ['trial.plots', 0], days: ['trial.days', 6.2], day70: ['trial.green', 2.0], dig: ['trial.nitrate', 1.0], jars: ['trial.jar', 0],
  night: ['crowd.ask', 0], crowd: ['crowd.ask', 3.2], feed: ['crowd.feed', 1.0], wheat: ['crowd.wheat', .4], two: ['crowd.two', 0], hang: ['crowd.hang', .2], mix: ['crowd.mix', .8], light: ['one.so', 0], hair: ['one.next', 0], root: ['one.next', 2.2], stem: ['one.next', 7.2], ear: ['one.this', .6], sun: ['one.this', 2.2],
};

// ============================================================ what moves ==
start.trip_at = 0; ev.push({ t: 0, on: 'trip_at', what: 'ramp', dur: end, from: 0, to: end, note: 'the way itself: story seconds, at an even pace' });
// the hour (sets/sky.js, HOURS): 0 dawn, 1 rain, 2 noon, 3 evening, 4 night, 5 sunrise; sky_under: how far the eye is in the ground; sky_rain: how hard it rains
move('sky_hour', 0, ['under.grain', 1.0, 4, 1], ['ways.up', 10.2, 4, 2], ['trial.green', 6.0, 4.4, 3], ['crowd.ask', .2, 7.2, 4], ['one.so', .6, 9, 4.7], ['one.next', 7.4, 7, 5]);
move('sky_under', 0, ['under.ground', 0, 2.6, 1], ['ways.up', 8.7, 1.8, 0], ['hold.arm', -.8, 1.4, 1], ['trial.plots', -.6, 1.4, 0], ['one.hints', 1.6, 1.6, 1], ['one.next', 6.8, 1.8, 0]);
move('sky_rain', 0, ['under.grain', 3.2, 1.6, .7], ['under.ground', 2, 2, .3], ['ways.down', .4, 1.4, 1], ['ways.up', 1, 3, 0]);
// the field's day (1 to 70; the data's five dates among them) and how far the paths, labels and poles of the trial show
move('field_day', 1, ['ways.up', 11.2, .1, 6], ['trial.plots', .2, .1, 1], ['trial.days', 6.2, 3.6, 24, 'the nitrate is that of day 24'], ['trial.green', -1.0, 3.4, 70]);
move('field_fed', 0, ['sack.sack', 3, 6, .4], ['trial.plots', .2, .1, 0], ['trial.days', 1.2, 2.4, 1]);
move('field_marks', 0, ['trial.plots', 1.2, 2.2, 1], ['crowd.ask', 2, 2, 0]);
// the tapes round the plots (the new wheat's, then the other's), the feed that falls on them and goes into the ground
move('trial_tape', 0, ['trial.plots', 3.6, 1.5, 1], ['trial.plots', 5.3, 1.5, 2], ['trial.days', 5.4, 2.2, 3], ['crowd.ask', 2, .1, 0]);
move('trial_feed', 0, ['trial.days', 1.0, 1.4, 1], ['trial.days', 2.9, 1.4, 2], ['trial.days', 6.4, 2.6, 3], ['crowd.ask', 0, .1, 0]);
move('trial_open', 0, ['trial.nitrate', 1.6, 4.4, 1], ['crowd.ask', 3.2, .1, 0]);
move('trial_breath', 0, ['trial.jar', .6, 4.5, 1], ['trial.jar', 7.0, 2.4, .8]);
move('microbes_slow', 0, ['hold.idea', 2.2, 4, 1], ['trial.plots', 3, .1, 0]);
move('root_seep', 0, ['hold.idea', 2.0, 4.5, 1], ['trial.plots', 3, .1, 0]);
move('dunes_seep', 0, ['hold.seep', 1.4, 5.2, 1]);
move('cell_borrowed', 0, ['hold.arm', 1.9, 1.6, 1]);
move('crowd_rise', 0, ['crowd.ask', 2.6, 6.5, 1], ['one.so', 0, 4.5, 0]);
move('crowd_feed', 0, ['crowd.feed', .8, 3.8, 1], ['crowd.wheat', -.3, 1.6, 2, 'the amber goes out again']);
move('crowd_two', 0, ['crowd.wheat', 1.0, 2.4, 1], ['crowd.two', -.05, 1.3, 2, 'the one, and the other'], ['crowd.hang', 0, 1.6, 0]);
move('crowd_net', 0, ['crowd.hang', .2, 4.2, 1], ['one.so', 0, 3, 0]);
move('crowd_mix', 0, ['crowd.mix', .6, 2.4, 1], ['crowd.mix', 3.9, 2.4, 0, 'in their own order again']);
move('crowd_days', 0, ['crowd.hang', 3.0, 9.0, 5]);

// ================================================================= sounds ==
// everything happens at the middle of the picture (the trip's origin). A drop to a smaller scale is air moving past, lower the deeper
const snd = (n, s, name, gain, more, note) => cue(n, s, name, 'trip', 'origin', { gain, ...more }, note);
snd('sack.sack', 2.6, 'patter', .2, { dur: 3.4, pitch: 1.3 }, 'the grains fall between the rows');
snd('under.grain', 2.5, 'knock', .12, { pitch: 1.7 }, 'ours lands');
snd('under.grain', 3.6, 'patter', .22, { dur: 5, pitch: .9 }, 'rain');
snd('under.ground', 6.6, 'whoosh', .22, { dur: 3, pitch: .75 }, 'in between the crumbs');
snd('under.clings', 1.0, 'whoosh', .18, { dur: 3, pitch: .65 }, 'onto the crumb');
snd('relay.takes', -.2, 'whoosh', .2, { dur: 3, pitch: .55 }, 'into its skin');
snd('relay.takes', 2.2, 'step', .16, {}, 'it sits down'); snd('relay.takes', 7.6, 'bubble', .14, { pitch: 1.2 }, 'nitrite leaves');
snd('relay.next', 4.4, 'step', .14, { pitch: 1.15 }, 'the second hand-over');
snd('ways.down', 1.4, 'patter', .24, { dur: 6, pitch: .8 }, 'the next rain');
snd('ways.up', 9.6, 'whoosh', .32, { dur: 6, pitch: 1.1 }, 'out of the ground, up over the field');
snd('hold.grass', .4, 'whoosh', .28, { dur: 5, pitch: 1.0 }, 'to the dunes');
snd('hold.seep', .8, 'whoosh', .2, { dur: 3, pitch: .7 }, 'down its root'); snd('hold.arm', .6, 'whoosh', .2, { dur: 2.6, pitch: .55 }, 'into a cell');
snd('trial.plots', .2, 'whoosh', .32, { dur: 4, pitch: 1.1 }, 'up over the plots');
snd('trial.days', 6.2, 'rise', .3, { dur: 4 }, 'the first weeks');
snd('trial.nitrate', .8, 'grow', .2, { dur: 2, pitch: .7 }, 'the ground opens'); snd('trial.green', -.8, 'rise', .24, { dur: 3.4 }, 'on to day seventy');
snd('crowd.ask', 2.8, 'grow', .3, { dur: 6 }, 'the lights rise');
snd('crowd.feed', 1, 'patter', .2, { dur: 2.4, pitch: 1.4 }, 'half of them answer');
snd('crowd.two', 0, 'ping', .2, {}, 'one'); snd('crowd.two', .7, 'ping', .2, { pitch: 1.12 }, 'and one');
snd('crowd.hang', .4, 'link', .22, { dur: 3 }, 'hung together'); snd('crowd.mix', .8, 'patter', .22, { dur: 2.6, pitch: .8 }, 'it falls apart');
snd('one.hints', 1, 'whoosh', .24, { dur: 3.4, pitch: .8 }, 'down to our root'); snd('one.next', 6, 'rise', .22, { dur: 4 }, 'up the stem'); snd('one.this', .6, 'ping', .2, { pitch: .9 }, 'it arrives');

// ================================================================ writing ==
const strings = { }; for (const [k, n] of CHAPTERS) strings['ch.' + k] = { en: n };
for (const [n, panel, say] of LINES) { strings[n] = { en: panel }; if (say) strings[n + '.say'] = { en: say }; ev.push({ t: n.endsWith('.credits') ? at(n.split('.')[0], 1.2) : r2(Math.max(0.3, at(n, say ? -.35 : .3))), on: 'panel', what: 'line', line: n }); }
// (a chapter's own title and small print come first; nothing comes in before its chapter begins)
for (const e of ev) if (e.what === 'line') { const k = e.line.split('.')[0]; e.t = r2(Math.max(e.t, C[k].a / RATE + .25)); }
ev.sort((a, b) => a.t - b.t);
const chapters = CHAPTERS.map(([key, name]) => ({ key, name, a: r2(C[key].a / RATE), b: r2(C[key].b / RATE) }));
const write = (f, s) => { const p = path.join(here, f); if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== s) { fs.writeFileSync(p, s); console.log('wrote ' + f); } };
const tf = path.join(here, 'timeline.json'), old = fs.existsSync(tf) ? JSON.parse(fs.readFileSync(tf, 'utf8')) : null, keep = old && old.narration && Math.abs(old.narration.sync.at(-1)[1] - end) < 1e-6 && old.narration.sync.length > 2;
const narration = keep ? Object.assign({}, old.narration, Object.keys(old.narration.ends || {}).length ? { about: 'the recording (audio/narration.mp3, by tools/voice/narrate.mjs): [its second, the story\'s second], and where each chapter\'s words end in it' } : {}) : { about: 'no recording yet: the recording\'s clock runs 1.1 times as long as the story\'s', sync: [[0, 0], [r2(end * RATE), end]], ends: {} };
const one = o => JSON.stringify(o).replace(/":/g, '": ').replace(/,"/g, ', "').replace(/^\{/, '{ ').replace(/\}$/, ' }');
write('timeline.json', `{ "v": 1,\n  "about": "The one that got away: its chapters and timed changes as data (tools/packages/AUTHORING.md, section 4). Written by src/score.mjs: change it there.",\n  "chapters": [\n${chapters.map(c => '    ' + one(c)).join(',\n')}\n  ],\n  "start": ${one(start)},\n  "narration": ${JSON.stringify(narration)},\n  "ev": [\n${ev.map(e => '    ' + one(e)).join(',\n')}\n  ] }\n`);
const xf = path.join(here, 'text.json'), was = fs.existsSync(xf) ? JSON.parse(fs.readFileSync(xf, 'utf8')).strings : {}, mine = k => k.startsWith('ch.') || CHAPTERS.some(c => k.startsWith(c[0] + '.'));
for (const k in was) if (!mine(k)) strings[k] = was[k];
write('text.json', `{ "about": "The one that got away: every word, by its key (tools/packages/AUTHORING.md, section 15). ch.<key> a chapter's name, <chapter>.<line> the panel's lines, <chapter>.<line>.say the voice's: those are written by src/score.mjs; the rest (explore mode, labels) is edited here.",\n  "langs": ["en"],\n  "strings": {\n${Object.entries(strings).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n  } }\n`);
write('sets/way.js', `// The way of the view, written by src/score.mjs (change it there): [story second, what is looked at (metres), metres a view unit, the turn]. Places and turns: sets/world.js\nconst WAY = ({ ground, GRAIN, SITE, TIP, MID, EAR, ENZ, JARS, at, tip, cell, dune, droot, dcell, UM, NM }) => [\n${WAY.map(([n, s, f, w, q]) => `  [${at(n, s)}, ${f}, ${w}, ${q}],   // ${n} ${s >= 0 ? '+' : ''}${s}`).join('\n')}\n  [${end}, [.25, .87, -.40], .365, ground(3, 7)],\n];\n// how fast time runs, from when\nconst TEMPO = [${TEMPO.map(([n, s, k]) => `[${at(n, s)}, '${k}']`).join(', ')}];\n// explore mode's stops on it\nconst STOPS = ${one(Object.fromEntries(Object.entries(STOPS).map(([k, v]) => [k, at(...v)])))};\n// moments the sets go by themselves, story seconds (named in src/score.mjs)\nconst MARK = ${one(Object.fromEntries(Object.entries(MARK).map(([k, v]) => [k, at(...v)])))};\n`);
{ const w = WAY.map(k => at(k[0], k[1])); for (let i = 1; i < w.length; i++) if (w[i] <= w[i - 1]) console.log(`the way runs back: ${WAY[i][0]} ${WAY[i][1]} at ${w[i]} after ${w[i - 1]}`); if (w.at(-1) >= end) console.log('the way ends after the story'); }
if (process.argv.includes('--times')) { for (const n in T) if (LINES.find(l => l[0] === n)[2]) console.log(`${at(n).toFixed(1).padStart(7)} ${T[n].toFixed(1).padStart(7)}  ${n}`); for (const k in MARK) console.log(`${at(...MARK[k]).toFixed(1).padStart(7)}          MARK.${k}`); }
if (process.argv.includes('--way')) {
  const src = f => fs.readFileSync(path.join(here, 'sets', f), 'utf8'), TRIP = new Function(src('way.js') + src('world.js') + ';return TRIP;')(); let worst = [];
  const put = [0, 0, 0]; for (let s = 0, a = null; s <= end; s += .1) { const p = TRIP.pose(s), b = { lw: p.lw, f: [...p.f], w: p.w, q: [...p.q] }; if (a) { const z = Math.abs(b.lw - a.lw) / .1, go = Math.hypot(...b.f.map((v, i) => v - a.f[i])) / Math.max(a.w, b.w) / .1, tu = 2 * Math.acos(Math.min(1, Math.abs(b.q.reduce((x, v, i) => x + v * a.q[i], 0)))) * 57.3 / .1; worst.push([s, z, go, tu]); } a = b; }
  const say = (i, lim, what) => { let run = null; for (const w of worst) { if (w[i] > lim) { if (!run) run = [w[0], w[0], w[i]]; run[1] = w[0]; run[2] = Math.max(run[2], w[i]); } else if (run) { console.log(`${what} ${run[2].toFixed(2)} at ${run[0].toFixed(1)} to ${run[1].toFixed(1)}`); run = null; } } };
  // (and from one headset frame to the next, 90 a second, its speed hardly changes: two keys close together that say different things make the picture leap, which no still shows)
  { let a = null, v = null, bad = []; const h = 1 / 99; for (let s = 0; s <= end; s += h) { const p = TRIP.pose(s), b = [...p.f, p.w, p.lw]; if (a) { const n = [0, 1, 2].map(i => (b[i] - a[i]) / Math.sqrt(a[3] * b[3]) / h); n.push((b[4] - a[4]) * Math.LN10 * 1.5 / h); if (v) { const j = Math.hypot(...n.map((x, i) => x - v[i])); if (j > .25) bad.push([s, j]); } v = n; } a = b; }
    if (bad.length) console.log(`the way leaps ${bad.length} times, view units a second between two frames: worst ${Math.max(...bad.map(b => b[1])).toFixed(2)}, from ${bad[0][0].toFixed(1)} to ${bad.at(-1)[0].toFixed(1)}`); }
  say(1, 1.25, 'width, powers of ten a second:'); say(2, 2.4, 'travel, view units a second:'); say(3, 14, 'turn, degrees a second:');
}
console.log(`the end: ${end} story seconds, ${r2(END)} of the recording; chapters ${chapters.map(c => c.key + ' ' + c.a).join(', ')}`);
