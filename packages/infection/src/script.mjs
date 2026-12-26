// The stowaway, line by line: what the panel shows, what the voice says, and what moves while it does (how to write one: tools/story/README.md, "The script").
// After a change: node tools/story/score.mjs infection --speak, then node packages/infection/src/build.mjs. Seconds are the recording's here (clock), 1.1 to one of the story.
export default {
  clock: 'recording',
  pace: { lead: .6, after: .55, tail: .45, silent: .3, early: .35 },
  // the way's places and turns are sets/world.js's; 0, 0, 0 is the middle of the link between Chicago and Vienna, C the Earth's middle
  way: { param: 'trip_at', names: 'C, CHI, face, ground, at, UM, NM' },
  // everything is heard at the middle of the picture. A drop to a smaller scale is air moving past, lower the deeper; the round pulse belongs to the three pictures
  // that are one: the ring on the unfolded map, the hubs of the proteins, the ring on the lawn
  sound: 'trip.origin',
  // what moves, and where it stands when the story begins (what each means: the head of its set, sets/<name>.js)
  start: {
    globe_net: 0, globe_day: -1, globe_cut: 0, globe_one: 0, globe_plane: .06, globe_flat: 0, globe_fold: 0, globe_dawn: 0, fog_plane: 0,
    hall_talk: 0, hall_joy: 0, hall_day: 0, hall_spread: 0, hall_mask: 0, hall_air: 0, hall_in: 0, hall_home: 0, hall_you: 0,
    head_open: 0, head_air: 0, head_catch: 0,   // (head_catch is away while the lawn is seen from above: the drop on the spot would lie on the ring)
    carpet_ring: 0, carpet_alarm: 0, carpet_whole: 0, virus_in: 0, virus_out: 0, virus_anti: 0,
    cell_ride: 0, cell_acid: 0, cell_melt: 0, cell_go: 0, cell_full: 0, core_gate: 0, core_copy: 0, core_net: 0, core_grab: 0,
  },
  chapters: [
    {
      key: 'title', name: 'Intro', lead: 3.2,
      words: `
        title @ begin+.33 = The stowaway
        lede @ begin+.33 = How an infection finds its way to you
        still = A flu virus cannot move. <b>Not one step.</b>
          say = This is a flu virus. It can't fly. It can't swim. It can't even take a single step. And still, every winter, it gets around the whole world.  [.7]
        carried = So it lets itself be <b>carried</b>.
          say = How? It gets carried. By planes. By breath. By the tiny motors in your own cells. Somebody always gives it a lift.  [.8]
        follow = We go along with one, from the globe into a single cell. Then we cut its way.
          say = Let's go along with one of them, all the way from up here, into one of your cells. And then, let's find out where we can stop it.  [1.4]
        credits @ begin+1.2 = A story made with the app's own globe, crowd and cell. Airports: OpenFlights (ODbL). Earth, city lights: NASA Earth Observatory.
      `,
      on: {
        begin: [
          [0, 'view', 'trip.default'],
          [0, 'way', 'CHI', 9.6e-8, 'face(41.9, -87.9)'],
          [0, 'tempo', ''],
        ],
        still: [
          [4.6, 'way', 'CHI', 1.1e-7, 'face(41.9, -87.9)'],
          [4.6, 'sound', 'whoosh', { gain: .32, dur: 5, pitch: 1.15 }, 'out, through every size'],
          [9.6, 'way', 'CHI', 1.6e6, 'face(41.9, -84)'],
        ],
        carried: [
          [1, 'move', 'globe_net', 5, 1],
          [1, 'sound', 'grow', { gain: .3, dur: 4 }, 'the routes'],
          [1.6, 'way', 'C', 8.4e6, 'face(41, -74)'],
          [4, 'mark', 'seed', 'the opening\'s point of light has gone'],
        ],
      },
    },
    {
      key: 'wave', name: 'The wave',
      words: `
        title = The wave
        net = <b>{0} airports</b>, {1} routes between them.
          say = These are the world's airports. More than three thousand of them, and nearly nineteen thousand routes in between.  [.6]
        start = Suppose a new flu starts in <b>Chicago</b>, in a simple model.
          say = Let's suppose a new flu starts in Chicago. At first, nobody notices. But people travel.  [1.2]
        chaos = Laid out flat, in kilometres from Chicago, it turns up <b>here and there</b>, near and far.
          say = Let's lay the whole Earth out flat, and watch where it turns up next. Far away, before it's next door. One city's spared, another one's hit. On this map, it looks like chaos.  [1]
        fold = So put two places close together when <b>many people fly</b> between them.
          say = So let's draw another map. Forget the kilometres. Let's put two places close together, when a lot of people fly between them.  [3.4]
        ring = The chaos was a <b>wave</b> all along. Kilometres explain {0} % of the arrival days; this map explains {1} %.
          say = And there it is. The chaos was a wave all along. A ring, running outwards, at a steady pace. So what counts isn't how far away you live. It's how well you're connected.  [1]
        vienna = Vienna is <b>one step</b> from Chicago: day {0}.
          say = And Vienna's just one short step away. It gets there after about a month.  [1.2]
        credits @ begin+1.2 = Outbreak and effective distance after Brockmann and Helbing, <i>Science</i> 342:1337 (2013), worked out here on {0} airports; no passenger numbers, so busier ends count as busier routes. A model, not a forecast.
      `,
      on: {
        start: [
          [0, 'way', 'C', 7.9e6, 'face(38, -52)'],
          [0, 'mark', 'wave', 'the first airport'],
          [1.2, 'move', 'globe_day', 1, 0],
          [2.2, 'tempo', 'days'],
          [2.3, 'move', 'globe_day', 5, 14],
          [2.3, 'sound', 'pulse', { gain: .35 }, 'the first airport'],
        ],
        chaos: [
          [-.9, 'move', 'globe_flat', 4.4, 1],
          [0, 'move', 'globe_day', 3, 17],
          [.1, 'way', 'C', 7.9e6, 'face(38, -56)'],
          [1, 'sound', 'step', { gain: .16, pitch: 1.1 }, 'here and there'],
          [1.6, 'way', 'CHI', 1.25e7, 'face(-4, -84)'],
          [3, 'move', 'globe_day', 8, 54],
          [3.2, 'sound', 'step', { gain: .16, pitch: 1.2 }, 'here and there'],
          [3.5, 'way', 'CHI', 2.15e7, 'face(27, -88)'],
          [5, 'stop', 'globe'],
          [5, 'sound', 'step', { gain: .16, pitch: .95 }, 'here and there'],
          [6.6, 'sound', 'step', { gain: .16, pitch: 1.3 }, 'here and there'],
          [8, 'sound', 'step', { gain: .16, pitch: 1.05 }, 'here and there'],
        ],
        fold: [
          [0, 'way', 'CHI', 2.15e7, 'face(24, -88)'],
          [0, 'tempo', ''],
          [0, 'mark', 'back', 'the outbreak on the map of kilometres is over'],
          [.3, 'move', 'globe_day', 2.4, 0],
          [3, 'mark', 'bare', 'the map gives up its kilometres'],
          [3, 'move', 'globe_fold', 5.5, 1],
          [3, 'sound', 'rise', { gain: .4, dur: 5 }, 'the map unfolds'],
        ],
        ring: [
          [1.2, 'mark', 'front', 'the wave begins on the map of days'],
          [1.2, 'move', 'globe_day', 1.4, 14],
          [1.6, 'sound', 'pulse', { gain: .34, pitch: 1 }, 'the ring runs outwards'],
          [2.2, 'tempo', 'week'],
          [2.6, 'move', 'globe_day', 10, 80],
          [4.2, 'sound', 'pulse', { gain: .34, pitch: .94 }, 'the ring runs outwards'],
          [6.8, 'sound', 'pulse', { gain: .34, pitch: .88 }, 'the ring runs outwards'],
          [8, 'stop', 'map'],
          [10.846, 'mark', 'fold', 'and is through'],
        ],
        vienna: [
          [.2, 'move', 'globe_one', 1.6, .8],
          [.6, 'move', 'globe_day', 5, 112],
          [1, 'move', 'globe_plane', 14.2, 1],
          [3, 'tempo', ''],
          [3.4, 'way', 'CHI', 2.15e7, 'face(18, -88)'],
        ],
      },
    },
    {
      key: 'arrive', name: 'One link',
      words: `
        title = One link
        plane = One flight, on a winter evening, <b>down to Vienna</b>.
          say = So let's take one single link of that net, and go along with it. One plane, on a winter evening, coming down to Vienna.  [1]
        nobody = Somebody on board caught it two days ago. <b>They feel fine.</b>
          say = There are about two hundred and fifty people on board. One of them caught the flu two days ago, and doesn't know it yet. That's its trick. It travels before you feel it.  [.9]
        you = Behind the glass, somebody is waiting: <b>you</b>.
          say = And down there, behind the glass, somebody's waiting. That's you.  [2.2]
        credits @ begin+1.2 = City lights: NASA Black Marble. The fog, the plane and the hall are drawn, not a real evening.
      `,
      on: {
        plane: [
          [-2.5, 'move', 'globe_fold', 3, 0],
          [-1.9, 'move', 'globe_flat', 3.3, 0],
          [-1.4, 'sound', 'whoosh', { gain: .26, dur: 3, pitch: 1.2 }, 'the map folds back'],
          [-1, 'move', 'globe_one', 3, 1],
          [0, 'mark', 'fly', 'the flight begins'],
          [.8, 'way', 'C', 7.2e6, 'face(44, -34)'],
          [2.6, 'key', 'globe_day', -1],
          [5, 'way', '[0, 0, 0]', 1.3e6, 'face(47.6, 10)'],
          [6.5, 'sound', 'whoosh', { gain: .34, dur: 5, pitch: .8 }, 'down to Vienna'],
        ],
        nobody: [
          [1, 'move', 'fog_plane', 10, 1],
          [1.2, 'way', '[-600, 300, -350]', 1500, 'ground(34, 26)'],
          [2.2, 'stop', 'vienna'],
          [3.2, 'sound', 'rush', { gain: .18, dur: 5, pitch: .55 }, 'the plane goes by'],
          [3.4, 'way', '[-655, 309, -391]', 74, 'ground(15, 24)'],
          [8.6, 'way', '[-498, 294, -287]', 50, 'ground(12, 14)'],
        ],
        you: [
          [-.6, 'way', '[0, 4, 0]', 75, 'ground(30, 5)'],
          [-.6, 'sound', 'whoosh', { gain: .26, dur: 3, pitch: .75 }, 'into the hall'],
          [0, 'move', 'hall_joy', .1, 1],
          [2.6, 'way', '[0, 2, 0]', 6, 'ground(37, -5)'],
        ],
      },
    },
    {
      key: 'breath', name: 'One breath',
      words: `
        title = One breath
        friend = You pick up a friend.
          say = You've come to pick up a friend. You're laughing, and you're both talking at once.  [.7]
        cloud = Talking sets droplets free, <b>most too small to see</b>. They hang in the air like smoke.
          say = And with every word, a little cloud leaves the mouth. In a few minutes, that's thousands of droplets, and most of them are far too small to see. They don't fall down. They hang in the air, like smoke.  [.7]
        in = Here the stowaway changes planes: from now on it travels <b>by breath</b>.
          say = This is where our stowaway changes planes. From now on, it travels by breath. And then you do what you do every four seconds or so. You breathe in.  [1.5]
        credits @ begin+1.2 = People made from MakeHuman community assets (CC0). Droplets are drawn far too large.
      `,
      on: {
        begin: [
          [-.143, 'mark', 'breath', 'the chapter\'s name comes in: the board goes blank behind it'],
        ],
        friend: [
          [0, 'tempo', 'life'],
          [.3, 'way', '[0, 1.2, 0]', 1.15, 'ground(8)'],
        ],
        cloud: [
          [0, 'way', '[0, 1.42, 0]', .52, 'ground(4)'],
          [.4, 'move', 'hall_talk', 4, 1],
          [.5, 'move', 'hall_joy', 3, .45],
          [5, 'move', 'hall_spread', 6, .3],
          [7, 'stop', 'hall'],
        ],
        in: [
          [-2.5, 'move', 'hall_joy', 3, .12],
          [1, 'way', '[.03, 1.5, 0]', .33, 'ground(3)'],
          [4.6, 'move', 'hall_in', 4.5, 1],
          [5, 'sound', 'rush', { gain: .34, dur: 3 }, 'you breathe in'],
          [5.2, 'move', 'hall_you', 3, 1],
          [5.2, 'move', 'head_open', 3, 1],
          [6, 'move', 'head_air', 9, 1],
          [7, 'way', '[.10, 1.51, 0]', .25, 'ground(3)'],
        ],
      },
    },
    {
      key: 'inside', name: 'The way in',
      words: `
        title = The way in
        nose = Past the hairs, round the folded <b>shelves</b> of the nose.
          say = In through the nostril, past a thicket of hairs. Then the air has to squeeze round these folded shelves. They warm it, they moisten it, and they make it whirl.  [.6]
        catch = What cannot take the bend <b>sticks to the wall</b>.
          say = Whatever's too heavy for the bends hits the wall, and sticks. Your nose is a very good filter. But it isn't a perfect one.  [.7]
        spot = Some lands at the very back, on top of the <b>soft palate</b>.
          say = And some of it lands here, at the very back, on top of the soft palate. It's a quiet spot. And flu seems to do well there.  [1.6]
        credits @ begin+1.2 = Flu that spreads through the air grew best on the soft palate of ferrets; ours carries the same sugars: Lakdawala et al., <i>Nature</i> 526:122 (2015). Head: after BodyParts3D, © DBCLS (CC BY 4.0).
      `,
      on: {
        nose: [
          [1.5, 'way', '[.215, 1.50, 0]', .1, 'ground(3)'],
        ],
        catch: [
          [0, 'move', 'head_catch', 5, 1],
          [.8, 'sound', 'bubble', { gain: .12, pitch: 1.2666666666666666 }, 'the larger drops stick'],
          [2, 'way', '[.222, 1.525, 0]', .055, 'ground(5)'],
          [2.1, 'sound', 'bubble', { gain: .12, pitch: 1.375 }, 'the larger drops stick'],
          [3, 'stop', 'nose'],
          [3, 'sound', 'bubble', { gain: .12, pitch: 1.45 }, 'the larger drops stick'],
          [4.4, 'sound', 'bubble', { gain: .12, pitch: 1.5666666666666667 }, 'the larger drops stick'],
        ],
        spot: [
          [0, 'sound', 'whoosh', { gain: .24, dur: 4.5, pitch: .7 }, 'down to the place'],
          [1, 'way', 'at(-.008, .004)', .024, 'ground(7)'],
          [4, 'tempo', ''],
          [4.5, 'way', 'at(-.001, .0006)', .004, 'ground(11)'],
        ],
      },
    },
    {
      key: 'carpet', name: 'The lawn',
      words: `
        title = The moving lawn
        hairs = Some <b>200 hairs a cell</b>, beating more than ten times a second. Shown slowed down.
          say = Down here, the wall's alive. Each of these cells carries some two hundred hairs. They beat more than ten times a second, in waves, like the wind going over a field.  [.7]
        belt = On top floats slime: a <b>conveyor belt</b> to the throat.
          say = And they push along a thin layer of slime. It's a conveyor belt. Dust, soot, germs: whatever sticks to it gets carried off to your throat, and you swallow it. You're doing it right now.  [.7]
        race = The slime is full of <b>sugar traps</b>. The virus brings <b>scissors</b>, and cuts its way through.
          say = So for our stowaway, the clock's ticking. The slime is full of sugar, and sugar is just what its hooks get stuck on. But it has brought scissors, too. It snips itself free, strand by strand. Most of them don't make it. This one does.  [1.6]
        credits @ begin+1.2 = Drawn after electron micrographs of human airways. The sugar traps and the scissors: Cohen et al., <i>Virol J</i> 10:321 (2013).
      `,
      on: {
        hairs: [
          [-.6, 'sound', 'whoosh', { gain: .22, dur: 4, pitch: .65 }, 'among the hairs'],
          [1, 'way', 'at(0, 0)', .00012, 'ground(25)'],
          [1, 'tempo', 'slow'],
          [5, 'way', 'at(0, 5 * UM)', .000036, 'ground(25)'],
        ],
        belt: [
          [.5, 'sound', 'rush', { gain: .14, dur: 3, pitch: .8 }, 'the belt'],
          [3, 'stop', 'lawn'],
          [8, 'way', 'at(0, 7 * UM)', .000022, 'ground(23)'],
        ],
        race: [
          [0, 'mark', 'slime', 'the race in the slime begins'],
          [1, 'tempo', 'half'],
          [2.6, 'way', 'at(-.13 * UM, 7.14 * UM)', 3e-7, 'ground(13)'],
          [6.6, 'way', 'at(-.05 * UM, 7.13 * UM)', 1.75e-7, 'ground(11)'],
          [8.1, 'mark', 'cut1', 'the scissors cut'],
          [8.1, 'sound', 'snap', { gain: .16, pitch: 1.3 }, 'a strand is cut'],
          [9.35, 'mark', 'cut2', 'and again'],
          [9.35, 'sound', 'snap', { gain: .16, pitch: 1.38 }, 'a strand is cut'],
          [10.4, 'mark', 'cut3', 'and again'],
          [10.4, 'sound', 'snap', { gain: .16, pitch: 1.24 }, 'a strand is cut'],
          [10.5, 'move', 'virus_in', 14.5, .17],
          [11.2, 'way', 'at(0, 7.13 * UM)', 1.65e-7, 'ground(10)'],
          [11.25, 'mark', 'free', 'the last cut frees it'],
          [11.25, 'sound', 'snap', { gain: .16, pitch: 1.45 }, 'a strand is cut'],
          [12.5, 'way', 'at(0, 7 * UM)', 7e-7, 'ground(12)'],
          [14, 'way', 'at(0, 3.6 * UM)', .0000027, 'ground(15)'],
          [15, 'way', 'at(0, .9 * UM)', .00000225, 'ground(15)'],
          [15.1, 'mark', 'land', 'it comes to the skin'],
        ],
      },
    },
    {
      key: 'door', name: 'The door',
      words: `
        title = The door
        size = Ten thousand in a row make a millimetre. About <b>300 hooks</b>, about <b>40 scissors</b>.
          say = So here it is again, our passenger. You could line up ten thousand of them along a single millimetre. And it's studded with little hooks, about three hundred of them.  [.8]
        sugar = The hooks hold on to <b>sugars</b> on the skin of your cells.
          say = Now, your cells wear sugar. All of them do. And the hooks fit right on to these sugars. One hook alone wouldn't hold. But many of them together do.  [.9]
        carried = Nobody breaks in. The cell <b>carries it inside</b>.
          say = And then your cell does what it does all day long, with what sits at its door. It wraps it up, and pulls it in. So nobody broke in here. It got carried over the doorstep.  [1.6]
        credits @ begin+1.2 = Hook and scissors: haemagglutinin and neuraminidase, PDB 3LZG and 4B7R. Numbers: Harris et al., <i>PNAS</i> 103:19123 (2006).
      `,
      on: {
        size: [
          [-1, 'sound', 'whoosh', { gain: .2, dur: 3, pitch: .6 }, 'down to the virus'],
          [1.2, 'way', 'at(8 * NM, 88 * NM)', 1e-7, 'ground(11)'],
          [8, 'way', 'at(14 * NM, 78 * NM)', 9.4e-8, 'ground(11)'],
        ],
        sugar: [
          [0, 'mark', 'sugar', 'its hooks begin to hold'],
          [.4, 'move', 'virus_in', 5.6, .4],
          [1, 'tempo', 'half'],
          [2, 'stop', 'door'],
          [2.4, 'sound', 'step', { gain: .2, pitch: 1 }, 'a hook takes hold'],
          [3.9, 'sound', 'step', { gain: .2, pitch: 1.12 }, 'a hook takes hold'],
          [4, 'way', 'at(18 * NM, 64 * NM)', 8e-8, 'ground(9)'],
          [5.6, 'sound', 'step', { gain: .2, pitch: 1.25 }, 'a hook takes hold'],
          [8.8, 'way', 'at(9 * NM, 60 * NM)', 7.6e-8, 'ground(9)'],
        ],
        carried: [
          [1.2, 'move', 'virus_in', 7, 1],
          [2.8, 'way', 'at(0, 5 * NM)', 1.1e-7, 'ground(11)'],
          [6.4, 'sound', 'bubble', { gain: .24, pitch: .6 }, 'the pit closes'],
          [9.5, 'way', 'at(0, -80 * NM)', 1.6e-7, 'ground(10)'],
          [9.526, 'mark', 'gulp', 'the pit closes: from here on the ride draws bubble and virus'],
        ],
      },
    },
    {
      key: 'ride', name: 'The ride',
      words: `
        title = The ride
        rails = Motors haul the bubble <b>along rails</b> to the middle of the cell.
          say = Inside, there are rails. And on these rails run motors, little walkers on two legs. They haul bubbles from the rim of the cell to its middle. And our stowaway rides along.  [1.2]
        acid = On the way the bubble <b>turns sour</b>.
          say = On the way, the bubble turns sour. That's meant for digesting. But the virus has been waiting for exactly that.  [.7]
        spring = In the acid the hooks <b>spring open</b> and pull the two skins into one.
          say = In the acid, its hooks spring open, like a pocket knife. They grab the wall of the bubble, fold back, and pull the two skins together, until they're one.  [1.4]
        eight = <b>Eight threads</b> slip out: all its genes, {0} letters. Yours: three billion.
          say = And out slip eight short threads. That's all its genes. The whole plan of a flu virus is about thirteen thousand letters long. Yours has three billion.  [1.4]
        credits @ begin+1.2 = Seen in cells in a dish: Lakadamyali et al., <i>PNAS</i> 100:9280 (2003). The spring: Benton et al., <i>Nature</i> 583:150 (2020). Shapes from the Protein Data Bank; the pace is ours.
      `,
      on: {
        rails: [
          [-1.55, 'move', 'cell_ride', 17.05, 1],
          [-1.5, 'way', 'at(0.038 * UM, -0.037 * UM)', 1.4e-7, 'ground(8)'],
          [-.1, 'way', 'at(-0.065 * UM, -0.062 * UM)', 8.8e-8, 'ground(8)'],
          [0, 'tempo', 'minute'],
          [.9, 'way', 'at(-0.051 * UM, -0.222 * UM)', 3.8e-8, 'ground(8)'],
          [2, 'way', 'at(-0.017 * UM, -0.179 * UM)', 2.4e-8, 'ground(8)'],
          [2, 'sound', 'ratchet', { gain: .12, dur: 7, n: 26 }, 'the walkers'],
          [3.29, 'mark', 'walk', 'the motors that walk on it are named'],
          [3.5, 'way', 'at(0.042 * UM, -0.216 * UM)', 2.3e-8, 'ground(8)'],
          [4.8, 'way', 'at(-0.070 * UM, -0.210 * UM)', 2.6e-8, 'ground(8)'],
          [6.4, 'way', 'at(0.820 * UM, -0.168 * UM)', 1.6e-7, 'ground(8)'],
          [7, 'stop', 'ride'],
          [7.8, 'way', 'at(1.940 * UM, -4.019 * UM)', 5.6e-7, 'ground(8)'],
          [9.3, 'way', 'at(0.631 * UM, -3.446 * UM)', 9.3e-7, 'ground(8)'],
          [10.9, 'way', 'at(1.203 * UM, -5.327 * UM)', 8.3e-7, 'ground(8)'],
        ],
        acid: [
          [.1, 'way', 'at(0.761 * UM, -6.716 * UM)', 4.5e-7, 'ground(8)'],
          [.8, 'sound', 'bubble', { gain: .14, pitch: .8 }, 'it turns sour'],
          [1.4, 'way', 'at(0.956 * UM, -9.101 * UM)', 2.2e-7, 'ground(8)'],
          [2, 'sound', 'bubble', { gain: .14, pitch: .9 }, 'it turns sour'],
          [2.2, 'move', 'cell_acid', 5.2, 1],
          [2.9, 'way', 'at(1.003 * UM, -8.999 * UM)', 1.4e-7, 'ground(8)'],
          [3.2, 'sound', 'bubble', { gain: .14, pitch: 1 }, 'it turns sour'],
          [4.7, 'way', 'at(0.997 * UM, -8.990 * UM)', 1.1e-7, 'ground(8)'],
          [5.47, 'mark', 'pump', 'the pumps in its skin are named'],
          [6.7, 'way', 'at(0.988 * UM, -8.930 * UM)', 7.8e-8, 'ground(8)'],
        ],
        spring: [
          [.1, 'way', 'at(0.969 * UM, -9.052 * UM)', 2.9e-8, 'ground(8)'],
          [.4, 'move', 'cell_melt', 9.5, .7],
          [1.4, 'way', 'at(1.010 * UM, -9.042 * UM)', 1.5e-8, 'ground(8)'],
          [1.6, 'sound', 'snap', { gain: .2, pitch: .8 }, 'the hooks spring open'],
          [3.2, 'way', 'at(1.003 * UM, -9.041 * UM)', 1.3e-8, 'ground(8)'],
          [5.2, 'way', 'at(1.003 * UM, -9.042 * UM)', 1.3e-8, 'ground(8)'],
          [7.4, 'way', 'at(1.012 * UM, -9.040 * UM)', 1.4e-8, 'ground(8)'],
          [9, 'way', 'at(1.012 * UM, -9.047 * UM)', 1.5e-8, 'ground(8)'],
        ],
        eight: [
          [-.2, 'way', 'at(0.997 * UM, -9.021 * UM)', 2.6e-8, 'ground(8)'],
          [0, 'move', 'cell_melt', 4, 1],
          [.6, 'sound', 'patter', { gain: .22, dur: 2, pitch: .8 }, 'the eight threads'],
          [1.5, 'way', 'at(1.054 * UM, -9.163 * UM)', 1.2e-7, 'ground(8)'],
          [2.9, 'way', 'at(1.041 * UM, -9.127 * UM, -0.003 * UM)', 1.6e-7, 'ground(8)'],
          [4.5, 'way', 'at(1.014 * UM, -9.027 * UM, 0.009 * UM)', 1.7e-7, 'ground(8)'],
          [4.6, 'move', 'cell_go', 9.6, .5],
          [6.7, 'way', 'at(1.119 * UM, -9.437 * UM, -0.034 * UM)', 1.9e-7, 'ground(8)'],
          [8.7, 'way', 'at(1.395 * UM, -10.209 * UM, -0.251 * UM)', 2.7e-7, 'ground(8)'],
          [10.6, 'way', 'at(1.707 * UM, -11.338 * UM, -1.318 * UM)', 4.8e-7, 'ground(8)'],
        ],
      },
    },
    {
      key: 'copy', name: 'The copy room',
      words: `
        title = The copy room
        gate = The nucleus has <b>gates</b>. The threads carry the right pass.
          say = They're heading for the nucleus, where your cell keeps its own genes. It's guarded by gates, and those only let in what carries the right pass. Our eight threads carry one.  [1.6]
        work = Inside they are <b>copied</b>, over and over.
          say = In here, they get copied, over and over. And your cell reads the copies, as if they were its own orders. From now on, it builds viruses.  [1]
        net = <b>{0} of our proteins</b>, {1} links between them: a map, not a place. A flu virus has about a dozen kinds.
          say = But how can something so small take over something so big? Let's look at a map again. These are the proteins of a human cell, and who works with whom. The virus only has about a dozen. It can't get hold of everyone.  [.6]
        hubs = It takes hold of the <b>well connected</b>: {0} partners in this map, where the middle one of all has {1}.
          say = And it doesn't have to. It goes for the ones who know many others. We've seen that before, up there, with the planes. Hold the hubs, and you reach the whole net.  [1.6]
        credits @ begin+1.2 = Map of proteins: Menche et al., <i>Science</i> 347:1257601 (2015). Partners: IntAct (CC BY 4.0). The flu's partners shown: {0}, each from a published experiment.
      `,
      on: {
        gate: [
          [1, 'way', 'at(1.2 * UM, -11.2 * UM, -.8 * UM)', 9e-7, 'ground(14)'],
          [2, 'tempo', 'ten'],
          [2.694, 'move', 'core_gate', 13.145, 1],
          [4, 'move', 'cell_go', 6, 1],
          [4.6, 'way', 'at(1.5 * UM, -13.18 * UM, -2.59 * UM)', 1.5e-7, 'ground(8)'],
          [6.6, 'way', 'at(1.5 * UM, -13.2 * UM, -2.6 * UM)', 1.3e-7, 'ground(16)'],
          [6.6, 'sound', 'whoosh', { gain: .24, dur: 3.6, pitch: .55 }, 'through the gate'],
          [7.9, 'way', 'at(1.514 * UM, -13.128 * UM, -2.568 * UM)', 2.6e-8, 'ground(46)'],
          [9.2, 'way', 'at(1.502 * UM, -13.233 * UM, -2.636 * UM)', 1.9e-8, 'ground(46)'],
          [10.7, 'way', 'at(1.489 * UM, -13.361 * UM, -2.727 * UM)', 2.1e-8, 'ground(46)'],
          [11.495, 'mark', 'gate', 'the eye is through the gate'],
          [12.2, 'way', 'at(1.443 * UM, -14.059 * UM, -3.540 * UM)', 1.7e-7, 'ground(28)'],
        ],
        work: [
          [.6, 'sound', 'patter', { gain: .18, dur: 6, pitch: 1.4 }, 'copies'],
          [1.2, 'move', 'core_copy', 7, 1],
          [2.9, 'way', 'at(1.42 * UM, -17.12 * UM, -4 * UM)', .00000102, 'ground(11)'],
          [7.5, 'sound', 'grow', { gain: .32, dur: 5 }, 'the net of proteins'],
          [8, 'move', 'core_net', 7, 1],
          [10.5, 'mark', 'net', 'the net of proteins: a map, no place'],
        ],
        net: [
          [0, 'tempo', ''],
          [.5, 'way', 'at(1.3 * UM, -17 * UM, -4 * UM)', .0000015, 'ground(10)'],
        ],
        hubs: [
          [0, 'move', 'core_grab', 6, 1],
          [.3, 'sound', 'pulse', { gain: .34, pitch: 1 }, 'the hubs, held'],
          [2.6, 'sound', 'pulse', { gain: .34, pitch: .94 }, 'the hubs, held'],
          [4.9, 'sound', 'pulse', { gain: .34, pitch: .88 }, 'the hubs, held'],
          [6, 'move', 'cell_full', 6, 1],
          [8, 'stop', 'nucleus'],
          [8.382, 'mark', 'out', 'and out of the nucleus again'],
          [9, 'way', 'at(1.3 * UM, -17 * UM, -4 * UM)', .00000175, 'ground(10)'],
        ],
      },
    },
    {
      key: 'out', name: 'The ring',
      words: `
        title = The ring
        bud = <b>About eight hours later.</b> Each takes a piece of the cell's own skin as its coat.
          say = About eight hours later, the new ones come out. By the thousand. Each of them takes a piece of the cell's own skin as its coat. And the scissors cut it free.  [.8]
        ring = From cell to cell, <b>a ring</b>, running outwards.
          say = They don't have far to go. The next cell's right next door. And then the next. And seen from above, it's a ring, running outwards. We know that picture.  [1.4]
        you = Two days later. <b>You feel fine.</b>
          say = Two days later, you're standing in the same hall again. This time, with a suitcase. You feel fine. And you breathe out.  [2]
        credits @ begin+1.2 = You can pass flu on from about a day before you feel it.
      `,
      on: {
        bud: [
          [-.6, 'way', 'at(0, -9 * UM)', .0000105, 'ground(12)'],
          [-.4, 'sound', 'whoosh', { gain: .24, dur: 3, pitch: .8 }, 'back to the door'],
          [0, 'tempo', 'minute'],
          [0, 'move', 'virus_out', 8.5, 1],
          [2.6, 'way', 'at(72 * NM, 66 * NM)', 2.05e-7, 'ground(16)'],
          [2.6, 'sound', 'bubble', { gain: .12, pitch: .9 }, 'one more swells out'],
          [5.2, 'way', 'at(80 * NM, 64 * NM)', 2.05e-7, 'ground(16)'],
          [5.2, 'sound', 'bubble', { gain: .12, pitch: 1.1 }, 'one more swells out'],
          [6.7, 'way', 'at(110 * NM, 52 * NM, -62 * NM)', 1e-7, 'ground(7)'],
          [7.46, 'sound', 'snap', { gain: .13, pitch: 1.2 }, 'the scissors cut a strand'],
          [7.7, 'sound', 'snap', { gain: .13, pitch: 1.34 }, 'the scissors cut a strand'],
          [7.92, 'sound', 'snap', { gain: .13, pitch: 1.26 }, 'the scissors cut a strand'],
          [8.11, 'sound', 'snap', { gain: .13, pitch: 1.42 }, 'the scissors cut a strand'],
          [8.25, 'mark', 'snip', 'the last sugar of the bud before your eyes is cut'],
          [8.25, 'sound', 'snap', { gain: .13, pitch: 1.05 }, 'the scissors cut a strand'],
          [8.7, 'sound', 'bubble', { gain: .18, pitch: 1.3 }, 'it goes free'],
          [10, 'way', 'at(114 * NM, 62 * NM, -62 * NM)', 1.05e-7, 'ground(8)'],
        ],
        ring: [
          [0, 'move', 'head_catch', .1, 0],
          [0, 'move', 'carpet_whole', .1, 1],
          [.4, 'move', 'carpet_ring', 2.6, .07],
          [.5, 'tempo', 'hours'],
          [1, 'sound', 'pulse', { gain: .34, pitch: 1 }, 'the ring runs outwards'],
          [2.4, 'way', 'at(0, 0, -6 * UM)', .000042, 'ground(38)'],
          [3, 'move', 'carpet_ring', 6.4, .8],
          [3.6, 'sound', 'pulse', { gain: .34, pitch: .94 }, 'the ring runs outwards'],
          [5.2, 'way', 'at(0, 0, -4 * UM)', .00015, 'ground(72)'],
          [6, 'stop', 'ring'],
          [6.2, 'sound', 'pulse', { gain: .34, pitch: .88 }, 'the ring runs outwards'],
          [9, 'way', 'at(0, 0, -2 * UM)', .00019, 'ground(77)'],
          [9.9, 'way', 'at(0, 0, 0)', .00038, 'ground(56)'],
        ],
        you: [
          [-1, 'move', 'hall_joy', .1, .4],
          [-1, 'move', 'hall_day', .1, 1],
          [-.6, 'sound', 'whoosh', { gain: .28, dur: 3.4, pitch: 1.1 }, 'back up to you'],
          [0, 'key', 'hall_talk', 0],
          [0, 'key', 'hall_spread', 0],
          [0, 'move', 'hall_in', .1, 0],
          [.5, 'move', 'hall_you', 2.5, 0],
          [.5, 'move', 'head_open', 2.5, 0],
          [1, 'tempo', 'life'],
          [1.5, 'move', 'carpet_whole', .1, 0],
          [2, 'way', '[.10, 1.5, 0]', .33, 'ground(5)'],
          [4.2, 'move', 'hall_talk', 3, 1],
          [5, 'move', 'hall_spread', 4, 1],
          [5, 'sound', 'rush', { gain: .3, dur: 2.4 }, 'you breathe out'],
          [7.139, 'mark', 'again', 'the second time round'],
          [7.5, 'way', '[0, 1.35, 0]', 1.3, 'ground(9)'],
        ],
      },
    },
    {
      key: 'cut', name: 'Cut one link', tail: .95,
      words: `
        title = Cut one link
        again = The same way again, and at each step <b>one cut</b>.
          say = So let's run it all again. But this time, we cut one link.  [3.2]
        anti = <b>Antibodies</b> sit on the hooks: from a vaccine, or from last time.
          say = Here, at the door. Antibodies, from a vaccine, or from the last time you had it. They sit on the hooks. No hold, no lift.  [1.6]
        alarm = The first cell <b>calls out</b>. Its neighbours raise their guard.
          say = Or here. The first cell that gets caught calls out to its neighbours. And they raise their guard, before the ring gets there.  [1.8]
        air = A <b>mask</b>, fresh air, a friend who stays at home.
          say = Or up here. A mask. An open window. Or a friend who calls, and says: I'm not feeling well, let's meet next week. The cloud gets thin. And the ride's over.  [1.6]
        time = Nine flights in ten cancelled: Vienna has <b>{0} more days</b>. It still arrives.
          say = And the planes? If we cancel nine out of ten flights, it still gets everywhere. It just takes longer. But that buys us time. Time to get ready.  [1.2]
        last = It needs <b>every link</b> of its way. You only have to cut one.
          say = None of these doors shuts tight. But the stowaway needs every single link of its way, every time. And you? You only have to cut one.  [3]
        credits @ begin+1.2 = Vaccine, alarm (interferon), mask and distance each lower the odds; none is a wall.
      `,
      on: {
        again: [
          [0, 'move', 'hall_day', 1.2, 0],
          [0, 'move', 'head_catch', 1.2, 1],
          [0, 'key', 'carpet_ring', 0],
          [0, 'key', 'virus_in', .1],
          [0, 'key', 'virus_out', 0],
          [.7, 'move', 'hall_you', 1.2, 1],
          [.7, 'move', 'head_open', 1.2, 1],
          [1, 'tempo', ''],
          [1.2, 'way', '[.06, 1.45, 0]', .8, 'ground(7)'],
        ],
        anti: [
          [0, 'sound', 'whoosh', { gain: .2, dur: 2, pitch: .7 }],
          [.2, 'move', 'virus_anti', 5.4, .74],
          [.6, 'way', 'at(0, 78 * NM)', 1e-7, 'ground(11)'],
          [2, 'sound', 'patter', { gain: .18, dur: 3, pitch: .9 }, 'antibodies sit down'],
          [5.4, 'way', 'at(4 * NM, 76 * NM)', 9.6e-8, 'ground(11)'],
          [5.6, 'move', 'virus_anti', 3.4, 1],
          [5.6, 'sound', 'knock', { gain: .24 }, 'no hold'],
          [8.7, 'way', 'at(24 * NM, 84 * NM)', 1.2e-7, 'ground(11)'],
        ],
        alarm: [
          [-1, 'move', 'head_catch', .1, 0],
          [-.5, 'move', 'carpet_whole', .1, 1],
          [-.2, 'move', 'carpet_ring', 1, .024],
          [0, 'tempo', 'hours'],
          [1.2, 'way', 'at(0, 0, -4 * UM)', .000065, 'ground(50)'],
          [1.6, 'move', 'carpet_alarm', 3.8, 1],
          [1.6, 'sound', 'ping', { gain: .22 }, 'the first cell calls'],
          [2.9, 'move', 'carpet_ring', 4.6, .34],
          [3.4, 'way', 'at(0, 0, -6 * UM)', .000125, 'ground(64)'],
          [5.4, 'sound', 'knock', { gain: .24 }, 'the neighbours are on their guard'],
          [7.7, 'way', 'at(0, 0, -4 * UM)', .00016, 'ground(68)'],
          [8, 'tempo', ''],
          [8.2, 'move', 'hall_you', 2, 0],
          [8.5, 'way', 'at(0, 0, 0)', .00042, 'ground(48)'],
          [9.3, 'move', 'head_open', 1.7, 0],
        ],
        air: [
          [-.4, 'sound', 'whoosh', { gain: .26, dur: 2.6, pitch: 1.1 }],
          [0, 'key', 'hall_talk', .9],
          [0, 'key', 'hall_spread', 1],
          [.8, 'move', 'hall_mask', 1.4, 1],
          [1, 'move', 'carpet_whole', .1, 0],
          [1.2, 'way', '[0, 1.42, 0]', .6, 'ground(5)'],
          [1.2, 'tempo', 'life'],
          [2.2, 'move', 'hall_air', 4, 1],
          [2.2, 'sound', 'rush', { gain: .22, dur: 3.4 }, 'fresh air'],
          [5, 'move', 'hall_spread', 4, 0],
          [5.2, 'move', 'hall_home', 1.8, 1],
          [8, 'way', '[0, 1.35, 0]', 1.5, 'ground(11)'],
          [9, 'tempo', ''],
        ],
        time: [
          [-2, 'way', '[0, 2, 0]', 8, 'ground(43, -5)'],
          [-.2, 'way', '[0, 200, 0]', 900, 'ground(34, 10)'],
          [0, 'key', 'globe_one', 0],
          [0, 'key', 'globe_plane', 0],
          [.2, 'sound', 'whoosh', { gain: .32, dur: 5, pitch: 1.25 }, 'up to the planes'],
          [2.1, 'way', '[0, 0, 0]', 1.5e6, 'face(47, 8)'],
          [4.2, 'move', 'globe_cut', 2.8, 1],
          [4.4, 'way', 'C', 7.7e6, 'face(36, -36)'],
          [4.4, 'move', 'globe_day', .4, 0],
          [4.8, 'move', 'globe_day', .6, 12],
          [5, 'move', 'globe_dawn', 14, .4],
          [5.4, 'tempo', 'week'],
          [5.4, 'move', 'globe_day', 7.9, 62],
        ],
        last: [
          [1.5, 'way', 'C', 7.5e6, 'face(32, -33)'],
          [2.4, 'move', 'globe_net', 2.4, 0],
          [2.8, 'move', 'globe_one', 2.4, 1],
          [3, 'tempo', ''],
          [7.4, 'way', 'CHI.map((v, i) => .5 * C[i] + .25 * v)', 5.7e6, 'face(27, -33)'],
          [7.6, 'sound', 'link', { gain: .2, pitch: .9 }, 'one link'],
          [8.8, 'mark', 'snap', 'the last link is cut'],
          [8.8, 'move', 'globe_dawn', 3.3, 1],
          [8.8, 'sound', 'snap', { gain: .2, pitch: .9 }, 'cut'],
          [8.9, 'way', 'CHI.map((v, i) => .5 * C[i] + .25 * v)', 5.5e6, 'face(26, -32)'],
          [12, 'way', 'C', 8.3e6, 'face(24, -5)'],
        ],
      },
    },
  ],
};
