// The one that got away, line by line: what the panel shows, what the voice says, and what moves while it does (how to write one: tools/story/README.md, "The script").
// After a change: node tools/story/score.mjs soil3d --speak, then node packages/soil3d/src/build.mjs. Seconds are the recording's here (clock), 1.1 to one of the story.
export default {
  clock: 'recording',
  pace: { lead: .6, after: 1.15, tail: 1.05, silent: .3, early: .35 },
  // the way's places are sets/world.js's; the turn: ground(down, right). A tenfold change of width takes at least .8 s of the story (--way says where it does not)
  way: { param: 'trip_at', names: 'ground, GRAIN, SITE, TIP, MID, EAR, ENZ, JARS, at, tip, cell, dune, droot, dcell, UM, NM' },
  // everything is heard at the middle of the picture. A drop to a smaller scale is air moving past, lower the deeper
  sound: 'trip.origin',
  // what moves, and where it stands when the story begins
  start: {
    sky_hour: 0, sky_under: 0, sky_rain: 0,   // the hour (sets/sky.js, HOURS): 0 dawn, 1 rain, 2 noon, 3 evening, 4 night, 5 sunrise; how far the eye is in the ground; how hard it rains
    field_day: 1, field_fed: 0, field_marks: 0,   // the field's day (1 to 70, the data's five dates among them); fed; how far the paths, labels and poles of the trial show
    trial_tape: 0, trial_feed: 0, trial_open: 0, trial_breath: 0,   // the light on the plots named (the new wheat's, then the other's); the feed that falls on them and goes into the ground; the trench; the jars' gas
    microbes_slow: 0, root_seep: 0, dunes_seep: 0, cell_borrowed: 0,
    crowd_rise: 0, crowd_feed: 0, crowd_two: 0, crowd_net: 0, crowd_mix: 0, crowd_days: 0,
  },
  chapters: [
    {   // in the wheat at dawn; the grains fall; along with one
      key: 'sack', name: 'Intro', lead: 2.2,
      words: `
        title @ begin+.33 = The one that got away
        lede @ begin+.33 = What becomes of a sack of fertiliser
        hungry = A wheat field in Japan, early in the morning. It looks full. <b>It is hungry.</b>
          say = Early morning, in a wheat field in Japan. It looks full. It's hungry.  [.7]
        sack = What it is short of is <b>nitrogen</b>. So the farmer spreads some.
          say = What it's short of is nitrogen. So the farmer spreads some. White grains, a whole sack.  [.8]
        half = <b>Less than half</b> of it ends up in the wheat. This is the story of the rest.
          say = Here's the odd part. Less than half of it ever ends up in the wheat. This is the story of the rest: the one that got away.  [1.3]
        credits @ begin+1.2 = After the slides and the field trial of Marina Montserrat Díez and colleagues (University of Vienna, JIRCAS, University of Thessaly, Université Lyon 1). The slides put it as "less than 50 per cent". Field, soil and microbes are drawn, not photographed.
      `,
      on: {
        begin: [
          [0, 'view', 'trip.default'],
          [0, 'way', '[.98, .50, -2.1]', .46, 'ground(5, -9)'],
          [0, 'tempo', 'life'],
        ],
        hungry: [
          [3, 'stop', 'field'],
          [4.5, 'way', '[.80, .47, -1.7]', .44, 'ground(6, -6)'],
        ],
        sack: [
          [2.2, 'tempo', 'slow'],
          [2.4, 'mark', 'cast', 'the grains fall'],
          [2.6, 'sound', 'patter', { gain: .2, dur: 3.4, pitch: 1.3 }, 'the grains fall between the rows'],
          [3, 'move', 'field_fed', 6, .4],
          [4.6, 'way', '[.34, .40, -1.05]', .36, 'ground(9, -1)'],
        ],
        half: [
          [5, 'way', '[.13, .30, -.42]', .19, 'ground(17, 3)'],
        ],
      },
    },
    {   // it lands, melts, and we go down the cut to a hall between the crumbs, to the root, onto the crumb
      key: 'under', name: 'Under the wheat',
      words: `
        title = Under the wheat
        grain = One grain. It lands, it rains, <b>it is gone</b>.
          say = Let's follow one grain. It lands. It rains. And it's gone, melted into the ground.  [2.2]
        ground = The ground is not solid. It is <b>crumbs</b>, made of smaller crumbs, with water in the corners and air in the halls between them.
          say = And the ground isn't solid at all. It's crumbs, and crumbs made of crumbs, and in between, a lot of nothing. The water keeps to the corners. The air has the big halls.  [1.2]
        about = Springtails, threadworms, an earthworm's burrow: someone is always about.
          say = Someone's always about.  [2.4]
        roots = Here are the ones it was meant for: <b>roots</b>, with hairs about 12 micrometres thick.
          say = And here are the ones it was meant for. Roots, with hairs finer than yours, feeling along every crumb.  [1.2]
        clings = The nitrogen is <b>ammonium</b> now. It clings to the crumbs, and waits.
          say = Our nitrogen's called ammonium now. It clings to the crumbs. So it stays put, and the root can come and get it.  [1]
        credits @ begin+1.2 = Sizes are true to the ladder at the edge of the picture. Ammonium is tinted amber here, nitrate blue and nitrous oxide lilac; the one atom we follow is white. The tints are ours: in the ground none of them has a colour.
      `,
      on: {
        grain: [
          [.6, 'way', '[.05, .070, -.06]', .07, 'ground(26, 2)'],
          [1, 'move', 'sky_hour', 4, 1],
          [2.5, 'mark', 'land', 'ours touches the crumb'],
          [2.5, 'sound', 'knock', { gain: .12, pitch: 1.7 }, 'ours lands'],
          [2.6, 'way', '[.034, .006, -.0075]', .02, 'ground(30, 0)'],
          [3, 'tempo', 'minutes'],
          [3.2, 'move', 'sky_rain', 1.6, .7],
          [3.4, 'mark', 'rain', 'the first drops'],
          [3.6, 'sound', 'patter', { gain: .22, dur: 5, pitch: .9 }, 'rain'],
          [4.6, 'mark', 'melt', 'it begins to melt'],
          [4.6, 'stop', 'grain'],
          [5.6, 'way', 'GRAIN', .0125, 'ground(33, 0)'],
        ],
        ground: [
          [-.4, 'way', '[.034, .0015, -.006]', .0135, 'ground(30, 0)'],
          [0, 'mark', 'gone', 'it has melted'],
          [0, 'move', 'sky_under', 2.6, 1],
          [1, 'tempo', ''],
          [2, 'move', 'sky_rain', 2, .3],
          [2.4, 'way', '[.0375, -.024, -.004]', .021, 'ground(8, 2)'],
          [4.6, 'way', '[.0338, -.0378, -.0036]', .0088, 'ground(5, 0)'],
          [5, 'stop', 'ground'],
          [6.6, 'sound', 'whoosh', { gain: .22, dur: 3, pitch: .75 }, 'in between the crumbs'],
          [7.2, 'way', '[.0337, -.0393, -.0034]', .0046, 'ground(5, 2)'],
          [9.4, 'way', '[.0339, -.0406, -.0032]', .003, 'ground(6, 0)'],
        ],
        about: [
          [-.4, 'way', '[.0342, -.0408, -.0030]', .0024, 'ground(6, -3)'],
          [0, 'mark', 'about', 'who is about in the hall'],
          [1, 'stop', 'pore'],
          [2.8, 'way', '[.0350, -.0414, -.0026]', .0017, 'ground(7, -4)'],
        ],
        roots: [
          [2.4, 'way', '[.0297, -.0403, -.0018]', .00105, 'ground(8, 0)'],
          [5, 'stop', 'root'],
          [7, 'way', '[.0297, -.0412, -.0017]', .00072, 'ground(12, 2)'],
        ],
        clings: [
          [1, 'sound', 'whoosh', { gain: .18, dur: 3, pitch: .65 }, 'onto the crumb'],
          [2.4, 'mark', 'clings', 'the atom rests on our crumb'],
          [2.6, 'way', 'at(-6e-5, 6e-5)', .00016, 'ground(17, 2)'],
          [7.5, 'way', 'at(-1e-5, 1e-5)', .000052, 'ground(19, 1)'],
        ],
      },
    },
    {   // over the crumb's skin, mostly empty; the archaeon; into its skin; out again, to the next runner
      key: 'relay', name: 'The relay',
      words: `
        title = The relay
        else = Somebody else is hungry too.
          say = But somebody else is hungry too.  [1.2]
        empty = A spoonful of soil holds <b>billions of microbes</b>. They cover less than a hundredth of its surface.
          say = You have to look for them. A spoonful of soil holds billions of microbes. And still, the place looks empty.  [1.4]
        archaeon = An <b>archaeon</b>, <i>Nitrososphaera viennensis</i>, 0.8 micrometres wide. It lives on ammonium.
          say = This one's an archaeon. More than a thousand of them, side by side, would make a millimetre. And ammonium is what it lives on.  [1]
        takes = It takes one in, burns it for a little energy, and drops what is left: <b>nitrite</b>.
          say = It takes one in, burns it for a little energy, and drops what's left: nitrite.  [2.6]
        next = The next one turns nitrite into <b>nitrate</b>. A relay, called nitrification; some, the comammox bacteria, run both legs alone.
          say = The next one's waiting for exactly that. It makes nitrate. A relay, runner to runner. And some run both legs alone.  [1.4]
        credits @ begin+1.2 = First runners: ammonia-oxidising archaea and bacteria (AOA, AOB); second: nitrite-oxidising bacteria (NOB). The enzyme shown is the bacterial one, ammonia monooxygenase of <i>Nitrosomonas europaea</i> (PDB 9CL6), as a stand-in: the archaeal one is not fully known. It only takes the first step; others finish the leg.
      `,
      on: {
        else: [
          [1.6, 'way', 'at(2.2e-5, 6e-6, -3e-5)', .000036, 'ground(20, 0)'],
        ],
        empty: [
          [4.2, 'way', 'at(1.0e-5, 3e-6, -1.2e-5)', .000017, 'ground(21, 0)'],
          [5, 'stop', 'crumb'],
          [7.6, 'way', 'at(1e-6, 8e-7, -1e-6)', .000006, 'ground(20, -3)'],
        ],
        archaeon: [
          [1, 'way', 'at(1e-7, 4e-7)', .00000105, 'ground(15, 0)'],
          [5, 'stop', 'archaeon'],
          [6.4, 'way', 'at(0, 4.6e-7)', 7.6e-7, 'ground(14, 3)'],
        ],
        takes: [
          [-.2, 'sound', 'whoosh', { gain: .2, dur: 3, pitch: .55 }, 'into its skin'],
          [0, 'mark', 'taken', 'the archaeon takes it in'],
          [1, 'tempo', 'slow'],
          [1.3, 'way', 'ENZ.map((v, i) => v + [-1e-9, 2e-9, 0][i])', 1.35e-8, 'ground(10, 2)'],
          [2.2, 'mark', 'dock', 'at the enzyme: it sits down'],
          [2.2, 'sound', 'step', { gain: .16 }, 'it sits down'],
          [3.6, 'way', 'ENZ.map((v, i) => v + [-1.5e-9, 2.4e-9, 0][i])', 7e-9, 'ground(9, 0)'],
          [3.8, 'mark', 'spent', 'it is worked on (hydroxylamine)'],
          [4.6, 'stop', 'enzyme'],
          [5, 'mark', 'drop', 'it leaves into the cell'],
          [5.4, 'way', 'ENZ.map((v, i) => v + [0, .5e-9, 0][i])', 9.5e-9, 'ground(10, -2)'],
          [7.6, 'mark', 'shed', 'the archaeon lets it go, as nitrite'],
          [7.6, 'sound', 'bubble', { gain: .14, pitch: 1.2 }, 'nitrite leaves'],
          [8.5, 'way', 'at(2.5e-7, 4.4e-7, -5e-8)', 9e-7, 'ground(13, 1)'],
        ],
        next: [
          [0, 'tempo', ''],
          [1.8, 'way', 'at(1.2e-6, 4e-7, -3e-7)', .00000125, 'ground(14, 2)'],
          [2.2, 'mark', 'passed', 'the second runner has it'],
          [4.4, 'mark', 'nitrate', 'it is nitrate'],
          [4.4, 'sound', 'step', { gain: .14, pitch: 1.15 }, 'the second hand-over'],
          [5.2, 'way', 'at(1.0e-6, 4e-7, -6e-7)', .0000019, 'ground(15, 0)'],
          [9, 'way', 'at(-3e-7, 4e-7, -1e-6)', .0000027, 'ground(17, -2)'],
        ],
      },
    },
    {   // two ways out: down with the water past the last root; up again with the gas, through the hall, out between the leaves, over the fields
      key: 'ways', name: 'Two ways out',
      words: `
        title = Two ways out
        down = Nitrate does not cling. The next rain <b>washes it down</b>, past the last root.
          say = And here's the trouble. Nitrate doesn't cling. The next rain takes it down, past the last root, and it's gone for good.  [1.6]
        up = At the hand-overs a little slips out as <b>nitrous oxide</b>, laughing gas. It warms the planet some 270 times as much as the same weight of CO<sub>2</sub>.
          say = And at the hand-overs, a little slips out as gas. Laughing gas. There's nothing funny about it: it warms the planet some two hundred and seventy times as much as the same weight of C O 2.  [1.4]
        again = So the wheat is hungry again. And the farmer fetches <b>another sack</b>.
          say = So the wheat's hungry again. And the farmer goes to get another sack.  [1.6]
        credits @ begin+1.2 = Over 100 years nitrous oxide has 273 times the warming effect of carbon dioxide: IPCC, Sixth Assessment Report. Other microbes, which take nitrate apart where air is short, let it out too.
      `,
      on: {
        down: [
          [.4, 'move', 'sky_rain', 1.4, 1],
          [1, 'way', 'at(2e-5, 6e-5, 0)', .00016, 'ground(14, 0)'],
          [1.4, 'mark', 'wash', 'the second rain'],
          [1.4, 'sound', 'patter', { gain: .24, dur: 6, pitch: .8 }, 'the next rain'],
          [2, 'tempo', 'days'],
          [3.2, 'way', '[.036, -.050, -.003]', .0125, 'ground(6, 0)'],
          [6.2, 'way', '[.047, -.165, -.004]', .029, 'ground(4, 0)'],
          [9.4, 'mark', 'lost', 'the nitrate the rain took is below the last root (ours is not in it)'],
        ],
        up: [
          [-.95, 'way', '[.056, -.290, -.004]', .046, 'ground(5, 0)'],
          [0, 'tempo', ''],
          [.5, 'way', '[.047, -.180, -.004]', .15, 'ground(3, 0)'],
          [.6, 'mark', 'gas', 'bubbles rise from the pocket deep down, on the way up again'],
          [1, 'move', 'sky_rain', 3, 0],
          [1.7, 'way', '[.038, -.075, -.003]', .066, 'ground(3, 0)'],
          [5.8, 'way', 'at(1.45e-6, 5e-7, -4e-7)', 8e-7, 'ground(14, 0)'],
          [5.8, 'mark', 'slip', 'at the second runner ours slips out as nitrous oxide'],
          [6, 'way', 'at(1.5e-6, 6e-7, -4e-7)', 8e-7, 'ground(14, 0)'],
          [8.7, 'move', 'sky_under', 1.8, 0],
          [9.4, 'way', '[.0338, -.0388, -.003]', .0068, 'ground(5, 0)'],
          [9.6, 'sound', 'whoosh', { gain: .32, dur: 6, pitch: 1.1 }, 'out of the ground, up over the field'],
          [10.2, 'way', '[.037, .012, -.010]', .045, 'ground(9, 0)'],
          [10.2, 'mark', 'out', 'the gas is out of the ground'],
          [10.2, 'move', 'sky_hour', 4, 2],
          [11.2, 'way', '[.05, .36, -.25]', .3, 'ground(8, 0)'],
          [11.2, 'move', 'field_day', .1, 6],
          [12.6, 'way', '[.5, 2.6, -5]', 3.4, 'ground(22, -4)'],
          [14.1, 'way', 'MID', 34, 'ground(34, -8)'],
        ],
        again: [
          [.4, 'way', 'MID', 46, 'ground(32, -6)'],
          [2.4, 'way', '[50, 90, -190]', 190, 'ground(28, 0)'],
          [4.3, 'way', '[190, 2250, -620]', 850, 'ground(17, 5)'],
          [5, 'mark', 'fly', 'off to the dunes'],
        ],
      },
    },
    {   // up through the clouds, over a sea of them (under it the land changes), down over another country to its dunes; the wild grass, its root, into a cell of its tip; the borrowed arm; back out of the wheat's own root tip, up along it
      key: 'hold', name: 'Holding on',
      words: `
        title = A wheat that holds on
        grass = A wild grass that grows on <b>sand</b>, <i>Leymus racemosus</i>: a distant cousin of wheat.
          say = Now, a long way from here, there's a grass that grows on sand, where there's nothing to waste. A distant cousin of wheat.  [1.6]
        seep = Its roots release substances that <b>slow the first runner down</b>.
          say = Its roots seep something into the ground, that slows the first runner down.  [2.2]
        arm = Breeders borrowed <b>one piece of one chromosome</b>, for every cell of an ordinary wheat.
          say = So breeders borrowed it. One piece of one chromosome, from the wild grass, in every cell of an ordinary wheat.  [2.2]
        idea = Slow the first runner, and the ammonium stays where it is, and the root gets there first. <b>That is the idea.</b>
          say = The idea's simple. Slow the first runner, and the ammonium stays where it is. And the root gets there first. That's the idea.  [1.6]
        credits @ begin+1.2 = Called biological nitrification inhibition, BNI. Until this trial the evidence was one bacterium in a dish and one day in a field. The wheats are Munal-BNI and Munal-control, the same wheat without the piece: Subbarao et al., <i>PNAS</i> (2021). The dunes are not next door: this grass grows from south-east Europe to Central Asia. Chromosomes and seep are drawn, not measured.
      `,
      on: {
        grass: [
          [-1.1, 'mark', 'over', 'above the clouds; the land under them is another'],
          [-.5, 'way', '[540, 3000, -1390]', 1250, 'ground(13, 10)'],
          [.4, 'sound', 'whoosh', { gain: .28, dur: 5, pitch: 1 }, 'to the dunes'],
          [1.3, 'way', '[800, 420, -2020]', 420, 'ground(23, 10)'],
          [3, 'way', 'dune(-6, 3, -20)', 44, 'ground(17, 6)'],
          [3.91, 'mark', 'low', 'the view comes down among the dunes\' grass: which tufts it passes near (sets/dunes.js)'],
          [5.6, 'way', 'dune(0, .36, 0)', 1.25, 'ground(8, 0)'],
          [7, 'way', 'dune(.01, .10, 0)', .92, 'ground(7, 0)'],
        ],
        seep: [
          [-1.5, 'way', 'dune(.03, -.10, 0)', .34, 'ground(6, 0)'],
          [-.3, 'way', 'droot(0, .030, 0)', .066, 'ground(6, 0)'],
          [.8, 'way', 'droot(.0008, -.0085, 0)', .0115, 'ground(6, 0)'],
          [.8, 'sound', 'whoosh', { gain: .2, dur: 3, pitch: .7 }, 'down its root'],
          [1.4, 'move', 'dunes_seep', 5.2, 1],
          [2, 'way', 'dcell(1.2e-4, 1e-4, 0)', .0024, 'ground(6, 0)'],
          [2.8, 'way', 'dcell(1.6e-4, .9e-4, 3e-5)', .0016, 'ground(6, 0)'],
          [3.7, 'way', 'dcell(2.4e-4, .9e-4, 1.5e-4)', .00021, 'ground(8, -4)'],
          [4.5, 'way', 'dcell(2.68e-4, 1.2e-4, 2.0e-4)', .000031, 'ground(9, -4)'],
        ],
        arm: [
          [-2, 'way', 'dcell(2.62e-4, 1.2e-4, 1.98e-4)', .00003, 'ground(10, -6)'],
          [-.8, 'move', 'sky_under', 1.4, 1],
          [-.75, 'way', 'dcell(1.75e-4, .7e-4, 1.35e-4)', .00026, 'ground(12, -11)'],
          [.5, 'way', 'dcell(3e-5, 1e-5, 3e-5)', .00007, 'ground(18, -18)'],
          [.6, 'sound', 'whoosh', { gain: .2, dur: 2.6, pitch: .55 }, 'into a cell'],
          [1, 'mark', 'graft', 'nothing but the living cells of a root\'s tip round us: from here on it is the wheat\'s'],
          [1.6, 'way', 'cell(0, 0, 0)', .000019, 'ground(24, -22)'],
          [1.9, 'move', 'cell_borrowed', 1.6, 1],
          [2.7, 'way', 'cell(1.5e-6, 3e-7, 0)', .000007, 'ground(24, -22)'],
          [4.4, 'way', 'cell(1.5e-6, 3e-7, 0)', .0000055, 'ground(24, -20)'],
          [5, 'stop', 'cell'],
          [6.2, 'way', 'cell(0, 0, 0)', .000015, 'ground(20, -16)'],
        ],
        idea: [
          [-.8, 'way', 'cell(0, 2e-6, 0)', .000045, 'ground(12, -8)'],
          [1.4, 'way', 'tip(.0002, .0009, 0)', .0011, 'ground(6, 0)'],
          [2, 'move', 'root_seep', 4.5, 1],
          [2.2, 'mark', 'seep', 'the wheat\'s roots slow the relay'],
          [2.2, 'move', 'microbes_slow', 4, 1],
          [3, 'way', '[.0283, -.0462, -.0017]', .0052, 'ground(8, 0)'],
          [4.9, 'way', 'at(-6.5e-4, 1.2e-3, 0)', .0017, 'ground(9, 0)'],
          [8.4, 'way', 'at(-7e-5, 6e-5, 0)', .00019, 'ground(16, 0)'],
        ],
      },
    },
    {   // the 24 plots; the first weeks; the ground under two fed ones; two jars; on to day 70 and the hungry ones
      key: 'trial', name: 'The trial',
      words: `
        title = The trial
        plots = <b>{0} plots</b>: half with the new wheat, half with the same wheat without that piece.
          say = So they tried it, outdoors. Twenty-four plots. Half with the new wheat, half with the same wheat without that piece.  [1]
        days = No fertiliser, fertiliser, or fertiliser and a chemical brake (DCD). <b>70 days</b>, {0} samples of soil from the roots.
          say = Some got nothing. Some got fertiliser. Some got fertiliser and a chemical brake. And then: seventy days.  [3.4]
        nitrate = Fertilised plots, day 24: <b>{0} against {1}</b> milligrams of nitrate nitrogen a kilogram of soil (p = {2}).
          say = Day twenty-four. Open the ground, under two plots that were fed. Under the new wheat, there's a third less nitrate.  [1.8]
        jar = Nitrous oxide from a jar of that soil: <b>{0} against {1}</b> parts per million at the peak. The field's own value shows no clear difference: {2} against {3}, p = {4}.
          say = And a jar of its soil breathes out less than a third of the laughing gas. Mind you, the other measurement, from the field, doesn't show that. Nobody knows why yet.  [1.6]
        green = The hungry plots on day 70: <b>{0}</b> for the new wheat's leaves, <b>{1}</b> for the other's (SPAD, a measure of leaf green).
          say = And by day seventy? Look at the hungry ones, the plots that got nothing. The new wheat's still green. The other one's going yellow.  [2]
        credits @ begin+1.2 = The trial is by JIRCAS, Japan; its plot map is not given, so the layout is ours. 250 kilograms of nitrogen a hectare; soil from around the roots. Leaf green and the jars are read off the slides; nitrate and the field's gas are group means. Only day 24 is starred. Used with the authors' permission.
      `,
      on: {
        plots: [
          [-.6, 'move', 'sky_under', 1.4, 0],
          [0, 'mark', 'trial', 'the plots'],
          [.2, 'move', 'field_day', .1, 1],
          [.2, 'move', 'field_fed', .1, 0],
          [.2, 'sound', 'whoosh', { gain: .32, dur: 4, pitch: 1.1 }, 'up over the plots'],
          [.4, 'way', '[.034, .02, -.01]', .055, 'ground(24, 0)'],
          [1.2, 'move', 'field_marks', 2.2, 1],
          [3, 'move', 'microbes_slow', .1, 0],
          [3, 'move', 'root_seep', .1, 0],
          [3.6, 'way', '[1.2, 0, -9.2]', 10, 'ground(43, 5)'],
          [3.6, 'move', 'trial_tape', 1.5, 1],
          [5.3, 'move', 'trial_tape', 1.5, 2],
          [7, 'stop', 'plots'],
          [8, 'way', '[1.4, 0, -9.0]', 9.2, 'ground(40, -1)'],
        ],
        days: [
          [1, 'move', 'trial_feed', 1.4, 1],
          [1.2, 'move', 'field_fed', 2.4, 1],
          [2.9, 'move', 'trial_feed', 1.4, 2],
          [4, 'way', '[1.6, 0, -8.4]', 8.3, 'ground(37, -7)'],
          [5.4, 'move', 'trial_tape', 2.2, 3],
          [1.04, 'mark', 'feeds', 'some got nothing: the three feeds are named'],
          [6.08, 'mark', 'seeField', 'explore mode\'s plots borrow this moment'],
          [6.2, 'mark', 'days', 'their first weeks'],
          [6.2, 'move', 'field_day', 3.6, 24, 'the nitrate is that of day 24'],
          [6.2, 'sound', 'rise', { gain: .3, dur: 4 }, 'the first weeks'],
          [6.4, 'tempo', 'week'],
          [6.4, 'move', 'trial_feed', 2.6, 3],
          [7, 'way', '[1.7, .2, -5.4]', 5.2, 'ground(29, -4)'],
        ],
        nitrate: [
          [0, 'tempo', ''],
          [.8, 'sound', 'grow', { gain: .2, dur: 2, pitch: .7 }, 'the ground opens'],
          [1, 'way', '[1.625, .28, -.3]', 1.7, 'ground(17, 0)'],
          [1, 'mark', 'dig', 'the ground opens under two fed plots, on day 24'],
          [1.6, 'move', 'trial_open', 4.4, 1],
          [4.2, 'way', '[1.625, -.10, 0]', 1.24, 'ground(18, 0)'],
          [6.53, 'mark', 'seeRelay', 'explore mode\'s relay borrows this moment'],
          [8.6, 'way', '[1.625, -.20, 0]', 1.1, 'ground(15, 2)'],
        ],
        jar: [
          [0, 'mark', 'jars', 'the jars'],
          [.6, 'move', 'trial_breath', 4.5, 1],
          [2.3, 'way', '[1.625, .385, -.22]', .185, 'ground(9, 0)'],
          [7, 'move', 'trial_breath', 2.4, .8],
          [9.6, 'way', '[1.625, .385, -.22]', .16, 'ground(6, 5)'],
        ],
        green: [
          [-1, 'move', 'field_day', 3.4, 70],
          [-.8, 'tempo', 'week'],
          [-.8, 'sound', 'rise', { gain: .24, dur: 3.4 }, 'on to day seventy'],
          [1.3, 'way', '[-1.4, .75, -.8]', 2.1, 'ground(17, -2)'],
          [2, 'mark', 'day70', 'the hungry ones on day 70'],
          [2.2, 'tempo', ''],
          [3.8, 'way', '[-5.875, .55, -1.0]', 1.15, 'ground(11, -2)'],
          [5, 'stop', 'hungry'],
          [6, 'move', 'sky_hour', 4.4, 3],
          [8.6, 'way', '[-5.875, .55, -.9]', 1, 'ground(9, 3)'],
        ],
      },
    },
    {   // night; the lights over the plots
      key: 'crowd', name: 'The crowd',
      words: `
        title = The crowd
        ask = Did it change who lives down there?
          say = Did it change who lives down there? Let's ask them. All of them.  [1.8]
        lights = Every light is one kind of microbe: about <b>{0} kinds</b> in this field ({1} drawn).
          say = Every light is one kind of microbe. This one field has about a hundred thousand.  [1.8]
        feed = Fertiliser: <b>{0} of the {1}</b> common kinds answer.
          say = Give them fertiliser, and about half of the common ones answer.  [2.2]
        wheat = The wheat: <b>{0}</b> of {1}.
          say = Now change the wheat instead.  [3]
        two = No clear change from the wheat line.
          say = Two. Two, out of more than three thousand.  [1.6]
        hang = {0} kinds, {1} links ({2} drawn): kinds whose numbers rise and fall together. <b>That is not working together.</b>
          say = We've hung together the ones that come and go together. They share good days, and bad days. It doesn't mean they work together.  [1.4]
        mix = Shuffle the samples, and <b>not one link</b> is left: the pattern is real. It follows the feed and the plots; the wheat line explains under 1 per cent of any big group's ups and downs.
          say = Mix up the samples, and it all falls apart. So the pattern's real. It just isn't about the wheat.  [2]
        credits @ begin+1.2 = Kinds are sequence variants of the 16S rRNA gene; the common ones make up 95 per cent of what was read. The network was built for this story and is not the authors' analysis: Spearman's correlation of at least 0.6, false discovery under 5 per cent. Where a light hangs has no meaning but who its neighbours are; each big group brightens and dims as its kinds did in 12 of the 120 samples.
      `,
      on: {
        ask: [
          [0, 'mark', 'night', 'night falls'],
          [0, 'move', 'trial_feed', .1, 0],
          [.2, 'move', 'sky_hour', 7.2, 4],
          [2, 'move', 'field_marks', 2, 0],
          [2, 'move', 'trial_tape', .1, 0],
          [2.6, 'move', 'crowd_rise', 6.5, 1],
          [2.8, 'sound', 'grow', { gain: .3, dur: 6 }, 'the lights rise'],
          [3.2, 'way', '[.6, 1.7, -5.6]', 2.3, 'ground(9, 22)'],
          [3.2, 'mark', 'crowd', 'the lights rise'],
          [3.2, 'move', 'trial_open', .1, 0],
          [6.4, 'way', '[-.6, 2.4, -8.4]', 3.2, 'ground(3, 44)'],
        ],
        lights: [
          [1, 'mark', 'seeCrowd', 'explore mode\'s crowd of lights borrows this moment'],
          [4, 'way', '[-1.3, 3.9, -10.0]', 3.7, 'ground(-1.5, 59)'],
          [6, 'stop', 'crowd'],
        ],
        feed: [
          [.8, 'move', 'crowd_feed', 3.8, 1],
          [1, 'mark', 'feed', 'who answers the fertiliser'],
          [1, 'sound', 'patter', { gain: .2, dur: 2.4, pitch: 1.4 }, 'half of them answer'],
          [3, 'way', '[-1.0, 4.4, -10.4]', 3.9, 'ground(-3, 63)'],
        ],
        wheat: [
          [-.3, 'move', 'crowd_feed', 1.6, 2, 'the amber goes out again'],
          [.4, 'mark', 'wheat', 'who answers the wheat'],
          [1, 'move', 'crowd_two', 2.4, 1],
        ],
        two: [
          [-.05, 'move', 'crowd_two', 1.3, 2, 'the one, and the other'],
          [0, 'way', '[-1.3, 4.4, -10.0]', 3, 'ground(-4, 72.5)'],
          [0, 'mark', 'two', 'the one, and the other'],
          [0, 'sound', 'ping', { gain: .2 }, 'one'],
          [.7, 'sound', 'ping', { gain: .2, pitch: 1.12 }, 'and one'],
        ],
        hang: [
          [0, 'move', 'crowd_two', 1.6, 0],
          [.2, 'mark', 'hang', 'links'],
          [.2, 'move', 'crowd_net', 4.2, 1],
          [.4, 'sound', 'link', { gain: .22, dur: 3 }, 'hung together'],
          [3, 'move', 'crowd_days', 9, 5],
          [4.2, 'way', '[-.6, 5.3, -10.4]', 4.4, 'ground(-7, 67)'],
        ],
        mix: [
          [.6, 'move', 'crowd_mix', 2.4, 1],
          [.8, 'mark', 'mix', 'shuffled'],
          [.8, 'sound', 'patter', { gain: .22, dur: 2.6, pitch: .8 }, 'it falls apart'],
          [3.9, 'move', 'crowd_mix', 2.4, 0, 'in their own order again'],
          [6.4, 'way', '[-.4, 5.3, -10.2]', 4.1, 'ground(-7.5, 57)'],
        ],
      },
    },
    {   // down to our plant, to the hair; up the root and the stem with the atom, into the ear; sunrise
      key: 'one', name: 'One that didn\'t', tail: 1.55,
      words: `
        title = One that didn't
        so = A wheat that stays green for longer. Ground that loses less nitrate. A crowd that shows no clear change.
          say = So: a wheat that stays green for longer. Ground that loses less. And a crowd that hardly seems to notice.  [1]
        hints = <b>Strong indications, not yet proof.</b>
          say = Those are strong hints. They aren't proof.  [1.4]
        next = What comes next: to <b>mark the atoms</b> and follow them for real, and to read which of the microbes' genes are switched on.
          say = What's next is to mark the atoms, and follow them for real. One by one, out here, the way we just did in our heads.  [3.2]
        this = This one <b>did not get away</b>.
          say = And this one? This one didn't get away.  [5.5]
        credits = After the slides by Marina Montserrat Díez, Tadashi Yoshihashi, Guntur Subbarao Ventaka, Eleftheria Bachtsevani, Dimitrios Karpouzas, Christina Hazard, Melina Kerou and Christa Schleper (University of Vienna; University of Thessaly; Université Lyon 1; JIRCAS, Japan). The BNI wheat: Subbarao et al., PNAS. The trial's data used with the authors' permission. Marking means isotope studies with nitrogen-15. Narration: a synthetic voice (Kokoro).
      `,
      on: {
        so: [
          [0, 'mark', 'light', 'first light'],
          [0, 'move', 'crowd_rise', 4.5, 0],
          [0, 'move', 'crowd_net', 3, 0],
          [.6, 'move', 'sky_hour', 9, 4.7],
          [.6, 'line', 'credits'],
          [4, 'way', '[.9, 1.1, -3.4]', 1.9, 'ground(9, -4)'],
        ],
        hints: [
          [1, 'sound', 'whoosh', { gain: .24, dur: 3.4, pitch: .8 }, 'down to our root'],
          [1.4, 'way', '[.10, .30, -.10]', .34, 'ground(9, 0)'],
          [1.6, 'move', 'sky_under', 1.6, 1],
        ],
        next: [
          [0, 'mark', 'hair', 'the last atom at the hair'],
          [1.4, 'way', 'at(-2.0e-4, 2.6e-4, 0)', .00085, 'ground(10, 0)'],
          [2.2, 'mark', 'root', 'in the root'],
          [3, 'tempo', 'days'],
          [4, 'way', 'at(-9.0e-4, 1.5e-3, 0)', .0021, 'ground(9, 0)'],
          [6, 'sound', 'rise', { gain: .22, dur: 4 }, 'up the stem'],
          [6.6, 'way', '[.016, -.012, -.012]', .021, 'ground(6, 0)'],
          [6.8, 'move', 'sky_under', 1.8, 0],
          [7.2, 'mark', 'stem', 'in the stem'],
          [7.4, 'move', 'sky_hour', 7, 5],
          [8.2, 'way', '[.006, .16, -.030]', .13, 'ground(5, 0)'],
          [10, 'way', '[.003, .58, -.042]', .24, 'ground(3, 0)'],
        ],
        this: [
          [0, 'tempo', 'life'],
          [.4, 'way', 'EAR', .085, 'ground(2, -3)'],
          [.6, 'mark', 'ear', 'in the ear'],
          [.6, 'sound', 'ping', { gain: .2, pitch: .9 }, 'it arrives'],
          [2.2, 'mark', 'sun', 'the sun\'s rim'],
          [3.4, 'way', 'EAR', .078, 'ground(1, -6)'],
          [8.2, 'way', '[.21, .86, -.33]', .34, 'ground(3, 13)'],
        ],
        end: [
          [0, 'way', '[.25, .87, -.40]', .365, 'ground(3, 7)'],
        ],
      },
    },
  ],
};
