// The living muscle, line by line: what the panel shows, what the voice says, and what moves while it does (how to write one: tools/story/README.md, "The script").
// After a change: node tools/story/score.mjs muscle --speak, then node packages/muscle/src/build.mjs. Written from timeline.json by --import: which line a movement hangs on
// was worked out from its time, so hang it elsewhere where it belongs elsewhere.
export default {
  pace: { lead: 1.4, after: .97, tail: 4.03, round: .5 },
  start: { arm_grip: 0, arm_lift: 0, arm_nerve: 0, arm_run: 0, cord_fire: 0, cord_run: 0, cord_unit: 0, cord_in: 0, cord_all: 0, gap_open: 0, gap_let: 0, gap_land: 0, gap_wave: 0, sarco_in: 0, sarco_near: 0, sarco_ca: 0, sarco_pull: 0, sarco_gold: 0, head_turns: 0, head_all: 0, heart_cells: 1, heart_ghost: 0, heart_cut: 0, heart_gold: 0, heart_home: 0, arm_heart: 0, arm_weak: 0, arm_sites: 0, arm_genes: 0, stack_one: 0, stack_two: 0, stack_all: 0, stack_turn: 0, stack_gold: 0, stack_seeds: 0, stack_walk: 0, stack_worn: 0, stack_mod: 0, stack_out: 0, stack_field: 0, stack_rope: 0, twin_open: 0, twin_pick: 0, twin_heart: 0, twin_shared: 0, twin_links: 0, twin_match: 0, twin_gold: 0, twin_part: 0, arm_ropes: 0, arm_give: 0, heart_rate: 62, rest: 'set' },
  chapters: [
    {
      key: 'title', name: 'Intro', lead: 3.2, tail: 5.58,
      words: `
        title @ begin+.6 = The living muscle
        lede @ begin+1.6 = What moves an arm, and what a heart has in common with it
        lift = One apple. <b>One second.</b>
          say = Pick up an apple. It takes you about a second.  [2.92]
        inside = A signal, a gap, and an engine built of <b>threads</b>.
          say = In that second, a signal runs down from your brain, leaves your spine, crosses a gap, and wakes up an engine that's made of threads. And you don't notice any of it.  [1.04]
        break = And what if one part breaks?
          say = This is the story of that one second. And of what we can learn when something in it breaks.
        credits @ end-5 = After <i>Muscle and heart</i>, from the work of Iker Núñez-Carpintero, Philipp Friedrich, Julia Guthrie and Jörg Menche. Arm: BodyParts3D, © The Database Center for Life Science, CC BY 4.0; its hand is after MakeHuman, its pose and its nerve are ours.
      `,
      on: {
        begin: [
          [0, 'view', 'arm.title', { nudge: [2, 1, .22] }],
          [2.3, 'move', 'arm_grip', 1.1, 1],
        ],
        lift: [
          [.45, 'move', 'arm_lift', 1.15, 1],
          [.45, 'sound', 'rise', 'arm.apple', { dur: 1 }, 'the apple is lifted'],
        ],
        inside: [
          [-3, 'move', 'arm_lift', 1.7, 0],
          [-1.6, 'sound', 'knock', 'arm.apple', { gain: .22 }, 'the apple is set down'],
          [-1, 'view', 'arm.title', { ease: 'spin' }],
          [-.5, 'move', 'arm_head', 1.3, 1, 'the head and its brain come out of the dark above the spine'],
          [-.3, 'move', 'arm_nerve', 1.6, 1],
          [.9, 'view', 'arm.mind'],
          [.9, 'move', 'arm_mind', 1.95, 1, 'the light gathers at the hand\'s place in the brain and runs down into the cord'],
          [2, 'view', 'arm.mind', { spin: 4, ease: 'spin' }],
          [2.8, 'move', 'arm_run', .7, .126, 'out of the spine'],
          [3.15, 'sound', 'pulse', 'arm.neck', { gain: .35 }],
          [3.45, 'view', 'arm.spine'],
          [3.5, 'move', 'arm_run', .55, .36, 'behind the collar bone'],
          [3.7, 'move', 'arm_head', 1.1, 0],
          [3.9, 'move', 'arm_gap', .55, 1, 'a loupe beside the biceps: the gap'],
          [4.05, 'move', 'arm_run', .7, .9, 'into the biceps'],
          [4.45, 'move', 'arm_gap', 1.05, 2, 'the light crosses it'],
          [4.8, 'view', 'arm.cross'],
          [5.05, 'move', 'arm_engine', .55, 1, 'a second one: the threads'],
          [5.2, 'move', 'arm_wake', 2.6, 1],
          [5.6, 'move', 'arm_engine', 1.6, 2, 'they pull'],
          [6.6, 'view', 'arm.cross', { spin: -3, ease: 'spin' }],
          [7.1, 'move', 'arm_gap', .6, 3],
          [7.3, 'move', 'arm_engine', .6, 3],
          [7.3, 'move', 'arm_nerve', 1.6, .25],
          [7.4, 'move', 'arm_lift', 1.3, 1],
          [7.4, 'sound', 'rise', 'arm.apple', { dur: 1 }, 'the muscle lifts'],
          [8.2, 'view', 'arm.calm'],
        ],
        break: [
          [.4, 'move', 'arm_nerve', 1.2, 1],
          [.8, 'move', 'arm_run', 2.6, 1.5, { from: 1 }],
          [2.6, 'view', 'arm.calm', { spin: -10, ease: 'spin' }],
          [2.9, 'move', 'arm_stop', .6, 1],
          [3, 'sound', 'knock', 'arm.neck', { gain: .2 }, 'the signal breaks off'],
          [3.1, 'move', 'arm_lift', 1.8, 0],
        ],
        end: [
          [-5.4, 'move', 'arm_run', .3, 2],
          [-3.2, 'move', 'arm_cut', 2.5, 1],
          [-2.9, 'view', 'arm.neck'],
          [-1, 'show', 'cord', 1.1],
          [-.4, 'hide', 'arm', 1.1],
          [-.3, 'line', 'signal.title'],
        ],
      },
    },
    {
      key: 'signal', name: 'Signal', tail: 3.36,
      words: `
        title = The signal
        slice = A slice of <b>spinal cord</b>, from the neck, much enlarged.
          say = Your brain gives the order. But the nerve that does the lifting starts here, in your neck. This is a slice of your spinal cord. The real one is about as wide as your little finger.
        cell = <b>Motor neurons:</b> the nerve cells that move your muscles.
          say = These big cells are motor neurons. They're what moves you. And this one has just fired.  [1.37]
        run = Wrapped in <b>myelin</b>, the signal leaps from gap to gap: about <b>{0} metres a second</b>.
          say = Its signal runs down one long fibre, out of the spine and along your arm. The fibre is wrapped up like a cable, and the signal leaps from one gap in the wrapping to the next. Sixty metres in a second.  [5.33]
        unit = One motor neuron and all its fibres: a <b>motor unit</b>. Estimates for the biceps run from {0} to {1} fibres.
          say = At the far end, the fibre branches. And every branch finds a muscle fibre of its own. One nerve cell, and hundreds of muscle fibres, scattered through one part of your biceps.
        credits @ unit+6.2 = Cord outline: Human Reference Atlas (CC BY 4.0). Arm outline: BodyParts3D, © The Database Center for Life Science (CC BY 4.0). Cells, cable and muscle drawn after micrographs, enlarged by different amounts, and slowed down. Fibres of a motor unit: Piasecki et al. (2016), drawn thicker and fewer, in a patch about a centimetre wide; speed of the nerve: Trojaborg (1976).
      `,
      on: {
        begin: [
          [.2, 'view', 'cord.slice'],
        ],
        slice: [
          [4.6, 'move', 'arm_wake', .2, 0, 'out of sight: the biceps is dark again for the weak arm'],
          [4.8, 'view', 'cord.slice', { spin: 13, ease: 'spin' }],
          [5, 'move', 'cord_slice', 1.7, 1, '"This is a slice": it lifts off the cord it was cut from'],
          [6.8, 'move', 'cord_tip', 1.3, 1, '"as wide as your little finger": one beside it, on the same scale'],
          [7.5, 'view', 'cord.finger'],
        ],
        cell: [
          [-1.1, 'view', 'cord.finger', { spin: -5, ease: 'spin' }],
          [-.9, 'move', 'cord_in', 4.3, 1],
          [-.8, 'move', 'cord_tip', .9, 0],
          [3.2, 'view', 'cord.cells'],
        ],
        run: [
          [-2.5, 'move', 'cord_fire', 1.2, 1],
          [-2.5, 'sound', 'spark', 'cord.cell', 'one neuron fires'],
          [.4, 'view', 'cord.cells', { spin: 4, ease: 'spin' }],
          [.4, 'move', 'cord_run', 17.1, 1],
          [.6, 'sound', 'pulse', 'cord.cable', { gain: .3 }, 'along the cable'],
          [3.2, 'view', 'cord.cable'],
        ],
        unit: [
          [-3.4, 'view', 'cord.cable', { spin: -6, ease: 'spin' }],
          [.5, 'move', 'cord_unit', 4.9, 1],
          [1, 'view', 'cord.muscle'],
          [1.2, 'sound', 'patter', 'cord.muscle', { dur: 2.6 }, 'its fibres light, one by one'],
          [5.4, 'view', 'cord.muscle', { spin: -5, ease: 'spin' }],
          [5.6, 'move', 'cord_wide', 2.6, 1],
          [7.5, 'move', 'cord_beat', 3.6, 3],
          [8, 'view', 'cord.section'],
        ],
        end: [
          [-3.5, 'view', 'cord.section', { spin: -4, ease: 'spin' }],
          [-3.3, 'move', 'cord_end', 1.5, 1],
          [-3.3, 'show', 'gap', 1.5, 'with cord_end: the cut on the light, both at .5 in the same moment'],
          [-2.4, 'view', 'cord.end'],
          [-1.9, 'hide', 'cord', 1.1],
          [-.3, 'line', 'gap.title'],
        ],
      },
    },
    {
      key: 'gap', name: 'Gap',
      words: `
        title = The gap
        where = The <b>neuromuscular junction</b>: nerve above, muscle below.
          say = This is where one branch ends. The nerve is above, the muscle is below. And between the two there's a gap, about a thousand times thinner than a hair.  [2.44]
        cross = <b>{0} to {1}</b> bubbles open for one signal. Each holds about {2} molecules of messenger, <b>acetylcholine</b>.
          say = The signal can't leap across this one. So the nerve sends a messenger. A couple of dozen tiny bubbles open, and what was inside them drifts over to the other side.  [3.83]
        land = Channels open on the muscle's folds, and a new signal runs along the fibre.
          say = And there, it opens the muscle's own channels. A new signal is on its way.
        credits @ land+1.5 = Drawn after electron micrographs of human junctions, much enlarged and slowed down, with far fewer molecules than in life and the open channel drawn wider than measured; numbers: Slater, International Journal of Molecular Sciences (2017). Receptor: PDB 10VS, 10VW.
      `,
      on: {
        begin: [
          [1, 'view', 'gap.ending'],
        ],
        where: [
          [.2, 'move', 'gap_open', 3.9, 1],
          [4.3, 'view', 'gap.cut'],
          [5.5, 'move', 'gap_cleft', 1, 1, 'the gap lights up'],
        ],
        cross: [
          [-1.6, 'move', 'gap_cleft', 1.6, .25],
          [-1, 'view', 'gap.edge'],
          [-.1, 'move', 'gap_sig', 3, 1, 'the nerve\'s light comes down and stops at its edge'],
          [1.8, 'view', 'gap.edge2'],
          [2.2, 'move', 'gap_near', 2.5, 1],
          [4.1, 'move', 'gap_let', 8.6, 1],
          [4.7, 'view', 'gap.close'],
          [6, 'sound', 'patter', 'gap.cleft', { dur: 1.2, pitch: 1.3 }, 'bubbles open'],
          [7.8, 'view', 'gap.close2'],
        ],
        land: [
          [-2.6, 'view', 'gap.spill'],
          [-2.3, 'move', 'gap_near', 2.4, 2],
          [-.1, 'move', 'gap_land', 3, 1, 'two land, the channel opens; then the others'],
          [.1, 'view', 'gap.channel'],
          [2.8, 'view', 'gap.channel2'],
          [2.8, 'move', 'gap_near', 1.9, 0],
          [3.7, 'move', 'gap_open', 1.6, 0],
        ],
        end: [
          [-3.8, 'move', 'gap_wave', 4, 1, 'a new signal, along the fibre both ways'],
          [-3.8, 'sound', 'pulse', 'gap.fibre', { gain: .35 }, 'a new signal'],
          [-3.5, 'view', 'gap.away'],
          [-2.7, 'move', 'gap_go', 2.4, 1, 'we go along with it'],
          [-1.4, 'view', 'gap.along'],
          [-.9, 'show', 'sarco', 1.1],
          [-.3, 'line', 'engine.title'],
          [-.3, 'hide', 'gap', 1.1],
        ],
      },
    },
    {
      key: 'engine', name: 'Engine',
      words: `
        title = The engine
        ropes = A muscle fibre is packed with striped strands: <b>myofibrils</b>.
          say = Let's go in. A muscle fibre is full of ropes. And every single one is striped.  [3]
        stripe = One repeat of the stripes is a <b>sarcomere</b>: thick threads of myosin, thin threads of actin.
          say = The stripes repeat. And every repeat is an engine. There are thick threads in the middle, and thin threads reaching in from both ends.  [.44]
        slide = <b>Calcium</b> is the switch. Then the threads <b>slide</b>; none of them gets shorter.
          say = Now the signal arrives, and it sets calcium free. That's the switch. Watch the threads. Not one of them gets any shorter. They slide past each other, and the two ends come closer.  [4.09]
        titin = <b>Titin</b>, the largest protein in your body: a spring.
          say = And do you see the golden one? That's titin, the largest protein in your body. It's a spring. Keep an eye on it. We'll meet it again.  [2.78]
        head = The motor, a <b>myosin head</b>: it grips, swings, lets go, and reaches.
          say = And this is what does the pulling. It grips. It swings. It lets go, and it reaches for the next hold.  [4.48]
        many = One swing: 5 to 10 millionths of a millimetre.
          say = One swing moves the thread by a few millionths of a millimetre. That's next to nothing. But just one fibre in your arm has more of these little motors than the Milky Way has stars.
        credits @ many+6.6 = Cut end of the fibre: electron microscopy of a mouse muscle, OpenOrganelle (jrc_mus-skel-muscle-1), HHMI Janelia, CC BY 4.0, tinted and cut out; the rest drawn after it. Molecules: PDB 6KN8, 8ACT, 8EFE, 8EFH, 8EFI, 8G4L, 9YKN, 37PY; how the head reaches before it grips is posed. Slowed down. The dark lanes among the lights are only for the look.
      `,
      on: {
        begin: [
          [.3, 'view', 'sarco.fibre'],
          [1, 'view', 'sarco.fibre'],
          [1.2, 'move', 'sarco_in', 3.4, 1],
          [1.3, 'sound', 'whoosh', 'sarco.fibre', { dur: 3, pitch: .8 }, 'into the fibre'],
        ],
        ropes: [
          [2.7, 'view', 'sarco.fibril'],
          [3, 'move', 'sarco_sweep', 2, 1, 'every single one is striped: a light runs along them'],
        ],
        stripe: [
          [-2.4, 'view', 'sarco.bundle'],
          [-2.4, 'move', 'sarco_in', 2.5, 1.5],
          [-1.2, 'view', 'sarco.strand'],
          [.1, 'view', 'sarco.rope'],
          [.2, 'move', 'sarco_beat', 1.5, 3, 'the stripes repeat: one, two, three'],
          [1.1, 'view', 'sarco.rope'],
          [1.4, 'move', 'sarco_in', 2, 2],
          [2.3, 'move', 'sarco_disc', .8, 1, 'an engine: its two end discs'],
          [3.4, 'view', 'sarco.stripe'],
          [3.4, 'move', 'sarco_thick', .7, 1, 'thick threads in the middle'],
          [4.9, 'move', 'sarco_thin', 1.5, 1, 'thin threads reach in from both ends'],
        ],
        slide: [
          [-.2, 'view', 'sarco.stripe2'],
          [.1, 'move', 'sarco_sig', 1.7, 1, 'the signal runs in'],
          [1.6, 'sound', 'patter', 'sarco.lattice', { dur: 1.4, pitch: 1.5 }, 'calcium is set free'],
          [1.6, 'move', 'sarco_ca', 2.4, 1],
          [4.3, 'move', 'sarco_hero', .9, 1, 'watch the threads: one thick, two thin'],
          [5.4, 'view', 'sarco.threads'],
          [5.4, 'move', 'sarco_rest', 1.1, .5, 'how long each of them is'],
          [6.6, 'move', 'sarco_rest', .7, 1, 'where the two ends stand'],
          [7.2, 'move', 'sarco_pull', 2.9, 1, 'they slide past each other'],
        ],
        titin: [
          [-3.9, 'move', 'sarco_ca', 1.4, 0],
          [-3.7, 'move', 'sarco_pull', 2.4, 0],
          [-2.1, 'view', 'sarco.threads'],
          [-1, 'move', 'sarco_rest', .9, 0],
          [.1, 'move', 'sarco_gold', 1.2, 1],
          [.3, 'sound', 'ping', 'sarco.titin', { gain: .3 }, 'the golden spring'],
          [.6, 'view', 'sarco.titin'],
          [1.1, 'move', 'sarco_ca', 1.4, 1],
          [2.1, 'move', 'sarco_pull', 2.1, 1],
          [4.4, 'move', 'sarco_pull', 1.7, 0, 'it\'s a spring'],
          [5.9, 'view', 'sarco.titin2'],
          [6.5, 'move', 'sarco_pull', 1.6, .6],
        ],
        head: [
          [-3.5, 'view', 'sarco.titin2'],
          [-3.4, 'move', 'sarco_near', 2.6, 1],
          [-.9, 'show', 'head', 1.1],
          [-.9, 'move', 'head_turns', .1, .86, { from: .86, note: 'reaching, not yet there' }],
          [-.8, 'view', 'sarco.thread'],
          [-.3, 'view', 'head.meet'],
          [-.3, 'hide', 'sarco', 1.1],
          [-.2, 'move', 'sarco_gold', .8, 0, 'out of sight'],
          [1, 'view', 'head.hero'],
          [1.2, 'move', 'head_turns', .85, 1, 'it grips, and holds on'],
          [2.1, 'move', 'head_mark', .5, .4, 'a tick over the protein beside it'],
          [2.15, 'move', 'head_turns', .5, 1.25],
          [2.65, 'move', 'head_turns', .6, 1.42, 'it swings'],
          [3.25, 'move', 'head_turns', .6, 1.55, 'the fuel docks'],
          [3.85, 'move', 'head_turns', .5, 1.67, 'it lets go'],
          [4.55, 'move', 'head_turns', 1.2, 2, 'it reaches for the next hold'],
        ],
        many: [
          [-5.1, 'view', 'head.hero', { spin: -4, ease: 'spin' }],
          [-4.8, 'move', 'head_turns', 3.3, 3, 'the whole turn, in one flow'],
          [-1.6, 'view', 'head.swing'],
          [-1, 'move', 'head_turns', 1.2, 3.25],
          [-.6, 'move', 'head_mark', .9, 1, 'where the thread stands'],
          [.3, 'view', 'head.step'],
          [.6, 'move', 'head_turns', 1, 3.45, 'the third swing, measured'],
          [3.4, 'view', 'head.step', { spin: -4, ease: 'spin', nudge: [0, 0, .12] }],
          [3.6, 'move', 'head_turns', 8.7, 5.4],
          [3.6, 'move', 'head_mark', .6, 0],
          [3.6, 'move', 'head_all', 1.8, 1, 'the others beside it'],
          [4.2, 'move', 'head_far', 5.9, 1, 'back, and back, until each is a point of light'],
          [5.2, 'view', 'head.many'],
        ],
        end: [
          [-3.8, 'view', 'head.stars'],
          [-1.5, 'hide', 'head', .7],
          [-1, 'view', 'head.stars', { spin: 6, ease: 'spin' }],
          [-.9, 'show', 'heart', 1.1],
          [-.3, 'line', 'heart.title'],
        ],
      },
    },
    {
      key: 'heart', name: 'Heart', tail: 3.86,
      words: `
        title = The other muscle
        cells = Heart muscle: short, <b>branching</b> cells, joined end to end.
          say = The same kind of engine is at work somewhere else. These cells are shorter. They branch, and they hold on to each other.  [2.08]
        whole = About <b>{0}</b> beats a day.
          say = And they never get a night off. This is a heart. Yours will beat about a hundred thousand times today.  [3.63]
        open = The walls thicken, the base comes down, and the whole heart <b>twists</b>.
          say = Let's look inside. From the outside, it gets only a little smaller. But the walls thicken, the top comes down, and it wrings itself out, like a wet cloth.  [3.78]
        same = The same kind of threads, the same kind of motor, and the same <b>titin</b>.
          say = The same kind of threads. The same kind of motor. And the same golden spring. So if one of these parts breaks, what gets weak? Your arm? Or your heart?
        credits @ same+4.8 = Shape: a healthy heart from one CT scan, Rodero et al. (2021), CC BY 4.0. Front arteries after BodyParts3D, CC BY 4.0. Other vessels, valves, fat and cells are drawn. Its beat is worked out after published measurements, not recorded; here it is slowed down, with twice the twist. The two round windows enlarge as much as they say.
      `,
      on: {
        begin: [
          [.3, 'view', 'heart.cells'],
          [1.3, 'move', 'heart_life', 1.6, 1],
        ],
        cells: [
          [.2, 'move', 'heart_cells', 2.4, .915],
          [.3, 'view', 'heart.net'],
          [2.2, 'view', 'heart.net', { spin: 5, ease: 'spin' }],
          [2.7, 'move', 'heart_tell', .5, 1],
          [4.1, 'move', 'heart_tell', .4, 2],
          [4.9, 'move', 'heart_tell', .5, 3],
        ],
        whole: [
          [-2.4, 'move', 'heart_tell', .6, 4],
          [-2.2, 'move', 'heart_cells', 4.3, 0],
          [-2.1, 'view', 'heart.wall'],
          [-2, 'sound', 'whoosh', 'heart.heart', { dur: 3.6, pitch: .7 }, 'out of the wall, up its steps'],
          [.7, 'view', 'heart.heart'],
          [3.4, 'view', 'heart.heart', { spin: 8, ease: 'spin' }],
        ],
        open: [
          [.1, 'view', 'heart.open'],
          [.2, 'move', 'heart_cut', 1.9, 1],
          [.3, 'move', 'heart_slow', 13.6, 1],
          [1.5, 'move', 'heart_ghost', .8, 1],
          [2.5, 'view', 'heart.open', { spin: -2, ease: 'spin' }],
          [4.1, 'move', 'heart_ghost', .6, 2],
          [6.1, 'move', 'heart_ghost', .45, 0],
          [6.2, 'view', 'heart.twist'],
          [6.3, 'move', 'heart_wring', 1.1, 1],
          [6.4, 'move', 'heart_cut', 1.05, 0],
        ],
        same: [
          [-4.8, 'view', 'heart.twist', { spin: 9, ease: 'spin' }],
          [-1.1, 'move', 'heart_in', 1.7, 1],
          [-1.1, 'move', 'heart_wring', 1.2, 0],
          [-1.1, 'view', 'heart.lens'],
          [-.7, 'move', 'heart_window', 2, 1],
          [1.6, 'move', 'heart_motor', .8, 1],
          [1.8, 'view', 'heart.lens', { spin: 4, ease: 'spin' }],
          [2.8, 'move', 'heart_gold', 1, 1],
          [4.6, 'move', 'heart_window', 1.4, 0],
          [5.1, 'move', 'heart_in', 1.5, 0],
          [5.2, 'move', 'heart_home', 1.8, .65],
          [5.8, 'view', 'heart.home'],
          [6, 'move', 'arm_grip', .2, 0],
          [6, 'move', 'arm_nerve', .2, 0],
          [6, 'move', 'arm_stop', .2, 0],
          [6, 'move', 'arm_cut', .2, 0],
          [6, 'move', 'arm_run', .2, 0],
          [6.5, 'show', 'arm', .9],
        ],
        end: [
          [-2.8, 'move', 'heart_gold', .9, 0],
          [-2.7, 'move', 'heart_home', 1.7, 1],
          [-.9, 'move', 'arm_heart', .2, 1],
          [-.8, 'hide', 'heart', .9],
          [-.3, 'line', 'breaks.title'],
          [-.1, 'view', 'arm.default'],
        ],
      },
    },
    {
      key: 'breaks', name: 'Broken', tail: 5.43,
      words: `
        title = When something breaks
        weak = The arm is weak. But why?
          say = Here's that apple again. But this time, the arm can't lift it. And from the outside, you can't see why.  [3.08]
        s0 = " known genes: the nerve cell"
        s1 = " the nerve"
        s2 = " the gap"
        s3 = " the muscle"
        s4 = " the heart muscle"
        where = A gene can count in more than one place.
          say = It could be the nerve cell. It could be its long fibre, or the wrapping around it. It could be the gap. Or it could be the muscle itself, in the arm, or in the heart.  [3.36]
        many = <b>{0} known genes</b> in this map, in {1} groups of rare diseases.
          say = For some people, one of these parts fails, from the start or later in life, and often it comes down to a single gene. We know of more than six hundred genes where that can happen.  [2.54]
        reason = A form of a disease with its own mechanism: an <b>endotype</b>.
          say = Now, if two people are weak for the same reason, the same medicine might help both of them. A form of a disease with a reason of its own is called an endotype. But how do you find the reasons, in a list of six hundred genes?
        credits @ reason+10.4 = Gene Table of Neuromuscular Disorders (2024), small groups joined to their closest, each given one main place. A light is a gene.
      `,
      on: {
        weak: [
          [0, 'move', 'arm_grip', 1.1, 1],
          [.5, 'view', 'arm.weak'],
          [1.2, 'move', 'arm_weak', 7, 1, 'it tries, shakes and sinks back; once more, weaker (sets/arm.js: update)'],
          [5, 'sound', 'knock', 'arm.apple', { gain: .3 }, 'the apple is back on its dish'],
        ],
        where: [
          [-2, 'sound', 'knock', 'arm.apple', { gain: .18 }, 'and again'],
          [-1.5, 'view', 'arm.weak', { ease: 'spin', nudge: [0, 0, -.06] }],
          [-.4, 'move', 'arm_nerve', 1.4, 1],
          [-.4, 'show', 'places', .3],
          [.2, 'move', 'places_in', 1.1, 1],
          [.2, 'move', 'places_front', 1.1, 1],
          [.3, 'move', 'arm_sites', .8, 1],
          [.3, 'line', 's0'],
          [.3, 'sound', 'pulse', 'places.place0', { gain: .25, pitch: 1 }, 'a place where it can break'],
          [.6, 'view', 'places.wide'],
          [1.8, 'move', 'places_in', 1.1, 2],
          [1.8, 'move', 'places_front', 1.1, 2],
          [2, 'move', 'arm_sites', .8, 2],
          [2, 'line', 's1'],
          [2, 'sound', 'pulse', 'places.place1', { gain: .25, pitch: .9 }, 'a place where it can break'],
          [2.5, 'move', 'places_word', 2, 1],
          [4.5, 'move', 'places_in', 1.1, 3],
          [4.5, 'move', 'places_front', 1.1, 3],
          [4.7, 'move', 'arm_sites', .8, 3],
          [4.7, 'line', 's2'],
          [4.7, 'sound', 'pulse', 'places.place2', { gain: .25, pitch: .9 }, 'a place where it can break'],
          [6, 'move', 'places_in', 1.1, 4],
          [6, 'move', 'places_front', 1.1, 4],
          [6.2, 'move', 'arm_sites', .8, 4],
          [6.2, 'line', 's3'],
          [6.2, 'sound', 'pulse', 'places.place3', { gain: .25, pitch: .8 }, 'a place where it can break'],
          [8.1, 'move', 'places_in', 1.2, 5],
          [8.1, 'move', 'places_front', 1.2, 5],
        ],
        many: [
          [-4.6, 'move', 'arm_sites', .8, 5],
          [-4.6, 'line', 's4'],
          [-4.6, 'sound', 'pulse', 'places.place4', { gain: .25, pitch: .8 }, 'a place where it can break'],
          [-2.5, 'move', 'places_front', 1.4, 6],
          [.2, 'move', 'places_fail', 2.8, 1],
          [1.3, 'sound', 'spark', 'places.place3', { gain: .16, pitch: .6 }, 'a gene goes out, its engine stops'],
          [3.7, 'move', 'places_fail', 2.8, 2],
          [4.9, 'sound', 'spark', 'places.place1', { gain: .2, pitch: .6 }, 'a gene goes out, its fibre stops'],
          [6.8, 'move', 'places_many', 3, 1],
          [6.9, 'sound', 'patter', 'places.place2', { dur: 3, gain: .3 }, 'the genes come out round their places'],
        ],
        reason: [
          [-.7, 'view', 'places.wide', { spin: -5, ease: 'spin' }],
          [-.7, 'jump', 'arm_weak', 0],
          [-.7, 'move', 'places_two', 2.4, 1],
          [.3, 'move', 'arm_weak', 3, 1],
          [1.4, 'view', 'places.two'],
          [1.6, 'move', 'places_same', 1.3, 1],
          [2.8, 'move', 'places_cure', 3.5, 1],
          [4, 'sound', 'ping', 'places.place2', { gain: .22, pitch: .9 }, 'the medicine reaches the gap'],
          [6.2, 'view', 'places.two', { spin: 3, ease: 'spin' }],
          [6.3, 'move', 'places_own', 2.3, 1],
          [9, 'view', 'places.two', { ease: 'spin', nudge: [0, 0, -.18, -.02, .04, 0] }],
          [9.2, 'move', 'places_lost', 3.4, 1],
        ],
        end: [
          [-4.6, 'view', 'places.two'],
          [-3.4, 'move', 'arm_genes', 3.2, 1],
          [-3.4, 'sound', 'rise', 'arm.biceps', { dur: 3 }, 'the genes lift off'],
          [-3.2, 'view', 'arm.genes'],
          [-1, 'show', 'stack', 1.1],
          [-.3, 'line', 'layers.title'],
          [-.2, 'hide', 'arm', 1],
          [-.2, 'hide', 'places', 1],
        ],
      },
    },
    {
      key: 'layers', name: 'Layers',
      words: `
        title = Seventy-one questions
        one = Each light is a <b>gene</b>. A line: two proteins that can bind, both found in <b>skeletal muscle</b>.
          say = Every light is a gene now. And we can ask: which of them work together? Here are the pairs whose proteins can hold on to each other, and are both found in muscle.  [2.18]
        two = The same genes in the same places, in the <b>heart</b>. {0} lines are in both, {1} only here, not counting links found in nearly every tissue.
          say = Now ask again, in the heart. The genes stay where they are. But some of the lines have changed.  [2.98]
        all = <b>{0} layers</b> in the authors' network: proteins that bind, genes switched on together, shared symptoms, pathways, drug targets.
          say = And you can go on asking. In the brain. In the kidney. Which genes are switched on together? Which ones cause the same symptoms? Seventy-one questions.  [1.08]
        fibre = One thread for each gene, through every layer. {0} genes.
          say = Put them all in a row, and draw one thread through every copy of a gene. It's only our way of drawing it. But doesn't it look a bit like a muscle?  [6.07]
        titin = <b>TTN</b>, the gene for titin.
          say = And there it is, our golden thread. Titin.
        credits @ titin-.5 = {0} of the {1} layers have their links in this copy; the others are bare rings. Links found in nearly every tissue have a layer of their own. Proteins: Kotlyar et al. (IID). Switched on together: GTEx. Symptoms: HPO, MPO. Pathways: Reactome. Drug targets: NeDRex.
      `,
      on: {
        begin: [
          [.2, 'view', 'stack.one'],
          [.4, 'move', 'stack_lay', 3.2, 1],
        ],
        one: [
          [2.8, 'view', 'stack.low'],
          [4.5, 'move', 'stack_one', 3.4, 1],
          [4.5, 'sound', 'grow', 'stack.one', { dur: 3.4 }, 'the links of the muscle'],
        ],
        two: [
          [-.8, 'view', 'stack.low', { ease: 'spin', nudge: [12, 0, 0] }],
          [-.2, 'move', 'stack_two', 2.4, .5],
          [.1, 'sound', 'whoosh', 'stack.heart', { dur: 2, pitch: .9, gain: .6 }, 'the heart comes down over it'],
          [2.2, 'view', 'stack.two'],
          [3, 'move', 'stack_two', .7, .6],
          [3.8, 'move', 'stack_two', 1.4, .78],
          [3.9, 'sound', 'whoosh', 'stack.heart', { dur: 1, pitch: 1.4, gain: .45 }, 'the lines the heart has not flare and go'],
        ],
        all: [
          [-3.8, 'move', 'stack_two', 1.9, 1],
          [-3.8, 'sound', 'grow', 'stack.heart', { dur: 1.8 }, 'the lines only the heart has'],
          [-3.2, 'view', 'stack.two', { nudge: [-4, 0, 0] }],
          [-.2, 'view', 'stack.two', { nudge: [-9, -1, -.35, 0, .05, 0] }],
          [1.6, 'move', 'stack_more', 1, 1],
          [1.6, 'sound', 'whoosh', 'stack.brain', { dur: 1.2, pitch: 1, gain: .5 }, 'the brain'],
          [2, 'view', 'stack.floor2'],
          [2.6, 'move', 'stack_more', .9, 2],
          [2.6, 'sound', 'whoosh', 'stack.kidney', { dur: 1.2, pitch: 1.1, gain: .5 }, 'the kidney'],
          [3.2, 'view', 'stack.floor3'],
          [4.1, 'move', 'stack_more', 1, 3],
          [4.1, 'sound', 'whoosh', 'stack.together', { dur: 1.2, pitch: 1.2, gain: .5 }, 'switched on together'],
          [4.9, 'view', 'stack.floor4'],
          [5.8, 'move', 'stack_more', 1, 4],
          [5.8, 'sound', 'whoosh', 'stack.symptoms', { dur: 1.2, pitch: 1.3, gain: .5 }, 'the same symptoms'],
          [6.7, 'view', 'stack.floor5'],
          [7, 'move', 'stack_all', 3, 1],
          [7, 'move', 'stack_air', 2.6, 2.2],
          [7, 'sound', 'patter', 'stack.row', { dur: 3 }, 'layer after layer'],
        ],
        fibre: [
          [-1.2, 'view', 'stack.tower'],
          [-.3, 'move', 'stack_air', 2, 1],
          [-.2, 'view', 'stack.tower', { nudge: [5, 0, 0] }],
          [-.1, 'move', 'stack_turn', 2, 1],
          [-.1, 'sound', 'whoosh', 'stack.row', { dur: 3, pitch: .7 }, 'the row lies down'],
          [1.5, 'move', 'stack_line', 2.3, 1],
          [1.5, 'sound', 'rise', 'stack.row', { dur: 2.3 }, 'a thread through every copy'],
          [1.9, 'view', 'stack.row', { nudge: [8, -2, -1.6, .1, 0, 0] }],
          [3.4, 'move', 'stack_mood', 3, 1],
          [3.6, 'move', 'stack_air', 2.2, 0],
          [3.6, 'view', 'stack.along'],
          [3.8, 'move', 'stack_flesh', 2.6, 1],
          [6.3, 'view', 'stack.muscle', { nudge: [0, 0, 0] }],
          [6.5, 'move', 'stack_flex', 1, 1],
          [6.5, 'sound', 'whoosh', 'stack.row', { dur: 1.4, pitch: .6, gain: .5 }, 'it draws together, once'],
        ],
        titin: [
          [-6.1, 'move', 'stack_flex', 1.6, 0],
          [-4.1, 'move', 'stack_rings', 3.4, 1],
          [-4.1, 'sound', 'rise', 'stack.row', { dur: 3.2 }, 'the layers light one after another along it'],
          [-4.1, 'view', 'stack.muscle', { nudge: [5, 0, -.1, 0, 0, 0] }],
          [-.5, 'view', 'stack.muscle', { ease: 'spin', nudge: [15, 1, -.4, -.1, 0, 0] }],
          [.1, 'move', 'stack_gold', 1, 1],
          [.3, 'move', 'stack_lift', 2.2, 1],
          [.4, 'sound', 'ping', 'stack.gold', { gain: .3 }, 'the golden thread'],
          [1.3, 'view', 'stack.gold'],
        ],
        end: [
          [-1, 'move', 'stack_lift', 1.2, 0],
          [-.8, 'move', 'stack_flesh', 2.2, 0],
          [-.8, 'move', 'stack_mood', 3.2, 2],
          [-.6, 'move', 'stack_face', 1, 1],
          [-.6, 'view', 'stack.gold', { ease: 'spin', nudge: [6, 0, 0] }],
          [-.4, 'move', 'stack_gold', 1.2, 0],
          [-.3, 'line', 'walk.title'],
        ],
      },
    },
    {
      key: 'walk', name: 'Walk', tail: 4.93,
      words: `
        title = A walk that keeps coming home
        start = Start: <b>{0} known genes</b> of the congenital myopathies.
          say = Let's send somebody for a walk. We start from forty genes that are known to cause one family of muscle diseases. They usually show from birth.  [1.56]
        step = A step: along a line, or across to another layer.
          say = At every step, you follow a line to the next gene. Or you stay with your gene, and cross over to another layer.  [5.07]
        home = {0} times out of ten: straight back to a known gene.
          say = But seven times out of ten, you go straight back home, and set off again.  [3.86]
        worn = Where the walk keeps returning, a gene is close to the disease.
          say = So you never get very far. But keep it up for long enough, and some places are worn by your footsteps. Those are the genes that are close to the disease, in this map.  [6.22]
        module = The disease's <b>module</b> in this map: {0} genes, {1} of them added by the walk.
          say = Take the most worn ones, and you have the disease's neighbourhood. We call it a module.
        credits @ module+2.3 = Random walk with restart on many layers, after Buphamalai et al., Nature Communications (2021); here over the protein layers. For this group it stopped at the limit of {0} added genes. The walk you follow is one example run of ours. A gene near a disease is a candidate, not a cause.
      `,
      on: {
        begin: [
          [0, 'move', 'stack_turn', 2, 0],
          [0, 'sound', 'whoosh', 'stack.row', { dur: 3, pitch: .8 }, 'the layers part'],
          [.8, 'move', 'stack_open', 2.4, 1],
        ],
        start: [
          [.9, 'move', 'stack_walk', .8, .07],
          [1.8, 'view', 'stack.walk'],
          [2.3, 'move', 'stack_seeds', 3.8, 1],
          [2.5, 'sound', 'pulse', 'stack.seeds', { gain: .3 }, 'forty known genes'],
        ],
        step: [
          [.2, 'view', 'stack.walk', { ease: 'spin', nudge: [3, 0, 0] }],
          [.3, 'move', 'stack_walk', 2.4, 1],
          [3.9, 'move', 'stack_walk', 2.8, 2],
        ],
        home: [
          [-4.5, 'move', 'stack_walk', 1.7, 3],
          [-2.3, 'move', 'stack_walk', 1.7, 4],
          [1.7, 'move', 'stack_walk', 1.3, 5],
          [1.9, 'sound', 'ping', 'stack.walker', { gain: .25, pitch: 1.3 }, 'straight back home'],
          [3.1, 'move', 'stack_walk', 1, 6],
        ],
        worn: [
          [-4.2, 'move', 'stack_walk', .9, 7],
          [-4, 'sound', 'ping', 'stack.walker', { gain: .2, pitch: 1.4 }, 'home again'],
          [-3.3, 'move', 'stack_walk', .9, 8],
          [-2.4, 'move', 'stack_walk', .8, 9],
          [-2.2, 'sound', 'ping', 'stack.walker', { gain: .18, pitch: 1.5 }, 'and again'],
          [-1.6, 'move', 'stack_walk', .8, 10],
          [-.8, 'move', 'stack_walk', .7, 11],
          [-.3, 'view', 'stack.walk', { ease: 'spin', nudge: [8, 0, 0] }],
          [.1, 'move', 'stack_walk', 10, 60],
          [.1, 'move', 'stack_many', 5, 1],
          [.3, 'sound', 'patter', 'stack.seeds', { dur: 13.8 }, 'thousands of steps'],
          [1.7, 'move', 'stack_worn', 6, .8],
          [4.7, 'move', 'stack_air', 3.2, 2.2, { from: 1 }],
          [5.1, 'view', 'stack.worn', { nudge: [5, 0, 0] }],
          [5.5, 'move', 'stack_open', 2.6, 0],
          [8.3, 'view', 'stack.tall'],
        ],
        module: [
          [-2.1, 'move', 'stack_many', 2, 0],
          [-2.1, 'move', 'stack_worn', 2, 1],
          [-.1, 'view', 'stack.tall', { nudge: [20, 4, 0, 0, .9, 0] }],
          [.5, 'move', 'stack_mod', 2.6, 1],
          [.5, 'sound', 'grow', 'stack.row', { dur: 2.4 }, 'the module'],
          [2.5, 'view', 'stack.roof'],
        ],
        end: [
          [-1.2, 'move', 'stack_air', 2, 1],
          [-1.2, 'view', 'stack.roof', { ease: 'spin', nudge: [12, 0, 0] }],
          [-.6, 'move', 'stack_mood', 2.6, 3],
          [-.4, 'move', 'stack_seeds', 1.5, 0],
          [-.4, 'move', 'stack_worn', 1.5, 0],
          [-.3, 'line', 'test.title'],
          [-.2, 'sound', 'whoosh', 'stack.row', { dur: 3, pitch: .7 }, 'the row lies down'],
          [-.1, 'move', 'stack_turn', 2.2, 1],
        ],
      },
    },
    {
      key: 'test', name: 'Test', tail: 5.28,
      words: `
        title = Take the layers away
        ask = Does it all rest on one lucky layer?
          say = But can we trust it? Maybe it all rests on one lucky layer.  [1.47]
        out = <b>680,000</b> networks, each with some of its layers taken away at random.
          say = So the scientists who made this map took layers away, at random. A few of them. Half of them. Nearly all of them. And each time, they sent the walker out again. Six hundred and eighty thousand networks. Forty-five hours, on one of the biggest computers in Europe.  [2.23]
        held = The modules held until most of the layers were gone.
          say = And the modules held. They only came apart when most of the layers were gone.
        credits @ held+2.1 = The authors' result, on MareNostrum 5 at the Barcelona Supercomputing Center, with Alfonso Valencia and Davide Cirillo. The picture only illustrates it.
      `,
      on: {
        begin: [
          [.6, 'view', 'stack.side', { nudge: [-6, 2, -1, 0, .1, 0] }],
        ],
        ask: [
          [1, 'view', 'stack.side', { nudge: [2, 0, -1.4, 0, 0, 0] }],
          [1.8, 'move', 'stack_doubt', 1, 1],
          [2.6, 'view', 'stack.near'],
        ],
        out: [
          [-2, 'move', 'stack_doubt', .9, 0],
          [-1.6, 'move', 'stack_body', 1.9, 1],
          [-1.5, 'sound', 'grow', 'stack.row', { dur: 1.8 }, 'the module\'s threads gather to a body'],
          [.4, 'view', 'stack.near', { ease: 'spin', nudge: [-5, 0, 0] }],
          [3.2, 'view', 'stack.out'],
          [3.8, 'move', 'stack_few', 1, 1],
          [3.9, 'sound', 'whoosh', 'stack.row', { dur: .8, gain: .6 }, 'a few'],
          [4.7, 'move', 'stack_half', 1.1, 1],
          [4.8, 'sound', 'whoosh', 'stack.row', { dur: 1, gain: .8 }, 'half'],
          [5.7, 'move', 'stack_most', 1.6, 1],
          [5.8, 'sound', 'whoosh', 'stack.row', { dur: 1.4 }, 'nearly all'],
          [6, 'move', 'stack_fray', 2, .62],
          [6.7, 'view', 'stack.out', { ease: 'spin', nudge: [-6, 0, 0] }],
          [6.9, 'move', 'stack_many', 1, 1],
          [9.2, 'view', 'stack.out', { nudge: [10, -3, -1.3, .15, -.08, 0] }],
          [9.4, 'move', 'stack_field', 3.4, 1],
          [9.4, 'sound', 'patter', 'stack.row', { dur: 5 }, 'many networks'],
          [11.3, 'move', 'stack_wave', 2.9, 1],
          [11.6, 'view', 'stack.field', { nudge: [2, -1, 0, 0, 0, 0] }],
          [14.2, 'move', 'stack_wave', 2.9, 2],
        ],
        held: [
          [-1.5, 'move', 'stack_most', 2, 0],
          [-1.3, 'view', 'stack.field', { ease: 'spin', nudge: [-9, 3, .5, 0, 0, 0] }],
          [-1.3, 'move', 'stack_field', 1.4, 0],
          [-1.2, 'move', 'stack_fray', 1.7, 0],
          [.1, 'sound', 'pulse', 'stack.row', { gain: .3 }, 'it held'],
          [.7, 'view', 'stack.held'],
          [1.7, 'move', 'stack_many', .8, 0],
          [2.1, 'move', 'stack_most', 1.6, 1],
          [2.1, 'sound', 'whoosh', 'stack.row', { dur: 1.4 }, 'most of the layers go'],
          [3.1, 'move', 'stack_last', 1.2, 1],
          [3.1, 'move', 'stack_fray', 2.2, 1],
          [3.1, 'sound', 'whoosh', 'stack.row', { dur: 2.4, pitch: .5 }, 'it comes apart'],
        ],
        end: [
          [-3.4, 'view', 'stack.held', { ease: 'spin', nudge: [6, 0, 0] }],
          [-2.8, 'move', 'stack_fray', 1.5, 0],
          [-2.6, 'move', 'stack_mood', 2.2, 4],
          [-2.2, 'move', 'stack_rope', 2.6, 1],
          [-1.2, 'view', 'stack.rope'],
          [-.3, 'line', 'strands.title'],
        ],
      },
    },
    {
      key: 'strands', name: 'Strands', tail: 2.73,
      words: `
        title = A rope of fourteen strands
        open = The module falls into <b>{0} strands</b>, by the work their genes and neighbours are known to do.
          say = Now pull that module out, and look at it closely. It isn't one tight knot. We can draw it as a rope. And a rope can be untwisted.  [3.57]
        s1 @ names+.3 = Building the sarcomere
        s2 @ names+3.1 = Contraction
        s3 @ names+6 = Letting calcium go
        names = Three of them, by the work most typical of their genes.
          say = Most genes in this strand help to build the engine. Many in this one help it to pull. And some in this one look after the calcium that switches it on.  [.63]
        reason = Each is a candidate for an <b>endotype</b>. {0} of them in this map's {1} groups.
          say = Some of these strands may be a reason for being weak. May be. They're only candidates. There are a hundred and seven of them, in thirteen groups of diseases.
        credits @ reason+3.9 = Grouped by the Gene Ontology terms of the genes around each gene. Names picked by a program, as in this map.
      `,
      on: {
        begin: [
          [0, 'show', 'twin', .8],
          [.4, 'hide', 'stack', .8],
          [.5, 'view', 'twin.rope'],
        ],
        open: [
          [2.6, 'view', 'twin.close'],
          [4, 'sound', 'whoosh', 'twin.rope', { dur: 2, pitch: 1.1 }, 'the threads are laid into a rope'],
          [4, 'move', 'twin_slack', 2, 0, { from: 1 }],
          [6, 'view', 'twin.close', { spin: -14, ease: 'spin' }],
          [6.1, 'sound', 'whoosh', 'twin.rope', { dur: 4, pitch: .8 }, 'the rope untwists'],
          [6.1, 'move', 'twin_open', 4, 1],
        ],
        names: [
          [-2.4, 'view', 'twin.strands'],
          [-.2, 'view', 'twin.strands', { spin: -4, ease: 'spin' }],
          [.3, 'sound', 'pulse', 'twin.s1', { gain: .25 }, 'a strand comes forward'],
          [.3, 'move', 'twin_pick', .9, 1],
          [1.6, 'view', 'twin.names'],
          [3.1, 'sound', 'pulse', 'twin.s2', { gain: .25 }, 'a strand comes forward'],
          [3.1, 'move', 'twin_pick', .7, 2],
          [5.2, 'sound', 'pulse', 'twin.s3', { gain: .25 }, 'a strand comes forward'],
          [5.2, 'move', 'twin_pick', .7, 3],
        ],
        reason: [
          [-.5, 'view', 'twin.names', { spin: 9, ease: 'spin' }],
          [-.3, 'move', 'twin_pick', .9, 4],
          [.4, 'move', 'twin_maybe', 4.6, 1],
          [1.7, 'view', 'twin.strands'],
          [3.9, 'move', 'twin_open', 2.6, 0],
          [3.9, 'view', 'twin.strands', { spin: 5, ease: 'spin' }],
          [4.5, 'move', 'twin_row', 2, 1],
          [4.6, 'sound', 'rise', 'twin.row', { dur: 2.2 }, 'all the groups\' strands, side by side'],
          [4.7, 'view', 'twin.row', { spin: -6 }],
          [6.7, 'view', 'twin.row', { spin: -4, ease: 'spin' }],
          [6.9, 'move', 'twin_row', 2, 2],
          [6.9, 'sound', 'whoosh', 'twin.row', { dur: 2.2, pitch: .6 }, 'they twist shut, thirteen ropes'],
        ],
        end: [
          [-3, 'move', 'twin_count', 2.2, 1],
          [-3, 'sound', 'patter', 'twin.row', { dur: 2.2, gain: .5 }, 'thirteen names'],
          [-.3, 'line', 'both.title'],
        ],
      },
    },
    {
      key: 'both', name: 'Both',
      words: `
        title = The arm and the heart
        heart = <b>Inherited cardiomyopathies:</b> {0} genes.
          say = And now, the heart. This is the rope of its own inherited diseases, the ones that strike the heart muscle itself.  [1.23]
        shared = <b>{0} genes</b> are in both modules, known or added by the walk.
          say = Twenty-nine genes belong to both ropes.  [1.5]
        links = Links from one to the other: {0} between the genes already known, <b>{1}</b> once the genes the walk found join in.
          say = Look only at the genes we already knew, and sixty lines run from one rope to the other. Add the ones the walk has found, and there are nearly five hundred.  [4.07]
        match = The closest strands: both build the <b>sarcomere</b>. {0} genes in both.
          say = And which two strands have the most in common? The one that builds the engine in your arm. And the one that builds the engine in your heart.  [2.72]
        titin = And <b>titin</b> is in both.
          say = And right through both of them, there's our golden thread.
        credits @ titin-.2 = Congenital myopathies and hereditary cardiomyopathies in this map; a link joins a gene of one group alone to a gene of the other alone.
      `,
      on: {
        heart: [
          [0, 'view', 'twin.row', { spin: 6, ease: 'spin' }],
          [.2, 'move', 'twin_row', 1.6, 3],
          [.3, 'move', 'twin_heart', 2.2, 1],
          [.3, 'sound', 'rise', 'twin.heart', { dur: 2.6 }, 'the rope of the heart'],
          [2.6, 'view', 'twin.heart'],
        ],
        shared: [
          [-1.5, 'view', 'twin.heart', { spin: 12, ease: 'spin' }],
          [.1, 'move', 'twin_shared', 2.2, 1],
          [.2, 'sound', 'patter', 'twin.shared', { dur: 2.2 }, 'twenty-nine pairs of beads light up'],
          [.5, 'view', 'twin.shared'],
        ],
        links: [
          [.4, 'view', 'twin.links'],
          [2.2, 'move', 'twin_links', 2.4, 1],
          [6.4, 'sound', 'grow', 'twin.shared', { dur: 3 }, 'nearly five hundred links'],
          [6.4, 'move', 'twin_links', 3, 2],
        ],
        match: [
          [0, 'view', 'twin.links', { spin: 20, ease: 'spin' }],
          [.4, 'move', 'twin_match', 1.2, .14],
          [2.6, 'view', 'twin.match'],
          [2.7, 'sound', 'pulse', 'twin.muscle', { gain: .25 }, 'the strand of the arm'],
          [2.7, 'move', 'twin_match', 1.7, .5],
          [4.8, 'move', 'twin_match', 1.8, 1],
          [4.9, 'sound', 'pulse', 'twin.heart', { gain: .25 }, 'the strand of the heart'],
        ],
        titin: [
          [-2.3, 'move', 'twin_links', .2, 0],
          [-2.2, 'move', 'twin_match', 1.4, 0],
          [-1.7, 'move', 'twin_shared', 1.1, 0],
          [-1.6, 'view', 'twin.match', { spin: -12, ease: 'spin' }],
          [-1, 'move', 'twin_line', 2, 1],
          [0, 'move', 'twin_gold', 3.2, 1],
          [.8, 'move', 'arm_genes', .2, 0],
          [.8, 'move', 'arm_grip', .2, 0],
          [.8, 'move', 'arm_sites', .2, 0],
          [.8, 'move', 'arm_weak', .2, 0],
          [.8, 'sound', 'ping', 'twin.gold', { gain: .3 }, 'the golden thread in both'],
          [1.1, 'view', 'twin.dive'],
        ],
        end: [
          [-3.4, 'view', 'twin.gold'],
          [-2.4, 'move', 'twin_part', 2.1, 1],
          [-2.2, 'view', 'twin.gold', { spin: 7, ease: 'spin' }],
          [-.6, 'show', 'arm', .8],
          [-.3, 'line', 'next.title'],
          [-.3, 'view', 'twin.part'],
        ],
      },
    },
    {
      key: 'next', name: 'Next', tail: 7.9,
      words: `
        title = What it's good for
        look = Shared strands may help with <b>diagnosis</b> ...
          say = So what's all this good for? If a weak arm and a weak heart can have the same cause, then finding it in one is a reason to check the other.  [3.71]
        drug = ... and with <b>treatment</b>: a drug for one might be worth testing for the other.
          say = And a medicine that was made for one might be worth testing for the other. Might be. Somebody still has to find that out. That takes experiments first, and then trials.  [2.33]
        last = One apple. One second.
          say = And in the meantime, pick up that apple. And think of everything in your arm that's pulling together.
        credits @ end-7 = Iker Núñez-Carpintero and Philipp Friedrich, with Julia Guthrie and Jörg Menche: Guthrie Lab and Menche Lab, Ludwig Boltzmann Institute for Network Medicine, Vienna. ISMB 2026 (NetBio). Earlier work: Núñez-Carpintero et al., Nature Communications (2024). The capsule stands for any medicine; it is not a real one. Narration: a synthetic voice (Kokoro).
      `,
      on: {
        begin: [
          [.1, 'hide', 'twin', .7],
          [.2, 'move', 'arm_ropes', 3, 1, 'the golden thread of each rope sinks into the biceps and into the heart'],
          [.4, 'view', 'arm.sites'],
          [.6, 'move', 'arm_nerve', 1.8, 0],
        ],
        look: [
          [1, 'view', 'arm.sites', { spin: 3, ease: 'spin' }],
          [1.8, 'move', 'arm_pair', 2.8, 1, 'a weak arm, a weak heart: each glows in its turn'],
          [2.8, 'move', 'arm_ropes', 1.6, 2],
          [3, 'view', 'arm.sites', { spin: 3, ease: 'spin' }],
          [4.6, 'move', 'arm_find', 1.3, 1, 'found in the one: a loupe opens on the biceps, the golden thread is broken'],
          [5.4, 'view', 'arm.cure'],
          [6.1, 'view', 'arm.cure', { spin: 1, ease: 'spin' }],
          [6.1, 'move', 'arm_find', 1.9, 2, 'the light runs to the heart; there the same'],
        ],
        drug: [
          [-4.3, 'sound', 'ping', 'arm.heart', { gain: .25 }],
          [-4.1, 'view', 'arm.find'],
          [-.8, 'view', 'arm.find', { spin: 2, ease: 'spin' }],
          [.1, 'move', 'arm_cure', 2.7, 1, 'the medicine goes in; the thread takes hold again'],
          [.8, 'view', 'arm.cure', { spin: 2 }],
          [2.2, 'sound', 'ping', 'arm.biceps', { gain: .25 }],
          [2.7, 'view', 'arm.cure', { spin: 1, ease: 'spin' }],
          [2.8, 'move', 'arm_cure', 1.6, 2, 'towards the other: an outline only, and it waits'],
          [4.5, 'view', 'arm.find'],
        ],
        last: [
          [-1.4, 'view', 'arm.find', { spin: -3, ease: 'spin' }],
          [-.8, 'move', 'arm_find', .9, 3, 'the loupes close'],
          [-.1, 'move', 'arm_grip', 1.1, 1],
          [.6, 'view', 'arm.both', { spin: 8, nudge: [0, 0, .14, 0, -.05, 0] }],
          [1.25, 'move', 'arm_lift', 1.2, 1],
          [1.25, 'sound', 'rise', 'arm.apple', { dur: 1 }, 'the apple is lifted again'],
          [2.2, 'move', 'arm_nerve', .6, .45],
          [2.3, 'move', 'arm_run', 1.5, 1],
          [2.8, 'view', 'arm.both', { spin: -2, nudge: [0, 3, -.27, -.04, .2, .2] }],
          [3.3, 'move', 'arm_wake', 2.8, 1],
        ],
        end: [
          [-8, 'move', 'arm_give', 3.4, .47],
          [-7.4, 'move', 'arm_nerve', 1.6, 0],
          [-4.6, 'view', 'arm.last', { nudge: [0, 0, .12] }],
          [-.2, 'view', 'arm.last', { ease: 'spin' }],
        ],
      },
    },
  ],
};
