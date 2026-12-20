//#from e1_head
// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
HOST.register('exring', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'exring';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
// The story's data and the numbers it quotes (tools/packages/AUTHORING.md, section 3, "A file of data or helpers"): a file of
// sets/ that is not a set. Everything here is made up: a town of points for the first chapters, and a ring of sixty people
// who each know the two on either side, with a few long-distance acquaintances drawn from a fixed seed. Every number the
// story quotes is worked out here from what the sets draw (EXRING_DATA.facts, FACTS in the text).
const EXRING_DATA = (() => {
  // the town of the first two chapters: how many points, and the seed of their draw (K.rng)
  const N = 1500, SEED = 7;
  // the ring: sixty people, each knowing K on either side; up to MAXS shortcuts, in the order they appear
  const RN = 60, K = 2, MAXS = 12;
  // a small seeded draw of our own (the kit's K.rng is not here in Node), so the shortcuts are the same everywhere
  let s = 20261220;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const ringDist = (a, b) => { const d = Math.abs(a - b); return Math.min(d, RN - d); };
  const SHORT = [];
  while (SHORT.length < MAXS) {
    const a = Math.floor(rnd() * RN), b = Math.floor(rnd() * RN);
    // only far-off pairs: at least a quarter of the ring apart, and no pair twice
    if (ringDist(a, b) < RN / 4 || SHORT.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) continue;
    SHORT.push([a, b]);
  }
  // the average number of steps between two people, with the first k shortcuts (breadth-first search from everyone)
  function avgSteps(k) {
    const adj = Array.from({ length: RN }, (_, i) => { const l = []; for (let d = 1; d <= K; d++) l.push((i + d) % RN, (i - d + RN) % RN); return l; });
    for (const [a, b] of SHORT.slice(0, k)) { adj[a].push(b); adj[b].push(a); }
    let sum = 0, pairs = 0, far = 0;
    for (let i = 0; i < RN; i++) {
      const dist = new Array(RN).fill(-1), q = [i]; dist[i] = 0;
      for (let h = 0; h < q.length; h++) for (const j of adj[q[h]]) if (dist[j] < 0) { dist[j] = dist[q[h]] + 1; q.push(j); }
      for (let j = 0; j < RN; j++) if (j !== i) { sum += dist[j]; pairs++; far = Math.max(far, dist[j]); }
    }
    return { avg: sum / pairs, far };
  }
  const BY = []; for (let k = 0; k <= MAXS; k++) BY.push(avgSteps(k));
  // the story shows six shortcuts
  const SHOWN = 6;
  // what the text quotes, computed from the data above
  const facts = { points: N, people: RN, knows: 2 * K, shown: SHOWN, avgNone: BY[0].avg, farNone: BY[0].far, avgShort: BY[SHOWN].avg, farShort: BY[SHOWN].far };
  return { N, SEED, RN, K, MAXS, SHORT, SHOWN, BY, facts };
})();

// The ring of neighbours: sixty people as small spheres on a circle, each linked to the two on either side, and up to twelve
// long-distance acquaintances drawn straight across (EXRING_DATA.SHORT, made up from a seed). circle_r is the ring's radius,
// circle_short how many shortcuts show (eased: the next one fades in as the value passes it), circle_links the neighbours'
// links.
// a number with one decimal as the language on show writes it (4.4, 4,4): the parts' num() gives whole numbers only. Kept
// here, not in an engine file, so the set harness (tools/engine/shot.mjs) has it too; the text and explore mode read it as well
const num1 = x => (Math.round(x * 10) / 10).toLocaleString(LANG === 'en' ? 'en-US' : LANG);
SETS.circle = function (K) {
  const { THREE, clamp, rgb } = K;
  const set = K.newSet('circle');
  const D = EXRING_DATA, n = D.RN, R0 = 0.9;
  // the people: one instanced mesh, one draw
  const people = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 12, 8), K.fade(set, new THREE.MeshStandardMaterial({ color: 0x46d9ff, roughness: 0.4, metalness: 0.1 })), n);
  set.group.add(people);
  // the links: each person to the next K round the ring (n * K segments), then the shortcuts (MAXS segments)
  const nl = n * D.K, ns = D.MAXS, g = K.linesGeo(nl + ns), P = g.attributes.position.array, C = g.attributes.aCol.array, A = g.attributes.aA.array;
  const near = rgb('#46d9ff'), far = rgb('#ffb43b');
  const ends = [];
  for (let i = 0; i < n; i++) for (let d = 1; d <= D.K; d++) ends.push([i, (i + d) % n]);
  for (const e of D.SHORT) ends.push(e);
  for (let s = 0; s < ends.length; s++) { const c = s < nl ? near : far; C.set(c, 6 * s); C.set(c, 6 * s + 3); }
  set.group.add(new THREE.LineSegments(g, K.lines(set)));
  // made once, used in every update: nothing allocated per frame
  const m4 = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1);
  const at = new Float32Array(n * 3), top = [0, 0.3, 0];
  function update(S) {
    const r = R0 * clamp(S.circle_r, 0.3, 1.5), links = clamp(S.circle_links, 0, 1), short = clamp(S.circle_short, 0, ns);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      at[3 * i] = Math.cos(a) * r; at[3 * i + 1] = 0; at[3 * i + 2] = Math.sin(a) * r;
      people.setMatrixAt(i, m4.compose(v.set(at[3 * i], 0, at[3 * i + 2]), q, sc));
    }
    people.instanceMatrix.needsUpdate = true;
    for (let s = 0; s < ends.length; s++) {
      const [a, b] = ends[s];
      P[6 * s] = at[3 * a]; P[6 * s + 1] = 0; P[6 * s + 2] = at[3 * a + 2];
      P[6 * s + 3] = at[3 * b]; P[6 * s + 4] = 0; P[6 * s + 5] = at[3 * b + 2];
      const al = s < nl ? 0.45 * links : clamp(short - (s - nl), 0, 1);
      A[2 * s] = al; A[2 * s + 1] = al;
    }
    g.attributes.position.needsUpdate = true; g.attributes.aA.needsUpdate = true;
    top[2] = -r;
  }
  return Object.assign(set, {
    params: { circle_a: 1, circle_r: 1, circle_short: 0, circle_links: 1 },
    update,
    anchors: { centre: [0, 0, 0], top: () => top },
    labels: [{ text: () => [T('x.short'), T('x.steps', num1(EXRING_DATA.facts.avgShort))], at: 'top', cls: 'amb', alpha: S => clamp(S.circle_short - EXRING_DATA.SHOWN + 1, 0, 1) }],
    cam: { default: [0, 38, 3.4, 0, 0, 0], top: [0, 85, 3.2, 0, 0, 0] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Side'], ['top', 'From above']] }],
    explore() { return { circle_links: 1 }; },
  });
};

// The story's first set, ring (the template's, kept as the made-up town of the first two chapters): points that gather into a
// ball and spread out (its lit core stays off: ring_core 0); how many
// and their seed are the data's (sets/data.js, EXRING_DATA).
// The contract is packages/lbi/src/SPEC.md, "What a set exports": a group, params (names start with the set's key; <key>_a is
// its fade, the engine's), update(S, t) depending only on the params and the time, anchors, labels, cam views,
// controls and explore(c).
SETS.ring = function (K) {
  const { THREE, clamp, lerp, prog } = K;
  const set = K.newSet('ring');
  const r = K.rng(EXRING_DATA.SEED), n = EXRING_DATA.N, g = K.pointsGeo(n), P = g.attributes.position.array, home = new Float32Array(n * 3), far = new Float32Array(n * 3), when = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const u = K.unit(r), d = 0.55 + 0.15 * r(), f = 1 + 0.5 * r();
    home.set([u[0] * d, u[1] * d, u[2] * d], 3 * i); far.set([u[0] * d * f, u[1] * d * f, u[2] * d * f], 3 * i);
    g.attributes.aCol.array.set(K.ramp([[0, K.rgb('#46d9ff')], [1, K.rgb('#ff5ad9')]], r()), 3 * i);
    g.attributes.aSize.array[i] = 0.02 + 0.025 * r();
    when[i] = r();
  }
  set.group.add(new THREE.Points(g, K.points(set)));
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 2), K.fade(set, new THREE.MeshStandardMaterial({ color: 0xffb43b, roughness: 0.45, metalness: 0.1 })));
  set.group.add(core);
  const A = g.attributes.aA.array;
  return Object.assign(set, {
    // (ring_size and ring_core: explore mode's Size slider and Core switch drive them, each a field of XDEF that names its
    // param, engine/e4_explore.js. The story keys neither, so it plays with these defaults, the whole ball and its core,
    // all through: a param's default here is its value in the story unless timeline.json keys it; explore mode starts
    // from the fields' first)
    params: { ring_a: 1, ring_grow: 1, ring_spread: 0, ring_size: 1, ring_core: 0 },
    update(S, t) {
      const s = clamp(S.ring_spread, 0, 1), z = S.ring_size;
      for (let i = 0; i < n; i++) {
        A[i] = prog(S.ring_grow, when[i] * 0.8, when[i] * 0.8 + 0.2);
        for (let j = 0; j < 3; j++) P[3 * i + j] = lerp(home[3 * i + j], far[3 * i + j], s) * (0.9 + 0.1 * A[i]) * z;
      }
      g.attributes.position.needsUpdate = true; g.attributes.aA.needsUpdate = true;
      core.rotation.set(t * 0.3, t * 0.4, 0);
      core.scale.setScalar((0.6 + 0.4 * clamp(S.ring_grow, 0, 1)) * z * clamp(S.ring_core, 0, 1));
      core.visible = S.ring_core > 0.01;
    },
    anchors: { core: [0, 0.25, 0], edge: () => [0.8, 0.3, 0] },
    labels: [{ text: ['Core', 'a lit mesh'], at: 'edge', cls: 'amb', alpha: S => prog(S.ring_grow, 0.6, 1) * clamp(S.ring_core, 0, 1) }],
    cam: { default: [20, 14, 3.6, 0, 0, 0], close: [35, 8, 2.6, 0, 0, 0] },
    controls: [
      { key: 'view', label: 'View', options: [['default', 'Whole'], ['close', 'Close']] },
      { key: 'spread', label: 'Points', options: [['0', 'Gathered'], ['1', 'Spread out']] },
    ],
    explore(c) { return { ring_grow: 1, ring_spread: c.spread === '1' ? 1 : 0 }; },
  });
};

// ============================================================= TIMELINE ==
// the timeline as data: src/timeline.json, pasted by the build with its fingerprint (tools/engine/SPEC.md, "The timeline as data")
const TIMELINE = {"v":1,"chapters":[{"key":"title","name":"A town","a":0,"b":20},{"key":"grow","name":"Next door","a":20,"b":38},{"key":"short","name":"Shortcuts","a":38,"b":64}],"start":{"ring_grow":0,"ring_spread":0,"ring_core":0,"circle_r":0.55,"circle_links":0,"circle_short":0},"ev":[{"t":0,"on":"camera","what":"cam","set":"ring","view":"default","spin":-20},{"t":0.2,"on":"ring","what":"show","dur":1.8},{"t":0.6,"on":"panel","what":"line","line":"title.title"},{"t":1.6,"on":"panel","what":"line","line":"title.lede"},{"t":2,"on":"ring_grow","what":"ramp","dur":8,"from":0,"to":1},{"t":2,"on":"sound","what":"cue","name":"patter","set":"ring","at":"core","opt":{"dur":8,"gain":0.35},"note":"the people appear"},{"t":3,"on":"panel","what":"line","line":"title.points","dur":8.5},{"t":6,"on":"panel","what":"line","line":"title.set","dur":5.5},{"t":6,"on":"labels","what":"label","set":"ring","at":"edge","html":"{lbl.set}","dur":10,"cls":"cyn"},{"t":12,"on":"panel","what":"line","line":"title.copy"},{"t":15,"on":"panel","what":"line","line":"title.credits"},{"t":19,"on":"camera","what":"cam","set":"ring","view":"default","spin":10,"ease":"spin"},{"t":20.6,"on":"panel","what":"line","line":"grow.title"},{"t":21,"on":"ring_spread","what":"ramp","dur":7,"from":0,"to":1},{"t":21,"on":"sound","what":"cue","name":"whoosh","set":"ring","at":"core","note":"the town spreads out"},{"t":21.5,"on":"panel","what":"line","line":"grow.spread"},{"t":22,"on":"camera","what":"cam","set":"ring","view":"close","spin":-6},{"t":28,"on":"panel","what":"line","line":"grow.far"},{"t":36,"on":"camera","what":"cam","set":"ring","view":"close","spin":8,"ease":"spin"},{"t":37.5,"on":"ring","what":"hide","dur":1.5},{"t":38,"on":"camera","what":"cam","set":"circle","view":"default","spin":-15},{"t":38.5,"on":"circle","what":"show","dur":1.5},{"t":38.6,"on":"panel","what":"line","line":"short.title"},{"t":39,"on":"circle_r","what":"ramp","dur":4,"from":0.55,"to":1,"note":"the ring opens out"},{"t":40,"on":"panel","what":"line","line":"short.near","dur":8},{"t":40.5,"on":"circle_links","what":"ramp","dur":3,"from":0,"to":1},{"t":40.5,"on":"sound","what":"cue","name":"link","set":"circle","at":"centre","opt":{"gain":0.35},"note":"the neighbours' links"},{"t":44,"on":"panel","what":"line","line":"short.steps","dur":4},{"t":48,"on":"panel","what":"line","line":"short.far"},{"t":49,"on":"circle_short","what":"ramp","dur":6,"from":0,"to":6,"note":"six shortcuts, one after another"},{"t":49,"on":"sound","what":"cue","name":"snap","set":"circle","at":"centre","opt":{"gain":0.4},"note":"the first shortcut"},{"t":50,"on":"camera","what":"cam","set":"circle","view":"top","spin":0},{"t":55.5,"on":"panel","what":"line","line":"short.small"},{"t":60,"on":"panel","what":"line","line":"short.explore"},{"t":61.5,"on":"panel","what":"line","line":"short.go"},{"t":64,"on":"camera","what":"cam","set":"circle","view":"top","spin":12,"ease":"spin"}],"fp":"7d28a12b","narration":{"sync":[[0,0],[3.3,3],[9.51,6],[24.91,20],[44.71,38],[46.91,40],[52.22,44],[56.94,48],[74.54,64]],"ends":{"title":19.15,"grow":37.6,"short":71}}};

// ================================================================= TEXT ==
// the story's words by key and language: src/text.json, pasted by the build (tools/engine/SPEC.md, "Translations as data (T1)")
const TEXT = {"langs":["en","de"],"strings":{"ch.title":{"en":"A town","de":"Eine Stadt"},"ch.grow":{"en":"Next door","de":"Nebenan"},"ch.short":{"en":"Shortcuts","de":"Abkürzungen"},"title.h1":{"en":"A ring of neighbours","de":"Ein Ring von Nachbarn"},"title.lede":{"en":"Who you know, and how far away everyone else is","de":"Wen man kennt, und wie weit alle anderen entfernt sind"},"title.points":{"en":"Picture a town of {0} people. Each dot is one of them.","de":"Stellen Sie sich eine Stadt mit {0} Menschen vor. Jeder Punkt ist einer von ihnen."},"title.set.name":{"en":"Made up","de":"Erfunden"},"title.set":{"en":"the town, its people and their friends are invented for this story","de":"die Stadt, ihre Menschen und deren Freunde sind für diese Geschichte ausgedacht"},"title.copy":{"en":"Most of the people we know live close by.","de":"Die meisten Menschen, die wir kennen, wohnen in der Nähe."},"title.credits":{"en":"An example story made from the app's template. Every number is worked out from what you see.","de":"Eine Beispielgeschichte aus der Vorlage der App. Jede Zahl wird aus dem berechnet, was Sie sehen."},"grow.title":{"en":"Only the ones next door","de":"Nur die von nebenan"},"grow.spread":{"en":"Spread the town out, and each person knows only their neighbours.","de":"Verteilen wir die Stadt, und jeder kennt nur seine Nachbarn."},"grow.far":{"en":"A message from one side to the other passes from hand to hand.","de":"Eine Nachricht von einer Seite zur anderen geht von Hand zu Hand."},"short.title":{"en":"A few long friendships","de":"Ein paar weite Freundschaften"},"short.near":{"en":"Here are {0} people in a ring. Each knows {1}: two on either side.","de":"Hier sind {0} Menschen in einem Ring. Jeder kennt {1}: zwei auf jeder Seite."},"short.steps":{"en":"A message takes {0} steps on average, and up to {1}.","de":"Eine Nachricht braucht im Schnitt {0} Schritte, höchstens {1}."},"short.far":{"en":"Now give {0} people one friend far away, across the ring.","de":"Geben wir nun {0} Menschen einen Freund weit weg, quer über den Ring."},"short.small":{"en":"The average falls to {0} steps, and the longest trip to {1}. A few long links make a small world.","de":"Der Schnitt fällt auf {0} Schritte, der längste Weg auf {1}. Wenige lange Verbindungen machen die Welt klein."},"short.say":{"en":"Now a message needs about {0} steps, not {1}. A few long links make the world small.","de":"Jetzt braucht eine Nachricht etwa {0} Schritte statt {1}. Wenige lange Verbindungen machen die Welt klein."},"short.explore":{"en":"Explore mode follows: add the shortcuts one at a time.","de":"Danach der Erkundungsmodus: fügen Sie die Abkürzungen eine nach der anderen hinzu."},"short.go":{"en":"Explore","de":"Erkunden"},"lbl.set":{"en":"<b>One person</b> · one dot","de":"<b>Ein Mensch</b> · ein Punkt"},"tab.scenes":{"en":"Scene","de":"Szene"},"scene.ring":{"en":"Town","de":"Stadt"},"scene.ring.about":{"en":"A made-up town of points. Gather them or spread them out.","de":"Eine erfundene Stadt aus Punkten. Sammeln oder verteilen Sie sie."},"scene.circle":{"en":"Ring","de":"Ring"},"scene.circle.about":{"en":"{0} people in a ring, each knowing {1}. Add long-distance friends and watch the steps fall.","de":"{0} Menschen in einem Ring, jeder kennt {1}. Fügen Sie Freunde in der Ferne hinzu und sehen Sie die Schritte fallen."},"x.size":{"en":"Size","de":"Größe"},"x.short":{"en":"Shortcuts","de":"Abkürzungen"},"x.steps":{"en":"{0} steps on average","de":"{0} Schritte im Schnitt"}}};

// the sets, in the order the build names them (src/build.mjs), written by the build (tools/engine/SPEC.md, "One list of sets")
const SET_ORDER = ['circle', 'ring'];

//#from e2_scene
//#use head GL
// (SET_ORDER, the sets in the order the story shows them: the build writes it from build.mjs's list, unless the story
// declares its own; tools/engine/SPEC.md, "One list of sets")
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
//#use STRIP_FIT FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
//#from e3_story
// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is
// shared (the group @story-std: tools/engine/SPEC.md, "The standard story and explore mode"); a part it brings that the
// story writes itself is dropped on its line (//#use @story-std -FIT, then const FIT = { ... }). The sets are listed once,
// in build.mjs, which writes SET_ORDER from that list. The chapters and the timed changes are data: timeline.json in this
// folder (src/timeline.json in a package; tools/packages/AUTHORING.md, section 4): each chapter's key, the name on the
// timeline, and where it begins and ends, on story time (seconds), and every event (a set shown, a param ramped, a camera
// waypoint, a label, a panel line, a sound cue). Retime a copy in the studio's lane view and bake it back with
// node tools/engine/bake.mjs <key>. The narration's timing is the timeline's too, its narration (tools/engine/SPEC.md, "The
// narration as data"): the story's own clock until node tools/voice/narrate.mjs <key> writes a synthetic voice's there,
// spoken from each line's data-say (else its words; data-say="" keeps a line silent: tools/voice/README.md, "The script").
// The words are data too: text.json in this folder (src/text.json; tools/engine/SPEC.md, "Translations as data (T1)";
// tools/packages/AUTHORING.md, section 15), each by its key in each of the story's languages ("langs": ["en"]: a language
// more is a column more, every key in it, and the build refuses a key without it), read here by T('<key>', ...values)
// ({0}, {1} ... filled in), a chapter's name by ch.<key>, a label's words by {<key>} in the timeline's label
//#use head
// the story's words by key and language (T1: src/text.json), before the chapters, which are named in the language on show
//#use LANGS langStart LANG T num chName langSwitch storyPanel langRows setLang
// the chapters and the narration's timing, both the timeline's data (src/timeline.json: its chapters and its narration)
//#use TL_KINDS tlNorm tlChapters~2 TLX CH tlNarration storyT narrT T_END chNarrT
//#use DEF_MORE C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
//#use FIT narrowOf anchorOf API f2 word listOf inkCol swCol
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label~2 sfxSpan buildSetLabels labelText
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = { ring: { default: 1.15 } };
// A globe story (the Earth as a set, labels pinned to places and faded behind it, a legend; needs 320): start from the
// globe template instead, tools/packages/template-globe (tools/packages/AUTHORING.md, section 13, "A globe story")
const CYAN = '#46d9ff', AMBER = '#ffb43b', MAGENTA = '#ff5ad9';
// the numbers the story quotes, computed once from the data (sets/data.js), never typed into the text
const FACTS = EXRING_DATA.facts;

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line
// carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it comes in (and, with a dur,
// when it goes; else at its chapter's end, and in the last chapter never). The headset's panel cannot scroll, so no
// chapter shows more than fits at once: parts that take turns in one place (turns), each fading out as the next comes.
function storyHTML() {
  const step = (line, col, b, text) => `<li data-line="${line}" data-col="${col}" style="border-left-color:${swCol(col)}"><b style="color:${inkCol(col)}">${esc(b)}</b>${text}</li>`;
  const turns = (...parts) => `<div style="display:grid">${parts.map(p => `<div style="grid-area:1/1">${p}</div>`).join('')}</div>`;
  return {
    title: `<h1 data-line="title.title" data-say="">${T('title.h1')}</h1>
      <p class="lede" data-line="title.lede" data-say="">${T('title.lede')}</p>
      ${turns(`<p data-line="title.points">${T('title.points', num(FACTS.points))}</p>
        <ul class="steps">${step('title.set', CYAN, T('title.set.name'), T('title.set'))}</ul>`,
      `<p data-line="title.copy">${T('title.copy')}</p>
        <p class="credits" data-line="title.credits">${T('title.credits')}</p>`)}`,
    grow: `<h2 data-line="grow.title" data-say="">${T('grow.title')}</h2>
      <p data-line="grow.spread">${T('grow.spread')}</p>
      <p data-line="grow.far" class="amber">${T('grow.far')}</p>`,
    short: `<h2 data-line="short.title" data-say="">${T('short.title')}</h2>
      ${turns(`<p data-line="short.near">${T('short.near', num(FACTS.people), num(FACTS.knows))}</p>
        <p data-line="short.steps">${T('short.steps', num1(FACTS.avgNone), num(FACTS.farNone))}</p>`,
      `<p data-line="short.far">${T('short.far', num(FACTS.shown))}</p>
        <p data-line="short.small" class="amber" data-say="${esc(T('short.say', num(Math.round(FACTS.avgShort)), num(Math.round(FACTS.avgNone))))}">${T('short.small', num1(FACTS.avgShort), num(FACTS.farShort))}</p>`)}
      <p data-line="short.explore" class="credits">${T('short.explore')}</p>
      <p data-line="short.go"><button class="btn primary" id="btnGoExplore" type="button">${T('short.go')}</button></p>`,
  };
}
// the story panel's sections from storyHTML() with the language switch (when the story has more than one language), then
// everything timed, built from the data (@story-end). What is worked out from the data rather than placed goes in a function
// storyTimed() of the story's own (hello's pulses along a path, timed from one of the data's ramps by tlAt), and the values
// the data names as "$name" in storyVals()
function buildStory() {
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
// ================================================================ EXPLORE ==
// Explore mode: each scene (a set) with its own controls (the set's controls, as buttons), in one tab. A story adds tabs
// of its own: an entry in TABS and its pane described once in PANES (the page's pane and the headset's both come from it),
// and what it picks as a field of XDEF, which X, the shared state and the panel's signature then take by themselves
// (tools/packages/AUTHORING.md, section 5). The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The
// standard story and explore mode"); a story adds to it with functions of its own, exploreMore(tg, c) (what a field's
// param cannot say) and tabPicked(k), and drops a part it writes itself on the group's line (-name: a story with things to
// pick, -pickWith -pickPos -pickText -choosePick; packages/hello)
// the scenes: [set, name, words]; each a set of build.mjs's list. Their words, as the tabs' names, are the story's (text.json:
// scene.<set> and scene.<set>.about, tab.<tab>), named again by the language switch (setLang)
const SCENES = [
  ['circle', T('scene.circle'), T('scene.circle.about', num(EXRING_DATA.facts.people), num(EXRING_DATA.facts.knows))],
  ['ring', T('scene.ring'), T('scene.ring.about')],
];
const TABS = [['scenes', T('tab.scenes')]];
// the shared state beyond the tab, the scene and the sets' controls, each field once: { <name>: { first, kind, in, ok, set,
// num, toggle, param } } (kind 'int', 'num', 'str' or 'bool', with '|null' where null is allowed; in: the values allowed;
// ok(x): a test; set(x, ui): its setter, ui true when changed here by hand (unstated: the value put into X)). A field may
// carry its control, said once: num, a slider (its ends also check a room's value), or toggle, a switch ('<its words>: on'
// or 'off'); and param, the set's param it drives in explore mode (a true or false as 1 or 0; or a function of the value,
// v => ({ <set>_<param>: ... })). PANES places each with a row { field: '<name>' } (tools/engine/SPEC.md, "Each control
// described once"). A pick would be a field too, as hello's two people: pick: { first: null, kind: 'int|null', ok: i => i <
// 60, set: i => selectPick(i, false) }
const XDEF = {
  size: { first: 1, kind: 'num', num: { label: () => T('x.size'), min: 0.5, max: 1.5, step: 0.05, text: v => Math.round(v * 100) + '%' }, param: 'ring_size' },
  short: { first: EXRING_DATA.SHOWN, kind: 'int', num: { label: () => T('x.short'), min: 0, max: EXRING_DATA.MAXS }, param: 'circle_short' },
};
// the shape of the shared state (FORMAT is the app's: a package that changes its state's shape raises it, and a room's
// state of another v is ignored; the build records the shape in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// each tab's pane described once, a list of rows (or a function giving one, so its words follow the state), from which the
// page's pane and the headset's are both drawn (tools/packages/AUTHORING.md, section 5). The Scene tab: the shared rows
// (sceneRows: the scenes when there are several, the scene's words and each of its controls), then XDEF's two controls, and
// the language switch where the story has more than one language (langRows: none with one)
const PANES = { scenes: () => [...sceneRows(),
  { field: 'short', when: () => X.scene === 'circle' },
  { big: () => T('x.steps', num1(EXRING_DATA.BY[X.short].avg)), when: () => X.scene === 'circle' },
  { field: 'size', when: () => X.scene === 'ring' }, ...langRows()] };
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst X XS STEP orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
// each control described once (F4): a field's slider, switch and param, from XDEF
//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams
//#use exploreTargets~2 exploreStep pushState openScene setCtl ctlSound showView flyTo orbitStep flyNear sceneCtl
//#use collabView collabSetView xOk~2 xApply collabState collabApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter updateExtraLabels
// nothing to pick: a story with things to pick drops these four (-pickWith -pickPos -pickText -choosePick), writing its own
//#use pickWith pickPos pickText choosePick
//#use _rc pickAt bindCanvas
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
//#use sigMainS
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes): the tab,
// the scene, the controls and XDEF's fields, and sigMainXS()'s terms where the story declares it
//#use sigMainX
// the parts' settings: the station's story and the panel's title, story.json's (XR_HERE, XR_TITLE), a point's lines
// at most and its colour on the headset's panel (XR_STEP_LINES 4, XR_STEP_COL amber), each chip in its own font
// (FLOW_BOLD); a story with its own value writes that const here and takes the name off this line
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
//#use xrHint drawMain
// under the story the line and the hint, and with more than one language the language switch (T1)
//#use drawMainFoot

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the panes described once (PANES, in e4_explore.js), drawn as the
// page's (drawPane)
//#use drawTabPane drawPane flow head~2 vSlider stats

//#use sigFoot drawFoot drawFootX
// (the parts the rows of PANES draw with, added by the build: tools/engine/SPEC.md, "The row parts the build adds")
//#use numRow
//#from e7_app
//#use AUD
// ------------------------------------------------------------- narration --
// Captions only, unless the package has a recording, audio/narration.mp3 (the narration's timing matches the story to it:
// src/timeline.json's narration since F6, which tools/voice/narrate.mjs writes with the recording; NARRATION_SYNC in
// e3_story.js before): it plays once the index lists it, and without one no request for it is made. (T1) A recording a
// language: audio/narration.mp3 for the first, audio/narration-<language>.mp3 for another (the first's where it has none),
// changed with the language (audioLang)
//#use narrationName narrationFile~2 hasNarration~2 audioInit~2 audioLang
//#use audioSync audioFollow audioLabel audioToggle SLIDE slidesOn slideStop slideVoice slideStep slideTail slideSound
//#use slideNext slideToggle slideSig slideDOM SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
//#use sfxPos
// ================================================================== APP ==
const APP = {
  mode: 'story', t: 0, playing: true,
  seek(t) { this.t = clamp(t, 0, T_END - 0.01); if (this.mode !== 'story') this.enterStory(this.t); },
  togglePlay() { if (this.mode !== 'story') return; if (this.t >= T_END - 0.05) this.t = 0; this.playing = !this.playing; },
  enterExplore() {
    if (this.mode === 'explore') return;
    this.mode = 'explore';
    document.body.classList.add('exploring');
    $('#btnMode').textContent = 'Replay story';
    // carry on from what the story shows: its look, its camera, its scene
    const ts = storyT(this.t), S = storyState(ts);
    for (const n in DEF) XS[n] = S[n];
    // (the set on show, or the one about to come: a short fade between two of the same set's views shows none)
    const S2 = storyState(Math.min(ts + 1.5, T_END));
    let best = SET_ORDER[0], ba = 0;
    for (const k of SET_ORDER) { const a = Math.max(S[k + '_a'], 0.9 * S2[k + '_a']); if (a > ba + 0.01 && SCENES.some(s => s[0] === k)) { ba = a; best = k; } }
    // the story's view, taken back into the set's own frame (explore shows sets unturned)
    const v = storyCam(ts).slice(0, 6), r = -setYaw(best, ts) * D2R, x = v[3], z = v[5];
    v[0] += r / D2R; v[3] = x * Math.cos(r) + z * Math.sin(r); v[5] = -x * Math.sin(r) + z * Math.cos(r);
    orbit.cur = v; orbit.to = null;
    X.scene = best; X.t0 = performance.now();
    // and pick the scene's controls that come closest to what the story was showing
    const s = GL.sets[best];
    X.ctl[best] = {};
    for (const ct of ctlsOf(best)) {
      let bo = ct.options[0][0], bd = Infinity;
      for (const [v] of ct.options) {
        const c = { t: 1e3 };
        for (const c2 of s.controls || []) c[c2.key] = c2 === ct ? v : ctlValue(best, c2);
        const tg = s.explore ? s.explore(c) : {};
        let d = 0;
        for (const n in tg) if (n in S && !n.endsWith('_a')) d += (tg[n] - S[n]) ** 2;
        if (d < bd) { bd = d; bo = v; }
      }
      X.ctl[best][ct.key] = bo;
    }
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    showTab(X.tab); pushState(); renderAll();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    NEXT.length = 0; pushState();
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

//#use lastNow EXV
//#use frameLife pageIdle frame applyTheme LOAD init loadStep warm
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  // the shared start (initStart, initKeys, initPlay): the theme, the buttons, the space bar, playing or paused, and hp, the
  // address's fields (&t read)
//#use initStart initKeys initPlay
  if (hp.has('explore')) {
    APP.enterExplore();
    // #<key>&explore&scene=<set>&<control key>=<option> (an option by its key or its name), &tab=<tab>, &now (no easing)
    const sc = hp.get('scene');
    if (sc && GL.sets[sc]) openScene(sc, false);
    orbit.cur = view(X.scene, viewCam(X.scene) || 'default'); orbit.to = null;
    for (const c of ctlsOf(X.scene)) {
      const q = String(hp.get(c.key) || '').toLowerCase(), o = q && c.options.find(([v, n]) => v.toLowerCase() === q || String(n).toLowerCase() === q);
      if (o) setCtl(X.scene, c.key, o[0]);
    }
    if (hp.get('tab') && TABS.some(t => t[0] === hp.get('tab'))) pickTab(hp.get('tab'));
    if (hp.has('now')) { Object.assign(XS, exploreTargets()); orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
    renderAll();
  }
  // the frame loop, a headset session taken over, the loading card gone
//#use initGo
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story (storyReturn: the inputs, the caption, the shared room's hooks, arrangements,
// peek and dispose)
//#use storyReturn
});
