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
import zlib from 'node:zlib';
import { promisify } from 'node:util';
import os from 'node:os';
import { execFileSync, execFile, spawn } from 'node:child_process';
import { pipeline } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { allScenes, sceneDir, sceneFiles, fileOut, summary, layoutAt, readLayout, isLayout, layoutText, validName, inside, kindOf, kindAt,
  uploadPath, newSceneName, MAX_DEPTH, MAX_FILES, MAX_LAYOUT, MAX_SCENES, MAX_PATH, LAYOUT, LISTING, SCENE_TYPES, typeOf, listable, scenesOf, MARKER, isRecording, isPainting, isPrefab, ORIGINALS } from './scenes.mjs';
import { R2, R2Error, r2Config } from './r2.mjs';
import { makeTrackers, TRK_PORT, frameOf, toRoom, quatToRoom } from './trackers.mjs';
import { makeOsc, encode as oscEncode, parseTarget, parseIn, OSC_RATE, OSC_IN_RATE, OSC_MAX_FRAME, OSC_MAX_MSGS, OSC_MAX_TARGETS } from './osc.mjs';
import { MAX_BODY as NET_BODY, MAX_NETS, NET_ID, parseNet, gzip as netGzip, folderStore as netsFolder, r2Store as netsR2 } from './nets.mjs';
import { MAX_JOB, MAX_JOBS, MAX_QUEUED, MAX_BYTES, MAX_HEADS, MAX_POLLS, MAX_HELLO, MAX_PROGRESS, MAX_RESULT, MAX_PIC, MAX_PICS, MAX_ADB, MAX_DEVSHOT, MAX_DEVSHOTS, BENCH_DIR, ENDED, HS as BENCH_HS,
  parseJob, parseHello, parseProgress, parseResult, parseAdb, summary as benchSummary, fits as benchFits, order as benchOrder, prune as benchPrune, picName, devshotName,
  benchFolderStore, benchR2Store, benchMemoryStore, benchJobs, KINDS as BENCH_KINDS, HELPER_NAME as BENCH_NAME, parseCare as benchCare, MAIN_HOSTS, parseBenchRoom, lost as benchLost, LOST_WHY as BENCH_LOST_WHY,
  LOST_MS as BENCH_LOST_MS, GID as BENCH_GID, GROUP_MAX, MAX_LOOK, parseGroup, parseArrive,
  MAX_SYSRAW, MAX_SYSNAMES, KEEP_SYSRAW, sysrawName, isGzip, sysrawPrune, parsePreflight, mergePreflight, MAX_PREFLIGHT, PREFLIGHT_ID, PREFLIGHT_FILE,
  SYSRAW_ALL, SYSRAW_MEM, MAX_SYSTEXT, MAX_SYSNAMESTEXT, gzipCheck, OVERVIEW_GAP } from './bench.mjs';
import { makeOverlay } from './overlay.mjs';
import { parseCrowd, crowdPose, crowdMembers, nextAt as crowdNext, idOf as crowdId, CROWD_HZ } from './crowd.mjs';
import { MAX_BODY as NOTE_BODY, MAX_NOTES, MAX_UPDATE, NOTE_ID, newId, parseNote, parseUpdate, folderStore as notesFolder, r2Store as notesR2,
  LOGS_DIR, MAX_LOGS, AUTO_KEEP, AUTO_DAYS, ROOM_KEEP, ROOM_DAYS, MAX_LOG_START, MAX_PART, parseLogStart, parseLogPart, logFolderStore, logR2Store } from './notes.mjs';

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
// a room shows on a network while someone in it is on that network (an empty one: while its members were), unless the
// room says otherwise (its key near, { on: false }: Show on this network, off)
const shownOn = (r, net) => !!net && !r.bench && !(r.keys.get('near')?.v?.on === false) &&
  (r.members.size ? [...r.members.values()].some(m => m.net === net) : r.nets.has(net));
// the rooms on the asking device's network: code, the first member's name, how many are in it (never an address;
// --unlisted: no name either)
// a room's own label (its key name, { v }; the app's roomNameClean written out here: control, zero-width and bidi characters
// out, spaces collapsed, at most 40 code points); '' none. Never in a log line.
function titleOf(r) {
  const k = r.keys.get('name'), v = k && k.v && typeof k.v.v === 'string' ? k.v.v : '';
  const t = v.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '').replace(/\s+/g, ' ').trim();
  return [...t].slice(0, 40).join('').trim();
}
const titled = r => { const t = titleOf(r); return t ? { title: t } : {}; };
function nearRooms(net) {
  return [...rooms.values()].filter(r => shownOn(r, net)).sort((a, b) => (b.members.size > 0) - (a.members.size > 0) || b.seq - a.seq).slice(0, 20)
    .map(r => (UNLISTED ? { code: r.code, members: r.members.size, stations: stations(r), ...titled(r), version: r.version } :
      { code: r.code, name: ([...r.members.values()].sort((a, b) => a.since - b.since).find(m => m.name) || {}).name || '', members: r.members.size, stations: stations(r), ...titled(r), version: r.version }));
}
function reply(res, status, body, type, extra = {}) {
  res.writeHead(status, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(body), 'Cache-Control': 'no-store', ...extra });
  res.end(body);
}
const json = (res, status, obj, extra) => reply(res, status, JSON.stringify(obj), 'application/json', extra);
const plain = (res, status, text, extra) => reply(res, status, text + '\n', 'text/plain; charset=utf-8', extra);

function cors(req, res) {   // the API and the introduction server, for pages on another origin (GitHub Pages); true: answered
  if (ORIGIN_RULE) {   // (--origin, --public: those origins alone, the one asking named; another origin is refused outright)
    res.setHeader('Vary', 'Origin');
    const o = req.headers.origin;
    if (o !== undefined && !originAllowed(o, req)) { tally('requests refused: origin not allowed'); json(res, 403, { error: 'origin not allowed' }); return true; }
    if (o !== undefined) res.setHeader('Access-Control-Allow-Origin', o);
  } else res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method !== 'OPTIONS') return false;
  res.writeHead(204, { 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Authorization, Content-Type, Range, X-Log-Token', 'Access-Control-Max-Age': '600',
    ...(req.headers['access-control-request-private-network'] ? { 'Access-Control-Allow-Private-Network': 'true' } : {}) });
  res.end();
  return true;
}
const tooMany = (res, text, s) => json(res, 429, { error: text }, { 'Retry-After': String(s) });
function api(req, res, url) {
  if (cors(req, res)) return;
  const p = url.pathname, room = /^\/api\/rooms\/([A-Za-z]{3})$/.exec(p), order = /^\/api\/rooms\/([A-Za-z]{3})\/reload$/.exec(p);
  // (open, as asdf10k-collab-backend's: whether it runs, and how many rooms; nothing more)
  if (p === '/api/health' && req.method === 'GET') return json(res, 200, { ok: true, protocol: PROTO, rooms: rooms.size - benchLive() });   // (the bench's rooms not counted: SPEC 32.2)
  if (!authOk(req, res, givenToken(req, url))) return;
  // (versions: a room moves on to a newer version of the app, takeOver; reload: POST /api/rooms/<code>/reload, v136)
  if (p === '/api/ping' && req.method === 'GET') return json(res, 200, { now: Date.now(), proto: PROTO, net: netOf(req), versions: 1, reload: true, ...(KEEP ? { keep: true, keepOk: KP.ok === true, ...(KP.ok ? {} : { keepErr: KP.err }) } : {}), ...(WATCH ? { watch: true } : {}), ...(SCENES_ON ? { scenes: true } : {}), ...(NOTES_ON ? { notes: true } : {}), ...(BENCH ? { bench: true, benchScripts: BENCH_SCRIPTS, benchOverlay: !!OVERLAY, overlay: OVERLAY ? OVERLAY.ping() : null } : {}), ...(NETS_ON ? { nets: true } : {}), ...(UNLISTED ? { unlisted: true } : {}), ...(TRK ? TRK.ping() : {}), ...(OSC ? { osc: { out: OSC_OUT.length, in: OSC.inPort, trk: !!TRK } } : {}), snd: true, talk: true });
  if (p === '/api/near' && req.method === 'GET') { const net = netOf(req); return json(res, 200, { net, rooms: nearRooms(net) }); }
  if (p === '/api/watch' && req.method === 'GET') return watchStream(req, res);
  if (p === '/api/rooms' && req.method === 'GET') {   // (--unlisted: none; a room is joined by its code, a link or on its network)
    return json(res, 200, UNLISTED ? [] : [...rooms.values()].filter(r => !r.bench).map(r => ({ code: r.code, members: r.members.size, names: [...r.members.values()].map(m => m.name), stations: stations(r), idle: idle(r), ...titled(r), version: r.version })));
  }
  if (p === '/api/rooms' && req.method === 'POST') return createRoom(req, res);
  if (order) return req.method === 'POST' ? reloadOrder(req, res, order[1].toUpperCase()) : json(res, 405, { error: 'method not allowed' });
  if (p === '/api/log' && req.method === 'POST') return saveLog(req, res, url);
  if (p === '/api/notes' || p.startsWith('/api/notes/')) return notesApi(req, res, url);
  if (p === '/api/nets' || p.startsWith('/api/nets/')) return netsApi(req, res, url);
  if (p === '/api/logs' || p.startsWith('/api/logs/')) return logsApi(req, res, url);
  if (p === '/api/bench' || p.startsWith('/api/bench/')) return benchApi(req, res, url);
  if (p === '/api/overlay' || p.startsWith('/api/overlay/')) return overlayApi(req, res, url);
  if (p === '/api/scenes' || p.startsWith('/api/scenes/')) return scenesApi(req, res, url);
  if (p === '/api/prefabs') return prefabsList(req, res);
  if (TRK && (p === '/api/trackers' || p === '/api/trackers/still')) return trackersApi(req, res, url);
  if (room && req.method === 'GET') {   // (a page asks before it joins a room again by itself, or brings one back)
    const who = LIM.guesses ? clientOf(req) : null;
    if (!canGuess(who)) { tally('requests refused: too many unknown room codes from one address'); return tooMany(res, GUESS_TEXT, wait(who, 'g', LIM.guesses)); }
    const r = rooms.get(room[1].toUpperCase());
    // (SPEC 32.2: a bench room says so; one gone answers 410 bench, never 404, so a page never brings it back)
    if (!r && wasBench(room[1].toUpperCase())) return json(res, 410, { error: 'a bench room: gone', bench: true });
    if (!r) { guessed(who); return json(res, 404, { error: 'no such room' }); }
    return json(res, 200, { code: r.code, app: r.app, version: r.version, created: r.created, seq: r.seq, idle: idle(r), members: UNLISTED ? r.members.size : people(r), keys: keysOut(r), ...(r.bench ? { bench: true } : {}) });
  }
  if (p === '/api/ping' || p === '/api/near' || p === '/api/rooms' || p === '/api/log' || p === '/api/watch' || p === '/api/health' || room) return json(res, 405, { error: 'method not allowed' });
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
function createRoom(req, res) {
  const parts = [];
  let n = 0;
  req.on('data', c => { if ((n += c.length) <= 16384) parts.push(c); else if (!res.headersSent) { res.setHeader('Connection', 'close'); json(res, 413, { error: 'body too big' }); } });
  req.on('end', () => {
    if (res.headersSent) return;
    let b;
    try { b = n ? JSON.parse(Buffer.concat(parts).toString()) : {}; } catch { return json(res, 400, { error: 'body is not JSON' }); }
    if (!b || typeof b !== 'object') return json(res, 400, { error: 'body is not an object' });
    let code = typeof b.code === 'string' ? b.code.toUpperCase() : '';
    if (b.code !== undefined && !CODE.test(code)) return json(res, 400, { error: 'a code is three letters' });
    // a chosen code is a lookup too (taken says it exists): from the same budget as the others
    const who = LIM.guesses || LIM.creates ? clientOf(req) : null;
    if (code && !canGuess(who)) { tally('requests refused: too many unknown room codes from one address'); return tooMany(res, GUESS_TEXT, wait(who, 'g', LIM.guesses)); }
    // (the room's version too, v136: a page bringing a room back after a restart knows what came back first)
    if (code && rooms.has(code)) { guessed(who); return json(res, 409, { error: 'taken', version: rooms.get(code).version, ...(rooms.get(code).bench ? { bench: true } : {}) }); }
    // (SPEC 32.2: a bench room's code, while remembered, is never made again as an ordinary room)
    if (code && wasBench(code)) return json(res, 410, { error: 'a bench room had this code: it is never made again as an ordinary room', bench: true });
    if (who && !canCreate(who)) { tally('requests refused: too many new rooms from one address'); return tooMany(res, 'too many new rooms from your network: wait a minute', wait(who, 'c', LIM.creates)); }
    if (rooms.size >= MAX_ROOMS) return json(res, 503, { error: 'too many rooms' });
    if (who) created(who);
    while (!code || rooms.has(code) || wasBench(code)) code = Array.from({ length: 3 }, () => String.fromCharCode(65 + crypto.randomInt(26))).join('');
    const r = makeRoom(code, str(b.app, 32), str(b.version, 64));
    log(`${code} created (${r.app || 'no app'} ${r.version || 'no version'})`);
    json(res, 201, { code });
  });
}

// Update the room (v136; the owner, 11 November 2026: "update this room on the relay switch that just tells everyone to
// reload, after updates rooms otherwise get lost sometimes"): POST /api/rooms/<code>/reload { n, to, shell, from } sends
// every member, whatever its version, the reload order (the quiet effect q.reload, by '': the relay's own), and the room
// takes the version it names from the first newcomer of it in the next two minutes (takeOver), even while members of the
// old one are still connected. An order is no stored key and moves nothing: anyone in the room may give it (the API's
// password, as every call); one a room every 10 s. n: the order's id (each device obeys an id once); to: the shared
// state's format the devices reload into; shell: the release ({ n, id }) they should come back with; from: who pressed it
const ORDER_ID = /^[\w-]{1,16}$/;
function reloadOrder(req, res, code) {
  const parts = [];
  let n = 0;
  req.on('data', c => { if ((n += c.length) <= 4096) parts.push(c); else if (!res.headersSent) { res.setHeader('Connection', 'close'); json(res, 413, { error: 'body too big' }); } });
  req.on('end', () => {
    if (res.headersSent) return;
    let b;
    try { b = n ? JSON.parse(Buffer.concat(parts).toString()) : {}; } catch { return json(res, 400, { error: 'body is not JSON' }); }
    if (!b || typeof b !== 'object' || Array.isArray(b) || typeof b.n !== 'string' || !ORDER_ID.test(b.n)) return json(res, 400, { error: 'n: the order\'s id is needed' });
    if (b.to !== undefined && (typeof b.to !== 'string' || b.to.length > 64)) return json(res, 400, { error: 'to: a version' });
    const sh = b.shell && typeof b.shell === 'object' && !Array.isArray(b.shell) && Number.isInteger(b.shell.n) && typeof b.shell.id === 'string' && b.shell.id.length <= 32 ? { n: b.shell.n, id: b.shell.id } : null;
    // (a lookup of a code: from the same budget as the others, --guesses)
    const who = LIM.guesses ? clientOf(req) : null;
    if (!canGuess(who)) { tally('requests refused: too many unknown room codes from one address'); return tooMany(res, GUESS_TEXT, wait(who, 'g', LIM.guesses)); }
    const r = rooms.get(code);
    if (!r) { guessed(who); return json(res, 404, { error: 'no such room' }); }
    const t = Date.now();
    if (t - r.reloadAt < 10000) return tooMany(res, 'a reload order went to this room less than 10 s ago', Math.ceil((10000 - (t - r.reloadAt)) / 1000));
    r.reloadAt = t;
    const to = str(b.to, 64), from = typeof b.from === 'string' && ID.test(b.from) ? b.from : '';
    if (to) Object.assign(r, { next: to, nextUntil: t + 120000, nextN: b.n, nextShell: sh });
    for (const x of r.members.values()) x.toldAt = t;   // (when each was told: takeOver refuses an old one only after its turn)
    broadcast(r, { t: 'fx', k: 'q.reload', v: { n: b.n, to, shell: sh, by: '', from, at: t }, by: '' });
    log(`${code} reload to ${to || 'the same version'} (${r.members.size} member${r.members.size === 1 ? '' : 's'})`);
    json(res, 200, { ok: true, members: r.members.size, version: r.version });
  });
}

// --logs: what a headset logs about its room alignment (shared.js sends it every 10 s), one JSON line per entry in
// <dir>/<day>-<room>-<name>-<member>.jsonl, so two headsets' numbers can be compared afterwards
const MAX_LOG_BODY = 1 << 20, MAX_LOG_FILE = 20 << 20, LOGGED = new Map();
// With a token (--log-token, RELAY_LOG_TOKEN; --public needs one) only a request that brings it is kept. One without
// any is answered as if logs were off, so a page that has none stops sending (shared.js, upload); a wrong one is 403.
// Both before the body is read.
const tokenOk = t => { const a = Buffer.from(String(t)), b = Buffer.from(LOG_TOKEN); return a.length === b.length && crypto.timingSafeEqual(a, b); };
// (v145: a request that brought the relay's password, which every API call needs once one is set, is kept in place of the
// log token: the app sends Authorization with its log POSTs, so a public relay with a password needs no second secret)
function saveLog(req, res, url) {
  if (!OPT.logs) return json(res, 404, { error: 'logs are off (start the relay with --logs <dir>, or --lan)' });
  const byPassword = !!TOKEN && tokenMatches(givenToken(req, url));
  if (LOG_TOKEN && !byPassword) {
    const t = req.headers['x-log-token'];
    if (t === undefined) { res.setHeader('Connection', 'close'); return json(res, 404, { error: 'logs are off for pages without the relay\'s log token' }); }
    if (!tokenOk(t)) { res.setHeader('Connection', 'close'); tally('logs refused: a wrong token'); return json(res, 403, { error: 'wrong log token' }); }
  }
  const parts = [];
  let n = 0;
  req.on('data', c => { if ((n += c.length) <= MAX_LOG_BODY) parts.push(c); else if (!res.headersSent) { res.setHeader('Connection', 'close'); json(res, 413, { error: 'body too big' }); } });
  req.on('end', () => {
    if (res.headersSent) return;
    try { keepLog(parts, res); } catch (err) { if (!res.headersSent) json(res, 400, { error: 'bad log: ' + err.message }); }
  });
}
function keepLog(parts, res) {
  let b;
  try { b = JSON.parse(Buffer.concat(parts).toString()); } catch { return json(res, 400, { error: 'body is not JSON' }); }
  if (!b || typeof b !== 'object' || typeof b.room !== 'string' || !CODE.test(b.room) || typeof b.id !== 'string' || !ID.test(b.id) ||
    !Array.isArray(b.entries) || b.entries.length > 2000) return json(res, 400, { error: 'room, id and entries needed' });
  const now = Date.now();
  if (now - (LOGGED.get(b.id) || 0) < 1000) return json(res, 429, { error: 'one a second' });
  LOGGED.set(b.id, now);
  if (LOGGED.size > 1000) LOGGED.delete(LOGGED.keys().next().value);
  const name = String(b.name || '').replace(/[^\w-]/g, '').slice(0, 24) || 'someone';
  const file = path.join(OPT.logs, `${new Date(now).toISOString().slice(0, 10)}-${b.room}-${name}-${b.id.slice(0, 6)}.jsonl`);
  const lines = b.entries.filter(e => e && typeof e === 'object' && !Array.isArray(e)).map(e => JSON.stringify({ at: now, kind: str(b.kind, 16), ...e }) + '\n').join('');
  try {
    fs.mkdirSync(OPT.logs, { recursive: true });
    let size = 0;
    try { size = fs.statSync(file).size; } catch { /* a new file */ }
    if (size + lines.length > MAX_LOG_FILE) return json(res, 507, { error: 'the log file is full' });
    if (!size) log(UNLISTED ? `log started (${b.room}, ${b.id.slice(0, 6)})` : `log ${path.relative(process.cwd(), file)} started (${b.room}, ${name})`);   // (--unlisted: no name, nor the file's, which holds it)
    fs.appendFileSync(file, lines);
  } catch (err) { return json(res, 500, { error: 'cannot write the log: ' + err.message }); }
  json(res, 200, { lines: lines ? lines.split('\n').length - 1 : 0 });
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.gif': 'image/gif', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.wasm': 'application/wasm',
  '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.pdf': 'application/pdf',
  // the studio's scenes (--scenes): models, their data and textures, sounds (relay/scenes.mjs: R2 stores them so too)
  ...SCENE_TYPES };
const SQUEEZE = /^(text\/|application\/(json|manifest\+json|wasm)|image\/svg)/;   // worth sending gzipped
const gzip = promisify(zlib.gzip), gunzip = promisify(zlib.gunzip), brotli = promisify(zlib.brotliCompress);
// each file's packed copies, one per kind, made once per ETag and kept (keyed by path: bounded by the app's files); one
// on its way is shared, so many headsets asking for the same changed file at once pack it once
const GZ = new Map(), BR = new Map();
function packed(map, file, base, how) {
  let z = map.get(file);
  if (z && z.etag === base) return z;
  z = { etag: base, buf: null, p: null };
  z.p = fs.promises.readFile(file).then(how).then(b => { z.buf = b; return b; }, err => { if (map.get(file) === z) map.delete(file); throw err; });
  z.p.catch(() => {});   // (a failure is the next asker's to see: it packs again)
  map.set(file, z);
  return z;
}
const brOf = b => brotli(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: b.length } });
// each file's content tag (v295): the first 16 hex digits of the SHA-256 of its bytes, read once and kept with the stat it
// was read at (size, times, inode), so a file only touched keeps its tag and a changed one is read again. (Before, the tag
// was the file's size and time: the test place's every deploy clones afresh, every file got a new time, and every device
// fetched every file whole after each push.) SHA-256: as fast as SHA-1 where the processor has SHA instructions (about
// 1 GB/s here), no made collisions (MD5's and SHA-1's can be), and read as the file streams (64 KB at a time, never whole).
// A file that changed while it was read (its stat moved) is not kept: '' and that one answer is tagged by its size and
// time, as before. One read on its way is shared (many headsets asking at once read it once). At most MAX_TAGS kept, the
// least recently asked for going first: the app's files are about 1,300, a scene's files are people's uploads, without end.
// At most HASH_AT_ONCE files are read for their tags at a time, the rest wait their turn (v295 review: after a start every
// file is new to the relay, and many headsets asking for many files at once would each open one more file to read it)
const TAGS = new Map(), MAX_TAGS = 4096, HASH_AT_ONCE = 8, HASH_Q = [];
let hashN = 0;
const hashSlot = () => (hashN < HASH_AT_ONCE ? (hashN++, Promise.resolve()) : new Promise(res => HASH_Q.push(res)));
const hashFree = () => { const next = HASH_Q.shift(); if (next) next(); else hashN--; };
const sameStat = (a, b) => a.size === b.size && a.mtimeMs === b.mtimeMs && a.ctimeMs === b.ctimeMs && a.ino === b.ino;
function contentTag(file, st) {
  let t = TAGS.get(file);
  TAGS.delete(file);   // (set again at the end: the Map's order is the order of last asking)
  if (t && sameStat(t.st, st)) { TAGS.set(file, t); return t.p; }
  t = { st: { size: st.size, mtimeMs: st.mtimeMs, ctimeMs: st.ctimeMs, ino: st.ino }, p: null };
  t.p = (async () => {
    await hashSlot();
    try {
      const h = crypto.createHash('sha256');
      for await (const c of fs.createReadStream(file)) h.update(c);
      if (!sameStat(await fs.promises.stat(file), t.st)) throw new Error('changed while read');
      return h.digest('hex').slice(0, 16);
    } finally { hashFree(); }
  })().catch(() => { if (TAGS.get(file) === t) TAGS.delete(file); return ''; });
  TAGS.set(file, t);
  if (TAGS.size > MAX_TAGS) TAGS.delete(TAGS.keys().next().value);
  return t.p;
}
const ROOT = OPT.static ? path.resolve(OPT.static) : '';
const REAL = ROOT ? fs.realpathSync(ROOT) : '';
// Only the app's own files are served, not the rest of the repository (the authors' data in ikerdata/,
// tools/, docs/, the relay's certificate): these files at the top, and the files directly inside these
// folders. Everything index.html, sw.js (SHELL, AUDIO) and the stories load is here; add what the app gains.
// (p2p/ is the peer-to-peer test page, at /p2p/: with &peer= it can use this relay's introduction server; room-test/ is
// the room and depth test page for a Quest 3, at /room-test/. Neither is part of the app. examples/ holds the studio's
// example scenes, v137: scene folders with their listings as tools/studio/scan.mjs writes them, so deeper, as a scene's
// files are: examples/<scene>/<at most 4 folders>/<file>. basis/ holds Basis Universal's encoder and transcoder, v151:
// the studio's KTX2 textures, written in its pages' workers and transcoded as a model loads; tools/studio/engine/ktx2.js.
// packages/ holds the story packages, served deep as examples/ is: packages/<key>/<at most 4 folders>/<file>, and their
// index; tools/packages/SPEC.md. extras/ holds the extras, v373 (the spaceships), served deep as packages/ is, with their
// index: extras/README.md. fonts/ holds the app's font, B612, v213. Like every app folder it is only ever read here: no endpoint writes to it)
const APP_FILES = new Set(['index.html', 'sfx.js', 'occlusion.js', 'notes.js', 'perfrun.js', 'bench.js', 'takes.js', 'shared.js', 'home.js', 'engine.js', 'globe-land.js', 'ik.js', 'bodies.js', 'flight.js', 'sw.js', 'manifest.webmanifest', 'three.min.js', 'three-r128.min.js', 'three-r187.min.js', 'three-compat.js', 'three.LICENSE.txt',
  'peerjs.min.js', 'PEERJS-LICENSE.txt', 'proteins.html', 'spatial.html', 'README.txt', 'version.json', 'whatsnew.json', 'lowpoly.js', 'output.js',
  'LICENSE', 'NOTICE.md',   // (the project's licence and notices go with every copy of the app it serves)
  'logbook.html', 'logbook.js', 'logbook.css',   // (the developer logbook's page, not the app's and not in sw.js: it reads the scene logbook, behind the password; tools/logbook/)
  'headsets.html', 'headsets.js', 'headsets.css',   // (the headset overview (HO), a page for a laptop or tablet beside the logbook, not the app's and not in sw.js: it reads /api/bench behind the password; tools/bench/SPEC.md 41)
  'architecture.html']);   // (the architecture page, a public page beside the app, not in sw.js: written by tools/docs/arch.mjs, static)
// the logbook's page as this relay sends it: a narrower policy than its own meta (which must also serve a copy on another
// host): connections only to this relay and its R2 bucket's signed links, and never inside another page's frame
const LOGBOOK_HEAD = { 'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' blob:; connect-src 'self'" +
  (R2C ? ' ' + R2C.protocol + '//' + R2C.host : '') + "; base-uri 'none'; form-action 'none'; frame-ancestors 'none'", 'X-Frame-Options': 'DENY' };
// the headset overview's page (HO, tools/bench/SPEC.md 41.1): its own script, style and font only, pictures as blob:, connections
// to this relay alone, never framed, no referrer, never indexed. Served by every relay as the logbook's page is (a relay with
// no bench answers its reads 404 and the page says so; a copy on another host has only its meta policy, which cannot say
// frame-ancestors)
const HEADSETS_HEAD = { 'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' blob:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex, nofollow' };
// the architecture page as this relay sends it: no script at all (the page has none), its one inline style element, its
// font from fonts/, nothing fetched from elsewhere
const ARCH_HEAD = { 'Content-Security-Policy': "default-src 'none'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'" };
const APP_DIRS = new Set(['stories', 'icons', 'p2p', 'room-test', 'examples', 'notes', 'whatsnew', 'basis', 'packages', 'extras', 'fonts', 'bench']), APP_DEEP = new Set(['examples', 'packages', 'extras', 'bench']);
const appFile = segs => ((segs.length === 1 && APP_FILES.has(segs[0])) || (segs.length === 2 && APP_DIRS.has(segs[0])) || (segs.length > 2 && segs.length <= 7 && APP_DEEP.has(segs[0])));

async function serve(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return plain(res, 405, 'Method not allowed', { Allow: 'GET, HEAD' });
  let p;
  try { p = decodeURIComponent(url.pathname); } catch { return plain(res, 400, 'Bad path'); }
  const segs = p.split('/').filter(Boolean);
  // no way out of the folder and nothing hidden: no '..', no dot files (.git), no backslashes, no NUL
  if (p.includes('\0') || p.includes('\\') || segs.some(s => s.startsWith('.'))) return plain(res, 404, 'Not found');
  // the app under s/<n>/ as well: a room's fresh shared space (Quest Browser keeps one shared space per page
  // address, and two headsets had each kept their own copy of the old one; shared.js, SG)
  if (segs[0] === 's' && /^\d{1,4}$/.test(segs[1] || '')) {
    if (segs.length === 2 && !p.endsWith('/')) return plain(res, 301, 'Moved', { Location: url.pathname + '/' + url.search });
    segs.splice(0, 2);
  }
  // (the developer notebook's page, notes/: /notes goes to /notes/, as a folder's address does)
  if (segs.length === 1 && segs[0] === 'notes' && !p.endsWith('/')) return plain(res, 301, 'Moved', { Location: url.pathname + '/' + url.search });
  if (!segs.length || p.endsWith('/')) segs.push('index.html');   // / is the app, a folder its index.html; no listings
  if (!appFile(segs)) return plain(res, 404, 'Not found');
  // (the bench's overlay, tools/bench/SPEC.md 22.2: only with its cookie; else null and the checkout's answer, as ever)
  if (OVERLAY && segs[0] === 'packages') {
    const o = await OVERLAY.lookup(segs, url, req);
    if (o) return o.status === 404 ? plain(res, 404, 'Not found', OV_HEAD) : sendBuf(req, res, o.buf, o.type, o.fp, OV_HEAD);
  }
  const file = path.join(REAL, ...segs);
  let st;
  try {
    st = await fs.promises.stat(file);
    const real = await fs.promises.realpath(file);   // a link must lead to an app file too, not out of the folder
    if (!st.isFile() || !appFile(path.relative(REAL, real).split(path.sep))) throw new Error('not an app file');
  } catch { return plain(res, 404, 'Not found'); }
  // (the release's version file and what is new in it are never kept: live updates compare the first with what a page
  // runs, and developer mode shows the second; whatsnew/ holds one file for each earlier release)
  // (nor the story packages' index or the extras', which change without a release)
  return sendFile(req, res, file, st, { cache: /^(version\.json|whatsnew\.json|whatsnew\/[^/]+\.json|(packages|extras)\/index\.json)$/.test(segs.join('/')) ? 'no-store' : 'no-cache',
    extra: segs.length === 1 && segs[0] === 'logbook.html' ? LOGBOOK_HEAD : segs.length === 1 && segs[0] === 'architecture.html' ? ARCH_HEAD : segs.length === 1 && segs[0] === 'headsets.html' ? HEADSETS_HEAD : {} });
}
// a file as the app's and the scenes' are sent: an ETag from its size and content (contentTag, v295; 304 when it
// matches), Cache-Control no-cache (asked again each time, so a changed file is never stale), one byte range (the audio
// element asks for them; If-Range compared with the plain tag),
// text packed (squeeze: the app's files; a scene's are models, pictures and sounds, already packed): brotli for an asker
// that takes it once its copy is made (made in the background the first time, gzip meanwhile; v219), else gzip. Each
// kind has an ETag of its own (-br, -gz); an If-None-Match naming any of the file's is a 304 (the same content). A HEAD
// packs nothing: it says what is ready
async function sendFile(req, res, file, st, { cache = 'no-cache', squeeze = true, extra = {}, type = '' } = {}) {
  type = type || (path.basename(file) === 'LICENSE' ? 'text/plain; charset=utf-8' : TYPES[path.extname(file).toLowerCase()]) || 'application/octet-stream';
  const range = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || '').trim());
  // (the packed copies are kept by base too: a new one when the content changes, the same when only the time moved)
  const base = `"${st.size.toString(36)}-${(await contentTag(file, st)) || Math.floor(st.mtimeMs).toString(36)}"`, tag = k => base.slice(0, -1) + '-' + k + '"';
  const useRange = range && (range[1] || range[2]) && (!req.headers['if-range'] || req.headers['if-range'] === base);
  const ae = String(req.headers['accept-encoding'] || ''), head0 = req.method === 'HEAD';
  const can = squeeze && !useRange && SQUEEZE.test(type) && st.size > 1024 && st.size < 32 * MAX_MSG;
  let enc = '';
  if (can && /\bbr\b/.test(ae)) {
    const b = head0 ? BR.get(file) : packed(BR, file, base, brOf);
    if (b && b.etag === base && b.buf) enc = 'br';
  }
  if (can && !enc && /\bgzip\b/.test(ae) && (!head0 || (GZ.get(file) && GZ.get(file).etag === base && GZ.get(file).buf))) enc = 'gzip';
  const etag = enc === 'br' ? tag('br') : enc === 'gzip' ? tag('gz') : base;
  const head = { 'Content-Type': type, 'Cache-Control': cache, ETag: etag, 'Last-Modified': st.mtime.toUTCString(), 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff',
    ...(squeeze && SQUEEZE.test(type) ? { Vary: 'Accept-Encoding' } : {}), ...extra };
  const same = String(req.headers['if-none-match'] || '').split(',').map(t => t.trim().replace(/^W\//, '')).find(t => t === base || t === tag('gz') || t === tag('br'));
  if (same) { res.writeHead(304, { ...head, ETag: same }); return res.end(); }
  const stream = (opts, status, more) => {
    res.writeHead(status, { ...head, ...more });
    if (req.method === 'HEAD') return res.end();
    pipeline(fs.createReadStream(file, opts), res, () => {});   // a download cut short closes the file too
  };
  if (useRange) {   // one range (the audio element asks for them); several ranges get the whole file
    let start = range[1] ? +range[1] : Math.max(0, st.size - +range[2]), end = range[1] && range[2] ? Math.min(+range[2], st.size - 1) : st.size - 1;
    if (start >= st.size || start > end || (!range[1] && +range[2] === 0)) return reply(res, 416, '', type, { 'Content-Range': `bytes */${st.size}` });
    return stream({ start, end }, 206, { 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
  }
  if (enc) {
    const z = enc === 'br' ? BR.get(file) : packed(GZ, file, base, gzip);
    const buf = z.buf || await z.p;
    res.writeHead(200, { ...head, 'Content-Encoding': enc, 'Content-Length': buf.length });
    return res.end(head0 ? undefined : buf);
  }
  stream({}, 200, { 'Content-Length': st.size });
}

// bytes as a file is sent (the overlay's, tools/bench/SPEC.md 22.2): an ETag from their fingerprint (304 when it matches),
// one byte range, text gzipped when the asker takes it, a HEAD with no body
const OV_HEAD = { 'Cache-Control': 'no-store', Vary: 'Cookie', 'X-Bench-Overlay': '1' };
async function sendBuf(req, res, buf, type, fp, extra = {}) {
  const range = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || '').trim()), etag = `"ov-${fp}"`, head0 = req.method === 'HEAD';
  const useRange = range && (range[1] || range[2]) && (!req.headers['if-range'] || req.headers['if-range'] === etag);
  const head = { 'Content-Type': type, ETag: etag, 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff', ...extra, ...(SQUEEZE.test(type) ? { Vary: 'Cookie, Accept-Encoding' } : {}) };
  if (String(req.headers['if-none-match'] || '').split(',').some(t => t.trim().replace(/^W\//, '') === etag)) { res.writeHead(304, head); return res.end(); }
  if (useRange) {
    const start = range[1] ? +range[1] : Math.max(0, buf.length - +range[2]), end = range[1] && range[2] ? Math.min(+range[2], buf.length - 1) : buf.length - 1;
    if (start >= buf.length || start > end || (!range[1] && +range[2] === 0)) return reply(res, 416, '', type, { ...extra, 'Content-Range': `bytes */${buf.length}` });
    res.writeHead(206, { ...head, 'Content-Range': `bytes ${start}-${end}/${buf.length}`, 'Content-Length': end - start + 1 });
    return res.end(head0 ? undefined : buf.subarray(start, end + 1));
  }
  if (SQUEEZE.test(type) && buf.length > 1024 && /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''))) {
    const z = await gzip(buf);
    res.writeHead(200, { ...head, ETag: etag.slice(0, -1) + '-gz"', 'Content-Encoding': 'gzip', 'Content-Length': z.length });
    return res.end(head0 ? undefined : z);
  }
  res.writeHead(200, { ...head, 'Content-Length': buf.length });
  res.end(head0 ? undefined : buf);
}

// ---- --watch: while developing, the pages the relay serves follow the app's files (index.html's HOST.live). /api/ping
// says watch: true; /api/watch is a stream of Server-Sent Events: hello (the fingerprints of the shell's files and the
// stories, at once: a page that connects again after a restart catches up), then as files change story { key, fp }
// (swapped in place where it is on show), list (the list of stories, read again), shell { file, fp } (the page reloads
// with its place kept) and, with --build, build { key, ok, ms, out } (a built story's build ran: its sources in tools/
// changed; one build at a time, a moment after the last change). The fingerprint is index.html's HOST.fingerprint.
// Story packages (packages/, v185) likewise: a package's main.js is told as a story (story { key, fp }), its index
// (packages/index.json) as the list; with --build a package's sources (packages/<key>/src/, and the folders of tools/ its
// build names) run packages/<key>/src/build.mjs, then tools/packages/scan.mjs (so the index has its new fingerprint);
// its miniatures' source or cards (src/minis.js, src/props.json) run tools/lowpoly/build.mjs, then the scan.
// The extras (extras/, v373): their index (extras/index.json) is told as a shell file (shell { file:
// 'extras/index.json', fp }: the pages reload, and so fetch the extras it names afresh); with --build a change to a file
// in an extra's folder runs tools/packages/scan.mjs, which writes that index (an extra's file runs only when the index
// names its fingerprint).
function fingerprint(s) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0');
}
const WATCH = OPT.watch ? fs.realpathSync(path.resolve(OPT.watch === true ? OPT.static : OPT.watch)) : '';
const SHELL_FILES = ['index.html', 'sfx.js', 'occlusion.js', 'notes.js', 'perfrun.js', 'bench.js', 'takes.js', 'shared.js', 'home.js', 'engine.js', 'globe-land.js', 'sw.js', 'three.min.js', 'three-r128.min.js', 'three-r187.min.js', 'three-compat.js', 'peerjs.min.js', 'output.js', 'ik.js', 'bodies.js', 'flight.js'];   // (three-r128.min.js, three-r187.min.js: the copies a page's chooser writes, three.js stage 1; output.js: the output page's, loaded on demand as peerjs.min.js is; ik.js and bodies.js: people's bodies, likewise, v164; flight.js: the VR goggles' game, v197)
const STORY_FILE = /^([a-z][a-z0-9-]{0,31})\.js$/;
const W = { fps: new Map(), timers: new Map(), clients: new Set(), builds: new Map(), queue: new Set(), building: '', buildT: 0,
  // (--build, slice P1-8: the who-takes-what table as last read, every file it names, whether a newer one is being read and
  // the changes seen meanwhile, done again for the takers the new table adds)
  uses: null, taken: new Set(), usesGen: 0, usesPending: false, usesLate: [] };
const MAX_WATCHERS = 200;
const sse = (res, event, data) => { try { res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`); } catch { /* gone */ } };
const tell = (event, data) => { for (const res of W.clients) sse(res, event, data); };
const fpOf = f => { try { return fingerprint(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return ''; } };
const PKG_DIR = () => path.join(WATCH, 'packages'), X_DIR = () => path.join(WATCH, 'extras'), X_INDEX = 'extras/index.json';
function hello() {
  const shell = {}, stories = {};
  for (const f of SHELL_FILES) shell[f] = W.fps.get(path.join(WATCH, f)) || '';
  shell[X_INDEX] = W.fps.get(path.join(WATCH, X_INDEX)) || '';
  for (const [f, fp] of W.fps) {
    const m = path.dirname(f) === path.join(WATCH, 'stories') && STORY_FILE.exec(path.basename(f));
    if (m && m[1] !== 'list') stories[m[1]] = fp;
    // (a story package's main.js: packages/<key>/main.js)
    if (path.basename(f) === 'main.js' && path.dirname(path.dirname(f)) === PKG_DIR()) stories[path.basename(path.dirname(f))] = fp;
  }
  return { shell, stories, list: W.fps.get(path.join(WATCH, 'stories', 'list.js')) || '', build: OPT.build };
}
function watchStream(req, res) {
  if (!WATCH) return json(res, 404, { error: 'not watching (start the relay with --watch)' });
  if (W.clients.size >= MAX_WATCHERS) return json(res, 503, { error: 'too many pages watching' });
  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  res.write('retry: 2000\n\n');
  sse(res, 'hello', hello());
  W.clients.add(res);
  req.on('close', () => W.clients.delete(res));
}
// a file changed (an editor may write it in parts, or replace it): looked at once it has been quiet for a moment, and
// told only when its text really changed
function changedFile(f, kind) {
  clearTimeout(W.timers.get(f));
  W.timers.set(f, setTimeout(() => {
    W.timers.delete(f);
    const fp = fpOf(f);
    if (!fp || fp === W.fps.get(f)) return;
    W.fps.set(f, fp);
    const name = path.basename(f);
    if (kind === 'shell') { log(`watch: ${name} changed (pages reload)`); tell('shell', { file: name, fp }); return; }
    if (kind === 'index') { log('watch: packages/index.json changed'); tell('list', { fp }); return; }
    if (kind === 'xindex') { log(`watch: ${X_INDEX} changed (pages reload)`); tell('shell', { file: X_INDEX, fp }); return; }
    if (kind === 'pkg') { const key = path.basename(path.dirname(f)); log(`watch: packages/${key}/main.js changed`); tell('story', { key, fp }); return; }
    const key = STORY_FILE.exec(name)[1];
    if (key === 'list') { log('watch: the list of stories changed'); tell('list', { fp }); }
    else { log(`watch: stories/${name} changed`); tell('story', { key, fp }); }
    if (OPT.build) for (const [k, b] of W.builds) if (b.files.has('stories/' + name)) wantBuild(k);
  }, 150));
}
// --build: which sources each built story reads, from its build script: its own folder, the folders it names as
// ../<dir>/ (the tour's kit and sets, the muscle story's motor set...) and the story files it takes in (the pass story
// takes the airports story's globe from packages/airports/src/ and the cell map's model cell from packages/spatial/src/). Folders whose files a build or a tool writes
// (shots, gen) and the data generators' folders are not sources.
// (the moved stories whose sources a build reads: '../../packages/<key>/src/...' or packages/<key>/src/ named in it, as
// the one-off move of v185 to v187 rewrote a reader's paths when a story whose sources others read moved; and, since
// slice P1-8, the files each build takes as '<key>/<set>' or by use(): the who-takes-what table that tools/engine/uses.mjs
// --json reads from the builds themselves, asked in the background after each map, below; a build's taken, the exact
// files, in src/ or not: ppicell's models/index.json, which drawlab takes)
const pkgsOf = src => new Set([...src.matchAll(/packages\/([\w-]+)\/src\//g)].map(m => m[1]));
// the table as last read, put on the builds as they are now: each build's taken files, and every taken file (W.taken)
function applyUses() {
  const T = W.uses;
  if (!T || typeof T !== 'object') return;
  W.taken = new Set();
  for (const b of W.builds.values()) b.taken = new Set();
  for (const [k, U] of Object.entries(T)) {
    const b = W.builds.get('pkg:' + k);
    if (Array.isArray(U)) for (const u of U) if (u && typeof u.rel === 'string') { W.taken.add(u.rel); if (b) b.taken.add(u.rel); }
  }
}
// the builds a change to a package's file reaches besides the package's own (pr: packages/<key>/...): each that takes the
// file (the table), and for a file of src/ each whose script names the package's sources by path (pkgs)
function takersOf(pr) {
  const [, key, dir] = pr.split('/'), out = [];
  for (const [k, b] of W.builds) if (k !== 'pkg:' + key && ((b.taken && b.taken.has(pr)) || (dir === 'src' && b.pkgs && b.pkgs.has(key)))) out.push(k);
  return out;
}
function buildMap() {
  const dir = path.join(WATCH, 'tools');
  let names = [];
  try { names = fs.readdirSync(dir); } catch { return; }
  for (const k of names) {
    const f = path.join(dir, k, 'build.mjs');
    let src;
    try { src = fs.readFileSync(f, 'utf8'); } catch { continue; }
    const dirs = new Set([k]), files = new Set();
    for (const m of src.matchAll(/['"`]\.\.\/([\w-]+)\//g)) dirs.add(m[1]);
    for (const m of src.matchAll(/['"`]stories\/([\w-]+\.js)['"`]/g)) if (m[1] !== k + '.js') files.add('stories/' + m[1]);
    W.builds.set(k, { dirs, files, pkgs: pkgsOf(src), script: f });
  }
  // the story packages' builds (packages/<key>/src/build.mjs): their own src/, and the folders of tools/ they name
  // ('tools', 'engine' or tools/<dir>/); keyed pkg:<key>, so a package never shadows a tools/ build of the same name
  let pk = [];
  try { pk = fs.readdirSync(PKG_DIR()); } catch { return; }
  for (const k of pk) {
    const f = path.join(PKG_DIR(), k, 'src', 'build.mjs');
    let src;
    try { src = fs.readFileSync(f, 'utf8'); } catch { continue; }
    const dirs = new Set(['engine']), files = new Set();
    // (the builds the move of v185 to v187 wrote read a shared source as '../<dir>/...', resolved in tools/)
    for (const m of src.matchAll(/['"`]tools['"`]\s*,\s*['"`]([\w-]+)['"`]|['"`/]tools\/([\w-]+)\/|['"`]\.\.\/([\w-]+)\//g)) dirs.add(m[1] || m[2] || m[3]);
    for (const m of src.matchAll(/['"`]stories\/([\w-]+\.js)['"`]/g)) files.add('stories/' + m[1]);
    W.builds.set('pkg:' + k, { dirs, files, pkgs: pkgsOf(src), script: f, pkg: k });
  }
  // (the uses: the files each build takes, from the table. The last one read goes on the new map at once, so a change to
  // a build script keeps its readers; a new one is asked in the background (it runs every build's --uses: seconds), and
  // the changes seen before it comes (pkgSourceChanged: W.usesLate) are done again for the takers it adds, also at the
  // relay's start, before the first. A checkout without the tool, or a table that fails, keeps the paths named in the
  // build scripts and the last table)
  applyUses();
  const ut = path.join(WATCH, 'tools', 'engine', 'uses.mjs');
  if (!fs.existsSync(ut)) return;
  const gen = ++W.usesGen;
  W.usesPending = true;
  execFile(process.execPath, [ut, '--json'], { cwd: WATCH, timeout: 120000, maxBuffer: 4 << 20 }, (err, out) => {
    let T = null;
    try { T = JSON.parse(String(out || '').trim().split('\n').pop()); } catch { /* none */ }
    if (T && typeof T === 'object') { W.uses = T; applyUses(); }
    if (gen !== W.usesGen) return;   // (a newer map asks again: its answer does the changes seen meanwhile)
    W.usesPending = false;
    for (const c of W.usesLate.splice(0)) for (const k of takersOf(c.pr)) if (!c.wanted.has(k)) wantBuild(k);
  });
}
const SKIP = /(^|[\\/])(shots|gen|data|node_modules)([\\/]|$)/;
function sourceChanged(rel) {
  const parts = rel.split(/[\\/]/);
  if (parts.length < 2 || !/\.js$/.test(rel) || SKIP.test(parts.slice(1, -1).join('/'))) return;
  const f = path.join(WATCH, 'tools', rel), fp = fpOf(f);
  if (!fp || fp === W.fps.get(f)) return;
  W.fps.set(f, fp);
  for (const [k, b] of W.builds) if (b.dirs.has(parts[0])) wantBuild(k);
}
// a story package's source changed (packages/<key>/src/...): its own build; or a file of a package another build takes
// (the table: W.taken, src/ or not); while a table is being read any other file is kept for it (W.usesLate)
function pkgSourceChanged(rel) {
  const parts = rel.split(/[\\/]/), pr = 'packages/' + parts.join('/');
  const src = parts.length >= 3 && parts[1] === 'src' && /\.(js|mjs|json)$/.test(rel) && !SKIP.test(parts.slice(2, -1).join('/'));
  if (!src && !W.taken.has(pr)) { if (W.usesPending && parts.length >= 2) W.usesLate.push({ pr, wanted: new Set() }); return; }
  const f = path.join(PKG_DIR(), rel), fp = fpOf(f);
  if (!fp || fp === W.fps.get(f)) return;
  W.fps.set(f, fp);
  const wanted = new Set(), want = k => { wanted.add(k); wantBuild(k); };
  if (src && parts[2] === 'build.mjs') buildMap();
  if (src && W.builds.has('pkg:' + parts[0])) want('pkg:' + parts[0]);
  // (its miniatures and their cards: tools/lowpoly/build.mjs writes its minis.js, then the scan)
  if (src && parts.length === 3 && (parts[2] === 'minis.js' || parts[2] === 'props.json') && W.builds.has('lowpoly')) wantBuild('lowpoly');
  // (and every build that takes this file, or reads this package's sources by path: the readers of a story's shared sets)
  for (const k of takersOf(pr)) want(k);
  if (W.usesPending) W.usesLate.push({ pr, wanted });
}
// (--build) a file in an extra's folder changed: the scan writes extras/index.json again (its fingerprints), whose
// change the watch then tells (the pages reload); a scan that fails is said in the relay's log
function xScan(rel) {
  execFile(process.execPath, [path.join(WATCH, 'tools', 'packages', 'scan.mjs')], { cwd: WATCH, timeout: 60000, maxBuffer: 4 << 20 }, (err, out, errOut) => {
    const text = (String(out || '') + String(errOut || '')).trim();
    log(`build: extras/${rel} changed, the scan ${err ? 'failed: ' + text.split('\n').slice(-1)[0] : 'done'}`);
  });
}
function wantBuild(k) {
  W.queue.add(k);
  clearTimeout(W.buildT);
  W.buildT = setTimeout(nextBuild, 300);
}
function nextBuild() {
  if (W.building || !W.queue.size) return;
  const k = W.queue.values().next().value;
  W.queue.delete(k);
  W.building = k;
  const t0 = Date.now();
  log(`build: ${k}...`);
  const b = W.builds.get(k) || {};
  execFile(process.execPath, [b.script || path.join(WATCH, 'tools', k, 'build.mjs')], { cwd: WATCH, timeout: 180000, maxBuffer: 4 << 20 }, (err, out, errOut) => {
    W.building = '';
    // (a package's new main.js, or new miniatures: its index again, so its fingerprints there are the new ones)
    if (!err && (b.pkg || k === 'lowpoly')) { try { execFileSync(process.execPath, [path.join(WATCH, 'tools', 'packages', 'scan.mjs')], { cwd: WATCH, timeout: 60000, stdio: 'ignore' }); } catch { /* told by --check */ } }
    const ms = Date.now() - t0, text = (String(out || '') + String(errOut || '')).slice(-2000);
    log(`build: ${k} ${err ? 'failed' : 'done'} in ${ms} ms${err ? ': ' + text.trim().split('\n').slice(-1)[0] : ''}`);
    tell('build', { key: b.pkg || k, ok: !err, ms, out: text });
    nextBuild();
  });
}
function startWatch() {
  if (!WATCH) return;
  const stories = path.join(WATCH, 'stories');
  for (const f of SHELL_FILES) { const fp = fpOf(path.join(WATCH, f)); if (fp) W.fps.set(path.join(WATCH, f), fp); }
  for (const n of fs.readdirSync(stories)) if (STORY_FILE.test(n)) W.fps.set(path.join(stories, n), fpOf(path.join(stories, n)));
  // (the folders, not the files: editors often save by writing a new file in the old one's place)
  const lost = err => console.log('--watch stopped watching a folder: ' + err.message);
  fs.watch(WATCH, (ev, name) => { if (name && SHELL_FILES.includes(String(name))) changedFile(path.join(WATCH, String(name)), 'shell'); }).on('error', lost);
  fs.watch(stories, (ev, name) => { if (name && STORY_FILE.test(String(name))) changedFile(path.join(stories, String(name)), 'story'); }).on('error', lost);
  // the story packages: each main.js and the index; with --build their sources
  try {
    for (const n of fs.readdirSync(PKG_DIR())) { const f = path.join(PKG_DIR(), n, 'main.js'); if (fs.existsSync(f)) W.fps.set(f, fpOf(f)); }
    fs.watch(PKG_DIR(), { recursive: true }, (ev, name) => {
      if (!name) return;
      const rel = String(name), parts = rel.split(/[\\/]/);
      if (rel === 'index.json') changedFile(path.join(PKG_DIR(), rel), 'index');
      else if (parts.length === 2 && parts[1] === 'main.js') changedFile(path.join(PKG_DIR(), rel), 'pkg');
      else if (OPT.build && parts.length >= 2 && (parts[1] === 'src' || W.usesPending || W.taken.has('packages/' + parts.join('/')))) { clearTimeout(W.timers.get('p:' + rel)); W.timers.set('p:' + rel, setTimeout(() => { W.timers.delete('p:' + rel); pkgSourceChanged(rel); }, 150)); }
    }).on('error', lost);
  } catch (err) { if (fs.existsSync(PKG_DIR())) console.log('--watch cannot watch packages/ here (' + err.message + '): it needs Node 20 or newer on Linux'); }
  // the extras: their index; with --build any file in an extra's folder runs the scan, which writes the index again
  try {
    const xi = path.join(WATCH, X_INDEX);
    if (fs.existsSync(xi)) W.fps.set(xi, fpOf(xi));
    fs.watch(X_DIR(), { recursive: true }, (ev, name) => {
      if (!name) return;
      const rel = String(name), parts = rel.split(/[\\/]/);
      if (rel === 'index.json') changedFile(xi, 'xindex');
      else if (OPT.build && parts.length >= 2 && !parts.some(x => x.startsWith('.'))) { clearTimeout(W.timers.get('x:scan')); W.timers.set('x:scan', setTimeout(() => { W.timers.delete('x:scan'); xScan(rel); }, 300)); }
    }).on('error', lost);
  } catch (err) { if (fs.existsSync(X_DIR())) console.log('--watch cannot watch extras/ here (' + err.message + '): it needs Node 20 or newer on Linux'); }
  if (OPT.build) {
    buildMap();
    try {
      fs.watch(path.join(WATCH, 'tools'), { recursive: true }, (ev, name) => {
        if (!name) return;
        const rel = String(name);
        clearTimeout(W.timers.get(rel));
        W.timers.set(rel, setTimeout(() => { W.timers.delete(rel); if (/(^|[\\/])build\.mjs$/.test(rel)) buildMap(); else sourceChanged(rel); }, 150));
      }).on('error', lost);
    } catch (err) { console.log('--build cannot watch tools/ here (' + err.message + '): it needs Node 20 or newer on Linux'); }
  }
  setInterval(() => { for (const res of W.clients) { try { res.write(': still here\n\n'); } catch { /* gone */ } } }, 20000).unref();
}
startWatch();

// ---- the studio's scenes (--scenes <dir>; tools/studio/SPEC.md, "Where scenes come from"). Each subfolder is a scene;
// the listing rules are relay/scenes.mjs's, shared with tools/studio/scan.mjs (a plain folder's index.json and files.json
// say the same). GET /api/scenes lists them, GET /api/scenes/<name> gives one's files and layout, GET /scenes/<name>/<path>
// a file, POST /api/scenes/<name>/layout saves its layout.json, GET /api/scenes/watch streams changes. Everything behind
// the password when there is one, as the API is (the files are the owner's own work, not the app's).
const SAID = new Set();   // folders whose names cannot be a scene's: said once each
const sayBad = n => {
  if (SAID.has(n)) return;
  SAID.add(n);
  log(`scenes: left out the folder ${JSON.stringify(n.slice(0, 80))} (${n === 'watch' ? 'watch is the change stream\'s name' :
    'a scene\'s name: up to 64 letters, digits, spaces, _ . or -, not starting with a space, . or -'})`);
};
const scenesOut = all => all.map(summary);
// what R2 answered, as the page is told it (never R2's own body or an address)
const storeSays = err => `the scenes' storage (R2) ${err.status ? 'answered ' + err.status + (err.code ? ' ' + err.code : '') : 'could not be reached'}`;
function scenesApi(req, res, url) {
  const p = url.pathname;
  const failed = err => {
    log('scenes: ' + err.message);
    if (!res.headersSent) json(res, err instanceof R2Error ? 502 : 500, { error: err instanceof R2Error ? storeSays(err) : 'internal error' }); else res.destroy();
  };
  const no = () => json(res, 405, { error: 'method not allowed' });
  if (!SCENES_ON) return json(res, 404, { error: 'no scenes here (start the relay with --scenes <folder>)' });
  // (upload: this caller may upload, which the password above already said; ffmpeg: long sounds made MP3 here; with R2
  // store, direct (uploads may go straight to the bucket: .../put, .../done) and linkTtl (how long a file's link lives, s))
  if (p === '/api/scenes') {
    if (req.method === 'GET') return KEPT.all().then(all => json(res, 200, { scenes: scenesOut(all), save: SAVE, upload: SAVE, ffmpeg: !!FFMPEG, ...(VIDEO ? { video: true, videoLimit: OPT['ffmpeg-video-limit'] } : {}), maxUpload: MAX_UPLOAD, prefabs: true, ...KEPT.says() }), failed);
    return req.method === 'POST' ? makeScene(req, res).catch(failed) : no();
  }
  if (p === '/api/scenes/watch') return req.method === 'GET' ? scenesWatch(req, res).catch(failed) : no();
  const m = /^\/api\/scenes\/([^/]+)(?:\/(layout|file|sound|put|done|copy|video|remove)|\/jobs\/([A-Za-z0-9]{1,32}))?$/.exec(p);
  let name = '';
  try { name = m ? decodeURIComponent(m[1]) : ''; } catch { /* a bad escape: no such scene */ }
  if (!m) return json(res, 404, { error: 'not found' });
  if (m[3]) return req.method === 'GET' ? videoJob(res, name, m[3]) : no();
  if (m[2] === 'video') return req.method === 'POST' ? videoStart(req, res, url, name).catch(failed) : no();
  if (m[2] === 'layout') return req.method === 'POST' ? saveLayout(req, res, name).catch(failed) : no();
  if (m[2] === 'put' || m[2] === 'done') return req.method === 'POST' ? direct(req, res, url, name, m[2]).catch(failed) : no();
  if (m[2] === 'copy') return req.method === 'POST' ? copyFile(req, res, name).catch(failed) : no();
  if (m[2] === 'remove') return req.method === 'POST' ? removeFile(req, res, name).catch(failed) : no();
  if (m[2]) return req.method === 'POST' ? upload(req, res, url, name, m[2] === 'sound').catch(failed) : no();
  if (req.method !== 'GET') return no();
  const sums = url.searchParams.get('sums') === '1', only = url.searchParams.getAll('path');
  sceneOne(res, name, sums && (only.length ? new Set(only) : true)).catch(failed);
}
// (sums=1: each file also with what says its content exactly, where the store can say it: KEPT.one; with path=<path> once or
// more, only those files' (the rest are listed as without it). tools/studio/push.mjs asks so for its files of the same size
// as the relay's, by path and a few at a time, so a folder of scenes reads only those, never a scene of large models whole in
// one answer: fix round, 7 December 2026)
async function sceneOne(res, name, sums) {
  const s = await KEPT.one(name, sums);
  if (!s) return json(res, 404, { error: 'no such scene' });
  json(res, 200, { name, files: s.files, layout: s.layout, layoutAt: s.layoutAt, save: SAVE, ...KEPT.says(true) });
}

// a scene's file. Its path is decoded once; '..', dot files (.history/), backslashes and NUL are refused, and so is
// anything whose real path (a link followed) leaves the scene's folder: 404, said in the log by its path (never its query,
// where a password may ride), at most 20 lines a minute
const REFUSED = { n: 0, t0: 0 };
function refusedPath(res, p, why) {
  const now = Date.now();
  if (now - REFUSED.t0 > 60000) { REFUSED.t0 = now; REFUSED.n = 0; }
  if (++REFUSED.n <= 20) log(`scenes: refused ${JSON.stringify(String(p).slice(0, 200))} (${why})`);
  else tally('scene files refused: paths out of their folder');
  plain(res, 404, 'Not found');
}
async function sceneFile(req, res, url) {
  if (cors(req, res)) return;   // (a page on another origin: GitHub Pages with &relay=; its preflight needs no password)
  if (!authOk(req, res, givenToken(req, url))) return;
  if (req.method !== 'GET' && req.method !== 'HEAD') return plain(res, 405, 'Method not allowed', { Allow: 'GET, HEAD, OPTIONS' });
  // (the path as sent, not url.pathname: the URL parser resolves '..' and turns '\' into '/', which would hide them)
  const raw = String(req.url).split(/[?#]/)[0];
  let p;
  try { p = decodeURIComponent(raw); } catch { return refusedPath(res, raw, 'a bad escape'); }
  const segs = p.split('/').slice(2);   // ('', 'scenes', then the scene's name and the file's path)
  if (p.includes('\0') || p.includes('\\')) return refusedPath(res, raw, 'a backslash or NUL');
  if (!p.startsWith('/scenes/') || segs.some(x => x === '.' || x === '..')) return refusedPath(res, raw, 'out of its folder');
  if (segs.length < 2 || segs.some(x => !x || x.startsWith('.')) || !validName(segs[0]) || segs.length > MAX_DEPTH + 2) return plain(res, 404, 'Not found');
  return KEPT.send(req, res, segs, raw);
}
// a folder's file, sent from the disk
async function folderSend(req, res, segs, raw) {
  const dir = await sceneDir(SCENES, segs[0]);
  if (!dir) return plain(res, 404, 'Not found');
  const file = path.join(dir, ...segs.slice(1));
  let st, real;
  try { real = await fs.promises.realpath(file); st = await fs.promises.stat(real); } catch { return plain(res, 404, 'Not found'); }
  if (!inside(dir, real)) return refusedPath(res, raw, 'a link out of its folder');
  if (!st.isFile()) return plain(res, 404, 'Not found');
  // (only a model's, picture's, sound's or data's own type, and a recording's JSON: anything else, such as a page or a
  // script kept in originals/, is plain bytes to save, never run on this origin, where the app and its password live; and
  // nothing here runs anyway)
  const rec = isRecording(segs.slice(1).join('/')) || isPainting(segs.slice(1).join('/')) || isPrefab(segs.slice(1).join('/')), k = rec ? 'recording' : kindOf(real);
  const type = rec ? 'application/json' : k === 'other' ? 'application/octet-stream' : TYPES[path.extname(real).toLowerCase()] || 'application/octet-stream';
  return sendFile(req, res, real, st, { squeeze: false, type, extra: { 'Access-Control-Expose-Headers': 'ETag, Content-Range, Accept-Ranges',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox", ...(k === 'other' ? { 'Content-Disposition': 'attachment' } : {}) } });
}

// POST /api/scenes/<name>/layout: layout.json written whole (a temporary file renamed over it, so it is never half
// written or missing), the old one copied into the scene's .history/ first (layout-<time>.json, the newest 20 kept).
// One save at a time per scene.
const HISTORY = 20, SAVING = new Map();
async function saveLayout(req, res, name) {
  const early = (status, error) => answerEarly(req, res, status, { error }, { Connection: 'close' });
  if (!SAVE) return early(403, 'saving is off on this relay (--scenes-readonly): use Download layout.json');
  const dir = await KEPT.where(name);   // (a folder's path, or R2's scene name)
  if (!dir) return early(404, 'no such scene');
  if (+req.headers['content-length'] > MAX_LAYOUT) return early(413, 'a layout is at most 2 MB');
  // (as every small body: past its limit answered and the rest thrown away for a while, then the socket closed)
  const body = await smallBody(req, res, MAX_LAYOUT, 'a layout is at most 2 MB');
  if (body === null) return;
  let v, text;
  try { v = JSON.parse(body); text = isLayout(v) ? layoutText(v) : ''; } catch { /* said below */ }
  if (!text) return json(res, 400, { error: 'not a layout: a JSON object with studio: 1' });
  const job = (SAVING.get(dir) || Promise.resolve()).then(() => KEPT.writeLayout(dir, text));
  const done = job.catch(() => {});
  SAVING.set(dir, done);
  done.then(() => { if (SAVING.get(dir) === done) SAVING.delete(dir); });
  try {
    const r = await job;
    log(`scenes: ${name} saved its layout (${r.bytes} bytes)`);
    sceneTold(name, '', async () => r.sig);
    json(res, 200, { ok: true, at: r.at, bytes: r.bytes });
  } catch (err) {
    log(`scenes: ${name} could not save its layout (${err instanceof R2Error ? err.message : err.code || err.message})`);
    if (err instanceof R2Error) json(res, 502, { error: storeSays(err) }); else json(res, 500, { error: 'cannot write layout.json (' + (err.code || 'error') + ')' });
  }
}
async function writeLayout(dir, text) {
  const file = path.join(dir, LAYOUT), hist = path.join(dir, '.history');
  let old = null;
  try { old = await fs.promises.stat(file); } catch { /* the first save */ }
  if (old && old.isFile()) {
    await fs.promises.mkdir(hist, { recursive: true });
    // (the time in the name with - for :, which Windows does not allow; never two saves in one millisecond)
    let h;
    for (;;) {
      h = path.join(hist, `layout-${new Date().toISOString().replace(/:/g, '-')}.json`);
      try { await fs.promises.copyFile(file, h, fs.constants.COPYFILE_EXCL); break; } catch (err) { if (err.code !== 'EEXIST') throw err; }
      await new Promise(r => setTimeout(r, 2));
    }
    const kept = (await fs.promises.readdir(hist)).filter(n => /^layout-.+\.json$/.test(n)).sort();
    for (const n of kept.slice(0, Math.max(0, kept.length - HISTORY))) await fs.promises.rm(path.join(hist, n), { force: true });
  }
  const tmp = path.join(dir, `.layout-${process.pid}-${crypto.randomBytes(4).toString('hex')}.tmp`);
  try {
    const fh = await fs.promises.open(tmp, 'wx');
    try { await fh.writeFile(text); await fh.sync(); } finally { await fh.close(); }
    await fs.promises.rename(tmp, file);
  } catch (err) { await fs.promises.rm(tmp, { force: true }); throw err; }
  const st = await fs.promises.stat(file);
  return { at: Math.floor(st.mtimeMs), bytes: st.size, sig: `${st.size}:${Math.floor(st.mtimeMs)}:${st.ino}` };
}

// ---- uploads (the studio's Upload pane; tools/studio/SPEC.md, "The upload page"). POST /api/scenes makes a scene's
// folder; POST /api/scenes/<name>/file?path=<path>[&replace=1] writes one file as it is sent; POST
// /api/scenes/<name>/sound?path=<path>.mp3[&replace=1] has ffmpeg make a sound a mono MP3 first. A file is received into
// a temporary dot file beside where it goes (the listing and the watch leave those out), counted against --max-upload as
// it streams in, and renamed into place whole, so a page never sees half a file; anything refused or cut short leaves
// nothing behind (nor the folders made for it, when they are empty). All behind the password, as every scene endpoint.
const NO_SAVE = 'saving is off on this relay (--scenes-readonly): nothing is written';
const TOO_BIG = `a file is at most ${+(MAX_UPLOAD / (1 << 20)).toFixed(2)} MB here (--max-upload)`;
// the most a file at that path may hold (uploadPath's want): --max-upload, and a model's picture under previews/ or a
// recording under recordings/ less (relay/scenes.mjs, MAX_PREVIEW and MAX_RECORDING: uploadPath gives it as want.max),
// with its own words
const capOf = want => Math.min(MAX_UPLOAD, want && want.max ? want.max : Infinity);
const capWord = want => (want && want.kind === 'recording' ? 'a recording in recordings/' : want && want.kind === 'painting' ? 'a painting in paintings/' : want && want.kind === 'prefab' ? 'a prefab in prefabs/' : 'a picture in previews/');
const bigFor = want => (capOf(want) < MAX_UPLOAD ? `${capWord(want)} is at most ${want.kind === 'recording' || want.kind === 'painting' || want.kind === 'prefab' ? +(capOf(want) / (1 << 20)).toFixed(2) + ' MB' : Math.round(capOf(want) / 1024) + ' KB'}` : TOO_BIG);
const UPLOAD_IDLE = 120000;   // an upload with no byte for this long is given up (server.requestTimeout is off for slow ones)
const DRAIN = 16 << 20;
const FF = { running: 0, procs: new Set() };
const lstatOf = f => fs.promises.lstat(f).catch(() => null);
const tmpName = () => `.upload-${process.pid}-${crypto.randomBytes(6).toString('hex')}.tmp`;
// an answer given before the body is read (or past its limit): the rest of the body read and thrown away, so the answer
// reaches the page (a socket closed with unread data may lose it on the way), but not for ever
function answerEarly(req, res, status, body, extra) {
  if (!res.headersSent) json(res, status, body, extra);
  if (req.complete || req.destroyed) return;
  let n = 0;
  const stop = () => { clearTimeout(t); req.socket.destroy(); };
  const t = setTimeout(stop, 10000);
  req.on('data', c => { if ((n += c.length) > DRAIN) stop(); });
  req.on('end', () => clearTimeout(t));
  req.on('close', () => clearTimeout(t));
  req.resume();
}
// a small body (JSON) as text, or null when it was too big (answered) or cut short
function smallBody(req, res, max, error = 'body too big') {
  return new Promise(done => {
    const parts = [];
    let n = 0, over = false;
    req.on('data', c => { if (over) return; if ((n += c.length) <= max) parts.push(c); else { over = true; answerEarly(req, res, 413, { error }); done(null); } });
    req.on('end', () => { if (!over) done(Buffer.concat(parts).toString()); });
    req.on('error', () => done(null));
    req.on('close', () => { if (!req.complete) done(null); });
  });
}

// POST /api/scenes { name, from? }: a new scene, an empty folder (the scene name rule; 409 when there is one, or a file, by that
// name). With from (v167, the studio's Duplicate scene): a copy of that scene, made, then every file its listing shows copied
// in one by one as a copy from another scene is (copyFile's folderCopy or r2Copy: the same checks and limits), then its
// layout.json as it was saved (locked items stay locked); its .history/ and files.json are not copied. Answered 201
// { ok, name, from, files, failed: [paths] } (a file that could not be copied is named, never a half scene removed)
async function makeScene(req, res) {
  if (!SAVE) return answerEarly(req, res, 403, { error: NO_SAVE });
  const text = await smallBody(req, res, 16384);
  if (text === null) return;
  let b = null;
  try { b = JSON.parse(text); } catch { /* said below */ }
  const name = b && typeof b === 'object' && !Array.isArray(b) ? b.name : undefined, from = b && typeof b === 'object' && !Array.isArray(b) ? b.from : undefined;
  if (typeof name !== 'string' || (from !== undefined && typeof from !== 'string')) return json(res, 400, { error: 'the body is { "name": "<the scene\'s name>", "from": "<a scene to copy>" (optional) }' });
  if (!newSceneName(name)) return json(res, 400, { error: name === 'watch' ? 'watch is the change stream\'s name' : 'a scene\'s name: up to 64 letters, digits, spaces, _ . or -, not starting with a space, . or -, not ending in a space or a dot, and not a device name (con, nul...)' });
  let made, src = null;
  if (from !== undefined) {
    if (!validName(from) || !(src = await KEPT.one(from))) return json(res, 404, { error: 'no such scene to copy from' });
  }
  try { made = await KEPT.make(name); } catch (err) {
    if (err instanceof R2Error) throw err;
    log(`scenes: could not make the scene ${JSON.stringify(name)} (${err.code || err.message})`);
    return json(res, 500, { error: 'cannot make its folder (' + (err.code || 'error') + ')' });
  }
  if (made === 'full') return json(res, 507, { error: `at most ${MAX_SCENES} scenes` });
  if (made === 'exists') return json(res, 409, { error: 'there is a scene (or a file) by that name' });
  log(`scenes: made the scene ${JSON.stringify(name)}`);
  sceneTold();
  if (!src) return json(res, 201, { ok: true, name });
  const [files, failed] = await sceneCopy(name, from, src);
  log(`scenes: ${name}: a copy of ${from} (${files} files${failed.length ? ', ' + failed.length + ' not copied' : ''})`);
  json(res, 201, { ok: true, name, from, files, failed });
}
// a scene's files and saved layout copied into the scene just made (makeScene, from): [files copied, paths not copied]
async function sceneCopy(name, from, src) {
  const failed = [];
  let files = 0;
  const dir = await KEPT.where(name), fromDir = await KEPT.where(from);
  for (const f of src.files) {
    if (f.path === LAYOUT || f.path === LISTING) continue;
    const want = uploadPath(f.path);
    if (want.error || !listable(f.path)) { failed.push(f.path); continue; }
    try {
      const [status] = await (R2C ? r2Copy({ name, from, src: f.path, want, replace: false }) : folderCopy({ name, dir, from, fromDir, src: f.path, want, replace: false }));
      if (status === 200) files++; else failed.push(f.path);
    } catch (err) { log(`scenes: ${name}: could not copy ${from}/${f.path} (${err instanceof R2Error ? err.message : err.code || err.message})`); failed.push(f.path); }
  }
  if (src.layout && isLayout(src.layout)) {
    try { const r = await KEPT.writeLayout(dir, layoutText(src.layout)); sceneTold(name, '', async () => r.sig); } catch (err) { log(`scenes: ${name}: could not copy the layout of ${from} (${err instanceof R2Error ? err.message : err.code || err.message})`); failed.push(LAYOUT); }
  }
  return [files, failed];
}

// a folder's scene made: an empty folder (the scene folders counted, not walked: a scene's files do not matter here)
async function folderMake(name) {
  const folders = (await fs.promises.readdir(SCENES, { withFileTypes: true }).catch(() => [])).filter(e => validName(e.name) && (e.isDirectory() || e.isSymbolicLink()));
  if (folders.length >= MAX_SCENES) return 'full';
  try { await fs.promises.mkdir(path.join(SCENES, name)); } catch (err) { if (err.code === 'EEXIST') return 'exists'; throw err; }
  return 'made';
}

// POST /api/scenes/<name>/file and .../sound: the body's bytes as the file at ?path= (relay/scenes.mjs, uploadPath, says
// which paths); sound: ffmpeg's mono MP3 of them (with R2, also of a file already in the scene: ?from=<its path>)
async function upload(req, res, url, name, sound) {
  const no = (status, error, extra) => answerEarly(req, res, status, { error }, extra);
  if (!SAVE) return no(403, NO_SAVE);
  if (sound && !FFMPEG) return no(501, 'this relay has no ffmpeg to make sounds MP3 (install ffmpeg, or name it with --ffmpeg <path>)');
  const dir = await KEPT.where(name);
  if (!dir) return no(404, 'no such scene');
  const want = uploadPath(url.searchParams.get('path'));
  if (want.error) return no(400, want.error);
  if (sound && !/\.mp3$/i.test(want.rel)) return no(400, 'a sound made here is an MP3: a path ending in .mp3 (sounds/<name>.mp3)');
  if (url.searchParams.has('from') && !(sound && R2C)) return no(400, 'from= goes with .../sound on a relay whose scenes are kept in R2');
  if (R2C) return r2Upload(req, res, url, name, want, sound);
  const replace = url.searchParams.get('replace') === '1', dest = path.join(dir, ...want.segs), folder = path.dirname(dest);
  const there = await lstatOf(dest);
  if (there && there.isDirectory()) return no(409, 'there is a folder by that name');
  if (there && !replace) return no(409, 'there is a file by that name (replace=1 replaces it)');
  if (+req.headers['content-length'] > capOf(want)) return no(413, bigFor(want));
  // (two sounds at once at most: each conversion takes a core or two for seconds; the body says when to try again too,
  // since a page on another origin cannot read Retry-After unless it is exposed. The slot is taken at once, before
  // anything is awaited, so uploads that come together cannot all pass)
  if (sound && FF.running >= FF_MAX) return answerEarly(req, res, 429, { error: `${FF_MAX} sounds are being made already: try again in a few seconds`, retry: 5 }, { 'Retry-After': '5', 'Access-Control-Expose-Headers': 'Retry-After' });
  if (sound) FF.running++;
  try { await uploadInto(req, res, { name, dir, folder, dest, want, replace, there, sound }); } finally { if (sound) FF.running--; }
}
// where a new file of a scene's folder may go (an upload's, a copy's): [status, error] when it may not, else null. A new
// file in a scene that has as many as a listing shows is refused, rather than taken and never listed; and the deepest
// folder of the path that is there already must be inside the scene: a link in the scene that leads out refuses the path
// before anything is made outside
async function folderRoom(dir, folder, there, what) {
  if (!there && (await sceneFiles(dir)).files.length >= MAX_FILES) return [507, `a scene holds at most ${MAX_FILES} files: this one is full`];
  for (let at = folder; ; at = path.dirname(at)) {
    let real = '';
    try { real = await fs.promises.realpath(at); } catch (err) {
      if (err.code === 'ENOENT' && at !== dir) continue;
      if (err.code === 'ENOTDIR') return [409, 'a file stands where a folder of the path should be'];
      throw err;
    }
    if (!inside(dir, real)) { log(`scenes: refused ${what} (a folder of it leads out of the scene)`); return [400, 'a folder of the path leads out of the scene']; }
    return null;
  }
}
async function uploadInto(req, res, { name, dir, folder, dest, want, replace, there, sound }) {
  const no = (status, error) => answerEarly(req, res, status, { error });
  const stop = await folderRoom(dir, folder, there, `an upload to ${JSON.stringify(name + '/' + want.rel)}`);
  if (stop) return no(...stop);
  // (answered once everything else is done: a page told 413 or 500 finds nothing of its upload left)
  const job = { tmp: '', inDir: '', made: undefined, placed: false };
  let answer = null;
  try { answer = await uploadJob(req, job, { name, dir, folder, dest, want, replace, there, sound }); } finally {
    if (job.tmp) await fs.promises.rm(job.tmp, { force: true }).catch(() => {});
    if (job.inDir) await fs.promises.rm(job.inDir, { recursive: true, force: true }).catch(() => {});
    if (!job.placed && job.made) await unmake(folder, job.made);
  }
  if (answer) answerEarly(req, res, ...answer);
}
// an upload's work: [status, body] to answer, or null when the page has gone
async function uploadJob(req, job, { name, dir, folder, dest, want, replace, there, sound }) {
  try { job.made = await fs.promises.mkdir(folder, { recursive: true }); } catch { return [409, { error: 'a file stands where a folder of the path should be' }]; }
  job.tmp = path.join(folder, tmpName());
  let into = job.tmp;
  if (sound) { job.inDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'relay-sound-')); into = path.join(job.inDir, 'in'); }
  const t0 = Date.now(), got = await receive(req, into, capOf(want));
  if (got.over) return [413, { error: bigFor(want) }];
  if (got.cut) { log(`scenes: ${name}: an upload of ${want.rel} was cut short (${got.n} bytes came)`); return null; }
  if (got.err) {
    log(`scenes: ${name}: could not write ${want.rel} (${got.err.code || got.err.message})`);
    return [got.err.code === 'ENOSPC' ? 507 : 500, { error: 'cannot write the file (' + (got.err.code || 'error') + ')' }];
  }
  let how = '';
  if (sound) {
    const t1 = Date.now(), r = await ffmpeg(into, job.tmp);
    const size = (await lstatOf(job.tmp))?.size || 0, said = ffSaid(r.err, [into, job.tmp, job.inDir, folder, dir]);
    const fail = (status, error, why) => { log(`scenes: ${name}: no MP3 for ${want.rel} (${why}${said ? ': ' + said : ''})`); return [status, { error }]; };
    if (r.late) return fail(500, `making the MP3 took more than ${OPT['ffmpeg-limit']} s`, 'stopped after ' + OPT['ffmpeg-limit'] + ' s');
    if (!r.ran) return fail(500, 'ffmpeg did not run', r.why);
    if (r.code !== 0) return fail(422, 'ffmpeg could not make an MP3 of it (is it a sound?)', r.sig ? 'ffmpeg ended by ' + r.sig : 'ffmpeg exit ' + r.code);
    if (!size) return fail(422, 'ffmpeg made nothing of it (is it a sound?)', 'an empty MP3');
    how = ` as a mono MP3 (${mb(got.n)} given, ffmpeg ${((Date.now() - t1) / 1000).toFixed(1)} s)`;
  }
  if (!(job.placed = await place(job.tmp, dest, replace))) return [409, { error: 'there is a file by that name (replace=1 replaces it)' }];
  job.tmp = '';
  const st = await fs.promises.stat(dest);
  log(`scenes: ${name}: wrote ${want.rel} (${mb(st.size)} in ${((Date.now() - t0) / 1000).toFixed(1)} s)${how}${there ? ', replacing it' : ''}`);
  sceneTold(name, want.rel, () => fs.promises.stat(dest).then(x => `${x.size}:${Math.floor(x.mtimeMs)}:${x.ino}`, () => null));
  return [200, { ok: true, path: want.rel, bytes: st.size, at: Math.floor(st.mtimeMs) }];
}
const mb = n => (n < 1e6 ? (n / 1e3).toFixed(1) + ' kB' : (n / 1e6).toFixed(1) + ' MB');
// the folders made for an upload that did not land, from the deepest up to the first one made, while they are empty
async function unmake(folder, made) {
  for (let at = folder; ; at = path.dirname(at)) {
    try { await fs.promises.rmdir(at); } catch { return; }
    if (at === made || path.dirname(at) === at) return;
  }
}
// POST /api/scenes/<name>/copy { from, path, as?, replace? } (the studio's Add pane, From another scene...): one file of
// another scene copied into this one, so each scene keeps its own files. The source: a file of the scene from that its
// listing shows (not its layout.json or files.json, no dot file, nothing in .history/), at most --max-upload. Where it
// goes: as (else the same path), by an upload's rules (uploadPath: its path and kind), 409 when a file is there unless
// replace, 507 when the scene is full. A folder's copy is written to a temporary dot file beside where it goes and put in
// place whole (place: never half written, never over a file that came meanwhile); R2's is CopyObject (the bucket copies
// it: nothing passes through the relay). Answered as an upload is ({ ok, path, bytes, at }), the watch told at once
async function copyFile(req, res, name) {
  if (!SAVE) return answerEarly(req, res, 403, { error: NO_SAVE });
  const text = await smallBody(req, res, 16384);
  if (text === null) return;
  let b = null;
  try { b = JSON.parse(text); } catch { /* said below */ }
  const str = v => typeof v === 'string';
  if (!b || typeof b !== 'object' || Array.isArray(b) || !str(b.from) || !str(b.path) || (b.as !== undefined && !str(b.as)) || (b.replace !== undefined && typeof b.replace !== 'boolean')) {
    return json(res, 400, { error: 'the body is { "from": "<the scene it is in>", "path": "<its path there>", "as": "<its path here>" (optional), "replace": true (optional) }' });
  }
  const dir = await KEPT.where(name);
  if (!dir) return json(res, 404, { error: 'no such scene' });
  const fromDir = await KEPT.where(b.from);
  if (!fromDir) return json(res, 404, { error: 'no such scene to copy from' });
  if (b.path.length > MAX_PATH || !listable(b.path) || b.path === LAYOUT || b.path === LISTING) return json(res, 400, { error: 'path: a file the scene lists (not its layout.json or files.json, no dot files or .history/, at most 4 folders deep)' });
  const want = uploadPath(b.as === undefined ? b.path : b.as);
  if (want.error) return json(res, 400, { error: want.error });
  if (b.from === name && want.rel === b.path) return json(res, 400, { error: 'that is the file itself' });
  const job = { name, dir, from: b.from, fromDir, src: b.path, want, replace: b.replace === true };
  const [status, body] = R2C ? await r2Copy(job) : await folderCopy(job);
  json(res, status, body);
}
async function folderCopy({ name, dir, from, fromDir, src, want, replace }) {
  const file = path.join(fromDir, ...src.split('/'));
  let real = '', st = null;
  try { real = await fs.promises.realpath(file); st = await fs.promises.stat(real); } catch { /* none */ }
  if (!st || !st.isFile()) return [404, { error: `there is no file ${src} in ${from}` }];
  if (!inside(fromDir, real)) { log(`scenes: refused a copy from ${JSON.stringify(from + '/' + src)} (a link out of its folder)`); return [404, { error: `there is no file ${src} in ${from}` }]; }
  if (st.size > capOf(want)) return [413, { error: bigFor(want) }];
  const dest = path.join(dir, ...want.segs), folder = path.dirname(dest), there = await lstatOf(dest);
  if (there && there.isDirectory()) return [409, { error: 'there is a folder by that name' }];
  if (there && !replace) return [409, { error: 'there is a file by that name (replace: true replaces it)' }];
  const stop = await folderRoom(dir, folder, there, `a copy to ${JSON.stringify(name + '/' + want.rel)}`);
  if (stop) return [stop[0], { error: stop[1] }];
  let made, tmp = '', placed = false;
  try {
    try { made = await fs.promises.mkdir(folder, { recursive: true }); } catch { return [409, { error: 'a file stands where a folder of the path should be' }]; }
    tmp = path.join(folder, tmpName());
    try { await fs.promises.copyFile(real, tmp, fs.constants.COPYFILE_EXCL); } catch (err) {
      log(`scenes: ${name}: could not copy ${from}/${src} (${err.code || err.message})`);
      return [err.code === 'ENOSPC' ? 507 : 500, { error: 'cannot write the file (' + (err.code || 'error') + ')' }];
    }
    if (!(placed = await place(tmp, dest, replace))) return [409, { error: 'there is a file by that name (replace: true replaces it)' }];
    tmp = '';
  } finally {
    if (tmp) await fs.promises.rm(tmp, { force: true }).catch(() => {});
    if (!placed && made) await unmake(folder, made);
  }
  const at = await fs.promises.stat(dest);
  log(`scenes: ${name}: copied ${want.rel} from ${from}/${src} (${mb(at.size)})${there ? ', replacing it' : ''}`);
  sceneTold(name, want.rel, () => fs.promises.stat(dest).then(x => `${x.size}:${Math.floor(x.mtimeMs)}:${x.ino}`, () => null));
  return [200, { ok: true, path: want.rel, bytes: at.size, at: Math.floor(at.mtimeMs) }];
}
// R2: the bucket copies the object (CopyObject, signed with its x-amz-copy-source), after the same checks as an upload's
// (r2InTheWay: what stands where it goes). The bucket is not asked to refuse an object there (conditions on a copy differ
// from store to store): of two copies to one new name at once, the second may replace the first, as a save would
async function r2Copy({ name, from, src, want, replace }) {
  const S = (await r2Listing(from)).rels.get(src);
  if (!S) return [404, { error: `there is no file ${src} in ${from}` }];
  if (S.size > capOf(want)) return [413, { error: bigFor(want) }];
  const L = await r2Listing(name), stop = r2InTheWay(L, want, replace);
  if (stop) return [stop[0], { error: stop[0] === 409 && /replace=1/.test(stop[1]) ? 'there is a file by that name (replace: true replaces it)' : stop[1] }];
  const key = okey(name, want.rel);
  await RX.copy(S.key, key);
  r2Forget();
  const st = await RX.stat(key);
  log(`scenes: ${name}: copied ${want.rel} from ${from}/${src} in the bucket (${mb(st ? st.size : S.size)})${L.rels.has(want.rel) ? ', replacing it' : ''}`);
  if (st) sceneTold(name, want.rel, async () => sigR2(st));
  return [200, { ok: true, path: want.rel, bytes: st ? st.size : S.size, at: st ? st.at : Date.now() }];
}
// ---- prefabs (docs/agents/studio.md, "Prefabs"; relay/docs/operations.md, "Prefabs kept as files"). POST /api/scenes/<name>/remove { path }: a prefab
// (prefabs/<name>.json) or its picture (previews/prefabs/<name>.json.jpg) taken out of the scene's listing, moved into its
// hidden .trash/<time>/<path> (a dot folder: never listed, served or copied), never deleted and never capped: whoever may
// write the scene's files may take one out, and the owner can bring it back by hand. Nothing else can be removed this way
// (a model, a sound, a layout: 400), nor a link (404, as out of its folder). The watch is told it is gone. GET
// /api/prefabs: every scene's prefabs, [{ scene, path, bytes, at, url? (R2: its signed link), pic? { bytes, at, url? }: its
// picture, previews/<path>.jpg, when the scene has one (P3) }], for the studio's shelf across scenes (slice P2). Both
// behind the password, as every scene endpoint
const removable = p => isPrefab(p) || (typeof p === 'string' && p.startsWith('previews/') && p.endsWith('.jpg') && isPrefab(p.slice(9, -4)));
const trashStamp = () => new Date().toISOString().replace(/:/g, '-');
async function removeFile(req, res, name) {
  if (!SAVE) return answerEarly(req, res, 403, { error: NO_SAVE });
  const text = await smallBody(req, res, 4096);
  if (text === null) return;
  let b = null;
  try { b = JSON.parse(text); } catch { /* said below */ }
  const rel = b && typeof b === 'object' && !Array.isArray(b) ? b.path : undefined;
  if (typeof rel !== 'string') return json(res, 400, { error: 'the body is { "path": "<a prefab: prefabs/<name>.json, or its picture>" }' });
  const want = uploadPath(rel);
  if (want.error) return json(res, 400, { error: want.error });
  if (!removable(rel)) return json(res, 400, { error: 'only a prefab (prefabs/<name>.json) and its picture (previews/prefabs/<name>.json.jpg) are removed here' });
  const dir = await KEPT.where(name);
  if (!dir) return json(res, 404, { error: 'no such scene' });
  const to = `.trash/${trashStamp()}/${rel}`;
  if (R2C) {
    const S = (await r2Listing(name)).rels.get(rel);
    if (!S) return json(res, 404, { error: `there is no file ${rel} in ${name}` });
    await RX.copy(S.key, okey(name, to));
    await RX.del(S.key);
    r2Forget();
  } else {
    const file = path.join(dir, ...want.segs), st = await lstatOf(file);
    if (!st || !st.isFile()) {   // (a link is never followed here: said as out of its folder when it is one)
      if (st && st.isSymbolicLink()) log(`scenes: refused to remove ${JSON.stringify(name + '/' + rel)} (a link)`);
      return json(res, 404, { error: `there is no file ${rel} in ${name}` });
    }
    const real = await fs.promises.realpath(path.dirname(file)).catch(() => '');
    if (!real || !inside(dir, real)) { log(`scenes: refused to remove ${JSON.stringify(name + '/' + rel)} (a folder of it leads out of the scene)`); return json(res, 404, { error: `there is no file ${rel} in ${name}` }); }
    const dest = path.join(dir, ...to.split('/'));
    await fs.promises.mkdir(path.dirname(dest), { recursive: true });
    await fs.promises.rename(file, dest);
  }
  log(`scenes: ${name}: ${rel} moved into .trash/`);
  sceneGone(name, rel);
  json(res, 200, { ok: true, path: rel, trash: to });
}
async function prefabsList(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'method not allowed' });
  if (!SCENES_ON) return json(res, 404, { error: 'no scenes here (start the relay with --scenes <folder>)' });
  try {
    const all = await KEPT.all(), now = Date.now(), out = [];
    const link = (s, f) => (R2C ? { url: RX.getLink(okey(s.name, f.path), { at: f.at, now }) } : {});
    for (const s of all) {
      const pics = new Map(s.files.filter(f => f.kind === 'preview' && f.path.startsWith('previews/prefabs/')).map(f => [f.path, f]));
      for (const f of s.files) if (f.kind === 'prefab') {
        const p = pics.get('previews/' + f.path + '.jpg');
        out.push({ scene: s.name, path: f.path, bytes: f.bytes, at: f.at, ...link(s, f), ...(p ? { pic: { bytes: p.bytes, at: p.at, ...link(s, p) } } : {}) });
      }
    }
    json(res, 200, { prefabs: out });
  } catch (err) {
    log('scenes: ' + err.message);
    json(res, err instanceof R2Error ? 502 : 500, { error: err instanceof R2Error ? storeSays(err) : 'internal error' });
  }
}
// the body into a new file (never one that is there): { n } once it is all written and on the disk, { over } past
// --max-upload, { cut } when the page went (or sent nothing for 2 minutes), { err } when the disk would not take it.
// One write at a time (the request paused meanwhile), so a slow disk holds the page back rather than filling memory
function receive(req, file, max = MAX_UPLOAD) {
  return new Promise(done => {
    const open = fs.promises.open(file, 'wx');
    let n = 0, chain = open.then(() => {}), fin = false, idle = 0;
    // (a file that cannot be made, as in a folder gone or not writable, is said by finish: never an unhandled rejection,
    // which would end the relay and every room on it)
    chain.catch(() => {});
    const finish = async r => {
      if (fin) return;
      fin = true; clearTimeout(idle);
      try { await chain; } catch (err) { if (!r.over && !r.cut) r = { err }; }
      const fh = await open.catch(() => null);
      if (fh) {
        try { if (!r.over && !r.cut && !r.err) await fh.sync(); } catch (err) { r = { err }; }
        await fh.close().catch(() => {});
      }
      done({ n, ...r });
    };
    const wake = () => { clearTimeout(idle); idle = setTimeout(() => { finish({ cut: true }); req.socket.destroy(); }, UPLOAD_IDLE); };
    wake();
    req.on('data', c => {
      if (fin) return;
      wake();
      if ((n += c.length) > max) return finish({ over: true });
      req.pause();
      // (a failed write ends it from outside the chain: finish waits for the chain)
      chain = chain.then(() => open).then(fh => fh.write(c)).then(() => { if (!fin) req.resume(); }, err => { queueMicrotask(() => finish({ err })); });
    });
    req.on('end', () => finish({}));
    req.on('error', () => finish({ cut: true }));
    req.on('close', () => { if (!req.complete) finish({ cut: true }); });
  });
}
// a received file put where it goes in one step: renamed over what is there (replace=1), else linked in only while
// nothing is (two uploads of one new name at once: the second is told 409), or on a file system without links (FAT, some
// network shares) looked at, then renamed. False: something was there after all
async function place(tmp, dest, replace) {
  if (replace) { await fs.promises.rename(tmp, dest); return true; }
  try { await fs.promises.link(tmp, dest); } catch (err) {
    if (err.code === 'EEXIST' || (await lstatOf(dest))) return false;
    await fs.promises.rename(tmp, dest);
    return true;
  }
  await fs.promises.rm(tmp, { force: true });
  return true;
}
// ffmpeg: the sound's first audio stream as a mono MP3, 96 kbit/s at 44.1 kHz (SPEC: mono places best; MP3 plays
// everywhere, iPhones too), without the given file's tags or pictures. Never asks anything (-nostdin, stdin closed); stopped
// after --ffmpeg-limit seconds. Its words stay here: the page is told only what went wrong, in ours. Only sound and video
// containers are read, and only from the file given: never a playlist (HLS, concat), which could name other files on
// this computer or addresses on its network for ffmpeg to read into the MP3
const FF_FORMATS = 'mp3,wav,w64,aiff,flac,ogg,mov,aac,matroska,caf,amr,ac3,eac3,dts,wv,ape,au,asf,avi,mpegts,mpeg,flv,tta,mpc,mpc8,voc';
function ffmpeg(input, output) {
  return new Promise(done => {
    const args = ['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-protocol_whitelist', 'file', '-format_whitelist', FF_FORMATS,
      '-i', input, '-map', '0:a:0', '-vn', '-sn', '-dn', '-map_metadata', '-1',
      '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '96k', '-f', 'mp3', output];
    let err = '', late = false, p;
    try { p = spawn(FFMPEG, args, { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true }); } catch (e) { return done({ ran: false, why: e.code || e.message }); }
    FF.procs.add(p);
    p.stderr.on('data', d => { if (err.length < 16384) err += d; });
    const t = setTimeout(() => { late = true; p.kill('SIGKILL'); }, OPT['ffmpeg-limit'] * 1000);
    p.on('error', e => { clearTimeout(t); FF.procs.delete(p); done({ ran: false, why: e.code || e.message }); });
    p.on('close', (code, sig) => { clearTimeout(t); FF.procs.delete(p); done({ ran: true, code, sig, late, err }); });
  });
}
// what ffmpeg said, for the log: its last line, short, the temporary files' and the scene's paths taken out and never a
// query (where a password could ride)
function ffSaid(text, paths) {
  let line = String(text || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean).pop() || '';
  for (const p of paths.filter(Boolean).sort((a, b) => b.length - a.length)) line = line.split(p).join('…');
  return scrub(line).replace(/\?[^\s'"]*/g, '?…').slice(0, 160);
}

// ---- converting a video (POST /api/scenes/<name>/video, v143, optional; tools/studio/SPEC.md, "Screens", Files):
// ?path=<videos/x.mp4>&h=720|1080[&from=<a video already in the scene>][&orig=<originals/...>][&replace=1]. The body (or the
// file named by from=) is made H.264 yuv420p + AAC 128k, at most h high (never larger), +faststart, by ffmpeg, as a job:
// 202 { job }, one at a time, at most 8 waiting; GET .../jobs/<job> says { state: queued | running | done | failed, pct,
// error }. A body is first kept under originals/ (orig=, else originals/videos/<name>.source) and so is the original; a from=
// file stays where it is. The result is placed as an upload is (then the watch is told); the limit is --ffmpeg-video-limit.
const VJ = { jobs: new Map(), queue: [], busy: false, incoming: 0 }, VJ_WAIT = 8, VJ_KEEP = 50, VJ_AGE = 3600000;
function videoJob(res, name, id) {
  const j = VJ.jobs.get(id);
  if (!j || j.name !== name) return json(res, 404, { error: 'no such job (jobs are forgotten an hour after they end, or when the relay restarts)' });
  json(res, 200, { job: id, state: j.state, pct: j.pct, error: j.error || undefined, path: j.want.rel, bytes: j.bytes, at: j.at });
}
async function videoStart(req, res, url, name) {
  const no = (status, error, extra) => answerEarly(req, res, status, { error }, extra);
  if (!SAVE) return no(403, NO_SAVE);
  if (!VIDEO) return no(501, 'this relay cannot convert videos (it needs ffmpeg with the H.264 and AAC encoders: install it, or name it with --ffmpeg <path>)');
  const dir = await KEPT.where(name);
  if (!dir) return no(404, 'no such scene');
  const want = uploadPath(url.searchParams.get('path'));
  if (want.error) return no(400, want.error);
  if (!/\.mp4$/i.test(want.rel)) return no(400, 'a video made here is an MP4: a path ending in .mp4 (videos/<name>.mp4)');
  const hq = url.searchParams.get('h'), h = hq === null ? 1080 : Number(hq);
  if (h !== 720 && h !== 1080) return no(400, 'h=720 or h=1080: the most its height may be');
  const replace = url.searchParams.get('replace') === '1', from = url.searchParams.get('from');
  let orig = null;
  if (from === null) {
    const base = want.segs[want.segs.length - 1].replace(/\.mp4$/i, '');
    orig = uploadPath(url.searchParams.get('orig') || `originals/videos/${base}.source`);
    if (orig.error) return no(400, 'orig=: ' + orig.error);
    if (orig.segs[0] !== ORIGINALS) return no(400, 'orig= is a path under originals/');
    if (orig.rel === want.rel) return no(400, 'orig= is not the video\'s own path');
    if (+req.headers['content-length'] > MAX_UPLOAD) return no(413, TOO_BIG);
  } else if (!listable(from) || from === LAYOUT || from === LISTING || from === want.rel) return no(400, 'from=<the path of a video already in this scene>: there is no such file');
  if (VJ.queue.length + VJ.incoming >= VJ_WAIT) return answerEarly(req, res, 429, { error: `${VJ_WAIT} videos are waiting to be converted already: try again in a minute`, retry: 60 }, { 'Retry-After': '60', 'Access-Control-Expose-Headers': 'Retry-After' });
  const job = { id: crypto.randomBytes(5).toString('hex'), name, want, h, replace, state: 'queued', pct: 0, error: '', bytes: 0, at: 0, tmpDir: '', input: '', dir, from, t0: Date.now() };
  VJ.incoming++;   // (the slot is taken at once: uploads that come together cannot all pass; the job joins the queue only once its input is whole)
  let answer = null;
  try { answer = await (R2C ? r2VideoIn(req, job, orig) : folderVideoIn(req, job, orig)); } catch (err) { log(`scenes: ${name}: ${want.rel}: ${err.message}`); answer = [500, { error: 'cannot take the video (' + (err.code || 'error') + ')' }]; }
  finally { VJ.incoming--; }
  if (answer) { await videoClean(job); return answerEarly(req, res, ...answer); }
  VJ.jobs.set(job.id, job);
  job.ready = true;
  VJ.queue.push(job);
  json(res, 202, { ok: true, job: job.id });
  videoNext();
}
async function videoClean(job) {
  if (job.tmpDir) await fs.promises.rm(job.tmpDir, { recursive: true, force: true }).catch(() => {});
  job.tmpDir = '';
}
// a folder's: the body kept as the original, put in place whole; or from= looked at (inside the scene)
async function folderVideoIn(req, job, orig) {
  const { dir, want, replace, from, name } = job;
  const dest = path.join(dir, ...want.segs), there = await lstatOf(dest);
  if (there && there.isDirectory()) { req.resume(); return [409, { error: 'there is a folder by that name' }]; }
  if (there && !replace) { req.resume(); return [409, { error: 'there is a file by that name (replace=1 replaces it)' }]; }
  const stop = await folderRoom(dir, path.dirname(dest), there, `a video to ${JSON.stringify(name + '/' + want.rel)}`);
  if (stop) { req.resume(); return [stop[0], { error: stop[1] }]; }
  if (from !== null) {
    req.resume();
    let real = '';
    try { real = await fs.promises.realpath(path.join(dir, ...from.split('/'))); if (!(await fs.promises.stat(real)).isFile()) real = ''; } catch { real = ''; }
    if (!real || !inside(dir, real)) return [400, { error: 'from=<the path of a video already in this scene>: there is no such file' }];
    job.input = real;
    return null;
  }
  const od = path.join(dir, ...orig.segs), ot = await lstatOf(od);
  if (ot && ot.isDirectory()) { req.resume(); return [409, { error: 'orig=: there is a folder by that name' }]; }
  if (ot && !replace) { req.resume(); return [409, { error: 'the original\'s path is taken (replace=1 replaces it)' }]; }
  const of = path.dirname(od), os2 = await folderRoom(dir, of, ot, 'an original');
  if (os2) { req.resume(); return [os2[0], { error: os2[1] }]; }
  let made;
  try { made = await fs.promises.mkdir(of, { recursive: true }); } catch { req.resume(); return [409, { error: 'a file stands where a folder of the path should be' }]; }
  const tmp = path.join(of, tmpName()), got = await receive(req, tmp, MAX_UPLOAD);
  const bad = async r => { await fs.promises.rm(tmp, { force: true }).catch(() => {}); if (made) await unmake(of, made); return r; };
  if (got.over) return bad([413, { error: TOO_BIG }]);
  if (got.cut) { log(`scenes: ${name}: an upload of ${want.rel} was cut short (${got.n} bytes came)`); return bad([499, { error: 'cut short' }]); }
  if (got.err) return bad([got.err.code === 'ENOSPC' ? 507 : 500, { error: 'cannot write the file (' + (got.err.code || 'error') + ')' }]);
  if (!(await place(tmp, od, replace))) return bad([409, { error: 'the original\'s path is taken (replace=1 replaces it)' }]);
  const st = await fs.promises.stat(od);
  sceneTold(name, orig.rel, () => fs.promises.stat(od).then(x => `${x.size}:${Math.floor(x.mtimeMs)}:${x.ino}`, () => null));
  job.input = od; job.origRel = orig.rel; job.origBytes = st.size;
  return null;
}
// R2's: the body received into a temporary folder (kept for the job), the original put into the bucket; from= fetched when
// the job runs
async function r2VideoIn(req, job, orig) {
  const { want, replace, from, name } = job;
  const L = await r2Listing(name), stop = r2InTheWay(L, want, replace);
  if (stop) { req.resume(); return [stop[0], { error: stop[1] }]; }
  job.tmpDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'relay-r2v-'));
  job.input = path.join(job.tmpDir, 'in');
  if (from !== null) {
    req.resume();
    const src = listable(from) && from !== LAYOUT && from !== LISTING ? L.rels.get(from) || null : null;
    if (!src) return [400, { error: 'from=<the path of a video already in this scene>: there is no such file' }];
    job.src = src;
    return null;
  }
  const ostop = r2InTheWay(L, orig, replace);
  if (ostop) { req.resume(); return [ostop[0], { error: 'the original\'s path: ' + ostop[1] }]; }
  const got = await receive(req, job.input, MAX_UPLOAD);
  if (got.over) return [413, { error: TOO_BIG }];
  if (got.cut) { log(`scenes: ${name}: an upload of ${want.rel} was cut short (${got.n} bytes came)`); return [499, { error: 'cut short' }]; }
  if (got.err) return [got.err.code === 'ENOSPC' ? 507 : 500, { error: 'cannot hold the file on its way (' + (got.err.code || 'error') + ')' }];
  const key = okey(name, orig.rel), p = await RX.put(key, { path: job.input, size: got.n }, { type: typeOf(orig.rel), ifNoneMatch: !replace });
  if (p.exists) return [409, { error: 'the original\'s path is taken (replace=1 replaces it)' }];
  r2Forget();
  const st = await RX.stat(key);
  if (st) sceneTold(name, orig.rel, async () => sigR2(st));
  job.origRel = orig.rel; job.origBytes = got.n;
  return null;
}
function videoNext() {
  if (VJ.busy) return;
  const i = VJ.queue.findIndex(x => x.ready);
  if (i < 0) return;
  const j = VJ.queue.splice(i, 1)[0];
  VJ.busy = true;
  videoRun(j).catch(err => { j.state = 'failed'; j.error = 'the conversion broke off'; log(`scenes: ${j.name}: ${j.want.rel}: ${err.message}`); }).finally(async () => {
    j.at = j.at || Date.now();
    await videoClean(j);
    VJ.busy = false;
    const old = [...VJ.jobs.values()].filter(x => x.state === 'done' || x.state === 'failed');
    for (const x of old) if (Date.now() - x.at > VJ_AGE || (old.length > VJ_KEEP && x === old[0])) VJ.jobs.delete(x.id);
    videoNext();
  });
}
async function videoRun(j) {
  const { name, want, h, replace } = j, fail = (error, why, said) => { j.state = 'failed'; j.error = error; j.at = Date.now(); log(`scenes: ${name}: no MP4 for ${want.rel} (${why}${said ? ': ' + said : ''})`); };
  j.state = 'running';
  const t1 = Date.now();
  let out, tmpOut = '';
  if (R2C) {
    if (j.src) {
      const g = await RX.getFile(j.src.key, j.input, MAX_UPLOAD);
      if (!g) return fail('the video is not in the bucket any more', 'from= gone');
      if (g.over) return fail(TOO_BIG, 'too big');
    }
    out = path.join(j.tmpDir, 'out.mp4');
  } else {
    const folder = path.dirname(path.join(j.dir, ...want.segs));
    try { await fs.promises.mkdir(folder, { recursive: true }); } catch { return fail('a file stands where a folder of the path should be', 'mkdir'); }
    out = tmpOut = path.join(folder, tmpName());
  }
  try {
    const r = await ffmpegVideo(j.input, out, h, pct => { j.pct = pct; });
    const size = (await lstatOf(out))?.size || 0, said = ffSaid(r.err, [j.input, out, j.tmpDir, j.dir]);
    if (r.late) return fail(`making the MP4 took more than ${OPT['ffmpeg-video-limit']} s`, 'stopped after ' + OPT['ffmpeg-video-limit'] + ' s');
    if (!r.ran) return fail('ffmpeg did not run', r.why);
    if (r.code !== 0) return fail('ffmpeg could not make an MP4 of it (is it a video?)', r.sig ? 'ffmpeg ended by ' + r.sig : 'ffmpeg exit ' + r.code, said);
    if (!size) return fail('ffmpeg made nothing of it (is it a video?)', 'an empty MP4');
    if (R2C) {
      const key = okey(name, want.rel), p = await RX.put(key, { path: out, size }, { type: typeOf(want.rel), ifNoneMatch: !replace });
      if (p.exists) return fail('there is a file by that name (replace=1 replaces it)', 'taken');
      r2Forget();
      const st = await RX.stat(key);
      if (st) sceneTold(name, want.rel, async () => sigR2(st));
      j.at = st ? st.at : Date.now();
    } else {
      const dest = path.join(j.dir, ...want.segs);
      if (!(await place(out, dest, replace))) return fail('there is a file by that name (replace=1 replaces it)', 'taken');
      tmpOut = '';
      const st = await fs.promises.stat(dest);
      j.at = Math.floor(st.mtimeMs);
      sceneTold(name, want.rel, () => fs.promises.stat(dest).then(x => `${x.size}:${Math.floor(x.mtimeMs)}:${x.ino}`, () => null));
    }
    j.bytes = size; j.pct = 100; j.state = 'done';
    log(`scenes: ${name}: made ${want.rel} (${mb(size)}, at most ${h} high, ffmpeg ${((Date.now() - t1) / 1000).toFixed(1)} s)`);
  } finally { if (tmpOut) await fs.promises.rm(tmpOut, { force: true }).catch(() => {}); }
}
// ffmpeg for a video: H.264 (veryfast, crf 23, yuv420p) and AAC 128k, its height at most h (never scaled up, width kept
// even), +faststart; its first video stream and first audio stream (a video with no sound is fine), no tags. pct from
// -progress and the Duration it prints. Same rules as the sound's: nothing asked, only the given file, never a playlist
function ffmpegVideo(input, output, h, onPct) {
  return new Promise(done => {
    const args = ['-nostdin', '-hide_banner', '-loglevel', 'info', '-nostats', '-progress', 'pipe:1', '-y', '-protocol_whitelist', 'file', '-format_whitelist', FF_FORMATS + ',avi,mp4,webm',
      '-i', input, '-map', '0:v:0', '-map', '0:a:0?', '-sn', '-dn', '-map_metadata', '-1',
      '-vf', `scale=-2:'min(ih\\,${h})',setsar=1`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-f', 'mp4', output];
    let err = '', late = false, p, dur = 0, buf = '';
    try { p = spawn(FFMPEG, args, { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true }); } catch (e) { return done({ ran: false, why: e.code || e.message }); }
    FF.procs.add(p);
    p.stderr.on('data', d => {
      err = (err + d).slice(-16384);
      if (!dur) { const m = /Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/.exec(err); if (m) dur = +m[1] * 3600 + +m[2] * 60 + +m[3]; }
    });
    p.stdout.on('data', d => {
      buf = (buf + d).slice(-4096);
      const all = [...buf.matchAll(/out_time_(?:us|ms)=(\d+)/g)];
      const last = all.length ? Number(all[all.length - 1][1]) / 1e6 : 0;   // (both are microseconds, ffmpeg's old name for it aside)
      if (dur > 0 && last > 0) onPct(Math.max(0, Math.min(99, Math.floor(last / dur * 100))));
    });
    const t = setTimeout(() => { late = true; p.kill('SIGKILL'); }, OPT['ffmpeg-video-limit'] * 1000);
    p.on('error', e => { clearTimeout(t); FF.procs.delete(p); done({ ran: false, why: e.code || e.message }); });
    p.on('close', (code, sig) => { clearTimeout(t); FF.procs.delete(p); done({ ran: true, code, sig, late, err }); });
  });
}

// GET /upload: the studio's Upload pane. Sent there without a password (the pane asks for it, as for the API), and never
// with the request's query (a password may ride in it): the relay's own app when it serves one, else the app's public
// address with this relay's address (wss:// when the page reached it over HTTPS: its certificate, or behind --proxy the
// proxy's X-Forwarded-Proto)
function uploadPage(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return plain(res, 405, 'Method not allowed', { Allow: 'GET, HEAD' });
  const go = to => { res.writeHead(302, { Location: to, 'Cache-Control': 'no-store', 'Content-Length': 0 }); res.end(); };
  if (ROOT) return go('/#studio&upload');
  const host = String(req.headers.host || '').trim().toLowerCase();
  if (!/^(?:[a-z0-9-]+\.)*[a-z0-9-]+(?::\d{1,5})?$|^\[[0-9a-f:.]+\](?::\d{1,5})?$/.test(host)) return plain(res, 400, 'Bad Host');
  const fwd = OPT.proxy ? String(req.headers['x-forwarded-proto'] || '').split(',').map(s => s.trim()).filter(Boolean) : [];
  const proto = fwd.length ? fwd[Math.max(0, fwd.length - OPT.proxy)].toLowerCase() : '';
  const secure = proto ? proto === 'https' || proto === 'wss' : !!OPT.cert;
  go(APP_URL + '#studio&upload&relay=' + encodeURIComponent((secure ? 'wss://' : 'ws://') + host));
}

// GET /api/scenes/watch: Server-Sent Events. hello { scenes } at once; scene { name, path, kind, gone } when a file is
// added, changed or removed, layout { name, at } when a layout.json is (gone: true when removed), scenes { scenes } when a
// scene comes or goes; a comment every 20 s. The folder is looked at every 2 s while anyone listens (not fs.watch, which
// differs by system and misses changes on shared folders), and a change is told once it has settled: the same for about
// 0.5 s (a copy in progress grows meanwhile). Never for .history/, dot or temporary files (the listing leaves them out).
const SW = { clients: new Set(), known: null, first: null, pending: new Map(), timer: 0, busy: false, beat: 0, q: Promise.resolve() };
const POLL_MS = R2C ? R2C.poll * 1000 : 2000;   // (R2: R2_POLL seconds, 5 by default; each look is one listing, a Class A operation)
// the watch's looks and the relay's own writes, one at a time (each compares with what the watch knows, and changes it)
const sceneSerial = fn => (SW.q = SW.q.then(fn).catch(err => log('scenes: watch: ' + err.message)));
// a write of the relay's own, told at once (an upload or a layout is whole when it lands: nothing to wait for) and taken
// into what the watch knows, so the next look does not tell it again: a file (name, rel, getSig: its signature as the
// watch keeps it, or null), a layout (rel ''), or with no name a scene made
function sceneTold(name, rel, getSig) {
  if (!SW.clients.size) return;
  sceneSerial(async () => {
    const old = SW.known;
    if (!old) return;
    if (!name) {
      const cur = await sceneState();
      if (SW.known !== old || cur.names === old.names) return;
      tellScenes('scenes', { scenes: cur.scenes });
      old.names = cur.names; old.scenes = cur.scenes;
      return;
    }
    if (!old.names.split('\0').includes(name)) return;   // (a scene the watch has not seen yet: its next look tells it)
    const sig = await getSig(), k = name + '\0' + rel;
    if (!sig || SW.known !== old) return;
    if (old.sig.get(k) === sig) return;
    old.sig.set(k, sig); SW.pending.delete(k);
    if (!rel) tellScenes('layout', { name, at: +sig.split(':')[1] });
    else tellScenes('scene', { name, path: rel, kind: kindAt(rel), gone: false });
  });
}
async function sceneState() {
  const all = await KEPT.all(true), sig = new Map();
  for (const s of all) {
    // (a file is changed when its size, time or inode (a folder), or its ETag (R2) is)
    for (const f of s.files) sig.set(s.name + '\0' + f.path, `${f.bytes}:${f.at}:${f.ino ?? f.etag}`);
    if (s.layout) sig.set(s.name + '\0', `${s.layout.size}:${Math.floor(s.layout.mtimeMs)}:${s.layout.ino ?? s.layout.etag}`);   // (its layout.json)
  }
  return { sig, scenes: scenesOut(all), names: all.map(s => s.name).join('\0') };
}
const tellScenes = (event, data) => { for (const res of SW.clients) sse(res, event, data); };
// a file the relay itself took out of a scene (a prefab removed, into .trash/): told gone at once, and known so
function sceneGone(name, rel) {
  if (!SW.clients.size) return;
  sceneSerial(async () => {
    const old = SW.known, k = name + '\0' + rel;
    if (!old || !old.sig.has(k)) return;
    old.sig.delete(k); SW.pending.delete(k);
    tellScenes('scene', { name, path: rel, kind: kindAt(rel), gone: true });
  });
}
async function scenesWatch(req, res) {
  if (SW.clients.size >= MAX_WATCHERS) return json(res, 503, { error: 'too many pages watching' });
  let gone = false;
  res.on('close', () => { gone = true; if (SW.clients.delete(res) && !SW.clients.size) sceneQuiet(); });
  if (!SW.known) SW.known = await (SW.first ||= sceneState().finally(() => { SW.first = null; }));
  if (gone) return;
  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  res.write('retry: 2000\n\n');
  sse(res, 'hello', { scenes: SW.known.scenes });
  SW.clients.add(res);
  if (!SW.timer && !SW.busy) SW.timer = setTimeout(scenePoll, POLL_MS);
  if (!SW.beat) SW.beat = setInterval(() => { for (const r of SW.clients) { try { r.write(': still here\n\n'); } catch { /* gone */ } } }, 20000);
}
function sceneQuiet() {   // nobody listens: nothing looked at, nothing kept
  clearTimeout(SW.timer); clearInterval(SW.beat);
  SW.timer = 0; SW.beat = 0; SW.known = null; SW.pending.clear();
}
async function scenePoll() {
  SW.timer = 0;
  if (!SW.clients.size || !SW.known) return sceneQuiet();
  SW.busy = true;
  await sceneSerial(sceneLook);
  SW.busy = false;
  if (SW.clients.size && SW.known) SW.timer = setTimeout(scenePoll, SW.pending.size ? 500 : POLL_MS);
  else sceneQuiet();
}
async function sceneLook() {
  const cur = await sceneState(), old = SW.known, now = Date.now();
  if (!old) return;
  for (const k of new Set([...old.sig.keys(), ...cur.sig.keys()])) {
    const a = old.sig.get(k), b = cur.sig.get(k);
    if (a === b) { SW.pending.delete(k); continue; }
    // (a folder's file settles first: a copy in progress grows meanwhile. An object in R2 lands whole: told at once)
    if (!R2C) {
      const p = SW.pending.get(k);
      if (!p || p.sig !== b) { SW.pending.set(k, { sig: b, since: now }); continue; }
      if (now - p.since < 450) continue;
    }
    SW.pending.delete(k);   // settled: told, and known from now on
    if (b === undefined) old.sig.delete(k); else old.sig.set(k, b);
    const [name, file] = k.split('\0');
    if (!file) tellScenes('layout', b === undefined ? { name, at: null, gone: true } : { name, at: +b.split(':')[1] });
    else tellScenes('scene', { name, path: file, kind: kindAt(file), gone: b === undefined });
  }
  if (cur.names !== old.names) tellScenes('scenes', { scenes: cur.scenes });
  old.names = cur.names; old.scenes = cur.scenes;
}

// ---- where the scenes are kept (KEPT): a folder (--scenes <dir>) or a Cloudflare R2 bucket (--scenes r2). Every scene
// endpoint above goes through it, so both keep the same rules (relay/scenes.mjs) and give the same answers: all(fresh) the
// scenes, [{ name, files, layout }]; one(name, sums) a scene's answer ({ files, layout parsed, layoutAt }) or null (sums:
// true or a Set of the paths asked for, each such file also with its content's sum where that is exact: a folder's sha256, the first 16 hex digits of its SHA-256 as
// its ETag has them (contentTag, kept with its stat, so only a file new or changed since is read), absent when the file
// changed while read; R2's md5, the object's ETag where that is an MD5 (an object put whole, as the relay, its upload links
// and r2sync put them), absent for one another tool uploaded in parts (its ETag is not its content's MD5), from a listing
// asked for now, never the one kept R2_KEEP: another device's replace just before would leave an old md5); where(name)
// what writeLayout and the uploads take (a folder's path, R2's scene name), '' for no such scene; send(req, res, segs, raw)
// one of its files; writeLayout(where, text) { at, bytes, sig }; make(name) 'made', 'exists' or 'full'; says(one) what
// the answers add (R2: store, direct, linkTtl)
const folderStore = {
  all: () => allScenes(SCENES, sayBad),
  async one(name, sums) {
    const dir = await sceneDir(SCENES, name);
    if (!dir) return null;
    const s = await sceneFiles(dir), files = s.files.map(fileOut);
    if (sums) await Promise.all(files.map(async f => { if (!sumAsked(sums, f.path)) return; const t = await folderSum(dir, f.path); if (t) f.sha256 = t; }));
    return { files, layout: s.layout ? await readLayout(dir) : null, layoutAt: layoutAt(s.layout) };
  },
  where: name => sceneDir(SCENES, name),
  send: folderSend, writeLayout, make: folderMake,
  says: () => ({}),
};

// ---- R2 (--scenes r2; relay/README.md, "Scenes in Cloudflare R2"). The bucket (under R2_PREFIX) holds a scene per first
// folder, as the folder of scenes does, by the same rules. The relay lists it in one go (everything under the prefix,
// kept 2 s, and listed again at once after a write of its own), answers a scene's listing with a signed link per file
// (the page fetches each straight from the bucket, from its own origin) and GET /scenes/... with a redirect to one,
// writes layouts and takes uploads into it (through the relay, or straight from the page: .../put and .../done), and its
// watch looks at it every R2_POLL seconds while a page listens. What R2 answers that is not expected becomes a short
// answer of ours (502, storeSays); a signed link is never logged.
const RX = R2C ? new R2(R2C) : null;
const okey = (name, rel = '') => R2C.prefix + name + '/' + rel;
const RC = { all: null, at: 0, gen: 0, job: null, jobGen: -1, warned: false, hist: '' };
const R2_KEEP = 2000, R2_LIMIT = Math.max(1, +process.env.R2_LIST_LIMIT || 50000), PUT_TTL = 3600;   // (the limit is lowered only by the tests)
// (the scenes' listing steps over the notes' keys, R2_PREFIX + '.notes/', and the shared networks', '.nets/': they never
// count against its limit)
const UPR = { running: 0 }, UPR_MAX = 3;   // uploads through the relay at once (R2: each held in a temporary folder)
const sigR2 = o => `${o.size}:${o.at}:${o.etag}`;
async function r2All(fresh) {
  if (!fresh && RC.all && Date.now() - RC.at < R2_KEEP) return RC.all;
  if (RC.job && RC.jobGen === RC.gen) return RC.job;   // (one listing at a time, unless a write came since it began)
  const gen = RC.gen, t = Date.now();
  const job = (async () => {
    const r = await RX.listAll(R2C.prefix, { limit: R2_LIMIT, skip: [R2C.prefix + '.nets/', R2C.prefix + '.notes/'] });
    if (r.more && !RC.warned) { RC.warned = true; log(`scenes: the bucket holds more than ${R2_LIMIT} objects${R2C.prefix ? ' under ' + R2C.prefix : ''}: only the first are listed`); }
    const all = scenesOf(r.keys, R2C.prefix, sayBad);
    if (gen === RC.gen) { RC.all = all; RC.at = t; }
    return all;
  })().finally(() => { if (RC.job === job) RC.job = null; });
  RC.job = job; RC.jobGen = gen;
  return job;
}
const r2Forget = () => { RC.gen++; RC.at = 0; };   // (after a write of the relay's own: the next listing is a fresh one)
async function r2Scene(name, fresh) {
  if (!validName(name)) return null;
  let s = (await r2All(fresh)).find(x => x.name === name);
  if (!s && !fresh && Date.now() - RC.at > 500) s = (await r2All(true)).find(x => x.name === name);
  return s || null;
}
const r2Store = {
  all: fresh => r2All(fresh),
  async one(name, sums) {
    const s = await r2Scene(name, !!sums);
    if (!s) return null;
    let layout = null;
    if (s.layout && s.layout.size <= MAX_LAYOUT) {
      try { const v = JSON.parse(String(await RX.get(okey(name, LAYOUT)))); layout = v && typeof v === 'object' && !Array.isArray(v) ? v : null; } catch (err) { if (err instanceof R2Error) throw err; }
    }
    const now = Date.now();
    return { files: s.files.map(f => ({ ...fileOut(f), ...(sumAsked(sums, f.path) && MD5_ETAG.test(f.etag) ? { md5: f.etag } : {}), url: RX.getLink(okey(name, f.path), { at: f.at, now }) })), layout, layoutAt: layoutAt(s.layout) };
  },
  // (a scene is there while any object is under its name: in the listing, or looked for now)
  async where(name) {
    if (!validName(name)) return '';
    if ((await r2All()).some(x => x.name === name)) return name;
    return (await RX.list(okey(name), { max: 1 })).keys.length ? name : '';
  },
  send: r2Send, writeLayout: r2WriteLayout, make: r2Make,
  says: one => (one ? { linkTtl: R2C.ttl } : { store: 'r2', direct: SAVE && DIRECT.sign !== 'off', linkTtl: R2C.ttl }),
};
const KEPT = R2C ? r2Store : folderStore;
// a folder's file's content tag (sums=1), by its real path as folderSend reads it (the same kept tag), '' when it cannot say
async function folderSum(dir, rel) {
  try {
    const real = await fs.promises.realpath(path.join(dir, ...rel.split('/'))), st = await fs.promises.stat(real);
    return inside(dir, real) && st.isFile() ? await contentTag(real, st) : '';
  } catch { return ''; }
}
const MD5_ETAG = /^[0-9a-f]{32}$/;
const sumAsked = (sums, p) => sums === true || (sums instanceof Set && sums.has(p));

// ---- the developer notebook (tools/notes/SPEC.md, "The relay"; relay/notes.mjs): POST /api/notes keeps a note, GET lists
// them (newest first) or reads one, its audio and its pictures (with byte ranges), POST /api/notes/<id> sets its status and
// transcript, POST /api/notes/<id>/delete removes it. GET and POST only (CORS). Never a note's words, a name or a
// transcript in a log line: `note <id> <bytes>` at most.
const NOTES = !NOTES_ON ? null : NOTES_DIR ? notesFolder(NOTES_DIR) : R2C ? notesR2(RX, R2C.prefix + '.notes/') : notesFolder(path.join(SCENES, '.notes'));
const noStore = { 'Cache-Control': 'no-store' };
// nonce -> { id, pending }, built from the store's notes on first use (both backends)
let NONCES = null;
const nonceIndex = () => (NONCES ||= NOTES.list().then(rows => { const m = new Map(); for (const s of rows) if (s.nonce) m.set(s.nonce, { id: s.id, pending: false }); return m; }).catch(err => { NONCES = null; throw err; }));
async function notesApi(req, res, url) {
  const no = (status, error, extra) => answerEarly(req, res, status, { error }, extra);
  if (!NOTES) return no(404, 'this relay keeps no notes');
  const p = url.pathname, m = /^\/api\/notes(?:\/([^/]+)(?:\/(audio|delete|shot\/([12])))?)?$/.exec(p);
  if (!m) return no(404, 'no such endpoint');
  const [, id, sub, shot] = m;
  const fail = err => {
    log('notes: storage error (' + (err instanceof R2Error ? storeSays(err) : err.code || err.message) + ')');
    if (!res.headersSent) json(res, err instanceof R2Error ? 502 : 500, { error: err instanceof R2Error ? storeSays(err) : 'cannot read or write the notes' });
  };
  try {
    if (!id) {
      if (req.method === 'GET') return json(res, 200, { notes: await NOTES.list() }, noStore);
      if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'GET, POST' });
      const who = LIM.notes ? clientOf(req) : null;
      if (who && fill(who, 'n', LIM.notes) < 1) { tally('requests refused: too many notes from one address'); return answerEarly(req, res, 429, { error: 'too many notes from your network: wait a minute' }, { 'Retry-After': String(wait(who, 'n', LIM.notes)) }); }
      const text = await smallBody(req, res, NOTE_BODY, `a note is at most ${NOTE_BODY >> 20} MB`);
      if (text === null) return;
      let b = null;
      try { b = JSON.parse(text); } catch { /* said below */ }
      const got = Date.now(), r = parseNote(b, got, { bench: !!OPT.bench });   // (a replay snapshot only on the bench's relay, tools/bench/SPEC.md 24.3)
      if (r.error) return json(res, 400, { error: r.error });
      // a note sent twice (a retry after an answer was lost) is kept once: by the client's nonce
      const nx = r.note.nonce ? await nonceIndex() : null, was = nx && nx.get(r.note.nonce);
      if (was && (was.pending || await NOTES.exists(was.id))) return json(res, 200, { id: was.id, again: true }, noStore);
      if (await NOTES.count() >= MAX_NOTES) return json(res, 507, { error: `at most ${MAX_NOTES} notes are kept: delete some` });
      let nid = newId(got);
      for (let i = 0; i < 5 && await NOTES.exists(nid); i++) nid = newId(got);
      r.note.id = nid;
      if (nx) nx.set(r.note.nonce, { id: nid, pending: true });
      r.note.size = (r.audio ? r.audio.buf.length : 0) + r.shots.reduce((n, s) => n + s.buf.length, 0) + text.length;
      try { await NOTES.put(nid, r.note, r.audio, r.shots); } catch (err) { if (nx) nx.delete(r.note.nonce); throw err; }
      if (nx) nx.set(r.note.nonce, { id: nid, pending: false });
      if (who) who.n = Math.max(0, fill(who, 'n', LIM.notes) - 1);
      log(`note ${nid} ${r.note.size}`);
      return json(res, 201, { id: nid, ...(r.warn ? { warn: r.warn } : {}) }, noStore);
    }
    if (!NOTE_ID.test(id)) return no(404, 'no such note');
    if (sub === 'delete') {
      if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'POST' });
      if (!await NOTES.del(id)) return no(404, 'no such note');
      return json(res, 200, { ok: true }, noStore);
    }
    if (!sub) {
      if (req.method === 'GET') {
        const n = await NOTES.get(id);
        return n ? json(res, 200, n, noStore) : no(404, 'no such note');
      }
      if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'GET, POST' });
      const text = await smallBody(req, res, MAX_UPDATE, 'at most 256 KB');
      if (text === null) return;
      let b = null;
      try { b = JSON.parse(text); } catch { /* said below */ }
      const u = parseUpdate(b);
      if (u.error) return json(res, 400, { error: u.error });
      const n = await NOTES.update(id, u.patch);
      return n ? json(res, 200, n, noStore) : no(404, 'no such note');
    }
    // audio and pictures: the bytes with their type, one byte range, never kept
    if (req.method !== 'GET' && req.method !== 'HEAD') return no(405, 'method not allowed', { Allow: 'GET, HEAD' });
    const n = await NOTES.get(id);
    if (!n) return no(404, 'no such note');
    const meta = shot ? (n.shots || [])[+shot - 1] : n.audio;
    if (!meta || !meta.file) return no(404, shot ? 'no such picture' : 'this note has no recording');
    const f = await NOTES.file(id, meta.file);
    if (!f) return no(404, 'the file is gone');
    return sendBytes(req, res, f.buf, shot ? 'image/jpeg' : meta.type);
  } catch (err) { fail(err); }
}
// ---- shared networks (relay/nets.mjs; packages/ppicell/src/SPEC.md, "Stage 3"): POST /api/nets keeps one (201 { id };
// the same network again: 200 { id, again: true }, never written twice), GET /api/nets lists them (newest first), GET
// /api/nets/<id> is one (the JSON, gzipped when the asker takes it), POST /api/nets/<id>/delete removes it. GET and POST
// only (CORS). Never a network's name or a protein in a log line: `net <id> <bytes>` at most.
const NETS = !NETS_ON ? null : NETS_DIR ? netsFolder(NETS_DIR) : R2C ? netsR2(RX, R2C.prefix + '.nets/') : netsFolder(path.join(SCENES, '.nets'));
let NETS_Q = Promise.resolve();
const netsOne = f => { const p = NETS_Q.then(f); NETS_Q = p.catch(() => {}); return p; };
async function netsApi(req, res, url) {
  const no = (status, error, extra) => answerEarly(req, res, status, { error }, extra);
  if (!NETS) return no(404, 'this relay keeps no shared networks');
  const m = /^\/api\/nets(?:\/([^/]+)(?:\/(delete))?)?$/.exec(url.pathname);
  if (!m) return no(404, 'no such endpoint');
  const [, id, sub] = m;
  try {
    if (!id) {
      if (req.method === 'GET') return json(res, 200, { nets: await NETS.list(), max: { bytes: NET_BODY, nets: MAX_NETS, store: NETS_MAX } }, noStore);
      if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'GET, POST' });
      // (the token taken before the body is read, so a refused or failed try counts too; given back only for a network
      // already kept, which writes nothing)
      const who = LIM.nets ? clientOf(req) : null;
      if (who && fill(who, 'w', LIM.nets) < 1) { tally('requests refused: too many shared networks from one address'); return answerEarly(req, res, 429, { error: 'too many networks from your network: wait a minute' }, { 'Retry-After': String(wait(who, 'w', LIM.nets)) }); }
      if (who) who.w = Math.max(0, fill(who, 'w', LIM.nets) - 1);
      const text = await smallBody(req, res, NET_BODY, `a shared network is at most ${NET_BODY >> 20} MB`);
      if (text === null) return;
      let b = null;
      try { b = JSON.parse(text); } catch { /* said below */ }
      const r = parseNet(b);
      if (r.error) return json(res, 400, { error: r.error });
      const gz = await netGzip(r.canon);
      r.meta.gz = gz.length;
      // (one put at a time: the caps are checked and the network written in one turn, so a burst cannot pass them)
      const out = await netsOne(async () => {
        if (await NETS.meta(r.id)) return 'again';
        const all = await NETS.list();
        if (all.length >= MAX_NETS) return { error: `at most ${MAX_NETS} shared networks are kept: remove some` };
        const used = all.reduce((t, m) => t + (m.gz || 0), 0);
        if (used + gz.length > NETS_MAX) return { error: `this relay keeps at most ${Math.round(NETS_MAX / (1 << 20))} MB of shared networks and is full: remove some` };
        await NETS.put(r.id, r.meta, gz);
        return 'new';
      });
      if (out === 'again') { if (who) who.w = Math.min(2 * LIM.nets, fill(who, 'w', LIM.nets) + 1); return json(res, 200, { id: r.id, again: true }, noStore); }
      if (out.error) return json(res, 507, { error: out.error });
      log(`net ${r.id} ${r.canon.length}`);
      return json(res, 201, { id: r.id }, noStore);
    }
    if (!NET_ID.test(id)) return no(404, 'no such network');
    if (sub === 'delete') {
      if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'POST' });
      return (await netsOne(() => NETS.del(id))) ? json(res, 200, { ok: true }, noStore) : no(404, 'no such network');
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return no(405, 'method not allowed', { Allow: 'GET' });
    const gz = await NETS.data(id);
    if (!gz) return no(404, 'no such network');
    const takes = /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''));
    const body = takes ? gz : await gunzip(gz);
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Length': body.length, ...(takes ? { 'Content-Encoding': 'gzip' } : {}), Vary: 'Accept-Encoding' });
    return res.end(req.method === 'HEAD' ? undefined : body);
  } catch (err) {
    log('nets: storage error (' + (err instanceof R2Error ? storeSays(err) : err.code || err.message) + ')');
    if (!res.headersSent) json(res, err instanceof R2Error ? 502 : 500, { error: err instanceof R2Error ? storeSays(err) : 'cannot read or write the shared networks' });
  }
}
// ---- run logs (tools/notes/SPEC.md, "Run logs"; relay/notes.mjs): kept beside the notes (their .logs/), on and off with them.
// POST /api/logs begins a run (201 { id }; a nonce sent again: 200 { id, again }), POST /api/logs/<id> { seq, rows, end? }
// adds a part (sent again under the same seq, it replaces itself), GET /api/logs lists the runs (newest first), GET
// /api/logs/<id> is one with all its rows, POST /api/logs/<id>/delete removes it. Never a row in a log line: `log <id>
// <part> <bytes>` at most (and only for the start and the end)
const LOGS = !NOTES ? null : NOTES_DIR ? logFolderStore(path.join(NOTES_DIR, LOGS_DIR)) : R2C ? logR2Store(RX, R2C.prefix + '.notes/' + LOGS_DIR + '/') : logFolderStore(path.join(SCENES, '.notes', LOGS_DIR));
let LOG_NONCES = null;
const logNonces = () => (LOG_NONCES ||= LOGS.list().then(rows => { const m = new Map(); for (const s of rows) if (s.nonce) m.set(s.nonce, s.id); return m; }).catch(err => { LOG_NONCES = null; throw err; }));
// (v237) the runs recorded by themselves kept bounded, as one more begins: the newest AUTO_KEEP - 1 kept (the new one makes
// AUTO_KEEP), none whose last part is older than AUTO_DAYS; a run still being sent (not ended, a part in the last ten
// minutes) is left. Runs recorded by hand and performance runs (no auto) are never touched. room (v330): the runs the room's
// switch started (why 'room') instead, ROOM_KEEP and ROOM_DAYS
async function logsPrune(now = Date.now(), room = false) {
  const [keep, days, what] = room ? [ROOM_KEEP, ROOM_DAYS, 'room'] : [AUTO_KEEP, AUTO_DAYS, 'automatic'];
  const mine = (await LOGS.list()).filter(s => (room ? s.why === 'room' : s.auto));   // (newest first)
  let n = 0;
  for (const [i, s] of mine.entries()) {
    const last = s.upd || s.got || 0;
    if (!(i >= keep - 1 || now - last > days * 86400000) || (!s.ended && now - last < 600000)) continue;
    if (await LOGS.del(s.id)) n++;
  }
  if (n) log(`logs: ${n} ${what} run${n === 1 ? '' : 's'} pruned`);
  return n;
}
async function logsApi(req, res, url) {
  const no = (status, error, extra) => answerEarly(req, res, status, { error }, extra);
  if (!LOGS) return no(404, 'this relay keeps no notes');
  const m = /^\/api\/logs(?:\/([^/]+)(?:\/(delete))?)?$/.exec(url.pathname);
  if (!m) return no(404, 'no such endpoint');
  const [, id, sub] = m;
  try {
    if (!id) {
      if (req.method === 'GET') return json(res, 200, { logs: await LOGS.list() }, noStore);
      if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'GET, POST' });
      const who = LIM.notes ? clientOf(req) : null;
      if (who && fill(who, 'n', LIM.notes) < 1) { tally('requests refused: too many notes from one address'); return answerEarly(req, res, 429, { error: 'too many notes from your network: wait a minute' }, { 'Retry-After': String(wait(who, 'n', LIM.notes)) }); }
      const text = await smallBody(req, res, MAX_LOG_START, `a run's start is at most ${MAX_LOG_START >> 10} KB`);
      if (text === null) return;
      let b = null;
      try { b = JSON.parse(text); } catch { /* said below */ }
      const got = Date.now(), r = parseLogStart(b, got);
      if (r.error) return json(res, 400, { error: r.error });
      // a start sent again with its nonce gets the first one's run. (v331) The nonce is taken before anything is awaited
      // (a pending start's entry is { p }, its run's id once written): two starts of one run at once were two runs (room
      // FJV, 8 December 2026: 20261208-145302-nfoq and -uhse, one nonce, 145 ms apart), as each missed the other's
      const nx = r.log.nonce ? await logNonces() : null;
      for (let was; nx && (was = nx.get(r.log.nonce));) {
        const id = typeof was === 'string' ? (await LOGS.exists(was) ? was : null) : await was.p;
        if (id) return json(res, 200, { id, again: true }, noStore);
        if (nx.get(r.log.nonce) === was) { nx.delete(r.log.nonce); break; }   // (a pruned or deleted run's, or a start that failed: free again)
      }
      let settle = null;
      if (nx) {
        let done; const p = new Promise(go => { done = go; }), mine = { p };
        nx.set(r.log.nonce, mine);
        settle = id => { if (!settle) return; settle = null; if (id) nx.set(r.log.nonce, id); else if (nx.get(r.log.nonce) === mine) nx.delete(r.log.nonce); done(id); };
      }
      let nid;
      try {
        if (r.log.auto || r.log.why === 'room') await logsPrune(got, r.log.why === 'room');   // (a nonce of a pruned run left in nx is harmless: was is checked to exist)
        if (await LOGS.count() >= MAX_LOGS) { if (settle) settle(null); return json(res, 507, { error: `at most ${MAX_LOGS} run logs are kept: delete some` }); }
        nid = newId(got);
        for (let i = 0; i < 5 && await LOGS.exists(nid); i++) nid = newId(got);
        r.log.id = nid;
        await LOGS.put(nid, r.log);
      } catch (err) { if (settle) settle(null); throw err; }
      if (settle) settle(nid);
      if (who) who.n = Math.max(0, fill(who, 'n', LIM.notes) - 1);
      log(`log ${nid} begun${r.log.auto ? ' (auto)' : ''}`);
      return json(res, 201, { id: nid }, noStore);
    }
    if (!NOTE_ID.test(id)) return no(404, 'no such run');
    if (sub === 'delete') {
      if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'POST' });
      if (!await LOGS.del(id)) return no(404, 'no such run');
      return json(res, 200, { ok: true }, noStore);
    }
    if (req.method === 'GET') {
      const g = await LOGS.full(id);
      return g ? json(res, 200, g, noStore) : no(404, 'no such run');
    }
    if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'GET, POST' });
    const text = await smallBody(req, res, MAX_PART, `a part is at most ${MAX_PART >> 10} KB`);
    if (text === null) return;
    let b = null;
    try { b = JSON.parse(text); } catch { /* said below */ }
    const u = parseLogPart(b);
    if (u.error) return json(res, 400, { error: u.error });
    const r = await LOGS.append(id, u.seq, u.rows, u.end);
    if (!r) return no(404, 'no such run');
    if (r.error) return json(res, r.status, { error: r.error });
    if (u.end) log(`log ${id} ended ${r.log.size}`);
    return json(res, 200, { ok: true, parts: r.log.parts.length, rows: r.log.rows, events: r.log.events, size: r.log.size, ended: r.log.ended }, noStore);
  } catch (err) {
    log('logs: storage error (' + (err instanceof R2Error ? storeSays(err) : err.code || err.message) + ')');
    if (!res.headersSent) json(res, err instanceof R2Error ? 502 : 500, { error: err instanceof R2Error ? storeSays(err) : 'cannot read or write the run logs' });
  }
}
// ---- the headset bench (--bench; tools/bench/SPEC.md 4, relay/bench.mjs): the cloud posts jobs, a page in bench mode asks for
// them by long poll (GET /api/bench/next, its heartbeat too) and posts its progress, result and pictures; the adb helper
// asks for its own jobs and attaches its frame statistics and device screenshots. Kept beside the notes (.notes/.bench/),
// in memory when the relay keeps none. A headset (its id, phase and last report) and the helper's last ask live in memory
// only. Log lines say ids, states, counts of steps and ms; never a step's fields, a result, a report or the password
const BENCH_SCRIPTS = !!(OPT.bench && OPT['bench-scripts']);
const BENCH = !OPT.bench ? null : benchJobs(!NOTES ? benchMemoryStore() : NOTES_DIR ? benchFolderStore(path.join(NOTES_DIR, BENCH_DIR)) : R2C ? benchR2Store(RX, R2C.prefix + '.notes/' + BENCH_DIR + '/') : benchFolderStore(path.join(SCENES, '.notes', BENCH_DIR)));
const BH = { heads: new Map(), adb: new Map(), waiters: new Set(), polls: 0, timer: null, ovAt: new Map() };   // (ovAt: the last overview job asked for each headset, HO)
// (--bench-overlay, tools/bench/SPEC.md 22: a package's uncommitted files for a page in bench mode, in memory only; the
// checkout the relay serves is its base)
const OVERLAY = OPT.bench && OPT['bench-overlay'] ? makeOverlay({ root: REAL || path.resolve('.'), log, fingerprint, typeOf: f => TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' }) : null;
async function overlayApi(req, res, url) {
  if (!OVERLAY) return answerEarly(req, res, 404, { error: 'this relay has no overlay' });
  if (!TOKEN && req.headers.origin !== undefined && !originAllowed(req.headers.origin, req)) return answerEarly(req, res, 403, { error: 'origin not allowed: only the relay\'s own pages may use the overlay' });
  try {
    await OVERLAY.api(req, res, url, { json: (r, st, o, extra) => json(r, st, o, { ...noStore, ...(extra || {}) }), body: (rq, rs, max, error) => binBody(rq, rs, max, error) });
  } catch (err) {
    log('overlay: error (' + (err.code || err.message) + ')');
    if (!res.headersSent) json(res, 500, { error: 'cannot read or write the overlay' });
  }
}
const benchWake = () => { for (const w of [...BH.waiters]) w(); };
// queued past its ttl, or running past its limit and a minute with no word from the headset: expired
async function benchSweep() {
  const now = Date.now();
  // (the headsets and helpers not heard from in ten minutes are forgotten: GET /api/bench shows only those heard since)
  for (const [k, h] of BH.heads) if (now - h.seen > 600000) BH.heads.delete(k);
  for (const [k, a] of BH.adb) if (now - a.seen > 600000) BH.adb.delete(k);
  if (OVERLAY) OVERLAY.sweep(now);
  // (ended jobs past their fortnight, or past the jobs' bytes, are deleted with their pictures)
  await benchDrop(benchPrune(await BENCH.list(), now).ids);
  // (SPEC 40.1: the raw system traces past their 7 days, or past their own bytes, deleted; looked at once a minute)
  if (now - (BH.sysAt || 0) > 60000) { BH.sysAt = now; await benchOne(async () => sysrawDrop(sysrawPrune(await BENCH.list(), Date.now(), 0, null, SYSRAW_CAP))); }
  for (const r of await BENCH.list()) {
    let why = '';
    if (r.state === 'queued' && now - r.at > r.ttl * 1000) why = `not taken within ${r.ttl} s`;
    else if (r.state === 'running' && now - Math.max(r.taken || 0, (r.progress && r.progress.at) || 0) > (r.limit + 60) * 1000) why = 'no word from the headset';
    if (!why) continue;
    const u = await BENCH.update(r.id, x => { if (x.state !== r.state) return false; x.state = 'expired'; x.why = why; x.ended = now; });
    if (u && u.state === 'expired') { log(`bench job ${r.id} expired ${now - r.at}`); benchWake(); }
  }
  // (L4, SPEC 37.2: a group's sync points are forgotten ten minutes after its last member ended, or once its jobs are gone)
  for (const gid of [...BG.keys()]) {
    const recs = (await BENCH.list()).filter(r => r.group && r.group.id === gid);
    if (!recs.length || recs.every(r => ENDED.has(r.state) && now - (r.ended || r.at) > 600000)) BG.delete(gid);
  }
}
if (BENCH) { BH.timer = setInterval(() => benchSweep().catch(() => {}), 5000); BH.timer.unref(); }
// a binary body (a picture) as a Buffer, or null when it was too big (answered) or cut short
function binBody(req, res, max, error) {
  return new Promise(done => {
    const parts = [];
    let n = 0, over = false;
    req.on('data', c => { if (over) return; if ((n += c.length) <= max) parts.push(c); else { over = true; answerEarly(req, res, 413, { error }); done(null); } });
    req.on('end', () => { if (!over) done(Buffer.concat(parts)); });
    req.on('error', () => done(null));
    req.on('close', () => { if (!req.complete) done(null); });
  });
}
let BENCH_Q = Promise.resolve();
const benchOne = f => { const p = BENCH_Q.then(f); BENCH_Q = p.catch(() => {}); return p; };
async function benchDrop(ids) {
  for (const id of ids) { await BENCH.del(id); log(`bench job ${id} deleted (old)`); }
}
// a headset's or helper's last word, in a table of at most MAX_HEADS (the one heard from longest ago makes room)
function benchRoom(map, key, seen) {
  if (map.has(key) || map.size < MAX_HEADS) return;
  let old = null, t = Infinity;
  for (const [k, v] of map) { const s = seen(v); if (s < t) { t = s; old = k; } }
  if (old !== null) map.delete(old);
}
// (the helpers by their page's id and their kind together, SPEC 26.3: two helpers still asking as adb, a Quest's and a phone's,
// are both kept; L3, SPEC 36.4: and by their name, so several named helpers still asking as adb are each listed; a name is
// kept once, its newest ask dropping the same name's other entries: a helper that has read its page's id since, or whose
// page's id changed, is listed beside that page alone, never still as adb or beside the old page)
// (L5, SPEC 39.4: care, the helper's last fleet care numbers, kept from its newest ask that sent any; HO fix, SPEC 41.5: held is
// said with every ask while the helper holds its reopen, so a new ask without it ends it, even one that keeps the last numbers
// (care null: parseCare found none); the same ask's long poll seen again (care not given) keeps it)
const benchHelper = (hs, kind, t, name, care) => {
  const k = hs + ' ' + kind + (name ? ' ' + name : ''), prev = BH.adb.get(k);
  if (name) for (const [k2, v] of BH.adb) if (k2 !== k && v.name === name) BH.adb.delete(k2);
  const kept = !care && prev && prev.care ? Object.assign({}, prev.care) : null;
  if (kept && care === null) delete kept.held;
  const c = care ? Object.assign({ at: t }, care) : kept;
  benchRoom(BH.adb, k, v => v.seen); BH.adb.set(k, Object.assign({ hs, kind, seen: t }, name ? { name } : {}, c ? { care: c } : {}));
};
const benchJson = async (req, res, max, what) => {
  const text = await smallBody(req, res, max, `${what} is at most ${max >= 1 << 20 ? (max >> 20) + ' MB' : (max >> 10) + ' KB'}`);
  if (text === null) return undefined;
  try { return JSON.parse(text); } catch { json(res, 400, { error: 'the body is not JSON' }); return undefined; }
};
function benchSeen(hs, o) {
  const now = Date.now(), h = BH.heads.get(hs) || { hs, seen: 0, phase: '', why: '', xr: '', job: '', report: null };
  if (!h.seen || now - h.seen > 600000) log(`bench ${hs} listening`);
  benchRoom(BH.heads, hs, v => v.seen);
  h.seen = now;
  Object.assign(h, o);
  BH.heads.set(hs, h);
  return h;
}
// POST /api/bench/rooms { hs, version, avoid? } (tools/bench/SPEC.md 32.1): a shared room for the page in bench mode that
// asks, made on this relay and marked as the bench's (r.bench): in no list, gone --bench-expire after it empties, at most
// BENCH_ROOMS at once. Its code is in the answer only, never in a log line but the ordinary 'created' one. Never on the main
// site's relay, whatever it was started with: by the host the request was sent to (Host, X-Forwarded-Host) and its Origin
const bareHost = h => { const t = String(h).trim().toLowerCase(); try { return new URL(/^[a-z][a-z0-9+.-]*:\/\//.test(t) ? t : 'http://' + t).hostname.replace(/\.$/, ''); } catch { return t; } };
async function benchRoomMake(req, res, no) {
  if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'POST' });
  const hosts = [req.headers.host, ...String(req.headers['x-forwarded-host'] || '').split(','), req.headers.origin].filter(Boolean).map(bareHost);
  if (hosts.some(h => MAIN_HOSTS.includes(h))) return no(403, 'never on the main site\'s relay: a bench room is for the test place only');
  const b = await benchJson(req, res, MAX_HELLO, 'a bench room\'s asking');
  if (b === undefined) return;
  const r = parseBenchRoom(b);
  if (r.error) return json(res, 400, { error: r.error });
  const who = LIM.creates ? clientOf(req) : null;
  if (who && !canCreate(who)) { tally('requests refused: too many new rooms from one address'); return tooMany(res, 'too many new rooms from your network: wait a minute', wait(who, 'c', LIM.creates)); }
  if (benchLive() >= BENCH_ROOMS) return tooMany(res, `at most ${BENCH_ROOMS} bench rooms at once: each goes ${OPT['bench-expire']} s after it empties`, 60);
  if (rooms.size >= MAX_ROOMS) return json(res, 503, { error: 'too many rooms' });
  if (who) created(who);
  const m = benchRoomNew(r.version, r.avoid, r.hs, '');
  if (m.error) return json(res, m.status, { error: m.error });
  return json(res, 201, { code: m.code, version: r.version, bench: true, expire: OPT['bench-expire'], life: OPT['bench-life'] }, noStore);
}
// a bench room made (for one job's page, or for a group: L4, SPEC 37.2, gid), avoiding the codes given: { code } or { status, error }
function benchRoomNew(version, avoidList, hs, gid) {
  if (benchLive() >= BENCH_ROOMS) return { status: 429, error: `at most ${BENCH_ROOMS} bench rooms at once: each goes ${OPT['bench-expire']} s after it empties` };
  if (rooms.size >= MAX_ROOMS) return { status: 503, error: 'too many rooms' };
  const avoid = new Set(avoidList), pick = () => Array.from({ length: 3 }, () => String.fromCharCode(65 + crypto.randomInt(26))).join('');
  let code = '';
  for (let k = 0; k < 2000 && (!code || rooms.has(code) || wasBench(code) || avoid.has(code)); k++) code = pick();
  if (rooms.has(code) || wasBench(code) || avoid.has(code)) return { status: 503, error: 'no free code' };
  const x = makeRoom(code, 'networks', version);
  x.bench = Object.assign({ at: Date.now(), hs }, gid ? { group: gid } : {});
  log(`${code} created (a bench room for ${gid ? 'group ' + gid + ', ' : ''}${hs}, ${version})`);
  return { code };
}
// ---- (L4, tools/bench/SPEC.md 37) groups: two to four page jobs, one a headset, posted together and tied here. Their members
// are the job records (r.group = { id, k, n, role, name, label }); their sync points and room in memory (BG), rebuilt empty
// after a restart. A sync point holds every member's long poll until all have come (done), until one cannot come any more
// (failed: a member's job ended other than done, which breaks the group, or one sent no word for LOST_MS) or until sec
// seconds have passed since the first came (failed). The group's room is the sync point 'room': made once, as all have come,
// its code in the answers to that sync point only (never in a job record, a log line but the 'created' one, or a listing)
const BG = new Map();
const gName = r => (r.group && r.group.name) || r.hs || 'member ' + (r.group ? r.group.k + 1 : '?');
const gEnded = r => `${gName(r)} ended ${r.lost ? 'lost' : r.state}${r.why && r.why !== r.state ? ': ' + String(r.why).slice(0, 160) : ''}`;
async function groupOf(gid) {
  const recs = (await BENCH.list()).filter(r => r.group && r.group.id === gid).sort((a, b) => a.group.k - b.group.k);
  if (!recs.length) { BG.delete(gid); return null; }
  let G = BG.get(gid);
  if (!G) { G = { id: gid, syncs: new Map(), room: null, seen: new Map() }; BG.set(gid, G); }
  G.recs = recs;
  return G;
}
// why the group cannot go on: the first member to end other than done (failed, lost, cancelled, expired), or ''; a running
// member the cloud cancelled counts at once (its page learns it only at its next progress, up to 10 s later)
const gBroken = G => {
  const r = G.recs.filter(x => (ENDED.has(x.state) && x.state !== 'done') || (x.state === 'running' && x.cancel)).sort((a, b) => (a.ended || 9e15) - (b.ended || 9e15))[0];
  return !r ? '' : r.state === 'running' ? gName(r) + ' was cancelled' : gEnded(r);
};
// why a member that has not come to a sync point will not come: its job ended (done before it: a soft sync's time-out), or it
// sent no word for LOST_MS (its page posts progress every 10 s, and asks again every 20 s while it waits at a sync point)
function gGone(G, r, now) {
  if (ENDED.has(r.state)) return gEnded(r) + (r.state === 'done' ? ' before this sync point' : '');
  if (r.state === 'running' && now - Math.max(+r.taken || 0, (r.progress && +r.progress.at) || 0, G.seen.get(r.group.k) || 0) > BENCH_LOST_MS) return `${gName(r)} sent no word for ${BENCH_LOST_MS / 1000} s`;
  return '';
}
// a sync point settled when it can be: done, or failed with why (broken: by a member's end). The room's sync point makes the
// room as it is done: every member's format the same, the codes any member holds avoided
function gSettle(G, S, now) {
  if (S.done || S.failed) return false;
  const brk = gBroken(G), missing = G.recs.filter(r => !S.arr.has(r.group.k));
  if (brk) { S.failed = 'the group broke: ' + brk; S.broken = true; }
  else if (!missing.length) {
    if (S.name === 'room' && !G.room) {
      const vs = [...new Set([...S.arr.values()].map(a => a.version))];
      if (vs.length > 1) S.failed = 'the members run different formats: ' + G.recs.map(r => gName(r) + ' ' + S.arr.get(r.group.k).version).join(', ');
      else {
        const act = G.recs.find(r => r.group.role === 'act') || G.recs[0], m = benchRoomNew(vs[0], [...S.arr.values()].flatMap(a => a.avoid || []), act.hs, G.id);
        if (m.error) S.failed = 'no bench room for the group: ' + m.error; else G.room = { code: m.code, version: vs[0] };
      }
    }
    if (!S.failed) S.done = now;
  } else {
    const gone = missing.map(r => gGone(G, r, now)).filter(Boolean);
    if (gone.length) S.failed = gone.join('; ');
    else if (now > S.deadline) S.failed = `${missing.map(r => gName(r) + (r.state === 'queued' ? ' (not taken yet)' : '')).join(', ')} did not come within ${S.sec} s`;
  }
  if (!S.done && !S.failed) return false;
  log(`bench group ${G.id} sync ${S.i} ${S.done ? 'done' : 'failed'} ${now - S.first}`);
  return true;
}
// a sync point's answer: each member with its arrival (ms after the first) and its look; never the room's code (added by the
// caller to the room's done answer for the asking member alone)
function gAnswer(G, S) {
  const mem = G.recs.map(r => { const a = S.arr.get(r.group.k); return Object.assign({ k: r.group.k, hs: r.hs, name: r.group.name || '', role: r.group.role }, a ? { ms: a.at - S.first, look: a.look || null } : { missing: true, state: r.state }); });
  if (S.failed) return { state: 'failed', name: S.name, why: S.failed, broken: !!S.broken, members: mem };
  if (S.done) return { state: 'done', name: S.name, n: G.recs.length, ms: S.done - S.first, members: mem };
  const miss = G.recs.filter(r => !S.arr.has(r.group.k));
  return { state: 'wait', name: S.name, have: S.arr.size, of: G.recs.length, missing: miss.map(gName), left: Math.max(0, Math.round((S.deadline - Date.now()) / 1000)) };
}
// a group as GET /api/bench/groups/<gid> lists it: its members' jobs and states, its sync points so far, whether its room was made
function gView(G) {
  const r0 = G.recs[0];
  return { id: G.id, label: (r0.group && r0.group.label) || r0.label, at: Math.min(...G.recs.map(r => r.at)), n: G.recs.length, broken: gBroken(G), room: !!G.room, roomAlive: !!(G.room && rooms.has(G.room.code)),
    members: G.recs.map(r => ({ k: r.group.k, id: r.id, hs: r.hs, name: r.group.name || '', role: r.group.role, state: r.state, why: r.why || '', step: r.progress ? r.progress.step : -1, of: r.steps.length, ended: r.ended || 0, ...(r.lost ? { lost: true } : {}) })),
    syncs: [...G.syncs.values()].map(S => ({ name: S.name, state: S.done ? 'done' : S.failed ? 'failed' : 'wait', have: S.arr.size, of: G.recs.length, ms: (S.done || 0) && S.done - S.first, why: S.failed || '', broken: !!S.broken })) };
}
async function benchGroups(req, res, url, no) {
  const m = /^\/api\/bench\/groups(?:\/([^/]+)(?:\/(sync|room|cancel))?)?$/.exec(url.pathname);
  if (!m) return no(404, 'no such endpoint');
  const [, gid, sub] = m, q = url.searchParams, now = Date.now();
  if (!gid) {
    if (req.method === 'GET') {
      const by = new Map();
      for (const r of await BENCH.list()) if (r.group) { const g = by.get(r.group.id) || { id: r.group.id, label: r.group.label || r.label, at: r.at, n: r.group.n, states: [] }; g.at = Math.min(g.at, r.at); g.states[r.group.k] = r.state; by.set(r.group.id, g); }
      const lim = Math.max(1, Math.min(200, +q.get('limit') || 20));
      return json(res, 200, { groups: [...by.values()].sort((a, b) => b.at - a.at).slice(0, lim) }, noStore);
    }
    if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'GET, POST' });
    const b = await benchJson(req, res, MAX_JOB * GROUP_MAX, 'a group');
    if (b === undefined) return;
    if (!BENCH_SCRIPTS && b && Array.isArray(b.members) && b.members.some(x => x && x.job && Array.isArray(x.job.steps) && x.job.steps.some(s => s && s.cmd === 'script'))) return json(res, 403, { error: 'this relay runs no scripts: a script step needs a relay started with --bench-scripts' });
    const g = parseGroup(b);
    if (g.error) return json(res, 400, { error: g.error });
    const n = g.group.members.length;
    const out = await benchOne(async () => {
      const pr = benchPrune(await BENCH.list(), now, n);
      await benchDrop(pr.ids);
      const all = await BENCH.list();
      if (all.length + n > MAX_JOBS) return [507, { error: `at most ${MAX_JOBS} jobs are kept, and too few have ended for ${n} more: cancel some (tools/bench/bench.mjs cancel)` }];
      if (all.filter(x => x.state === 'queued').length + n > MAX_QUEUED) return [429, { error: `at most ${MAX_QUEUED} jobs wait at once` }];
      let id = 'g' + newId(now);
      for (let i = 0; i < 5 && (BG.has(id) || all.some(r => r.group && r.group.id === id)); i++) id = 'g' + newId(now);
      const ids = [];
      for (const [k, mm] of g.group.members.entries()) {
        let nid = newId(now);
        for (let i = 0; i < 20 && (ids.includes(nid) || await BENCH.get(nid)); i++) nid = newId(now);
        const at = BH.lastAt = Math.max(now, (BH.lastAt || 0) + 1), asked = mm.job.why;
        const rec = Object.assign(mm.job, { id: nid, state: 'queued', why: '', at, taken: 0, ended: 0, progress: null, result: null, pics: [], devshots: [], group: { id, k, n, role: mm.role, name: mm.name, label: g.group.label } });
        rec.asked = asked; rec.why = '';
        await BENCH.add(rec);
        ids.push(nid);
      }
      BG.set(id, { id, syncs: new Map(), room: null, seen: new Map() });
      log(`bench group ${id} queued ${n} jobs ${ids.join(' ')}`);
      return [201, { group: id, ids }];
    });
    if (out[0] === 201) benchWake();
    return json(res, out[0], out[1], out[0] === 201 ? noStore : undefined);
  }
  if (!BENCH_GID.test(gid)) return no(404, 'no such group');
  const G = await groupOf(gid);
  if (!G) return no(404, 'no such group');
  if (!sub) {
    if (req.method !== 'GET') return no(405, 'method not allowed', { Allow: 'GET' });
    return json(res, 200, gView(G), noStore);
  }
  if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'POST' });
  if (sub === 'cancel') {
    const states = [];
    for (const r of G.recs) {
      const u = await BENCH.update(r.id, x => { if (x.state === 'queued') { x.state = 'cancelled'; x.ended = Date.now(); x.why = 'cancelled'; } else if (x.state === 'running') x.cancel = true; else return false; });
      if (u && u.state === 'cancelled' && r.state === 'queued') log(`bench job ${r.id} cancelled ${Date.now() - r.at}`);
      states.push(u ? u.state : r.state);
    }
    benchWake();
    return json(res, 200, { ok: true, states }, noStore);
  }
  // sync and room: a member's arrival, then its long poll until the sync point settles or wait seconds pass (state wait: it
  // asks again). The room's only from a host that is not the main site's, as POST /api/bench/rooms
  if (sub === 'room') {
    const hosts = [req.headers.host, ...String(req.headers['x-forwarded-host'] || '').split(','), req.headers.origin].filter(Boolean).map(bareHost);
    if (hosts.some(h => MAIN_HOSTS.includes(h))) return no(403, 'never on the main site\'s relay: a bench room is for the test place only');
  }
  const b = await benchJson(req, res, MAX_LOOK + 4096, sub === 'room' ? 'a group room\'s asking' : 'a sync');
  if (b === undefined) return;
  const a = parseArrive(b, sub === 'room');
  if (a.error) return json(res, 400, { error: a.error });
  const me = G.recs.find(r => r.id === a.job);
  if (!me || me.hs !== a.hs) return json(res, 409, { error: 'not a member of this group on that headset' });
  if (me.state !== 'running') return json(res, 409, { error: `the job is ${me.state}` });
  const k = me.group.k, si = me.steps.filter(s => s.cmd === 'group' && (s.do === 'room' || s.do === 'sync')).findIndex(s => (sub === 'room' ? s.do === 'room' : s.do === 'sync' && s.name === a.name));
  if (si < 0) return json(res, 400, { error: sub === 'room' ? 'this job holds no group room' : 'name: not a sync point of this job' });
  G.seen.set(k, now);
  let S = G.syncs.get(a.name);
  if (!S) { S = { name: a.name, i: si, first: now, sec: a.sec, deadline: now + a.sec * 1000, arr: new Map(), done: 0, failed: '', broken: false }; G.syncs.set(a.name, S); }
  if (!S.arr.has(k) && !S.done && !S.failed) { S.arr.set(k, { at: now, look: a.look || null, version: a.version || '', avoid: a.avoid || [] }); benchWake(); }
  // (the members' records are read again only after a wake: every change of a job's state wakes the waiters (benchWake), and a
  // pass by the 2 s timer looks only at the time, a silent member's LOST_MS and the deadline)
  let gone = false, wake = null, timer = null, woke = false;
  req.on('close', () => { gone = true; if (wake) wake(); });
  const held = BH.polls < MAX_POLLS, until = now + (held ? a.wait * 1000 : 0);
  if (held) BH.polls++;
  try {
    for (;;) {
      if (woke && !(await groupOf(gid))) break;
      woke = false;
      if (gSettle(G, S, Date.now())) benchWake();
      if (S.done || S.failed || gone || Date.now() >= until) break;
      await new Promise(r => { wake = () => { woke = true; r(); }; BH.waiters.add(wake); timer = setTimeout(r, Math.max(50, Math.min(until - Date.now(), S.deadline + 50 - Date.now(), 2000))); });
      BH.waiters.delete(wake); clearTimeout(timer); wake = null;
      G.seen.set(k, Date.now());
    }
  } finally { if (held) BH.polls--; }
  if (gone) return;
  const ans = gAnswer(G, S);
  if (sub === 'room' && S.done && G.room) Object.assign(ans, { code: G.room.code, version: G.room.version, bench: true, expire: OPT['bench-expire'], life: OPT['bench-life'] });
  return json(res, 200, ans, noStore);
}
// ---- the helper's output straight to the relay (tools/bench/SPEC.md 40; the owner, 9 December 2026). Log lines: a job's id,
// a step's index, a part's name and its bytes, a count of rows; never a row's cells, a name or a trace's text
// (40.1) a system trace's raw text or its names file, gzip-compressed, beside the adb job's systrace step that made it: posted
// by the helper while that job runs, read by the cloud (bench.mjs systrace-raw). Kept apart from the jobs' bytes: at most
// SYSRAW_ALL in all, the oldest going first, and KEEP_SYSRAW (the sweep's sysrawDrop). The path's id, step and part are each
// checked before anything is read: the id a job's (NOTE_ID) that the relay holds, the step that job's own systrace step, the
// part raw or names; the file's name is the relay's own (sysrawName), never the request's. The body is unpacked once and counted
// before it is kept (gzipCheck: whole, and at most MAX_SYSTEXT or MAX_SYSNAMESTEXT of text). A relay that keeps no notes holds
// them in memory, SYSRAW_MEM in all (BENCH_SYSRAW_ALL, in bytes, lowers the total: only the tests set it). The record names a
// file before it is written and after it is deleted (a put that fails takes its entry back), so no file is ever kept that no
// record counts
const SYSRAW_CAP = Math.min(NOTES ? SYSRAW_ALL : SYSRAW_MEM, +process.env.BENCH_SYSRAW_ALL > 0 ? +process.env.BENCH_SYSRAW_ALL : Infinity);
async function sysrawDrop(list) {
  for (const e of list) {
    await BENCH.dropFile(e.id, sysrawName(e.i, e.part));
    await BENCH.update(e.id, x => { if (!Array.isArray(x.sysraw)) return false; x.sysraw = x.sysraw.filter(y => !(y.i === e.i && y.part === e.part)); });
    log(`bench job ${e.id} systrace ${e.i} ${e.part} deleted (old)`);
  }
}
async function benchSysraw(req, res, m, no) {
  const [, id, si, part] = m, i = +si;
  try {
    if (!NOTE_ID.test(id)) return no(404, 'no such job');
    const rec = await BENCH.get(id);
    if (!rec) return no(404, 'no such job');
    if (rec.to !== 'adb' || !Array.isArray(rec.steps) || !(i < rec.steps.length) || !rec.steps[i] || rec.steps[i].cmd !== 'systrace') return no(404, 'not a system trace step of this job');
    const name = sysrawName(i, part);
    if (req.method === 'GET') {
      // (past its 7 days it is no longer read, though the sweep, once a minute, may not have deleted it yet)
      const e = (Array.isArray(rec.sysraw) ? rec.sysraw : []).find(x => x.i === i && x.part === part && Date.now() - (+x.at || 0) <= KEEP_SYSRAW), buf = e ? await BENCH.getFile(id, name) : null;
      if (!buf) return no(404, `no raw trace ${part === 'names' ? 'names file ' : ''}of that step here (the helper sends it as the step ends; kept ${KEEP_SYSRAW / 86400000} days)`);
      return sendBytes(req, res, Buffer.from(buf), 'application/gzip');
    }
    if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'GET, POST' });
    const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    if (type !== 'application/gzip') return no(415, 'a raw trace is application/gzip');
    if (rec.state !== 'running') return no(409, `the job is ${rec.state}, not running`);
    const max = part === 'raw' ? MAX_SYSRAW : MAX_SYSNAMES;
    const buf = await binBody(req, res, max, `a raw trace's ${part === 'raw' ? 'text' : 'names file'} is at most ${max >> 20} MB compressed`);
    if (buf === null) return;
    if (!isGzip(buf)) return json(res, 400, { error: 'the body is not gzip' });
    if (buf.length > SYSRAW_CAP) return json(res, 413, { error: `this relay keeps at most ${SYSRAW_CAP >= 1 << 20 ? Math.floor(SYSRAW_CAP / 1048576) + ' MB' : Math.ceil(SYSRAW_CAP / 1024) + ' KB'} of raw traces in all${NOTES ? '' : ' (in memory: it keeps no notes)'}` });
    const chk = await gzipCheck(buf, part === 'raw' ? MAX_SYSTEXT : MAX_SYSNAMESTEXT);
    if (chk.error) return json(res, chk.over ? 413 : 400, { error: `the raw trace's ${part === 'raw' ? 'text' : 'names file'}: ${chk.error}` });
    const kept = await benchOne(async () => {
      if (!(await BENCH.get(id))) return false;   // (deleted while the body came: nothing written)
      await sysrawDrop(sysrawPrune(await BENCH.list(), Date.now(), buf.length, { id, i, part }, SYSRAW_CAP));
      // (the entry first, then the file: a put that fails deletes what it may have left and takes the entry back; one that cannot is
      // left to the sweep, which deletes the file by its entry)
      const put = (x, e) => { const L = Array.isArray(x.sysraw) ? x.sysraw : (x.sysraw = []), k = L.findIndex(y => y.i === i && y.part === part); if (!e) { if (k < 0) return false; L.splice(k, 1); } else if (k >= 0) L[k] = e; else L.push(e); };
      if (!(await BENCH.update(id, x => put(x, { i, part, bytes: buf.length, at: Date.now() })))) return false;
      try { await BENCH.putFile(id, name, buf); }
      catch (err) {
        try { await BENCH.dropFile(id, name); await BENCH.update(id, x => put(x, null)); } catch { /* the sweep deletes it by its entry */ }
        throw err;
      }
      return true;
    });
    if (!kept) return no(404, 'no such job');
    log(`bench job ${id} systrace ${i} ${part} ${buf.length}`);
    return json(res, 200, { ok: true, bytes: buf.length, days: KEEP_SYSRAW / 86400000 }, noStore);
  } catch (err) {
    log('bench: storage error (' + (err instanceof R2Error ? storeSays(err) : err.code || err.message) + ')');
    if (!res.headersSent) json(res, err instanceof R2Error ? 502 : 500, { error: err instanceof R2Error ? storeSays(err) : 'cannot read or write the bench\'s raw traces' });
  }
}
// (40.2) preflight's last row of each headset: GET lists them (newest first), POST { rows } puts each in, as fleet preflight on
// the owner's computer or a helper's preflight step sends them (parsePreflight: numbers, true or false and fixed words; the
// Wi-Fi's signal, never its name). One file beside the jobs (preflight/last.json), read once
let PF_KEPT = null;
async function pfKept() {
  if (PF_KEPT) return PF_KEPT;
  let k = {};
  try { const b = await BENCH.getFile(PREFLIGHT_ID, PREFLIGHT_FILE); if (b) k = JSON.parse(String(b)); } catch { k = {}; }
  return (PF_KEPT = mergePreflight(k, [], Date.now()));
}
async function benchPreflight(req, res, no) {
  try {
    if (req.method === 'GET') return json(res, 200, { now: Date.now(), rows: Object.values(mergePreflight(await pfKept(), [], Date.now())) }, noStore);
    if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'GET, POST' });
    const b = await benchJson(req, res, MAX_PREFLIGHT, 'preflight\'s table');
    if (b === undefined) return;
    const u = parsePreflight(b, Date.now());
    if (u.error) return json(res, 400, { error: u.error });
    const n = await benchOne(async () => {
      const k = mergePreflight(await pfKept(), u.rows, Date.now());
      await BENCH.putFile(PREFLIGHT_ID, PREFLIGHT_FILE, Buffer.from(JSON.stringify(k)));
      PF_KEPT = k;
      return Object.keys(k).length;
    });
    log(`bench preflight ${u.rows.length} row${u.rows.length === 1 ? '' : 's'}`);
    return json(res, 200, { ok: true, rows: u.rows.length, kept: n }, noStore);
  } catch (err) {
    log('bench: storage error (' + (err instanceof R2Error ? storeSays(err) : err.code || err.message) + ')');
    if (!res.headersSent) json(res, err instanceof R2Error ? 502 : 500, { error: err instanceof R2Error ? storeSays(err) : 'cannot read or write preflight\'s table' });
  }
}
async function benchApi(req, res, url) {
  const no = (status, error, extra) => answerEarly(req, res, status, { error }, extra);
  if (!BENCH) return no(404, 'this relay has no bench');
  // (a bench with no password, on loopback only: a page of another origin is refused, so no web page the owner opens can
  // post jobs or read results with ACAO *; with a password a page needs it anyway)
  if (!TOKEN && req.headers.origin !== undefined && !originAllowed(req.headers.origin, req)) return no(403, 'origin not allowed: this bench has no password, so only its own pages may use it');
  if (url.pathname === '/api/bench/rooms') return benchRoomMake(req, res, no);
  if (url.pathname === '/api/bench/groups' || url.pathname.startsWith('/api/bench/groups/')) return benchGroups(req, res, url, no);
  // (SPEC 40: preflight's table, a system trace's raw text)
  if (url.pathname === '/api/bench/preflight') return benchPreflight(req, res, no);
  const sr = /^\/api\/bench\/jobs\/([^/]+)\/systrace\/(\d{1,3})\/(raw|names)$/.exec(url.pathname);
  if (sr) return benchSysraw(req, res, sr, no);
  const m = /^\/api\/bench(?:\/(hello|next|jobs)(?:\/([^/]+)(?:\/(progress|result|pic|adb|devshot|cancel|delete|back)(?:\/(\d{1,2}))?)?)?)?$/.exec(url.pathname);
  if (!m) return no(404, 'no such endpoint');
  const [, what, id, sub, nth] = m, q = url.searchParams, now = Date.now();
  try {
    if (!what) {
      if (req.method !== 'GET') return no(405, 'method not allowed', { Allow: 'GET' });
      const all = await BENCH.list(), heads = [];
      // (v238: a helper that has not read the page's id asks as 'adb'; with one headset listed it is that headset's helper,
      // said as such, so status does not show none while it takes jobs)
      const listed = [...BH.heads.values()].filter(h => now - h.seen <= 600000), helpers = [...BH.adb.values()].filter(a => now - a.seen <= 600000);
      // (v251: an anonymous helper of the page's own kind only, a phone page's a phone helper, a headset's a Quest's: a phone's
      // helper was shown beside a Quest; a desktop page none, any helper only for a page that names no device, an older one)
      const kindOf = h => { const d = h.report && h.report.device; return d === 'phone' || d === 'tablet' ? 'phone' : d === 'headset' ? 'quest' : d ? null : ''; };
      const anonFor = k => k === null ? null : helpers.filter(a => a.hs === 'adb' && (!k || a.kind === k)).sort((x, y) => y.seen - x.seen)[0] || null;
      for (const h of listed) {
        const own = helpers.filter(a => a.hs === h.hs).sort((x, y) => y.seen - x.seen)[0], a = own || (listed.length === 1 ? anonFor(kindOf(h)) : null);
        heads.push({ hs: h.hs, seen: h.seen, ago: Math.round((now - h.seen) / 1000), phase: h.phase, why: h.why, xr: h.xr, job: h.job, adb: a ? Object.assign({ seen: a.seen, ago: Math.round((now - a.seen) / 1000), kind: a.kind }, a.name ? { name: a.name } : {}, a.care ? { care: a.care } : {}, own ? {} : { as: 'adb' }) : null, report: h.report });
      }
      const helper = helpers.map(a => Object.assign({ hs: a.hs, kind: a.kind, seen: a.seen, ago: Math.round((now - a.seen) / 1000) }, a.name ? { name: a.name } : {}, a.care ? { care: a.care } : {}));
      // (v296, SPEC 33: the crowds playing now, by their headset, never a room's code; the relay's CPU so far (user and system
      // ms since it started, its memory), read twice for a stretch's share)
      const cpu = process.cpuUsage(), crowds = [...rooms.values()].filter(r => r.crowd).map(r => { const c = r.crowd; return { hs: r.bench ? r.bench.hs : '', n: c.cfg.n, layout: c.cfg.layout, mine: c.cfg.mine, walk: c.cfg.walk, here: c.cfg.here, sec: Math.round((now - c.t0) / 1000), left: Math.max(0, Math.round((c.until - now) / 1000)), frames: c.tot.frames + c.s.frames, skipped: c.tot.skipped + c.s.skipped }; });
      return json(res, 200, { now, headsets: heads.sort((a, b) => b.seen - a.seen), adb: helper, queued: all.filter(r => r.state === 'queued').length, running: all.filter(r => r.state === 'running').length, scripts: BENCH_SCRIPTS, rooms: benchLive(),
        crowds, cpu: { ms: Math.round((cpu.user + cpu.system) / 1000), up: Math.round(process.uptime() * 1000), rss: Math.round(process.memoryUsage().rss / 1048576) } }, noStore);
    }
    if (what === 'hello') {
      if (id) return no(404, 'no such endpoint');
      if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'POST' });
      const b = await benchJson(req, res, MAX_HELLO, 'a hello');
      if (b === undefined) return;
      const r = parseHello(b);
      if (r.error) return json(res, 400, { error: r.error });
      const R = r.report;
      benchSeen(r.hs, { report: R, phase: typeof R.phase === 'string' ? R.phase.slice(0, 20) : '', why: typeof R.why === 'string' ? R.why.slice(0, 80) : '', xr: R.xr === 'ar' || R.xr === 'vr' ? R.xr : '' });
      return json(res, 200, { ok: true, now }, noStore);
    }
    if (what === 'next') {
      if (id) return no(404, 'no such endpoint');
      if (req.method !== 'GET') return no(405, 'method not allowed', { Allow: 'GET' });
      const role = q.get('role') === 'adb' ? 'adb' : 'page', xr = /^(vr|ar)$/.test(q.get('xr') || '') ? q.get('xr') : '';
      // (SPEC 34.3: when the asking page was loaded, ms on the headset's clock; 0 from a page that names none)
      const boot = role === 'page' && /^\d{1,15}$/.test(q.get('boot') || '') ? +q.get('boot') : 0;
      // (the adb helper asks as 'adb' until it has read the page's id: it takes the jobs for no headset in particular,
      // an open for a headset with no page of the site among them)
      const hs = role === 'adb' && !q.get('hs') ? 'adb' : q.get('hs') || '';
      if (!BENCH_HS.test(hs) && !(role === 'adb' && hs === 'adb')) return json(res, 400, { error: 'hs: the headset\'s id (eight letters and digits)' + (role === 'adb' ? ', or adb' : '') });
      // (SPEC 26.3: the helper's device, quest or phone; none is quest, an older helper)
      const kind = role === 'adb' ? q.get('kind') || 'quest' : '';
      if (role === 'adb' && !BENCH_KINDS.includes(kind)) return json(res, 400, { error: 'kind: quest or phone' });
      // (L3, SPEC 36.4: a named helper's name, listed beside it; none from an older one)
      const hname = role === 'adb' ? q.get('name') || '' : '';
      if (hname && !BENCH_NAME.test(hname)) return json(res, 400, { error: 'name: the helper\'s name for its headset (a letter, then up to 15 letters, digits or -)' });
      // (SPEC 22.2: every answer to a page carries the overlay, with its token, while --bench-overlay is on; an empty one is
      // then 200 { job: null, ov } instead of 204, which can carry nothing)
      const ov = role === 'page' && !!OVERLAY;
      // (at most MAX_POLLS held at once: one more is answered after a single look)
      const held = BH.polls < MAX_POLLS;
      const wait = held ? Math.max(0, Math.min(25, +q.get('wait') || 0)) * 1000 : 0, ask = { hs, role, xr, kind };
      if (role === 'adb') benchHelper(hs, kind, now, hname, benchCare(q)); else benchSeen(hs, { xr });
      // (a running job of this headset's that was cancelled ends as it asks again; SPEC 34.3: one it no longer runs is lost,
      // failed at once, so nobody waits for it until its limit and a minute)
      if (role === 'page') for (const r of await BENCH.list()) {
        if (r.state === 'running' && r.hs === hs && r.cancel && r.to === 'page') await BENCH.update(r.id, x => { if (x.state !== 'running') return false; x.state = 'cancelled'; x.ended = Date.now(); x.why = x.why || 'cancelled'; });
        else if (r.hs === hs && benchLost(r, boot, now)) {
          const u = await BENCH.update(r.id, x => { if (x.hs !== hs || !benchLost(x, boot, Date.now())) return false; x.state = 'failed'; x.lost = true; x.ended = Date.now(); x.why = BENCH_LOST_WHY; });
          if (u && u.lost && u.state === 'failed') { log(`bench job ${r.id} lost ${u.ended - u.at}`); const h = BH.heads.get(hs); if (h && h.job === r.id) h.job = ''; benchWake(); }
        }
      }
      let gone = false, wake = null, timer = null;
      req.on('close', () => { gone = true; if (wake) wake(); });
      const until = now + wait;
      if (wait) BH.polls++;
      try { for (;;) {
        const queue = (await BENCH.list()).filter(r => benchFits(r, ask)).sort(benchOrder);   // (the cloud's first, then first in, first out: v240)
        for (const c of queue) {
          // (L4, SPEC 37.2: a group's member is never begun once its group broke: cancelled, saying why)
          if (c.group) {
            const GR = await groupOf(c.group.id), why = GR ? gBroken(GR) : '';
            if (why) { const u = await BENCH.update(c.id, x => { if (x.state !== 'queued') return false; x.state = 'cancelled'; x.ended = Date.now(); x.why = 'not begun: ' + why.slice(0, 200); }); if (u && u.state === 'cancelled') log(`bench job ${c.id} cancelled ${Date.now() - c.at}`); continue; }
          }
          const r = await BENCH.update(c.id, x => { if (!benchFits(x, ask)) return false; x.own = !!x.hs; x.state = 'running'; x.hs = hs; x.taken = Date.now(); x.boot = boot; });   // (own: asked for this headset, kept as it is handed back; boot: the page's, SPEC 34.3)
          if (r && r.state === 'running' && r.hs === hs && r.taken >= now) {
            if (gone) { await BENCH.update(r.id, x => { x.state = 'queued'; x.taken = 0; if (!c.hs) x.hs = ''; }); benchWake(); return; }   // (the asker went meanwhile: back in the queue)
            log(`bench job ${r.id} taken by ${role === 'adb' ? (hs === 'adb' ? 'the adb helper' : 'the adb helper of ' + hs) + (hname ? ' named ' + hname : '') + (kind === 'phone' ? ' (phone)' : '') : hs}`);
            if (role === 'page') { const h = BH.heads.get(hs); if (h) h.job = r.id; }
            return json(res, 200, { job: r, ...(ov ? { ov: OVERLAY.next() } : {}) }, noStore);
          }
        }
        if (gone) return;
        const left = until - Date.now();
        if (left <= 0) {
          // (jobs queued for this headset that wait for a headset session: said, so a page without one shows Enter AR)
          const waiting = role === 'page' ? (await BENCH.list()).filter(r => r.state === 'queued' && r.to === 'page' && (!r.hs || r.hs === hs) && !benchFits(r, ask)).length : 0;
          if (ov) return json(res, 200, { job: null, waiting, ov: OVERLAY.next() }, { ...noStore, 'X-Bench-Waiting': String(waiting), 'Access-Control-Expose-Headers': 'X-Bench-Waiting' });
          res.writeHead(204, { 'Cache-Control': 'no-store', 'X-Bench-Waiting': String(waiting), 'Access-Control-Expose-Headers': 'X-Bench-Waiting' });
          return res.end();
        }
        await new Promise(r => { wake = r; BH.waiters.add(r); timer = setTimeout(r, Math.min(left, 5000)); });
        BH.waiters.delete(wake); clearTimeout(timer); wake = null;
        if (role === 'adb') benchHelper(hs, kind, Date.now(), hname); else { const h = BH.heads.get(hs); if (h) h.seen = Date.now(); }
      } } finally { if (wait) BH.polls--; }
    }
    // jobs
    if (!id) {
      if (req.method === 'GET') {
        const want = (q.get('state') || '').split(',').filter(s => s), lim = Math.max(1, Math.min(1000, +q.get('limit') || 50));
        const grp = q.get('group') || '';   // (L4, SPEC 37: a group's members only)
        const rows = (await BENCH.list()).filter(r => (!want.length || want.includes(r.state) || (want.includes('ended') && ENDED.has(r.state))) && (!grp || (r.group && r.group.id === grp)));
        return json(res, 200, { jobs: rows.slice(0, lim).map(benchSummary) }, noStore);
      }
      if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'GET, POST' });
      const b = await benchJson(req, res, MAX_JOB, 'a job');
      if (b === undefined) return;
      // (a script step: only with --bench-scripts; never in an automatic plan, which parseJob refuses)
      if (!BENCH_SCRIPTS && b && Array.isArray(b.steps) && b.steps.some(s => s && s.cmd === 'script')) return json(res, 403, { error: 'this relay runs no scripts: a script step needs a relay started with --bench-scripts' });
      const r = parseJob(b);
      if (r.error) return json(res, 400, { error: r.error });
      // (room made by deleting the oldest ended jobs; 507 only when every kept job is still queued or running. One post at a
      // time from the prune to the add: two at once freed the same one place, and the second found the store full, 7 December 2026)
      const out = await benchOne(async () => {
        // (HO, SPEC 41.3: an overview job is refused while a job runs on its headset (the page's or the helper's: one taken
        // for that hs), while another overview job of that headset waits or runs, and within OVERVIEW_GAP of the last one asked
        // for it; queued jobs of the cloud's or the headset's own plan do not block it, it goes first)
        if (r.job.from === 'overview') {
          const all0 = await BENCH.list(), hs = r.job.hs;
          // (a headset nobody has heard from in ten minutes is refused at once, not left to wait out its minute: a page job needs
          // its page listed, a helper's step a helper that asks with that page's id)
          const fresh = x => x && now - x.seen <= 600000;
          if (r.job.to === 'adb' ? ![...BH.adb.values()].some(a => a.hs === hs && fresh(a)) : !fresh(BH.heads.get(hs)))
            return [404, { error: `no ${r.job.to === 'adb' ? 'adb helper' : 'bench page'} with the id ${hs} has asked in the last ten minutes` }];
          const run = all0.find(x => x.state === 'running' && x.hs === hs && x.from !== 'overview');
          if (run) return [409, { error: `a job runs on this headset (${run.id}, ${String(run.label || '').slice(0, 60)}): try again when it has ended`, job: run.id }];
          const mine = all0.find(x => (x.state === 'queued' || x.state === 'running') && x.hs === hs && x.from === 'overview');
          if (mine) return [409, { error: `an overview job for this headset is still ${mine.state} (${mine.id}): one at a time`, job: mine.id }];
          const last = BH.ovAt.get(hs) || 0;
          if (now - last < OVERVIEW_GAP) return [429, { error: `at most one overview job every ${OVERVIEW_GAP / 1000} s for a headset: try again in ${Math.ceil((OVERVIEW_GAP - (now - last)) / 1000)} s` }, { 'Retry-After': String(Math.ceil((OVERVIEW_GAP - (now - last)) / 1000)) }];
        }
        const pr = benchPrune(await BENCH.list(), now, 1);
        await benchDrop(pr.ids);
        const all = await BENCH.list();
        if (all.length >= MAX_JOBS) return [507, { error: `at most ${MAX_JOBS} jobs are kept, and none has ended: cancel some (tools/bench/bench.mjs cancel)` }];
        if (all.filter(x => x.state === 'queued').length >= MAX_QUEUED) return [429, { error: `at most ${MAX_QUEUED} jobs wait at once` }];
        let nid = newId(now);
        for (let i = 0; i < 5 && await BENCH.get(nid); i++) nid = newId(now);
        // (adb: the job's true or false, whether the helper should attach its lines, until they come and take its place)
        // (at: the ms it was asked, one later than the last when two come in the same ms: the queue's order, v240)
        const at = BH.lastAt = Math.max(now, (BH.lastAt || 0) + 1), asked = r.job.why;
        const rec = Object.assign(r.job, { id: nid, state: 'queued', why: '', at, taken: 0, ended: 0, progress: null, result: null, pics: [], devshots: [] });
        rec.asked = asked; rec.why = '';   // (the job's own why, an automatic plan's reason, kept apart from the state's; v240: read before the
        // record took the state's empty why, which until then left asked empty)
        await BENCH.add(rec);
        // (deleted first, so the Map's order is the order of the last ask and the one dropped is the longest ago)
        if (rec.from === 'overview') { BH.ovAt.delete(rec.hs); BH.ovAt.set(rec.hs, now); if (BH.ovAt.size > MAX_HEADS * 4) BH.ovAt.delete(BH.ovAt.keys().next().value); }
        log(`bench job ${nid} queued ${rec.steps.length} steps${rec.from === 'overview' ? ' (overview)' : ''}`);
        return [201, { id: nid }];
      });
      if (out[0] === 201) benchWake();
      return json(res, out[0], out[1], out[0] === 201 ? noStore : { ...noStore, ...(out[2] || {}) });
    }
    if (!NOTE_ID.test(id)) return no(404, 'no such job');
    const rec = await BENCH.get(id);
    if (!rec) return no(404, 'no such job');
    if (!sub) {
      if (req.method !== 'GET') return no(405, 'method not allowed', { Allow: 'GET' });
      return json(res, 200, rec, noStore);
    }
    if ((sub === 'pic' || sub === 'devshot') && req.method === 'GET') {
      const n = +nth, list = sub === 'pic' ? rec.pics : rec.devshots, e = list.find(x => x.n === n);
      if (!e) return no(404, 'no such picture');
      const buf = await BENCH.getFile(id, sub === 'pic' ? picName(n) : devshotName(n, e.type));
      if (!buf) return no(404, 'no such picture');
      return sendBytes(req, res, Buffer.from(buf), sub === 'pic' ? 'image/jpeg' : e.type);
    }
    if (nth) return no(404, 'no such endpoint');
    if (req.method !== 'POST') return no(405, 'method not allowed', { Allow: 'POST' });
    if (sub === 'cancel') {
      const r = await BENCH.update(id, x => { if (x.state === 'queued') { x.state = 'cancelled'; x.ended = Date.now(); x.why = 'cancelled'; } else if (x.state === 'running') x.cancel = true; else return false; });
      if (r.state === 'cancelled') log(`bench job ${id} cancelled ${Date.now() - r.at}`);
      benchWake();
      return json(res, 200, { ok: true, state: r.state, cancel: !!r.cancel }, noStore);
    }
    // (v240) a page hands back a job it has just taken and not begun (no progress yet): it must reload first, its shell
    // being older than the one the site serves; the job is queued again, for any headset unless it was asked for this one
    if (sub === 'back') {
      const b = await benchJson(req, res, MAX_PROGRESS, 'a hand-back');
      if (b === undefined) return;
      const hs = b && typeof b.hs === 'string' && BENCH_HS.test(b.hs) ? b.hs : '';
      // (SPEC 34.3: one taken for lost meanwhile too, a newer loop of the same page having asked before the older one's
      // hand-back came: queued again, its loss taken back)
      let was = false;
      const r = await BENCH.update(id, x => { if (!(x.state === 'running' || (x.state === 'failed' && x.lost)) || !hs || x.hs !== hs || x.to !== 'page' || x.progress) return false; was = !!x.lost; x.state = 'queued'; x.taken = 0; if (!x.own) x.hs = ''; if (was) { delete x.lost; x.ended = 0; x.why = ''; } });
      if (!r || r.state !== 'queued') return json(res, 409, { error: 'the job is not running for that headset, or it has begun' });
      log(`bench job ${id} handed back by ${hs}${was ? ' (its loss taken back)' : ''}`);
      benchWake();
      return json(res, 200, { ok: true }, noStore);
    }
    if (sub === 'delete') {
      await BENCH.del(id);
      return json(res, 200, { ok: true }, noStore);
    }
    if (sub === 'progress') {
      const b = await benchJson(req, res, MAX_PROGRESS, 'a progress');
      if (b === undefined) return;
      const u = parseProgress(b);
      if (u.error) return json(res, 400, { error: u.error });
      if (rec.state !== 'running' || (rec.to === 'page' && rec.hs !== u.hs)) return json(res, 200, { ok: false, cancel: rec.state === 'cancelled', state: rec.state }, noStore);
      const r = await BENCH.update(id, x => { x.progress = { step: u.step, of: u.of, note: u.note, at: Date.now() }; });
      if (rec.to === 'page') benchSeen(u.hs, { job: id });
      // (L4, SPEC 37.2: a member with a sync point still ahead stops once its group broke: it would wait there for nobody)
      let stop = '';
      if (r.group) { const GR = await groupOf(r.group.id), why = GR ? gBroken(GR) : ''; if (why && r.steps.some((s, i) => i >= u.step && s.cmd === 'group' && (s.do === 'sync' || s.do === 'room'))) stop = 'the group broke: ' + why; }
      return json(res, 200, { ok: true, cancel: !!r.cancel, ...(stop ? { stop } : {}) }, noStore);
    }
    if (sub === 'result') {
      const b = await benchJson(req, res, MAX_RESULT, 'a result');
      if (b === undefined) return;
      const u = parseResult(b);
      if (u.error) return json(res, 400, { error: u.error });
      let late = false, was = false;
      const r = await BENCH.update(id, x => {
        // (SPEC 34.3: a job taken for lost whose page still ends it, its result here after all: the result stands, the loss is
        // taken back)
        if (!(x.state === 'running' || (x.state === 'failed' && x.lost)) || (x.to === 'page' && x.hs !== u.result.hs)) { late = true; return false; }
        was = !!x.lost; delete x.lost;
        x.result = u.result; x.ended = Date.now(); x.rb = JSON.stringify(u.result).length;
        x.state = x.cancel ? 'cancelled' : u.result.ok ? 'done' : 'failed';
        x.why = x.cancel ? 'cancelled' : u.result.why;
      });
      if (late) return json(res, 409, { error: `the job is ${r.state}, not running for ${u.result.hs}` });
      log(`bench job ${id} ${r.state} ${r.ended - r.at}${was ? ' (its loss taken back)' : ''}`);
      const h = BH.heads.get(u.result.hs);
      if (h && h.job === id) h.job = '';
      if (r.group) benchWake();   // (L4: its group's sync points learn a member's end at once)
      return json(res, 200, { ok: true }, noStore);
    }
    if (sub === 'adb') {
      const b = await benchJson(req, res, MAX_ADB, 'the helper\'s lines');
      if (b === undefined) return;
      const u = parseAdb(b);
      if (u.error) return json(res, 400, { error: u.error });
      await BENCH.update(id, x => { x.adb = u.adb; x.ab = JSON.stringify(u.adb).length; });
      return json(res, 200, { ok: true }, noStore);
    }
    // pic and devshot: a picture as the body (image/jpeg; a devshot image/png too), n in the query
    const pic = sub === 'pic', n = +q.get('n'), max = pic ? MAX_PICS : MAX_DEVSHOTS, type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    if (!(Number.isInteger(n) && n >= 1 && n <= max)) return no(400, `n: 1 to ${max}`);
    if (type !== 'image/jpeg' && !(type === 'image/png' && !pic)) return no(415, pic ? 'a picture is image/jpeg' : 'a device screenshot is image/png or image/jpeg');
    if (pic && rec.state !== 'running') return no(409, `the job is ${rec.state}, not running`);
    const buf = await binBody(req, res, pic ? MAX_PIC : MAX_DEVSHOT, `a picture is at most ${pic ? '1' : '4'} MB`);
    if (buf === null) return;
    if (!buf.length) return json(res, 400, { error: 'the picture is empty' });
    // (the jobs' bytes: the oldest ended jobs make room; 507 when the queued and running ones alone fill it)
    const pr = benchPrune(await BENCH.list(), Date.now(), 0, buf.length, id);
    await benchDrop(pr.ids);
    if (pr.bytes + buf.length > MAX_BYTES) return json(res, 507, { error: `the bench keeps at most ${MAX_BYTES >> 20} MB of jobs, and none that has ended is left to delete` });
    await BENCH.putFile(id, pic ? picName(n) : devshotName(n, type), buf);
    await BENCH.update(id, x => {
      const L = pic ? x.pics : x.devshots, e = { n, bytes: buf.length, ...(pic ? {} : { type }) };
      const i = L.findIndex(y => y.n === n);
      if (i >= 0) L[i] = e; else L.push(e);
      L.sort((a, b) => a.n - b.n);
    });
    return json(res, 200, { ok: true, n }, noStore);
  } catch (err) {
    log('bench: storage error (' + (err instanceof R2Error ? storeSays(err) : err.code || err.message) + ')');
    if (!res.headersSent) json(res, err instanceof R2Error ? 502 : 500, { error: err instanceof R2Error ? storeSays(err) : 'cannot read or write the bench\'s jobs' });
  }
}
// bytes as a note's file: its type, one byte range (the audio element asks for them), no-store, nosniff
function sendBytes(req, res, buf, type) {
  const head = { 'Content-Type': type, 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff', 'Access-Control-Expose-Headers': 'Content-Range, Accept-Ranges, Content-Length' };
  const r = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || '').trim());
  let status = 200, out = buf;
  if (r && (r[1] || r[2])) {
    const start = r[1] ? +r[1] : Math.max(0, buf.length - +r[2]), end = r[1] && r[2] ? Math.min(+r[2], buf.length - 1) : buf.length - 1;
    if (start >= buf.length || start > end || (!r[1] && +r[2] === 0)) { res.writeHead(416, { ...head, 'Content-Range': `bytes */${buf.length}`, 'Content-Length': 0 }); return res.end(); }
    status = 206; out = buf.subarray(start, end + 1);
    head['Content-Range'] = `bytes ${start}-${end}/${buf.length}`;
  }
  res.writeHead(status, { ...head, 'Content-Length': out.length });
  res.end(req.method === 'HEAD' ? undefined : out);
}

// GET /scenes/<name>/<path> with R2: the same checks as a folder's (above), then a redirect to the file's signed link: the
// browser downloads it from the bucket, with R2's own ranges, ETag and 304. Only a file the listing shows (or the scene's
// layout.json, as a folder serves it)
async function r2Send(req, res, segs) {
  const name = segs[0], rel = segs.slice(1).join('/');
  const find = s => (!s ? null : rel === LAYOUT ? (s.layout ? { at: s.layout.mtimeMs } : null) : s.files.find(f => f.path === rel));
  let f = find(await r2Scene(name));
  if (!f && Date.now() - RC.at > 1000) f = find(await r2Scene(name, true));
  if (!f) return plain(res, 404, 'Not found');
  res.writeHead(302, { Location: RX.getLink(okey(name, rel), { at: f.at }), 'Cache-Control': 'no-store', 'Content-Length': 0 });
  res.end();
}
// a layout saved into the bucket: the old one copied into .history/ first (unless the newest copy there is it already: a
// save that failed after copying, tried again, adds none), then layout.json put whole (an object lands whole: never half
// written), and only once that went in the oldest copies past 20 deleted (a save that keeps failing never costs history)
async function r2WriteLayout(name, text) {
  const key = okey(name, LAYOUT), old = await RX.stat(key);
  let kept = [];
  if (old) {
    kept = (await RX.listAll(okey(name, '.history/'))).keys.filter(o => /\/\.history\/layout-[^/]+\.json$/.test(o.key)).sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
    const last = kept[kept.length - 1];
    if (!last || last.etag !== old.etag || last.size !== old.size) {
      let h = okey(name, `.history/layout-${new Date().toISOString().replace(/:/g, '-')}.json`);
      if (h === RC.hist) { await new Promise(r => setTimeout(r, 2)); h = okey(name, `.history/layout-${new Date().toISOString().replace(/:/g, '-')}.json`); }
      RC.hist = h;
      await RX.copy(key, h);
      kept.push({ key: h });
    }
  }
  await RX.put(key, Buffer.from(text), { type: 'application/json' });
  r2Forget();
  if (kept.length > HISTORY) await RX.delMany(kept.slice(0, kept.length - HISTORY).map(o => o.key)).catch(err => log(`scenes: ${name}: the oldest layouts in .history/ stay for now (${err.message})`));
  const st = await RX.stat(key);
  return { at: st ? st.at : Date.now(), bytes: st ? st.size : Buffer.byteLength(text), sig: st ? sigR2(st) : '' };
}
// a scene made: a hidden marker object keeps it in the listing while it is empty (MARKER, a dot file: never listed)
async function r2Make(name) {
  const all = await r2All(true);
  if (all.length >= MAX_SCENES) return 'full';
  if (all.some(x => x.name === name) || (await RX.list(okey(name), { max: 1 })).keys.length || await RX.stat(R2C.prefix + name)) return 'exists';
  const r = await RX.put(okey(name, MARKER), Buffer.alloc(0), { ifNoneMatch: true });
  r2Forget();
  return r.exists ? 'exists' : 'made';
}

// an upload with R2 (POST .../file and .../sound): the scene's objects looked at for what stands in the way (as a folder's
// files would be), the body received into the relay's temporary folder (counted against --max-upload as it comes), a
// sound made MP3 there by ffmpeg (from the body, or with ?from=<path> from a file of the scene fetched from the bucket),
// then put into the bucket whole (If-None-Match: * unless replace=1: of two uploads of one new name the second is told
// 409). Nothing is left behind: the temporary files go, and a body cut short never reaches the bucket
async function r2Listing(name) {   // every object of the scene by its path in it, and how many a listing shows
  const base = okey(name), rels = new Map((await RX.listAll(base, { limit: R2_LIMIT })).keys.map(o => [o.key.slice(base.length), o]));
  return { rels, n: [...rels.keys()].filter(r => listable(r) && r !== LAYOUT && r !== LISTING).length };
}
function r2InTheWay(L, want, replace) {   // [status, error] or null
  if ([...L.rels.keys()].some(r => r.startsWith(want.rel + '/'))) return [409, 'there is a folder by that name'];
  for (let i = 1; i < want.segs.length; i++) if (L.rels.has(want.segs.slice(0, i).join('/'))) return [409, 'a file stands where a folder of the path should be'];
  const there = L.rels.has(want.rel);
  if (there && !replace) return [409, 'there is a file by that name (replace=1 replaces it)'];
  if (!there && L.n >= MAX_FILES) return [507, `a scene holds at most ${MAX_FILES} files: this one is full`];
  return null;
}
async function r2Upload(req, res, url, name, want, sound) {
  const no = (status, error, extra) => answerEarly(req, res, status, { error }, extra);
  const replace = url.searchParams.get('replace') === '1', from = url.searchParams.get('from');
  const L = await r2Listing(name), stop = r2InTheWay(L, want, replace);
  if (stop) return no(...stop);
  let src = null;
  if (from !== null) {
    src = listable(from) && from !== LAYOUT && from !== LISTING ? L.rels.get(from) || null : null;
    if (!src) return no(400, 'from=<the path of a sound already in this scene>: there is no such file');
    if (src.size > capOf(want)) return no(413, bigFor(want));
  } else if (+req.headers['content-length'] > capOf(want)) return no(413, bigFor(want));
  if (sound && FF.running >= FF_MAX) return answerEarly(req, res, 429, { error: `${FF_MAX} sounds are being made already: try again in a few seconds`, retry: 5 }, { 'Retry-After': '5', 'Access-Control-Expose-Headers': 'Retry-After' });
  // (each upload through the relay is held whole in its temporary folder before it goes into the bucket: a few at once,
  // so the container's disk is never filled by them; pages send most files straight into the bucket anyway)
  if (UPR.running >= UPR_MAX) return answerEarly(req, res, 429, { error: `${UPR_MAX} uploads are on their way through the relay already: try again in a few seconds`, retry: 5 }, { 'Retry-After': '5', 'Access-Control-Expose-Headers': 'Retry-After' });
  if (sound) FF.running++;
  UPR.running++;
  let tmp = '', answer = null;
  try {
    tmp = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'relay-r2-'));
    answer = await r2UploadJob(req, { name, want, replace, there: L.rels.has(want.rel), sound, src, tmp });
  } finally {
    UPR.running--;
    if (sound) FF.running--;
    if (tmp) await fs.promises.rm(tmp, { recursive: true, force: true }).catch(() => {});
  }
  if (answer) answerEarly(req, res, ...answer);
}
async function r2UploadJob(req, { name, want, replace, there, sound, src, tmp }) {
  const into = path.join(tmp, 'in'), t0 = Date.now();
  let n = 0;
  if (src) {
    req.resume();   // (a body sent with from= is not wanted)
    const g = await RX.getFile(src.key, into, MAX_UPLOAD);
    if (!g) return [400, { error: 'from=: that file is not in the bucket any more' }];
    if (g.over) return [413, { error: TOO_BIG }];
    n = g.bytes;
  } else {
    const got = await receive(req, into, capOf(want));
    if (got.over) return [413, { error: bigFor(want) }];
    if (got.cut) { log(`scenes: ${name}: an upload of ${want.rel} was cut short (${got.n} bytes came)`); return null; }
    if (got.err) {
      log(`scenes: ${name}: could not take ${want.rel} (${got.err.code || got.err.message})`);
      return [got.err.code === 'ENOSPC' ? 507 : 500, { error: 'cannot hold the file on its way (' + (got.err.code || 'error') + ')' }];
    }
    n = got.n;
  }
  let out = into, how = '';
  if (sound) {
    out = path.join(tmp, 'out.mp3');
    const t1 = Date.now(), r = await ffmpeg(into, out);
    const size = (await lstatOf(out))?.size || 0, said = ffSaid(r.err, [into, out, tmp]);
    const fail = (status, error, why) => { log(`scenes: ${name}: no MP3 for ${want.rel} (${why}${said ? ': ' + said : ''})`); return [status, { error }]; };
    if (r.late) return fail(500, `making the MP3 took more than ${OPT['ffmpeg-limit']} s`, 'stopped after ' + OPT['ffmpeg-limit'] + ' s');
    if (!r.ran) return fail(500, 'ffmpeg did not run', r.why);
    if (r.code !== 0) return fail(422, 'ffmpeg could not make an MP3 of it (is it a sound?)', r.sig ? 'ffmpeg ended by ' + r.sig : 'ffmpeg exit ' + r.code);
    if (!size) return fail(422, 'ffmpeg made nothing of it (is it a sound?)', 'an empty MP3');
    how = ` as a mono MP3 (${mb(n)} ${src ? 'from ' + src.key.slice(okey(name).length) : 'given'}, ffmpeg ${((Date.now() - t1) / 1000).toFixed(1)} s)`;
  }
  const size = (await fs.promises.stat(out)).size, key = okey(name, want.rel);
  const p = await RX.put(key, { path: out, size }, { type: typeOf(want.rel), ifNoneMatch: !replace });
  if (p.exists) return [409, { error: 'there is a file by that name (replace=1 replaces it)' }];
  r2Forget();
  const st = await RX.stat(key);
  log(`scenes: ${name}: wrote ${want.rel} into the bucket (${mb(size)} in ${((Date.now() - t0) / 1000).toFixed(1)} s)${how}${there ? ', replacing it' : ''}`);
  if (st) sceneTold(name, want.rel, async () => sigR2(st));
  return [200, { ok: true, path: want.rel, bytes: size, at: st ? st.at : Date.now() }];
}

// POST /api/scenes/<name>/put?path=&size=[&replace=1] (R2): a signed link for the page to upload that file straight into
// the bucket, after the same checks as an upload through the relay: { url, headers, path, expires } (a PUT with exactly
// those headers and a body of that size: its type, length and, unless replace=1, If-None-Match: * signed; or only its
// type, when the bucket refused the others signed at the start: DIRECT). POST .../done?path=[&size=]: the page says it
// has; the relay looks (there, of the size said, within --max-upload: else 400, or 413), tells the watchers at once and
// answers as an upload does ({ ok, path, bytes, at }). An object past --max-upload is removed only when it came by a link
// this relay gave for it, signed without its length (else it is left: it came another way, such as r2sync)
const PENDING = new Map();   // the links given (key -> { size, at, sign }) for an hour
// what the bucket does with the upload links (tried at the start: r2PutCheck): sign 'all' (type, length, If-None-Match),
// 'type' (the type alone), 'off' (it refused both: pages send their files through the relay); said: the line it logged
const DIRECT = { sign: 'all', said: '', inm: true };
async function direct(req, res, url, name, what) {
  req.resume();   // (no body is wanted)
  const no = (status, error) => json(res, status, { error });
  if (!R2C) return no(501, 'uploads straight into the storage are for scenes kept in R2 (--scenes r2): send the file to .../file here');
  if (!SAVE) return no(403, NO_SAVE);
  if (what === 'put' && DIRECT.sign === 'off') return no(501, 'the bucket refused this relay\'s upload links when it started: send the file to .../file here');
  if (!(await KEPT.where(name))) return no(404, 'no such scene');
  const want = uploadPath(url.searchParams.get('path'));
  if (want.error) return no(400, want.error);
  const key = okey(name, want.rel), sizeQ = url.searchParams.get('size'), size = sizeQ === null ? null : Number(sizeQ);
  if (size !== null && !(Number.isInteger(size) && size >= 0)) return no(400, 'size=<the file\'s size in bytes>');
  if (what === 'put') {
    if (size === null) return no(400, 'size=<the file\'s size in bytes> is needed');
    if (size > capOf(want)) return no(413, bigFor(want));
    const replace = url.searchParams.get('replace') === '1', stop = r2InTheWay(await r2Listing(name), want, replace);
    if (stop) return no(...stop);
    const sign = DIRECT.sign === 'type' ? 'type' : 'all', link = RX.putLink(key, { type: typeOf(want.rel), size, replace, expires: PUT_TTL, sign }), now = Date.now();
    for (const [k, v] of PENDING) if (now - v.at > PUT_TTL * 1000 || PENDING.size > 10000) PENDING.delete(k);
    PENDING.set(key, { size, at: now, sign });
    return json(res, 200, { url: link.url, headers: link.headers, path: want.rel, expires: PUT_TTL });
  }
  const st = await RX.stat(key), pend = PENDING.get(key), said = size !== null ? size : pend?.size;
  if (!st) return no(400, `nothing came to ${want.rel}`);
  if (st.size > capOf(want)) {
    // (by a link of ours: given for this path within the hour, the object put since (R2's clock a little off allowed),
    // its length not signed. A link with its length signed never lands a body past --max-upload: such an object came
    // another way, and is not the relay's to remove)
    if (pend && pend.sign === 'type' && st.at >= pend.at - 120000 && Date.now() - pend.at <= PUT_TTL * 1000) {
      await RX.del(key); r2Forget(); PENDING.delete(key);
      log(`scenes: ${name}: removed ${want.rel} (${mb(st.size)} came straight into the bucket by its link: more than ${capOf(want) < MAX_UPLOAD ? capWord(want) + ' takes' : '--max-upload'})`);
    } else log(`scenes: ${name}: ${want.rel} in the bucket is ${mb(st.size)}, more than ${capOf(want) < MAX_UPLOAD ? capWord(want) + ' takes' : '--max-upload'}: left there (it did not come by a link of this relay's)`);
    return no(413, bigFor(want));
  }
  if (said !== undefined && st.size !== said) return no(400, `${want.rel} holds ${st.size} bytes, not the ${said} said`);
  PENDING.delete(key); r2Forget();
  log(`scenes: ${name}: ${want.rel} came straight into the bucket (${mb(st.size)})`);
  sceneTold(name, want.rel, async () => sigR2(st));
  json(res, 200, { ok: true, path: want.rel, bytes: st.size, at: st.at });
}

// the start with R2: the keys must list the bucket. Settings that cannot work (keys refused, no such bucket, no such
// address) stop it, saying what is wrong; a bucket that does not answer now (a 5xx, too many requests, no answer: R2 or
// the way to it away for a moment) does not: the relay starts (its rooms never need the bucket), the scenes answer 502
// until the bucket answers, and it is asked again in the background (R2UP), then checked as at a start. --r2-check also
// checks the bucket's CORS rule and its upload links, and stops there
const R2UP = { ok: false, t: 0, n: 0 };
const r2Passing = err => !(err instanceof R2Error) || (!err.status ? err.code !== 'ENOTFOUND' : err.status >= 500 || err.status === 408 || err.status === 429);
const r2Refused = err => {
  const b = R2C.bucket, code = err.code ? ' ' + err.code : '';
  if (!err.status) return `--scenes r2: could not reach ${R2C.host} (${err.code || 'no answer'}): check R2_ACCOUNT_ID (and R2_JURISDICTION for a bucket made in a jurisdiction), and that this machine reaches the internet`;
  if (err.status === 404) return `--scenes r2: there is no bucket ${b} there (R2_BUCKET; a bucket made with a jurisdiction such as eu needs R2_JURISDICTION=eu)`;
  if (err.status === 401 || err.status === 403) return `--scenes r2: R2 refused the keys (${err.status}${code}): check R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY, and that the API token may read and write the bucket ${b}`;
  return `--scenes r2: the bucket ${b} answered ${err.status}${code}: try again in a moment`;
};
async function r2Ready() {
  try { await RX.list(R2C.prefix, { max: 1 }); R2UP.ok = true; } catch (err) {
    if (OPT['r2-check'] || !r2Passing(err)) { console.log(r2Refused(err)); process.exit(1); }
    console.log(r2Refused(err).replace(/: try again in a moment$/, '') + `\n--scenes r2: the relay starts all the same (its rooms do not need the bucket): the scenes answer 502 until the bucket answers, and it is asked again every 30 s`);
    r2Again();
    return;
  }
  if (!OPT['r2-check']) return;
  console.log(`--r2-check: the keys may list the bucket ${R2C.bucket}${R2C.prefix ? ' (under ' + R2C.prefix + ')' : ''} at ${R2C.host}`);
  const ok = await r2CorsCheck(), ok2 = await r2PutCheck();
  console.log(ok && ok2 ? '--r2-check: all is well' : '--r2-check: see above');
  process.exit(ok && ok2 ? 0 : 1);
}
// the bucket asked again until it answers (after 5 s, then every 30 s; R2_RETRY seconds for the tests), then its CORS
// rule and upload links checked as at a start; settings it refuses then are said and the asking stops
function r2Again() {
  clearTimeout(R2UP.t);
  R2UP.t = setTimeout(async () => {
    try { await RX.list(R2C.prefix, { max: 1 }); } catch (err) {
      if (!r2Passing(err)) { log(r2Refused(err)); return; }
      if (++R2UP.n === 1 || R2UP.n % 10 === 0) log(`scenes: the bucket ${R2C.bucket} still does not answer (${err.status ? err.status + (err.code ? ' ' + err.code : '') : err.code || 'no answer'}): asked again every 30 s`);
      return r2Again();
    }
    R2UP.ok = true;
    log(`scenes: the bucket ${R2C.bucket} answers now`);
    r2Checks().catch(err => log('scenes: ' + err.message));
  }, (R2UP.n ? 30 : 5) * 1000 * (+process.env.R2_RETRY > 0 ? +process.env.R2_RETRY / 30 : 1));
  R2UP.t.unref?.();
}
const r2Checks = async () => { await r2CorsCheck(); await r2PutCheck(); };
// what the bucket says to an upload link as the pages get one, tried on a hidden object at the top of the prefix (removed
// again): a PUT with its type, length and If-None-Match: * signed, then the same again (refused: one is there). Taken:
// the pages' links are so (DIRECT.sign 'all'). Refused (403, 400: a store that will not take those headers signed): a
// link with only its type signed, as Cloudflare's own documents show ('type'; the relay then checks each upload's size
// when told it is there). Both refused: pages send their files through the relay ('off'). A second PUT taken means the
// bucket ignores If-None-Match (said: two uploads of one new name at the same moment could then overwrite each other).
// No answer: left as it was. With --scenes-readonly there are no uploads to check. True when the pages' links work
// (If-None-Match ignored is said, not counted: only two uploads of one name at one moment could meet it)
async function r2PutCheck() {
  if (!SAVE) return true;
  const key = R2C.prefix + '.put-check-' + crypto.randomBytes(5).toString('hex'), body = Buffer.from('studio upload check'), type = 'application/octet-stream';
  const tryLink = async sign => {
    const l = RX.putLink(key, { type, size: body.length, sign, expires: 300 });
    const a = await RX.byLink('PUT', l.url, l.headers, body);
    const b = a.status >= 200 && a.status < 300 ? await RX.byLink('PUT', l.url, l.headers, body) : null;
    return { a, b };
  };
  let r = await tryLink('all'), sign = 'all';
  if (r.a.status === 403 || r.a.status === 400) { sign = 'type'; r = await tryLink('type'); }
  await RX.del(key).catch(() => {});
  const took = r.a.status >= 200 && r.a.status < 300, how = x => (x.status ? x.status + (x.code ? ' ' + x.code : '') : x.code || 'no answer');
  let said;
  if (!r.a.status || r.a.status >= 500) { said = `R2 upload links: not checked (the bucket answered ${how(r.a)}): pages upload straight into it, and through the relay if it refuses them`; }
  else if (!took) { DIRECT.sign = 'off'; said = `R2 upload links: the bucket refused them (${how(r.a)}), even with only their type signed: pages send their files through the relay (each held in a temporary folder on the way)`; }
  else {
    DIRECT.sign = sign; DIRECT.inm = !(r.b && r.b.status >= 200 && r.b.status < 300);
    said = `R2 upload links: ${sign === 'all' ? 'taken with their type, length and If-None-Match signed' : 'taken with only their type signed (the bucket refused their length and If-None-Match signed): the relay checks each upload\'s size when the page says it is there'}` +
      (DIRECT.inm ? `; a second upload to the same new name refused (${how(r.b)})` : '; the bucket did NOT refuse a second upload to the same new name (If-None-Match ignored): two uploads of one new name at the same moment could overwrite each other');
  }
  if (said !== DIRECT.said) { DIRECT.said = said; console.log(said); }
  return took;
}
// the bucket's CORS rule as a browser meets it: preflights (unsigned: any keys may ask) for a page at the app's origin that
// downloads with a range and uploads, and for one sent through the relay's redirect from another origin (Origin: null);
// and the rule itself, where these keys may read it (an Object Read & Write token may not). Said in the log; true when a
// page can download and upload
async function r2CorsCheck() {
  const origin = ORIGINS.size ? [...ORIGINS][0] : APP_ORIGIN, probe = R2C.prefix + '.cors-check';
  const allowed = r => r.status >= 200 && r.status < 300 && ['*', origin].includes(r.headers['access-control-allow-origin']);
  const [g, p, n] = await Promise.all([RX.preflight(probe, origin, 'GET', 'range'), RX.preflight(probe, origin, 'PUT', 'content-type,if-none-match'), RX.preflight(probe, 'null', 'GET', '')]);
  let rules = null;
  try { rules = await RX.cors(); } catch { /* said as unreadable */ }
  const none = Array.isArray(rules) && !rules.length;
  const missing = Array.isArray(rules) && rules.length ? ['ETag', 'Content-Length', 'Content-Range', 'Accept-Ranges'].filter(h => !rules.some(r => r.expose.some(e => e === '*' || e.toLowerCase() === h.toLowerCase()))) : [];
  const yes = x => (x ? 'yes' : 'NO'), ok = allowed(g) && allowed(p) && !none && !missing.length;
  console.log(`R2 CORS (as a page at ${origin} meets it): download with a range ${yes(allowed(g))}, upload ${yes(allowed(p))}; ` +
    `a page sent there by the relay's redirect from another origin (Origin: null) ${allowed(n) ? 'yes' : 'no (only an older studio needs that)'}; ` +
    (rules === null ? 'the rule itself cannot be read with these keys: check in the dashboard that it exposes ETag, Content-Length, Content-Range and Accept-Ranges'
      : none ? 'the bucket has no CORS rule' : missing.length ? `the rule does not expose ${missing.join(', ')}` : 'it exposes ETag, Content-Length, Content-Range and Accept-Ranges'));
  if (!ok) console.log('R2 CORS: paste the rule in relay/README.md ("Scenes in Cloudflare R2") into the bucket\'s Settings, CORS policy');
  return ok;
}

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
  if (SCENES_ON && url.pathname.startsWith('/scenes/')) return sceneFile(req, res, url).catch(fail);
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
if (R2C) await r2Ready();   // (the bucket checked before anyone is let in)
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
      (FFMPEG ? `long sounds made mono MP3 by ffmpeg (${FFMPEG})` : 'no ffmpeg found, so long sounds are kept as they are (install ffmpeg, or --ffmpeg <path>)') : ''))).then(() => (R2C && R2UP.ok ? r2Checks() : null))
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
    for (const res of [...W.clients, ...SW.clients]) res.end();
    for (const p of FF.procs) p.kill('SIGKILL');   // (a conversion under way: never left running on its own)
    if (TRK) TRK.close();
    if (OSC) OSC.close();
    server.close();
    setTimeout(() => process.exit(0), 200);
  });
}
