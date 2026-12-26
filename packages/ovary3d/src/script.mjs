// The living ovary, line by line: what the panel shows, what the voice says, and what moves while it does (how to write one: tools/story/README.md, "The script").
// After a change: node tools/story/score.mjs ovary3d --speak, then node packages/ovary3d/src/build.mjs. Written from timeline.json by --import: which line a movement hangs on
// was worked out from its time, so hang it elsewhere where it belongs elsewhere.
export default {
  pace: { lead: .8, after: 1.63, tail: 4.04, round: 0 },
  start: { place_go: 0, place_pale: 0, place_dim: 0, egg_near: 0, egg_cloud: 1, egg_far: 0, egg_nest: 0, egg_last: 0, organ_open: 0, organ_tube: 1, organ_age: 20, organ_store: 1, organ_ripe: 0, room_in: 0, room_turn: 0, room_go: 0, room_take: 0, mark_gold: 0, people_on: 0, people_ring: 0, people_walk: 0, people_sort: 1, people_wave: -1, bench_cut: 0, bench_float: 0, bench_on: 0, bench_dye1: 0, bench_dye2: 0, bench_up: 0, page_kind: -1, rest: 'set' },
  chapters: [
    {
      key: 'egg', name: 'The egg', lead: 2.6,
      words: `
        h @ begin+.3 = The living ovary
        a = One human egg, a single cell about a tenth of a millimeter across.
          say = This is a human egg. One single cell. It is one of the largest cells a human body makes, and you could just about see it without a microscope.  [.73]
        b = Eggs are made <b>before birth</b>.
          say = And it is old. An ovary makes its eggs before birth. So the egg you came from began its life inside your grandmother.  [1.91]
        c = Where are they kept, and what do fifty years do to that place?
          say = This is the story of the place that keeps them. And of what fifty years do to it.
      `,
      on: {
        begin: [
          [0, 'show', 'egg', 1.6],
          [0, 'view', 'egg.small'],
          [2.48, 'move', 'egg_near', 6, 1],
        ],
        a: [
          [.66, 'view', 'egg.small', { spin: 4, ease: 'spin' }],
          [.66, 'sound', 'rise', 'egg.center', { dur: 5, gain: .4 }, 'the egg comes into light'],
          [2.62, 'label', 'egg.cell', 4.2, '<b>{lbl.egg}</b>', 'amb'],
          [6.15, 'view', 'egg.default'],
          [6.54, 'move', 'egg_cloud', 2.6, .5],
        ],
        b: [
          [-2.49, 'label', 'egg.zona', 3.6, '<b>{lbl.zona}</b>'],
          [-1.9, 'label', 'egg.corona', 3.2, '<b>{lbl.corona}</b>'],
          [-1.5, 'label', 'egg.polar', 2.6, '<b>{lbl.polar}</b>'],
          [-.1, 'view', 'egg.near'],
          [.5, 'view', 'egg.near', { spin: 1, ease: 'spin' }],
          [.6, 'move', 'egg_nest', 7.4, 3],
          [.8, 'move', 'egg_cloud', 3.4, .32],
          [.8, 'sound', 'rise', 'egg.center', { dur: 7, gain: .3 }, 'back through three rounds of light'],
        ],
        c: [
          [-1.84, 'view', 'egg.nest'],
          [.26, 'view', 'egg.nest', { spin: 4, ease: 'spin' }],
          [1.67, 'move', 'egg_far', 5.76, 1],
          [1.67, 'sound', 'whoosh', 'egg.center', { dur: 3, gain: .5 }, 'the egg grows small'],
        ],
        end: [
          [-2.87, 'show', 'organ', 1.8],
          [-2.37, 'move', 'place_go', 3.4, 1],
          [-.6, 'view', 'egg.far'],
        ],
      },
    },
    {
      key: 'store', name: 'The store', lead: 1.2, tail: 2.57,
      words: `
        h @ begin+.3 = The ovary
        a = An <b>ovary</b>, about 3.5 centimeters long. There is one on each side of the womb.
          say = Here it is. An ovary. It's shaped like an almond, and only a little longer than the top joint of your thumb. The tube that leads to the womb bends over it, and its soft fringe hangs there, like a sea anemone, waiting.  [.73]
        b = The outer layer, the <b>cortex</b>, holds the eggs, each in its own small sac: a <b>follicle</b>.
          say = Let's open it. The eggs are out here, just under the surface. Each one sleeps in a tiny sac of its own, called a follicle.  [.91]
        c = At birth 1 to 2 million. At puberty 300,000 to 500,000. At menopause, at about 51, around 1,000. Textbook figures: newer counts find fewer at birth, and people differ enormously.
          say = A newborn girl has something like one to two million of them. By puberty, there are three to five hundred thousand. And at about fifty-one, only around a thousand.  [.8]
        d = As far as we know, no new ones are made, and most fade away unused. How many are left cannot be measured directly; blood tests (AMH, FSH) and ultrasound are only indirect signs.
          say = As far as we know, no new ones are made, and most of them simply fade away over the years. And in a living person, nobody can count what is left. A blood test or a scan gives us a hint, and that's all.
      `,
      on: {
        begin: [
          [.2, 'view', 'organ.whole'],
        ],
        a: [
          [.4, 'hide', 'egg', 1.4],
          [.51, 'label', 'organ.cortex', 4.4, '<b>{lbl.ovary}</b>', 'amb'],
          [2.23, 'jump', 'egg_nest', 0],
          [2.23, 'jump', 'egg_cloud', 1],
          [5.61, 'label', 'organ.tube', 5, '<b>{lbl.tube}</b>'],
          [8.58, 'label', 'organ.fringe', 4.6, '<b>{lbl.fringe}</b>', 'mag'],
        ],
        b: [
          [-2.09, 'view', 'organ.whole', { spin: -14, ease: 'spin' }],
          [.13, 'move', 'organ_tube', 2.2, 0],
          [.41, 'move', 'organ_open', 3.4, 1],
          [.61, 'sound', 'whoosh', 'organ.center', { dur: 2.4, gain: .5 }, 'the front half lifts away'],
          [2.31, 'view', 'organ.default'],
          [3.33, 'label', 'organ.cortex', 5, '<b>{lbl.cortex}</b>'],
          [4.49, 'label', 'organ.resting', 5.4, '<b>{lbl.resting}</b>', 'amb'],
          [6.06, 'label', 'organ.follicle', 4.4, '<b>{lbl.follicle}</b>', 'amb'],
        ],
        c: [
          [-1.59, 'view', 'organ.default', { spin: 5, ease: 'spin' }],
          [1.15, 'view', 'organ.rim'],
          [3.63, 'move', 'organ_store', 2.6, .23],
          [3.63, 'sound', 'patter', 'organ.resting', { dur: 2.4, gain: .4 }, 'the store thins'],
          [6.81, 'move', 'organ_store', 2.8, .0007],
          [6.81, 'sound', 'patter', 'organ.resting', { dur: 2.6, gain: .35 }, 'and thins'],
        ],
        end: [
          [-1.75, 'view', 'organ.rim', { spin: -7, ease: 'spin' }],
        ],
      },
    },
    {
      key: 'month', name: 'One month', tail: 3.31,
      words: `
        h @ begin+.3 = One month
        a = Many follicles start to grow, and most of them die on the way. In most months <b>one</b> ripens, to about 2 centimeters.
          say = Some of them wake up and start to grow. It takes them the better part of a year, and most of them die on the way. But in most months, one gets through.  [.73]
        b = Inside: fluid, and the egg on a small hill of cells.
          say = Come inside. This hall is full of fluid. And over there, on a little hill of cells, sits the egg. Everything in here is looking after it.  [1.83]
        c = <b>Ovulation</b>: the wall opens, and the egg leaves.
          say = Now watch the wall. It gets thin. It opens. And the egg drifts out, in a cloud of its own cells, and the fringe takes it in.  [2.37]
        d = What stays turns into the yellow <b>corpus luteum</b>, which makes hormones for about two weeks, longer in a pregnancy.
          say = What stays behind isn't finished yet. It folds up, turns yellow, and for about two weeks makes the hormones that prepare the womb.  [1.1]
        e = It shrinks to a white scar, a <b>corpus albicans</b>. Many fade slowly, some stay for years.
          say = And in the end, it shrinks to a small white scar.  [.73]
        f = An egg let go, a scar left behind.
          say = So the ovary keeps a kind of diary. For every egg it lets go, it makes a mark. And a diary can be read.
      `,
      on: {
        begin: [
          [.2, 'move', 'organ_store', 2, .23],
        ],
        a: [
          [.6, 'view', 'organ.default'],
          [1.04, 'move', 'organ_ripe', 5.5, .55],
          [1.19, 'sound', 'grow', 'organ.ripe', { dur: 6, gain: .4 }, 'one follicle grows'],
          [2.57, 'view', 'organ.default', { spin: 3, ease: 'spin' }],
          [5.79, 'move', 'organ_ripe', 3.2, 1],
          [6.4, 'label', 'organ.ripe', 3.4, '<b>{lbl.ripe}</b>', 'amb'],
        ],
        b: [
          [-2.09, 'view', 'organ.ripe', { spin: 3 }],
          [-.37, 'show', 'room', 1.4],
          [-.17, 'view', 'organ.ripe'],
          [.43, 'sound', 'whoosh', 'room.center', { dur: 3, gain: .5 }, 'into the follicle'],
          [.73, 'move', 'room_in', 4, 1],
          [2.46, 'label', 'room.fluid', 3, '<b>{lbl.fluid}</b>'],
          [3.16, 'jump', 'organ_deep', 1],
          [3.55, 'hide', 'organ', .12],
          [3.83, 'view', 'room.in'],
          [4.06, 'label', 'room.egg', 4.4, '<b>{lbl.hill}</b>', 'amb'],
          [4.71, 'jump', 'organ_deep', 0],
          [5.52, 'view', 'room.in', { spin: 3, ease: 'spin' }],
        ],
        c: [
          [-3.19, 'view', 'room.hill'],
          [.13, 'view', 'room.hill', { spin: 5, ease: 'spin' }],
          [.13, 'view', 'room.hill2', { spin: 5 }],
          [.13, 'jump', 'room_turn', 1],
          [.46, 'move', 'room_thin', 2.3, 1],
          [.83, 'label', 'room.opening', 2, '<b>{lbl.wall}</b>'],
          [1.27, 'jump', 'organ_open', 0],
          [1.27, 'jump', 'organ_tube', 1],
          [2.06, 'show', 'organ', .16],
          [2.16, 'view', 'room.watch'],
          [2.41, 'move', 'room_tear', 2.4, 1],
          [2.46, 'sound', 'spark', 'room.opening', { gain: .3 }, 'the wall opens'],
          [2.76, 'move', 'room_go', 7.7, 1],
          [2.78, 'label', 'room.opening', 2.4, '<b>{lbl.opening}</b>', 'amb'],
          [3.06, 'move', 'room_out', 8.1, 1],
          [3.56, 'move', 'place_dim', 2.4, .8],
          [6.06, 'view', 'room.watch'],
          [6.06, 'view', 'room.taken'],
        ],
        d: [
          [-3.52, 'move', 'room_take', 4.7, 1],
          [-3.32, 'move', 'organ_ripe', 3.2, .35],
          [-1.12, 'view', 'room.taken'],
          [.78, 'move', 'place_dim', 2.6, 0],
          [1.57, 'hide', 'organ', .62],
          [1.57, 'hide', 'room', .62],
          [2.08, 'view', 'room.wound'],
          [2.12, 'show', 'mark', 1.2],
          [2.57, 'view', 'mark.near'],
          [3.08, 'move', 'mark_gold', 3, 1],
          [3.08, 'sound', 'grow', 'mark.body', { dur: 3, gain: .4 }, 'it folds up and turns yellow'],
          [4.62, 'label', 'mark.body', 3.6, '<b>{lbl.luteum}</b>', 'amb'],
        ],
        e: [
          [-2.11, 'view', 'mark.near', { spin: 6, ease: 'spin' }],
          [-.07, 'move', 'mark_white', 3.2, 1],
        ],
        f: [
          [-2.06, 'label', 'mark.scar', 3.2, '<b>{lbl.albicans}</b>'],
          [-1.66, 'view', 'mark.scar'],
          [.36, 'view', 'mark.scar', { spin: 2, ease: 'spin' }],
          [.46, 'move', 'mark_diary', 6.4, 1],
          [1.56, 'sound', 'pulse', 'mark.old', { gain: .3 }, 'the older scars come up in the low light'],
          [2.66, 'view', 'mark.read'],
          [3.06, 'label', 'mark.old', 3, '<b>{lbl.scars}</b>'],
        ],
        end: [
          [-2.11, 'move', 'mark_rise', 3, 1],
          [-2.01, 'view', 'mark.reads'],
        ],
      },
    },
    {
      key: 'people', name: '255 people', lead: 1.6, tail: 3.49,
      words: `
        h @ begin+.3 = {0} people
        a = One slice of ovary from each of <b>{0}</b> donors, aged <b>{1} to {2}</b>.
          say = But one diary isn't enough. Around you are two hundred fifty-five. Each light is one slice of ovary, from one person.  [.91]
        b = They had died, and their families agreed to give tissue to research (the GTEx project).
          say = All of them had died. And their families said yes, science may learn from this. Everything that comes next, we owe to them.  [2.28]
        c = From {0} to {1}, by age. At least {2} of the {3} were over 40. Slides drawn; how many stand at each age is the study's.
          say = They stand in order of age. The youngest were twenty, the oldest seventy.
      `,
      on: {
        begin: [
          [.2, 'view', 'people.diary'],
          [.59, 'show', 'people', .3],
          [.6, 'view', 'mark.diary', { ease: 'spin' }],
          [.79, 'move', 'people_on', 1.3, .1, 'the light from the ovary lights the first slide'],
          [.89, 'move', 'mark_rise', .2, 2, 'the light is handed over to the first slide\'s lamp'],
          [.9, 'hide', 'mark', 1.2],
          [1.2, 'view', 'people.diary', { ease: 'spin' }],
          [1.29, 'move', 'people_ring', 3, 1],
        ],
        a: [
          [0, 'sound', 'rush', 'people.center', { dur: 4, gain: .35 }, 'the lights run round the ring'],
          [1.89, 'move', 'people_on', 7, 1, 'the others catch from it, one from the next'],
          [3.6, 'view', 'people.ring'],
        ],
        b: [
          [-1.46, 'view', 'people.ring', { spin: 4, ease: 'spin' }],
          [-.96, 'move', 'people_walk', 3.3, -1, 'the ring turns under the low camera, so the page walks along it'],
          [2.48, 'view', 'people.arc'],
          [2.54, 'move', 'people_walk', 8.6, 1],
          [4.48, 'jump', 'place_go', 2],
        ],
        c: [
          [-.18, 'view', 'people.arc', { ease: 'spin' }],
          [.45, 'move', 'people_ages', 3, 1, 'a light runs from the youngest to the oldest and leaves the ages in the floor'],
          [1.01, 'move', 'people_walk', 2.4, 0],
          [2.46, 'view', 'people.whole'],
        ],
        end: [
          [-2.4, 'view', 'people.whole', { spin: 3, ease: 'spin' }],
          [-1.9, 'move', 'people_pick', 1.3, .5, 'the ring goes dark but for one slide, and it comes out to you'],
          [-.7, 'show', 'bench', .4],
          [-.5, 'view', 'bench.in'],
          [-.3, 'move', 'people_left', 1, 1, 'all of the ring goes but the one lamp'],
        ],
      },
    },
    {
      key: 'slice', name: 'A thin slice', lead: 1, tail: 2.41,
      words: `
        h @ begin+.3 = A thin slice
        a = The tissue is set in wax and cut into slices far thinner than a hair.
          say = How do you open a diary like that? You put the tissue in wax, and you cut. One slice, far thinner than a hair.  [1.47]
        b = Two dyes (<b>H&E</b>): one turns the cells' nuclei blue-violet, the other turns most of the rest pink.
          say = It has almost no color. So it gets a bath. Blue, for the nuclei of the cells. And pink, for almost everything else.  [1.47]
        c = Every page a cut through solid things. (A drawing, not a donor's slide.)
          say = And then you hold it up to the light. This is one page of the diary. It looks flat, but everything on it was solid once.  [1.46]
        d = tubes cut across
          say = These were blood vessels. This is a follicle, with its egg. This pale one is a scar. And the little ones, scattered about, are macrophages, the cells that tidy up.  [.37]
        e = <b>{0}</b> things marked by hand: {1} vessels, {2} macrophages, {3} corpora albicantia, {4} follicles.
          say = On pages like this one, people marked almost fifteen thousand things, by hand. Not to count them. To teach a computer to read.
        d2 = an egg in a ring of cells
        d3 = the scars
        d4 = cells that clear up
      `,
      on: {
        begin: [
          [.7, 'move', 'bench_in', 1.7, 1],
          [.7, 'move', 'people_left', .95, 2, 'it goes up into the bench\'s own'],
        ],
        a: [
          [.2, 'view', 'bench.default'],
          [.58, 'hide', 'people', .5],
          [2.22, 'view', 'bench.cut'],
          [2.62, 'label', 'bench.block', 3, '<b>{lbl.wax}</b>', 'amb'],
          [3.08, 'move', 'bench_cut', 4.4, 1],
          [3.48, 'sound', 'whoosh', 'bench.blade', { dur: .6, gain: .22, pitch: .9 }, 'one turn of the wheel, one slice'],
          [3.96, 'label', 'bench.blade', 2.6, '<b>{lbl.blade}</b>'],
          [4.58, 'sound', 'whoosh', 'bench.blade', { dur: .45, gain: .22, pitch: .87 }, 'one turn of the wheel, one slice'],
        ],
        b: [
          [-3.34, 'sound', 'whoosh', 'bench.blade', { dur: .45, gain: .22, pitch: .89 }, 'one turn of the wheel, one slice'],
          [-2.94, 'view', 'bench.cut', { spin: 5, ease: 'spin' }],
          [-2.52, 'sound', 'whoosh', 'bench.blade', { dur: .5, gain: .22, pitch: .86 }, 'one turn of the wheel, one slice'],
          [-2.15, 'label', 'bench.water', 2.2, '<b>{lbl.water}</b>', 'cyn'],
          [-1.6, 'move', 'bench_float', 2.2, 1],
          [-.87, 'view', 'bench.water'],
          [.27, 'view', 'bench.water', { spin: 2, ease: 'spin' }],
          [.65, 'move', 'bench_on', 1.75, 1],
          [2.6, 'view', 'bench.dye'],
          [2.8, 'move', 'bench_dye1', 2.1, 1],
          [2.98, 'sound', 'patter', 'bench.slide', { dur: 1.6, gain: .35 }, 'blue'],
          [4.83, 'sound', 'patter', 'bench.slide', { dur: 1.6, gain: .35, pitch: 1.2 }, 'pink'],
          [4.93, 'move', 'bench_dye2', 2.7, 1],
        ],
        c: [
          [-.04, 'view', 'bench.dye', { spin: 4, ease: 'spin' }],
          [.58, 'move', 'bench_up', 3, 1],
          [2.64, 'move', 'place_go', 2.4, 3],
          [3.38, 'view', 'bench.up'],
          [3.48, 'show', 'page', .5],
          [3.98, 'hide', 'bench', .5],
          [3.98, 'view', 'page.default'],
          [4.33, 'view', 'page.default', { ease: 'spin' }],
          [5.07, 'move', 'page_solid', 3, 1],
          [5.07, 'sound', 'grow', 'page.center', { dur: 3, gain: .4 }, 'the whole things grow out of the page'],
        ],
        d: [
          [-2.08, 'view', 'page.side'],
          [.09, 'move', 'page_kind_vessel', .9, 1],
          [.27, 'sound', 'ping', 'page.vessel', { gain: .25 }, 'named'],
          [.37, 'label', 'page.vessel', 1.78, '<b>{lbl.vessel}</b>', 'mag'],
          [1.16, 'view', 'page.side', { spin: -6, ease: 'spin' }],
          [1.9, 'move', 'page_kind_vessel', .8, 0],
          [1.9, 'move', 'page_kind_follicle', .9, 1],
          [2.05, 'sound', 'ping', 'page.follicle', { gain: .25 }, 'named'],
          [2.05, 'line', 'd2'],
          [2.15, 'label', 'page.follicle', 2.05, '<b>{lbl.follicle.egg}</b>', 'amb'],
          [3.3, 'view', 'page.default'],
          [3.8, 'move', 'page_mark', 3.2, 1, 'a small warm light runs over the scars; each it passes stays a little brighter'],
          [3.9, 'move', 'page_kind_albicans', .8, 1],
          [4, 'move', 'page_kind_follicle', .8, 0],
          [4.11, 'sound', 'ping', 'page.albicans', { gain: .25 }, 'named'],
          [4.11, 'line', 'd3'],
          [4.21, 'label', 'page.albicans', 1.52, '<b>{lbl.scar}</b>'],
          [5.62, 'sound', 'ping', 'page.macrophage', { gain: .25 }, 'named'],
          [5.62, 'line', 'd4'],
          [5.64, 'move', 'page_kind_macrophage', .8, 1],
          [5.72, 'label', 'page.macrophage', 3.75, '<b>{lbl.macro}</b>', 'grn'],
          [6.4, 'move', 'page_kind_albicans', 1.2, 0],
        ],
        e: [
          [-.82, 'move', 'page_solid', 1.7, 0],
          [-.82, 'move', 'page_kind_macrophage', .9, 0],
          [-.12, 'move', 'page_rings', 1.6, 1],
          [3.86, 'view', 'page.default', { spin: -5, ease: 'spin' }],
        ],
      },
    },
    {
      key: 'readers', name: 'Two readers', tail: 2.58,
      words: `
        h @ begin+.3 = Two readers
        a = Two ways to find the same things.
          say = In fact, there are two readers, and they could hardly be more different.
        b = First reader: small squares. <b>UNI2</b>, a large model trained on pictures of tissue, turns each square into a list of numbers.
          say = The first one cuts the page into little squares. Each square goes to a large model that has seen a great many pictures of tissue. It answers with a long list of numbers.  [1.1]
        c = A <b>random forest</b>: many small decision trees, one vote each. (Trees drawn as an illustration.)
          say = And the numbers go into a forest. Every tree asks one small question after another. Left or right. Left or right. Then every tree has one vote, and the most votes win.  [2]
        d = Second reader: <b>SegFormer</b>, which colors every point of the page.
          say = The second reader doesn't want squares. It paints. It looks at the small things and at the wide view together, and fills in each thing, right up to its edge.  [1.47]
        e = first reader {0} · second reader {1}
          say = And do they read well? Mostly, yes. Vessels, scars and follicles, they find most of them, and most of what they find is right. Only cysts, small sacs of fluid, are still hard. There, the paint and the marks made by hand hardly overlap.
        en @ e+5.32 = Scores run from 0 to 1. The two are measured differently (F1 and IoU), so compare down, not across.
      `,
      on: {
        begin: [
          [.5, 'view', 'page.default', { spin: -5 }],
        ],
        a: [
          [1.26, 'move', 'page_rings', 1.6, 0],
        ],
        b: [
          [.73, 'view', 'page.default', { ease: 'spin' }],
          [1.19, 'move', 'page_tiles', 2.4, 1],
          [1.38, 'sound', 'link', 'page.center', { gain: .4 }, 'the page breaks into squares'],
          [3.22, 'move', 'page_one', 2.2, 1],
          [3.41, 'view', 'page.one'],
          [4.89, 'label', 'page.square', 3.2, '<b>{lbl.square}</b>', 'amb'],
          [5.12, 'move', 'page_read', 4.6, 1, 'its points turn into figures, a ribbon once round it, and back'],
          [8.27, 'move', 'page_alone', 1.5, 1],
        ],
        c: [
          [-2.79, 'move', 'place_go', 2.8, 4],
          [-2.29, 'view', 'page.one', { ease: 'spin' }],
          [-2.27, 'show', 'grove', 1.8],
          [-2.25, 'view', 'grove.first'],
          [-2.19, 'hide', 'page', 1.5],
          [-2.19, 'move', 'grove_in', 2.4, 1],
          [-.19, 'move', 'grove_beads', 4.2, 1],
          [.31, 'view', 'grove.default'],
          [.51, 'label', 'grove.numbers', 2, '<b>{lbl.numbers}</b>', 'cyn'],
          [2.11, 'view', 'grove.default', { spin: 1, ease: 'spin' }],
          [2.61, 'label', 'grove.tree', 2.4, '<b>{lbl.tree}</b>'],
          [2.61, 'move', 'grove_path', 1.8, 1, 'the near trees, one at the height of your eyes: the first question'],
          [2.81, 'sound', 'patter', 'grove.tree', { dur: 4, gain: .3 }, 'the light goes along the branches'],
          [4.31, 'view', 'grove.way'],
          [5.17, 'move', 'grove_path', .46, 2, 'left'],
          [5.67, 'move', 'grove_path', .46, 3, 'or right'],
          [6.39, 'move', 'grove_path', .84, 4, 'left, and to the end'],
          [7.16, 'move', 'grove_climb', 1.6, 1, 'the whole wood answers at once'],
          [7.21, 'view', 'grove.end'],
          [7.56, 'sound', 'patter', 'grove.center', { dur: 2, gain: .4 }, 'all the others'],
          [7.56, 'move', 'grove_vote', 3.4, 1, 'every tree\'s one vote falls onto its heap; at 241.2 the biggest glows'],
          [8.31, 'view', 'grove.wide'],
          [9.31, 'label', 'grove.pool', 2, '<b>{lbl.votes}</b>', 'amb'],
        ],
        d: [
          [-3.83, 'sound', 'ping', 'grove.pool', { gain: .35 }, 'the votes are in'],
          [-3.33, 'view', 'grove.vote'],
          [-1.83, 'move', 'place_go', 2.2, 5],
          [-1.83, 'view', 'grove.vote', { ease: 'spin' }],
          [-1.73, 'move', 'grove_in', 1.6, 0],
          [-1.63, 'hide', 'grove', 1.5],
          [-1.23, 'show', 'page', 1.15],
          [-.32, 'move', 'page_votes', .2, 1],
          [-.08, 'view', 'grove.first'],
          [-.03, 'view', 'page.one'],
          [.02, 'move', 'page_alone', 1.3, 0],
          [.87, 'view', 'page.one', { ease: 'spin' }],
          [.97, 'move', 'page_one', 1.6, 0],
          [2.07, 'move', 'page_tiles', 1.8, 0],
          [2.17, 'move', 'page_votes', 1.8, 0],
          [2.63, 'sound', 'rise', 'page.center', { dur: 4, gain: .4 }, 'paint wells up'],
          [2.87, 'view', 'page.default'],
          [2.87, 'move', 'page_paint', 4.6, 1],
          [5.14, 'view', 'page.near'],
        ],
        e: [
          [1.38, 'view', 'page.near', { spin: 4, ease: 'spin' }],
          [2.62, 'move', 'page_kind_vessel', .5, 1],
          [2.62, 'ev', { on: 'panel', what: 'line', line: 'readers.e2' }],
          [3.31, 'move', 'page_kind_vessel', .5, 0],
          [3.31, 'move', 'page_kind_albicans', .5, 1],
          [3.31, 'ev', { on: 'panel', what: 'line', line: 'readers.e3' }],
          [3.59, 'view', 'page.default'],
          [4, 'move', 'page_kind_albicans', .5, 0],
          [4, 'move', 'page_kind_follicle', .5, 1],
          [4, 'ev', { on: 'panel', what: 'line', line: 'readers.e4' }],
          [5.25, 'move', 'page_kind_follicle', .5, 0],
          [8.41, 'jump', 'organ_open', 1],
          [8.41, 'jump', 'organ_tube', 0],
          [8.41, 'jump', 'organ_ripe', 0],
          [8.57, 'move', 'page_kind_cyst', .5, 1],
          [8.57, 'label', 'page.cyst', 5, '<b>{lbl.cyst}</b>', 'cyn'],
          [8.57, 'ev', { on: 'panel', what: 'line', line: 'readers.e5' }],
          [9.4, 'move', 'page_rings', 1.4, 1],
        ],
        end: [
          [-1.48, 'move', 'page_kind_cyst', .5, 0],
          [-1.4, 'move', 'page_rings', 1.2, 0],
          [-.5, 'hide', 'page', 1],
          [-.49, 'jump', 'people_pick', 0],
          [-.49, 'jump', 'people_left', 0],
          [-.49, 'jump', 'people_ages', 0],
          [-.49, 'jump', 'people_sort', 0],
          [-.47, 'show', 'people', 1.1],
          [-.39, 'view', 'page.default', { ease: 'spin' }],
        ],
      },
    },
    {
      key: 'years', name: 'Fifty years', lead: 1, tail: 2.77,
      words: `
        h @ begin+.3 = Fifty years
        a = Drawn after the study's lines. At every age these are <b>different donors</b>, not one ovary followed over time.
          say = Now let them read all the pages, and put them in order. You will see one ovary grow fifty years older. But remember, it is drawn from many people, different ones at every age.  [.54]
        b = <b>Follicles</b>: fewer with age, both readers agree. About {2}% of donors in their 60s have none left in their slice.
          say = Watch the follicles. They get fewer, and fewer. And among the donors in their sixties, about eight in ten have none left in their slice.  [1.09]
        c = <b>Scars</b> (corpora albicantia): more with age, both readers agree.
          say = The white scars gather. The diary fills up.  [1.83]
        d = <b>Blood vessels</b>: fewer with age, both readers agree.
          say = And there are fewer blood vessels.  [1.83]
        e = <b>Macrophages</b>: one reader sees no clear change, the other sees fewer.
          say = On all of that, the two readers agree. Only on the macrophages they don't. One sees no clear change, the other sees fewer. So that question stays open.
      `,
      on: {
        begin: [
          [0, 'jump', 'mark_diary', 0],
          [.31, 'move', 'people_sort', 2.7, 1, 'the slides are put in order'],
          [.61, 'view', 'people.order'],
        ],
        a: [
          [.01, 'move', 'people_ages', 1.7, 1],
          [.91, 'move', 'people_wave', .8, 0, 'the lamps go low before it'],
          [1.21, 'jump', 'place_go', 6],
          [1.71, 'move', 'people_wave', 2.1, 1, 'a light runs from the youngest to the oldest'],
          [3.11, 'view', 'people.order', { spin: 5, ease: 'spin' }],
          [3.61, 'move', 'people_give', 1.9, 1, 'one ovary, drawn from all of them'],
          [4.11, 'view', 'people.ring'],
          [4.61, 'hide', 'people', .9],
          [4.96, 'show', 'organ', .8],
          [5.31, 'view', 'organ.years'],
          [5.51, 'move', 'organ_number', .9, 1],
          [5.61, 'move', 'place_pale', 28, 1],
          [5.61, 'move', 'organ_years', 30, 1],
          [8.86, 'view', 'organ.years', { spin: -4, ease: 'spin' }],
        ],
        b: [
          [-.01, 'move', 'organ_kind_follicle', .8, 1],
          [.96, 'label', 'organ.follicle', 3.6, '<b>{lbl.follicles}</b>', 'amb'],
          [.96, 'sound', 'patter', 'organ.follicle', { dur: 5, gain: .3 }, 'fewer and fewer'],
          [5.49, 'view', 'organ.old', { spin: 2 }],
        ],
        c: [
          [-1.86, 'move', 'organ_kind_follicle', 1.6, 0],
          [-.46, 'move', 'organ_write', 5, 1, 'the light writes the scars, one after another'],
          [-.46, 'move', 'organ_kind_albicans', 3.4, 1],
          [.51, 'label', 'organ.scar', 3.4, '<b>{lbl.whites}</b>'],
          [.75, 'sound', 'pulse', 'organ.scar', { gain: .3 }, 'the scars gather'],
        ],
        d: [
          [-1, 'move', 'organ_kind_albicans', 1.6, .4],
          [-.1, 'move', 'organ_kind_vessel', 1.8, 1],
          [.42, 'label', 'organ.vessel', 3, '<b>{lbl.vessel}</b>', 'mag'],
        ],
        e: [
          [1.99, 'move', 'organ_kind_albicans', 1.2, 0],
          [1.99, 'move', 'organ_kind_vessel', 1.2, 0],
          [2.09, 'move', 'organ_kind_macrophage', 1.2, 1],
          [2.98, 'label', 'organ.medulla', 4.4, '<b>{lbl.macro}</b>', 'grn'],
          [5.79, 'move', 'organ_doubt', .9, 1],
          [7.39, 'move', 'organ_doubt', 1.4, .5],
        ],
        end: [
          [-2.13, 'move', 'organ_number', 1.2, 0],
          [-1.83, 'move', 'organ_kind_macrophage', 1.2, 0],
          [-1.33, 'view', 'organ.old', { spin: 9, ease: 'spin' }],
          [-.83, 'move', 'place_go', 2, 7],
          [-.4, 'hide', 'organ', .9],
        ],
      },
    },
    {
      key: 'next', name: 'Side by side', tail: 9.31,
      words: `
        h @ begin+.3 = Side by side
        a = So far: how many. Next: <b>who is next to whom</b>.
          say = So far, we have only counted. That's like counting the words in a diary.  [.18]
        b = A <b>neighbor network</b>: each thing joined to what lies close by. The study's next step, drawn here as an illustration.
          say = But words mean something because of the words around them. So join everything to its neighbors, and the page becomes a network.  [1.47]
        c = What surrounds the last follicles? What happens around a scar?
          say = Then we can ask new questions. What lies around the last follicles? What happens next to a scar?  [.56]
        d = The ovary ages earlier than most organs.
          say = The ovary grows old long before most of the body does. And it has written it all down. We are only just learning to read it.  [1.1]
        e = 
          say = And once, in an ovary like this one, the egg that became you left one small white scar.
        credits @ end-3.46 = {0} The living ovary: models drawn for this story, after the anatomy; no slide or picture of a donor is shown. Voice synthetic (Kokoro).
      `,
      on: {
        begin: [
          [.28, 'jump', 'organ_age', 70],
          [.3, 'view', 'organ.old', { spin: 10, ease: 'spin' }],
          [.42, 'show', 'page', 1.08],
        ],
        a: [
          [.2, 'view', 'page.default'],
        ],
        b: [
          [-1.26, 'jump', 'organ_age', 30],
          [1.56, 'view', 'page.default', { ease: 'spin' }],
          [2.53, 'move', 'page_net', 4.6, 1],
          [2.85, 'move', 'page_paint', 3, 0],
          [2.85, 'sound', 'link', 'page.net', { gain: .4 }, 'neighbors joined'],
          [4.41, 'move', 'page_up', 3.4, 1, 'the network comes off the page as threads'],
        ],
        c: [
          [-2.18, 'view', 'page.side', { spin: 14 }],
          [.77, 'view', 'page.side', { spin: 18, ease: 'spin' }],
          [2.06, 'move', 'page_kind_follicle', .5, 1],
          [2.5, 'view', 'page.near'],
          [3.75, 'move', 'page_kind_follicle', .5, 0],
          [3.75, 'move', 'page_kind_albicans', .5, 1],
        ],
        d: [
          [-1.49, 'jump', 'place_dim', .2],
          [-1.49, 'move', 'place_go', 1.9, 8],
          [-1.36, 'jump', 'organ_net', 1],
          [-1.17, 'move', 'page_kind_albicans', .5, 0],
          [-1.17, 'view', 'page.near', { spin: 5, ease: 'spin' }],
          [-.66, 'hide', 'page', .9],
          [.16, 'show', 'organ', 1.05],
          [.84, 'view', 'organ.dusk'],
          [1.21, 'move', 'organ_net', 2.4, 0],
          [3.71, 'move', 'organ_lamps', 5.6, 1],
          [4.31, 'move', 'place_dim', 1.8, 1],
          [5.71, 'view', 'organ.read'],
        ],
        e: [
          [.1, 'view', 'organ.read', { spin: 2, ease: 'spin' }],
          [.4, 'move', 'organ_one', 3.4, 1],
          [1.5, 'jump', 'egg_last', 1],
          [3.8, 'view', 'organ.last'],
          [3.99, 'sound', 'ping', 'organ.one', { gain: .25, pitch: .7 }, 'the one white scar'],
        ],
        end: [
          [-9.56, 'show', 'egg', .8],
          [-9.46, 'move', 'place_go', 4.6, 9],
          [-7.66, 'move', 'egg_far', 5.4, 0],
          [-7.66, 'sound', 'rise', 'egg.center', { dur: 5, gain: .4 }, 'a light comes out of the scar and opens into the egg'],
          [-7.26, 'view', 'organ.last', { spin: 5, ease: 'spin' }],
          [-4.16, 'view', 'egg.end'],
        ],
      },
    },
  ],
};
