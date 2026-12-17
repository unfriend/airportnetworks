// Headless smoke test for every story (the main set and the Experiments set) and the studio (the design room is parked since v217).
//   node tools/smoke.mjs [base-url] [--only <words> | --block <id>]     (default http://127.0.0.1:8123/; --help, --list, --blocks)
//   node tools/smoke-all.mjs [base-url]     (the whole test block by block, two at a time, one table)
// Serve the folder first (npx http-server -p 8123 -c-1 .). Needs Playwright;
// set PLAYWRIGHT_MODULE to its path if it is installed globally, and
// CHROMIUM_PATH to use a specific Chromium build. Exits 1 on any page error.
// --only <words>: only the steps whose names start with the words, and the blocks that hold them (--only studio: the
// studio's pages, about a quarter of the run; --only 'studio texture swaps': the trigger cubes that change pictures;
// --only 'studio cube starts': the trigger cubes that start a clip, a sound, a recorded path or a motion;
// --only 'studio cube switches': trigger cubes that switch other cubes off and on (and sequences and presses that do), v154;
// --only 'studio edit speed': what the studio's edit mode no longer does every frame, a minute;
// --only 'studio everyone', 'studio walls', 'studio shows', 'studio examples': cubes for everyone, things on walls, AR or VR
// only, and the example scenes (v137);
// --only 'phone ar': a phone's AR session, its menu button and sheet; --only trackers: the PC's trackers in the shell;
// --only 'frame rate': the refresh rate asked for, the station cards' and the menu's uploads, foveation and resolution;
// --only 'auto quality': the automatic quality's steps, the refresh rate as one, v145;
// --only 'sharp text': the story's panels as WebXR quad layers (on by default in Quest Browser, v176), on a pretend Quest with pretend layers, v174;
// --only 'update the room': Update the room's buttons, the order and a reload by it, v136;
// --only 'studio xp': the Bliss XP room, the studio's first example scene, v137;
// --only 'studio tour': the studio tour, an example scene with a stand for each thing the studio does, v199;
// --only 'studio guide': the tracker guide, an example scene of ways to wear trackers, and the Experiments set's link cards, v200;
// --only 'studio paint': paintings, strokes drawn in the air with a ribbon, a tube, a glow pen or a spray can, v144;
// --only 'studio sequences': timelines of events on items (kind q), shared on the room's clock, v146;
// --only 'studio press': an object's or shape's reactions to a press and to being pointed at, shared by a stamp, v146;
// --only 'studio network': networks (Small World): people through an arch as nodes, threads by lingering, a game by the stone, the room's outcome, v259;
// --only 'studio sends': sends to the output page (MIDI and OSC): send entries, the cards, HOST.cur.out's events and actions, sw and bt, v157;
// --only 'studio streams': streams on a card (values of an item to the output page as MIDI and OSC), out.value(), v158;
// --only 'studio loops': loops on the beat: the room's beat with bars, paths and sequences on the beat, Record on the beat, press and send events, Record events, v158;
// --only 'studio trails': trails of light behind items and people's hands, for everyone at the circle, v158;
// --only 'studio walks': an object's clip played by the distance it covers (As it moves), its stride and standing, v164;
// --only 'studio live': the room's live sound heard (Opus frames encoded in the test, decoded by the shell) and a studio item set to Live sound, v162;
// --only 'talk': Talk between people in a room (the words, the dialog's row, talkers heard from frames encoded in the test, from their heads in a pretend headset), v178;
// --only 'studio screens': video and audio players with a playlist (WebM clips made with ffmpeg), v143;
// --only 'studio links': link cards and the shell's link gate (HOST.link): the address rule, a page's click, a pretend headset's two presses, the kept place, v297;
// --only 'studio datanet': data networks (kind w, slice N2): the test scene's pack and tables, pointing, selecting, the card, its picture and link, the room's wr.<id>, a pretend headset's hands)
// --only 'studio dnetconv': a dataset converted in the Upload pane (slice N3): its row, Cancel, uploaded into data/<name>/ with a relay of its own, placed and picked, again replaced; a ZIP download without a relay; an upload answered 503 once sent again, Cancel during a wait to try again
// --only 'studio prefabs': prefabs (slices P1 and P2, 7 December 2026): Save as prefab... (a group's card, an item's), the file, the shelf, placing (fresh ids, references kept inside each copy, one Undo step), a full scene, &visit, a read-only source, Remove, another scene's prefab with its files brought in, a pretend headset off the origin; slices P3 and P4 (8 December 2026): a picture taken as it is saved (on a page and in the pretend headset; not mostly background; its members' materials as a model picture's), shown on its card here and in another scene, one saved before P3 still shown, Remove taking its picture too; Download (one ZIP) and Upload a prefab... into another scene (a name clash under from-<scene>/, the same file used), again (nothing written), the Upload pane's prefab row, neither offered in a headset; slice P5 (8 December 2026): linked copies (the link kept, carried by the room, moved with its copy, Duplicate's; the prefab saved again followed in place by every copy as one Undo step, Undo keeping the old; Unlink; a hand change unlinking; Save as prefab... from a copy under another name and under its prefab's, in its own frame; the layout saved and read again; the prefab removed); row SM (8 December 2026): Move the scene to this circle moving a screen, a link card and a data network (its card where it was left), a linked copy of only those its pose, Undo taking the card back with its network; refused for a locked screen, their locked plain group and a change open here
// A step that throws fails with its message and the run goes on (v218); --only that matches no block or step fails.
// --skip-missing: what this machine lacks (ffmpeg for the studio's screens, a shell without HOST.collab.trkIn) is skipped
// and stays green; without it, a missing one fails (v218).
// The runner: the blocks are the files of tools/smoke/ (NN-words.mjs, each importing what it uses from tools/smoke/head.mjs,
// tools/lib/fakexr.mjs or another block file), loaded in the order of their names; each registers its blocks (head.mjs: block,
// group, code) and this runs those the command line chooses, in that order. A failing check's stack names its own file
// and line there. --list and --blocks come from the registered blocks, not from any file's text; a block's longer
// timeout is declared with it (block(id, { timeout }, fn)), and --block-times gives them to tools/smoke-all.mjs.
// --list: print every block and step name (each block's id, the step names in its own function as written) and exit.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const A = process.argv.slice(2);
const HELP = `node tools/smoke.mjs [base-url] [options]     (base-url: default http://127.0.0.1:8123/, a plain file server of this folder)
  --list               every block and step name, as written (nothing starts)
  --blocks             every block's id, one a line (the ids --block takes; the stories' ids from packages/; nothing starts)
  --block <id>         exactly that block and every step in it (stories: their key; see --blocks)
  --only <words>       the steps whose names start with the words and the blocks whose ids start with them (or that the
                       words start with); a match of nothing fails and prints the blocks
  --skip-missing       what this machine lacks (ffmpeg, a tracker hook) is skipped, said, not failed
  --three <rev>        three.js stage 1: every page's /three.min.js answered with that copy (128; 187, the default, routes
                       nothing) and three-compat.js
  --block-times        every block's id and the seconds its block declares for tools/smoke-all.mjs (0: its default)
  --help               this
  env: SHOTS=<dir> pictures; SMOKE_SHOW=1 a failure's text under its line; PLAYWRIGHT_MODULE, CHROMIUM_PATH
  An unknown option, an option without its value or a second address is refused (exit 2, nothing run).
  The whole run takes about 1.5 h: node tools/smoke-all.mjs runs it block by block, k at a time.`;
const USAGE = 'usage: node tools/smoke.mjs [base-url] [--block <id> | --only <words>] [--three <rev>] [--skip-missing] | --list | --blocks | --block-times | --help';
if (A.includes('--help') || A.includes('-h')) { console.log(HELP); process.exit(0); }
const VALUED = ['--only', '--block', '--three'], BARE = ['--list', '--blocks', '--block-times', '--skip-missing'];
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'smoke');
const load = async () => {
  const H = await import(pathToFileURL(path.join(DIR, 'head.mjs')).href);
  for (const n of fs.readdirSync(DIR).filter(n => /^\d\d[a-z]?-[a-z0-9-]+\.mjs$/.test(n)).sort()) await import(pathToFileURL(path.join(DIR, n)).href);
  return H;
};
// (an unknown option, an option without its value, a second address: refused with the usage line, exit 2, nothing run.
// --block or --only with no words after it would match everything and start the whole run of 1.5 h: refused so, with
// the ids)
const refuse = async (why, ids) => {
  console.log(`tools/smoke.mjs: ${why} (nothing ran)\n${USAGE}`);
  if (ids) console.log('The blocks:\n  ' + (await load()).blockIds().join('\n  '));
  process.exit(2);
};
let urls = 0;
for (let i = 0; i < A.length; i++) {
  const a = A[i];
  if (VALUED.includes(a)) {
    if (A[i + 1] === undefined || A[i + 1].startsWith('--')) await refuse(`${a} needs ${a === '--three' ? 'a revision' : a === '--block' ? 'a block id' : 'words'} after it`, a !== '--three');
    i++;
  } else if (a.startsWith('-')) { if (!BARE.includes(a)) await refuse(`no such option: ${a}`); }
  else if (++urls > 1) await refuse(`one address at most, and ${a} is a second`);
}
const H = await load();
// (a listing is written whole before the exit: --list is about 100 kB, and process.exit right after console.log cut it
// short into a pipe at 64 kB)
const print = async lines => { await new Promise(r => process.stdout.write(lines.join('\n') + '\n', r)); process.exit(0); };
if (A.includes('--list')) await print(H.listing());
if (A.includes('--blocks')) await print(H.blockIds());
if (A.includes('--block-times')) await print([...H.blockTimes()].map(([id, s]) => `${id}\t${s}`));

await H.setup();
for (const e of H.entries()) if (H.chosen(e)) await e.fn();
await H.browser.close();
if ((H.ONLY || H.BLOCK) && !H.stepsRun) H.errors.push((H.BLOCK ? '--block ' + JSON.stringify(H.BLOCK) : '--only ' + JSON.stringify(H.ONLY)) + ' matched no block or step. The blocks (--block takes these ids; --list names every step):\n  ' + H.blockIds().join('\n  '));
if (H.errors.length) { console.log('\n' + H.errors.join('\n\n')); process.exit(1); }
console.log('\nall good');
