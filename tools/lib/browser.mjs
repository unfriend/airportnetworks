// The tests' browser kit (the modularity review's tools-1, plan row MR, row 2): the one place for the Playwright import, the
// headless Chromium's launch arguments by named profile, and the settings every test page starts with. Every tool that
// opens the app in a browser takes them from here (audio, collab, the contract test's launch, live, narration, pace, perf,
// room-test, sfx-cues, the smoke test, update, playwright.mjs --probe); docs/agents/testing.md, "The test kit".
//   import { chromium, launch, launchPersistent, launchOptions, launchArgs, browserLog, TEST_PAGE, testPage, setTestPage } from './lib/browser.mjs';
//   playwright()             the module: PLAYWRIGHT_MODULE (a path, when it is installed globally) or 'playwright'
//   chromium()               its chromium
//   launchArgs(profile)      the arguments of a profile (PROFILES below; 'soft' when none is named)
//   launchOptions(profile, o)   { executablePath: CHROMIUM_PATH or none, args: the profile's } with o's options added
//   launch(profile, o)       a browser so launched; launchPersistent(dir, profile, o) a persistent context so launched
//   browserLog()             the browser's own log lines as they come (its launch, its stderr, how it ended), for a tool
//                            that says why a browser failed: called before the first chromium(); .from(e) reads those an
//                            error carries ("Browser logs:") when none came (the contract test, playwright.mjs --probe)
//   TEST_PAGE                the settings every test page starts with (AGENTS.md, "Testing"): the room's automatic All
//                            stories circles off, the headsets' welcome off, the tutorial's narration hold off, the
//                            automatic run off, a room's circles walked into without asking, the full menu
//   testPage(o)              TEST_PAGE with o's keys added or changed; a key given null is left unset (the page's own default)
//   setTestPage(target, o)   an init script on a context or page that writes testPage(o) into localStorage before each load
// A tool that leaves a setting of TEST_PAGE unset says so where it calls testPage (null), so a difference is written down.
//   TEST_GL=plain            (the GitHub workflow's, 20 December 2026) the soft part without --use-gl=angle and
//                            --use-angle=swiftshader, in every profile; WebGL still runs in software (SwiftShader's own
//                            fallback, --enable-unsafe-swiftshader). Unset or any other value: all four arguments.
// Why: the cloud machine's headless shell is a wrapper of the machine image that drops those two (they move all drawing,
// not just WebGL, onto SwiftShader, for several times the CPU), so every test there has always run without them; GitHub's
// plain shell obeys them, and the contract took 250.7 s there against 69 s here (GitHub's own browser on this machine:
// 218.6 s with them, 93.9 s without, every check kept both times). TEST_GL=plain is that wrapper's launch.

// The launch arguments, in parts. soft: WebGL in software (SwiftShader through ANGLE), on any machine, GPU or not. peer:
// peer to peer between pages on this machine (host candidates as plain addresses, not mDNS names). mic: a fake microphone
// and camera, granted without asking. autoplay: sound without a tap first. gc: gc() in the page and the precise memory
// figures (tools/perf.mjs)
const PARTS = {
  soft: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  peer: ['--disable-features=WebRtcHideLocalIpsWithMdns', '--allow-loopback-in-peer-connection'],
  mic: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
  autoplay: ['--autoplay-policy=no-user-gesture-required'],
  gc: ['--js-flags=--expose-gc', '--enable-precise-memory-info'],
};
// The profiles, each a list of parts in the order its arguments go: soft (the smoke test, audio, narration, pace, sfx-cues,
// room-test, update); rooms (tools/collab.mjs and its rounds in tools/collab/: peer to peer, and the studio's voice recorded with a movement, v125); mic
// (the smoke test's studio recorder); takes (the smoke test's takes: the microphone and sound without a tap); sound
// (tools/live.mjs: the narration plays without a tap); perf (tools/perf.mjs)
export const PROFILES = {
  soft: ['soft'],
  rooms: ['soft', 'peer', 'mic'],
  mic: ['soft', 'mic'],
  takes: ['soft', 'mic', 'autoplay'],
  sound: ['soft', 'autoplay'],
  perf: ['soft', 'gc'],
};
// (TEST_GL=plain, the header: the two the cloud machine's wrapper drops; read at each call, so a tool may set it first)
const GL_SWITCHES = ['--use-gl=angle', '--use-angle=swiftshader'];
export function launchArgs(profile = 'soft') {
  const p = PROFILES[profile];
  if (!p) throw new Error('no launch profile ' + profile + ' (tools/lib/browser.mjs: ' + Object.keys(PROFILES).join(', ') + ')');
  const plain = process.env.TEST_GL === 'plain';
  return p.flatMap(k => PARTS[k]).filter(a => !(plain && GL_SWITCHES.includes(a)));
}
let PW = null;
export const playwright = async () => PW || (PW = await import(process.env.PLAYWRIGHT_MODULE || 'playwright'));
// (perf.mjs's import as it was: a module whose chromium is only on its default export)
export const chromium = async () => { const m = await playwright(); return m.chromium || (m.default && m.default.chromium); };
export const launchOptions = (profile = 'soft', o = {}) => Object.assign({ executablePath: process.env.CHROMIUM_PATH || undefined, args: launchArgs(profile) }, o);
export const launch = async (profile, o) => (await chromium()).launch(launchOptions(profile, o));
export const launchPersistent = async (dir, profile, o) => (await chromium()).launchPersistentContext(dir, launchOptions(profile, o));
// (browserLog: Playwright 1.63 gives a launch option logger only its api lines, never the browser's, so its debug log
// pw:browser is switched on before Playwright loads and taken off stderr, never printed; a DEBUG that already shows
// pw:browser is left as it is. One log a process: a second call would find pw:browser on and keep nothing)
let LOG = null;
export function browserLog() {
  if (LOG) return LOG;
  const lines = LOG = [], keep = l => { lines.push(...l.filter(x => x && !/temporary directories cleanup|:INFO:CONSOLE/.test(x))); if (lines.length > 400) lines.splice(0, lines.length - 200); };
  if (!PW && !/(^|,)\s*(\*|pw:\*|pw:browser)\s*(,|$)/.test(process.env.DEBUG || '')) {
    process.env.DEBUG = [process.env.DEBUG, 'pw:browser'].filter(Boolean).join(',');
    const write = process.stderr.write.bind(process.stderr);
    process.stderr.write = (chunk, ...rest) => {
      const m = /^(?:\S+Z |\s*)pw:browser ([\s\S]*?)(?: \+\d+\w+)?\n?$/.exec(String(chunk).replace(/\x1b\[[\d;]*m/g, ''));
      if (!m) return write(chunk, ...rest);
      keep([m[1].trim()]); const cb = rest.find(f => typeof f === 'function'); if (cb) cb(); return true;
    };
  }
  lines.from = e => { if (lines.length) return; const m = /\nBrowser logs:\n([\s\S]*?)(?:\nCall log:|$)/.exec(String(e && e.message || '')); if (m) keep(m[1].split('\n').map(x => x.trim())); };
  return lines;
}

export const TEST_PAGE = Object.freeze({ collabAutoAll: 'off', collabAutoWelcome: 'off', tutorialHold: 'off', runAuto: 'off', collabAskDefault: 'walk', collabMenus: 'full' });
export const testPage = (o = {}) => Object.assign({}, TEST_PAGE, o);
// (in the page: holds no name from outside itself)
function WRITE_SETTINGS(s) { try { for (const k in s) if (s[k] !== null && s[k] !== undefined) localStorage.setItem(k, s[k]); } catch (e) { /* storage blocked */ } }
export const setTestPage = (target, o) => target.addInitScript(WRITE_SETTINGS, testPage(o));
