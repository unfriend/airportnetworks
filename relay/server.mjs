// The relay for shared rooms (the rules: docs/agents/shared-rooms.md; the protocol: relay/docs/protocol.md; running it: relay/README.md;
// the finished plan it was built from: docs/history/plans/shared-space-plan.md, section 3).
// Rooms with 3-letter codes, a key -> { v, seq, by } map per room (every stored write gets the
// room's next seq: last writer wins), ephemeral messages that are never stored, and members.
// Node 18 or newer and no packages: its own minimal WebSocket code (RFC 6455). It can serve the
// app as well (--static), so the page and the relay share one address. It is also an introduction server for
// devices that link to each other directly (PeerJS's server protocol, at /peerjs; --no-peer turns it off).
//   node relay/server.mjs [--port 8787] [--host 0.0.0.0] [--cert c.pem --key k.pem] [--static .] [--logs dir] [--proxy [n]]
//   node relay/server.mjs --lan    (for headsets on the same Wi-Fi: HTTPS with a certificate of its own, the app
//                                   served, the headsets' logs kept in relay/logs/)
//   node relay/server.mjs --static . --watch [--build]   (while developing: the pages follow the app's files)
//   node relay/server.mjs --port 8787 --static . --proxy 1 --public   (on a public server behind a reverse proxy, Coolify:
//                                   only the app's pages may connect, no open-room list and no names, limits per address)
//   COLLAB_TOKEN=<word> node relay/server.mjs ...   (or --token <word>: a shared password every client must bring, as
//                                   asdf10k-collab-backend's COLLAB_TOKEN; COLLAB_PORT and COLLAB_HOST as there too)
//   node relay/server.mjs --lan --scenes <dir>   (the studio's scenes: models, textures, sounds and layout.json, one
//                                   subfolder each, served and their layouts saved; tools/studio/SPEC.md; files uploaded
//                                   from the studio's Upload pane, at /upload, long sounds made MP3 by ffmpeg when found)
//   R2_ACCOUNT_ID=... R2_ACCESS_KEY_ID=... R2_SECRET_ACCESS_KEY=... R2_BUCKET=... node relay/server.mjs --scenes r2
//                                   (the same, the scenes kept in a Cloudflare R2 bucket: relay/README.md, "Scenes in
//                                   Cloudflare R2"; pages download and upload their files straight from and to it)
//   node relay/server.mjs --lan --trackers   (on the Windows PC with SteamVR: the Vive trackers' poses from
//                                   tools/trackers/bridge.py, on UDP 127.0.0.1:47800, sent to the rooms that use them in
//                                   room coordinates; relay/trackers.mjs, tools/trackers/SPEC.md)
//   node relay/server.mjs --lan --trackers --osc-out 127.0.0.1:9000 --osc-in 9001   (OSC for the output page, output.js:
//                                   its messages sent on UDP to the targets named here, OSC coming in on UDP 9001 handed to
//                                   it, the trackers as OSC; relay/osc.mjs, tools/output/SPEC.md)
import http from 'node:http';
import https from 'node:https';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { r2Config } from './r2.mjs';
import { makeTrackers, TRK_PORT, frameOf, toRoom, quatToRoom } from './trackers.mjs';
import { makeOsc, encode as oscEncode, parseTarget, parseIn, OSC_RATE, OSC_IN_RATE, OSC_MAX_FRAME, OSC_MAX_MSGS, OSC_MAX_TARGETS } from './osc.mjs';
import { reply, json, plain, makeCors } from './http.mjs';
import { GID as BENCH_GID } from './bench.mjs';
import { makeBenchApi } from './api/bench.mjs';
import { makeNotesApi } from './api/notes.mjs';
import { makeNetsApi } from './api/nets.mjs';
import { makeRoomsApi } from './api/rooms.mjs';
import { makeLogsApi } from './api/logs.mjs';
import { makeFilesApi, SHELL_FILES, fingerprint } from './api/files.mjs';
import { makeScenesApi } from './api/scenes.mjs';
import { makeWatch } from './watch.mjs';
import { parseCrowd, crowdPose, crowdMembers, nextAt as crowdNext, idOf as crowdId, CROWD_HZ } from './crowd.mjs';

const PROTO = 1;
const OPT = { port: 8787, host: '0.0.0.0', cert: '', key: '', static: '', timeout: 40, expire: 6 * 3600, ping: 20, quiet: false, lan: false, logs: '', 'no-peer': false, watch: '', build: false, proxy: 0,
  // a public server (--public, or each rule on its own; -1: not given, so --public's default or off)
  public: false, origin: [], 'allow-no-origin': false, unlisted: false, guesses: -1, creates: -1, sockets: -1, store: -1, 'log-token': '',
  token: '',
  // the studio's scenes (--scenes <dir>; --scenes-readonly: never written); uploads to them (MB), the app /upload sends
  // people to when the relay does not serve it, and ffmpeg for long sounds (its path, off, a conversion's limit in s)
  scenes: '', 'scenes-readonly': false, 'max-upload': 512, app: '', ffmpeg: '', 'no-ffmpeg': false, 'ffmpeg-limit': 180, 'ffmpeg-video-limit': 1800,
  // --scenes r2: the bucket's settings from the environment (R2_*); --r2-check: check them, the bucket's CORS and its
  // upload links, then stop
  'r2-check': false,
  // --trackers [port]: the Vive trackers' bridge on UDP 127.0.0.1 (47800 when no port is given; 0 picks a free one);
  // -1: off
  trackers: -1,
  // --osc-out <host:port> (repeatable, comma separated) and --osc-in [<addr>:]<port>: OSC for the output page (output.js;
  // relay/osc.mjs, tools/output/SPEC.md); none: no OSC at all
  'osc-out': [], 'osc-in': '',
  // --notes <dir>: the developer notebook's notes kept in <dir> (else in .notes/ of the scenes' folder, or under .notes/ in R2);
  // --no-notes: none (tools/notes/SPEC.md, "The relay")
  notes: '', 'no-notes': false,
  // --bench: the headset bench's jobs (tools/bench/SPEC.md: a headset in bench mode takes tests from the cloud); off unless given
  bench: false,
  // --bench-scripts: the bench also takes script jobs (a step's own code, tools/bench/SPEC.md 14); needs --bench and,
  // always, the relay's password
  'bench-scripts': false,
  // --bench-overlay: the bench also serves a story package's uncommitted files to a page in bench mode that holds the
  // overlay's cookie, kept in memory only (tools/bench/SPEC.md 22); needs --bench and, always, the relay's password
  'bench-overlay': false,
  // --bench-expire <s>: a bench room (POST /api/bench/rooms, tools/bench/SPEC.md 32) goes this long after it empties (600);
  // --bench-life <s>: and this long after it was made, whoever is in it (7200)
  'bench-expire': 600, 'bench-life': 7200,
  // --nets <dir>: the cell story's shared networks kept in <dir> (else in .nets/ of the scenes' folder, or under .nets/ in
  // R2); --no-nets: none (relay/nets.mjs; relay/README.md, "Shared networks")
  nets: '', 'no-nets': false,
  // --nets-max <MB>: the shared networks' store holds at most this much, compressed, all together (a full store refuses a
  // new one as the 500-network cap does)
  'nets-max': 512,
  // --keep <file>: every room written there (atomically, every 5 s when changed and as the relay stops) and read back as
  // it starts, so a restart (a deploy) no longer empties the rooms; '' none (as ever: rooms in memory only)
  keep: '' };
// the environment first (asdf10k-collab-backend's names: COLLAB_* only, since shells and conda set PORT and HOST), the
// command's flags and RELAY_ARGS over it
{
  const e = process.env, port = String(e.COLLAB_PORT || '').trim();
  if (port) { if (/^\d+$/.test(port) && +port < 65536) OPT.port = +port; else console.log(`COLLAB_PORT="${port}" is not a port: using ${OPT.port}`); }
  if (String(e.COLLAB_HOST || '').trim()) OPT.host = String(e.COLLAB_HOST).trim();
  OPT.token = String(e.COLLAB_TOKEN || '').trim();
  OPT.scenes = String(e.COLLAB_SCENES || '').trim();
}
const APP_ORIGIN = 'https://stories.lbi-netmed.com';   // where the app lives (GitHub Pages): --public's origin unless --origin says
const HELP = `usage: node relay/server.mjs [options]
  --port <n>       port (8787; 0 picks a free one)       --host <addr>   address (0.0.0.0)
  --cert <file>    with --key: speak HTTPS and WSS       --static <dir>  also serve the app from <dir>
  --timeout <s>    a silent member is dropped (40)       --expire <s>    a room without members goes (21600)
  --ping <s>       WebSocket ping to every member (20)   --quiet         no log lines
  --logs <dir>     keep the logs headsets send (their room alignment, one JSON line per entry) in <dir>
  --no-peer        no introduction server for peer to peer (PeerJS's protocol, at /peerjs: on by default)
  --proxy [<n>]    behind n reverse proxies (1 when no number is given: Coolify's or nginx alone; 2 with a CDN such
                   as Cloudflare in front of it): a client's address is the n-th from the right in X-Forwarded-For
                   (rooms on this network; without it the header is ignored)
  --lan            for headsets on the same Wi-Fi: HTTPS with a self-signed certificate made once with openssl for
                   this machine's addresses (in relay/.lan/), the app served from the repository, and the headsets'
                   logs kept in relay/logs/
  --watch [<dir>]  while developing: watch the app's files (the --static folder, or <dir>, then also served); the
                   pages it serves swap a changed story in place and reload, their place kept, when a shell file or the
                   extras' index changes
  --build          with --watch: run a built story's build (packages/<key>/src/build.mjs, then the packages' scan) when
                   its sources change, and the scan when a file in an extra's folder (extras/<key>/) changes
  --scenes <dir>   the studio's scenes (or COLLAB_SCENES): each subfolder of <dir> is one scene (models, their textures,
                   sounds, layout.json), listed at /api/scenes, its files at /scenes/<name>/<file>, its layout saved
                   there by the studio (the old one kept in its .history/, the newest 20); with a password, they need it
  --scenes r2      the same, kept in a Cloudflare R2 bucket: its settings only from the environment (R2_ACCOUNT_ID,
                   R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET; optional R2_PREFIX, R2_JURISDICTION, R2_LINK_TTL,
                   R2_POLL, R2_ENDPOINT); pages download and upload the files straight from and to it by signed links
  --r2-check       with --scenes r2: check the settings, the keys, the bucket's CORS rule and upload links, say what is
                   wrong, and stop
  --scenes-readonly  with --scenes: layouts are never written (the studio offers Download instead), nothing uploaded
  --max-upload <MB>  with --scenes: one uploaded file at most this big (512)
  --ffmpeg <path>  with --scenes: the ffmpeg that makes long sounds MP3 (found on the PATH by itself; --no-ffmpeg: none)
  --ffmpeg-limit <s>  one conversion may take this long (180)
  --ffmpeg-video-limit <s>  a video converted to MP4 (H.264) may take this long (1800)
  --app <url>      where /upload sends people when the relay does not serve the app (the --origin, else ${APP_ORIGIN}/)
  --keep <file>    keep the rooms in <file> (written every 5 s when they changed and as the relay stops, read back as it
                   starts): a restart, such as a deploy, no longer empties them (off: rooms live in memory only)
  --trackers [<port>]  the PC's Vive trackers: take tools/trackers/bridge.py's readings on UDP 127.0.0.1:<port> (${TRK_PORT};
                   0 picks a free one), list them at /api/trackers and send them, lined up, to the rooms that use them
  --osc-out <host:port>  OSC for the output page (output.js, on a computer in the room: tools/output/README.md): each
                   message it hands the relay goes as a UDP datagram to every such target (an IPv4 address or a name;
                   repeatable or comma separated, at most 8); with --trackers also the trackers, lined up, for the room
                   whose output page asks for them
  --osc-in [<addr>:]<port>  take OSC on UDP <port> (on 127.0.0.1 unless <addr> says, 0.0.0.0 for the LAN; 0 picks a free one) and hand every
                   message to the output pages of every room
  --notes <dir>    the developer notebook's notes (voice recordings with pictures, pins and context, POST /api/notes, listed at
                   GET /api/notes, read by tools/notes/notes.mjs and notes/): kept in <dir>. Without it they are kept in .notes/
                   inside the --scenes folder (or under .notes/ in the R2 bucket) whenever the relay keeps scenes; run
                   logs (frame times a second, POST /api/logs) beside them, in .notes/.logs/
  --no-notes       no notes at all (every notes endpoint answers 404)
  --bench          the headset bench (tools/bench/SPEC.md): jobs the cloud posts for a headset in bench mode, and their
                   results, at /api/bench; kept beside the notes (.notes/.bench/), in memory when the relay keeps no notes.
                   Needs the relay's password unless it listens on a loopback address only. Never on the main site's relay
  --bench-scripts  the bench also takes script jobs: a step carrying its own code, run on a page in bench mode (tools/bench/
                   SPEC.md 14). Needs --bench and always the relay's password, loopback or not: anyone holding the password
                   can run anything on a page in bench mode. Never on the main site's relay
  --bench-overlay  the bench also serves a story package's files uploaded by tools/bench/bench.mjs overlay put, without a
                   deploy, to a page in bench mode holding the overlay's cookie (tools/bench/SPEC.md 22); in memory only,
                   cleared by a restart and after at most 12 hours. Needs --bench and always the relay's password. The test
                   place's relay only, never the main site's
  --bench-expire <s>  with --bench: a bench room (a shared room made for a page in bench mode, tools/bench/SPEC.md 32) goes
                   this long after its last member left (600); --bench-life <s>: and this long after it was made, its
                   members told so (7200). A bench room is in no list; its code is never made again as an ordinary room
  --nets <dir>     the cell story's shared networks (protein pairs a page shared, POST /api/nets, listed at GET /api/nets):
                   kept in <dir>. Without it they are kept in .nets/ inside the --scenes folder (or under .nets/ in the R2
                   bucket) whenever the relay keeps scenes
  --no-nets        no shared networks (every /api/nets endpoint answers 404)
  --nets-max <MB>  the shared networks kept, all together and compressed, at most this big (512); at most 500 of them
On a public server (each is off unless given, and --public turns on all of them with the defaults in brackets):
  --public         --origin ${APP_ORIGIN}, --unlisted, --guesses 30, --creates 10, --sockets 64, --store 64,
                   --logs only with a token, and --scenes, --osc-out and --osc-in only with a password
  --origin <list>  only pages from these origins (comma separated, may be repeated) and the relay's own pages may open
                   a socket or read the API (CORS for them alone; other origins 403)
  --allow-no-origin  with --origin or --public: also sockets that send no Origin (not a browser: tools, scripts)
  --unlisted       no list of open rooms (GET /api/rooms answers []) and no member's name in any answer or log line
  --guesses <n>    per address, at most n lookups a minute of room codes that do not exist (a burst of 2n), then 429
  --creates <n>    per address, at most n new rooms a minute (a burst of 2n), then 429
  --sockets <n>    per address, at most n open sockets (rooms and the introduction server together)
  --store <MB>     all rooms' keys and values together at most this many MB (as JSON); a write past it is refused
  --log-token <t>  POST /api/log needs the header X-Log-Token: <t> (or set RELAY_LOG_TOKEN in the environment rather
                   than putting it in the command; --public with --logs needs one)
A shared password (as asdf10k-collab-backend's COLLAB_TOKEN; off unless given):
  --token <t>      every client must bring it: the API (all but GET /api/health) as Authorization: Bearer <t> or ?token=,
                   the room's socket and /api/watch as ?token=, the introduction server as PeerJS's key. Better set
                   COLLAB_TOKEN in the environment than put it in a command. None or a wrong one: 401 (a socket: close
                   4401); 20 failures a minute from one address (a wrong password, an unknown room code), then 429 (4429)
The environment: RELAY_ARGS adds options after the command's own (RELAY_ARGS="--proxy 1 --public"); COLLAB_TOKEN,
COLLAB_PORT, COLLAB_HOST and COLLAB_SCENES set --token, --port, --host and --scenes (the flags win).`;
// the options: the command's, then RELAY_ARGS's (the environment's: Coolify sets it, so its start command needs no change)
// (quote marks round the whole value or a word are dropped: a shell's habit typed into a settings field, as
// RELAY_ARGS="--proxy 1 --public" read off a page, left the relay printing its usage and stopping, a 502 behind Coolify)
const unquote = s => s.replace(/^(['"])([\s\S]*)\1$/, '$2');
const ARGV = [...process.argv.slice(2), ...unquote(String(process.env.RELAY_ARGS || '').trim()).trim().split(/\s+/).map(unquote).filter(Boolean)];
for (let i = 0; i < ARGV.length; i++) {
  const name = ARGV[i].replace(/^--/, '');
  if (name === 'help' || !(name in OPT) || name === ARGV[i]) { console.log(HELP); process.exit(name === 'help' ? 0 : 1); }
  if (name === 'watch') { const v = ARGV[i + 1]; if (v !== undefined && !v.startsWith('--')) { OPT.watch = v; i++; } else OPT.watch = true; continue; }
  if (name === 'proxy') { const v = ARGV[i + 1]; if (v !== undefined && /^\d+$/.test(v)) { OPT.proxy = +v; i++; } else OPT.proxy = 1; continue; }
  if (name === 'trackers') { const v = ARGV[i + 1]; if (v !== undefined && /^\d+$/.test(v) && +v < 65536) { OPT.trackers = +v; i++; } else OPT.trackers = TRK_PORT; continue; }
  if (name === 'origin') { const v = ARGV[++i]; if (v === undefined) { console.log(HELP); process.exit(1); } OPT.origin.push(...v.split(',')); continue; }
  if (name === 'osc-out') { const v = ARGV[++i]; if (v === undefined || v.startsWith('--')) { console.log(HELP); process.exit(1); } OPT['osc-out'].push(...v.split(',')); continue; }
  if (typeof OPT[name] === 'boolean') { OPT[name] = true; continue; }
  const v = ARGV[++i];
  OPT[name] = typeof OPT[name] === 'number' ? Number(v) : v;
  if (v === undefined || (typeof OPT[name] === 'number' && !(OPT[name] >= 0))) { console.log(HELP); process.exit(1); }
}
if (!OPT.cert !== !OPT.key) { console.log('--cert and --key go together'); process.exit(1); }
const TOKEN = String(OPT.token || '').trim();   // '' none: no password asked (as ever)
const PEER = !OPT['no-peer'];
// --trackers: the bridge's readings (relay/trackers.mjs); null: none of it (no socket, no endpoint, no @trk)
const TRK = OPT.trackers >= 0 ? makeTrackers({ port: OPT.trackers, log: (...a) => log(...a), onTake: (list, current) => trackersOsc(list, current) }) : null;

// ---- a public server (--public; each rule also on its own). On a laptop at an event none of this is on: the relay
// behaves as it always has (CORS for every origin, the open rooms listed with their people's names, no limits per address)
const PUB = OPT.public;
const ORIGINS = new Set();   // the pages that may connect (besides the relay's own): origins as the browser sends them
for (const o of OPT.origin.map(s => s.trim()).filter(Boolean)) {
  let u = null;
  try { u = new URL(o); } catch { /* said below */ }
  if (!u || !/^https?:$/.test(u.protocol) || u.pathname !== '/' || u.search || u.hash || u.username || u.password) {
    console.log(`--origin takes origins such as ${APP_ORIGIN} (a scheme, a host and an optional port; no path): not ${JSON.stringify(o)}`);
    process.exit(1);
  }
  ORIGINS.add(u.origin);
}
if (PUB && !ORIGINS.size) ORIGINS.add(APP_ORIGIN);
const ORIGIN_RULE = ORIGINS.size > 0;
const UNLISTED = PUB || OPT.unlisted;
const orPublic = (v, dflt) => (v >= 0 ? v : PUB ? dflt : 0);
const LIM = { guesses: orPublic(OPT.guesses, 30), creates: orPublic(OPT.creates, 10), sockets: orPublic(OPT.sockets, 64), notes: PUB ? 30 : 0, nets: PUB ? 30 : 0 };
const STORE = orPublic(OPT.store, 64) * (1 << 20);   // bytes; 0: no cap besides each room's own
// the logs' token: from Coolify's environment (never from the repository); the command line takes one too
const LOG_TOKEN = String(OPT['log-token'] || process.env.RELAY_LOG_TOKEN || '');
if (LOG_TOKEN && LOG_TOKEN.length < 16) { console.log('the log token (--log-token or RELAY_LOG_TOKEN) needs at least 16 characters'); process.exit(1); }

// This machine's addresses on the local network (what a headset on the same Wi-Fi types in)
const lanAddresses = () => Object.values(os.networkInterfaces()).flat().filter(a => a && a.family === 'IPv4' && !a.internal).map(a => a.address);
// --lan: headsets need a secure page for WebXR, and a secure page may only open wss://. A certificate of our own
// (self-signed, so each headset asks once whether to trust it) for every address of this machine, made again
// when the addresses change; and the app from the repository unless --static says otherwise.
if (OPT.lan) {
  const here = path.dirname(fileURLToPath(import.meta.url)), dir = path.join(here, '.lan');
  if (!OPT.static) OPT.static = path.join(here, '..');
  if (!OPT.logs) OPT.logs = path.join(here, 'logs');
  if (!OPT.cert) {
    const names = ['127.0.0.1', ...lanAddresses()], want = names.join(' ');
    OPT.cert = path.join(dir, 'cert.pem'); OPT.key = path.join(dir, 'key.pem');
    let have = '';
    try { have = fs.readFileSync(path.join(dir, 'names.txt'), 'utf8'); } catch { /* none yet */ }
    if (have !== want || !fs.existsSync(OPT.cert) || !fs.existsSync(OPT.key)) {
      fs.mkdirSync(dir, { recursive: true });
      const conf = path.join(dir, 'openssl.cnf');
      fs.writeFileSync(conf, ['[req]', 'distinguished_name = dn', 'x509_extensions = ext', 'prompt = no', '[dn]', 'CN = Networks relay',
        '[ext]', 'basicConstraints = CA:FALSE', 'keyUsage = digitalSignature, keyEncipherment', 'extendedKeyUsage = serverAuth',
        'subjectAltName = ' + ['DNS:localhost', ...names.map(n => 'IP:' + n)].join(', '), ''].join('\n'));
      try {
        execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '825', '-config', conf,
          '-keyout', OPT.key, '-out', OPT.cert], { stdio: 'ignore' });
      } catch (err) {
        console.log('--lan makes its certificate with openssl, which did not run (' + err.message + ').\n' +
          'Install openssl (macOS and Linux have it). On Windows it comes with Git but is not on the PATH: run the relay\n' +
          'from Git Bash, or add C:\\Program Files\\Git\\usr\\bin to PATH. Or pass --cert and --key, or use adb reverse and http://localhost.');
        process.exit(1);
      }
      fs.writeFileSync(path.join(dir, 'names.txt'), want);
    }
  }
}

// --watch without a folder watches the app the relay serves; with one, it serves that folder too (when --static is not given)
if (OPT.watch === true && !OPT.static) { console.log('--watch needs the folder it serves: --static <dir> (or --lan), or --watch <dir>'); process.exit(1); }
if (OPT.watch && OPT.watch !== true && !OPT.static) OPT.static = OPT.watch;
if (OPT.build && !OPT.watch) { console.log('--build goes with --watch'); process.exit(1); }
// on a public server anyone could write files into the logs' folder: only with a token, which the owner sets
if (PUB && OPT.logs && !LOG_TOKEN && !TOKEN) {
  console.log('--public with --logs needs a token: set RELAY_LOG_TOKEN in the environment (or pass --log-token), and send it as X-Log-Token, or set the relay\'s password (COLLAB_TOKEN), which the app sends with its logs');
  process.exit(1);
}
// --scenes: the studio's scenes. They are the owner's own work, not the app's: on a public server only behind the password
if (OPT['scenes-readonly'] && !OPT.scenes) { console.log('--scenes-readonly goes with --scenes <dir>'); process.exit(1); }
// --scenes r2 (a folder named r2 is ./r2): the scenes in a Cloudflare R2 bucket, its settings from the environment alone
const R2MODE = String(OPT.scenes || '').trim().toLowerCase() === 'r2';
if (OPT['r2-check'] && !R2MODE) { console.log('--r2-check goes with --scenes r2'); process.exit(1); }
const SCENES = (() => {
  if (!OPT.scenes || R2MODE) return '';
  const want = path.resolve(String(OPT.scenes));
  let real = '';
  try { real = fs.realpathSync(want); if (!fs.statSync(real).isDirectory()) real = ''; } catch { /* said below */ }
  if (!real) { console.log(`--scenes: there is no folder ${want} (make it, with one subfolder per scene)`); process.exit(1); }
  return real;
})();
// the story packages (packages/, tools/packages/SPEC.md) and the extras (extras/, v373) are never written by the relay: a
// scenes folder at, in or above the app's packages/ or extras/ (this copy's, or the one --static serves) is refused, so
// no save or upload can reach them
for (const app of new Set([path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), OPT.static ? path.resolve(OPT.static) : ''].filter(Boolean))) {
  for (const [dir, what] of [['packages', 'story packages'], ['extras', 'extras']]) {
    let pk = '';
    try { pk = fs.realpathSync(path.join(app, dir)); } catch { continue; }
    const within = (a, b) => a === b || a.startsWith(b + path.sep);
    if (SCENES && (within(SCENES, pk) || within(pk, SCENES))) { console.log(`--scenes: ${SCENES} holds or is inside the app's ${what} (${pk}); give the scenes a folder of their own`); process.exit(1); }
  }
}
const R2C = (() => {
  if (!R2MODE) return null;
  const c = r2Config(process.env);
  if (c.error) { console.log(`--scenes r2: ${c.error}`); process.exit(1); }
  return c;
})();
const SCENES_ON = !!(SCENES || R2C);
if (SCENES_ON && PUB && !TOKEN) {
  console.log('--public with --scenes needs a password: set COLLAB_TOKEN in the environment (or pass --token). The scenes are your own files: nobody else should read them');
  process.exit(1);
}
const SAVE = SCENES_ON && !OPT['scenes-readonly'];
// --osc-out and --osc-in: OSC for the output page (relay/osc.mjs). OSC_OUT the targets, OSC_IN where it listens (null: not
// at all), OSC the sockets (null: neither flag, no OSC of any kind: /api/ping says nothing, 'osc' dropped)
const OSC_OUT = [];
for (const w of OPT['osc-out'].map(x => x.trim()).filter(Boolean)) {
  const t = parseTarget(w);
  if (!t) { console.log(`--osc-out takes host:port (an IPv4 address or a name, a port 1 to 65535): not ${JSON.stringify(w)}`); process.exit(1); }
  if (!OSC_OUT.some(x => x.host === t.host && x.port === t.port)) OSC_OUT.push(t);
}
if (OSC_OUT.length > OSC_MAX_TARGETS) { console.log(`--osc-out: at most ${OSC_MAX_TARGETS} targets`); process.exit(1); }
const OSC_IN = OPT['osc-in'] === '' ? null : parseIn(OPT['osc-in']);
if (OPT['osc-in'] !== '' && !OSC_IN) { console.log(`--osc-in takes a UDP port, or an IPv4 address and a port (9001, 127.0.0.1:9001; 0 picks a free one): not ${JSON.stringify(OPT['osc-in'])}`); process.exit(1); }
if ((OSC_OUT.length || OSC_IN) && PUB && !TOKEN) {
  console.log('--public with --osc-out or --osc-in needs the relay\'s password: set COLLAB_TOKEN in the environment (or pass --token). OSC sends and takes UDP on this machine\'s network: nobody else should drive it');
  process.exit(1);
}
const OSC = OSC_OUT.length || OSC_IN ? makeOsc({ out: OSC_OUT, inAddr: OSC_IN ? OSC_IN.addr : '', inPort: OSC_IN ? OSC_IN.port : -1, log: (...a) => log(...a), onIn: (msgs, at) => oscIn(msgs, at) }) : null;
// the developer notebook (tools/notes/SPEC.md): on wherever the relay keeps scenes, or with --notes <dir>; never on a public
// server without a password (they are voices and pictures of the owner's rooms)
if (OPT['no-notes'] && OPT.notes) { console.log('--notes and --no-notes: one or the other'); process.exit(1); }
const NOTES_DIR = (() => {
  if (!OPT.notes || OPT['no-notes']) return '';
  const want = path.resolve(String(OPT.notes));
  try { fs.mkdirSync(want, { recursive: true }); if (!fs.statSync(want).isDirectory()) throw new Error('not a folder'); } catch { console.log(`--notes: cannot use ${want} as a folder`); process.exit(1); }
  return fs.realpathSync(want);
})();
const NOTES_WANT = !OPT['no-notes'] && (!!NOTES_DIR || SCENES_ON);
const NOTES_ON = NOTES_WANT && !(PUB && !TOKEN);
if (NOTES_WANT && !NOTES_ON) console.log('--public without a password keeps no notes (set COLLAB_TOKEN to turn the developer notebook on)');
// the headset bench (--bench; tools/bench/SPEC.md 4.1): beside the notes, behind the password (a relay that listens only on a
// loopback address, a test's, may go without one)
const LOOPBACK_HOST = /^(127\.\d+\.\d+\.\d+|::1|localhost)$/i.test(String(OPT.host).trim());
if (OPT.bench && OPT['no-notes']) { console.log('--bench keeps its jobs beside the notes: it cannot go with --no-notes'); process.exit(1); }
if (OPT.bench && !TOKEN && OPT.proxy) { console.log('--bench needs the relay\'s password (COLLAB_TOKEN or --token) behind a reverse proxy (--proxy): a loopback address behind one is open to anyone the proxy lets in'); process.exit(1); }
if (OPT['bench-scripts'] && !OPT.bench) { console.log('--bench-scripts is a part of the headset bench: give --bench with it'); process.exit(1); }
if (OPT['bench-overlay'] && !OPT.bench) { console.log('--bench-overlay is a part of the headset bench: give --bench with it'); process.exit(1); }
if (OPT['bench-overlay'] && !TOKEN) { console.log('--bench-overlay needs the relay\'s password (COLLAB_TOKEN or --token), on a loopback address too: an overlay serves code to a page in bench mode'); process.exit(1); }
if (OPT['bench-scripts'] && !TOKEN) { console.log('--bench-scripts needs the relay\'s password (COLLAB_TOKEN or --token), on a loopback address too: a script job runs any code on a page in bench mode'); process.exit(1); }
if (OPT.bench && !TOKEN && !LOOPBACK_HOST) { console.log('--bench needs the relay\'s password (COLLAB_TOKEN or --token): a job drives a headset in someone\'s home. Without one it runs only on a loopback address (--host 127.0.0.1)'); process.exit(1); }
// shared networks (relay/nets.mjs; the cell story's own networks, shared on purpose by a page): as the notes, wherever the
// relay keeps scenes or with --nets <dir>; never on a public server without a password (anyone could write into it)
if (OPT['no-nets'] && OPT.nets) { console.log('--nets and --no-nets: one or the other'); process.exit(1); }
const NETS_DIR = (() => {
  if (!OPT.nets || OPT['no-nets']) return '';
  const want = path.resolve(String(OPT.nets));
  try { fs.mkdirSync(want, { recursive: true }); if (!fs.statSync(want).isDirectory()) throw new Error('not a folder'); } catch { console.log(`--nets: cannot use ${want} as a folder`); process.exit(1); }
  return fs.realpathSync(want);
})();
const NETS_WANT = !OPT['no-nets'] && (!!NETS_DIR || SCENES_ON);
const NETS_ON = NETS_WANT && !(PUB && !TOKEN);
if (NETS_WANT && !NETS_ON) console.log('--public without a password keeps no shared networks (set COLLAB_TOKEN to take them)');
// uploads (the studio's Upload pane, SPEC "The upload page"): one file at most --max-upload MB, counted as it streams in
if (!(OPT['max-upload'] > 0)) { console.log('--max-upload takes a size in MB, more than 0'); process.exit(1); }
const MAX_UPLOAD = Math.floor(OPT['max-upload'] * (1 << 20));
if (!(OPT['nets-max'] > 0)) { console.log('--nets-max takes a size in MB, more than 0'); process.exit(1); }
const NETS_MAX = Math.floor(OPT['nets-max'] * (1 << 20));
// /upload sends people to the studio's Upload pane: the relay's own app (--static), else the app's public address
const APP_URL = (() => {
  const v = String(OPT.app || '').trim();
  if (!v) return (ORIGINS.size ? [...ORIGINS][0] : APP_ORIGIN) + '/';
  let u = null;
  try { u = new URL(v); } catch { /* said below */ }
  if (!u || !/^https?:$/.test(u.protocol) || u.username || u.password) { console.log(`--app takes the app's address, such as ${APP_ORIGIN}/ (http or https): not ${JSON.stringify(v)}`); process.exit(1); }
  // (a folder's address ends in /: a page that is a file, index.html, stays as it is)
  return u.origin + (/\/$|\.html?$/i.test(u.pathname) ? u.pathname : u.pathname + '/');
})();
// ffmpeg, for long sounds (POST /api/scenes/<name>/sound): looked for once, at the start, and only where uploads are taken.
// The PATH's when none is named (missing: the studio keeps such sounds as they are); a named one that does not run stops
// the start, since it was asked for
if (OPT.ffmpeg && OPT['no-ffmpeg']) { console.log('--ffmpeg and --no-ffmpeg: one or the other'); process.exit(1); }
if (OPT.ffmpeg && !SCENES_ON) { console.log('--ffmpeg goes with --scenes <dir>'); process.exit(1); }
if (!(OPT['ffmpeg-limit'] > 0)) { console.log('--ffmpeg-limit takes seconds, more than 0'); process.exit(1); }
if (!(OPT['ffmpeg-video-limit'] > 0)) { console.log('--ffmpeg-video-limit takes seconds, more than 0'); process.exit(1); }
const FFMPEG = (() => {
  if (!SAVE || OPT['no-ffmpeg']) return '';
  const bin = String(OPT.ffmpeg || 'ffmpeg');
  try {
    const out = execFileSync(bin, ['-hide_banner', '-version'], { encoding: 'utf8', timeout: 10000, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
    if (/ffmpeg version/i.test(out)) return bin;
  } catch { /* said below */ }
  if (OPT.ffmpeg) { console.log(`--ffmpeg ${OPT.ffmpeg}: it does not run as ffmpeg (ffmpeg -version said nothing of the kind)`); process.exit(1); }
  return '';
})();
const FF_MAX = 2;   // conversions at once (each takes a core or two)
// video conversion (POST .../video, v143, optional): needs this ffmpeg to have the H.264 and AAC encoders, looked for once
const VIDEO = (() => {
  if (!FFMPEG) return false;
  try {
    const out = execFileSync(FFMPEG, ['-hide_banner', '-encoders'], { encoding: 'utf8', timeout: 10000, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
    return /\blibx264\b/.test(out) && /\baac\b/.test(out);
  } catch { return false; }
})();

const MAX_MSG = 1 << 20;            // one WebSocket message, reassembled
const MAX_VALUE = 256 << 10;        // one stored value, as JSON
const MAX_FX = 64 << 10;            // one ephemeral message
const MAX_ROOM = 4 << 20;           // everything a room stores: keys and values, as JSON
const MAX_KEYS = 5000;              // keys in a room (each one costs every later welcome a few bytes more)
const MAX_ROOMS = 2000, MAX_BATCH = 500, FX_RATE = 60, SET_RATE = 120;   // rates: messages a second per member
const KEY = /^[\w-]+(?:\.[\w:-]+)*$/, ID = /^[\w-]{1,64}$/, CODE = /^[A-Z]{3}$/;
const STATION = /^st\.([\w-]{1,32})(?:\.|$)/;           // st.<id> and its state keys st.<id>.*
const DELETABLE = /^(st|pose)\./;                       // the only keys that may be written as null
const KINDS = ['ar', 'vr', 'desktop', 'cam'];   // (cam: a phone in camera mode, v124: never a headset)
// every log line goes through scrub (below): a string, and a string inside an array or a plain object it prints, an error's
// message and stack, so no line can carry a password (?token=, key=, /peerjs/<key>/) whoever wrote it
const clean = (v, d = 0) => (typeof v === 'string' ? scrub(v) : v instanceof Error ? scrub(v.stack || v.message)
  : d < 4 && v && typeof v === 'object' && (Array.isArray(v) || Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null)
    ? (Array.isArray(v) ? v.map(x => clean(x, d + 1)) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x, d + 1)]))) : v);
const say = (...a) => console.log(new Date().toISOString(), ...a.map(x => clean(x)));
// (a room's pending set line, setsNote, goes out before any other line, so the log keeps the order things happened in)
const SETS = { rooms: new Set(), t: 0, ms: 1000, max: 200 };
const log = (...a) => { if (OPT.quiet) return; if (SETS.rooms.size) setsFlush(); say(...a); };
process.stdout.on('error', () => {});   // a closed log must not stop the relay
const str = (s, n) => (typeof s === 'string' ? s.trim().slice(0, n) : '');
const EMPTY = Buffer.alloc(0);

// ---- WebSocket (RFC 6455): handshake, frames both ways, fragmentation, ping/pong, close
const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const UTF8 = new TextDecoder('utf-8', { fatal: true });
const okCode = c => (c >= 1000 && c <= 1003) || (c >= 1007 && c <= 1014) || (c >= 3000 && c <= 4999);
// (the sockets holding a tick's messages, flushed together every CORK.ms: Ws.later)
const CORKED = new Set(), CORK = { t: 0, ms: 20, max: 256 << 10 };
function corkFlush() { CORK.t = 0; for (const w of [...CORKED]) w.flush(); }
class Ws {
  constructor(socket) {
    Object.assign(this, { socket, buf: EMPTY, parts: null, partLen: 0, closing: false, dead: false, last: Date.now(), pinged: Date.now(), cn: 0 });
    this.onmessage = () => {}; this.onclose = () => {};
    socket.setNoDelay(true);
    socket.on('data', d => this.data(d));
    socket.on('end', () => socket.end());
    socket.on('error', () => socket.destroy());
    socket.on('close', () => { clearTimeout(this.kill); this.dead = true; CORKED.delete(this); this.corked = false; this.cn = 0; this.onclose(); });
  }
  static frame(op, data) {   // server frames are never masked
    const n = data.length, head = Buffer.alloc(n < 126 ? 2 : n < 65536 ? 4 : 10);
    head[0] = 0x80 | op;
    if (n < 126) head[1] = n;
    else if (n < 65536) { head[1] = 126; head.writeUInt16BE(n, 2); }
    else { head[1] = 127; head.writeUInt32BE(Math.floor(n / 2 ** 32), 2); head.writeUInt32BE(n >>> 0, 6); }
    return Buffer.concat([head, data]);
  }
  // what waits to reach the member: the socket's queue less the bytes held by the cork this tick (v220: they count in
  // writableLength, so one large set made every member look backed up until the flush, and its presence, trackers, OSC,
  // live sound and talk were passed by; corked bytes are not late, they leave within CORK.ms)
  backlog() { return Math.max(0, this.socket.writableLength - this.cn); }
  write(buf) {
    if (this.socket.destroyed) return;
    if (this.backlog() > 16 * MAX_MSG) return this.socket.destroy();   // a reader that cannot keep up
    if (this.corked) this.flush();   // (what waits goes first, in order, and this at once: talk, live sound, replies)
    this.socket.write(buf);
  }
  // a room's message to every member (broadcast): held a moment with the others of its tick, so they leave in one
  // packet rather than one each (v219: presence at 15 a second from 30 headsets was about 13,000 packets a second with
  // Nagle off); written in order with everything else, and flushed at once by any other write
  later(buf) {
    if (this.socket.destroyed) return;
    if (this.backlog() > 16 * MAX_MSG) return this.socket.destroy();
    if (!this.corked) { this.corked = true; this.socket.cork(); CORKED.add(this); if (!CORK.t) CORK.t = setTimeout(corkFlush, CORK.ms); }
    this.socket.write(buf);
    this.cn += buf.length;
    if (this.cn > CORK.max) this.flush();   // (big writes fill their packets anyway: never more than this held per socket)
  }
  flush() { if (!this.corked) return; this.corked = false; this.cn = 0; CORKED.delete(this); if (!this.socket.destroyed) this.socket.uncork(); }
  send(op, data) { this.write(Ws.frame(op, data)); }
  text(s) { if (!this.closing) this.send(1, Buffer.from(s)); }
  close(code, reason = '') {
    if (this.closing) return;
    this.closing = true;
    const r = Buffer.from(String(reason).slice(0, 120)), p = Buffer.alloc(2 + r.length);
    p.writeUInt16BE(code); r.copy(p, 2);
    this.send(8, p);
    this.kill = setTimeout(() => this.socket.destroy(), 2000);   // in case the other side never answers
  }
  fail(code, reason) { this.close(code, reason); this.dead = true; this.buf = EMPTY; this.socket.end(); return false; }
  data(chunk) {
    this.last = Date.now();
    if (this.dead) return;
    this.buf = this.buf.length ? Buffer.concat([this.buf, chunk]) : chunk;
    while (!this.dead && this.parse());
  }
  parse() {   // one frame from the buffer, if it is complete
    const b = this.buf;
    if (b.length < 2) return false;
    const fin = b[0] & 0x80, op = b[0] & 0x0f;
    let len = b[1] & 0x7f, at = 2;
    if (len === 126) { if (b.length < 4) return false; len = b.readUInt16BE(2); at = 4; }
    else if (len === 127) { if (b.length < 10) return false; len = b.readUInt32BE(2) * 2 ** 32 + b.readUInt32BE(6); at = 10; }
    if (b[0] & 0x70) return this.fail(1002, 'reserved bits set');
    if (!(b[1] & 0x80)) return this.fail(1002, 'client frames must be masked');
    if (op >= 8 && (!fin || len > 125)) return this.fail(1002, 'bad control frame');
    if (len > MAX_MSG || (op === 0 && this.partLen + len > MAX_MSG)) return this.fail(1009, 'message too big');
    if (b.length < at + 4 + len) return false;
    const mask = b.subarray(at, at + 4), payload = Buffer.from(b.subarray(at + 4, at + 4 + len));
    for (let i = 0; i < len; i++) payload[i] ^= mask[i & 3];
    this.buf = b.subarray(at + 4 + len);
    this.frame(fin, op, payload);
    return true;
  }
  frame(fin, op, payload) {
    if (op === 8) {   // close: answer it (unless it answers ours), then hang up
      const code = payload.length >= 2 ? payload.readUInt16BE(0) : 0;
      if (payload.length === 1 || (code && !okCode(code))) return this.fail(1002, 'bad close frame');
      if (!this.closing) { this.closing = true; this.send(8, payload.subarray(0, code ? 2 : 0)); }
      this.dead = true;
      return this.socket.end();
    }
    if (op === 9) return this.send(10, payload);   // ping -> pong
    if (op === 10) return;                         // pong: only proves the member is there
    if (op === 0) {
      if (!this.parts) return this.fail(1002, 'continuation without a first frame');
      this.parts.push(payload); this.partLen += payload.length;
      if (!fin) return;
      payload = Buffer.concat(this.parts); op = this.partOp; this.parts = null; this.partLen = 0;
    } else if (op === 1 || op === 2) {
      if (this.parts) return this.fail(1002, 'a new message inside a fragmented one');
      if (!fin) { this.parts = [payload]; this.partOp = op; this.partLen = payload.length; return; }
    } else return this.fail(1002, 'unknown opcode');
    if (op === 2) {   // binary: only where a handler takes it (a room's member: live sound, v162); else as before
      if (!this.onbinary) return this.fail(1003, 'text messages only');
      if (!this.closing) this.onbinary(payload);
      return;
    }
    let text;
    try { text = UTF8.decode(payload); } catch { return this.fail(1007, 'invalid UTF-8'); }
    if (!this.closing) this.onmessage(text);
  }
}

function upgrade(req, socket, head) {
  socket.on('error', () => socket.destroy());
  const deny = (status, extra = '') => socket.end(`HTTP/1.1 ${status} ${http.STATUS_CODES[status]}\r\n${extra}Connection: close\r\nContent-Length: 0\r\n\r\n`);
  const url = parseUrl(req), key = req.headers['sec-websocket-key'];
  const peer = PEER && url && url.pathname === PEER_PATH + 'peerjs';   // (PeerJS asks for {path}peerjs)
  if (!url || (url.pathname !== '/api/ws' && !peer)) return deny(404);
  if (req.method !== 'GET' || !/^websocket$/i.test(req.headers.upgrade || '') || !/^[A-Za-z0-9+/]{22}==$/.test(key || '')) return deny(400);
  if (req.headers['sec-websocket-version'] !== '13') return deny(426, 'Sec-WebSocket-Version: 13\r\n');
  // only the app's pages (and the relay's own): a page elsewhere is refused before it gets a socket, as is a client
  // that sends no Origin at all (not a browser) unless --allow-no-origin
  if (!originOk(req, true)) { tally('sockets refused: origin not allowed'); return deny(403); }
  const accept = crypto.createHash('sha1').update(key + GUID).digest('base64');
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
  const ws = new Ws(socket), who = LIM.sockets || LIM.guesses ? clientOf(req) : null;
  // refused before anything of a room is sent: told why in the protocol's own error (PeerJS's for the introduction
  // server), then closed (4429 a limit, as asdf10k-collab-backend's; 4401 no or a wrong password)
  const no = (code, type, text, close) => { if (peer) peerOut(ws, type, { msg: text }); else ws.text(JSON.stringify({ t: 'error', code, text })); ws.close(close, code); };
  const fid = TOKEN ? failId(req) : '';
  if (fid && blocked(fid)) { tally('sockets refused: too many failed attempts from one address'); return no('limit', 'ERROR', FAIL_TEXT, 4429); }
  const given = fid && url.searchParams.get(peer ? 'key' : 'token');
  if (fid && !tokenMatches(given)) {
    if (given && given !== PEER_KEY) failed(fid);   // (PeerJS's default key: no password yet, as none at all)
    tally('sockets refused: missing or wrong token');
    return peer ? no('token', 'INVALID-KEY', 'Invalid key provided', 4401) : no('token', 'ERROR', TOKEN_TEXT, 4401);
  }
  if (who && LIM.sockets && who.socks >= LIM.sockets) {   // (told why, as the page logs it; not counted: it closes at once)
    tally('sockets refused: too many from one address');
    return no('busy', 'ERROR', 'too many connections from your network', 4429);
  }
  if (who) { who.socks++; who.at = Date.now(); socket.once('close', () => { who.socks--; who.at = Date.now(); }); }
  if (peer) peerJoin(ws, url.searchParams); else join(ws, url.searchParams, netOf(req), who, fid);
  if (head && head.length) ws.data(head);
}

// ---- rooms and members
const rooms = new Map();
// the bench's rooms (tools/bench/SPEC.md 32): a room made by POST /api/bench/rooms carries r.bench { at, hs }, is in no list,
// goes --bench-expire after it empties and --bench-life after it was made; its code is remembered BENCH_REMEMBER after it
// went (benchGone: code -> until, kept in the --keep file too), so neither a page bringing a room back (POST /api/rooms with
// that code) nor a restart ever makes it an ordinary room: 410 { bench: true }, and a socket 4004 'bench'
const benchGone = new Map(), BENCH_REMEMBER = 24 * 3600 * 1000, BENCH_ROOMS = 4;
const wasBench = code => { const t = benchGone.get(code); if (t > Date.now()) return true; if (t) benchGone.delete(code); return false; };
function benchForget(code, now = Date.now()) {
  benchGone.delete(code); benchGone.set(code, now + BENCH_REMEMBER);
  if (benchGone.size > 5000) benchGone.delete(benchGone.keys().next().value);   // (the oldest; a day's bench makes a few dozen)
  keepTouch();
}
const benchLive = () => [...rooms.values()].filter(r => r.bench).length;
let stored = 0;   // every room's size together (keys and values, as JSON), for --store
function makeRoom(code, app, version) {
  // (nets: the networks of the members it has had, the last few: an empty room stays listed on its network; next: the
  // version a reload order moves it to, until nextUntil, with that order, nextN and nextShell, v136)
  const r = { code, app, version, created: Date.now(), seq: 0, keys: new Map(), size: 0, members: new Map(), empty: Date.now(), nets: new Set(),
    next: '', nextUntil: 0, nextN: '', nextShell: null, reloadAt: 0 };
  rooms.set(code, r);
  keepTouch();
  return r;
}
// A room's version is the shared state's format of the app that made it (shared.js's FORMAT, networks-<n>). Until v136
// it never changed, so after a deploy that bumped it the pages still running the old app (back within a second of the
// relay's restart) made the room again under the old one, and every device that took the update was refused (4006) for
// as long as the room lived (6 hours after it emptied). So a room takes a newer networks-<n> from a newcomer once nobody of
// its own version is connected (or a reload order asked for it: next), and never an older one (a device that missed the
// update, waking in an upgraded room, is refused and reloads). Other versions: only the same one, as ever
const fmtN = v => { const m = /^networks-(\d+)$/.exec(v || ''); return m ? +m[1] : 0; };
const pub = m => ({ id: m.id, name: m.name, color: m.color, kind: m.kind, here: m.here, version: m.version, since: m.since, ...(m.out ? { out: 1 } : {}) });
// (a bench room's crowd, v296: its pretend people after the members, as the headset's members list has them; never in r.members)
const people = r => { const L = [...r.members.values()].map(pub); return r.crowd ? L.concat(r.crowd.list) : L; };
const stations = r => [...r.keys.keys()].filter(k => /^st\.[^.]+$/.test(k)).length;
const idle = r => (r.members.size ? 0 : Math.round((Date.now() - r.empty) / 1000));
const keysOut = r => Object.fromEntries([...r.keys].map(([k, e]) => [k, { v: e.v, seq: e.seq, by: e.by }]));
// (a presence fx, p.<id>, is passed by for a member whose socket is backed up: a slow headset gets the next pose rather
// than seconds of old ones, as trackersSend does; set and members messages never are. Safe to skip: every presence is
// whole, never a change against the one before (shared.js presenceOut: station, head, hands, grips, ... and ts), so the
// next one says all of it. The backlog leaves out this tick's corked bytes, Ws.backlog)
const PRES_BACKLOG = 64 * 1024;
function broadcast(room, msg, except) {
  const buf = Ws.frame(1, Buffer.from(JSON.stringify(msg))), pres = msg.t === 'fx' && typeof msg.k === 'string' && msg.k.startsWith('p.');
  for (const m of room.members.values()) {
    if (m === except || m.ws.closing) continue;   // nothing after a close frame
    if (pres && m.ws.backlog() > PRES_BACKLOG) { m.presSkipped = (m.presSkipped || 0) + 1; continue; }
    m.ws.later(buf);
  }
}
const send = (m, msg) => m.ws.text(JSON.stringify(msg));
const cut = (keys, n = 12) => (keys.length > n ? keys.slice(0, n).join(' ') + ` +${keys.length - n} more` : keys.join(' '));

// (net: the member's network, a hash: netOf; never its address, which is neither kept nor logged. who: its address's
// limits, clientOf; fid: its address for failed attempts while a password is set, failId)
function join(ws, q, net, who, fid) {
  const code = (q.get('room') || '').toUpperCase(), id = q.get('id') || '';
  const fatal = (c, text, close, quiet) => { if (quiet) tally(quiet); else log(`refused a socket (${text})`); ws.text(JSON.stringify({ t: 'error', code: c, text })); ws.close(close, c); };
  if (!CODE.test(code) || !ID.test(id)) return fatal('bad', 'a room code and a client id are needed', 4000);
  if (q.has('proto') && q.get('proto') !== String(PROTO)) return fatal('proto', `this relay speaks protocol ${PROTO}`, 4005);
  const room = rooms.get(code);
  // guessing codes: past its lookups of unknown codes an address gets no answer about any code (a known one included,
  // or the answer would say which exist) until a minute's worth has passed; a member coming back (its id in the room) is let in
  if (!(room && room.members.has(id)) && !canGuess(who)) return fatal('limit', GUESS_TEXT, 4429, 'sockets refused: too many unknown room codes from one address');
  if (!room && wasBench(code)) return fatal('bench', `bench room ${code} gone`, 4004);   // (SPEC 32.2: a page tells it from no room by the code)
  if (!room) { guessed(who); return fatal('room', `no room ${code}`, 4004); }   // (with a password: not a failed attempt, see authOk)
  // (SPEC 32.2, builder B: a bench room takes only a socket that says bench=1, the bench page's and its peer's, and such a
  // socket joins no other room: an old address of a bench room on a worn headset, or a bench page's rejoin of a code that a
  // restart without --keep let an ordinary room take, is refused as a bench room)
  if (!!room.bench !== (q.get('bench') === '1')) return fatal('bench', room.bench ? `room ${code} is a bench room` : `room ${code} is no bench room`, 4004);
  if (room.bench && id.startsWith('crowd-')) return fatal('bad', 'crowd- ids are the bench crowd\'s', 4000);   // (v296: its people's, crowd-01 to crowd-64)
  let m = room.members.get(id);
  if (m) {   // the same page again (a reconnect while its old socket hangs on): the new socket wins
    const old = m.ws;
    old.onmessage = old.onclose = old.onbinary = () => {};
    old.text(JSON.stringify({ t: 'error', code: 'replaced', text: 'connected again elsewhere' }));
    old.close(4008, 'replaced');
    m.ws = ws; m.net = net;
    m.sndSub = false;   // a new socket starts without the room's live sound: the page asks again on welcome
    m.talkSub = false;
  } else {
    m = { id, ws, net, name: '', color: '', kind: 'desktop', here: false, version: '', since: Date.now(), fx: { n: 0, t0: 0 }, sets: { n: 0, t0: 0 }, fxDropped: 0,
      out: false, osc: { n: 0, t0: 0 }, oscIn: { n: 0, t0: 0 }, oscDropped: 0, oscBad: 0, oscSaid: 0, oscRefused: false, oscTrk: false,
      outEver: false, snd: { n: 0, t0: 0 }, sndSub: false, sndRefused: false, sndTaken: false,
      talk: { n: 0, t0: 0 }, talkSid: 0, talkCfg: null, talkSub: false, talkRefused: false, talkFrames: 0, talkBytes: 0, talkDropped: 0, talkBad: 0, talkStray: 0, talkSaid: '',
      talkStraySaid: 0 };
    room.members.set(id, m);
  }
  if (net) { room.nets.delete(net); room.nets.add(net); if (room.nets.size > 8) room.nets.delete(room.nets.values().next().value); }
  room.empty = 0;
  ws.onmessage = text => {   // a value nested too deeply for JSON.stringify must not stop the relay
    try { message(room, m, text); } catch (err) { refuse(room, m, null, [], `bad message: ${err.message}`, 'bad'); }
  };
  ws.onbinary = buf => {   // live sound's frames (v162) and Talk's (tag 2, v178); as onmessage, nothing in them may stop the relay
    try { if (buf[0] === 2) talkBin(room, m, buf); else sndBin(room, m, buf); } catch (err) { log(`${code} ${buf[0] === 2 ? 'talk' : 'live sound'}: ${err.message}`); }
  };
  ws.onclose = () => leave(room, m);
  // (the room's own members see each other's names: its people list. --unlisted only keeps them out of what anyone else can ask)
  send(m, { t: 'welcome', you: id, room: code, app: room.app, version: room.version, seq: room.seq, keys: keysOut(room), members: people(room), now: Date.now(), proto: PROTO, snd: 1, talk: 1 });
  broadcast(room, { t: 'members', members: people(room) });
  talkJoined(room, m);
  log(`${code} join ${id} (${room.members.size} in the room)`);
}
function leave(room, m, why = 'leave') {
  if (room.members.get(m.id) !== m) return;
  m.ws.onmessage = m.ws.onclose = m.ws.onbinary = () => {};
  room.members.delete(m.id);
  OSC_TRK.delete(m);
  if (room.snd && room.snd.by === m) sndStop(room, m, 'gone');
  if (m.talkSid) talkStop(room, m, 'gone');
  if (room.crowd && room.crowd.by === m) crowdStop(room, 'gone', false, false);   // (the bench's crowd goes with its peer, v296)
  if (!room.members.size) { room.empty = Date.now(); keepTouch(); }
  broadcast(room, { t: 'members', members: people(room) });
  log(`${room.code} ${why} ${m.id} (${room.members.size} in the room)`);
}
function kick(room, m, code, text, close) {   // a fatal error: tell the member, close, and drop it at once
  log(`${room.code} refused ${m.id} (${text})`);
  send(m, { t: 'error', code, text });
  m.ws.close(close, code);
  leave(room, m, code === 'timeout' ? 'timeout' : 'leave');
}
function refuse(room, m, cid, keys, text, code = 'refused') {   // a write not stored; the member keeps its socket
  log(`${room.code} refused ${m.id} (${text})${keys.length && !text.includes(keys[0]) ? ': ' + cut(keys) : ''}`);
  send(m, { t: 'error', code, text, cid, keys });
}
function over(r, cap) {   // a fixed one-second window per member
  const now = Date.now();
  if (now - r.t0 >= 1000) { r.t0 = now; r.n = 0; }
  return ++r.n > cap;
}

// ---- the bench's crowd (v296, tools/bench/SPEC.md 33; relay/crowd.mjs): up to 64 pretend people the relay plays in a
// bench room, started, changed and stopped by the room's own peer (bench-<hs>), so the headset on the bench gets what that
// many headsets would send it and sends nothing more itself. room.crowd, never room.members: the tick's time-outs and pings,
// Talk, OSC and live sound never see it; the members list has its people after the members (people). A 10 ms timer
// (unref'd) sends each person's presence 15 times a second, at a phase of its own (kept after a late tick), built once and
// written to every member but the peer (none built while nobody else is there), a backed-up one passed by as broadcast
// does. It stops with n 0, as its peer leaves (a peer back on a new socket under its id, the same page again, keeps it),
// past its life, when the room goes and at a restart (memory only: never in the keep file). Each answer carries the
// stretch's figures since the message before: the relay's CPU (the whole process), what it sent each member, what it passed
// by, the timer's lateness
const CROWD_TICK = 10, CROWD_EVERY = 1000 / CROWD_HZ;
function crowdFresh(c) {
  const cpu = process.cpuUsage();
  c.s = { at: performance.now(), cpu, frames: 0, writes: 0, bytes: 0, skipped: 0, gen: 0, lags: [], to: new Set() };
}
// the stretch since the last answer: sec, frames made (only while a member but the peer was there to get them), per member
// what was sent (sent, bytes) and passed by (skipped; skipped totals all members', as the end line and GET /api/bench), the
// relay's CPU (the whole process, ms and % of one core), the crowd's own ms, the timer's lateness (ms: max, p95)
function crowdStats(c, fresh = true) {
  const S = c.s, sec = Math.max(0.001, (performance.now() - S.at) / 1000), cpu = process.cpuUsage(), to = Math.max(1, S.to.size);
  const cpuMs = ((cpu.user - S.cpu.user) + (cpu.system - S.cpu.system)) / 1000, L = S.lags.slice().sort((a, b) => a - b), r1 = v => Math.round(v * 10) / 10;
  const out = { sec: r1(sec), n: c.cfg.n, frames: S.frames, members: S.to.size, sent: Math.round(S.writes / to), bytes: Math.round(S.bytes / to), kbps: r1(S.bytes / to / sec / 1024), skipped: Math.round(S.skipped / to), skippedAll: S.skipped,
    cpuMs: Math.round(cpuMs), cpuPct: r1(cpuMs / (sec * 10)), genMs: r1(S.gen), lagMax: L.length ? r1(L[L.length - 1]) : 0, lagP95: L.length ? r1(L[Math.min(L.length - 1, Math.floor(L.length * 0.95))]) : 0 };
  c.tot.frames += S.frames; c.tot.bytes += S.bytes; c.tot.skipped += S.skipped; c.tot.cpuMs += cpuMs;
  if (fresh) crowdFresh(c);
  return out;
}
function crowdTick(room) {
  const c = room.crowd;
  if (!c || rooms.get(room.code) !== room) { if (c) crowdStop(room, 'room gone', false, false); return; }
  const t0 = performance.now(), now = Date.now(), S = c.s;
  if (c.tickAt) S.lags.push(Math.max(0, t0 - c.tickAt - CROWD_TICK));
  if (S.lags.length > 20000) S.lags.splice(0, 10000);
  c.tickAt = t0;
  if (now >= c.until) return crowdStop(room, 'time', true, true);
  const t = (now - c.t0) / 1000, to = [];
  for (const m of room.members.values()) if (m !== c.by && !m.ws.closing) to.push(m);
  for (let i = 0; i < c.cfg.n; i++) {
    if (now < c.next[i]) continue;
    c.next[i] = crowdNext(c.next[i], now, CROWD_EVERY);   // (a late timer: none made up, each on its own phase still)
    if (!to.length) continue;   // (nobody but the peer: nothing made, nothing counted)
    const id = c.ids[i], buf = Ws.frame(1, Buffer.from(JSON.stringify({ t: 'fx', k: 'p.' + id, v: crowdPose(c.cfg, i, t, now), by: id })));
    S.frames++;
    for (const m of to) {
      S.to.add(m.id);
      // (passed by as broadcast passes a real headset's: in the member's own "passed by" line too)
      if (m.ws.backlog() > PRES_BACKLOG) { S.skipped++; m.presSkipped = (m.presSkipped || 0) + 1; continue; }
      m.ws.later(buf); S.writes++; S.bytes += buf.length;
    }
  }
  S.gen += performance.now() - t0;
}
// (tell: the peer told it ended, with the last stretch's figures; list: the members told the crowd went)
function crowdStop(room, why, tell, list) {
  const c = room.crowd;
  if (!c) return null;
  clearInterval(c.timer);
  room.crowd = null;
  const st = crowdStats(c, false);
  log(`${room.code} crowd ended (${why}): ${c.tot.frames} presences, ${(c.tot.bytes / 1048576).toFixed(1)} MB, ${c.tot.skipped} passed by, cpu ${Math.round(c.tot.cpuMs)} ms`);
  if (tell && room.members.get(c.by.id) === c.by) send(c.by, { t: 'crowd', on: false, n: 0, why, stats: st });
  if (list && room.members.size) broadcast(room, { t: 'members', members: people(room) });
  return st;
}
function crowdMsg(room, m, msg) {
  const p = parseCrowd(msg), cid = typeof msg.cid === 'string' ? msg.cid.slice(0, 32) : Number.isInteger(msg.cid) ? msg.cid : null;   // (echoed as parseCrowd takes it: 32 at most)
  if (p.error) return refuse(room, m, cid, [], `bad crowd: ${p.error}`, 'bad');
  const cfg = p.c, was = room.crowd;
  if (!cfg.n) {
    const st = was ? crowdStop(room, 'stopped', false, true) : null;
    return send(m, { t: 'crowd', cid, on: false, n: 0, why: 'stopped', stats: st });
  }
  const now = Date.now();
  // (a change in place: the crowd's clock and the first ones' phases kept, so ids 1 to n stay and nobody jumps but by the
  // new settings; life starts again)
  const c = was || { by: m, t0: now, next: [], tickAt: 0, tot: { frames: 0, bytes: 0, skipped: 0, cpuMs: 0 } };
  const st = was ? crowdStats(was) : null;
  c.cfg = cfg; c.until = now + cfg.life * 1000; c.by = m;
  c.ids = Array.from({ length: cfg.n }, (_, i) => crowdId(i));
  for (let i = c.next.length; i < cfg.n; i++) c.next.push(now + ((i * 0.618034) % 1) * CROWD_EVERY);
  c.next.length = cfg.n;
  c.list = crowdMembers(cfg, room.version, c.t0);
  if (!was) { crowdFresh(c); room.crowd = c; c.timer = setInterval(() => crowdTick(room), CROWD_TICK); c.timer.unref(); }
  broadcast(room, { t: 'members', members: people(room) });
  log(`${room.code} crowd of ${cfg.n} (bench${was ? ', changed' : ''})`);
  send(m, { t: 'crowd', cid, on: true, n: cfg.n, stats: st });
}

function message(room, m, text) {
  let msg;
  try { msg = JSON.parse(text); } catch { return refuse(room, m, null, [], 'bad message: not JSON', 'bad'); }
  if (!msg || typeof msg !== 'object' || Array.isArray(msg)) return refuse(room, m, null, [], 'bad message: not an object', 'bad');
  if (msg.t === 'set') return set(room, m, msg);
  if (msg.t === 'fx') {
    if (typeof msg.k !== 'string' || msg.k.length > 128 || !KEY.test(msg.k) || msg.v === undefined) return refuse(room, m, null, [], 'bad fx: k and v needed', 'bad');
    if (text.length > MAX_FX) return refuse(room, m, null, [msg.k], 'bad fx: too big', 'bad');
    if (over(m.fx, FX_RATE)) { m.fxDropped++; return; }   // counted, logged once a tick
    return broadcast(room, { t: 'fx', k: msg.k, v: msg.v, by: m.id }, m);
  }
  if (msg.t === 'ping') return send(m, { t: 'pong', c: Number.isFinite(msg.c) ? msg.c : null, now: Date.now() });
  if (msg.t === 'osc') return oscFrom(room, m, msg, text);
  if (msg.t === 'osc-cfg') return oscCfg(room, m, msg);
  if (msg.t === 'snd-start') return sndStart(room, m, msg);
  if (msg.t === 'snd-stop') return m.out ? (room.snd && room.snd.by === m ? sndStop(room, m, 'stopped') : sndStatus(room, m)) : sndRefuse(room, m, 'snd-stop');
  if (msg.t === 'snd-sub') return sndSub(room, m, msg);
  if (msg.t === 'talk-start') return talkStart(room, m, msg);
  if (msg.t === 'talk-stop') return talkStop(room, m, 'stopped');
  if (msg.t === 'talk-sub') return talkSub(room, m, msg);
  if (msg.t === 'hello') {
    const version = str(msg.version, 64);
    if (msg.proto !== undefined && msg.proto !== PROTO) return kick(room, m, 'proto', `this relay speaks protocol ${PROTO}`, 4005);
    if (version && room.version && version !== room.version && !takeOver(room, m, version)) return kick(room, m, 'version', `the room runs version ${room.version}`, 4006);
    if (version && !room.version) { room.version = version; keepTouch(); }   // a room made without a version takes the first one
    const hereWas = m.here;
    Object.assign(m, { name: str(msg.name, 32), color: /^#[0-9a-f]{3,8}$/i.test(msg.color) ? msg.color : '',
      kind: KINDS.includes(msg.kind) ? msg.kind : 'desktop', here: msg.here === true, version, obeys: msg.reload === 1, out: msg.out === 1 });
    if (!m.out) { OSC_TRK.delete(m); m.oscTrk = false; }
    if (m.out) m.outEver = true;
    if (!m.out && room.snd && room.snd.by === m) sndStop(room, m, 'gone');
    if (m.talkSid && (m.out || m.kind === 'cam')) talkStop(room, m, 'gone'); else if (m.talkSid && m.here !== hereWas) talkList(room);
    broadcast(room, { t: 'members', members: people(room) });
    return log(`${room.code} hello ${m.id}${UNLISTED ? '' : ` "${m.name}"`} ${m.kind}${m.here ? ' here' : ''}${m.out ? ' output page' : ''} ${version}`);
  }
  // (v296, tools/bench/SPEC.md 33: the bench's crowd, from a bench room's own peer on a relay with --bench; from anyone else
  // the same refusal as an older relay's)
  if (msg.t === 'crowd' && OPT.bench && room.bench && m.id === 'bench-' + room.bench.hs) return crowdMsg(room, m, msg);
  refuse(room, m, null, [], `bad message: unknown t ${JSON.stringify(String(msg.t)).slice(0, 40)}`, 'bad');
}

// a newcomer of another version: the room moves to it when it is newer and nobody of the room's own version is connected, or
// when a reload order (POST /api/rooms/<code>/reload) asked for it in the last two minutes; then the members still on the
// old version get the relay's own reload order (they reload by it; an older app ignores it) and are refused afterwards, so
// their own live updates ask them to reload (true: taken). When: an app that obeys reload orders (its hello says reload: 1,
// v136) reloads in its turn, up to 8 s after it got the order (by when it came into the room, so ten devices do not hit
// the router at once; a headset at least 3 s), so it is refused only ORDER_GRACE after it was first told (the order, else
// now), never before its turn: refused earlier, it reloaded at once (a page) or was asked (a headset) mid-countdown, and the
// stagger was lost (review of v136). An older app, which ignores the order, 3 s later as before
const ORDER_GRACE = 12000;
function takeOver(room, m, version) {
  const was = room.version, a = fmtN(was), b = fmtN(version), t = Date.now();
  if (!a || !(b > a)) return false;
  const old = [...room.members.values()].filter(x => x !== m && x.version === was), asked = room.next === version && t < room.nextUntil;
  if (old.length && !asked) return false;
  room.version = version;
  keepTouch();
  log(`${room.code} version ${was} -> ${version}${old.length ? ` (${old.length} on ${was} told to reload)` : ''}`);
  if (old.length) {
    const buf = Ws.frame(1, Buffer.from(JSON.stringify({ t: 'fx', k: 'q.reload', v: { n: room.nextN || crypto.randomBytes(6).toString('base64url'), to: version, shell: room.nextShell, by: '', at: t }, by: '' })));
    for (const x of old) {
      if (!x.ws.closing) x.ws.write(buf);
      const told = x.toldAt && t - x.toldAt < 120000 ? Math.min(x.toldAt, t) : t;
      setTimeout(() => { if (room.members.get(x.id) === x && x.version === was) kick(room, x, 'version', `the room runs version ${version} now`, 4006); },
        x.obeys ? Math.max(3000, told + ORDER_GRACE - t) : 3000);
    }
  }
  return true;
}

function check(k, v) {   // why a [key, value] pair cannot be stored, or ''
  if (typeof k !== 'string' || k.length > 128 || !KEY.test(k)) return 'bad key';
  if (k.startsWith('st.') && !STATION.test(k)) return 'bad station id';
  if (v === undefined) return 'no value';
  if (v === null) return DELETABLE.test(k) ? '' : 'null outside the deletable families';
  if (JSON.stringify(v).length > MAX_VALUE) return 'value too big';
  const s = STATION.exec(k);
  if (s && k === 'st.' + s[1] && !(typeof v === 'object' && !Array.isArray(v) && typeof v.story === 'string' && v.story)) return 'a station needs a story';
  return '';
}
function set(room, m, msg) {
  const cid = typeof msg.cid === 'string' || Number.isFinite(msg.cid) ? msg.cid : null;
  const all = msg.batch;
  if (!Array.isArray(all) || !all.length || all.length > MAX_BATCH) return refuse(room, m, cid, [], `bad batch: 1 to ${MAX_BATCH} [key, value] pairs`, 'bad');
  const named = all.map(p => (Array.isArray(p) ? String(p[0]).slice(0, 128) : '?'));
  if (over(m.sets, SET_RATE)) return refuse(room, m, cid, named, `more than ${SET_RATE} writes a second`, 'rate');
  const bad = [], good = [], st = new Map();   // st: station id -> its value after this batch (null: removed)
  for (const p of all) {
    const [k, v] = Array.isArray(p) && p.length === 2 ? p : [];
    const why = Array.isArray(p) && p.length === 2 ? check(k, v) : 'not a [key, value] pair';
    if (why) { bad.push([typeof k === 'string' ? k.slice(0, 128) : '?', why]); continue; }
    good.push({ k, v, n: v === null ? 0 : k.length + JSON.stringify(v).length });   // a key's size counts too
    const s = STATION.exec(k);
    if (s && k === 'st.' + s[1]) st.set(s[1], v);
  }
  // a station's state keys need the station (as it stands after this batch); a value that names the
  // story it was written for must name the station's story (a late write from before a change is stale)
  const ok = good.filter(({ k, v }) => {
    const s = STATION.exec(k);
    if (!s || k === 'st.' + s[1] || v === null) return true;
    const station = st.has(s[1]) ? st.get(s[1]) : room.keys.get('st.' + s[1])?.v;
    const why = !station ? 'no such station' : v && typeof v === 'object' && typeof v.story === 'string' && v.story !== station.story ? `stale: the station shows ${station.story}` : '';
    if (why) bad.push([k, why]);
    return !why;
  });
  // the epoch rule: a station that shows another story (or goes) loses its state keys, in this seq
  const gone = [];
  for (const [id, v] of st) {
    const old = room.keys.get('st.' + id);
    if (old && v && old.v.story === v.story) continue;
    for (const k of room.keys.keys()) if (k.startsWith(`st.${id}.`)) gone.push(k);
  }
  // the room as it would be after the batch: its size and how many keys
  const after = new Map(gone.map(k => [k, 0]));
  for (const { k, v, n } of ok) after.set(k, v === null ? 0 : n);
  let grow = 0, more = 0;
  for (const [k, n] of after) { const e = room.keys.get(k); grow += n - (e ? e.n : 0); more += (n ? 1 : 0) - (e ? 1 : 0); }
  if (ok.length && room.size + grow > MAX_ROOM) return refuse(room, m, cid, named, 'the room is full');
  if (ok.length && more > 0 && room.keys.size + more > MAX_KEYS) return refuse(room, m, cid, named, `the room is full (${MAX_KEYS} keys)`);
  if (ok.length && STORE && grow > 0 && stored + grow > STORE) return refuse(room, m, cid, named, 'the relay is full');   // (--store: every room together)
  if (ok.length) {
    const seq = ++room.seq, out = [];
    stored -= room.size;
    const drop = k => { const e = room.keys.get(k); if (e) { room.size -= e.n; room.keys.delete(k); } };
    for (const k of gone) { drop(k); out.push([k, null]); }
    for (const { k, v, n } of ok) {
      if (v === null) drop(k);
      else { room.size += n - (room.keys.get(k)?.n || 0); room.keys.set(k, { v, seq, by: m.id, n }); }
      out.push([k, v]);
    }
    stored += room.size;
    keepTouch(); room.keepKeys = null;
    broadcast(room, { t: 'set', batch: out, seq, by: m.id, cid });
    setsNote(room, m, seq, out);
  }
  if (bad.length) refuse(room, m, cid, bad.map(b => b[0]), bad.map(([k, w]) => `${k}: ${w}`).join('; ').slice(0, 500));
}

// a room's writes said in one line a second at most (v219: a station dragged writes many a second), and at once before
// any other log line (v220: before, a set came up to 5 s late, after lines of what followed it): how many, their numbers,
// and each member's keys after its id (=null: deleted). At most SETS.max keys a line; the rest counted as +n more
function setsNote(room, m, seq, out) {
  if (OPT.quiet) return;
  const L = room.setLog || (room.setLog = { n: 0, from: seq, to: seq, keys: 0, by: new Map() });
  L.n++; L.to = seq;
  let b = L.by.get(m.id);
  if (!b) L.by.set(m.id, b = { keys: new Set(), more: 0 });
  for (const [k, v] of out) {
    const s = v === null ? k + '=null' : k;
    if (b.keys.has(s)) continue;
    if (L.keys < SETS.max) { b.keys.add(s); L.keys++; } else b.more++;   // (more: writes of keys not kept, not distinct)
  }
  SETS.rooms.add(room);
  if (!SETS.t) SETS.t = setTimeout(setsFlush, SETS.ms);
}
function setsFlush() {
  clearTimeout(SETS.t); SETS.t = 0;
  const all = [...SETS.rooms];
  SETS.rooms.clear();
  for (const room of all) setsSay(room);
}
function setsSay(room) {
  const L = room.setLog;
  if (!L) return;
  room.setLog = null;
  const by = [...L.by].map(([id, b]) => {
    const ks = [...b.keys], more = Math.max(0, ks.length - 40) + b.more;
    return `${id}: ${[...ks.slice(0, 40), ...(more ? [`+${more} more`] : [])].join(' ')}`;
  });
  say(`${room.code} ${L.n === 1 ? 'set' : L.n + ' sets'} #${L.from}${L.n === 1 ? '' : '..#' + L.to} by ${by.join('; ')}`);
}

// ---- --keep <file>: the rooms kept across restarts (v136). Until then a restart (every deploy on Coolify) emptied every
// room, and the pages still open made them again within a second, under the old app's version. Every room's code, app,
// version, seq, keys and when it was last occupied (empty: as of writing, for one with members) go to <file> as JSON,
// written to a temporary file beside it and renamed (never half a file), every 5 s when something changed and as the relay
// stops (SIGINT, SIGTERM: a container stop), and read back as it starts (rooms expired meanwhile left out, every key
// checked as a write is). With a rolling update the new relay may read the file before the old one wrote it as it stopped:
// so for 2 minutes after the start the file is looked at every second, and what another relay wrote there is taken (a room
// this relay does not have; one it read and that nobody has changed here since, when the file's is newer: its members
// reconnect to it, 1012)
const KEEP = OPT.keep ? path.resolve(String(OPT.keep)) : '';
// (ok, err: whether the last write went in, and its error's code; v330: a Docker named volume new at /data took the image
// folder's owner, root, and the relay running as node wrote nothing while /api/ping still said keep: so the file is written
// once as the relay starts, and the start line and ping's keepOk say whether rooms are really kept)
// (stuck: a file there that could not be read nor put aside: never written over, keepOk false with keepErr 'BADFILE')
const KP = { dirty: false, busy: false, id: crypto.randomBytes(6).toString('hex'), mtime: 0, final: false, start: Date.now(), ok: null, err: '', stuck: false };
function keepTouch() { if (KEEP) KP.dirty = true; }
// (each room's keys as JSON kept until its next write, v219: every 5 s while anything changed, every room was stringified
// again, up to 4 MB each)
function keepOut() {
  const now = Date.now(), J = JSON.stringify;
  const one = r => {
    if (r.keepKeys == null) r.keepKeys = J(Object.fromEntries([...r.keys].map(([k, e]) => [k, { v: e.v, seq: e.seq, by: e.by }])));
    return J({ code: r.code, app: r.app, version: r.version, created: r.created, seq: r.seq, empty: r.members.size ? now : r.empty, ...(r.bench ? { bench: r.bench } : {}) }).slice(0, -1) + ',"keys":' + r.keepKeys + '}';
  };
  // (the bench's rooms keep their mark, and the codes of those gone stay remembered across a restart: SPEC 32.2)
  return `{"keep":1,"by":${J(KP.id)},"at":${now},"rooms":[${[...rooms.values()].map(one).join(',')}],"benchGone":${J(Object.fromEntries(benchGone))}}`;
}
function keepWrite(final) {
  if (!KEEP || KP.final || KP.stuck || (KP.busy && !final)) return;
  KP.dirty = false;
  const text = keepOut(), tmp = `${KEEP}.${KP.id}${final ? '-stop' : ''}.tmp`;
  const done = err => {
    KP.busy = false;
    keepSaid(err);
    if (err) { KP.dirty = true; return; }
    try { KP.mtime = fs.statSync(KEEP).mtimeMs; } catch { /* gone */ }
  };
  if (final) { KP.final = true; try { fs.writeFileSync(tmp, text); fs.renameSync(tmp, KEEP); done(); } catch (err) { done(err); } return; }
  KP.busy = true;
  // (the stop's write came meanwhile: it said how it went, so this one says nothing and only takes its temporary file away;
  // a rename that did run before it is written over by the stop's)
  const after = err => { if (!KP.final) return done(err); KP.busy = false; fs.promises.unlink(tmp).catch(() => {}); };
  fs.promises.writeFile(tmp, text).then(() => (KP.final ? null : fs.promises.rename(tmp, KEEP))).then(() => after(), after);
}
// the outcome of a write kept for /api/ping (keepOk, keepErr: the code only, never a path) and said when it changes (not
// every 5 s while a folder stays unwritable)
function keepSaid(err) {
  const code = err ? String(err.code || 'error').slice(0, 32) : '';
  if (err && (KP.ok !== false || KP.err !== code)) log(`--keep: cannot write ${KEEP} (${code}): rooms are NOT kept across restarts`);
  else if (!err && KP.ok === false) log(`--keep: ${KEEP} written again: rooms are kept`);
  KP.ok = !err; KP.err = code;
}
// the write at the start (v330): the rooms read back, or none, by the same temporary file and rename, so a folder the relay
// cannot write is known at once. A file there that could not be read and could not be put aside is never written over: then
// only the temporary file is tried (and removed: this relay's own)
function keepProbe(state) {
  const tmp = `${KEEP}.${KP.id}.tmp`;
  try {
    fs.writeFileSync(tmp, state === 'stuck' ? '' : keepOut());
    if (state === 'stuck') {
      // (the folder can be written, but the file there is never written over: not kept, and said so, BADFILE)
      fs.unlinkSync(tmp);
      KP.stuck = true; KP.ok = false; KP.err = 'BADFILE';
      log(`--keep: ${KEEP} could not be read nor put aside: it is not written over, so rooms are NOT kept (move it away and restart)`);
      return;
    }
    fs.renameSync(tmp, KEEP); KP.dirty = false; KP.mtime = fs.statSync(KEEP).mtimeMs;
    keepSaid(null);
  } catch (err) {
    try { fs.unlinkSync(tmp); } catch { /* never made */ }
    keepSaid(err);
    // (written again by the 5 s timer, so keepOk comes back once the folder can be written, rooms changed or not)
    if (state !== 'stuck') KP.dirty = true;
  }
}
// the file read back: its rooms, each key checked as a write is (anything else left out); null: none, or not one
function keepRead() {
  let text = '';
  try { text = fs.readFileSync(KEEP, 'utf8'); KP.mtime = fs.statSync(KEEP).mtimeMs; } catch (err) { return err.code === 'ENOENT' || err.code === 'ENOTDIR' ? null : { error: err.code || err.message }; }
  let o;
  try { o = JSON.parse(text); } catch { return { error: 'not JSON' }; }
  if (!o || o.keep !== 1 || !Array.isArray(o.rooms)) return { error: 'not a file of rooms' };
  const now = Date.now(), out = [], gone = {};
  if (o.benchGone && typeof o.benchGone === 'object') for (const [c, t] of Object.entries(o.benchGone)) if (CODE.test(c) && Number.isFinite(t) && t > now) gone[c] = t;
  for (const e of o.rooms) {
    if (!e || typeof e !== 'object' || typeof e.code !== 'string' || !CODE.test(e.code) || !e.keys || typeof e.keys !== 'object') continue;
    const empty = Number.isFinite(e.empty) ? e.empty : +o.at || now;
    // (a bench room keeps its mark; one past its own times is not brought back, and its code is remembered as gone)
    // (L4: a group's room keeps its group's id, SPEC 37.3; the group's sync points and its code at the relay do not come back)
    const bench = e.bench && typeof e.bench === 'object' ? Object.assign({ at: Number.isFinite(e.bench.at) ? e.bench.at : now, hs: str(e.bench.hs, 8) }, typeof e.bench.group === 'string' && BENCH_GID.test(e.bench.group) ? { group: e.bench.group } : {}) : null;
    const created = Number.isFinite(e.created) ? e.created : now;
    if (bench && (now - empty > OPT['bench-expire'] * 1000 || now - created > OPT['bench-life'] * 1000)) { gone[e.code] = Math.max(gone[e.code] || 0, now + BENCH_REMEMBER); continue; }
    if (now - empty > OPT.expire * 1000) continue;   // (expired meanwhile)
    const keys = new Map();
    let size = 0, seq = Number.isInteger(e.seq) && e.seq >= 0 ? e.seq : 0;
    for (const [k, x] of Object.entries(e.keys)) {
      if (!x || typeof x !== 'object' || x.v === undefined || x.v === null || check(k, x.v)) continue;
      const n = k.length + JSON.stringify(x.v).length, q = Number.isInteger(x.seq) && x.seq >= 0 ? x.seq : 0;
      if (keys.size >= MAX_KEYS || size + n > MAX_ROOM) break;
      keys.set(k, { v: x.v, seq: q, by: typeof x.by === 'string' ? x.by.slice(0, 64) : '', n });
      size += n; seq = Math.max(seq, q);
    }
    out.push({ code: e.code, app: str(e.app, 32), version: str(e.version, 64), created, seq, empty, keys, size, bench });
  }
  return { by: typeof o.by === 'string' ? o.by : '', rooms: out, gone };
}
// (first: what the start's write may do: 'none' no file, 'read' read, 'aside' a bad one put aside, 'stuck' a bad one still there)
function keepLoad(first) {
  const got = keepRead();
  if (!got) { if (first) log(`--keep: no ${KEEP} yet (written now, with no rooms)`); return 'none'; }
  if (got.error) {
    log(`--keep: ${KEEP} could not be read (${got.error})${first ? ': starting with no rooms, the file kept as ' + path.basename(KEEP) + '.bad' : ''}`);
    if (first) try { fs.renameSync(KEEP, KEEP + '.bad'); return 'aside'; } catch { return fs.existsSync(KEEP) ? 'stuck' : 'aside'; }
    return 'stuck';
  }
  if (!first && got.by === KP.id) return;   // (this relay's own)
  let n = 0;
  for (const [c, t] of Object.entries(got.gone || {})) if (!(benchGone.get(c) >= t) && !(rooms.get(c) && rooms.get(c).bench)) benchGone.set(c, t);
  for (const e of got.rooms) {
    const r = rooms.get(e.code);
    if (r && !(e.seq > r.seq && r.seq === r.keptSeq)) continue;   // (changed here since it was read: ours stands)
    if ((!r && rooms.size >= MAX_ROOMS) || (STORE && stored - (r ? r.size : 0) + e.size > STORE)) continue;
    const x = r || makeRoom(e.code, e.app, e.version);
    stored += e.size - (r ? r.size : 0);
    Object.assign(x, { app: e.app, version: e.version, created: e.created, seq: e.seq, keys: e.keys, size: e.size, keptSeq: e.seq, keepKeys: null, bench: e.bench || (r && r.bench) || null }, r ? {} : { empty: e.empty });
    if (x.bench) benchGone.delete(x.code);
    if (r) for (const m of r.members.values()) m.ws.close(1012, 'room read again');   // (they come back to it as it is now)
    n++;
  }
  if (first) KP.dirty = false;   // (the file has them as they are)
  if (n || first) log(`--keep: ${n} room${n === 1 ? '' : 's'} read ${first ? 'back' : 'again'} from ${KEEP}${first ? '' : ' (written by another relay)'}`);
  return 'read';
}
if (KEEP) {
  try { fs.mkdirSync(path.dirname(KEEP), { recursive: true }); } catch { /* said as it is written */ }
  keepProbe(keepLoad(true));
  setInterval(() => { if (KP.dirty) keepWrite(false); }, 5000).unref();
  const look = setInterval(() => {
    if (Date.now() - KP.start > 120000) return clearInterval(look);
    let mt = 0;
    try { mt = fs.statSync(KEEP).mtimeMs; } catch { return; }
    if (mt !== KP.mtime && !KP.busy) keepLoad(false);
  }, 1000);
  look.unref();
}

// ---- an introduction server for peer to peer: what PeerJS 1.5.5's client expects of a PeerServer, at /peerjs
// (so a client passes { host, port, path: '/peerjs', secure } and the default key 'peerjs'). Devices that link to
// each other directly (WebRTC) meet here by id, swap their offers, answers and candidates, and then talk without it.
// For tests, and for an event's own when the public one (0.peerjs.com) is down or not wanted. Nothing is stored:
// an id lives while its socket does (or until it is silent for --timeout), and messages for an id not yet connected
// wait PEER_WAIT, then each sender hears EXPIRE (as from PeerJS's own server).
const PEER_PATH = '/peerjs/', PEER_KEY = 'peerjs', PEER_ID = /^[A-Za-z0-9]+(?:[ _-][A-Za-z0-9]+)*$/;   // (PeerJS's own id rule)
const PEER_MAX = 5000, PEER_WAIT = 5000, PEER_RATE = 200, PEER_MSG = 64 << 10, PEER_HELD = 128 << 10, PEER_QUEUES = 500;
const PEER_PASS = new Set(['OFFER', 'ANSWER', 'CANDIDATE', 'LEAVE']);   // passed on from src to dst; HEARTBEAT is life only
const peers = new Map(), waiting = new Map();   // id -> { id, token, ws }; an absent id -> { msgs, size, from, timer }
const peerOut = (ws, type, payload) => ws.text(JSON.stringify(payload ? { type, payload } : { type }));
// an id as the log shows it: a slot of rooms on this network (shared.js, slotId) carries the network's hash, never logged
const pid = id => String(id).replace(/^(\w+-near-.+-)[0-9a-f]{6}(-\d+)$/, '$1******$2');

function peerJoin(ws, q) {
  const id = q.get('id') || '', token = q.get('token') || '', key = q.get('key') || '';
  const shut = (type, msg, code, why) => { if (why) log(`peer refused ${pid(id.slice(0, 64)) || '(no id)'} (${why})`); peerOut(ws, type, { msg }); ws.close(code, why || msg); };
  if (!id || !token || !key) return shut('ERROR', 'No id, token, or key supplied to websocket server', 4000, 'no id, token or key');
  if (!TOKEN && key !== PEER_KEY) return shut('INVALID-KEY', 'Invalid key provided', 4003, 'another key');   // (with a password: checked as the socket opened)
  if (id.length > 64 || !PEER_ID.test(id) || token.length > 64) return shut('ERROR', 'Invalid id or token', 4000, 'a bad id or token');
  let p = peers.get(id);
  if (p && p.token !== token) return shut('ID-TAKEN', 'ID is taken', 4001, 'id taken');
  const back = !!p;
  if (p) {   // the same device again (it reconnects while its old socket hangs on): the new socket wins
    const old = p.ws;
    old.onmessage = old.onclose = () => {};
    old.close(4008, 'replaced');
    p.ws = ws;
  } else {
    if (peers.size >= PEER_MAX) return shut('ERROR', 'Server has reached its concurrent user limit', 4013, 'full');
    peers.set(id, p = { id, token, ws, rate: { n: 0, t0: 0 }, dropped: 0 });
  }
  ws.onmessage = text => peerMessage(p, text);
  ws.onclose = () => peerLeave(p);
  peerOut(ws, 'OPEN');
  log(`peer ${back ? 'back' : 'join'} ${pid(id)} (${peers.size} connected)`);
  const w = waiting.get(id);   // what came for it meanwhile, in order
  if (w) { clearTimeout(w.timer); waiting.delete(id); for (const m of w.msgs) ws.text(m); }
}
function peerLeave(p, why = 'leave') {
  if (peers.get(p.id) !== p) return;
  p.ws.onmessage = p.ws.onclose = () => {};
  peers.delete(p.id);   // the id is free at once
  log(`peer ${why} ${pid(p.id)} (${peers.size} connected)`);
}
function peerMessage(p, text) {   // anything else is ignored, as PeerJS's own server does (a reply of ERROR would end the client)
  if (peers.get(p.id) !== p || text.length > PEER_MSG) return;
  let m;
  try { m = JSON.parse(text); } catch { return; }
  if (!m || typeof m !== 'object' || !PEER_PASS.has(m.type) || typeof m.dst !== 'string' || !m.dst || m.dst.length > 64) return;
  if (over(p.rate, PEER_RATE)) { p.dropped++; return; }   // counted, logged once a tick
  const out = JSON.stringify({ type: m.type, src: p.id, dst: m.dst, payload: m.payload });   // src is always the sender's id
  const to = peers.get(m.dst);
  if (to) return to.ws.text(out);
  if (m.type === 'LEAVE') return;   // nobody there to tell
  let w = waiting.get(m.dst);
  if (!w) {
    if (waiting.size >= PEER_QUEUES) return;
    const dst = m.dst;
    waiting.set(dst, w = { msgs: [], size: 0, from: new Set(), timer: setTimeout(() => peerExpire(dst), PEER_WAIT) });
  }
  if (w.size + out.length > PEER_HELD) return;
  w.msgs.push(out); w.size += out.length; w.from.add(p.id);
}
function peerExpire(dst) {   // nobody came for these: each sender hears it once, as from that id
  const w = waiting.get(dst);
  if (!w) return;
  waiting.delete(dst);
  for (const src of w.from) { const p = peers.get(src); if (p) p.ws.text(JSON.stringify({ type: 'EXPIRE', src: dst, dst: src })); }
  log(`peer ${pid(dst)} never came (${w.msgs.length} messages for it from ${[...w.from].map(pid).join(' ')})`);
}

// silent members time out, everybody gets a WebSocket ping, rooms without members expire
setInterval(() => {
  const now = Date.now();
  for (const p of peers.values()) {   // a browser answers pings by itself, so only a device that has gone falls silent
    if (now - p.ws.last > OPT.timeout * 1000) { p.ws.close(4009, 'timeout'); peerLeave(p, 'timeout'); continue; }
    if (now - p.ws.pinged >= OPT.ping * 1000) { p.ws.send(9, EMPTY); p.ws.pinged = now; }
    if (p.dropped) { log(`peer dropped ${p.dropped} messages from ${pid(p.id)} (more than ${PEER_RATE} a second)`); p.dropped = 0; }
  }
  for (const room of rooms.values()) {
    for (const m of room.members.values()) {
      if (m.presSkipped) { log(`${room.code} passed by ${m.presSkipped} presence fx for ${m.id} (its connection backed up)`); m.presSkipped = 0; }
      if (now - m.ws.last > OPT.timeout * 1000) { kick(room, m, 'timeout', `silent for ${OPT.timeout} s`, 4009); continue; }
      if (now - m.ws.pinged >= OPT.ping * 1000) { m.ws.send(9, EMPTY); m.ws.pinged = now; }
      if (m.fxDropped) { log(`${room.code} refused ${m.fxDropped} fx from ${m.id} (more than ${FX_RATE} a second)`); m.fxDropped = 0; }
      if (room.snd && room.snd.by === m && (room.snd.dropped !== room.snd.saidDropped || room.snd.bad !== room.snd.saidBad)) {   // (counts only)
        const s = room.snd;
        log(`${room.code} live sound from ${m.id}: ${s.frames} frames, ${s.dropped} dropped, ${s.bad} bad so far`);
        s.saidDropped = s.dropped; s.saidBad = s.bad;
      }
      if ((m.oscDropped || m.oscBad) && now - m.oscSaid >= 1000) {   // (counts only, never what the messages said)
        log(`${room.code} OSC from ${m.id}: ${[m.oscDropped && `${m.oscDropped} dropped (more than ${OSC_RATE} a second)`, m.oscBad && `${m.oscBad} bad`].filter(Boolean).join(', ')}`);
        m.oscDropped = m.oscBad = 0; m.oscSaid = now;
      }
    }
    // (a bench room: --bench-expire after it empties, and --bench-life after it was made, its members told: SPEC 32.2)
    const old = room.bench && now - room.created > OPT['bench-life'] * 1000;
    if (old) for (const m of [...room.members.values()]) kick(room, m, 'bench', `a bench room lives at most ${OPT['bench-life']} s`, 4004);
    if (!room.members.size && (old || now - room.empty > (room.bench ? OPT['bench-expire'] : OPT.expire) * 1000)) {
      rooms.delete(room.code); stored -= room.size; keepTouch();
      if (room.bench) benchForget(room.code, now);
      log(`${room.code} expired${room.bench ? ' (a bench room)' : ''}`);
    }
  }
  // the limits per address: forgotten once nothing of an address is open and its buckets are full again; the
  // refusals said in one line each (a crowd of them must not fill the log)
  for (const [k, c] of CLIENTS) if (!c.socks && now - c.at > 120000) CLIENTS.delete(k);
  for (const [k, h] of FAILS) if (now - h.since > 60000) FAILS.delete(k);
  for (const [what, n] of TALLY) log(`${what} (${n})`);
  TALLY.clear();
}, Math.max(50, Math.min(5000, OPT.ping * 1000, OPT.timeout * 250, OPT.expire * 250, OPT.bench ? OPT['bench-expire'] * 250 : 5000)));

// ---- HTTP: the API (with CORS, for the app on another origin) and the app's files
function parseUrl(req) { try { return req.url.startsWith('/') ? new URL('http://relay' + req.url) : null; } catch { return null; } }

// ---- rooms on this network: a client's network as a short hash, never its address (neither kept nor logged: the
// relay's log names no address). Behind n reverse proxies (--proxy n) the address is the n-th from the right in
// X-Forwarded-For: each proxy adds the address it was reached from, so that is the one the outermost proxy saw
// (anything before it came from the client and could be made up; with fewer entries, the first); without --proxy the
// header is ignored. A private address stands for its /24 (one network: a relay on the LAN sees the headsets' own addresses),
// IPv6 for its /64, this machine for itself. The hash is the page's own (shared.js, netHash: the same salt): the public
// address the STUN server tells a page without a relay gives the same id, so a room used on a network through a relay
// on the internet is on that network peer to peer too. 24 bits: one id stands for about 256 public addresses.
const NET_SALT = 'networks-near-1';
function netName(a) {
  a = String(a || '').trim().replace(/^\[|\](:\d+)?$/g, '').replace(/%.*$/, '').replace(/^::ffff:(?=\d+\.)/i, '').replace(/^(\d+\.\d+\.\d+\.\d+):\d+$/, '$1');
  const v4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(a);
  if (v4) {
    const [b0, b1] = [+v4[1], +v4[2]];
    if (b0 === 127) return 'loopback';
    if (b0 === 10 || (b0 === 172 && b1 >= 16 && b1 < 32) || (b0 === 192 && b1 === 168) || (b0 === 169 && b1 === 254)) return `${+v4[1]}.${+v4[2]}.${+v4[3]}.0/24`;
    return v4.slice(1).map(Number).join('.');
  }
  if (!a.includes(':')) return '';
  if (a === '::1') return 'loopback';
  const [h, t] = a.split('::'), hs = h ? h.split(':') : [], ts = t === undefined ? [] : t ? t.split(':') : [];
  const all = t === undefined ? hs : hs.concat(Array(Math.max(0, 8 - hs.length - ts.length)).fill('0'), ts);
  if (all.length !== 8 || !all.every(g => /^[0-9a-f]{1,4}$/i.test(g))) return '';
  return all.slice(0, 4).map(g => parseInt(g, 16).toString(16)).join(':') + '::/64';
}
const netHash = name => (name ? crypto.createHash('sha256').update(NET_SALT + '|' + name).digest('hex').slice(0, 6) : '');
const forwarded = req => { const a = String(req.headers['x-forwarded-for'] || '').split(',').map(s => s.trim()).filter(Boolean); return a.length ? a[Math.max(0, a.length - OPT.proxy)] : ''; };
const addrOf = req => (OPT.proxy && forwarded(req)) || req.socket.remoteAddress;
const netOf = req => netHash(netName(addrOf(req)));

// ---- limits per address (--guesses, --creates, --sockets; --public): the address as for rooms on this network (with
// --proxy the one the outermost proxy saw), IPv6 by its /64 (one household or device can have a whole /64), kept only
// as a keyed hash in memory (the key made afresh at every start), never logged. Every device behind one router shares
// its address (ten headsets and the laptops at an event): the defaults leave them room.
const CLIENTS = new Map(), CLIENT_KEY = crypto.randomBytes(16);
function clientOf(req) {
  const a = String(addrOf(req) || ''), k = crypto.createHmac('sha256', CLIENT_KEY).update(netName(a) || a).digest('base64url').slice(0, 22);
  let c = CLIENTS.get(k);
  if (!c) CLIENTS.set(k, c = { socks: 0, at: Date.now(), g: 2 * LIM.guesses, gt: Date.now(), c: 2 * LIM.creates, ct: Date.now(), n: 2 * LIM.notes, nt: Date.now(), w: 2 * LIM.nets, wt: Date.now() });
  return c;
}
// a bucket of 2n that fills again at n a minute: n a minute on end, and a burst of 2n (a relay restarted at an event:
// every page there looks its room up again, finds it gone and brings it back under its code)
function fill(c, b, n) { const now = Date.now(); c[b] = Math.min(2 * n, c[b] + ((now - c[b + 't']) * n) / 60000); c[b + 't'] = now; c.at = now; return c[b]; }
const canGuess = c => !LIM.guesses || !c || fill(c, 'g', LIM.guesses) >= 1;
const guessed = c => { if (LIM.guesses && c) c.g = Math.max(0, fill(c, 'g', LIM.guesses) - 1); };
const canCreate = c => !LIM.creates || fill(c, 'c', LIM.creates) >= 1;
const created = c => { if (LIM.creates) c.c = Math.max(0, fill(c, 'c', LIM.creates) - 1); };
const wait = (c, b, n) => Math.max(1, Math.ceil(((1 - c[b]) * 60) / n));   // seconds until one more is allowed (Retry-After)
const GUESS_TEXT = 'too many unknown room codes from your network: wait a minute';
const TALLY = new Map(), tally = what => TALLY.set(what, (TALLY.get(what) || 0) + 1);

// ---- the shared password (--token, COLLAB_TOKEN; the owner, 3 November 2026: "one word ... that i can use and enter on
// each client if i want it to be able to use the relay, no other way to use it"). The scheme is asdf10k-collab-backend's
// (src/server.ts): required on everything but GET /api/health and the app's own files (a page must load to ask for it);
// HTTP takes Authorization: Bearer <t> or ?token=, a socket ?token= (browsers cannot set headers there), the introduction
// server PeerJS's key (its own token is a random one of PeerJS's). Compared in constant time. Failed attempts (a wrong
// password, an unknown room code) are counted per address in a one-minute window (its FailureLimiter): 20, then 429 or
// close 4429 for the rest of the minute. A request with no password at all is refused (401) but not counted: guessing
// needs a password sent, and the app's own pages ask before they know one (every device behind an event's router shares
// one address). None of it without a password: the relay behaves as it always has
const tokenMatches = given => {
  if (!TOKEN) return true;
  if (!given) return false;
  const a = Buffer.from(TOKEN), b = Buffer.from(String(given));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
const givenToken = (req, url) => (/^Bearer\s+(.+)$/i.exec(String(req.headers.authorization || '')) || [])[1] || url.searchParams.get('token');
const TOKEN_TEXT = 'missing or wrong token', FAIL_TEXT = 'too many failed attempts, wait a minute', FAIL_MAX = 20, FAILS = new Map();
// an address as the limits per address take it (with --proxy the one the outermost proxy saw; IPv6 by its /64), kept only
// as a keyed hash
function failId(req) {
  const a = String(addrOf(req) || '').replace(/^::ffff:(?=\d+\.)/i, ''), n = netName(a);
  return crypto.createHmac('sha256', CLIENT_KEY).update(/::\/64$/.test(n) ? n : a).digest('base64url').slice(0, 22);
}
const blocked = id => { const h = FAILS.get(id); return !!h && Date.now() - h.since <= 60000 && h.n >= FAIL_MAX; };
const failed = id => { const h = FAILS.get(id), now = Date.now(); if (!h || now - h.since > 60000) FAILS.set(id, { n: 1, since: now }); else h.n++; };
// an HTTP request's password: true when it may go on, else answered (429 while its address is held back, 401)
function authOk(req, res, given) {
  if (!TOKEN) return true;
  const id = failId(req);
  if (blocked(id)) { tally('requests refused: too many failed attempts from one address'); json(res, 429, { error: FAIL_TEXT }, { 'Retry-After': '60' }); return false; }
  if (tokenMatches(given)) return true;
  // (a wrong password counts; none at all, or PeerJS's default key, does not: pages ask before they know it, and every
  // device behind an event's router shares one address. An unknown room code asked with the password does not either:
  // the password is the gate, and after a relay restart every kept room is unknown for a moment)
  if (given && given !== PEER_KEY) failed(id);
  tally('requests refused: missing or wrong token');
  json(res, 401, { error: TOKEN_TEXT });
  return false;
}
// a URL or a log line may show it: never a password (?token=, PeerJS's key, in its query or its path, at the start of the
// text or after a space or a quote). Every log line goes through it (say, above: hoisted, as a line may be said before here)
function scrub(u) { return String(u).replace(/([?&](?:token|key)=)[^&#\s'"]*/gi, '$1***').replace(/(^|[\s'"(])(\/peerjs\/)[^/?#\s]+(?=\/)/g, '$1$2***'); }

// ---- which pages may connect (--origin, --public): the origins listed and the relay's own pages (an Origin whose host
// is the one the request was sent to: Host, or with --proxy X-Forwarded-For's companion X-Forwarded-Host). A browser
// always sends Origin with a socket and with a request from another origin, and a page cannot make it up; a request with
// none comes from the relay's own page (a GET) or from no browser at all (curl, the health check)
const hostOf = h => String(h).trim().toLowerCase().replace(/:(80|443)$/, '');
function originAllowed(o, req) {
  let u;
  try { u = new URL(o); } catch { return false; }
  if (!/^https?:$/.test(u.protocol)) return false;   // ('null': a file, a sandboxed frame)
  if (ORIGINS.has(u.origin)) return true;
  const own = [req.headers.host, ...(OPT.proxy ? String(req.headers['x-forwarded-host'] || '').split(',') : [])];
  return own.some(h => h && hostOf(h) === hostOf(u.host));
}
// socket: an upgrade, which needs an Origin unless --allow-no-origin (only a browser is held to the rule anyway: any
// other client can send what it likes, so the rule keeps other web pages off the relay, not people)
function originOk(req, socket) {
  if (!ORIGIN_RULE) return true;
  const o = req.headers.origin;
  if (o === undefined) return !socket || OPT['allow-no-origin'];
  return originAllowed(o, req);
}
const cors = makeCors({ rule: ORIGIN_RULE, allowed: originAllowed, tally });
const tooMany = (res, text, s) => json(res, 429, { error: text }, { 'Retry-After': String(s) });
// the API: CORS first, then the families of endpoints (relay/api/, and the watch's stream in relay/watch.mjs), each
// answering every path under its prefixes with its own 404, 405 and 413 (FAMILIES, made below with them); then the
// trackers' route, which stays with the rooms
function api(req, res, url) {
  if (cors(req, res)) return;
  const p = url.pathname, fam = FAMILIES.find(f => f.prefix.some(x => p === x || p.startsWith(x + '/')));
  if (fam && fam.open && fam.open(req, res, url)) return;   // (GET /api/health alone, before the password)
  if (!authOk(req, res, givenToken(req, url))) return;
  if (fam) return fam.handle(req, res, url);
  if (TRK && (p === '/api/trackers' || p === '/api/trackers/still')) return trackersApi(req, res, url);
  json(res, 404, { error: 'not found' });
}
// ---- the PC's Vive trackers (--trackers; relay/trackers.mjs, tools/trackers/SPEC.md): their readings raw in SteamVR's
// space, and one tracker's position averaged while it lies still (the pages' Set spot A and Set spot B). Both answers
// are 200 with ok true or ok false and why (the asking went right; the tracker did not)
function trackersApi(req, res, url) {
  if (req.method !== 'GET') return json(res, 405, { error: 'method not allowed' });
  if (url.pathname === '/api/trackers') return json(res, 200, { ok: true, trackers: TRK.list() });
  const id = url.searchParams.get('id') || '', ms = url.searchParams.has('ms') ? Number(url.searchParams.get('ms')) : 1000;
  if (!/^[\w.:-]{1,64}$/.test(id)) return json(res, 400, { error: 'id: a tracker\'s serial number is needed' });
  if (!(ms >= 200 && ms <= 5000)) return json(res, 400, { error: 'ms: 200 to 5000' });
  TRK.still(id, Math.round(ms)).then(r => { if (!res.destroyed) json(res, 200, r); }, err => { log('error', 'trackers still', err.message); if (!res.headersSent) json(res, 500, { error: 'internal error' }); });
}
// @trk to every member of a room: one frame for all, never to a socket that is closing or holds a backlog (a slow
// headset: newer poses come anyway, and the socket is not cut for them)
function trackersSend(room, msg) {
  const buf = Ws.frame(1, Buffer.from(JSON.stringify(msg)));
  for (const m of room.members.values()) {
    if (m.ws.closing || m.ws.socket.destroyed || m.ws.backlog() > TRK.BACKLOG) { TRK.count.skipped++; continue; }
    m.ws.write(buf);
  }
}
// ---- OSC for the output page (--osc-out, --osc-in; relay/osc.mjs, tools/output/SPEC.md, Wire 3). Only a member whose
// hello said out: 1 may hand over OSC ({ t: 'osc', m }) or ask for the trackers as OSC ({ t: 'osc-cfg', trk }); what
// comes in on UDP goes to every such member of every room as the fx '@osc' (by '': the relay's own, as @trk). Counted per
// room (sent: messages sent on UDP, the trackers' among them; dropped: refused as bad, over the rate, with no target, or
// not handed to a member that was backed up) and for the relay (got: messages that came in). Never logged: a message's
// contents, a member's address, the password
const OSC_TRK = new Map();   // the members that asked for the trackers as OSC -> their room, the latest last
const OSC_BACKLOG = 256 << 10, OSC_TRK_RATE = 120;
const TRKO = { win: { n: 0, t0: 0 }, namesAt: 0, heard: 0 };
const oscCount = r => r.osc || (r.osc = { sent: 0, dropped: 0 });
function quota(r, cap, n) {   // as over(), for n at once: how many of them the one-second window still takes
  const now = Date.now();
  if (now - r.t0 >= 1000) { r.t0 = now; r.n = 0; }
  const k = Math.max(0, Math.min(n, cap - r.n));
  r.n += k;
  return k;
}
// (refused once a socket: a page that is not the output page sends no OSC, and a bug there must not fill the log)
function oscRefuse(room, m, t) {
  if (m.oscRefused) return;
  m.oscRefused = true;
  refuse(room, m, null, [], `bad message: ${t} only from the output page (its hello says out: 1)`, 'bad');
}
function oscFrom(room, m, msg, text) {
  if (!m.out) return oscRefuse(room, m, 'osc');
  if (text.length > OSC_MAX_FRAME || !Array.isArray(msg.m) || !msg.m.length || msg.m.length > OSC_MAX_MSGS) return refuse(room, m, null, [], `bad osc: 1 to ${OSC_MAX_MSGS} messages, at most ${OSC_MAX_FRAME >> 10} KB`, 'bad');
  const c = oscCount(room), n = msg.m.length;
  if (!OSC || !OSC_OUT.length) { c.dropped += n; return; }   // (no target: silently)
  const k = quota(m.osc, OSC_RATE, n);
  if (k < n) { c.dropped += n - k; m.oscDropped += n - k; }
  for (let i = 0; i < k; i++) {
    const buf = oscEncode(msg.m[i]);
    if (!buf) { c.dropped++; m.oscBad++; continue; }
    OSC.send(buf); c.sent++;
  }
}
function oscCfg(room, m, msg) {
  if (!m.out) return oscRefuse(room, m, 'osc-cfg');
  if (typeof msg.trk !== 'boolean') return refuse(room, m, null, [], 'bad osc-cfg: trk true or false', 'bad');
  OSC_TRK.delete(m);
  if (msg.trk) OSC_TRK.set(m, room);
  m.oscTrk = msg.trk;
  oscStatus(room, m);
}
// the room whose trackers go as OSC: the latest member still connected that asked
function oscTrkRoom() {
  let r = null;
  for (const [m, room] of OSC_TRK) if (room.members.get(m.id) === m) r = room;
  return r;
}
const trkFrame = room => { const v = room.keys.get('trk')?.v; return v && typeof v === 'object' && v.on === true ? frameOf(v.m) : null; };
function oscTrkState(room, m) {
  if (!m.oscTrk || !TRK || !OSC_OUT.length) return 'off';
  if (oscTrkRoom() !== room) return 'other';
  if (!trkFrame(room)) return 'unaligned';
  return Date.now() - TRKO.heard > 5000 ? 'none' : 'on';
}
function oscStatus(room, m) {
  if (m.ws.closing) return;
  const c = oscCount(room);
  send(m, { t: 'fx', k: '@osc', v: { st: { out: OSC_OUT.length, in: OSC ? OSC.inPort : 0, trk: oscTrkState(room, m), sent: c.sent, got: OSC ? OSC.count.got : 0, dropped: c.dropped } }, by: '' });
}
// a UDP packet's messages to every output page: one frame for all, never to a socket that is closing or backed up
function oscIn(msgs, at) {
  const buf = Ws.frame(1, Buffer.from(JSON.stringify({ t: 'fx', k: '@osc', v: { at, m: msgs }, by: '' })));
  for (const room of rooms.values()) {
    for (const m of room.members.values()) {
      if (!m.out) continue;
      if (m.ws.closing || m.ws.socket.destroyed || m.ws.backlog() > OSC_BACKLOG || over(m.oscIn, OSC_IN_RATE)) { oscCount(room).dropped++; continue; }
      m.ws.write(buf);
    }
  }
}
// the trackers as OSC (relay/trackers.mjs's onTake, after each good datagram from the bridge): every device but base
// stations seen in the last 5 s, in the room's coordinates from its trk key exactly as @trk, at most OSC_TRK_RATE times a
// second; every 2 s also each one's name. SteamVR's own space is never sent
function trackersOsc(list, current) {
  if (list.length) TRKO.heard = Date.now();
  if (!OSC || !OSC_OUT.length || !OSC_TRK.size) return;
  const room = oscTrkRoom(), F = room && trkFrame(room);
  if (!F || over(TRKO.win, OSC_TRK_RATE)) return;
  const now = Date.now(), names = now - TRKO.namesAt >= 2000, c = oscCount(room);
  const nm = names ? room.keys.get('trk').v.names : null, nameOf = id => (nm && typeof nm === 'object' && typeof nm[id] === 'string' ? nm[id].slice(0, 256) : '');
  if (names) TRKO.namesAt = now;
  for (const d of current()) {
    const p = toRoom(F, d.p), q = quatToRoom(F, d.q);
    const out = [[`/room/tracker/${d.id}`, 'fffffffis', p[0], p[1], p[2], q[0], q[1], q[2], q[3], d.ok ? 1 : 0, d.kind]];
    if (names) out.push([`/room/tracker/${d.id}/name`, 's', nameOf(d.id)]);
    for (const msg of out) { const buf = oscEncode(msg); if (buf) { OSC.send(buf); c.sent++; } else c.dropped++; }
  }
}
// ---- live sound from the output page (v162; tools/output/SPEC.md "v162"). The output page (hello out: 1) captures one
// sound input, encodes it as Opus and sends each 20 ms packet as a binary frame (16 bytes of header: tag 1, ch, sid,
// seq, at; then the packet). The relay keeps one sender a room (the latest snd-start wins; the one before is told
// 'taken'), stamps the stream's sid into each frame and writes it once to every member that asked ({ t: 'snd-sub',
// on: true }) and is not backed up; nothing is stored, and neither a frame's bytes nor a cfg is ever logged
const SND_MAX_FRAME = 4016, SND_RATE = 100, SND_BACKLOG = 64 << 10, SND_HEAD = 16;
const SND_RATES = [8000, 12000, 16000, 24000, 48000];
const sndOf = r => r.snd || (r.snd = { by: null, sid: 0, cfg: null, kbps: 0, frames: 0, bytes: 0, dropped: 0, bad: 0, why: '', saidDropped: 0, saidBad: 0 });
const sndSubs = (room, but) => [...room.members.values()].filter(x => x.sndSub && x !== but && !x.ws.closing);
function sndCfg(c) {   // the encoder's decoderConfig, checked and copied (nothing else of it is kept), or null
  if (!c || typeof c !== 'object' || Array.isArray(c) || c.codec !== 'opus' || !SND_RATES.includes(c.sampleRate) || (c.numberOfChannels !== 1 && c.numberOfChannels !== 2)) return null;
  if (c.description !== undefined && !(typeof c.description === 'string' && c.description.length <= 512 && /^[A-Za-z0-9+/]*={0,2}$/.test(c.description))) return null;
  return { codec: 'opus', sampleRate: c.sampleRate, numberOfChannels: c.numberOfChannels, ...(c.description !== undefined ? { description: c.description } : {}) };
}
// (refused once a socket, as oscRefuse: a page that is not the output page never starts a stream)
function sndRefuse(room, m, t) {
  if (m.sndRefused) return;
  m.sndRefused = true;
  refuse(room, m, null, [], `bad message: ${t} only from the output page (its hello says out: 1)`, 'bad');
}
function sndTell(members, v) {
  const buf = Ws.frame(1, Buffer.from(JSON.stringify({ t: 'fx', k: '@snd', v, by: '' })));
  for (const x of members) if (!x.ws.closing) x.ws.write(buf);
}
const sndOn = s => ({ on: true, sid: s.sid, cfg: s.cfg, kbps: s.kbps, by: s.by ? s.by.id : '' });
// (s.by stays the last sender after a stop, with cfg null, so its counters and the reason reach it)
function sndStatus(room, m) {
  if (m.ws.closing) return;
  const s = sndOf(room), last = s.by === m, mine = last && !!s.cfg;
  send(m, { t: 'fx', k: '@snd', v: { st: { on: !!s.cfg, mine, sid: s.sid, subs: s.cfg ? sndSubs(room, s.by).length : 0, frames: last ? s.frames : 0, bytes: last ? s.bytes : 0,
    dropped: last ? s.dropped : m.sndDropped || 0, bad: last ? s.bad : 0, why: mine ? '' : m.sndTaken ? 'taken' : last ? s.why : '' } }, by: '' });
}
function sndStart(room, m, msg) {
  if (!m.out) return sndRefuse(room, m, 'snd-start');
  const cfg = sndCfg(msg.cfg);
  if (!cfg) return refuse(room, m, null, [], 'bad snd-start: cfg { codec: \'opus\', sampleRate, numberOfChannels }', 'bad');
  const s = sndOf(room), was = s.by, k = Number(msg.kbps);
  if (was && was !== m && s.cfg) {   // another output page had it: it stops (its frames are dropped from now on)
    was.sndTaken = true; was.sndTakenN = 0;
    sndTell(sndSubs(room, was).filter(x => x !== m), { on: false, sid: s.sid, why: 'taken' });
    if (room.members.get(was.id) === was) sndStatus(room, was);
  }
  m.sndTaken = false; m.sndDropped = 0;
  s.sid = (s.sid + 1) & 0xffff || 1;
  Object.assign(s, { by: m, cfg, kbps: Number.isFinite(k) && k >= 8 && k <= 256 ? Math.round(k) : 0, frames: 0, bytes: 0, dropped: 0, bad: 0, why: '', saidDropped: 0, saidBad: 0 });
  sndTell(sndSubs(room, m), sndOn(s));
  sndStatus(room, m);
  log(`${room.code} live sound from ${m.id} started (${cfg.numberOfChannels} ch, ${cfg.sampleRate} Hz)`);
}
function sndStop(room, m, why) {   // only the current sender's stream
  const s = room.snd;
  if (!s || s.by !== m || !s.cfg) return;
  sndTell(sndSubs(room, m), { on: false, sid: s.sid, why });
  Object.assign(s, { cfg: null, kbps: 0, why });
  log(`${room.code} live sound from ${m.id} stopped (${why})`);
  if (room.members.get(m.id) === m) sndStatus(room, m);   // (it is told: on false, why)
}
function sndSub(room, m, msg) {
  if (typeof msg.on !== 'boolean') return refuse(room, m, null, [], 'bad snd-sub: on true or false', 'bad');
  const was = m.sndSub;
  m.sndSub = msg.on;
  const s = room.snd;
  if (msg.on && !was && s && s.cfg && s.by !== m) sndTell([m], sndOn(s));   // a late listener gets the cfg at once
  if (s && s.cfg && s.by && s.by !== m && was !== msg.on) sndStatus(room, s.by);         // (the listeners count changed)
}
function sndBin(room, m, buf) {
  if (!m.outEver) return m.ws.fail(1003, 'binary frames only from the output page');
  const s = sndOf(room);
  if (s.by !== m || !s.cfg) { m.sndDropped = (m.sndDropped || 0) + 1; return; }   // not the stream's sender (taken, or stopped): dropped, its own count
  if (buf.length < SND_HEAD + 1 || buf.length > SND_MAX_FRAME || buf[0] !== 1) { s.bad++; return; }
  if (!quota(m.snd, SND_RATE, 1)) { s.dropped++; return; }
  buf.writeUInt16BE(s.sid, 2);
  s.frames++; s.bytes += buf.length;
  const f = Ws.frame(2, buf);
  for (const x of room.members.values()) {
    if (x === m || !x.sndSub) continue;
    if (x.ws.closing || x.ws.socket.destroyed || x.ws.backlog() > SND_BACKLOG) { s.dropped++; continue; }   // audio never queues up
    x.ws.write(f);
  }
}
setInterval(() => {   // the sender (and an output page that was told 'taken') hears how it goes every 2 s
  for (const room of rooms.values()) {
    if (!room.snd) continue;
    for (const m of room.members.values()) {
      if (!m.out || !((room.snd.by === m && room.snd.cfg) || m.sndTaken)) continue;
      sndStatus(room, m);
      if (m.sndTaken && room.snd.by !== m && (m.sndTakenN = (m.sndTakenN || 0) + 1) >= 3) m.sndTaken = false;   // (told three times: enough)
    }
  }
}, 2000).unref();
// ---- Talk (v178; docs/agents/shared-rooms.md "Talk"): voice between the people in a room who are not in the same
// physical room. A member's page or headset (never the output page or a camera) starts its microphone's stream with
// { t: 'talk-start', cfg } (the Opus encoder's decoderConfig, mono) and sends each 20 ms packet as a binary frame (16
// bytes of header: tag 2, fl, sid, seq, at; then the packet); { t: 'talk-stop' } ends it. Up to TALK_MAX streams a
// room, each its own sid. The relay stamps the talker's sid into each frame and writes it once to every member that
// asked ({ t: 'talk-sub', on: true }), is not the talker, is not here while the talker is here (people in the same
// place hear each other in the air) and is not backed up. Every member gets the list of talkers (fx @talk, by '':
// { list: [{ sid, id, cfg, here }] }) whenever it changes, and after its welcome when it is not empty; a talker gets
// its status ({ st }) on its start and stop and every 2 s. A tag-2 frame from a member with no stream is dropped and
// counted, never a close. Nothing is stored, and neither a frame's bytes, a cfg nor a name is ever logged
const TALK_MAX = 8, TALK_MAX_FRAME = 1016, TALK_RATE = 60, TALK_BACKLOG = 16 << 10, TALK_HEAD = 16;
const talkers = room => [...room.members.values()].filter(x => x.talkSid);
const talkHears = (s, x) => x !== s && x.talkSub && !(s.here && x.here) && !x.ws.closing;   // (who hears talker s)
function talkCfg(c) {   // as sndCfg, mono only
  const k = sndCfg(c);
  return k && k.numberOfChannels === 1 ? k : null;
}
function talkList(room, to = [...room.members.values()]) {   // (every member, Talk on or not: a page with Talk off says who talks)
  const buf = Ws.frame(1, Buffer.from(JSON.stringify({ t: 'fx', k: '@talk', v: { list: talkers(room).map(x => ({ sid: x.talkSid, id: x.id, cfg: x.talkCfg, here: x.here })) }, by: '' })));
  for (const x of to) if (!x.ws.closing) x.ws.write(buf);
}
function talkStatus(room, m, why = '') {
  if (m.ws.closing) return;
  const on = !!m.talkSid;
  send(m, { t: 'fx', k: '@talk', v: { st: { on, sid: m.talkSid, subs: on ? [...room.members.values()].filter(x => talkHears(m, x)).length : 0, frames: m.talkFrames, bytes: m.talkBytes,
    dropped: m.talkDropped, bad: m.talkBad, why, max: TALK_MAX } }, by: '' });
}
// (refused once a socket, as sndRefuse: the output page or a camera never talks)
function talkRefuse(room, m) {
  if (m.talkRefused) return;
  m.talkRefused = true;
  refuse(room, m, null, [], 'bad message: talk-start only from a person\'s page or headset (not the output page or a camera)', 'bad');
}
function talkStart(room, m, msg) {
  if (m.out || m.kind === 'cam') return talkRefuse(room, m);
  const cfg = talkCfg(msg.cfg);
  if (!cfg) return refuse(room, m, null, [], 'bad talk-start: cfg { codec: \'opus\', sampleRate, numberOfChannels: 1 }', 'bad');
  if (!m.talkSid && talkers(room).length >= TALK_MAX) {   // (a restart by a talker does not count itself)
    talkStatus(room, m, 'full');
    return log(`${room.code} talk from ${m.id} refused (full: ${TALK_MAX} open)`);
  }
  do { room.talkN = ((room.talkN || 0) + 1) & 0xffff; } while (!room.talkN || talkers(room).some(x => x !== m && x.talkSid === room.talkN));
  m.talkSid = room.talkN; m.talkCfg = cfg;
  Object.assign(m, { talkFrames: 0, talkBytes: 0, talkDropped: 0, talkBad: 0, talkSaid: '' });
  talkList(room);
  talkStatus(room, m);
  log(`${room.code} talk from ${m.id} started (${talkers(room).length} open)`);
}
function talkStop(room, m, why) {
  if (!m.talkSid) return;
  m.talkSid = 0; m.talkCfg = null;
  talkList(room);
  if (room.members.get(m.id) === m) talkStatus(room, m, why);   // (it is told: on false, why)
  log(`${room.code} talk from ${m.id} stopped (${why})`);
}
function talkSub(room, m, msg) {
  if (typeof msg.on !== 'boolean') return refuse(room, m, null, [], 'bad talk-sub: on true or false', 'bad');
  const was = m.talkSub;
  m.talkSub = msg.on;
  if (was !== msg.on) for (const x of talkers(room)) if (x !== m) talkStatus(room, x);   // (their listeners count changed)
}
// (a reconnect ends the old stream, and everyone, the new socket too, gets the list: the page starts again on the new
// socket; a join into a room with no talkers gets no @talk at all)
function talkJoined(room, m) {
  if (m.talkSid) talkStop(room, m, 'gone'); else if (talkers(room).length) talkList(room, [m]);
}
function talkBin(room, m, buf) {
  if (!m.talkSid) { m.talkStray++; return; }   // (never a close: a frame after a stop, or from a member not talking)
  if (buf.length < TALK_HEAD + 1 || buf.length > TALK_MAX_FRAME) { m.talkBad++; return; }
  if (!quota(m.talk, TALK_RATE, 1)) { m.talkDropped++; return; }
  buf.writeUInt16BE(m.talkSid, 2);
  m.talkFrames++; m.talkBytes += buf.length;
  const f = Ws.frame(2, buf);
  for (const x of room.members.values()) {
    if (!talkHears(m, x)) continue;
    if (x.ws.socket.destroyed || x.ws.backlog() > TALK_BACKLOG) { m.talkDropped++; continue; }   // audio never queues up
    x.ws.write(f);
  }
}
setInterval(() => {   // each talker hears how it goes every 2 s; the counts are logged when they change (counts only)
  for (const room of rooms.values()) {
    for (const m of room.members.values()) {
      if (m.talkSid) {
        talkStatus(room, m);
        const said = `${m.talkDropped} ${m.talkBad}`;
        if ((m.talkDropped || m.talkBad) && said !== m.talkSaid) { log(`${room.code} talk from ${m.id}: ${m.talkFrames} frames, ${m.talkDropped} dropped, ${m.talkBad} bad so far`); m.talkSaid = said; }
      }
      if (m.talkStray !== m.talkStraySaid) { log(`${room.code} talk: ${m.talkStray} frames from ${m.id} without a stream`); m.talkStraySaid = m.talkStray; }
    }
  }
}, 2000).unref();

// the introduction server's HTTP side: PeerJS asks {path}{key}/id for a new id (a page that brings its own id does not)
function peerHttp(req, res, url) {
  if (cors(req, res)) return;
  if (req.method !== 'GET') return json(res, 405, { error: 'method not allowed' });
  const p = url.pathname, k = /^\/peerjs\/([^/]+)\/(?:id|peers)$/.exec(p);
  // with a password PeerJS's key is the password (its own default, peerjs, is refused), in the path or the socket's query
  if (TOKEN) {
    let key = '';
    try { key = k ? decodeURIComponent(k[1]) : givenToken(req, url); } catch { /* a bad escape: no key */ }
    if (!authOk(req, res, key)) return;
  }
  if (p === '/peerjs' || p === PEER_PATH) return json(res, 200, { name: 'Introduction server for peer to peer (PeerJS 1.5 protocol)', ...(TOKEN ? {} : { key: PEER_KEY }), path: '/peerjs' });
  const mine = !!k && (TOKEN || k[1] === PEER_KEY);   // (another key than PeerJS's default, with no password: not found)
  if (mine && p.endsWith('/id')) {
    let id;
    do id = crypto.randomUUID(); while (peers.has(id) || waiting.has(id));
    return reply(res, 200, id, 'text/plain; charset=utf-8');   // (no newline: the page takes the text as it is)
  }
  if (mine && p.endsWith('/peers')) return json(res, 401, { error: 'listing peers is off' });
  json(res, 404, { error: 'not found' });
}
// ---- the rooms' HTTP side (health, ping, near, the rooms' list, a new room, one room, its reload order: relay/api/rooms.mjs) and
// the headsets' logs (POST /api/log, relay/api/logs.mjs): each family made here
const ROOMS_API = makeRoomsApi({ PROTO, LIM, UNLISTED, log, tally, clientOf, rooms, makeRoom, broadcast, wasBench, benchLive, stations, idle, people, keysOut, netOf,
  canGuess, guessed, canCreate, created, wait, tooMany, GUESS_TEXT, str, CODE, ID, MAX_ROOMS,
  // (what /api/ping says the relay does besides its rooms, read as each ping is answered)
  pingSays: () => ({ ...(KEEP ? { keep: true, keepOk: KP.ok === true, ...(KP.ok ? {} : { keepErr: KP.err }) } : {}), ...(WATCH ? { watch: true } : {}), ...(SCENES_ON ? { scenes: true } : {}), ...(NOTES_ON ? { notes: true } : {}), ...(BENCH ? { bench: true, benchScripts: BENCH_SCRIPTS, benchOverlay: !!OVERLAY, overlay: OVERLAY ? OVERLAY.ping() : null } : {}), ...(NETS_ON ? { nets: true } : {}), ...(UNLISTED ? { unlisted: true } : {}), ...(TRK ? TRK.ping() : {}), ...(OSC ? { osc: { out: OSC_OUT.length, in: OSC.inPort, trk: !!TRK } } : {}) }) });
const LOGS_API = makeLogsApi({ OPT, TOKEN, LOG_TOKEN, UNLISTED, log, tally, tokenMatches, givenToken, str, CODE, ID });

// ---- the app's files (--static; relay/api/files.mjs, with the lists tools/release.mjs stamps), the upload page (GET
// /upload) and --watch (relay/watch.mjs): each made here, the watch's folders watched at once
const ROOT = OPT.static ? path.resolve(OPT.static) : '';
const REAL = ROOT ? fs.realpathSync(ROOT) : '';
const FILES_API = makeFilesApi({ OPT, R2C, ROOT, REAL, APP_URL, MAX_MSG, overlay: () => OVERLAY });
const { serve, uploadPage, TYPES } = FILES_API;
const WATCH_API = makeWatch({ OPT, log, fingerprint, SHELL_FILES });
const WATCH = WATCH_API.WATCH;
WATCH_API.start();

// ---- the studio's scenes (--scenes; relay/api/scenes.mjs, with converting a video in relay/api/video.mjs): made here, before
// the notes, the shared networks and the bench, which keep their files where the scenes are kept (RX, storeSays)
const SCENES_API = makeScenesApi({ OPT, log, tally, scrub, cors, authOk, givenToken, SCENES, SCENES_ON, R2C, SAVE, MAX_UPLOAD, FFMPEG, FF_MAX, VIDEO, APP_ORIGIN, ORIGINS,
  TYPES, contentTag: FILES_API.contentTag, sendFile: FILES_API.sendFile, MAX_WATCHERS: WATCH_API.MAX_WATCHERS });
const { RX, storeSays, KEPT, R2UP } = SCENES_API;
// ---- the developer notebook and the run logs (tools/notes/SPEC.md: /api/notes/, /api/logs/, in relay/api/notes.mjs) and the
// shared networks (/api/nets/, relay/api/nets.mjs): each family made here, where the scenes' store it may use is ready
const NOTES_API = makeNotesApi({ OPT, LIM, log, tally, clientOf, fill, wait, NOTES_ON, NOTES_DIR, R2C, RX, SCENES, storeSays });
const NOTES = NOTES_API.store;
const NETS_API = makeNetsApi({ LIM, log, tally, clientOf, fill, wait, NETS_ON, NETS_DIR, NETS_MAX, R2C, RX, SCENES, storeSays });
const NETS = NETS_API.store;

// ---- the headset bench (--bench; tools/bench/SPEC.md 4): its endpoints, /api/bench/ and /api/overlay/, in relay/api/bench.mjs,
// made here, after the notes it keeps its jobs beside; the sweep starts with it
const BENCH_API = makeBenchApi({ OPT, TOKEN, LIM, log, tally, clientOf, originAllowed, rooms, makeRoom, wasBench, benchLive, BENCH_ROOMS, MAX_ROOMS, canCreate, created, wait, tooMany,
  NOTES, NOTES_DIR, R2C, RX, SCENES, REAL, fingerprint, TYPES, storeSays });
const BENCH = BENCH_API.store, BENCH_SCRIPTS = BENCH_API.scripts, OVERLAY = BENCH_API.overlay;
BENCH_API.start();
// the API's families, in the order api() looks for a path's (their prefixes never overlap)
const FAMILIES = [ROOMS_API, LOGS_API, WATCH_API, SCENES_API, NOTES_API, NETS_API, BENCH_API];


// Node's limit on a whole request (5 minutes) is off where uploads are taken (server.requestTimeout below), for slow ones;
// every other request keeps it here, so a body that never comes cannot hold a socket for ever
const UPLOADING = /^\/api\/scenes\/[^/]+\/(file|sound|video)$/, REQ_LIMIT = 300000;
function reqLimit(req) {
  if (req.complete) return;
  const t = setTimeout(() => { if (!req.complete) req.socket.destroy(); }, REQ_LIMIT);
  const stop = () => clearTimeout(t);
  req.once('end', stop); req.once('close', stop);
}
function request(req, res) {
  const url = parseUrl(req);
  if (!url) return plain(res, 400, 'Bad request');
  if (SAVE && !UPLOADING.test(url.pathname)) reqLimit(req);
  const fail = err => { log('error', req.url, err.message); if (!res.headersSent) plain(res, 500, 'Internal error'); else res.destroy(); };   // (the URL scrubbed by log, as every line)
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) { try { return api(req, res, url); } catch (err) { return fail(err); } }
  if (PEER && (url.pathname === '/peerjs' || url.pathname.startsWith(PEER_PATH))) { try { return peerHttp(req, res, url); } catch (err) { return fail(err); } }
  if (SCENES_ON && url.pathname.startsWith('/scenes/')) return SCENES_API.file(req, res, url).catch(fail);
  if (url.pathname === '/upload' || url.pathname === '/upload/') { try { return uploadPage(req, res); } catch (err) { return fail(err); } }
  if (ROOT) return serve(req, res, url).catch(fail);
  if (url.pathname === '/') return plain(res, 200, 'Shared-room relay: the API is under /api/ (see relay/README.md).');
  plain(res, 404, 'Not found');
}

const server = OPT.cert ? https.createServer({ cert: fs.readFileSync(OPT.cert), key: fs.readFileSync(OPT.key) }, request) : http.createServer(request);
server.on('upgrade', upgrade);
// (Node gives a whole request 5 minutes; an upload of 512 MB over a slow Wi-Fi takes longer: each upload has its own limit
// instead, 2 minutes without a byte)
if (SAVE) server.requestTimeout = 0;
if (R2C) await SCENES_API.r2Ready();   // (the bucket checked before anyone is let in)
if (TRK) {   // (asked for: a port another program holds stops the start, as a named ffmpeg that does not run)
  let at;
  try { at = await TRK.listen(); } catch (err) {
    console.log(`--trackers: cannot listen on UDP 127.0.0.1:${OPT.trackers} (${err.code || err.message}): is another relay running? (--trackers <port> takes another port; tell the bridge with --port)`);
    process.exit(1);
  }
  TRK.attach(() => rooms.values(), trackersSend);
  console.log(`Trackers: the bridge's readings on UDP 127.0.0.1:${at} (uv run tools/trackers/bridge.py${at === TRK_PORT ? '' : ' --port ' + at}, after SteamVR); rooms whose key trk is on and lined up get them`);
}
if (OSC) {   // (a UDP port another program holds for --osc-in stops the start, as --trackers)
  let at;
  try { at = await OSC.listen(); } catch (err) {
    console.log(OSC_IN ? `--osc-in: cannot listen on UDP ${OSC_IN.addr}:${OSC_IN.port} (${err.code || err.message}): is another program using it? (--osc-in <port> takes another port)` : `--osc-out: no UDP socket (${err.code || err.message})`);
    process.exit(1);
  }
  console.log(`OSC: ${OSC_OUT.length ? 'out to ' + OSC.targets.join(', ') : 'nothing out (no --osc-out)'}; ${OSC_IN ? `in on UDP ${OSC_IN.addr}:${at}` : 'nothing in (no --osc-in)'}` +
    ' (only for the output page: a computer\'s page opened with &output, tools/output/README.md)');
  if (TRK && OSC_OUT.length) console.log('OSC: the trackers go as OSC (/room/tracker/<serial>), lined up, for the room whose output page asks for them');
  setInterval(() => { for (const room of rooms.values()) for (const m of room.members.values()) if (m.out) oscStatus(room, m); }, 2000).unref();
}
server.listen(OPT.port, OPT.host, () => {
  const a = server.address(), host = a.family === 'IPv6' ? `[${a.address}]` : a.address, scheme = OPT.cert ? 'https' : 'http';
  console.log(`relay listening on ${scheme}://${host}:${a.port}${ROOT ? ', serving ' + ROOT : ''} (protocol ${PROTO})`);
  if (PEER) console.log(`Introduction server for peer to peer (PeerJS) at /peerjs, key ${TOKEN ? 'the password' : PEER_KEY} (--no-peer turns it off)`);
  if (ROOT && /^(0\.0\.0\.0|::)$/.test(a.address) && !PUB) {   // (--public: the address is a container's or a server's, no one's to open)
    const lan = lanAddresses(), at = lan.map(ip => `${scheme}://${ip}:${a.port}/`).join(' or ');
    const pick = lan.length > 1 ? '\n(This machine has several addresses: use the one on the Wi-Fi the headsets are on.)' : '';
    if (OPT.cert && lan.length) {   // a headset needs a secure page for WebXR: an https:// address is one
      console.log(`On every headset (same Wi-Fi), open the same address: ${at}${pick}` +
        (OPT.lan ? '\n(The certificate is this machine\'s own: accept the warning once on each headset.)' : ''));
    } else if (!OPT.cert) {         // an http:// address on the network is not secure: no VR or AR there
      if (lan.length) console.log(`Desktops on the same network can open ${at} (the page only: no VR or AR at an http:// address)${pick}`);
      console.log(`For headsets, start the relay with --lan (HTTPS), or per headset run adb reverse tcp:${a.port} tcp:${a.port} and open http://localhost:${a.port}/`);
    }
    console.log(`On this machine: ${scheme}://localhost:${a.port}/`);
  }
  if (OPT.logs) console.log(`Headsets' logs (room alignment) go to ${OPT.logs}`);
  if (OPT.proxy) console.log(OPT.proxy === 1 ? 'Behind a reverse proxy: a client\'s address is the last one in X-Forwarded-For (rooms on this network)' :
    `Behind ${OPT.proxy} reverse proxies: a client's address is the ${OPT.proxy === 2 ? 'second' : OPT.proxy === 3 ? 'third' : OPT.proxy + 'th'} from the right in X-Forwarded-For (rooms on this network)`);
  if (WATCH) console.log(`Watching ${WATCH}: pages swap a changed story in place, and reload for a shell file` + (OPT.build ? '; a built story is built again when its sources change' : ''));
  // the studio's scenes: which, and whether layouts are saved (said after the lines above: the folder is looked at first)
  if (SCENES_ON) KEPT.all().then(all => console.log(`Scenes for the studio (#studio) from ${R2C ? `the R2 bucket ${R2C.bucket}${R2C.prefix ? ', under ' + R2C.prefix : ''}` : SCENES}: ` +
    (all.length ? `${all.length} (${all.map(x => x.name).join(', ').slice(0, 300)})` : R2C ? 'none yet (make one in the studio\'s Upload pane, or push a folder with tools/studio/r2sync.mjs)' : 'none yet (put one subfolder per scene there)') + '; ' +
    (SAVE ? 'the studio saves their layouts there (the old layout.json in each one\'s .history/)' : 'read only (--scenes-readonly): layouts are never written') +
    (R2C ? `; pages fetch the files straight from the bucket by signed links (each lives ${+(R2C.ttl / 3600).toFixed(2)} h)` + (SAVE ? ' and upload big ones straight into it' : '') : '') +
    (TOKEN ? '; they need the password' : '') +
    (SAVE ? `\nUploads (the studio's Upload pane, at /upload): files up to ${+(MAX_UPLOAD / (1 << 20)).toFixed(2)} MB; ` +
      (FFMPEG ? `long sounds made mono MP3 by ffmpeg (${FFMPEG})` : 'no ffmpeg found, so long sounds are kept as they are (install ffmpeg, or --ffmpeg <path>)') : ''))).then(() => (R2C && R2UP.ok ? SCENES_API.r2Checks() : null))
    .catch(err => log('scenes: ' + err.message));
  if (NETS) console.log(`Shared networks (POST /api/nets, the cell story's Network tab) kept ${NETS_DIR ? 'in ' + NETS_DIR : R2C ? 'in the R2 bucket, under ' + R2C.prefix + '.nets/' : 'in ' + path.join(SCENES, '.nets')}`);
  if (BENCH) console.log(`The headset bench (/api/bench, tools/bench/SPEC.md): jobs kept ${BENCH.where === 'memory' ? 'in memory only (no notes here: give --notes <dir> to keep them across a restart)' : 'in ' + BENCH.where}${BENCH_SCRIPTS ? '; script jobs on (--bench-scripts): anyone with the password can run code on a page in bench mode' : ''}${OVERLAY ? '; the overlay on (--bench-overlay, /api/overlay): anyone with the password can serve a story\'s files to a page in bench mode' : ''}`);
  if (NOTES) console.log(`Developer notes (POST /api/notes, the page at /notes/) kept ${NOTES_DIR ? 'in ' + NOTES_DIR : R2C ? 'in the R2 bucket, under ' + R2C.prefix + '.notes/' : 'in ' + path.join(SCENES, '.notes')}`);
  // a public server: what it allows, said once (never the log token)
  if (ORIGIN_RULE) console.log(`Only pages from ${[...ORIGINS].join(', ')} and the relay's own may open a socket or read the API` +
    (OPT['allow-no-origin'] ? ' (and clients that send no Origin, such as scripts)' : ' (a client that sends no Origin gets no socket: --allow-no-origin)'));
  if (UNLISTED) console.log('No list of open rooms and no names in any answer: a room is joined by its code, a link or on its network');
  const per = [LIM.guesses && `${LIM.guesses} lookups of unknown room codes a minute (a burst of ${2 * LIM.guesses})`,
    LIM.creates && `${LIM.creates} new rooms a minute (a burst of ${2 * LIM.creates})`, LIM.sockets && `${LIM.sockets} open sockets`].filter(Boolean);
  if (per.length) console.log(`Per address at most ${per.join(', ')}`);
  if (STORE) console.log(`All rooms together hold at most ${+(STORE / (1 << 20)).toFixed(2)} MB`);
  if (OPT.logs && LOG_TOKEN) console.log('Logs need the relay\'s log token (header X-Log-Token)');
  // (never the password itself)
  if (KEEP) console.log(KP.ok ? `Rooms are kept in ${KEEP} (written every 5 s when they changed and as the relay stops): a restart does not empty them` :
    KP.stuck ? `--keep: ${KEEP} cannot be written (BADFILE: it could not be read nor put aside): rooms are NOT kept across restarts (move it away and restart)` :
    `--keep: ${KEEP} cannot be written (${KP.err}): rooms are NOT kept across restarts (the relay's user needs to write its folder; relay/README.md, --keep)`);
  if (TOKEN) console.log(`A password is needed (COLLAB_TOKEN or --token): everything but GET /api/health and the app's files; ${FAIL_MAX} failed attempts a minute from one address, then 429`);
  else if (PUB) console.log('No password (COLLAB_TOKEN): anyone who can reach the relay may use it');
  if ((per.length || PUB) && !OPT.proxy) console.log('No --proxy: behind a reverse proxy (Coolify\'s) every device would seem to be the proxy, one address for all (add --proxy 1)');
});
// a promise that failed with nobody to hear it (a slip in the code): said, never the end of the relay and every room on it
process.on('unhandledRejection', err => log('error', 'unhandled:', String((err && err.message) || err).slice(0, 300)));
// an exception nobody caught (a slip in the code): the process is in a state nobody planned for, so it is said (scrubbed,
// as every line) and the relay ends with 1; the container starts it afresh (Coolify's restart policy; --keep brings the
// rooms back as last written). Said even with --quiet, as the end of the relay must be
process.on('uncaughtException', err => {
  try { console.log(new Date().toISOString(), 'error', 'uncaught:', clean(String((err && (err.stack || err.message)) || err).slice(0, 2000))); } catch { /* the log closed */ }
  process.exit(1);
});
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {   // say goodbye, so clients reconnect at once (a container stop sends SIGTERM)
    keepWrite(true);   // (--keep: the rooms as they are now, each one's members counted as here until now)
    if (!OPT.quiet) setsFlush();   // (the writes not said yet, said before the end)
    for (const r of rooms.values()) for (const m of r.members.values()) m.ws.close(1001, 'relay stopping');
    for (const p of peers.values()) p.ws.close(1001, 'relay stopping');
    WATCH_API.stop(); SCENES_API.stop();   // (every page's stream ended; a conversion under way: never left running on its own)
    if (TRK) TRK.close();
    if (OSC) OSC.close();
    server.close();
    setTimeout(() => process.exit(0), 200);
  });
}
