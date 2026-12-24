// The score: every word of the story, how long the voice takes over it, and everything that moves, said by line ("two seconds into this line"), so that a
// changed sentence moves all that belongs to it. Writes timeline.json, text.json's story part and sets/way.js (the way of the view). Not part of the story itself.
// usage: node packages/infection/src/score.mjs            writes the three files
//        node packages/infection/src/score.mjs --times    also prints when each line begins (story seconds, and the recording's, 1.1 times as long)
// The narration's own table (timeline.json, narration) is kept as it is while its last pair is still the story's end; else it is laid out anew by tools/voice/narrate.mjs.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), RATE = 1.1, LEAD = .6, TAIL = .55, GAP = .5;
export const CHAPTERS = [["title", "Intro"], ["wave", "The wave"], ["arrive", "One link"], ["breath", "One breath"], ["inside", "The way in"], ["carpet", "The lawn"], ["door", "The door"], ["ride", "The ride"], ["copy", "The copy room"], ["out", "The ring"], ["cut", "Cut one link"]];
// [name, the panel's words, the voice's words, the pause after them (s), how long the voice takes (s, measured: Kokoro af_heart)]
export const LINES = [
  ["title.title", "The stowaway", "", 0, 0],
  ["title.lede", "How an infection finds its way to you", "", 2.6, 0],
  ["title.still", "A flu virus cannot move. <b>Not one step.</b>", "This is a flu virus. It can't fly. It can't swim. It can't even take a single step. And still, every winter, it gets around the whole world.", 0.7, 9.17],
  ["title.carried", "So it lets itself be <b>carried</b>.", "How? It gets carried. By planes. By breath. By the tiny motors in your own cells. Somebody always gives it a lift.", 0.8, 7.17],
  ["title.follow", "We go along with one, from the globe into a single cell. Then we cut its way.", "Let's go along with one of them, all the way from up here, into one of your cells. And then, let's find out where we can stop it.", 1.4, 7.06],
  ["title.credits", "A story made with the app's own globe, crowd and cell. Airports: OpenFlights (ODbL). Earth, city lights: NASA Earth Observatory.", "", 0, 0],
  ["wave.title", "The wave", "", 0, 0],
  ["wave.net", "<b>{0} airports</b>, {1} routes between them.", "These are the world's airports. More than three thousand of them, and nearly nineteen thousand routes in between.", 0.6, 5.95],
  ["wave.start", "Suppose a new flu starts in <b>Chicago</b>, in a simple model.", "Let's suppose a new flu starts in Chicago. At first, nobody notices. But people travel.", 1.2, 6.06],
  ["wave.chaos", "Laid out flat, in kilometres from Chicago, it turns up <b>here and there</b>, near and far.", "Let's lay the whole Earth out flat, and watch where it turns up next. Far away, before it's next door. One city's spared, another one's hit. On this map, it looks like chaos.", 1.0, 10.6],
  ["wave.fold", "So put two places close together when <b>many people fly</b> between them.", "So let's draw another map. Forget the kilometres. Let's put two places close together, when a lot of people fly between them.", 3.4, 7.23],
  ["wave.ring", "The chaos was a <b>wave</b> all along. Kilometres explain {0} % of the arrival days; this map explains {1} %.", "And there it is. The chaos was a wave all along. A ring, running outwards, at a steady pace. So what counts isn't how far away you live. It's how well you're connected.", 1.0, 10.3],
  ["wave.vienna", "Vienna is <b>one step</b> from Chicago: day {0}.", "And Vienna's just one short step away. It gets there after about a month.", 1.2, 4.1],
  ["wave.credits", "Outbreak and effective distance after Brockmann and Helbing, <i>Science</i> 342:1337 (2013), worked out here on {0} airports; no passenger numbers, so busier ends count as busier routes. A model, not a forecast.", "", 0, 0],
  ["arrive.title", "One link", "", 0, 0],
  ["arrive.plane", "One flight, on a winter evening, <b>down to Vienna</b>.", "So let's take one single link of that net, and go along with it. One plane, on a winter evening, coming down to Vienna.", 1.0, 7.08],
  ["arrive.nobody", "Somebody on board caught it two days ago. <b>They feel fine.</b>", "There are about two hundred and fifty people on board. One of them caught the flu two days ago, and doesn't know it yet. That's its trick. It travels before you feel it.", 0.9, 9.19],
  ["arrive.you", "Behind the glass, somebody is waiting: <b>you</b>.", "And down there, behind the glass, somebody's waiting. That's you.", 2.2, 3.43],
  ["arrive.credits", "City lights: NASA Black Marble. The fog, the plane and the hall are drawn, not a real evening.", "", 0, 0],
  ["breath.title", "One breath", "", 0, 0],
  ["breath.friend", "You pick up a friend.", "You've come to pick up a friend. You're laughing, and you're both talking at once.", 0.7, 3.75],
  ["breath.cloud", "Talking sets droplets free, <b>most too small to see</b>. They hang in the air like smoke.", "And with every word, a little cloud leaves the mouth. In a few minutes, that's thousands of droplets, and most of them are far too small to see. They don't fall down. They hang in the air, like smoke.", 0.7, 10.94],
  ["breath.in", "Here the stowaway changes planes: from now on it travels <b>by breath</b>.", "This is where our stowaway changes planes. From now on, it travels by breath. And then you do what you do every four seconds or so. You breathe in.", 1.5, 8.62],
  ["breath.credits", "People made from MakeHuman community assets (CC0). Droplets are drawn far too large.", "", 0, 0],
  ["inside.title", "The way in", "", 0, 0],
  ["inside.nose", "Past the hairs, round the folded <b>shelves</b> of the nose.", "In through the nostril, past a thicket of hairs. Then the air has to squeeze round these folded shelves. They warm it, they moisten it, and they make it whirl.", 0.6, 8.73],
  ["inside.catch", "What cannot take the bend <b>sticks to the wall</b>.", "Whatever's too heavy for the bends hits the wall, and sticks. Your nose is a very good filter. But it isn't a perfect one.", 0.7, 6.87],
  ["inside.spot", "Some lands at the very back, on top of the <b>soft palate</b>.", "And some of it lands here, at the very back, on top of the soft palate. It's a quiet spot. And flu seems to do well there.", 1.6, 7.1],
  ["inside.credits", "Flu that spreads through the air grew best on the soft palate of ferrets; ours carries the same sugars: Lakdawala et al., <i>Nature</i> 526:122 (2015). Head: after BodyParts3D, © DBCLS (CC BY 4.0).", "", 0, 0],
  ["carpet.title", "The moving lawn", "", 0, 0],
  ["carpet.hairs", "Some <b>200 hairs a cell</b>, beating more than ten times a second. Shown slowed down.", "Down here, the wall's alive. Each of these cells carries some two hundred hairs. They beat more than ten times a second, in waves, like the wind going over a field.", 0.7, 10.18],
  ["carpet.belt", "On top floats slime: a <b>conveyor belt</b> to the throat.", "And they push along a thin layer of slime. It's a conveyor belt. Dust, soot, germs: whatever sticks to it gets carried off to your throat, and you swallow it. You're doing it right now.", 0.7, 11.01],
  ["carpet.race", "The slime is full of <b>sugar traps</b>. The virus brings <b>scissors</b>, and cuts its way through.", "So for our stowaway, the clock's ticking. The slime is full of sugar, and sugar is just what its hooks get stuck on. But it has brought scissors, too. It snips itself free, strand by strand. Most of them don't make it. This one does.", 1.6, 14.2],
  ["carpet.credits", "Drawn after electron micrographs of human airways. The sugar traps and the scissors: Cohen et al., <i>Virol J</i> 10:321 (2013).", "", 0, 0],
  ["door.title", "The door", "", 0, 0],
  ["door.size", "Ten thousand in a row make a millimetre. About <b>300 hooks</b>, about <b>40 scissors</b>.", "So here it is again, our passenger. You could line up ten thousand of them along a single millimetre. And it's studded with little hooks, about three hundred of them.", 0.8, 9.2],
  ["door.sugar", "The hooks hold on to <b>sugars</b> on the skin of your cells.", "Now, your cells wear sugar. All of them do. And the hooks fit right on to these sugars. One hook alone wouldn't hold. But many of them together do.", 0.9, 8.81],
  ["door.carried", "Nobody breaks in. The cell <b>carries it inside</b>.", "And then your cell does what it does all day long, with what sits at its door. It wraps it up, and pulls it in. So nobody broke in here. It got carried over the doorstep.", 1.6, 9.3],
  ["door.credits", "Hook and scissors: haemagglutinin and neuraminidase, PDB 3LZG and 4B7R. Numbers: Harris et al., <i>PNAS</i> 103:19123 (2006).", "", 0, 0],
  ["ride.title", "The ride", "", 0, 0],
  ["ride.rails", "Motors haul the bubble <b>along rails</b> to the middle of the cell.", "Inside, there are rails. And on these rails run motors, little walkers on two legs. They haul bubbles from the rim of the cell to its middle. And our stowaway rides along.", 1.2, 10.37],
  ["ride.acid", "On the way the bubble <b>turns sour</b>.", "On the way, the bubble turns sour. That's meant for digesting. But the virus has been waiting for exactly that.", 0.7, 6.74],
  ["ride.spring", "In the acid the hooks <b>spring open</b> and pull the two skins into one.", "In the acid, its hooks spring open, like a pocket knife. They grab the wall of the bubble, fold back, and pull the two skins together, until they're one.", 1.4, 8.9],
  ["ride.eight", "<b>Eight threads</b> slip out: all its genes, {0} letters. Yours: three billion.", "And out slip eight short threads. That's all its genes. The whole plan of a flu virus is about thirteen thousand letters long. Yours has three billion.", 1.4, 9.11],
  ["ride.credits", "Seen in cells in a dish: Lakadamyali et al., <i>PNAS</i> 100:9280 (2003). The spring: Benton et al., <i>Nature</i> 583:150 (2020). Shapes from the Protein Data Bank; the pace is ours.", "", 0, 0],
  ["copy.title", "The copy room", "", 0, 0],
  ["copy.gate", "The nucleus has <b>gates</b>. The threads carry the right pass.", "They're heading for the nucleus, where your cell keeps its own genes. It's guarded by gates, and those only let in what carries the right pass. Our eight threads carry one.", 1.6, 9.62],
  ["copy.work", "Inside they are <b>copied</b>, over and over.", "In here, they get copied, over and over. And your cell reads the copies, as if they were its own orders. From now on, it builds viruses.", 1.0, 8.55],
  ["copy.net", "<b>{0} of our proteins</b>, {1} links between them: a map, not a place. A flu virus has about a dozen kinds.", "But how can something so small take over something so big? Let's look at a map again. These are the proteins of a human cell, and who works with whom. The virus only has about a dozen. It can't get hold of everyone.", 0.6, 12.5],
  ["copy.hubs", "It takes hold of the <b>well connected</b>: {0} partners in this map, where the middle one of all has {1}.", "And it doesn't have to. It goes for the ones who know many others. We've seen that before, up there, with the planes. Hold the hubs, and you reach the whole net.", 1.6, 8.55],
  ["copy.credits", "Map of proteins: Menche et al., <i>Science</i> 347:1257601 (2015). Partners: IntAct (CC BY 4.0). The flu's partners shown: {0}, each from a published experiment.", "", 0, 0],
  ["out.title", "The ring", "", 0, 0],
  ["out.bud", "<b>About eight hours later.</b> Each takes a piece of the cell's own skin as its coat.", "About eight hours later, the new ones come out. By the thousand. Each of them takes a piece of the cell's own skin as its coat. And the scissors cut it free.", 0.8, 8.77],
  ["out.ring", "From cell to cell, <b>a ring</b>, running outwards.", "They don't have far to go. The next cell's right next door. And then the next. And seen from above, it's a ring, running outwards. We know that picture.", 1.4, 8.55],
  ["out.you", "Two days later. <b>You feel fine.</b>", "Two days later, you're standing in the same hall again. This time, with a suitcase. You feel fine. And you breathe out.", 2.0, 6.68],
  ["out.credits", "You can pass flu on from about a day before you feel it.", "", 0, 0],
  ["cut.title", "Cut one link", "", 0, 0],
  ["cut.again", "The same way again, and at each step <b>one cut</b>.", "So let's run it all again. But this time, we cut one link.", 3.2, 3.46],
  ["cut.anti", "<b>Antibodies</b> sit on the hooks: from a vaccine, or from last time.", "Here, at the door. Antibodies, from a vaccine, or from the last time you had it. They sit on the hooks. No hold, no lift.", 1.6, 7.25],
  ["cut.alarm", "The first cell <b>calls out</b>. Its neighbours raise their guard.", "Or here. The first cell that gets caught calls out to its neighbours. And they raise their guard, before the ring gets there.", 1.8, 6.8],
  ["cut.air", "A <b>mask</b>, fresh air, a friend who stays at home.", "Or up here. A mask. An open window. Or a friend who calls, and says: I'm not feeling well, let's meet next week. The cloud gets thin. And the ride's over.", 1.6, 9.71],
  ["cut.time", "Nine flights in ten cancelled: Vienna has <b>{0} more days</b>. It still arrives.", "And the planes? If we cancel nine out of ten flights, it still gets everywhere. It just takes longer. But that buys us time. Time to get ready.", 1.2, 8.8],
  ["cut.last", "It needs <b>every link</b> of its way. You only have to cut one.", "None of these doors shuts tight. But the stowaway needs every single link of its way, every time. And you? You only have to cut one.", 3.0, 8.13],
  ["cut.credits", "Vaccine, alarm (interferon), mask and distance each lower the odds; none is a wall.", "", 0, 0],
];
// ---- when each line begins (recording seconds)
const T = {}, C = {}; let t = 0, ch = '';
for (const [n, , say, pause, dur] of LINES) { const k = n.split('.')[0]; if (k !== ch) { if (ch) { t += GAP; C[ch].b = t; } ch = k; C[k] = { a: t, b: 0 }; } T[n] = say ? t + LEAD : t; if (say) t += dur + TAIL; t += pause; }
C[ch].b = t + 1; const END = C[ch].b;
// a moment: the line, seconds into it. In story seconds
const r2 = x => Math.round(x * 100) / 100, at = (n, s = 0) => { const a = T[n] !== undefined ? T[n] : C[n] ? C[n].a : NaN; if (!Number.isFinite(a)) throw new Error('no line ' + n); return r2((a + s) / RATE); }, end = r2(END / RATE);
const ev = [{ t: 0, on: 'camera', what: 'cam', set: 'trip', view: 'default' }], start = {};
// a param's moves: first its value at the start, then [line, seconds into it, how long, to]
const move = (p, v0, ...l) => { start[p] = v0; let v = v0; for (const [n, s, dur, to, note] of l) { if (dur) ev.push({ t: at(n, s), on: p, what: 'ramp', dur: r2(dur / RATE), from: v, to, ...(note ? { note } : {}) }); else ev.push({ t: at(n, s), on: p, what: 'key', v: to, ...(note ? { note } : {}) }); v = to; } };
const cue = (n, s, name, set, where, opt, note) => ev.push({ t: at(n, s), on: 'sound', what: 'cue', name, set, at: where, opt, note });
const label = (n, s, dur, set, where, html, cls) => ev.push({ t: at(n, s), on: 'label', what: 'label', set, at: where, html, dur: r2(dur / RATE), ...(cls ? { cls } : {}) });

// ================================================================ the way ==
// [line, seconds into it, what is looked at, how wide (metres a view unit; the picture is about 2.2 units high), the turn]. Places and turns: sets/world.js
const G = 'C', OVER = 'CHI.map((v, i) => .5 * C[i] + .25 * v)', UM = 1e-6, NM = 1e-9;   // (OVER: half way up from the Earth's middle to the middle of the link between Chicago and Vienna, which stands at 0)
const WAY = [
  ['title', 0, 'CHI', 9.6e-8, 'face(41.9, -87.9)'], ['title.still', 4.6, 'CHI', 1.1e-7, 'face(41.9, -87.9)'], ['title.still', 9.6, 'CHI', 1.6e6, 'face(41.9, -84)'], ['title.carried', 1.6, G, 8.4e6, 'face(41, -74)'], ['wave.start', 0, G, 7.9e6, 'face(38, -52)'], ['wave.chaos', .1, G, 7.9e6, 'face(38, -56)'], ['wave.chaos', 1.6, 'CHI', 1.25e7, 'face(-4, -84)'], ['wave.chaos', 3.5, 'CHI', 2.15e7, 'face(27, -88)'], ['wave.fold', 0, 'CHI', 2.15e7, 'face(24, -88)'], ['wave.vienna', 3.4, 'CHI', 2.15e7, 'face(18, -88)'],
  ['arrive.plane', .8, G, 7.2e6, 'face(44, -34)'], ['arrive.plane', 5, '[0, 0, 0]', 1.3e6, 'face(47.6, 10)'], ['arrive.nobody', 1.2, '[-600, 300, -350]', 1500, 'ground(34, 26)'], ['arrive.nobody', 3.4, '[-655, 309, -391]', 74, 'ground(15, 24)'], ['arrive.nobody', 8.6, '[-498, 294, -287]', 50, 'ground(12, 14)'],
  ['arrive.you', -.6, '[0, 4, 0]', 75, 'ground(30, 5)'], ['arrive.you', 2.6, '[0, 2, 0]', 6, 'ground(37, -5)'], ['breath.friend', .3, '[0, 1.2, 0]', 1.15, 'ground(8)'],
  ['breath.cloud', 0, '[0, 1.42, 0]', .52, 'ground(4)'], ['breath.in', 1, '[.03, 1.5, 0]', .33, 'ground(3)'], ['breath.in', 7, '[.10, 1.51, 0]', .25, 'ground(3)'],
  ['inside.nose', 1.5, '[.215, 1.50, 0]', .1, 'ground(3)'], ['inside.catch', 2, '[.222, 1.525, 0]', .055, 'ground(5)'], ['inside.spot', 1, 'at(-.008, .004)', .024, 'ground(7)'], ['inside.spot', 4.5, 'at(-.001, .0006)', 4e-3, 'ground(11)'],
  ['carpet.hairs', 1, 'at(0, 0)', 1.2e-4, 'ground(25)'], ['carpet.hairs', 5, 'at(0, 5 * UM)', 3.6e-5, 'ground(25)'], ['carpet.belt', 8, 'at(0, 7 * UM)', 2.2e-5, 'ground(23)'], ['carpet.race', 2.6, 'at(-.13 * UM, 7.14 * UM)', 3.0e-7, 'ground(13)'], ['carpet.race', 6.6, 'at(-.05 * UM, 7.13 * UM)', 1.75e-7, 'ground(11)'], ['carpet.race', 11.2, 'at(0, 7.13 * UM)', 1.65e-7, 'ground(10)'], ['carpet.race', 12.5, 'at(0, 7 * UM)', 7e-7, 'ground(12)'],
  ['carpet.race', 14, 'at(0, 3.6 * UM)', 2.7e-6, 'ground(15)'], ['carpet.race', 15, 'at(0, .9 * UM)', 2.25e-6, 'ground(15)'],
  ['door.size', 1.2, 'at(8 * NM, 88 * NM)', 1.0e-7, 'ground(11)'], ['door.size', 8, 'at(14 * NM, 78 * NM)', 9.4e-8, 'ground(11)'], ['door.sugar', 4, 'at(18 * NM, 64 * NM)', 8.0e-8, 'ground(9)'], ['door.sugar', 8.8, 'at(9 * NM, 60 * NM)', 7.6e-8, 'ground(9)'], ['door.carried', 2.8, 'at(0, 5 * NM)', 1.1e-7, 'ground(11)'], ['door.carried', 9.5, 'at(0, -80 * NM)', 1.6e-7, 'ground(10)'],
  ['ride.rails', -1.5, 'at(0.038 * UM, -0.037 * UM)', 1.4e-7, 'ground(8)'], ['ride.rails', -0.1, 'at(-0.065 * UM, -0.062 * UM)', 8.8e-8, 'ground(8)'], ['ride.rails', 0.9, 'at(-0.051 * UM, -0.222 * UM)', 3.8e-8, 'ground(8)'], ['ride.rails', 2, 'at(-0.017 * UM, -0.179 * UM)', 2.4e-8, 'ground(8)'], ['ride.rails', 3.5, 'at(0.042 * UM, -0.216 * UM)', 2.3e-8, 'ground(8)'],
  ['ride.rails', 4.8, 'at(-0.070 * UM, -0.210 * UM)', 2.6e-8, 'ground(8)'], ['ride.rails', 6.4, 'at(0.820 * UM, -0.168 * UM)', 1.6e-7, 'ground(8)'], ['ride.rails', 7.8, 'at(1.940 * UM, -4.019 * UM)', 5.6e-7, 'ground(8)'], ['ride.rails', 9.3, 'at(0.631 * UM, -3.446 * UM)', 9.3e-7, 'ground(8)'], ['ride.rails', 10.9, 'at(1.203 * UM, -5.327 * UM)', 8.3e-7, 'ground(8)'],
  ['ride.acid', 0.1, 'at(0.761 * UM, -6.716 * UM)', 4.5e-7, 'ground(8)'], ['ride.acid', 1.4, 'at(0.956 * UM, -9.101 * UM)', 2.2e-7, 'ground(8)'], ['ride.acid', 2.9, 'at(1.003 * UM, -8.999 * UM)', 1.4e-7, 'ground(8)'], ['ride.acid', 4.7, 'at(0.997 * UM, -8.990 * UM)', 1.1e-7, 'ground(8)'], ['ride.acid', 6.7, 'at(0.988 * UM, -8.930 * UM)', 7.8e-8, 'ground(8)'],
  ['ride.spring', 0.1, 'at(0.969 * UM, -9.052 * UM)', 2.9e-8, 'ground(8)'], ['ride.spring', 1.4, 'at(1.010 * UM, -9.042 * UM)', 1.5e-8, 'ground(8)'], ['ride.spring', 3.2, 'at(1.003 * UM, -9.041 * UM)', 1.3e-8, 'ground(8)'], ['ride.spring', 5.2, 'at(1.003 * UM, -9.042 * UM)', 1.3e-8, 'ground(8)'], ['ride.spring', 7.4, 'at(1.012 * UM, -9.040 * UM)', 1.4e-8, 'ground(8)'],
  ['ride.spring', 9, 'at(1.012 * UM, -9.047 * UM)', 1.5e-8, 'ground(8)'], ['ride.eight', -0.2, 'at(0.997 * UM, -9.021 * UM)', 2.6e-8, 'ground(8)'], ['ride.eight', 1.5, 'at(1.054 * UM, -9.163 * UM)', 1.2e-7, 'ground(8)'], ['ride.eight', 2.9, 'at(1.041 * UM, -9.127 * UM, -0.003 * UM)', 1.6e-7, 'ground(8)'], ['ride.eight', 4.5, 'at(1.014 * UM, -9.027 * UM, 0.009 * UM)', 1.7e-7, 'ground(8)'],
  ['ride.eight', 6.7, 'at(1.119 * UM, -9.437 * UM, -0.034 * UM)', 1.9e-7, 'ground(8)'], ['ride.eight', 8.7, 'at(1.395 * UM, -10.209 * UM, -0.251 * UM)', 2.7e-7, 'ground(8)'], ['ride.eight', 10.6, 'at(1.707 * UM, -11.338 * UM, -1.318 * UM)', 4.8e-7, 'ground(8)'],
  ['copy.gate', 1, 'at(1.2 * UM, -11.2 * UM, -.8 * UM)', 9e-7, 'ground(14)'], ['copy.gate', 4.6, 'at(1.5 * UM, -13.18 * UM, -2.59 * UM)', 1.5e-7, 'ground(8)'], ['copy.gate', 6.6, 'at(1.5 * UM, -13.2 * UM, -2.6 * UM)', 1.3e-7, 'ground(16)'],
  ['copy.gate', 7.9, 'at(1.514 * UM, -13.128 * UM, -2.568 * UM)', 2.6e-8, 'ground(46)'], ['copy.gate', 9.2, 'at(1.502 * UM, -13.233 * UM, -2.636 * UM)', 1.9e-8, 'ground(46)'], ['copy.gate', 10.7, 'at(1.489 * UM, -13.361 * UM, -2.727 * UM)', 2.1e-8, 'ground(46)'], ['copy.gate', 12.2, 'at(1.443 * UM, -14.059 * UM, -3.540 * UM)', 1.7e-7, 'ground(28)'], ['copy.work', 2.9, 'at(1.42 * UM, -17.12 * UM, -4 * UM)', 1.02e-6, 'ground(11)'], ['copy.net', .5, 'at(1.3 * UM, -17 * UM, -4 * UM)', 1.5e-6, 'ground(10)'], ['copy.hubs', 9, 'at(1.3 * UM, -17 * UM, -4 * UM)', 1.75e-6, 'ground(10)'],
  ['out.bud', -.6, 'at(0, -9 * UM)', 1.05e-5, 'ground(12)'], ['out.bud', 2.6, 'at(72 * NM, 66 * NM)', 2.05e-7, 'ground(16)'], ['out.bud', 5.2, 'at(80 * NM, 64 * NM)', 2.05e-7, 'ground(16)'], ['out.bud', 6.7, 'at(110 * NM, 52 * NM, -62 * NM)', 1.0e-7, 'ground(7)'], ['out.bud', 10, 'at(114 * NM, 62 * NM, -62 * NM)', 1.05e-7, 'ground(8)'], ['out.ring', 2.4, 'at(0, 0, -6 * UM)', 4.2e-5, 'ground(38)'], ['out.ring', 5.2, 'at(0, 0, -4 * UM)', 1.5e-4, 'ground(72)'], ['out.ring', 9, 'at(0, 0, -2 * UM)', 1.9e-4, 'ground(77)'], ['out.ring', 9.9, 'at(0, 0, 0)', 3.8e-4, 'ground(56)'],
  ['out.you', 2, '[.10, 1.5, 0]', .33, 'ground(5)'], ['out.you', 7.5, '[0, 1.35, 0]', 1.3, 'ground(9)'],
  ['cut.again', 1.2, '[.06, 1.45, 0]', .8, 'ground(7)'], ['cut.anti', .6, 'at(0, 78 * NM)', 1.0e-7, 'ground(11)'], ['cut.anti', 5.4, 'at(4 * NM, 76 * NM)', 9.6e-8, 'ground(11)'], ['cut.anti', 8.7, 'at(24 * NM, 84 * NM)', 1.2e-7, 'ground(11)'],
  ['cut.alarm', 1.2, 'at(0, 0, -4 * UM)', 6.5e-5, 'ground(50)'], ['cut.alarm', 3.4, 'at(0, 0, -6 * UM)', 1.25e-4, 'ground(64)'], ['cut.alarm', 7.7, 'at(0, 0, -4 * UM)', 1.6e-4, 'ground(68)'], ['cut.alarm', 8.5, 'at(0, 0, 0)', 4.2e-4, 'ground(48)'], ['cut.air', 1.2, '[0, 1.42, 0]', .6, 'ground(5)'], ['cut.air', 8, '[0, 1.35, 0]', 1.5, 'ground(11)'], ['cut.time', -2.0, '[0, 2, 0]', 8, 'ground(43, -5)'],
  ['cut.time', -.2, '[0, 200, 0]', 900, 'ground(34, 10)'], ['cut.time', 2.1, '[0, 0, 0]', 1.5e6, 'face(47, 8)'], ['cut.time', 4.4, G, 7.7e6, 'face(36, -36)'], ['cut.last', 1.5, G, 7.5e6, 'face(32, -33)'], ['cut.last', 7.4, OVER, 5.7e6, 'face(27, -33)'], ['cut.last', 8.9, OVER, 5.5e6, 'face(26, -32)'], ['cut.last', 12, G, 8.3e6, 'face(24, -5)'],
];

// how fast time runs: [line, seconds into it, which words (text.json, pace.*)]
const TEMPO = [['title', 0, ''], ['wave.start', 2.2, 'days'], ['wave.fold', 0, ''], ['wave.ring', 2.2, 'week'], ['wave.vienna', 3, ''], ['breath.friend', 0, 'life'], ['inside.spot', 4, ''], ['carpet.hairs', 1, 'slow'], ['carpet.race', 1, 'half'], ['door.sugar', 1, 'half'], ['ride.rails', 0, 'minute'], ['copy.gate', 2, 'ten'], ['copy.net', 0, ''], ['out.bud', 0, 'minute'], ['out.ring', .5, 'hours'], ['out.you', 1, 'life'], ['cut.again', 1, ''], ['cut.alarm', 0, 'hours'], ['cut.alarm', 8, ''], ['cut.air', 1.2, 'life'], ['cut.air', 9, ''], ['cut.time', 5.4, 'week'], ['cut.last', 3, '']];
// where explore mode stops on the way
const STOPS = { globe: ['wave.chaos', 5], map: ['wave.ring', 8], vienna: ['arrive.nobody', 2.2], hall: ['breath.cloud', 7], nose: ['inside.catch', 3], lawn: ['carpet.belt', 3], door: ['door.sugar', 2], ride: ['ride.rails', 7], nucleus: ['copy.hubs', 8], ring: ['out.ring', 6] };

// ============================================================ what moves ==
start.trip_at = 0; ev.push({ t: 0, on: 'trip_at', what: 'ramp', dur: end, from: 0, to: end, note: 'the way itself: story seconds, at an even pace' });
move('globe_net', 0, ['title.carried', 1, 5, 1], ['cut.last', 2.4, 2.4, 0]);
move('globe_day', -1, ['wave.start', 1.2, 1, 0], ['wave.start', 2.3, 5, 14], ['wave.chaos', 0, 3, 17], ['wave.chaos', 3, 8, 54], ['wave.fold', .3, 2.4, 0], ['wave.ring', 1.2, 1.4, 14], ['wave.ring', 2.6, 10, 80], ['wave.vienna', .6, 5, 112], ['arrive.plane', 2.6, 0, -1], ['cut.time', 4.4, .4, 0], ['cut.time', 4.8, .6, 12], ['cut.time', 5.4, 7.9, 62]);
move('globe_cut', 0, ['cut.time', 4.2, 2.8, 1]);
move('globe_one', 0, ['wave.vienna', .2, 1.6, .8], ['arrive.plane', -1, 3, 1], ['cut.time', 0, 0, 0], ['cut.last', 2.8, 2.4, 1]);
move('globe_plane', .06, ['wave.vienna', 1, 14.2, 1], ['cut.time', 0, 0, 0]);
move('globe_flat', 0, ['wave.chaos', -.9, 4.4, 1], ['arrive.plane', -1.9, 3.3, 0]);
move('globe_fold', 0, ['wave.fold', 3, 5.5, 1], ['arrive.plane', -2.5, 3, 0]);
move('globe_dawn', 0, ['cut.time', 5, 14, .40], ['cut.last', 8.8, 3.3, 1]);
move('fog_plane', 0, ['arrive.nobody', 1, 10, 1]);
move('hall_talk', 0, ['breath.cloud', .4, 4, 1], ['out.you', 0, 0, 0], ['out.you', 4.2, 3, 1], ['cut.air', 0, 0, .9]);
move('hall_joy', 0, ['arrive.you', 0, .1, 1], ['breath.cloud', .5, 3, .45], ['breath.in', -2.5, 3, .12], ['out.you', -1, .1, .4]);
move('hall_day', 0, ['out.you', -1, .1, 1], ['cut.again', 0, 1.2, 0]);
move('hall_spread', 0, ['breath.cloud', 5, 6, .3], ['out.you', 0, 0, 0], ['out.you', 5, 4, 1], ['cut.air', 0, 0, 1], ['cut.air', 5, 4, 0]);
move('hall_mask', 0, ['cut.air', .8, 1.4, 1]);
move('hall_air', 0, ['cut.air', 2.2, 4, 1]);
move('hall_in', 0, ['breath.in', 4.6, 4.5, 1], ['out.you', 0, .1, 0]);
move('hall_home', 0, ['cut.air', 5.2, 1.8, 1]);
move('hall_you', 0, ['breath.in', 5.2, 3, 1], ['out.you', .5, 2.5, 0], ['cut.again', .7, 1.2, 1], ['cut.alarm', 8.2, 2, 0]);
move('head_open', 0, ['breath.in', 5.2, 3, 1], ['out.you', .5, 2.5, 0], ['cut.again', .7, 1.2, 1], ['cut.alarm', 9.3, 1.7, 0]);
move('head_air', 0, ['breath.in', 6, 9, 1]);
move('head_catch', 0, ['inside.catch', 0, 5, 1], ['out.ring', 0, .1, 0], ['cut.again', 0, 1.2, 1], ['cut.alarm', -1, .1, 0]);   // (away while the lawn is seen from above: the drop on the spot would lie on the ring)
move('carpet_ring', 0, ['out.ring', .4, 2.6, .07], ['out.ring', 3, 6.4, .8], ['cut.again', 0, 0, 0], ['cut.alarm', -.2, 1, .024], ['cut.alarm', 2.9, 4.6, .34]);
move('carpet_alarm', 0, ['cut.alarm', 1.6, 3.8, 1]);
move('carpet_whole', 0, ['out.ring', 0, .1, 1], ['out.you', 1.5, .1, 0], ['cut.alarm', -.5, .1, 1], ['cut.air', 1, .1, 0]);
move('virus_in', 0, ['carpet.race', 10.5, 14.5, .17], ['door.sugar', .4, 5.6, .4], ['door.carried', 1.2, 7, 1], ['cut.again', 0, 0, .1]);
move('virus_out', 0, ['out.bud', 0, 8.5, 1], ['cut.again', 0, 0, 0]);
move('virus_anti', 0, ['cut.anti', .2, 5.4, .74], ['cut.anti', 5.6, 3.4, 1]);
move('cell_ride', 0, ['ride.rails', -1.55, 17.05, 1]);
move('cell_acid', 0, ['ride.acid', 2.2, 5.2, 1]);
move('cell_melt', 0, ['ride.spring', .4, 9.5, .7], ['ride.eight', 0, 4, 1]);
move('cell_go', 0, ['ride.eight', 4.6, 9.6, .5], ['copy.gate', 4, 6, 1]);
move('cell_full', 0, ['copy.hubs', 6, 6, 1]);
move('core_gate', 0, ['copy.gate', 2.694, 13.145, 1]);   // (from story second 254.0, where the ride's threads (cell) end and the core's begin, at the same places)
move('core_copy', 0, ['copy.work', 1.2, 7, 1]);
move('core_net', 0, ['copy.work', 8, 7, 1]);
move('core_grab', 0, ['copy.hubs', 0, 6, 1]);

// ================================================================= sounds ==
// everything happens at the middle of the picture (the trip's origin). A drop to a smaller scale is air moving past, lower the deeper; the round pulse belongs to
// the three pictures that are one: the ring on the unfolded map, the hubs of the proteins, the ring on the lawn
const snd = (n, s, name, gain, more, note) => cue(n, s, name, 'trip', 'origin', { gain, ...more }, note);
snd('title.still', 4.6, 'whoosh', .32, { dur: 5, pitch: 1.15 }, 'out, through every size');
snd('title.carried', 1, 'grow', .3, { dur: 4 }, 'the routes');
snd('wave.start', 2.3, 'pulse', .35, {}, 'the first airport');
for (const [q, k] of [[1, 1.1], [3.2, 1.2], [5, .95], [6.6, 1.3], [8, 1.05]]) snd('wave.chaos', q, 'step', .16, { pitch: k }, 'here and there');
snd('wave.fold', 3, 'rise', .4, { dur: 5 }, 'the map unfolds');
for (const [q, k] of [[1.6, 1], [4.2, .94], [6.8, .88]]) snd('wave.ring', q, 'pulse', .34, { pitch: k }, 'the ring runs outwards');
snd('arrive.plane', -1.4, 'whoosh', .26, { dur: 3, pitch: 1.2 }, 'the map folds back');
snd('arrive.plane', 6.5, 'whoosh', .34, { dur: 5, pitch: .8 }, 'down to Vienna');
snd('arrive.nobody', 3.2, 'rush', .18, { dur: 5, pitch: .55 }, 'the plane goes by');
snd('arrive.you', -.6, 'whoosh', .26, { dur: 3, pitch: .75 }, 'into the hall');
snd('breath.in', 5, 'rush', .34, { dur: 3 }, 'you breathe in');
for (const q of [.8, 2.1, 3, 4.4]) snd('inside.catch', q, 'bubble', .12, { pitch: 1.2 + q / 12 }, 'the larger drops stick');
snd('inside.spot', 0, 'whoosh', .24, { dur: 4.5, pitch: .7 }, 'down to the place');
snd('carpet.hairs', -.6, 'whoosh', .22, { dur: 4, pitch: .65 }, 'among the hairs');
snd('carpet.belt', .5, 'rush', .14, { dur: 3, pitch: .8 }, 'the belt');
for (const [q, k] of [[8.1, 1.3], [9.35, 1.38], [10.4, 1.24], [11.25, 1.45]]) snd('carpet.race', q, 'snap', .16, { pitch: k }, 'a strand is cut');
snd('door.size', -1, 'whoosh', .2, { dur: 3, pitch: .6 }, 'down to the virus');
for (const [q, k] of [[2.4, 1], [3.9, 1.12], [5.6, 1.25]]) snd('door.sugar', q, 'step', .2, { pitch: k }, 'a hook takes hold');
snd('door.carried', 6.4, 'bubble', .24, { pitch: .6 }, 'the pit closes');
snd('ride.rails', 2, 'ratchet', .12, { dur: 7, n: 26 }, 'the walkers');
for (const [q, k] of [[.8, .8], [2, .9], [3.2, 1]]) snd('ride.acid', q, 'bubble', .14, { pitch: k }, 'it turns sour');
snd('ride.spring', 1.6, 'snap', .2, { pitch: .8 }, 'the hooks spring open');
snd('ride.eight', .6, 'patter', .22, { dur: 2, pitch: .8 }, 'the eight threads');
snd('copy.gate', 6.6, 'whoosh', .24, { dur: 3.6, pitch: .55 }, 'through the gate');
snd('copy.work', .6, 'patter', .18, { dur: 6, pitch: 1.4 }, 'copies');
snd('copy.work', 7.5, 'grow', .32, { dur: 5 }, 'the net of proteins');
for (const [q, k] of [[.3, 1], [2.6, .94], [4.9, .88]]) snd('copy.hubs', q, 'pulse', .34, { pitch: k }, 'the hubs, held');
snd('out.bud', -.4, 'whoosh', .24, { dur: 3, pitch: .8 }, 'back to the door');
for (const [q, k] of [[2.6, .9], [5.2, 1.1]]) snd('out.bud', q, 'bubble', .12, { pitch: k }, 'one more swells out');
for (const [q, k] of [[7.46, 1.2], [7.70, 1.34], [7.92, 1.26], [8.11, 1.42], [8.25, 1.05]]) snd('out.bud', q, 'snap', .13, { pitch: k }, 'the scissors cut a strand');
snd('out.bud', 8.7, 'bubble', .18, { pitch: 1.3 }, 'it goes free');
for (const [q, k] of [[1, 1], [3.6, .94], [6.2, .88]]) snd('out.ring', q, 'pulse', .34, { pitch: k }, 'the ring runs outwards');
snd('out.you', -.6, 'whoosh', .28, { dur: 3.4, pitch: 1.1 }, 'back up to you');
snd('out.you', 5, 'rush', .3, { dur: 2.4 }, 'you breathe out');
snd('cut.anti', 0, 'whoosh', .2, { dur: 2, pitch: .7 });
snd('cut.anti', 2, 'patter', .18, { dur: 3, pitch: .9 }, 'antibodies sit down');
snd('cut.anti', 5.6, 'knock', .24, {}, 'no hold');
snd('cut.alarm', 1.6, 'ping', .22, {}, 'the first cell calls');
snd('cut.alarm', 5.4, 'knock', .24, {}, 'the neighbours are on their guard');
snd('cut.air', -.4, 'whoosh', .26, { dur: 2.6, pitch: 1.1 });
snd('cut.air', 2.2, 'rush', .22, { dur: 3.4 }, 'fresh air');
snd('cut.time', .2, 'whoosh', .32, { dur: 5, pitch: 1.25 }, 'up to the planes');
snd('cut.last', 7.6, 'link', .2, { pitch: .9 }, 'one link');
snd('cut.last', 8.8, 'snap', .2, { pitch: .9 }, 'cut');

// ================================================================ writing ==
const strings = { }; for (const [k, n] of CHAPTERS) strings['ch.' + k] = { en: n };
for (const [n, panel, say] of LINES) { strings[n] = { en: panel }; if (say) strings[n + '.say'] = { en: say }; ev.push({ t: n.endsWith('.credits') ? at(n.split('.')[0], 1.2) : r2(Math.max(0.3, at(n, say ? -.35 : .3))), on: 'panel', what: 'line', line: n }); }
// (a chapter's own title and small print come first; nothing comes in before its chapter begins)
for (const e of ev) if (e.what === 'line') { const k = e.line.split('.')[0]; e.t = r2(Math.max(e.t, C[k].a / RATE + .25)); }
ev.sort((a, b) => a.t - b.t);
const chapters = CHAPTERS.map(([key, name]) => ({ key, name, a: r2(C[key].a / RATE), b: r2(C[key].b / RATE) }));
const write = (f, s) => { const p = path.join(here, f); if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== s) { fs.writeFileSync(p, s); console.log('wrote ' + f); } };
const tf = path.join(here, 'timeline.json'), old = fs.existsSync(tf) ? JSON.parse(fs.readFileSync(tf, 'utf8')) : null, keep = old && old.narration && Math.abs(old.narration.sync.at(-1)[1] - end) < 1e-6 && old.narration.sync.length > 2;
const narration = keep ? old.narration : { about: 'no recording yet: the recording\'s clock runs 1.1 times as long as the story\'s', sync: [[0, 0], [r2(end * RATE), end]], ends: {} };
const one = o => JSON.stringify(o).replace(/":/g, '": ').replace(/,"/g, ', "').replace(/^\{/, '{ ').replace(/\}$/, ' }');
write('timeline.json', `{ "v": 1,\n  "about": "The stowaway: its chapters and timed changes as data (tools/packages/AUTHORING.md, section 4). Written by src/score.mjs: change it there.",\n  "chapters": [\n${chapters.map(c => '    ' + one(c)).join(',\n')}\n  ],\n  "start": ${one(start)},\n  "narration": ${JSON.stringify(narration)},\n  "ev": [\n${ev.map(e => '    ' + one(e)).join(',\n')}\n  ] }\n`);
const xf = path.join(here, 'text.json'), was = fs.existsSync(xf) ? JSON.parse(fs.readFileSync(xf, 'utf8')).strings : {}, mine = k => /^(ch|title|wave|arrive|breath|inside|carpet|door|ride|copy|out|cut)\./.test(k);
for (const k in was) if (!mine(k)) strings[k] = was[k];
write('text.json', `{ "about": "The stowaway: every word, by its key (tools/packages/AUTHORING.md, section 15). ch.<key> a chapter's name, <chapter>.<line> the panel's lines, <chapter>.<line>.say the voice's: those are written by src/score.mjs; the rest (explore mode, labels) is edited here.",\n  "langs": ["en"],\n  "strings": {\n${Object.entries(strings).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n  } }\n`);
// moments the sets go by themselves (story seconds): the race in the slime begins; the scissors' cuts, the last one frees it; it comes to the skin; the pit closes; the eye is through the gate; it is out of the nucleus again; the second time round; the last sugar of the bud before your eyes is cut; the outbreak on the map of kilometres is over; the wave begins on that of days; it is through; the flight begins; the opening's point of light has gone; the last link is cut; the map gives up its kilometres; the net of proteins, a map and no place
const MARK = { slime: ['carpet.race', 0], cut1: ['carpet.race', 8.1], cut2: ['carpet.race', 9.35], cut3: ['carpet.race', 10.4], free: ['carpet.race', 11.25], land: ['carpet.race', 15.1], sugar: ['door.sugar', 0], gulp: ['door.carried', 9.526], gate: ['copy.gate', 11.495], out: ['copy.hubs', 8.382], again: ['out.you', 7.139], snip: ['out.bud', 8.25], back: ['wave.fold', 0], front: ['wave.ring', 1.2], fold: ['wave.ring', 10.846], fly: ['arrive.plane', 0], snap: ['cut.last', 8.8], wave: ['wave.start', 0], seed: ['title.carried', 4], bare: ['wave.fold', 3], net: ['copy.work', 10.5] };
write('sets/way.js', `// The way of the view, written by src/score.mjs (change it there): [story second, what is looked at (metres), metres a view unit, the turn]. Places and turns: sets/world.js\nconst WAY = ({ C, CHI, face, ground, at, UM, NM }) => [\n${WAY.map(([n, s, f, w, q]) => `  [${at(n, s)}, ${f}, ${w}, ${q}],   // ${n} ${s >= 0 ? '+' : ''}${s}`).join('\n')}\n];\n// how fast time runs, from when\nconst TEMPO = [${TEMPO.map(([n, s, k]) => `[${at(n, s)}, '${k}']`).join(', ')}];\n// explore mode's stops on it\nconst STOPS = ${one(Object.fromEntries(Object.entries(STOPS).map(([k, v]) => [k, at(...v)])))};\n// moments the sets go by themselves, story seconds (named in src/score.mjs)\nconst MARK = ${one(Object.fromEntries(Object.entries(MARK).map(([k, v]) => [k, at(...v)])))};\n`);
{ const w = WAY.map(k => at(k[0], k[1])); for (let i = 1; i < w.length; i++) if (w[i] <= w[i - 1]) console.log(`the way runs back: ${WAY[i][0]} ${WAY[i][1]} at ${w[i]} after ${w[i - 1]}`); }
if (process.argv.includes('--times')) { for (const n in T) if (LINES.find(l => l[0] === n)[2]) console.log(`${at(n).toFixed(1).padStart(7)} ${T[n].toFixed(1).padStart(7)}  ${n}`); console.log(`the end: ${end} story seconds, ${r2(END)} of the recording`); }
