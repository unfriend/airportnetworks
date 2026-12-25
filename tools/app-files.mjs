// The app's files: the one list a person edits (17 December 2026, the modularity and code review, plan row MR, row 1).
// Every other list of them comes from here:
//   sw.js SHELL (the offline copy), index.html's HOST.mods FILES, HOW and MODS_FP, and relay/api/files.mjs's APP_FILES, APP_DIRS
//   and APP_DEEP and its --watch list SHELL_FILES are text stamped from this by node tools/release.mjs (a page, the service
//   worker and the relay's image cannot import it: no build step, and the image holds no tools/), and its --check fails
//   when one is out of step;
//   tools/release.mjs (the shell's fingerprint), tools/live.mjs (its copy of the app), tools/spec/scan.mjs (the shell's
//   files it reads), tools/docs/arch.mjs (the architecture page) and tools/bench/cmd/overlay.mjs (what is never overlaid)
//   import it, through tools/lib/app-files.mjs, which holds the code that reads it.
// A module here, not JSON, so each entry can say why in a comment; it is data only.
//
// Adding a file the app needs: its entry in FILES (cache: true for the offline copy), then node tools/release.mjs.
// Adding a module HOST.mods loads: its file in FILES and its line in MODULES (its link, after and makes there too, which
// the page's HOW table is stamped from), node tools/release.mjs, and the call site (HOST.mods.load('<key>')). A new file
// then needs a new VERSION in sw.js, as every shell change does.

// FILES, in sw.js SHELL's order (the entries cached, then the ones only the relay serves). Each entry:
//   file     the path from the app's root: '' is the app's own address ('./'); 'icons/' a folder whose files (files) are
//            each cached, written on a line of their own in SHELL
//   cache    true: in sw.js SHELL, so the installed app has it offline; false: served by the relay only (why says why)
//   kind     'app' (the app's own), 'release' (the release's notes the page reads), 'notice' (licences and notes that go
//            with every copy), 'page' (a page beside the app, not part of it)
//   shell    its place in the shell's fingerprint (tools/release.mjs: version.json's shell id; never reorder these, or
//            the id changes and every page is asked to reload; a file that leaves leaves a gap, never renumbered); the
//            relay's --watch tells a change to it as the shell's
//   watch    the relay's --watch tells a change to it as the shell's though it is not in the fingerprint (sw.js)
//   scan     read by the three.js spec's scan (tools/spec/scan.mjs SHELL_FILES: the shell's own code)
//   role     [what it gives, when it loads] on the architecture page (tools/docs/arch.mjs; HTML)
//   stories  the place of the story files in SHELL: stories/list.js and each page of its STORY_EXTRA (the studio), written
//            from stories/list.js (roles: theirs on the architecture page)
export const FILES = [
  { file: '', cache: true, kind: 'app' },   // (the app's address: an installed app opens it)
  { file: 'index.html', cache: true, kind: 'app', shell: 1, scan: true, role: ['the page: <code>HOST</code>, the one renderer and any VR or AR session, loading and swapping stories, the menu, settings, sound, live updates', 'the page itself'] },
  { file: 'sfx.js', cache: true, kind: 'app', shell: 10, scan: true, role: ['the sound effects (<code>HOST.sfx</code>, played by <code>HOST.audio.fx</code>)', 'at start'] },
  { file: 'occlusion.js', cache: true, kind: 'app', shell: 11, scan: true, role: ['real walls hiding the scene in AR (<code>HOST.occlusion</code>)', 'when a headset session is asked for'] },
  { file: 'shared.js', cache: true, kind: 'app', shell: 2, scan: true, role: ['shared rooms and the headset menu (<code>HOST.room</code>, <code>HOST.collab</code>, <code>FORMAT</code>)', 'at start'] },
  { file: 'home.js', cache: true, kind: 'app', shell: 3, scan: true, role: ['the headset Stories screen (<code>HOST.home</code>), built from <code>tools/home/</code>', 'at start'] },
  { file: 'engine.js', cache: true, kind: 'app', shell: 15, scan: true, role: ['the shared parts and the kit; puts a story together when it opens (<code>HOST.engine</code>)', 'when a story opens'] },
  { file: 'globe-land.js', cache: true, kind: 'app', shell: 16, role: ['the globe\'s land, kept out of <code>engine.js</code> (<code>HOST.globeLand</code>)', 'beside <code>engine.js</code>, only for a story whose parts name it'] },
  { file: 'film-layer.js', cache: true, kind: 'app', shell: 22, role: ['the film stories\' shared layer, kept out of <code>engine.js</code>: the load in turns, the reader of model files, the page\'s lens, and the light and the makers of its things (<code>HOST.filmLayer</code>)', 'beside <code>engine.js</code>, only for a story whose parts name one of its'] },
  { file: 'ik.js', cache: true, kind: 'app', shell: 18, scan: true, role: ['the mannequin\'s arms and legs (<code>makeIK</code>)', 'by <code>shared.js</code>, when people\'s bodies are shown'] },
  { file: 'bodies.js', cache: true, kind: 'app', shell: 19, scan: true, role: ['people\'s bodies in a room (<code>HOST.bodies</code>)', 'by <code>shared.js</code>, after <code>ik.js</code>'] },
  { file: 'flight.js', cache: true, kind: 'app', shell: 20, scan: true, role: ['the VR goggles\' game (<code>HOST.flight</code>)', 'by a page that offers the goggles (the studio)'] },
  { file: 'chooser.js', cache: true, kind: 'app', shell: 21, scan: true, role: ['what the right stick\'s double click opens where two or more extras claim it (<code>HOST.chooser</code>)', 'as a headset session begins, by the extras\' slot'] },
  { file: 'proteins.html', cache: true, kind: 'app', role: ['old links: a redirect to the story', 'only by an old link'] },   // (with spatial.html: one row on the architecture page)
  { file: 'spatial.html', cache: true, kind: 'app' },
  { stories: true, cache: true, kind: 'app', scan: true, roles: {
    'stories/list.js': ['<code>STORY_EXTRA</code>: the pages that are not stories (the studio)', 'at start'],
    'stories/studio.js': ['the studio (<code>HOST.register(\'studio\')</code>)', 'when <code>#studio</code> opens'],
  } },
  { file: 'lowpoly.js', cache: true, kind: 'app', role: ['the shell\'s own miniatures (<code>LOWPOLY_MODELS</code>)', 'when cards are drawn'] },
  { file: 'three.min.js', cache: true, kind: 'app', shell: 4, role: ['three.js r187, vendored: the copy every device loads (since the flip; r128 until then) unless developer mode asks for r128', 'at start, unless the chooser in the page takes r128 instead'] },
  { file: 'three-compat.js', cache: true, kind: 'app', shell: 7, role: ['the bridge between the two copies of three.js (<code>THREE.COMPAT</code>): r128 learns the newer names, r187 keeps r128\'s look', 'at start, after three.js'] },
  { file: 'peerjs.min.js', cache: true, kind: 'app', shell: 8, role: ['PeerJS 1.5.5, vendored', 'by <code>shared.js</code>, only for a peer-to-peer room'] },
  { file: 'output.js', cache: true, kind: 'app', shell: 9, scan: true, role: ['the output page: a room\'s stage output (<code>HOST.out</code>)', 'by <code>shared.js</code>, when output starts'] },
  // (the studio's two parts loaded on demand, v226, built by tools/studio/build.mjs; since the flip (three.js stage 1, step
  // 10) three.min.js is r187, so r187's three parts are cached too: an offline device runs r187, and the studio waits for
  // studio-core187.js before its first model. The r128 parts stay until r128 goes, step 11)
  { file: 'stories/studio-convert.js', cache: true, kind: 'app', scan: true, role: ['the studio\'s converter on r128: model loaders, GLB export', 'when converting on a page on r128'] },
  { file: 'stories/studio-edit.js', cache: true, kind: 'app', scan: true, role: ['the studio\'s arrows for moving things on a page, on r128', 'when editing on a page on r128'] },
  { file: 'stories/studio-core187.js', cache: true, kind: 'app', role: ['r187\'s own model loaders for the studio (three.js stage 1)', 'when <code>#studio</code> opens'] },
  { file: 'stories/studio-convert187.js', cache: true, kind: 'app', role: ['the studio\'s converter: model loaders, GLB export', 'when converting on a page'] },
  { file: 'stories/studio-edit187.js', cache: true, kind: 'app', role: ['the studio\'s arrows for moving things on a page', 'when editing on a page'] },
  { file: 'manifest.webmanifest', cache: true, kind: 'app', role: ['the install manifest', 'with the page'] },
  { file: 'icons/', cache: true, kind: 'app', files: ['icon-192.png', 'icon-512.png', 'maskable-512.png', 'apple-touch-icon.png', 'favicon-32.png'], role: ['the app\'s icons', 'with the page'] },
  { file: 'fonts/', cache: true, kind: 'app', files: ['B612-Regular.woff2', 'B612-Bold.woff2', 'B612-Italic.woff2'], role: ['B612, the app\'s font', 'with the page'] },

  // served by the relay only
  { file: 'sw.js', cache: false, kind: 'app', watch: true, scan: true, role: ['the service worker: the offline copy (<code>VERSION</code>, <code>SHELL</code>)', 'registered by the page'],
    why: 'the service worker updates itself, and is never part of its own copy' },
  { file: 'three-r128.min.js', cache: false, kind: 'app', shell: 5, role: ['three.js r128, vendored: the copy every device ran until the flip, kept beside r187 until the owner says it goes', 'at start instead of <code>three.min.js</code>, only where developer mode asks for it; not in the offline copy'],
    why: 'r128 is a developer-mode device\'s choice, fetched online: offline the chooser falls back to r187' },
  { file: 'three-r187.min.js', cache: false, kind: 'app', shell: 6, role: ['three.js r187 again, the same bytes as <code>three.min.js</code>: kept for the pages from before the flip', 'only by a page from before the flip whose device asked for r187; not in the offline copy'],
    why: 'r187\'s bytes again, kept for the shells from before the flip' },
  { file: 'three.LICENSE.txt', cache: false, kind: 'notice' },
  { file: 'PEERJS-LICENSE.txt', cache: false, kind: 'notice' },
  { file: 'README.txt', cache: false, kind: 'notice' },
  { file: 'version.json', cache: false, kind: 'release', why: 'live updates ask for it afresh about once a minute (HOST.live)' },
  { file: 'whatsnew.json', cache: false, kind: 'release', why: 'developer mode\'s box of what is new, read online' },
  { file: 'LICENSE', cache: false, kind: 'notice', why: 'the project\'s licence and notices go with every copy of the app the relay serves' },
  { file: 'NOTICE.md', cache: false, kind: 'notice' },
  { file: 'logbook.html', cache: false, kind: 'page', why: 'the developer logbook\'s page, not the app\'s: it reads the scene logbook, behind the password; tools/logbook/' },
  { file: 'logbook.js', cache: false, kind: 'page' },
  { file: 'logbook.css', cache: false, kind: 'page' },
  { file: 'headsets.html', cache: false, kind: 'page', why: 'the headset overview, a page for a laptop or tablet beside the logbook: it reads /api/bench behind the password; tools/bench/SPEC.md 41' },
  { file: 'headsets.js', cache: false, kind: 'page' },
  { file: 'headsets.css', cache: false, kind: 'page' },
  { file: 'architecture.html', cache: false, kind: 'page', why: 'the architecture page, a public page beside the app: written by tools/docs/arch.mjs, static' },
];

// The shell's modules loaded on demand (HOST.mods, tools/shell/index/11-modules-extras-and-miniatures.js), in the order of
// the page's FILES table. Each: key (HOST.<key>, and HOST.mods.load('<key>')), file (in FILES above, cached), link (the
// HOST.<link> it is handed as it comes, linked()), dev (only developer mode loads it), needs (the modules it comes
// beside: engine.js's parts kept apart, fetched with it by HOST.loadLate), after (the modules HOST.mods loads first),
// makes (the global the file makes, where it makes no HOST.<key>). link, after and makes are stamped into the page's
// HOW table; the one loader (17 December 2026, plan row MR, row 10) took the last four in, each had a loader of its own
export const MODULES = [
  { key: 'occlusion', file: 'occlusion.js', dev: false },   // (when a headset session is asked for)
  { key: 'engine', file: 'engine.js', dev: false },   // (the engine in the shell, v276: a story whose index entry says engine)
  { key: 'globeLand', file: 'globe-land.js', dev: false, needs: ['engine'] },   // (parts kept out of engine.js: fetched beside it, joined to its parts)
  { key: 'filmLayer', file: 'film-layer.js', dev: false, needs: ['engine'] },   // (the same: the film layer's parts, tools/engine/SPEC.md, "The film layer")
  { key: 'flight', file: 'flight.js', dev: false },   // (the VR goggles' game, v197: a page that offers goggles, the studio, by HOST.flightLoad)
  { key: 'chooser', file: 'chooser.js', link: 'shellLink', dev: false },   // (which extra the right stick's double click brings out, v405: the extras' slot, as a headset session begins with two to choose from)
  { key: 'ik', file: 'ik.js', makes: 'makeIK', dev: false },   // (the mannequin's arms and legs: a global function, not a HOST member)
  { key: 'bodies', file: 'bodies.js', after: ['ik'], dev: false },   // (people's bodies, v164: shared.js, as a body is first wanted, or a story's HOST.needBodies)
  { key: 'out', file: 'output.js', dev: false },   // (the output page, v161: shared.js, as output starts)
  // (the notebook, the takes, the performance run and the bench left this table and FILES for extras/notebook/,
  // extras/takes/, extras/perfrun/ and extras/bench/, developer tools of the extras' slot, plan row MR, row 10, steps 3,
  // 4 and 6: HOST.mods.load('notes'), ('takes'), ('perfRun') and ('bench') ask HOST.extras.tool; their places in the
  // shell's fingerprint stay empty)
];

// The folders the relay serves (APP_DIRS: the files directly inside; deep: up to five folders further, APP_DEEP), in the
// order of its list. test: a test page, not part of the app (never a shell file to tools/bench/cmd/overlay.mjs, like
// packages/, which is overlaid). Like every app folder each is only ever read by the relay: no endpoint writes to it
export const DIRS = [
  { dir: 'stories' },
  { dir: 'icons' },
  { dir: 'p2p', test: true },   // (the peer-to-peer test page, at /p2p/: with &peer= it can use this relay's introduction server)
  { dir: 'room-test', test: true },   // (the room and depth test page for a Quest 3, at /room-test/)
  { dir: 'examples', deep: true },   // (the studio's example scenes, v137: scene folders with their listings as tools/studio/scan.mjs writes them)
  { dir: 'notes' },
  { dir: 'whatsnew' },
  { dir: 'basis' },   // (Basis Universal's encoder and transcoder, v151: the studio's KTX2 textures; tools/studio/engine/ktx2.js)
  { dir: 'packages', deep: true },   // (the story packages and their index; tools/packages/SPEC.md)
  { dir: 'extras', deep: true },   // (the extras, v373, the spaceships first, and their index: extras/README.md)
  { dir: 'fonts' },   // (the app's font, B612, v213)
  { dir: 'bench', deep: true },
];
