#!/usr/bin/env node
// Several headsets at once, each by a name the owner gives, over Wi-Fi (L3, docs/plan-2026-12-08.md; tools/bench/SPEC.md,
// section 36). The owner, 8 December 2026: "adb things can be done right away ... also prepare for multiple headsets via
// wireless adb right away, i got two quest 3 for you and two quest 2 so we can also test multiplayer things".
//   node tools/bench/adb/adb.mjs fleet <add|pair|forget|mark|list|preflight|shot|lu|realign|reopen|watch|open|prox|setup|ready|
//     console|mirror> ... (or this file directly)
// EV (the event's laptop tools, SPEC 42): open any address on every headset or one, in AR (this app's Enter AR, else a button
// saying AR, or --press '<text>'), held against the helpers' reopen; setup (plug in, name, the venue Wi-Fi, the day's settings,
// wireless adb); ready (the morning check); console (a live table on this computer's own page, console.mjs); mirror (scrcpy).
// L5 (fleet care, SPEC 39): list shows each headset's heat, Wi-Fi, storage and the app in front; preflight checks (and with
// --fix sets) a bench day's settings. Ideas from github.com/phfr/qfleetctrlr (GPL), written fresh: nothing copied.
// The names live beside the one Wi-Fi address adb.mjs keeps (configFile(), under `fleet`; outside the repository, never the
// relay's password). Every command first connects each named headset that is not connected (adb connect, all at once), then
// looks for any it cannot reach by adb's mDNS (a paired headset's port changes whenever its wireless debugging restarts),
// then says one line for each it still cannot reach. `watch` starts one helper per headset (adb.mjs watch --serial <its
// address> --name <name>): adb.mjs keeps one device's page, log, clock, awake setting and DevTools forwards in its own
// state, so a process each reuses all of it unchanged, and one headset's hung adb call or crash never stalls the others.
// What is evaluated in a page over DevTools: the fixed expressions below (EXPR_LU and EXPR_VIS read, EXPR_REALIGN acts; EV's
// EXPR_DOC, EXPR_XRHOOK, EXPR_XRSEEN and FIND_AR, whose one argument is JSON of --press's words or of the picked button's
// place for its check just before the press), nothing else; the bench page's own two stay adb.mjs's (SPEC 9.1). fleet open's
// other DevTools commands: Page.navigate, Page.reload, Page.enable, Page.addScriptToEvaluateOnNewDocument (the hook),
// Page.handleJavaScriptDialog (only a question before leaving the page, while this open's own navigate waits on it) and
// Input.dispatchMouseEvent (the press).
// (EV, SPEC 42.11) fleet password: the relay's password given to each headset's page from this computer, by the page's own
// Shared dialog (its field and Enter); the in-page parts are fixed functions of this file (pwRead, pwDialog, pwType, pwEnd,
// pwForgetPress, pwVerify) called with DevTools call arguments (Runtime.callFunctionOn), so the password goes into a page only as
// an argument, never into an expression's text, an address, a file, a log line or a command line.
// (EV, SPEC 42.13) the passwords file: the venue Wi-Fi and the relay's password the owner writes once and keeps outside any
// repository, READ by setup, password, the console, ready, preflight and watch (pwFileLoad), never copied; written only by watch,
// its relay-password line alone, typed hidden by the owner and taken by the relay (SPEC 42.16; the owner, 18 December 2026).
import { spawn, execFile } from 'node:child_process';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Fail, adbRaw, useAdb, listDevices, connectQuiet, settle, hwSerial, isNet, isQuest, modelName, parseSockets, parseBattery, parsePower,
  parseWifiIp, pressPoint, Cdp, cfgRead, writeCfg, configFile, devshot, nameWhy, parseMdns, mdnsHas, mdnsList, connectType,
  careOf, careFlags, heatTop, heatHot, heatText, parseProx, parsePackage, parseWifi, proxRead, cfgUpdate, cfgSay, holdOf, holdWrite, holdUrl, holdKey, adbIn } from './adb.mjs';
// (L5: adb's mDNS moved into adb.mjs, so a single helper finds its headset again by itself; the test still imports them here)
export { parseMdns, mdnsHas };

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ADB_MJS = path.join(HERE, 'adb.mjs');
const BROWSER = 'com.oculus.browser';
const SUBS = ['add', 'pair', 'forget', 'mark', 'list', 'preflight', 'shot', 'lu', 'realign', 'reopen', 'watch', 'open', 'prox', 'setup', 'ready', 'console', 'mirror', 'password'];
const USAGE = `Usage: node tools/bench/adb/adb.mjs fleet <command> [options]
Several headsets at once, each by a name (a letter, then up to 15 letters, digits or -, such as q3a, q2b), over Wi-Fi.
  add <name>                   with the headset on the cable: its adb switched to Wi-Fi (adb tcpip 5555, adb connect) and
                               remembered by the name; several on the cable: --serial <its serial>. Or, a headset that adb
                               reaches over Wi-Fi already: add <name> --connect <host:port>
  pair <name> <host:port> <code>   a headset that offers Wireless debugging (its developer settings, Pair device with
                               pairing code): paired with the code it shows, connected (mDNS, or --connect <host:port>
                               from its Wireless debugging screen), remembered
  forget <name>                the name forgotten (adb disconnect); the headset is left as it is
  mark <name> owner|none       the owner's own headset marked (or not) in this list: its helper sends the mark with its
                               care, and the headset overview (headsets.html) says so on its card and asks with care
                               before switching bench mode (restart watch to take it)
  list [--json]                each headset: name, serial, model, how reached, battery, awake, heat, Wi-Fi, free storage,
                               the app in front, the page's bench id and release, its session, its room and line-up when a
                               room page is open
  preflight [<name ...>|all] [--fix] [--ssid <name>]   a bench day's settings on each, one table and a line per problem:
                               Do Not Disturb (off), the media volume (about 30 %, not muted), the screen timeout,
                               battery saver, Quest Browser's camera permission, the proximity override, the Wi-Fi network
                               (against --ssid, else the passwords file's wifi, else the same on all), Quest Browser's
                               version (the same on all), the guardian (read only); --fix sets Do Not Disturb, the timeout,
                               battery saver, the camera and
                               the override, each read back (the volume only by hand: a Quest keeps its own); the table
                               goes to the relay too (--relay, else NOTES_RELAY, else the site's origin; with NOTES_TOKEN),
                               never the Wi-Fi network's name: node tools/bench/bench.mjs preflight shows it
  shot [<name ...>|all] [--out <dir>]   a capture of each at once (Meta's capture service, else screencap), saved in a
                               folder with index.html, a contact sheet with each name, time and line-up
  lu [<name ...>|all] [--json] each page's line-up, read over DevTools (works when its room connection is lost)
  realign <name ...|all>       HOST.room.realignNow() on each page: AT ONCE, WITHOUT ASKING THE WEARER (the laptop's
                               Re-align in Setting up a room asks first): for headsets nobody wears, or by your choice;
                               the wearer still sees a notice and, in AR, a question to check the line-up by eye
  reopen <name> <room link>    Quest Browser force-stopped, the link opened, Enter AR pressed; each step reported (the
                               wearer loses AR and the shared space for 10 to 30 s)
  watch [<name ...>|all] [--no-save-password]   one helper per headset (adb.mjs watch --serial <its address> --name <name>),
                               started again when it ends; the relay lists each by its name, so the cloud's --hs takes the name.
                               The relay's password for them (SPEC 42.16): NOTES_TOKEN, else the passwords file's relay-password
                               (when its relay line is absent or names the helpers' relay), else asked once at a terminal,
                               hidden; checked on the relay first (refused: asked again, three tries); one typed and taken is
                               kept in the passwords file (made, yours alone, when there is none), unless --no-save-password.
                               After an update of these tools, stop it (Ctrl+C) and start it again: a helper started before
                               knows no hold set from this computer (fleet open says when it sees one)
At an event (EV, SPEC 42):
  open <url> <name ...>|all [--ar] [--press '<text>'] [--room <XYZ> [--defaults]] [--fresh] [--force] [--no-awake] [--yes]
       [--stagger <s>] [--json]
                               the address on each named headset, in the tab it shows (else a new one; --fresh: Quest
                               Browser force-stopped first), the page waited for; --ar: then its AR started by a real press
                               (this app's Enter AR; else a button saying Enter AR, Start AR, View in AR, AR, mixed reality
                               or passthrough, never a link; --press '<text>' names the button instead) and the session
                               seen. Held against the bench helpers (they open no bench page over it and press nothing)
                               until open --bench. Two or more headsets ask first (--yes in a script), one after another
                               (--stagger, default 2 s); a bench page running a job is left alone unless --force.
                               --room XYZ (this app's addresses only): #s=XYZ added (the address's other # words kept),
                               each headset into room XYZ, checked before AR (the room must exist first); --defaults:
                               &fresh too, each headset's settings back to the defaults as it joins
  open --bench <name ...>|all  the bench address again (of --bench-site, the test site by default; never --site), the hold
                               ended (the helper presses its Enter)
  prox on|off [<name ...>|all] the proximity override held (never sleeps unworn) or given back (the end of the day)
  setup [--ssid <venue>] [--security wpa2|wpa3|open] [--site <url>] [--name <name>] [--no-fix] [--port <n>]
        [--password-file <file>|--no-password-file] [--relay-password|--no-relay-password] [--relay <url>]   one headset
                               after another on the cable: named (a free name suggested), the venue Wi-Fi joined (its password
                               asked once, never shown or kept; or FLEET_WIFI_PASSWORD, or the passwords file, below), the
                               day's settings set (preflight --fix), --relay-password: the relay's password given to its page
                               on the cable (as fleet password; asked once, hidden, or FLEET_RELAY_PASSWORD; with the passwords
                               file holding one, given without the switch, --no-relay-password: not), adb over Wi-Fi, --site
                               opened; Enter alone ends it with a table. Also mends a restarted one. With the passwords file
                               (its wifi, wifi-password, wifi-security, relay-password, relay) nothing is asked but the names
  password [<name ...>|all] [--site <url>] [--relay <url>] [--check] [--forget] [--replace] [--yes]
                               the relay's password given to each headset's page, as a person gives it in its Shared dialog
                               (the event site's relay main.lab.lbi-netmed.com by default; --site another copy, --relay another
                               relay): typed hidden here once (or FLEET_RELAY_PASSWORD, or the passwords file's relay-password
                               and relay; never an argument), checked
                               from this computer first (a wrong one stops before any headset), then one headset after another,
                               the site opened in 2D and held from this computer (a headset in AR or a room is taken out of
                               it); a refusal on one stops the rest. Over Wi-Fi adb is not encrypted: asked first (--yes), the
                               cable better. A kept one is checked on the relay by the page (refused: given again). --check:
                               kept or not and whether the relay takes it, never the word; --forget: the page's own Forget
                               the password; --replace: a kept one given again
  ready [<name ...>|all] [--ssid <venue>] [--fix] [--json]   the morning check: one row a headset, green, amber or red
                               (reached, battery, settings, Quest Browser, Wi-Fi, storage, heat, awake, the site's release);
                               the Wi-Fi against --ssid, else the passwords file's wifi (its name alone)
  console [--port <n>] [--preset <name>=<url> ...] [--every <s>] [--light] [--scrcpy <path>] [--relay <url>]   a live
                               table on this computer only (127.0.0.1), every headset's page, AR, battery; open, Enter AR,
                               screenshot, mirror, reload, bench or the relay's password (--relay: its relay; the passwords
                               file's relay-password offered as a button, read once at the start) for one or several, each
                               asked first; Start a room (on the site's relay), End of day (proximity given back, the bench
                               headsets to the bench page). --open-browser: the browser opened at the one-time address
                               (SPEC 42.15; the event kit's launchers start it so)
  mirror <name> [--eye left|right|both] [--angle <deg>] [--scrcpy <path>]   one headset's eye in a window (scrcpy 4.0 or
                               newer, never controlling it; the headset spends some of its frame time on it)
Options: --site <url> (the pages looked at; default https://stories.lab.lbi-netmed.com/; the main site at an event:
  --site https://stories.lbi-netmed.com/), --bench-site <url> (the bench page's site, for open --bench, the console's Bench
  page and watch's helpers; default the test site), --adb <path>, --serial <s> (add), --port <n> (add and setup, default 5555;
  console, default any free), --connect <host:port> (add, pair), --out <dir> (shot), --json (list, lu, preflight, open,
  ready), --fix and --ssid <name> (preflight, ready), --relay <url> (preflight's table; for watch, passed on to each helper
  too; for password, setup --relay-password and the console's Relay password, the app's relay whose password it is); for
  watch, passed on to each helper: --xr ar|vr, --no-awake, --press-gap <s>, --keep-traces <dir>.
Environment: NOTES_TOKEN (the relay's password, for watch's helpers and preflight's table; never printed; without it, the
  passwords file's relay-password for the same relay), NOTES_RELAY, FLEET_RELAY_PASSWORD (fleet password's and setup
  --relay-password's, read once and taken out of this process's environment at once, so no process it starts inherits it;
  at least 4 characters, none above U+00FF), FLEET_PASSWORD_FILE (the passwords file's path).
The passwords file (SPEC 42.13): a text file you write once and keep outside any repository, one "label: value" a line (wifi,
  wifi-password, wifi-security, relay-password, relay; # starts a comment). Read by setup, password, console and watch (the
  passwords), preflight (the Wi-Fi's name, and relay-password without NOTES_TOKEN) and ready (the Wi-Fi's name alone),
  once a command, from --password-file <file>, else FLEET_PASSWORD_FILE, else ~/fleet-passwords.txt when it exists;
  --no-password-file reads none. --ssid, --security, --relay, FLEET_WIFI_PASSWORD and FLEET_RELAY_PASSWORD win over it
  (said by label); its relay wins over --site's own. Only read, never copied, except that fleet watch alone writes
  relay-password into it, typed hidden by you and taken by the relay (the owner, 18 December 2026); refused inside a git
  working tree or with a fault (said by line and label, never the line's text; ready, preflight, password --check and
  --forget say it and go on without the file); chmod 600 asked for when others may read it. A file with no
  label, no comment first and no line starting with a "word:" is the Wi-Fi password on its first line, as before.
Exit: 0 fine, 1 an error or usage, 3 a headset not reached (the others still served), 4 not opened, not loaded or not
entered (open, reopen), 5 a preflight problem left (after --fix: one it cannot set), or a headset not ready (ready, setup).`;

export const F = { sub: '', args: [], site: 'https://stories.lab.lbi-netmed.com/', siteGiven: false, benchSite: 'https://stories.lab.lbi-netmed.com/', adb: 'adb', serial: '', port: 5555, portGiven: false, connect: '', out: '', json: false, fix: false, ssid: null, relay: '', pass: [],
  // (EV, SPEC 42) open, setup, ready, console, mirror
  ar: false, press: null, fresh: false, force: false, noAwake: false, bench: false, yes: false, stagger: 2, security: 'wpa2', name: '', noFix: false, pwFile: '',
  every: 10, light: false, presets: [], scrcpy: '', eye: 'left', angle: null, room: '', defaults: false, openBrowser: false,
  // (EV, SPEC 42.11) password, setup --relay-password
  check: false, forget: false, replace: false, relayPw: false,
  // (EV, SPEC 42.13) the passwords file: none read (--no-password-file); setup's relay password left out (--no-relay-password)
  noPwFile: false, noRelayPw: false, securityGiven: false,
  // (SPEC 42.16) watch: the relay's password typed is not kept in the passwords file (--no-save-password)
  noSavePw: false };

function parse(argv) {
  const a = argv.slice();
  const val = (f) => { const v = a.shift(); if (v == null || v.startsWith('--')) throw new Fail(f + ' needs a value.\n\n' + USAGE); return v; };
  while (a.length) {
    const x = a.shift();
    if (x === '--help' || x === '-h') { console.log(USAGE); process.exit(0); }
    else if (x === '--site') { F.site = val(x); F.siteGiven = true; }
    else if (x === '--bench-site') F.benchSite = val(x);
    else if (x === '--adb') F.adb = val(x);
    else if (x === '--serial') F.serial = val(x);
    else if (x === '--port') { F.port = +val(x); F.portGiven = true; if (!(Number.isInteger(F.port) && F.port >= 0 && F.port <= 65535)) throw new Fail('--port is a port number.'); }
    else if (x === '--connect') { F.connect = val(x); if (!hostPort(F.connect)) throw new Fail('--connect is host:port, such as 192.168.1.34:37123.'); }
    else if (x === '--out') F.out = path.resolve(val(x));
    else if (x === '--json') F.json = true;
    else if (x === '--fix') F.fix = true;
    else if (x === '--ssid') F.ssid = val(x);
    else if (['--relay', '--xr', '--press-gap', '--keep-traces'].includes(x)) { const v = val(x); F.pass.push(x, v); if (x === '--relay') F.relay = v; }
    else if (x === '--no-awake') { F.pass.push(x); F.noAwake = true; }
    else if (x === '--ar') F.ar = true;
    else if (x === '--press') F.press = val(x);
    else if (x === '--fresh') F.fresh = true;
    else if (x === '--room') F.room = roomCode(val(x));
    else if (x === '--defaults') F.defaults = true;
    else if (x === '--force') F.force = true;
    else if (x === '--bench') F.bench = true;
    else if (x === '--yes' || x === '-y') F.yes = true;
    else if (x === '--stagger') { F.stagger = +val(x); if (!(F.stagger >= 0 && F.stagger <= 30)) throw new Fail('--stagger is 0 to 30 seconds.'); }
    else if (x === '--security') { F.securityGiven = true; F.security = val(x).toLowerCase(); if (!['wpa2', 'wpa3', 'open'].includes(F.security)) throw new Fail('--security is wpa2, wpa3 or open.'); }
    else if (x === '--name') F.name = val(x).toLowerCase();
    else if (x === '--no-fix') F.noFix = true;
    else if (x === '--password-file') F.pwFile = val(x);
    else if (x === '--no-password-file') F.noPwFile = true;
    else if (x === '--no-relay-password') F.noRelayPw = true;
    else if (x === '--no-save-password') F.noSavePw = true;
    else if (x === '--check') F.check = true;
    else if (x === '--forget') F.forget = true;
    else if (x === '--replace') F.replace = true;
    else if (x === '--relay-password') F.relayPw = true;
    else if (x === '--every') { F.every = +val(x); if (!(F.every >= 2 && F.every <= 600)) throw new Fail('--every is 2 to 600 seconds.'); }
    else if (x === '--light') F.light = true;
    else if (x === '--open-browser') F.openBrowser = true;
    else if (x === '--preset') { const v = val(x), i = v.indexOf('='); if (i < 1) throw new Fail('--preset is <name>=<url>, such as --preset wwiznet=https://example.org/view'); F.presets.push({ name: v.slice(0, i).trim(), url: v.slice(i + 1).trim() }); }
    else if (x === '--scrcpy') F.scrcpy = val(x);
    else if (x === '--eye') { F.eye = val(x).toLowerCase(); if (!['left', 'right', 'both'].includes(F.eye)) throw new Fail('--eye is left, right or both.'); }
    else if (x === '--angle') { F.angle = +val(x); if (!(Number.isFinite(F.angle) && F.angle >= -360 && F.angle <= 360)) throw new Fail('--angle is degrees, -360 to 360.'); }
    else if (x.startsWith('-')) throw new Fail('Not understood: ' + x + '\n\n' + USAGE);
    else if (!F.sub) { if (!SUBS.includes(x)) throw new Fail('Not a fleet command: ' + x + '\n\n' + USAGE); F.sub = x; }
    else F.args.push(x);
  }
  F.sub = F.sub || 'list';
  if (F.pwFile && F.noPwFile) throw new Fail('--password-file or --no-password-file, not both.');
  if (F.relayPw && F.noRelayPw) throw new Fail('--relay-password or --no-relay-password, not both.');
  if (F.openBrowser && F.sub !== 'console') throw new Fail('--open-browser is for fleet console alone.');
  if (F.noSavePw && F.sub !== 'watch') throw new Fail('--no-save-password is for fleet watch alone.');
  // (--site and --bench-site: http or https, the hash and query dropped, then checked as any address fleet open takes, so one
  // that reaches am start inside the bench address is as safe as a typed one: EV look, console-lockdown sec-4)
  const siteOf = (v, f) => {
    let site;
    try { site = new URL(v); } catch { throw new Fail(f + ' is not an address: ' + clean(v).slice(0, 200)); }
    if (!/^https?:$/.test(site.protocol)) throw new Fail(f + ' must be http or https.');
    site.hash = ''; site.search = '';
    checkUrl(site.href, f);
    return site.href;
  };
  F.site = siteOf(F.site, '--site');
  F.benchSite = siteOf(F.benchSite, '--bench-site');
  if (/\.(cmd|bat)$/i.test(F.adb)) throw new Fail('--adb: give adb itself (adb.exe) or a .mjs stand-in, not a .cmd or .bat file.');
  if (F.adb !== 'adb') F.pass.push('--adb', F.adb);
  // (EV: --port is add's and setup's tcpip port, 1024 to 65535, or the console's own, any free one by default)
  if (F.sub === 'console') { if (!F.portGiven) F.port = 0; }
  else if (!(F.port >= 1024)) throw new Fail('--port is 1024 to 65535.');
  // (EV look, owners-day ow-1: the helpers serve the bench site, never --site, which at an event names the event site where
  // bench mode never runs)
  if (F.benchSite !== LAB_SITE) F.pass.push('--site', F.benchSite);
  useAdb(F.adb);
}

// ---------- saying things (the relay's password never) ----------

// (SPEC 42.16: watch's and preflight's, the passwords file's relay-password when NOTES_TOKEN is not set)
let TOKEN = process.env.NOTES_TOKEN || '';
// (EV: the venue Wi-Fi's password, typed in fleet setup, scrubbed from every line too; it is kept nowhere else)
const SECRETS = [];
// (EV look, wifi-password pw-3) a password kept out of every line in each form it may come back in: as typed, sh-quoted as it
// is sent, its escaped inside, as JSON, as an address part, backslash-escaped
const forms = (p) => [p, "'" + String(p).replace(/'/g, "'\\''") + "'", String(p).replace(/'/g, "'\\''"), JSON.stringify(String(p)).slice(1, -1), encodeURIComponent(p), String(p).replace(/([\\'"$`\s])/g, '\\$1')];
const secret = (p) => { for (const f of forms(p)) if (f && !SECRETS.includes(f)) SECRETS.push(f); SECRETS.sort((x, y) => y.length - x.length); };
// (EV, SPEC 42.11) a password kept out of every line only while it is held: the console's Relay password, for one action, its
// forms counted, so two actions with the same one each drop only their own hold
const HELD = new Map();
export const secretAdd = (p) => { if (!p) return; HELD.set(p, (HELD.get(p) || 0) + 1); secret(p); };
export const secretDrop = (p) => {
  if (!p || !HELD.has(p)) return;
  const k = HELD.get(p) - 1;
  if (k > 0) { HELD.set(p, k); return; }
  HELD.delete(p);
  for (const f of forms(p)) { const i = SECRETS.indexOf(f); if (i >= 0) SECRETS.splice(i, 1); }
};
// (EV, SPEC 42.11) the relay's password from the environment (FLEET_RELAY_PASSWORD), taken out of this process's environment as
// this file loads, before anything is started, so adb and every other process it starts never inherit it (EV review: the
// process's own start environment, which the same user reads in ps e or /proc/<pid>/environ, keeps it until this command ends;
// that is the shell's doing, said in the docs); held here only until fleet password or setup --relay-password takes it, kept out
// of every line meanwhile
const ENV_PW = { v: process.env.FLEET_RELAY_PASSWORD != null ? String(process.env.FLEET_RELAY_PASSWORD) : null };
delete process.env.FLEET_RELAY_PASSWORD;
if (ENV_PW.v && ENV_PW.v.trim().length >= 4) secret(ENV_PW.v.trim());
// (EV look, console-lockdown sec-2) a page's own words on a line in the terminal or a log: control characters (escape
// sequences that move the cursor, set the window's title or the clipboard) and bidi controls each replaced by ?
export const clean = (s) => String(s == null ? '' : s).replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '?');
export const scrub = (s) => { s = clean(s); for (const t of [TOKEN, ...SECRETS]) if (t && t.length >= 4) s = s.split(t).join('***'); return s; };
const stamp = () => new Date().toTimeString().slice(0, 8);
const say = (m) => console.log(scrub('[' + stamp() + '] ' + m));
const warn = (m) => console.error(scrub('[' + stamp() + '] ' + m));
const said = new Map();
const sayOnce = (k, m, err) => { if (said.get(k) === m) return; said.set(k, m); (err ? warn : say)(m); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const firstLine = (r) => (String(r.err || '').trim() || String(r.out || '').trim()).split(/\r?\n/)[0] || 'no answer';
const hostPort = (s) => /^(\d{1,3}\.){3}\d{1,3}:\d{1,5}$/.test(String(s || '')) && String(s).split(':')[0].split('.').every((x) => +x <= 255) && +String(s).split(':')[1] > 0 && +String(s).split(':')[1] <= 65535;
// (EV review of the second fix round, console-lockdown sec-2: a table's cells and the plain lines printed carry page and relay
// words, the room name of a headset's person among them: cleaned as say's are)
const table = (head, rows) => ['| ' + head.join(' | ') + ' |', '| ' + head.map(() => '---').join(' | ') + ' |',
  ...rows.map((r) => '| ' + r.map((c) => (c == null || c === '' ? '-' : scrub(String(c)).replace(/\|/g, '/').replace(/\s+/g, ' '))).join(' | ') + ' |')].join('\n');
const printLine = (m) => console.log(scrub(m));

// ---------- the named headsets (adb.json's `fleet`, beside the one address adb.mjs keeps) ----------

export function fleetOf(raw) {
  // (a map without a prototype, so a name such as constructor or __proto__ is only ever a named headset: EV look, sec-5)
  const f = raw && raw.fleet && typeof raw.fleet === 'object' && !Array.isArray(raw.fleet) ? raw.fleet : {}, out = Object.create(null);
  for (const [n, v] of Object.entries(f)) if (!nameWhy(n) && v && typeof v.addr === 'string' && typeof v.serial === 'string') out[n] = v;
  return out;
}
// (L5 fix round: a file there that does not read stops a fleet command before it guesses the names or writes anything)
const cfgBad = (bad) => new Fail(configFile() + ' ' + cfgSay(bad) + ': left as it is, nothing written; ' + (bad === 'locked' ? 'try again.' : 'fix or remove it by hand.'));
export const fleetCfg = () => { const r = cfgRead(); if (r.bad) throw cfgBad(r.bad); return fleetOf(r.c); };
// the names changed ({ name: its record, or null to forget it }) merged into the file as it is now: read again just before, so a
// helper's new address written meanwhile stays; a file there that does not read is never written over (L5 fix round)
// (EV, SPEC 42.2: under adb.json's lock, cfgUpdate, so a hold or an address another process writes meanwhile is never lost)
function saveFleet(patch) {
  const r = cfgUpdate((raw) => {
    const fl = raw.fleet && typeof raw.fleet === 'object' && !Array.isArray(raw.fleet) ? raw.fleet : {};
    for (const [n, v] of Object.entries(patch)) { if (v) fl[n] = v; else delete fl[n]; }
    if (Object.keys(fl).length) raw.fleet = fl; else delete raw.fleet;
  });
  if (r.bad) throw cfgBad(r.bad);
}
// (EV, SPEC 42.2) a laptop's hold on a named headset, or none (rec null): under both its keys, name:<name> and hw:<serial>, so a
// helper started by hand without --name holds too; both always go together. rec { at, hs, by: 'laptop', url }; hs, when
// none was read, the hold's own from before. Returns the holds as they were ({ key: hold or null }), for holdBack
const heldKeys = (it) => [holdKey(it.name, ''), it.rec && it.rec.serial ? 'hw:' + it.rec.serial : ''].filter(Boolean);
export function saveHeld(it, rec) {
  const keys = heldKeys(it), before = {};
  const r = cfgUpdate((raw) => {
    for (const k of keys) before[k] = holdOf(raw, k);
    if (!rec && !keys.some((k) => before[k])) return false;
    for (const k of keys) holdWrite(raw, k, rec ? Object.assign({}, rec, { hs: rec.hs || (before[k] && before[k].hs) || '' }) : null);
  });
  if (r.bad) throw cfgBad(r.bad);
  return before;
}
// (EV review) the holds put back as saveHeld found them (an open that failed before anything was opened: the helpers' as before).
// at: the time of the hold this open wrote; a key whose hold is no longer that one (a helper, the overview or another open
// changed it meanwhile) is left as it is now (EV look, hold-lock hold-7)
export function holdBack(it, before, at = null) {
  const r = cfgUpdate((raw) => {
    let n = 0;
    for (const k of heldKeys(it)) {
      const now = holdOf(raw, k);
      if (at != null && !(now && now.by === 'laptop' && now.at === at)) continue;
      holdWrite(raw, k, before && before[k] ? before[k] : null); n++;
    }
    if (!n) return false;
  });
  if (r.bad) throw cfgBad(r.bad);
}
// (EV look, hold-lock hold-12) the opens between their hold and their page: a Ctrl+C (or the console stopped) puts back the
// holds of those that opened nothing yet, so no hold stands over a headset nothing was opened on
const INFLIGHT = new Map();
export function holdsInFlightBack(say = (m) => warn(m)) {
  for (const [row, f] of INFLIGHT) {
    INFLIGHT.delete(row);
    if (row.opened || !row.held) continue;
    try { holdBack(f.it, f.before, f.at); say(row.name + ': stopped before anything was opened: its hold put back as it was.'); } catch (e) { say(row.name + ': ' + e.message); }
  }
}
// each named headset's hold now (by its name's key, else its serial number's): { name: { at, hs, by, url } }
export function holdsNow(fl) {
  const raw = cfgRead().c, out = {};
  for (const [n, r] of Object.entries(fl)) { const h = holdOf(raw, holdKey(n, '')) || holdOf(raw, 'hw:' + r.serial); if (h) out[n] = h; }
  return out;
}
const label = (n, r) => n + ' (' + [r.model, r.serial].filter(Boolean).join(', ') + ')';
// a hold's start: its time today, else its day and time; over 12 hours old said
export const holdSince = (t, now = Date.now()) => {
  const d = new Date(t), hm = d.toTimeString().slice(0, 5);
  return (d.toDateString() === new Date(now).toDateString() ? hm : d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + hm) + (now - t > 12 * 3600e3 ? ' (over 12 hours ago)' : '');
};
// the names asked for: none or `all` every one remembered; an unknown one is an error naming the known
// (EV look, owners-day ow-7: owner 'skip', for a command that changes a headset (open, prox, realign, ready --fix): all, or no
// names, leaves the owner's headset out unless it is named too, and says so)
function namesOf(args, fl, { none = 'all', owner = '' } = {}) {
  const known = Object.keys(fl).sort();
  if (!args.length || args.includes('all')) {
    if (!args.length && none === 'refuse') throw new Fail('Say which: a name, several, or all (' + (known.join(', ') || 'none named yet') + ').');
    if (owner !== 'skip') return known;
    const named = new Set(args.map((x) => String(x).toLowerCase()));
    const bad = [...named].filter((n) => n !== 'all' && !Object.hasOwn(fl, n));
    if (bad.length) throw new Fail('Not a named headset: ' + bad.join(', ') + '. Named: ' + known.join(', ') + '.');
    const out = known.filter((n) => !fl[n].owner || named.has(n)), left = known.filter((n) => !out.includes(n));
    if (left.length) warn(left.join(', ') + (left.length > 1 ? ' are' : ' is') + " marked as the owner's headset: left out (name " + (left.length > 1 ? 'them' : 'it') + ' with all to include ' + (left.length > 1 ? 'them' : 'it') + ': fleet ' + F.sub + ' ... all ' + left.join(' ') + ').');
    return out;
  }
  const want = [...new Set(args.map((x) => x.toLowerCase()))], bad = want.filter((n) => !Object.hasOwn(fl, n));
  if (bad.length) throw new Fail('Not a named headset: ' + bad.join(', ') + '. Named: ' + (known.join(', ') || 'none yet (fleet add <name>)') + '.');
  return want;
}

// ---------- reaching every named headset ----------

// [{ name, rec, d (adb's entry, with hw: its serial number) or null, why (when null), note }], and the Quests no name holds
export async function reach(names, { connect = true } = {}) {
  const fl = fleetCfg();
  const items = names.map((n) => ({ name: n, rec: fl[n], d: null, why: '', note: '', tried: null }));
  let all = await listDevices();
  const readyAt = (a) => all.some((d) => d.serial === a && d.state === 'device');
  if (connect) await Promise.all(items.map(async (it) => { if (it.rec.addr && !readyAt(it.rec.addr)) it.tried = await connectQuiet(it.rec.addr, 6000); }));
  if (items.some((it) => it.tried)) all = await listDevices();
  // (an address that no longer answers: the headset by its serial in adb's mDNS, at its new address)
  const lost = connect ? items.filter((it) => it.rec.addr && !readyAt(it.rec.addr)) : [];
  if (lost.length) {
    const md = await mdnsList();
    const moved = {};
    for (const it of lost) {
      const e = md.find((m) => mdnsHas(m, it.rec.serial) && connectType(m.type) && m.addr !== it.rec.addr);
      if (!e) continue;
      const c = await connectQuiet(e.addr, 6000);
      if (!c.ok) continue;
      it.note = 'found again at ' + e.addr + ' (was ' + it.rec.addr + '; remembered)';
      fl[it.name].addr = e.addr; fl[it.name].at = new Date().toISOString(); moved[it.name] = fl[it.name];
    }
    if (Object.keys(moved).length) { saveFleet(moved); all = await listDevices(); }
  }
  const ready = all.filter((d) => d.state === 'device');
  const addrs = new Set(items.map((it) => it.rec.addr));
  await Promise.all(ready.map(async (d) => { d.hw = isQuest(d) || addrs.has(d.serial) ? await hwSerial(d.serial) : ''; }));
  for (const it of items) {
    const r = it.rec;
    // (by its serial number; an entry whose number cannot be read counts only at its own remembered address. An address that
    // answers with another headset's number is another headset, whose lease took the address)
    const c = ready.filter((d) => (d.hw ? d.hw === r.serial : d.serial === r.addr || d.serial === r.serial));
    c.sort((x, y) => (y.serial === r.addr) - (x.serial === r.addr) || (y.net ? 1 : 0) - (x.net ? 1 : 0));
    it.d = c[0] || null;
    if (it.d && !it.d.net && r.addr) it.note = 'on the cable; its Wi-Fi address ' + r.addr + ' does not answer' + (it.tried ? ' (' + it.tried.text + ')' : '');
    if (!it.d) it.why = whyNot(it, all);
  }
  const held = new Set(items.filter((it) => it.d).map((it) => it.d.hw || it.d.serial)), serials = new Set(Object.values(fl).map((r) => r.serial)), seen = new Set();
  const others = ready.filter((d) => isQuest(d) && !held.has(d.hw || d.serial) && !serials.has(d.hw) && !seen.has(d.hw || d.serial) && seen.add(d.hw || d.serial));
  return { items, others };
}
function whyNot(it, all) {
  const r = it.rec, n = it.name, e = all.find((d) => d.serial === r.addr), t = it.tried;
  if (e && e.state === 'unauthorized') return 'it answers at ' + r.addr + ' but has not allowed this computer: put it on, allow the debugging question (tick Always allow), then run this again.';
  if (t && t.refused) {
    return r.how === 'pair'
      ? r.addr + ' refused (' + t.text + '): its Wireless debugging is off (after a restart, or switched off). Turn it on again in its developer settings; if it asks, pair again: node tools/bench/adb/adb.mjs fleet pair ' + n + ' <host:port> <code>'
      : r.addr + ' refused (' + t.text + '): wireless adb is off after a restart. Plug it in once and run: node tools/bench/adb/adb.mjs fleet add ' + n;
  }
  return 'it does not answer at ' + r.addr + (t ? ' (' + t.text + ')' : e ? ' (adb lists it as ' + e.state + ')' : '') + ': is it switched on, awake and on the same Wi-Fi as this computer?';
}
export const runOf = (d) => { const f = (args, o) => adbRaw(['-s', d.serial].concat(args), o); f.key = d.serial; return f; };
const cantLine = (it) => label(it.name, it.rec) + ': cannot be reached: ' + it.why;
// the reached ones, with a line for each not reached (code 3 when any)
export async function reached(names) {
  const R = await reach(names);
  let code = 0;
  for (const it of R.items) {
    if (it.note) (F.json ? warn : say)(it.name + ': ' + it.note + '.');   // (--json: stdout holds the JSON alone)
    if (!it.d) { warn(cantLine(it)); code = 3; }
  }
  return { R, ok: R.items.filter((it) => it.d), code };
}

// ---------- DevTools, per headset (adb forward tcp:0 to Quest Browser's socket) ----------

// (EV, refactor 0a) Forwards in scopes: a scope's forwards end together (done()), and one forward per headset and socket is
// kept while its scope lasts (port()), so a loop that looks for a page does not pile them up. Each CLI command uses FW; the
// console gives each headset and each action a scope of its own, so one action's end never cuts another's forward. Ctrl+C
// and main's end close every scope (endScopes)
const SCOPES = new Set();
export function fwdScope() {
  const L = [], ports = new Map(), k = (run, sock) => (run.key || '') + '|' + sock;
  const s = {
    add(run, port, sock) { L.push([run, port]); if (sock) ports.set(k(run, sock), port); },
    port(run, sock) { return ports.get(k(run, sock)) || 0; },
    drop(run, sock) { ports.delete(k(run, sock)); },
    async done() { ports.clear(); for (const [run, p] of L.splice(0)) await run(['forward', '--remove', 'tcp:' + p], { timeout: 5000 }).catch(() => {}); },
    end() { SCOPES.delete(s); return s.done(); },
  };
  SCOPES.add(s);
  return s;
}
const FW = fwdScope();
async function unforward() { await FW.done(); }
export async function endScopes() { await Promise.all([...SCOPES].map((s) => s.done().catch(() => {}))); }
async function getJson(port, p, ms = 4000) {
  const r = await fetch('http://127.0.0.1:' + port + p, { signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
// (EV, refactor 0d) every page Quest Browser has open, through each of its DevTools sockets (another browser's socket never:
// its /json/version names its package, else the socket's name must be Quest Browser's): { pages: [{ port, id, url, title }],
// why (none: why) }
export async function pagesOf(run, fw = FW) {
  const r = await run(['shell', 'cat', '/proc/net/unix'], { timeout: 8000 });
  if (!r.ok) return { pages: [], why: 'adb could not read its sockets (' + firstLine(r) + ')' };
  const socks = parseSockets(r.out).filter((s) => !/webview/.test(s));
  if (!socks.length) return { pages: [], why: 'Quest Browser offers no DevTools socket: it is closed' };
  const pages = [];
  for (const s of socks) {
    let port = fw.port(run, s), ver = null, alive = false;
    if (port) { try { ver = await getJson(port, '/json/version', 3000); alive = true; } catch { fw.drop(run, s); port = 0; } }
    if (!port) {
      const f = await run(['forward', 'tcp:0', 'localabstract:' + s], { timeout: 8000 });
      port = parseInt(String(f.out).trim(), 10);
      if (!f.ok || !(port > 0)) continue;
      fw.add(run, port, s);
    }
    if (!alive) { try { ver = await getJson(port, '/json/version', 3000); } catch {} }
    const pkg = ver && typeof ver['Android-Package'] === 'string' ? ver['Android-Package'] : '';
    if (pkg ? pkg !== BROWSER : !(s === 'chrome_devtools_remote' || s.startsWith(BROWSER))) continue;
    let list;
    try { list = await getJson(port, '/json/list'); } catch { continue; }
    for (const t of Array.isArray(list) ? list : []) if (t && t.type === 'page' && typeof t.url === 'string' && typeof t.id === 'string') pages.push({ port, id: t.id, url: t.url, title: typeof t.title === 'string' ? t.title : '' });
  }
  return { pages, why: pages.length ? '' : 'Quest Browser has no page open' };
}
// the page of `site` in Quest Browser; `rank` orders several pages of the site
async function pageOf(run, site, rank = () => 0, fw = FW) {
  const P = await pagesOf(run, fw);
  if (!P.pages.length) return { why: P.why };
  const mine = P.pages.filter((t) => t.url.startsWith(site)).sort((x, y) => rank(y.url) - rank(x.url));
  if (mine[0]) return { port: mine[0].port, target: mine[0] };
  return { why: 'no page of ' + site + ' is open (Quest Browser shows ' + P.pages.length + ' other page' + (P.pages.length > 1 ? 's' : '') + ')' };
}
const roomFirst = (u) => (/[#&]s=[A-Za-z]{3}\b/.test(u) ? 2 : benchWord(String(u).replace(/^[^#]*/, '')) === 'on' ? 1 : 0);
export const wsOf = (p) => 'ws://127.0.0.1:' + p.port + '/devtools/page/' + p.id;
export async function evalOn(cdp, expr, ms = 6000) {
  const r = await cdp.send('Runtime.evaluate', { expression: expr, returnByValue: true }, ms);
  if (r.exceptionDetails) return { err: ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text || 'an error').split('\n')[0] };
  return { v: r.result ? r.result.value : undefined };
}
async function withPage(run, site, rank, f, fw = FW) {
  const p = await pageOf(run, site, rank, fw);
  if (!p.target) return { why: p.why };
  let cdp;
  try { cdp = await Cdp.open(wsOf(p.target)); } catch (e) { return { why: 'DevTools: ' + e.message }; }
  try { return Object.assign({ url: p.target.url }, await f(cdp)); } catch (e) { return { why: 'DevTools: ' + e.message }; } finally { cdp.close(); }
}
// (EV) The tab the wearer sees: one page as it is; of several, the focused one (EXPR_VIS), else a visible one, else a page of
// site, else the first. { page, tabs } or { why }
export const EXPR_VIS = '({ v: document.visibilityState, f: document.hasFocus(), r: document.readyState })';
export async function shownTab(run, site, fw = FW) {
  const P = await pagesOf(run, fw);
  if (!P.pages.length) return { why: P.why };
  if (P.pages.length === 1) return { page: P.pages[0], tabs: 1 };
  const look = await Promise.all(P.pages.map(async (p) => {
    let c = null;
    try { c = await Cdp.open(wsOf(p), 4000); const r = await evalOn(c, EXPR_VIS, 3000); return r.v || null; } catch { return null; } finally { if (c) c.close(); }
  }));
  let i = look.findIndex((x) => x && x.f);
  if (i < 0) i = look.findIndex((x) => x && x.v === 'visible');
  if (i < 0) i = P.pages.findIndex((p) => p.url.startsWith(site));
  return { page: P.pages[Math.max(0, i)], tabs: P.pages.length };
}

// The app's HOST, as an evaluate in the page sees it: index.html declares it with const at the top of a classic script, a
// global binding that is no property of window (window.HOST is undefined in the real app: the line-up, Re-align and fleet
// open's "this app" saw nothing on a headset until the EV look's second round, the owner's five-minute check of 10 December);
// window.HOST kept for a page that sets it so
const HOST_JS = "((typeof HOST !== 'undefined' && HOST) || window.HOST || null)";
// The page's line-up, read only (HOST.collab's guide() and staff(), HOST.room's state; shared.js): the room, its connection,
// the session, how this headset lines up, whether it was checked, how far it is from another's calibration; and the bench
// page's id and the release. Returned by value. Works with the room's socket lost: it is the headset's own reading.
export const EXPR_LU = "(() => { const H = " + HOST_JS + "; if (!H) return null; " +
  "const g = (f, d) => { try { const v = f(); return v === undefined || v === null ? d : v; } catch (e) { return d; } }; " +
  "const C = H.collab || null, R = H.room || null, B = g(() => H.bench.state(), null), G = C ? g(() => C.guide(), null) : null, S = C ? g(() => C.staff(), null) : null, L = G && G.status ? G.status : null; " +
  "return { rel: g(() => 'networks-v' + H.shell.n, ''), hs: B && typeof B.hs === 'string' ? B.hs : '', bench: B && B.on ? String(B.phase || '') : '', " +
  "xr: H.session ? (/ar/i.test(H.mode || '') && !/vr/i.test(H.mode || '') ? 'ar' : 'vr') : '', story: String(H.curKey || ''), " +
  "code: C ? String(g(() => C.code, '') || '') : '', status: C ? String(g(() => C.status, '') || '') : '', via: C ? String(g(() => C.via, '') || '') : '', who: C ? String(g(() => C.name, '') || '') : '', " +
  "end: C ? String(g(() => C.endWhy, '') || '') : '', last: C ? String(g(() => C.joins().code, '') || '') : '', " +
  "room: R ? { state: String(g(() => R.state, '') || ''), aligned: !!g(() => R.aligned, false), src: String(g(() => R.src, '') || '') } : null, " +
  "lu: L ? { k: L.k, h: L.h, w: L.w, c: L.c, text: L.text } : null, out: S && S.lu ? S.lu : null, lined: G && Array.isArray(G.lined) ? G.lined : null }; })()";
// Re-align now (the menu's Re-align, HOST.room.realignNow): acts at once, without asking the wearer
export const EXPR_REALIGN = "(() => { const H = " + HOST_JS + "; if (!H || !H.room || typeof H.room.realignNow !== 'function') return { done: false, why: 'the page has no Re-align (not the app, or an older one)' }; " +
  "if (!H.collab || !H.collab.code) return { done: false, why: 'not in a shared room' }; if (!H.session) return { done: false, why: 'not in AR or VR: nothing to line up' }; " +
  "H.room.realignNow(); return { done: true }; })()";
// (EV, SPEC 42.1) What fleet open evaluates in a page besides EXPR_LU and EXPR_VIS: four fixed function texts (written as
// functions here, sent as their source), nothing typed by a person but FIND_AR's one argument, JSON of --press's words (or,
// for its check just before the press, of the picked button's place as FIND_AR itself gave it).
// The XR hook: once per document, XRSystem's requestSession wrapped so the page's own AR start is seen (asked, on, refused,
// ended) and nothing it does changes: the wrapper calls the page's function at once (the press's user gesture kept) and
// returns its promise. An accessor on XRSystem.prototype, so a page that sets its own requestSession later (a polyfill, a
// stub) is wrapped too. Installed before the page loads (Page.addScriptToEvaluateOnNewDocument, on the socket fleet open keeps)
// and again once it has loaded. 'set', 'kept' (there already) or 'none' (this browser offers no WebXR here)
function xrHook() {
  const K = Symbol.for('fleet.xr');
  let r = window[K];
  if (!r) { r = { hooked: false, early: document.readyState === 'loading', since: Date.now(), calls: 0, mode: '', state: '', at: 0, vis: '', err: '', req: [], opt: [] }; try { Object.defineProperty(window, K, { value: r, configurable: true }); } catch (e) { window[K] = r; } }
  if (r.hooked) return 'kept';
  const X = window.XRSystem;
  if (!X || !X.prototype) return 'none';
  const list = (a) => { try { return Array.from(a || []).map(String).slice(0, 8); } catch (e) { return []; } };
  const why = (e) => String((e && e.name) || 'Error') + ': ' + String((e && e.message) || e).slice(0, 120);
  const wrap = (f) => function (mode, opts) {
    r.calls++; r.mode = String(mode); r.state = 'asked'; r.at = Date.now(); r.err = ''; r.vis = '';
    r.req = list(opts && opts.requiredFeatures); r.opt = list(opts && opts.optionalFeatures);
    let p;
    try { p = f.apply(this, arguments); } catch (e) { r.state = 'refused'; r.err = why(e); throw e; }
    Promise.resolve(p).then((s) => {
      r.state = 'on';
      try { r.vis = String(s.visibilityState || ''); s.addEventListener('visibilitychange', () => { r.vis = String(s.visibilityState || ''); }); s.addEventListener('end', () => { r.state = 'ended'; }); } catch (e) {}
    }, (e) => { r.state = 'refused'; r.err = why(e); });
    return p;
  };
  const hook = (o) => {
    const d = Object.getOwnPropertyDescriptor(o, 'requestSession');
    let w = d && typeof d.value === 'function' ? wrap(d.value) : d ? d.value : undefined;
    Object.defineProperty(o, 'requestSession', { configurable: true, enumerable: d ? d.enumerable : false, get() { return w; }, set(f) { w = typeof f === 'function' ? wrap(f) : f; } });
  };
  try {
    hook(X.prototype);
    const n = navigator.xr;
    if (n && Object.prototype.hasOwnProperty.call(n, 'requestSession')) hook(n);
    r.hooked = true;
    return 'set';
  } catch (e) { return 'none'; }
}
export const EXPR_XRHOOK = '(' + xrHook.toString() + ')()';
// the hook's record, read: { hooked, calls, mode, state (asked, on, refused, ended), ago (ms since asked), vis (the session's
// visibilityState), err, req, opt, early (set before the page's own scripts ran: a session it started is seen), hookedAgo (ms
// since the hook was set, by the headset's own clock) } or null (no hook in this document)
export const EXPR_XRSEEN = "(() => { const r = window[Symbol.for('fleet.xr')]; return r ? { hooked: !!r.hooked, early: !!r.early, calls: r.calls, mode: r.mode, state: r.state, ago: r.at ? Date.now() - r.at : null, hookedAgo: r.since ? Date.now() - r.since : null, vis: r.vis, err: r.err, req: r.req, opt: r.opt } : null; })()";
// (EV look, ar-press pw-9) the button picked (findAr keeps it) clicked by a script, run by DevTools as a person's gesture
export const EXPR_PICKCLICK = "(() => { const b = window[Symbol.for('fleet.pick')]; if (!b || !b.isConnected) return 'gone'; b.click(); return 'ok'; })()";
// the document: its address, title, readyState, and whether it is this app (HOST.shell)
export const EXPR_DOC = "(() => { const H = " + HOST_JS + "; return { url: location.href, title: document.title, r: document.readyState, app: !!(H && H.shell) }; })()";
// (EV, the owner's check of 10 December: benchOff above) bench mode kept in this page's storage forgotten when the page runs
// without it, as the page's own switch-off does: { on (bench mode on now: nothing forgotten), kept (it was kept), err }
export const EXPR_BENCHFORGET = "(() => { const H = " + HOST_JS + "; let on = false, kept = false; try { const b = H && H.bench && H.bench.state ? H.bench.state() : null; on = !!(b && b.on); } catch (e) {} " +
  "try { kept = localStorage.getItem('benchOn') != null; if (kept && !on) localStorage.removeItem('benchOn'); } catch (e) { return { on, kept, err: String((e && e.name) || e) }; } return { on, kept }; })()";
// (EV review of the second fix round) the address's &fresh taken out once the page has joined its room (shared.js reads it at
// every load: a reload would reset the settings again), as the app's own room address leaves it out: 'dropped' or 'none'
export const EXPR_FRESHDROP = "(() => { const h = location.hash, w = h.replace(/^#/, '').split('&'); if (!w.includes('fresh')) return 'none'; " +
  "history.replaceState(history.state, '', location.pathname + location.search + '#' + w.filter((x) => x && x !== 'fresh').join('&')); return 'dropped'; })()";
// (EV, the owner's check of 10 December: a second try found no button at all, and the line could not say why) why this app
// shows no Enter AR to press: its #btnAR missing, hidden (the shell shows it only once the browser says it offers AR), in the
// top bar's More (a narrow bar) or not drawn; the bench bar and the bench card shown; bench mode's phase; WebXR; a session
export const EXPR_ARWHY = "(() => { const H = " + HOST_JS + ", g = (f, d) => { try { const v = f(); return v === undefined || v === null ? d : v; } catch (e) { return d; } }; " +
  "const seen = (e) => !!e && !e.hidden && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().width > 0; " +
  "const b = document.getElementById('btnAR'), t = document.getElementById('top'), st = g(() => H.bench.state(), null); " +
  "return { btn: !b ? 'none' : b.hidden ? 'hidden' : b.classList.contains('ovf') ? 'more' : seen(b) ? 'shown' : 'unseen', top: seen(t), bar: seen(document.getElementById('benchBar')), card: seen(document.getElementById('benchCard')), " +
  "bench: st && st.on ? String(st.phase || 'on') : '', webxr: !!navigator.xr, session: !!g(() => H.session, null) }; })()";
// the words for EXPR_ARWHY's answer: what the page shows instead of a button to press, and what to do
export function arWhyWords(a, n) {
  if (!a) return 'the page shows no Enter AR button, and did not say why (look: fleet shot ' + n + ').';
  if (a.bench) return 'it is the bench page (bench mode on, ' + a.bench + (a.bar ? ', its bar over the top bar' : '') + (a.card ? '' : '; its own Enter AR shows only while it waits for the headset view') +
    '): nothing pressed. Open the app again from this computer (it now comes up with bench mode off), or Bench page to leave it to the bench.';
  if (!a.webxr) return 'this browser offers no WebXR on this page: no Enter AR to press.';
  if (a.btn === 'none') return 'the page has no Enter AR button (#btnAR): not this app\'s page itself, or an older one. Look: fleet shot ' + n + '.';
  if (a.btn === 'hidden') return 'its Enter AR is still hidden: the shell shows it only once the headset\'s browser says it offers AR here, and it has not (yet). Look (fleet shot ' + n + '), then Enter AR again.';
  if (a.btn === 'more') return 'its Enter AR is in the top bar\'s More (the bar is too narrow to show it): press More, then Enter AR, on the headset.';
  if (!a.top) return 'its top bar is not shown (a box or a story in focus over it?), so Enter AR is not either. Look: fleet shot ' + n + '.';
  return 'its Enter AR is not drawn (no size on the page). Look: fleet shot ' + n + '.';
}
// The button to press for AR, or why none (EV, SPEC 42.1; the rule in words there). o: { press: the words --press names, or
// null; bench: the bench page's #benchEnter alone; look: 'stop', only whether a shown button now says to stop or exit AR;
// check: { left, top } of the button picked, AR_CHECK below }.
// Buttons only (button, [role=button], input type button or submit, three.js's #ARButton, A-Frame's .a-enter-ar-button), in
// the page and its open shadow roots (EV look, ar-press pw-7: a frame's buttons are not looked at, its address said as data);
// an element inside a link (a[href] around it) is a link (pw-1); a link only when --press names it and it stays in this page (a
// # or javascript: address, no other window): a link to another page is never pressed (its address is said instead, as data,
// never inside a command: console-lockdown sec-1). Shown: displayed, visible, not disabled or aria-disabled, no inert or
// aria-hidden around it, the opacities around it above 5 % together (pw-5). An element's words: its text, else aria-label,
// title or value, leading signs dropped. With --press: its words equal, then its words leading (a whole word, the rest no
// stop, help or take-away word: pw-4), buttons before links over both (pw-4; the second fix round: a link whose words equal it
// never before a button leading with them). Without: this app's #xrgo when it says AR, then its #btnAR; then
// #ARButton; then words that are Enter, Start, Launch, View in, Open in, Try (in), Go to or Switch to, then AR, MR, mixed
// reality, augmented reality or passthrough, at most with mode, session, experience, view or now after them and signs (score
// 3; EV review: anchored at the end, so Try AR filters or Start AR tutorial is never pressed, only said), or AR (in capitals)
// or those words alone (score 2; a bare AR that is a language switch is not: lang or hreflang on it or around it, a
// language, locale or i18n name around it, or language codes or names beside it: pw-2), or (score 1, the owner's "any button
// saying AR", owners-day ow-5) the one button of at most five words with AR or MR in capitals, mixed reality, augmented
// reality or passthrough in it and no word of help, learning, shopping, settings or stopping (Learn about AR, AR glasses
// shop, AR off: never); never words saying stop, exit, leave, end, close, off or not supported, nor (the second fix round)
// words that take something away or turn it off: cancel, hide, remove, reset, delete, dismiss, clear, undo, disable,
// deactivate, unload, uninstall, turn off, switch off, share, download, report (Remove AR, Cancel AR: never); then .a-enter-ar-button; ties
// by document order. Out of view: scrolled into view once. Then the hit test (EV review): the element on top at the button's
// centre, looked for through open shadow roots, must be the button or inside it, or a wrapper around it that is not the page
// itself (a button that lets the press through to its own wrapper, pw-6), else covered names what is on top (a cookie banner,
// a dialog, a sticky header: a press there would go to it) and nothing is pressed. The element picked is kept on the window
// under Symbol.for('fleet.pick') for AR_CHECK, the same hit test again just before the press (pw-6). JSON of { how ('app',
// 'bench', 'three', 'words', 'aframe', 'press', '' none), text, id, tag, covered, others (up to 3 other elements saying AR,
// VR or XR; a language switch marked so), frames (up to 3 frames' addresses, origin and path), link (when a link was named
// and leaves), the rectangle with the window and the pinch zoom as pressPoint reads them }
function findAr(o) {
  o = o || {};
  const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const lead = (s) => s.replace(/^[^\p{L}\p{N}]+/u, '');
  const words = (e) => lead(norm(e.innerText || e.textContent) || norm(e.getAttribute('aria-label')) || norm(e.getAttribute('title')) || norm(e.value));
  const up = (e) => e.parentElement || (e.parentNode && e.parentNode.host) || null;
  const shown = (e) => {
    if (!e || e.disabled || e.hidden || e.getAttribute('aria-disabled') === 'true') return false;
    try { if (e.matches(':disabled')) return false; } catch (x) {}
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    let op = 1;
    for (let x = e; x && x.nodeType === 1; x = up(x)) {
      if (x.hasAttribute('inert') || x.getAttribute('aria-hidden') === 'true') return false;
      op *= +(x === e ? cs : getComputedStyle(x)).opacity;
      if (!(op > 0.05)) return false;
    }
    const r = e.getBoundingClientRect();
    return r.width >= 1 && r.height >= 1;
  };
  const BTN = 'button, [role=button], input[type=button], input[type=submit], #ARButton, .a-enter-ar-button';
  const STOP = /\b(stop|exit|leave|end|quit|close|off)\b|not supported|unsupported|not available|not allowed/i;
  const DOC = /\b(learn|about|tutorial|guide|help|info|information|how|what|why|faq|filters?|glasses|shop|buy|store|price|more|read|watch|video|settings?|language|disable)\b/i;
  // (EV review of the second fix round: a button that takes something away or turns it off, never an AR start; kept apart from
  // STOP, which also tells a page now in AR by its stop button, so a Remove AR model is never read as one)
  const NOPE = /\b(cancel|hide|remove|reset|delete|dismiss|clear|undo|disabled?|deactivate|unload|uninstall|turn off|switch off|share|download|report)\b/i;
  const LEAD = /^(enter|start|launch|view in|open in|try in|try|go to|switch to)\s+(ar|mr|mixed reality|augmented reality|passthrough)(\s+(mode|session|experience|view|now))?[^\p{L}\p{N}]*$/iu;
  const ONLY = (w) => /^AR[^\p{L}\p{N}]*$/u.test(w) || /^(mixed reality|augmented reality|passthrough)[^\p{L}\p{N}]*$/iu.test(w);
  const HAS = /\b(AR|MR)\b|mixed reality|augmented reality|passthrough/;
  const HASI = /mixed reality|augmented reality|passthrough/i;
  const SAYS = /\b(ar|vr|xr)\b|mixed reality|augmented reality|virtual reality|passthrough/i;
  const LANGS = /^(ar|en|de|fr|es|it|nl|pt|ru|zh|ja|ko|tr|pl|sv|da|fi|nb|nn|no|cs|el|he|hi|fa|ur|uk|ro|hu|id|ms|th|vi|bg|hr|sr|sk|sl|et|lv|lt|ca|eu|gl|ga|is)([-_][a-z]{2})?$|^(english|deutsch|français|francais|español|espanol|italiano|nederlands|português|portugues|polski|türkçe|turkce|русский|中文|日本語|한국어|العربية|عربي)$/i;
  // (the whole tree: the page and every open shadow root in it, in document order within each)
  const deep = (sel) => { const out = []; const walk = (root) => { for (const e of root.querySelectorAll(sel)) out.push(e); for (const h of root.querySelectorAll('*')) if (h.shadowRoot) walk(h.shadowRoot); }; walk(document); return out; };
  const linkOf = (e) => { for (let x = e; x && x.nodeType === 1; x = up(x)) if (x.matches('a[href]')) return x === e && e.matches('#ARButton, .a-enter-ar-button') ? null : x; return null; };
  const leaves = (a) => {
    if ((a.target || '_self') !== '_self') return true;
    try { const u = new URL(a.getAttribute('href'), location.href); return !(u.protocol === 'javascript:' || (u.origin === location.origin && u.pathname === location.pathname && u.search === location.search)); } catch (x) { return true; }
  };
  // (a bare AR that is a language switch: lang or hreflang on it or within three levels around it, a name around it saying
  // language, locale or i18n, or a language code or name on another button or link beside it)
  const langish = (e) => {
    let x = e;
    for (let i = 0; x && x.nodeType === 1 && i < 4; x = up(x), i++) {
      if (x.hasAttribute('hreflang') || (x.tagName !== 'HTML' && x.hasAttribute('lang'))) return true;
      const t = ((x.id || '') + ' ' + (typeof x.className === 'string' ? x.className : '') + ' ' + (x.getAttribute('aria-label') || '')).toLowerCase();
      if (/lang|locale|i18n|translat/.test(t)) return true;
    }
    for (let p = up(e), i = 0; p && i < 2; p = up(p), i++) for (const s of p.querySelectorAll(BTN + ', a[href]')) if (s !== e && !s.contains(e) && LANGS.test(words(s)) && !/^ar$/i.test(words(s))) return true;
    return false;
  };
  // (AR_CHECK: the element picked, looked at again just before the press: still there, not moved, nothing on top)
  if (o.check) {
    const b = window[Symbol.for('fleet.pick')];
    if (!b || !b.isConnected || !shown(b)) return JSON.stringify({ gone: true });
    const r = b.getBoundingClientRect();
    return JSON.stringify({ covered: arTop(b, r), moved: Math.abs(r.left - (+o.check.left || 0)) > 2 || Math.abs(r.top - (+o.check.top || 0)) > 2 });
  }
  const all = deep(BTN + ', a[href]').filter(shown).map((e) => { const l = linkOf(e); return { e, w: words(e), link: l, lang: false }; });
  for (const c of all) if (/^ar$/i.test(c.w) && langish(c.e)) c.lang = true;
  if (o.look === 'stop') { const s = all.find((c) => !c.link && STOP.test(c.w) && SAYS.test(c.w)); return JSON.stringify({ stop: s ? s.w.slice(0, 40) : '' }); }
  let pick = null, how = '';
  const own = (e) => (e && shown(e) && !linkOf(e) ? e : null);
  if (o.bench) { const b = own(document.querySelector('#benchEnter')); if (b) { pick = { e: b, w: words(b) }; how = 'bench'; } }
  else if (typeof o.press === 'string' && o.press) {
    const t = norm(o.press).toLowerCase();
    // (buttons first, a language switch after them, links last; within each the words equal, then leading)
    const rank = (c) => (c.link ? 2 : c.lang ? 1 : 0);
    const eq = all.filter((c) => c.w.toLowerCase() === t);
    const ld = all.filter((c) => { const l = c.w.toLowerCase(), rest = l.slice(t.length); return l.startsWith(t) && l !== t && !/[\p{L}\p{N}]/u.test(l.charAt(t.length)) && !STOP.test(rest) && !DOC.test(rest) && !NOPE.test(rest); });
    // (EV review of the second fix round: the rank first over both groups, so a link whose words equal --press never wins over
    // a button that leads with them; within a rank the words equal before leading, then document order)
    pick = [...eq.map((c) => [c, 0]), ...ld.map((c) => [c, 1])].map(([c, k], i) => [c, rank(c) * 4 + k, i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map((x) => x[0])[0] || null;
    if (pick && pick.link && leaves(pick.link)) {
      let to = '';
      try { const u = new URL(pick.link.getAttribute('href'), location.href); to = u.origin + u.pathname; } catch (x) {}
      return JSON.stringify({ how: '', text: pick.w.slice(0, 40), link: to.slice(0, 200) || '(another window)', others: [] });
    }
    how = pick ? 'press' : '';
  } else {
    const btns = all.filter((c) => !c.link);
    const g = own(document.querySelector('#xrgo')), a = own(document.querySelector('#btnAR')), th = own(document.querySelector('#ARButton'));
    if (g && /\bAR\b/.test(g.textContent || '')) { pick = { e: g, w: words(g) }; how = 'app'; }
    else if (a) { pick = { e: a, w: words(a) }; how = 'app'; }
    else if (th && !STOP.test(words(th))) { pick = { e: th, w: words(th) }; how = 'three'; }
    else {
      let best = 0;
      for (const c of btns) { if (STOP.test(c.w) || NOPE.test(c.w)) continue; const s = LEAD.test(c.w) ? 3 : ONLY(c.w) && !c.lang ? 2 : 0; if (s > best) { best = s; pick = c; } }
      if (!pick) {
        const one = btns.filter((c) => !c.lang && !STOP.test(c.w) && !DOC.test(c.w) && !NOPE.test(c.w) && c.w.split(' ').length <= 5 && (HAS.test(c.w) || HASI.test(c.w)));
        if (one.length === 1) pick = one[0];
      }
      if (pick) how = 'words';
      else { const f = own(document.querySelector('.a-enter-ar-button')); if (f) { pick = { e: f, w: words(f) }; how = 'aframe'; } }
    }
  }
  const others = [...new Set(all.filter((c) => (!pick || (c.e !== pick.e && !c.e.contains(pick.e))) && SAYS.test(c.w)).map((c) => c.w.slice(0, 40) + (c.link ? ' (a link)' : c.lang ? ' (a language switch)' : '')))].slice(0, 3);
  const frames = [...document.querySelectorAll('iframe, frame')].filter(shown).map((f) => { try { const u = new URL(f.src || f.getAttribute('src') || '', location.href); return /^https?:$/.test(u.protocol) ? u.origin + u.pathname : ''; } catch (x) { return ''; } }).filter(Boolean).slice(0, 3);
  if (!pick) return JSON.stringify({ how: '', text: '', others, frames });
  const b = pick.e;
  let r = b.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  if (!(cx >= 0 && cx < innerWidth && cy >= 0 && cy < innerHeight)) { try { b.scrollIntoView({ block: 'center', inline: 'center' }); } catch (x) {} r = b.getBoundingClientRect(); }
  try { Object.defineProperty(window, Symbol.for('fleet.pick'), { value: b, configurable: true, writable: true }); } catch (x) {}
  const covered = arTop(b, r);
  const v = window.visualViewport;
  return JSON.stringify({ how, text: pick.w.slice(0, 40), id: b.id || '', tag: b.tagName.toLowerCase(), covered, others, frames, left: r.left, top: r.top, width: r.width, height: r.height, vw: innerWidth, vh: innerHeight, dpr: devicePixelRatio,
    scale: v ? v.scale : 1, ox: v ? v.offsetLeft : 0, oy: v ? v.offsetTop : 0, w: v ? v.width : innerWidth, h: v ? v.height : innerHeight });
  // the hit test at the button's centre: '' (the press reaches it, or a wrapper of it) or what is on top instead, in words
  function arTop(b, r) {
    const hx = r.left + r.width / 2, hy = r.top + r.height / 2;
    if (!(hx >= 0 && hx < innerWidth && hy >= 0 && hy < innerHeight)) return '';
    let top = document.elementFromPoint(hx, hy);
    for (let i = 0; top && top.shadowRoot && i < 8; i++) { const t2 = top.shadowRoot.elementFromPoint(hx, hy); if (!t2 || t2 === top) break; top = t2; }
    if (!top) return '';
    for (let x = top; x && x.nodeType === 1; x = up(x)) if (x === b) return '';
    for (let x = b; x && x.nodeType === 1; x = up(x)) if (x === top) return top === document.body || top === document.documentElement ? 'the page itself (the button lets no press through)' : '';
    try { const bb = top.closest && top.closest('#benchBar'); if (bb) top = bb; } catch (x) {}   // (any part of this app's bench bar named as the bar: fleet open says it in its own words)
    const t = words(top);
    return (top.tagName.toLowerCase() + (top.id ? '#' + top.id : '') + (t ? ' "' + t.slice(0, 30) + (t.length > 30 ? '...' : '') + '"' : '')).slice(0, 70);
  }
}
export const FIND_AR = findAr.toString();
export const findArExpr = (o) => '(' + FIND_AR + ')(' + JSON.stringify(o || {}) + ')';

// the line-up in words (shared.js's lineUp: k ok, wait, no, away, alone, off; h marks, shared, origin, trackers)
const HOW = { marks: 'its own spots', shared: 'the shared space', origin: "the room's origin", trackers: "the PC's trackers" };
const CONN = { open: 'connected', connecting: 'LOST: reconnecting', auth: "waits for the relay's password", refused: 'refused', off: 'off', older: 'an older room version', newer: 'a newer room version', done: 'ended' };
export function luWords(x) {
  if (!x) return { room: '', conn: '', lined: 'not the app', how: '', checked: '', others: '', text: '' };
  const L = x.lu || {}, o = x.out || {};
  const lined = !x.code ? 'not in a room' : !x.xr ? 'no session' : { ok: 'yes', wait: 'lining up', no: 'NO', away: 'elsewhere', alone: 'on its own', off: 'no' }[L.k] || '?';
  // (how it was checked, in shared.js's luLine words less its leading "checked": a distance at spot A or B, by eye, with someone)
  const ck = Number.isFinite(o.c) ? o.c + ' cm' + (o.ck === 'a' || o.ck === 'b' ? ' at spot ' + o.ck.toUpperCase() : '') : o.ck === 'e' ? 'by eye' : o.ck === 'a' || o.ck === 'b' ? 'at spot ' + o.ck.toUpperCase() : o.ck === 'p' ? 'with someone' : x.code && x.xr ? 'not yet' : '';
  return { room: x.code || '', conn: x.code ? CONN[x.status] || x.status || '?' : '', lined, how: HOW[L.h] || '', checked: ck,
    others: Number.isFinite(o.cm) ? o.cm + ' cm from another\'s calibration' : '', text: x.code && x.xr ? String(L.text || '') : '' };
}
export const luRead = (run, site = F.site, fw = FW) => withPage(run, site, roomFirst, async (cdp) => { const r = await evalOn(cdp, EXPR_LU); return r.err ? { why: 'the page: ' + r.err } : { x: r.v || null }; }, fw);

// ---------- add, pair, forget ----------

async function wifiIp(run) {
  for (const args of [['shell', 'ip', '-f', 'inet', 'addr', 'show', 'wlan0'], ['shell', 'ip', 'route'], ['shell', 'getprop', 'dhcp.wlan0.ipaddress']]) {
    const r = await run(args, { timeout: 8000 });
    const ip = r.ok ? parseWifiIp(r.out) : '';
    if (ip) return ip;
  }
  return '';
}
function checkName(n) {
  const w = nameWhy(String(n || '').toLowerCase());
  if (!n) throw new Fail('Give the headset a name, such as q3a.\n\n' + USAGE);
  if (w) throw new Fail(w[0].toUpperCase() + w.slice(1) + '.');
  return n.toLowerCase();
}
// the name may take this headset: refused when the name is another headset's, or this headset already has another name (but
// `from`, the name a rename leaves: fleet setup's, EV review)
function nameFree(fl, n, hw, from = '') {
  if (fl[n] && fl[n].serial !== hw) throw new Fail(n + ' is already another headset (' + label(n, fl[n]) + '). Forget it first (fleet forget ' + n + ') or choose another name.');
  const other = Object.keys(fl).find((k) => k !== n && k !== from && fl[k].serial === hw);
  if (other) throw new Fail('This headset (' + hw + ') is already ' + other + '. Forget that name first (fleet forget ' + other + '), or keep it.');
}
// connect to addr, wait for it to settle, and say what stands in the way: the entry
async function connectTo(addr, what) {
  let c = null;
  for (let i = 0; i < 6; i++) { c = await connectQuiet(addr, 8000); if (c.ok) break; await sleep(1500); }
  if (!c.ok) throw new Fail(what + ' did not answer over Wi-Fi at ' + addr + ' (' + c.text + '). This computer and the headset must be on the same Wi-Fi (a guest network often keeps devices apart).', 3);
  const e = (await settle(addr, 5000)).find((x) => x.serial === addr);
  if (e && e.state === 'unauthorized') throw new Fail(what + ' answered over Wi-Fi at ' + addr + ' but has not allowed this computer yet. Put it on, look for the question about debugging, allow it (tick Always allow), then run this again.', 3);
  if (!e || e.state !== 'device') throw new Fail('adb connected to ' + addr + ' but lists it as ' + (e ? e.state : 'missing') + '. Run this again.', 3);
  return e;
}
// (EV: the owner's mark kept when the same headset is remembered again, as setup does each morning; keep: more to keep, such
// as the mark of a headset renamed; from: the old name of a rename, taken away in the same write as the new one is saved, EV
// review: never a moment with neither)
async function remember(n, e, addr, how, keep = null, from = '') {
  const hw = (await hwSerial(addr)) || e.serial;
  const fl = fleetCfg();
  nameFree(fl, n, hw, from);
  const was = fl[n] && fl[n].serial === hw ? fl[n] : null;
  fl[n] = Object.assign({ addr, serial: hw, model: modelName(e), how, at: new Date().toISOString() }, was && was.owner ? { owner: true } : {}, keep || {});
  saveFleet(Object.assign({ [n]: fl[n] }, from && from !== n && fl[from] && fl[from].serial === hw ? { [from]: null } : {}));
  say(n + ': ' + [fl[n].model, hw].filter(Boolean).join(', ') + ', answers at ' + addr + ' (remembered in ' + configFile() + ').');
  return 0;
}
// (EV, refactor 0c) a headset on the cable (d, its state device) switched to adb over Wi-Fi and remembered by the name: fleet
// add's words, and setup's last step. A Fail (code 3) when it has no Wi-Fi address or does not answer over Wi-Fi. { addr }
// from: the headset's old name when setup renames it (taken away only once the new one is saved)
export async function addOnCable(d, n, { port = F.port, quiet = false, keep = null, from = '' } = {}) {
  const run = runOf(d), hw = (await hwSerial(d.serial)) || d.serial;
  nameFree(fleetCfg(), n, hw, from);
  if (!quiet) say(n + ': ' + modelName(d) + ' on the cable, ' + hw + '.');
  const ip = await wifiIp(run);
  if (!ip) throw new Fail('The headset is on no Wi-Fi (it has no Wi-Fi address). Put it on, join the same Wi-Fi as this computer (Settings, Wi-Fi), then run this again.', 3);
  const addr = ip + ':' + port;
  const t = await run(['tcpip', String(port)], { timeout: 15000 });
  if (!t.ok || /error/i.test(t.out + t.err)) throw new Fail('The headset did not switch its adb to Wi-Fi: ' + firstLine(t) + '.');
  say(n + ': its adb switched to Wi-Fi (port ' + port + '); connecting to ' + addr + ' ...');
  await sleep(2000);   // (adb on the headset restarts)
  const e = await connectTo(addr, 'The headset');
  await remember(n, Object.assign({}, d, { serial: e.serial }), addr, 'tcpip', keep, from);
  return { addr };
}
async function cmdAdd() {
  const n = checkName(F.args[0]);
  if (F.args.length > 1) throw new Fail('add takes one name.\n\n' + USAGE);
  if (F.connect) {   // (adb reaches it over Wi-Fi already: paired before, or switched by another tool)
    const e = await connectTo(F.connect, 'The headset');
    const paired = (await mdnsList()).some((m) => m.addr === F.connect && m.type === '_adb-tls-connect._tcp');
    return await remember(n, e, F.connect, paired ? 'pair' : 'tcpip');
  }
  const all = await listDevices();
  const cable = all.filter((d) => !d.net);
  let d;
  if (F.serial) {
    d = cable.find((x) => x.serial === F.serial);
    if (!d) throw new Fail('No device ' + F.serial + ' on the cable. adb sees: ' + (all.map((x) => x.serial + ' (' + (modelName(x) || x.state) + ')').join('; ') || 'nothing') + '.', 3);
  } else {
    const q = cable.filter((x) => x.state === 'device' && isQuest(x));
    if (q.length > 1) throw new Fail('Several Quests on the cable: ' + q.map((x) => x.serial + ' (' + modelName(x) + ')').join('; ') + '. Say which with --serial <serial>.', 3);
    d = q[0] || cable.find((x) => x.state === 'unauthorized');
    if (!d) throw new Fail('No Quest on the cable. Plug the headset in with a data cable (once: after this it works over Wi-Fi), developer mode on for it, and allow USB debugging. Or, one that adb reaches over Wi-Fi already: fleet add ' + n + ' --connect <host:port>.', 3);
  }
  if (d.state === 'unauthorized') throw new Fail('The headset on the cable has not allowed this computer yet. Put it on, allow USB debugging (tick Always allow), then run this again.', 3);
  if (d.state !== 'device') throw new Fail('The headset on the cable is ' + d.state + ': unplug it and plug it in again.', 3);
  await addOnCable(d, n);
  printLine(['', 'The cable can go. Every fleet command finds ' + n + ' over Wi-Fi by itself; after a headset restart wireless adb is off:',
    'plug it in once and run this again. All the headsets at once: node tools/bench/adb/adb.mjs fleet list', ''].join('\n'));
  return 0;
}
async function cmdPair() {
  const n = checkName(F.args[0]), hp = F.args[1], code = F.args[2];
  if (!hostPort(hp) || !/^\d{6}$/.test(code || '') || F.args.length > 3) throw new Fail('Usage: fleet pair <name> <host:port> <code>: the address and the six-digit code its Wireless debugging shows under Pair device with pairing code.');
  const hide = (s) => String(s).split(code).join('******');
  const r = await adbRaw(['pair', hp, code], { timeout: 20000 });
  const text = hide((String(r.out) + ' ' + String(r.err)).trim().split(/\r?\n/).find((l) => /pair|fail|error/i.test(l)) || firstLine(r));
  if (!r.ok || !/successfully paired/i.test(text)) {
    throw new Fail('The pairing was refused (' + text + '). The code and the port change each time the headset shows the pairing dialog: open it again (Wireless debugging, Pair device with pairing code) and run this with what it shows now.', 3);
  }
  const guid = (text.match(/guid=([^\]\s]+)/) || [])[1] || '';
  say(n + ': paired with ' + hp + (guid ? ' (' + guid + ')' : '') + '.');
  let addr = F.connect;
  const ip = hp.split(':')[0];
  for (let i = 0; i < 6 && !addr; i++) {
    const e = (await mdnsList()).find((m) => m.type === '_adb-tls-connect._tcp' && (m.inst === guid || m.addr.split(':')[0] === ip));
    if (e) addr = e.addr; else await sleep(1000);
  }
  if (!addr) throw new Fail('Paired, but adb did not find the address to connect to. On the headset\'s Wireless debugging screen, IP address & Port names it: run node tools/bench/adb/adb.mjs fleet add ' + n + ' --connect <host:port>.', 3);
  const e = await connectTo(addr, 'The headset');
  return await remember(n, e, addr, 'pair');
}
async function cmdForget() {
  const fl = fleetCfg(), n = (F.args[0] || '').toLowerCase();
  if (!fl[n] || F.args.length !== 1) throw new Fail('Usage: fleet forget <name> (named: ' + (Object.keys(fl).sort().join(', ') || 'none') + ').');
  const r = fl[n];
  delete fl[n];
  saveFleet({ [n]: null });
  if (r.addr && (await listDevices().catch(() => [])).some((d) => d.serial === r.addr)) await adbRaw(['disconnect', r.addr], { timeout: 5000 });
  say('Forgot ' + label(n, r) + ' at ' + r.addr + '. The headset is left as it is (its adb goes back to the cable after its next restart).');
  return 0;
}

// (HO, SPEC 41.2) the owner's mark on a named headset: adb.json's fleet record gains owner: true, or loses it
async function cmdMark() {
  const fl = fleetCfg(), n = (F.args[0] || '').toLowerCase(), w = (F.args[1] || '').toLowerCase();
  if (!fl[n] || F.args.length !== 2 || !['owner', 'none'].includes(w)) throw new Fail('Usage: fleet mark <name> owner|none (named: ' + (Object.keys(fl).sort().join(', ') || 'none') + ').');
  const r = Object.assign({}, fl[n]);
  if (w === 'owner') r.owner = true; else delete r.owner;
  saveFleet({ [n]: r });
  say(label(n, r) + (w === 'owner' ? ' is marked as the owner\'s headset' : ' is no longer marked as the owner\'s') + ' (its helper sends this with its care: restart fleet watch to take it).');
  return 0;
}

// ---------- list, shot, lu ----------

async function cmdList() {
  const fl = fleetCfg(), names = namesOf(F.args, fl);
  const { R, code } = await reached(names);
  if (!names.length && !R.others.length) throw new Fail('No headset named yet, and adb sees no Quest. Name each once: node tools/bench/adb/adb.mjs fleet add <name> (on the cable), or fleet pair <name> <host:port> <code>.', 3);
  const look = async (d) => {
    const run = runOf(d), b = await run(['shell', 'dumpsys', 'battery'], { timeout: 8000 }), p = await run(['shell', 'dumpsys', 'power'], { timeout: 8000 });
    const bat = b.ok ? parseBattery(b.out) : null, pw = p.ok ? parsePower(p.out) : null, lu = await luRead(run);
    // (L5, SPEC 39.3: heat, Wi-Fi, storage, the app in front; each '' where the headset's build gives none)
    const care = await careOf(run, { browser: BROWSER, prox: false }).catch(() => null);
    return { bat, awake: pw ? (pw.asleep ? 'asleep' : 'awake') : '', lu, care };
  };
  const rows = await Promise.all(R.items.map(async (it) => Object.assign({ it }, it.d ? await look(it.d) : {})).concat(R.others.map(async (d) => Object.assign({ it: { name: '', d, rec: null } }, await look(d)))));
  await unforward();
  const held = holdsNow(fleetCfg());
  const out = rows.map(({ it, bat, awake, lu, care }) => {
    // (the hottest reading named by its kind: HOT itself is careFlags' own rule, SPEC 39.3)
    const x = lu && lu.x, w = luWords(x), d = it.d, c = care || {}, top = heatTop(c.heat), kind = top == null ? '' : top === c.heat.cpu ? 'CPU' : top === c.heat.gpu ? 'GPU' : 'skin';
    const pageOpen = lu ? !lu.why : null;
    return { name: it.name || '', serial: d ? d.hw || d.serial : it.rec.serial, model: d ? modelName(d) || (it.rec && it.rec.model) : it.rec.model,
      reached: d ? (d.net ? 'Wi-Fi ' + d.serial : 'cable') : 'NOT REACHED', battery: bat ? bat.level + ' %' + (bat.charging ? ', charging' : bat.full ? ', full' : '') : '', awake: awake || '',
      bench: x ? x.hs : '', release: x ? x.rel : '', session: x ? x.xr || 'none' : '', room: w.room, lined: x && x.code ? w.lined + (w.how ? ' (' + w.how + ')' : '') : '',
      heat: top != null ? top + ' C ' + kind + (c.heat.from === 'cached' ? ' cached' : '') + (c.heat.status ? ' (thermal ' + c.heat.status + ')' : '') : c.heat && c.heat.status != null ? 'thermal ' + c.heat.status : '',
      wifi: !c.wifi ? '' : !c.wifi.on ? 'off' : !c.wifi.connected ? 'not connected' : (c.wifi.ssid ? '"' + c.wifi.ssid + '" ' : '') + (c.wifi.rssi != null ? c.wifi.rssi + ' dBm' : ''),
      free: c.disk ? c.disk.freeGB + ' GB' : '',
      front: !c.front ? '' : !c.front.front ? 'shell only' : c.front.front === BROWSER ? (pageOpen === false ? 'Quest Browser, no bench page' : 'Quest Browser') : 'NOT: ' + c.front.front,
      flags: care ? careFlags(care, { pageOpen }) : [],
      page: lu && lu.why ? lu.why : '', why: it.d ? '' : it.why, held: it.name && held[it.name] ? held[it.name] : null };
  });
  if (F.json) { console.log(JSON.stringify(out, null, 2)); return code; }
  printLine(table(['name', 'serial', 'model', 'reached', 'battery', 'awake', 'heat', 'Wi-Fi', 'free', 'in front', 'bench id', 'release', 'session', 'room', 'lined up'],
    out.map((o) => [o.name || '(no name)', o.serial, o.model, o.reached, o.battery, o.awake, o.heat, o.wifi, o.free, o.front, o.bench, o.release, o.reached === 'NOT REACHED' ? '' : o.session, o.room, o.lined])));
  for (const o of out) if (o.page && o.reached !== 'NOT REACHED') printLine((o.name || o.serial) + ': no page read: ' + o.page + '.');
  for (const o of out) for (const f of o.flags || []) printLine((o.name || o.serial) + ': ' + f + '.');
  // (EV, SPEC 42.2: a headset held from this computer or switched off from the overview: its helper leaves it alone)
  // (EV review: a hold from another day says its day, one over 12 hours old says so: the helpers have no age limit for it)
  for (const o of out) if (o.held) printLine(o.name + ': held since ' + holdSince(o.held.at) + (o.held.by === 'laptop' ? ' (a page opened from this computer' + (o.held.url ? ': ' + o.held.url : '') + ')' : ' (bench mode switched off from the overview)') +
    ': its helper leaves it alone; fleet open --bench ' + o.name + ' gives it back to the bench.');
  if (R.others.length) printLine('A Quest without a name: node tools/bench/adb/adb.mjs fleet add <name> --connect <its address> (or on the cable: fleet add <name> --serial <its serial>).');
  return code;
}

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const hhmmss = (t) => new Date(t).toTimeString().slice(0, 8);
// the contact sheet: one figure per headset, its picture (or why none), name, model, time, how and line-up; no image library
export function sheetHtml(cells, at) {
  const fig = (c) => c.file
    ? `<figure><a href="${esc(c.file)}"><img src="${esc(c.file)}" alt="${esc(c.name)}"></a><figcaption><b>${esc(c.name)}</b> ${esc(c.model)} &middot; ${esc(hhmmss(c.t))} &middot; ${esc(c.how === 'metacam' ? 'capture service' : c.how)}${c.lu ? '<br>' + esc(c.lu) : ''}</figcaption></figure>`
    : `<figure class="bad"><figcaption><b>${esc(c.name)}</b> ${esc(c.model)}: ${esc(c.why)}</figcaption></figure>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Headsets at ${esc(hhmmss(at))}</title>
<style>body{margin:16px;font:14px/1.4 system-ui,sans-serif;background:#111;color:#eee}h1{font-size:18px;margin:0 0 12px}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:12px}figure{margin:0;padding:8px;background:#222;border-radius:6px}
img{display:block;width:100%;height:auto;background:#000}figcaption{margin-top:6px}.bad{color:#f99}</style></head>
<body><h1>Headsets at ${esc(hhmmss(at))} (${esc(new Date(at).toISOString().slice(0, 10))}): ${cells.filter((c) => c.file).length} of ${cells.length} captured</h1>
<div class="g">
${cells.map(fig).join('\n')}
</div>
<p>These pictures may show the room through the headsets' cameras: they stay on this computer; delete the folder when done.</p>
</body></html>
`;
}
async function cmdShot() {
  const fl = fleetCfg(), names = namesOf(F.args, fl);
  if (!names.length) throw new Fail('No headset named yet: node tools/bench/adb/adb.mjs fleet add <name>.', 3);
  const { R, code } = await reached(names);
  const at = Date.now(), dir = F.out || path.join(os.tmpdir(), 'airportnetworks-fleet', new Date(at).toISOString().replace(/[:.]/g, '-').slice(0, 19));
  fs.mkdirSync(dir, { recursive: true });
  // (each headset's capture at once; its line-up beside it, for the crosses)
  const cells = await Promise.all(R.items.map(async (it) => {
    const c = { name: it.name, model: it.d ? modelName(it.d) || it.rec.model : it.rec.model, t: Date.now() };
    if (!it.d) return Object.assign(c, { why: 'cannot be reached: ' + it.why });
    const run = runOf(it.d);
    const [s, lu] = await Promise.all([devshot(run).catch((e) => ({ err: e.message })), luRead(run)]);
    if (s.err) return Object.assign(c, { why: s.err });
    c.t = Date.now(); c.how = s.how;
    c.file = it.name + '-' + hhmmss(c.t).replace(/:/g, '') + (s.type === 'image/png' ? '.png' : '.jpg');
    fs.writeFileSync(path.join(dir, c.file), s.buf);
    const w = luWords(lu && lu.x);
    if (lu && lu.x && lu.x.code) c.lu = 'room ' + w.room + ', lined up: ' + w.lined + (w.how ? ' (' + w.how + ')' : '') + (w.checked ? ', checked: ' + w.checked : '') + (w.text ? '. ' + w.text : '');
    return c;
  }));
  await unforward();
  const index = path.join(dir, 'index.html');
  fs.writeFileSync(index, sheetHtml(cells, at));
  for (const c of cells) if (c.file) say(c.name + ': ' + c.file + ' (' + (c.how === 'metacam' ? 'the capture service' : c.how) + ').'); else if (!c.why.startsWith('cannot be reached')) warn(c.name + ': no picture: ' + c.why);
  say('The contact sheet: ' + index + ' (the pictures may show the room: delete the folder when done).');
  return code || (cells.some((c) => !c.file) ? 3 : 0);
}
async function cmdLu() {
  const fl = fleetCfg(), names = namesOf(F.args, fl);
  if (!names.length) throw new Fail('No headset named yet: node tools/bench/adb/adb.mjs fleet add <name>.', 3);
  const { R, code } = await reached(names);
  const rows = await Promise.all(R.items.map(async (it) => ({ it, lu: it.d ? await luRead(runOf(it.d)) : null })));
  await unforward();
  if (F.json) { console.log(JSON.stringify(rows.map(({ it, lu }) => ({ name: it.name, reached: !!it.d, why: it.d ? (lu && lu.why) || '' : it.why, page: lu && lu.x ? lu.x : null, words: lu && lu.x ? luWords(lu.x) : null })), null, 2)); return code; }
  printLine(table(['name', 'room', 'connection', 'session', 'lined up', 'how', 'checked', 'from the others', 'the headset says', 'who'],
    rows.map(({ it, lu }) => {
      if (!it.d) return [it.name, '', 'NOT REACHED'];
      if (!lu || !lu.x) return [it.name, '', '', '', 'no page: ' + ((lu && lu.why) || 'not the app')];
      const x = lu.x, w = luWords(x);
      return [it.name, w.room || 'none', w.conn, x.xr || 'none', w.lined, w.how, w.checked, w.others, w.text, x.who];
    })));
  const lost = rows.filter(({ lu }) => lu && lu.x && lu.x.code && lu.x.status === 'connecting').map(({ it }) => it.name);
  if (lost.length) printLine('Room connection lost on ' + lost.join(', ') + ': each reconnects by itself; the line-up shown is the headset\'s own reading.');
  return code;
}

// ---------- realign, reopen ----------

async function cmdRealign() {
  const fl = fleetCfg(), names = namesOf(F.args, fl, { none: 'refuse', owner: 'skip' });
  // (fix round: realignNow is not silent in the headset: it shows its Re-aligning notice, the orange crosses while it looks for
  // its own spots, and in AR asks the wearer to check the line-up by eye once it has re-aligned, shared.js's eyeWant('realign'))
  warn('Re-align acts AT ONCE, WITHOUT ASKING THE WEARER (the laptop\'s Re-align in Setting up a room asks them first): for headsets nobody wears, or by your choice. ' +
    'The wearer still sees it: a Re-aligning notice, the orange crosses while it looks for its spots, and in AR, once it has re-aligned, a question to check the line-up by eye.');
  const { R, code } = await reached(names);
  let bad = code;
  await Promise.all(R.items.filter((it) => it.d).map(async (it) => {
    const run = runOf(it.d);
    const r = await withPage(run, F.site, roomFirst, async (cdp) => {
      const a = await evalOn(cdp, EXPR_REALIGN);
      if (a.err || !a.v || !a.v.done) return { why: a.err || (a.v && a.v.why) || 'no answer' };
      await sleep(3000);
      const b = await evalOn(cdp, EXPR_LU);
      return { x: b.v || null };
    });
    if (r.why) { warn(it.name + ': not re-aligned: ' + r.why + '.'); bad = bad || 1; return; }
    const w = luWords(r.x);
    say(it.name + ': re-aligned (room ' + w.room + '); 3 s later it says: ' + (w.text || w.lined) + '. Its crosses: fleet shot ' + it.name + '.');
  }));
  await unforward();
  return bad;
}
// reopen (L3): one headset's Quest Browser force-stopped, the room link opened, Enter AR pressed and the session seen; since EV
// openOn with fresh and ar (its lines and exit 4 as before; held from this computer like any fleet open)
async function cmdReopen() {
  const fl = fleetCfg(), n = (F.args[0] || '').toLowerCase(), link = F.args[1] || '';
  if (!fl[n] || F.args.length !== 2) throw new Fail('Usage: fleet reopen <name> <room link> (named: ' + (Object.keys(fl).sort().join(', ') || 'none') + ').');
  const u = checkUrl(link, 'The room link', 'Not a link: ');
  const { R, code } = await reached([n]);
  const it = R.items[0];
  if (!it.d) return code;
  warn(n + ': the wearer loses AR and the shared space for 10 to 30 s.');
  const row = await openOn(it, { url: link, ar: true, fresh: true, force: true, awake: false, site: u.origin + u.pathname });
  await unforward();
  return row.code;
}

// ---------- open: an address on each headset, in AR on request (EV, SPEC 42.1) ----------

// An address fleet open takes: http or https, at most 2,000 characters, no double quote, space, backslash, backtick, control
// character (a NUL that adb cannot pass among them: EV look, console-lockdown sec-3) or bidi control. A ' or a $, which a real
// address may hold, is taken (sec-12): am start gets the address sh-quoted whole (shq), so the headset's shell reads neither.
// The URL, or a Fail (before anything is done)
export function checkUrl(s, what = 'The address', notA = 'Not an address: ') {
  let u;
  if (typeof s !== 'string') throw new Fail(notA + String(s));
  if (/[\x00-\x1f\x7f-\x9f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/.test(s)) throw new Fail(what + ' holds a control character (a stray one from a copy?): type it again.');
  try { u = new URL(s); } catch { throw new Fail(notA + clean(s).slice(0, 200)); }
  if (!/^https?:$/.test(u.protocol)) throw new Fail(what + ' must be http or https.');
  if (/["\s\\`]/.test(s)) throw new Fail(what + ' may not contain double quotes, spaces, backslashes or backticks.');
  if (s.length > 2000) throw new Fail(what + ' is longer than 2,000 characters.');
  return u;
}
// --press's words: 1 to 60 printable characters
export const pressWhy = (t) => (typeof t !== 'string' || !t.trim() || t.length > 60 || /[\x00-\x1f\x7f]/.test(t) ? "--press takes the button's words, 1 to 60 printable characters, such as --press 'View in AR'." : '');
export const benchAddr = (site) => site + '#dev=on&bench=on';
// (EV rooms, the owner: "actually we should also put all headsets into a room") a room code as shared.js takes one: three
// letters, any case, upper-cased
export function roomCode(v) {
  const c = String(v == null ? '' : v).trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(c)) throw new Fail('A room code is three letters, A to Z (such as ABC): ' + JSON.stringify(clean(String(v == null ? '' : v)).slice(0, 20)) + ' is not one.');
  return c;
}
// the room an address of this app names in its # (s=XYZ), or ''
export const roomOfAddr = (s) => { try { const m = /(?:^|[#&])s=([A-Za-z]{3})(?:&|$)/.exec(new URL(s).hash); return m && ourApp(s) ? m[1].toUpperCase() : ''; } catch { return ''; } };
// This app's address into room code: s=XYZ first in its #, the other words kept in their order (relay=..., dev=on ...), an
// older s= or fresh dropped; defaults: fresh last (shared.js: each headset's settings back to the defaults as it joins that
// room, once). Refused for another site (its rooms are not this app's) and for the bench page (bench mode holds the room back)
export function roomAddr(url, code, defaults = false) {
  const sites = [...new Set([MAIN_SITE, LAB_SITE, F.site, F.benchSite])].map(shortUrl).join(', ');
  if (!ourApp(url)) throw new Fail('A room is for this app\'s addresses (' + sites + '): ' + shortUrl(url) + ' is another site, whose rooms these tools do not know. Nothing was opened.');
  if (isBenchAddr(url)) throw new Fail('A room is not for the bench page: bench mode holds the address\'s room back. Nothing was opened.');
  const u = new URL(url), words = u.hash.replace(/^#/, '').split('&').filter((w) => w && !/^(s|fresh)(=|$)/.test(w));
  return u.origin + u.pathname + u.search + '#' + ['s=' + roomCode(code)].concat(words, defaults ? ['fresh'] : []).join('&');
}
// this app's two sites (the event's, where bench mode never runs, and the test site, the bench's)
export const MAIN_SITE = 'https://stories.lbi-netmed.com/', LAB_SITE = 'https://stories.lab.lbi-netmed.com/';
const sitePath = (s) => { try { const u = new URL(s); return u.origin + u.pathname; } catch { return ''; } };
const atSite = (p, x) => p === x || p === x + 'index.html';
// an address of this app: the event site, the test site, --site or --bench-site, at its own path
export const ourApp = (s) => { const p = sitePath(s); return !!p && [MAIN_SITE, LAB_SITE, F.site, F.benchSite].some((x) => atSite(p, x)); };
// the bench page's address: this app's (--bench-site or --site) with bench=on in its # (EV look, hold-lock hold-12: fleet open
// and the console tell it the same way, the order of the # words and #dev=on aside)
// (EV review of the second fix round: as the page reads it, bench.js and index.html: any bench word but bench=off turns bench mode
// on, #bench=1 and a bare #bench too)
export const benchWord = (hash) => { try { const q = new URLSearchParams(String(hash || '').replace(/^#/, '')); return q.has('bench') ? (q.get('bench') === 'off' ? 'off' : 'on') : ''; } catch { return ''; } };
export const isBenchAddr = (s) => { const p = sitePath(s); try { return !!p && [F.benchSite, F.site].some((x) => atSite(p, x)) && benchWord(new URL(s).hash) === 'on'; } catch { return false; } };
// (EV, the owner's five-minute check of 10 December 2026: on a bench headset the test site came back as the bench page, whose
// bar covered Enter AR: FAILED three times) bench mode is kept in the page's own storage for 12 hours (benchOn) and comes back
// at every load of its site whose address names no bench word (index.html, bench.js's boot). An open of this app that is not
// the bench page says bench=off in the address, which the page itself reads (bench mode off at this load, no bar, the room
// joined), and once the page is up forgets the kept one (EXPR_BENCHFORGET, what the page's own switch-off does), so a reload
// keeps it off; the bench page (Bench page, open --bench) puts it on again. Not on the event site, where bench mode never runs:
// the word would only load the bench code there. An address saying bench=off already is left as it is; one with another bench
// word (bench=on, bench=1, a bare bench: each turns bench mode on, EV review of the second fix round), which openOn's callers
// send as the bench page, is never opened as the app with it: the word becomes bench=off
export function benchOff(s) {
  let u;
  try { u = new URL(s); } catch { return s; }
  if (u.hostname === new URL(MAIN_SITE).hostname || !ourApp(s)) return s;
  const w = benchWord(u.hash);
  if (w === 'off') return s;
  if (w === 'on') { const words = u.hash.replace(/^#/, '').split('&').filter((x) => x && !/^bench(=|$)/.test(x)); return u.origin + u.pathname + u.search + '#' + words.concat(['bench=off']).join('&'); }
  return s + (u.hash ? '&' : s.endsWith('#') ? '' : '#') + 'bench=off';
}
// an address for a line: its host and path, no query or hash (they may carry a room or a token), cut to 60
export const shortUrl = (s) => { try { const u = new URL(s); const t = clean(u.host + (u.pathname === '/' ? '/' : u.pathname)); return t.length > 60 ? t.slice(0, 57) + '...' : t; } catch { return clean(String(s || '').slice(0, 60)); } };
const quoted = (s) => '"' + clean(String(s || '').slice(0, 60)) + '"';
async function evalPage(p, expr, ms = 4000) {
  let c = null;
  try { c = await Cdp.open(wsOf(p), ms); return await evalOn(c, expr, ms); } catch (e) { return { err: e.message }; } finally { if (c) c.close(); }
}
const LOAD_WHY = (err) => (/CERT|SSL/i.test(err) ? "a certificate this headset has not accepted yet (the laptop relay's own: put the headset on once, Advanced, Proceed)" : 'no network there, or the address is wrong');

// The headset awake for AR (fleet open --ar, unless --no-awake; as the helper does at its start): woken when asleep, and the
// proximity override held (an unworn headset's session runs hidden, an asleep one may not start it), read back
export async function awakeOn(run, n, step, bad) {
  const p = await run(['shell', 'dumpsys', 'power'], { timeout: 8000 }), pw = p.ok ? parsePower(p.out) : null;
  if (pw && pw.asleep) {
    await run(['shell', 'input', 'keyevent', 'KEYCODE_WAKEUP'], { timeout: 8000 });
    step('was asleep (' + (pw.wake || 'screen ' + pw.display) + '): woken.');
  }
  // (EV look, owners-day ow-4: true when the override stands after it, so fleet open and the console say it once at the end)
  const was = await proxRead(run);
  if (was === 'CLOSE') return true;
  const b = await run(['shell', 'am', 'broadcast', '-a', 'com.oculus.vrpowermanager.prox_close'], { timeout: 10000 });
  if (!b.ok || /Exception|Error|Security|not allowed/i.test(b.out + b.err)) { bad('the proximity override was refused (' + firstLine(b) + '): unworn, its AR may run hidden.'); return false; }
  const now = await proxRead(run);
  if (now === 'CLOSE') step('held as worn (the proximity override): it stays until a restart or fleet prox off ' + n + '.');
  else if (now == null) step('the proximity override sent (this build does not report it: not read back).');
  else bad('the proximity override was not taken (it reads ' + now + '): unworn, its AR may run hidden.');
  return now === 'CLOSE' || now == null;
}
// (owners-day ow-4) the line said once after an open in AR: the override stays until given back
export const proxLine = (names) => 'The proximity override is held on ' + names.join(', ') + ': ' + (names.length > 1 ? 'they stay' : 'it stays') + ' awake when put down (battery, heat) until a restart or fleet prox off ' + (names.length > 1 ? 'all' : names[0]) + ' (the end of the day).';

// a covered button said: the bench bar (bench mode on: the owner's check of 10 December) in its own words, else what covers it
const coveredWhy = (text, by, when, n) => (/^div#benchBar\b/.test(String(by))
  ? 'Enter AR is under the bench bar' + when + ': the page is in bench mode (kept on this headset from the bench): nothing pressed. Open the app again from this computer (it now comes up with bench mode off), or Bench page to leave it to the bench.'
  : 'The button ' + quoted(text) + ' is covered by ' + by + ' at its centre' + (when || ' (a banner or a box over it would take the press)') + ': nothing pressed. Close it on the headset, or look: fleet shot ' + n + '.');
// One headset: the address opened, the page waited for, AR started and seen when asked. o: { url, ar, press, bench, fresh, force,
// awake, site, fw, say, warn, then (fleet password: an async step on the page once it is up, (cdp, doc, x, row), instead of a
// room or AR) }. Steps: the guard (a bench page running a job is skipped unless force), the hold (adb.json, before
// anything opens: the helpers leave the headset alone; the bench address takes it away), awake (with ar), open (fresh: Quest
// Browser force-stopped and am start; else the tab the wearer sees navigated in place, a reload after a change of the # alone;
// else am start, a new tab), the page waited for (45 s), then with ar the button found and pressed (20 s) and the session seen
// (15 s). Each step said as '<name>: ...'. The row: { name, opened ('fresh', 'in place', 'new tab', 'skipped' or ''), url,
// title, xr ('ar', 'vr' or ''), pressed ({ how, text } or null), confirmed, hidden, held (a hold from this computer stands
// after it), why, code (0, 4, or 1 for adb.json) }. A failure before anything was opened (Quest Browser not stopped, the address
// not taken, DevTools refused) puts the holds back as they were (EV review): the helpers look after it as before
export async function openOn(it, o) {
  const run = runOf(it.d), n = it.name, fw = o.fw || FW;
  const step = o.say || ((m) => (F.json ? warn : say)(n + ': ' + m)), bad = o.warn || ((m) => warn(n + ': ' + m));   // (--json: stdout holds the JSON alone)
  const row = { name: n, opened: '', url: o.url || '', title: '', xr: '', pressed: null, confirmed: false, hidden: false, held: false, prox: false, room: '', why: '', code: 0 };
  let before = null, holdAt = null;
  const fail = (why, code = 4) => {
    if (row.held && !row.opened && code !== 0) { try { holdBack(it, before, holdAt); row.held = false; } catch (e) { bad(e.message); } }
    row.why = why; row.code = code; bad(why); return row;
  };
  // (stay, the console's Enter AR: no address, the tab shown now kept as it is and its button pressed)
  let shown = null;
  if (o.stay) {
    shown = await shownTab(run, o.site || '', fw);
    if (!shown.page) return fail('no page to start AR on: ' + shown.why + '.');
    o = Object.assign({}, o, { url: shown.page.url, ar: true });
    row.url = o.url;
    if (!/^https?:/.test(o.url)) return fail('it shows ' + shortUrl(o.url) + ', not a web page: open an address first.');
  } else if (!o.bench) {
    // (this app, not the bench page: bench mode off at this load, said in the address; benchOff)
    o = Object.assign({}, o, { url: benchOff(o.url) });
    row.url = o.url;
  }
  const u = new URL(o.url), prefix = u.origin + u.pathname, site = o.site || prefix;
  // 1. the guard: the tab the wearer sees, and its bench page's phase and id
  if (!shown) shown = await shownTab(run, site, fw);
  const seen = shown.page ? await evalPage(shown.page, EXPR_LU) : null, x0 = seen && seen.v ? seen.v : null;
  if (x0 && x0.bench === 'busy' && !o.force) { row.opened = 'skipped'; return fail('runs a bench job: not opened (--force opens it anyway; the job is lost).'); }
  // (Enter AR on the tab as it is, which is the bench page: its bar covers the app's Enter AR, and the bench would go on taking
  // jobs in the session: said, nothing pressed; Open this app instead brings it up with bench mode off)
  if (o.stay && !o.bench && x0 && x0.bench) return fail('it shows the bench page (bench mode on, ' + x0.bench + '): nothing pressed (its bar covers Enter AR, and the bench would go on taking jobs in AR). Open the app from this computer (it comes up with bench mode off), or Bench page to leave it to the bench.');
  // 2. the hold, before anything opens
  try {
    if (o.bench) saveHeld(it, null);
    else { holdAt = Date.now(); before = saveHeld(it, { at: holdAt, hs: x0 && /^[a-z0-9]{8}$/.test(x0.hs || '') ? x0.hs : '', by: 'laptop', url: holdUrl(o.url) }); row.held = true; INFLIGHT.set(row, { it, before, at: holdAt }); }
  } catch (e) { return fail(e.message, 1); }
  // 3. awake
  if (o.ar && o.awake !== false) row.prox = await awakeOn(run, n, step, bad).catch((e) => { bad('could not keep it awake: ' + e.message); return false; });
  let cdp = null, dlg = null, loaded = true, leaving = false, left = '';
  const attach = async (p) => {
    cdp = await Cdp.open(wsOf(p));
    cdp.on('Page.loadEventFired', () => { loaded = true; });
    // (a question before leaving the page is answered yes only while this open's own navigate or reload waits on it, and said;
    // one the press or the page itself causes, and any other box, is said and never answered: EV look, ar-press pw-8)
    cdp.on('Page.javascriptDialogOpening', (q) => {
      if (q.type === 'beforeunload' && leaving) { step('the page asked before being left (unsaved changes on the headset?): answered yes, as this open replaces it.'); cdp.send('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); return; }
      dlg = q; bad('the page opened a ' + (q.type === 'beforeunload' ? 'question before being left' : (q.type || 'dialog') + ' box') + (q.message ? ': ' + quoted(q.message) : '') + ': not answered (put the headset on and answer it there).');
    });
    // (pw-3: a press whose button leaves the page, a form or an address set by its script, is seen and said)
    cdp.on('Page.frameNavigated', (e) => { if (row.pressed && e && e.frame && !e.frame.parentId) left = String(e.frame.url || '') || '(another page)'; });
    await cdp.send('Page.enable').catch(() => {});
    if (o.ar) await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: EXPR_XRHOOK }).catch(() => {});
  };
  const amStart = async () => {
    // (sh-quoted whole: an address with ' or $ reaches the page as it is, EV look console-lockdown sec-12; a throw from adb's
    // start, such as a character it cannot pass, is a failed open, its holds put back: sec-3)
    let r;
    try { r = await run(['shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', shq(o.url), BROWSER], { timeout: 15000 }); }
    catch (e) { return 'adb could not start it (' + String((e && e.message) || e).split('\n')[0].slice(0, 120) + ')'; }
    if (r.ok && !/Error|Exception/.test(r.out + r.err)) return '';
    // (Node's 'Command failed: <the whole command>' names the address with its query: am's own first line instead, EV review)
    const t = firstLine(r);
    return /^Command failed:/.test(t) ? String(r.out || '').trim().split(/\r?\n/)[0] || 'adb ended with an error' : t;
  };
  try {
    // 4. open
    if (o.stay) {
      try { await attach(shown.page); } catch (e) { return fail('DevTools: ' + e.message); }
      row.opened = 'kept';
    } else if (o.fresh) {
      const k = await run(['shell', 'am', 'force-stop', BROWSER], { timeout: 15000 });
      if (!k.ok || /Error|Exception/.test(k.out + k.err)) return fail('Quest Browser was not force-stopped: ' + firstLine(k) + '.');
      step('Quest Browser force-stopped.');
      await sleep(1000);
      const e = await amStart();
      if (e) return fail('Quest Browser did not open the address: ' + e + '.');
      row.opened = 'fresh';
      step('opened ' + shortUrl(o.url) + ' in Quest Browser.');
    } else if (shown.page) {
      try { await attach(shown.page); } catch { cdp = null; }
      if (cdp) {
        loaded = false;   // (the tab's old page reads complete until the new one commits: its load event is waited for)
        leaving = true;
        const nv = await cdp.send('Page.navigate', { url: o.url }, 15000).catch((e) => ({ errorText: e.message }));
        if (nv.errorText) { leaving = false; row.opened = 'in place'; return fail('the address did not load (' + nv.errorText + '): ' + LOAD_WHY(nv.errorText) + '.'); }
        // (no loader: a move within the page, the address differing only after the #, which this app never reads: reloaded, v239;
        // once the page's own address is the new one, so the reload loads it and not the one before: EV rooms, four at once)
        if (!nv.loaderId) {
          for (let i = 0; i < 20; i++) { if ((await evalOn(cdp, 'location.href', 2000).catch(() => ({}))).v === o.url) break; await sleep(150); }
          await cdp.send('Page.reload', {}, 15000).catch(() => {});
        }
        leaving = false;
        row.opened = 'in place';
        step('opened ' + shortUrl(o.url) + ' in the tab it showed (' + shortUrl(shown.page.url) + ')' + (shown.tabs > 1 ? '; ' + (shown.tabs - 1) + ' other tab' + (shown.tabs > 2 ? 's' : '') + ' left open' : '') + '.');
      }
    }
    if (!row.opened) {
      const e = await amStart();
      if (e) return fail('Quest Browser did not open the address: ' + e + (shown.why ? ' (' + shown.why + ')' : '') + '.');
      row.opened = 'new tab';
      step('opened ' + shortUrl(o.url) + ' in Quest Browser (' + (shown.why ? shown.why.replace(/^Quest Browser /, 'it ') : 'a new tab') + ').');
    }
    // 5. the page, up to 45 s: its address the one asked for (after 10 s its origin alone: a redirect), loaded
    const t0 = Date.now(), end = t0 + 45000, matches = (s, t) => s === o.url || s.startsWith(prefix) || (t > 10000 && s.startsWith(u.origin));
    let doc = null, why = '';
    while (Date.now() < end) {
      if (!cdp) {
        const P = await pagesOf(run, fw);
        const p = P.pages.find((q) => q.url === o.url) || P.pages.find((q) => matches(q.url, Date.now() - t0)) || P.pages.find((q) => q.url.startsWith('chrome-error://'));
        if (!p) { why = P.why || 'no page of ' + shortUrl(o.url) + ' yet'; await sleep(1500); continue; }
        try { await attach(p); } catch (e) { why = 'DevTools: ' + e.message; cdp = null; await sleep(1500); continue; }
      }
      const d = await evalOn(cdp, EXPR_DOC, 3000).catch((e) => ({ err: e.message }));
      if (cdp.closed) { cdp = null; continue; }
      const v = d.v;
      if (v && /^chrome-error:/.test(v.url)) return fail('the address did not load (Quest Browser shows its error page): ' + LOAD_WHY('') + '.');
      if (v && v.r === 'complete' && loaded && matches(v.url, Date.now() - t0)) { doc = v; break; }
      why = v ? 'it shows ' + shortUrl(v.url) + ' (' + v.r + ')' : d.err || 'no answer';
      await sleep(500);
    }
    if (!doc) return fail('the page did not come up in 45 s: ' + why + '.');
    row.title = doc.title || '';
    // (this app, not the bench page: bench mode kept on this headset for this site forgotten, so a reload keeps it off: benchOff)
    if (!o.bench && doc.app && ourApp(doc.url)) {
      const k = (await evalOn(cdp, EXPR_BENCHFORGET, 3000).catch(() => ({}))).v || null;
      if (k && k.on) bad('the page is in bench mode still (it did not take bench=off: an older release?): its bar may cover Enter AR. Switch it off on the headset (menu, Debug, Bench mode) or with the overview\'s Bench mode off.');
      else if (k && k.kept) step('bench mode was kept on this headset for this site (from the bench): off at this load and forgotten, so a reload keeps it off (Bench page puts it back).');
      else if (k && k.err) bad('bench mode kept on this headset could not be read (' + clean(k.err) + '): a reload may bring it back.');
    }
    let x = doc.app ? ((await evalOn(cdp, EXPR_LU).catch(() => ({}))).v || null) : null;
    if (x) step('the page is up (' + [x.code ? 'room ' + x.code : 'no room yet', x.rel].filter(Boolean).join(', ') + ').');
    else step('the page is up (' + quoted(doc.title || shortUrl(doc.url)) + ').');
    // (EV, SPEC 42.11: then, fleet password's step on the page just opened, on this open's own DevTools connection, before any
    // room or AR; it says its own lines and leaves its outcome on the row)
    if (o.then) { await o.then(cdp, doc, x, row); return row; }
    if (x && x.status === 'auth') bad("waits for the relay's password: enter it once on the headset, or give it from this computer: fleet password " + n + '.');
    // (EV rooms) the room asked for, checked before AR (up to 15 s: the page joins it as it boots): in it, said; the relay's
    // word that there is no such room (4004: the page leaves it, shared.js), its password, bench mode, another room or none:
    // said, nothing pressed
    // (EV review of the second fix round: a room asked for on a page that is not this app's, a redirect or another site's error
    // page: said at once, before the AR step, not hidden behind a later 'no button saying AR')
    if (o.room && !doc.app) return fail('not this app\'s page (' + shortUrl(doc.url) + (doc.title ? ' ' + quoted(doc.title) : '') + '): no room joined, nothing pressed. Look (fleet shot ' + n + ').');
    if (o.room) {
      const want = o.room, rend = Date.now() + 15000;
      let y = x;
      const settled = (v) => v && (v.code === want || v.status === 'auth' || v.bench || (v.code && v.code !== want) || (!v.code && v.end === 'no room'));
      while (Date.now() < rend && !settled(y)) { await sleep(700); y = (await evalOn(cdp, EXPR_LU).catch(() => ({}))).v || null; }
      row.room = y && y.code ? y.code : '';
      if (y && y.code === want && y.status !== 'auth') {
        if (!x || x.code !== want) step('in room ' + want + ' (' + luWords(y).conn + ').');
        // (EV review of the second fix round: &fresh is read at every load of the page (shared.js's boot), so once the join is seen
        // it leaves the address, as the app itself does when it writes the room's own address: a reload never resets again)
        const fr = (await evalOn(cdp, EXPR_FRESHDROP, 3000).catch(() => ({}))).v;
        if (fr === 'dropped') step('its settings went back to the defaults as it joined; &fresh taken out of its address now, so a reload does not do it again.');
      }
      else if (y && y.status === 'auth') return fail("waits for the relay's password before it joins room " + want + ': enter it once on the headset (its box may cover Enter AR): nothing pressed.');
      else if (y && y.bench) return fail('bench mode holds room ' + want + ' back (bench mode ' + y.bench + '): nothing pressed. Open the app again from this computer.');
      else if (y && y.code) return fail('in room ' + y.code + ', not ' + want + ': nothing pressed. Look (fleet shot ' + n + ').');
      else if (y && y.end === 'no room') return fail('there is no room ' + want + ' on its relay (the relay said no such room; the page left it): a room must exist first. Start it on one device (Shared, Start a room) and use its code, then open again. Nothing pressed.');
      else return fail('not in room ' + want + ' after 15 s (' + (y ? (y.status ? CONN[y.status] || y.status : 'no room joined') : 'the page did not say') + '): nothing pressed. Look (fleet shot ' + n + ').');
    }
    if (!o.ar) return row;
    // 6. AR: (a) already in a session?
    const hk = (await evalOn(cdp, EXPR_XRHOOK).catch(() => ({}))).v || '';
    const xs = async () => (await evalOn(cdp, EXPR_XRSEEN, 3000).catch(() => ({}))).v || null;
    const roomLine = (y) => 'in ' + y.xr.toUpperCase() + (y.code ? ', room ' + y.code + ' (' + luWords(y).conn + '). It lines up by itself (its kept spots or the shared space): fleet lu ' + n + ', fleet shot ' + n : '') + '.';
    if (x && x.xr) { row.xr = x.xr; row.confirmed = true; step('the page is in ' + x.xr.toUpperCase() + ' already.'); return row; }
    const s0 = await xs();
    if (!x && s0 && s0.state === 'on') { row.xr = /vr/.test(s0.mode) ? 'vr' : 'ar'; row.confirmed = true; step('the page is in ' + row.xr.toUpperCase() + ' already.'); return row; }
    if (!doc.app && hk === 'none') return fail("this page's browser offers no WebXR (" + shortUrl(doc.url) + '): nothing to start.');
    // (b) the button, up to 20 s (a page that draws it late), pressed with a real input event
    let f = null, pt = null, tries = 0;
    const fend = Date.now() + 20000;
    while (Date.now() < fend) {
      const a = await evalOn(cdp, findArExpr({ press: o.press || null, bench: !!o.bench }), 5000).catch(() => ({}));
      try { f = a.v ? JSON.parse(a.v) : null; } catch { f = null; }
      // (the link's address is the page's own words: said as data in quotes, never inside a command to copy: EV look sec-1)
      if (f && f.link) return fail(quoted(f.text) + ' is a link to another page (' + JSON.stringify(clean(f.link).slice(0, 200)) + '): not pressed (it would leave the page). If that page is the one to show, open its address as you would any other, after checking it.');
      // (covered: looked at again for the 20 s, a banner that slides away; then said, nothing pressed)
      if (f && f.how) { pt = f.covered ? { why: coveredWhy(f.text, f.covered, '', n) } : pressPoint(f); if (!pt.why || /^div#benchBar\b/.test(f.covered || '')) break; }
      await sleep(1000);
    }
    const alsoSaw = (f && f.others && f.others.length ? ' Also saw ' + f.others.map(quoted).join(', ') + ' (not pressed).' : '') +
      (f && !f.how && f.frames && f.frames.length ? ' It shows another page inside it (a frame: ' + f.frames.map((x) => JSON.stringify(clean(x).slice(0, 120))).join(', ') + '), whose buttons are not looked at: open that address itself if the AR button is there.' : '');
    if (!f || !f.how) {
      if (o.press) return fail('no button saying ' + quoted(o.press) + ' on ' + shortUrl(doc.url) + ' (buttons, and links within the page, in the page and its open shadow roots, not in frames or a canvas): nothing pressed.' + alsoSaw + ' Look: fleet shot ' + n);
      if (doc.app) return fail('no Enter AR to press: ' + arWhyWords((await evalOn(cdp, EXPR_ARWHY, 3000).catch(() => ({}))).v || null, n));
      return fail('no button saying AR on ' + shortUrl(doc.url) + " (looked for Enter AR, Start AR, View in AR, AR, mixed reality, passthrough, or the one button with AR in its words: buttons in the page and its open shadow roots, not in frames or a canvas; links only when --press names them): name it with --press '<text>', or look: fleet shot " + n + '.' + alsoSaw);
    }
    if (pt.why) return fail(pt.why.replace(/^The Enter button/, 'The button ' + quoted(f.text)));
    // (EV look, ar-press pw-6: the same hit test once more just before the press, so a banner that slid in since is not pressed)
    if (f.how !== 'bench') {
      const c = await evalOn(cdp, findArExpr({ check: { left: f.left, top: f.top } }), 4000).catch(() => ({}));
      let k = null;
      try { k = c.v ? JSON.parse(c.v) : null; } catch {}
      if (k && k.gone) return fail('the button ' + quoted(f.text) + ' went away just before the press: nothing pressed. Look: fleet shot ' + n + '.');
      if (k && k.covered) return fail(coveredWhy(f.text, k.covered, ' (it came over it just before the press)', n));
      if (k && k.moved) return fail('the button ' + quoted(f.text) + ' moved just before the press (the page is still moving): nothing pressed. Open again, or look: fleet shot ' + n + '.');
    }
    const press = async (q) => {
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: q.x, y: q.y, button: 'none', buttons: 0 });
      await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: q.x, y: q.y, button: 'left', buttons: 1, clickCount: 1 });
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: q.x, y: q.y, button: 'left', buttons: 0, clickCount: 1 });
      tries++;
    };
    await press(pt);
    row.pressed = { how: f.how, text: f.text };
    if (f.how === 'app' || f.how === 'bench') step('pressed ' + (f.how === 'bench' ? 'Enter' : 'Enter AR') + ' (' + (f.id || f.tag) + ', a real input event).');
    else step('pressed ' + quoted(f.text) + ' (' + (f.id ? '#' + f.id : f.tag) + ', a real input event).' + alsoSaw + (pt.zoom ? pt.zoom.replace(/^ \(/, ' (') : ''));
    // (c) the session seen, up to 15 s: this app by its own word (EXPR_LU), any other page by the hook
    let cend = Date.now() + 15000, again = 0, lost = 0;
    let s = null, seenS = null;
    while (Date.now() < cend) {
      await sleep(500);
      // (pw-3: the press left the page, a main-frame navigation seen: said, the row names where the headset is now)
      if (left) { row.url = left; return fail('the press left the page: it shows ' + shortUrl(left) + ' now, not an AR start. Look (fleet shot ' + n + "), and name the AR button with --press '<text>' if there is one."); }
      // (EV review of the second fix round: DevTools' connection closed with no navigation seen, as a browser may do when a
      // session starts: the page looked for again by its address and read on; gone, or lost twice, said as such, never as a leave)
      if (cdp.closed) {
        const P = lost++ < 2 ? await pagesOf(run, fw) : { pages: [] };
        const p = P.pages.find((q) => q.url === doc.url) || P.pages.find((q) => matches(q.url, Infinity));
        let back = false;
        if (p) { try { await attach(p); back = true; } catch { back = false; } }
        if (back) { step('DevTools lost the page after the press; found it again (' + shortUrl(p.url) + ') and read on.'); continue; }
        const now = P.pages.length === 1 ? ': the headset shows ' + shortUrl(P.pages[0].url) + ' now' : '';
        return fail('DevTools lost the page after the press and did not find it again' + now + ': whether it is in AR is not known (a browser may drop DevTools as a session starts). Look (fleet shot ' + n + ').');
      }
      if (doc.app) {
        const b = (await evalOn(cdp, EXPR_LU).catch(() => ({}))).v || null;
        if (b && b.xr) { row.xr = b.xr; row.confirmed = true; step(roomLine(b)); return row; }
      }
      s = await xs();
      if (!s) continue;
      seenS = s;
      if (s.state === 'on' && !doc.app) {
        row.xr = /vr/.test(s.mode) ? 'vr' : 'ar'; row.confirmed = true;
        if (row.xr === 'vr') {
          if (o.press) { step('in VR (not AR): the session the named button starts.'); return row; }
          return fail('in VR, not AR: this button starts VR. Name the AR one with --press \'<text>\', or look: fleet shot ' + n + '.');
        }
        if (s.vis === 'hidden') { row.hidden = true; step('in AR, but hidden: the headset thinks nobody wears it (the proximity override is not held: fleet prox on ' + n + ').'); return row; }
        // (EV look, console-lockdown sec-11: another site's session is read from a record the page itself could write: said so)
        step('in AR (as the page\'s own record says; fleet shot ' + n + ' shows it for sure).');
        return row;
      }
      if (s.state === 'refused' && again && s.calls <= again) continue;   // (the refusal before the second try)
      if (s.state === 'refused') {
        const feats = [...(s.req || []), ...(s.opt || [])];
        // (EV look, ar-press pw-9: a refusal for want of a person's gesture: pressed once more, the button clicked by a script
        // run as a person's gesture (DevTools' userGesture), before it is said; whether a Quest needs it, a device shows)
        if (/^(SecurityError|NotAllowedError)/.test(s.err) && !again) {
          const g = await cdp.send('Runtime.evaluate', { expression: EXPR_PICKCLICK, userGesture: true, returnByValue: true }, 4000).catch(() => null);
          if (g && g.result && g.result.value === 'ok') { again = Math.max(1, s.calls || 1); cend = Date.now() + 12000; step('the page asked for ' + (s.mode || 'a session') + ' and was refused (' + s.err + '): pressed once more, as a person\'s gesture.'); continue; }
        }
        if (/^(SecurityError|NotAllowedError)/.test(s.err)) return fail('the page asked for ' + (s.mode || 'a session') + ' and was refused (' + s.err + (again ? ', a second press too' : '') + '): the press did not count as a person\'s. Press it on the headset, or try again.');
        return fail('the page asked for ' + (s.mode || 'a session') + ' and was refused: ' + s.err + (feats.length ? ' (features asked: ' + feats.join(', ') + ')' : '') + '.');
      }
      if (s.state === 'ended') return fail('the session started and ended at once (' + (s.mode || 'AR') + '): look at the page (fleet shot ' + n + ').');
      if (s.state === 'asked' && s.ago > 8000) break;
      // (a zoomed page: the press's other placement, once, when nothing has asked yet)
      if (pt.alt && tries === 1 && !s.calls && Date.now() > cend - 11000) { await press(pt.alt); step('pressed again where the zoomed page shows it.'); }
    }
    s = s || seenS;
    // (EV review of the second fix round: refused, pressed once more as a person's gesture, and that press asked for nothing new:
    // the refusal said, not a question on the headset or a button that asks for no session)
    if (s && s.state === 'refused' && again) return fail('the page asked for ' + (s.mode || 'a session') + ' and was refused (' + s.err + '); pressed once more as a person\'s gesture, it asked for nothing new in 12 s: the press did not count as a person\'s. Press it on the headset, or try again.');
    if (s && s.state === 'asked') return fail('the page asked for ' + (s.mode || 'AR') + " and nothing answered in 8 s: Quest Browser is most likely asking a question on the headset (allow this site AR, spatial data or the camera): someone answers it there once (Allow, it is remembered), then open again.");
    if (doc.app) return fail('pressed Enter AR, but no session started in 15 s. The browser may be asking a question on the headset (to allow AR for this site): someone has to answer it there once.');
    const st = (await evalOn(cdp, findArExpr({ look: 'stop' })).catch(() => ({}))).v;
    let stop = '';
    try { stop = JSON.parse(st).stop || ''; } catch {}
    if (stop) { row.xr = 'ar'; step('in AR (the button now says ' + quoted(stop) + '; the session itself not seen).'); return row; }
    return fail('pressed ' + quoted(f.text) + ', but the page asked for no session: the button may open a menu first, or not be its AR button. Look (fleet shot ' + n + ") and name it with --press '<text>'.");
  } finally { if (cdp) cdp.close(); INFLIGHT.delete(row); }
}

// ---------- the bench helpers running on this computer (EV: one started before an update knows no laptop hold) ----------

// [{ pid, start (ms), args }] of each `adb.mjs watch` (fleet watch's helpers, or one by hand), or null when the list cannot be read
export async function helperProcs() {
  const run = (cmd, args) => new Promise((res) => {
    execFile(cmd, args, { timeout: 8000, windowsHide: true, maxBuffer: 8 << 20 }, (e, out) => res(e ? null : String(out)));
  });
  const now = Date.now(), out = [];
  if (process.platform === 'win32') {
    const t = await run('powershell', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process -Filter \"Name like 'node%'\" | ForEach-Object { [pscustomobject]@{ p = $_.ProcessId; s = $_.CreationDate.ToUniversalTime().ToString('o'); a = $_.CommandLine } } | ConvertTo-Json -Compress"]);
    if (t == null) return null;
    let L = [];
    try { L = JSON.parse(t || '[]'); } catch { return null; }
    for (const x of [].concat(L)) if (x && x.a) out.push({ pid: +x.p, start: Date.parse(x.s), args: String(x.a) });
  } else {
    const t = await run('ps', ['-A', '-o', 'pid=,etime=,args=']);
    if (t == null) return null;
    for (const l of t.split('\n')) {
      const m = l.match(/^\s*(\d+)\s+(?:(\d+)-)?(?:(\d+):)?(\d+):(\d+)\s+(.*)$/);
      if (m) out.push({ pid: +m[1], start: now - ((+m[2] || 0) * 86400 + (+m[3] || 0) * 3600 + +m[4] * 60 + +m[5]) * 1000, args: m[6] });
    }
  }
  return out.filter((p) => p.pid !== process.pid && /adb\.mjs['"]?\s+(?:.*\s)?watch\b/.test(p.args) && !/adb\.mjs['"]?\s+fleet\b/.test(p.args));
}
// the helpers that may know no hold set from this computer (EV look, hold-lock hold-9): fleet watch starts each with --holds 2,
// a word a helper of these tools takes (adb.mjs) and an older one never had; and (EV review of the second fix round) every
// helper of these tools, started by fleet watch or by hand, leaves its own word as it starts, helpers/<pid>.json beside adb.json
// ({ pid, at, holds: 2 }, removed as it stops), trusted only for a process that started before it was written (a pid used again
// by a later process is not). One with neither is old when it was started by fleet watch (its --name: an older fleet watch,
// whatever the files' times say) or before these tools last changed (one started by hand; BENCH_FLEET_BUILT, ms, stands in for
// the files' time in the test). { list (null: the process list could not be read), old (each with why: the reason in words) }
export const HOLDS_WORD = ['--holds', '2'];
const helperMark = (pid) => { try { return JSON.parse(fs.readFileSync(path.join(path.dirname(configFile()), 'helpers', pid + '.json'), 'utf8')); } catch { return null; } };
export async function oldHelpers() {
  const L = await helperProcs();
  if (!L) return { list: null, old: [] };
  let built = +process.env.BENCH_FLEET_BUILT || 0;
  if (!built) { try { built = Math.max(fs.statSync(ADB_MJS).mtimeMs, fs.statSync(fileURLToPath(import.meta.url)).mtimeMs); } catch { built = 0; } }
  const knows = (p) => {
    if (/(^|\s)--holds\s+([2-9]|\d\d+)(\s|$)/.test(p.args)) return true;
    const m = helperMark(p.pid);
    return !!m && m.pid === p.pid && m.holds >= 2 && Number.isFinite(m.at) && (!Number.isFinite(p.start) || (m.at >= p.start - 5000 && m.at - p.start < 600000));
  };
  // (a mark left by a helper that ended without removing it, 10 minutes old and its pid no helper now: removed)
  try {
    const dir = path.join(path.dirname(configFile()), 'helpers'), now = Date.now();
    for (const f of fs.readdirSync(dir)) { const m = /^(\d+)\.json$/.exec(f), fp = path.join(dir, f); if (m && !L.some((p) => p.pid === +m[1]) && now - fs.statSync(fp).mtimeMs > 600000) fs.rmSync(fp, { force: true }); }
  } catch {}
  const old = [];
  for (const p of L) {
    if (knows(p)) continue;
    if (/(^|\s)--name\s/.test(p.args)) old.push(Object.assign({}, p, { why: 'started by fleet watch from before these tools were updated: no --holds 2', fleet: true }));
    else if (built && p.start < built - 2000) old.push(Object.assign({}, p, { why: 'started before these tools were updated' }));
  }
  return { list: L, old };
}
export const OLD_LINE = (p) => 'A bench helper that knows no hold set from this computer runs (pid ' + p.pid + ', since ' + new Date(p.start).toTimeString().slice(0, 5) +
  ', ' + (p.why || 'started before these tools were updated') + '): it may open its bench page over a page opened from here, or press its Enter. ' +
  (p.fleet ? 'Stop fleet watch (Ctrl+C) and start it again.' : 'Stop it (Ctrl+C in its terminal) and start it again.');
export const PROCS_LINE = 'The process list could not be read, so a bench helper started before these tools were updated cannot be ruled out: to be sure, stop fleet watch (Ctrl+C) and start it again.';
// a helper for this headset: started by fleet watch with --name <n> (the whole name: q3 is not q3-2), or by hand with --serial <its address>
const helperFor = (L, it) => L.some((p) => new RegExp('--name\\s+' + it.name + '(?=\\s|$)').test(p.args) || (it.d && new RegExp('--serial\\s+' + it.d.serial.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=\\s|$)').test(p.args)));

const ask = (q) => new Promise((res) => { const rl = createInterface({ input: process.stdin, output: F.json ? process.stderr : process.stdout, historySize: 0 }); rl.question(q, (a) => { rl.close(); res(a); }); });
async function cmdOpen() {
  const fl = fleetCfg();
  let url = F.bench ? '' : F.args[0] || '', rest = F.bench ? F.args : F.args.slice(1);
  if (!F.bench && !url) throw new Fail("Usage: fleet open <url> <name ...>|all [--ar] [--press '<text>'] [--room <XYZ> [--defaults]] [--fresh] [--force] [--yes], or fleet open --bench <name ...>|all.");
  if (!F.bench && !/^[a-z]+:/i.test(url) && fl[url.toLowerCase()]) throw new Fail('Give the address first: fleet open <url> ' + F.args.join(' ') + ' (or fleet open --bench ' + F.args.join(' ') + ').');
  if (url) checkUrl(url);
  const bench = F.bench || isBenchAddr(url);
  // (EV rooms: --room XYZ into this app's address, --defaults its &fresh; an address of this app naming s=XYZ is checked too)
  let room = '';
  if (F.room || F.defaults) {
    if (bench) throw new Fail('--room and --defaults are not for the bench page: bench mode holds the address\'s room back. Nothing was opened.');
    room = F.room || roomOfAddr(url);
    if (!room) throw new Fail('--defaults goes with a room: --room XYZ (each headset\'s settings back to the defaults as it joins). Nothing was opened.');
    url = roomAddr(url, room, F.defaults);
  } else if (!bench) room = roomOfAddr(url);
  if (bench) url = benchAddr(F.benchSite);
  if (F.press != null) { const w = pressWhy(F.press); if (w) throw new Fail(w); if (bench) throw new Fail('--press is not for the bench page: --bench --ar presses its Enter.'); F.ar = true; }
  const names = namesOf(rest, fl, { none: 'refuse', owner: 'skip' }), many = names.length > 1 || rest.includes('all');
  if (!names.length) throw new Fail('Nothing to open: every headset named is the owner\'s (name it to include it).', 1);
  if (many && !F.yes && !process.stdin.isTTY) throw new Fail('Opening on ' + names.length + ' headsets asks first: run it in a terminal, or add --yes (in a script). Nothing was opened.');
  const H = await oldHelpers();
  for (const p of H.old) warn(OLD_LINE(p));
  if (!H.list && !bench) warn(PROCS_LINE);
  const { R, code } = await reached(names);
  const ok = R.items.filter((it) => it.d);
  if (many && !F.yes && ok.length) {
    const now = await Promise.all(ok.map(async (it) => { const s = await shownTab(runOf(it.d), F.site); return it.name + ': shows ' + (s.page ? shortUrl(s.page.url) + (s.page.title ? ' ' + quoted(s.page.title) : '') : s.why); }));
    (F.json ? console.error : console.log)(now.join('\n'));
    const a = await ask('Open ' + url + (F.ar ? ' in AR' : '') + (room ? ', into room ' + room + (F.defaults ? ' (each one\'s settings back to the defaults as it joins)' : '') : '') + ' on ' + ok.map((it) => it.name).join(', ') + '? Whatever they show now is replaced [y/N] ');
    if (!/^y(es)?$/i.test(String(a).trim())) { await unforward(); say('Nothing was opened.'); return 1; }
  }
  // (one after another, --stagger apart, so a heavy page does not load on every headset in the same second)
  const rows = await Promise.all(ok.map(async (it, i) => {
    if (i && F.stagger) await sleep(i * F.stagger * 1000);
    return openOn(it, { url, ar: F.ar, press: F.press, bench, fresh: F.fresh, force: F.force, awake: !F.noAwake, site: F.site, room });
  }));
  await unforward();
  if (bench && H.list) for (const it of ok) if (!helperFor(H.list, it) && !F.ar) (F.json ? warn : say)(it.name + ': no helper runs for it: the bench page waits for Enter (fleet watch, or add --ar).');
  for (const it of R.items) if (!it.d) rows.push({ name: it.name, opened: '', url, title: '', xr: '', pressed: null, confirmed: false, hidden: false, why: 'not reached: ' + it.why, code: 3 });
  rows.sort((a, b) => names.indexOf(a.name) - names.indexOf(b.name));
  if (F.json) console.log(JSON.stringify(rows, null, 2));
  else {
    printLine(table(['name', 'opened', 'page', 'AR'].concat(room ? ['room ' + room] : [], ['note']), rows.map((r) => [r.name, r.opened || 'NO', r.code === 3 ? '' : shortUrl(r.url) + (r.title ? ' ' + quoted(r.title) : ''),
      !F.ar ? '' : r.xr === 'ar' ? (r.hidden ? 'hidden' : r.confirmed ? 'yes' : 'yes (not seen)') : r.xr === 'vr' ? 'VR' : 'NO'].concat(room ? [r.room === room ? 'yes' : r.room ? 'NO (' + r.room + ')' : 'NO'] : [], [r.why]))));
    if (room && rows.some((r) => r.room === room)) printLine('In room ' + room + ': ' + rows.filter((r) => r.room === room).map((r) => r.name).join(', ') + '. Each ends on the address #s=' + room + ' (and its relay, if one is named): a reload stays in the room.');
    // (EV review: whenever a hold stands after it, a failed open too; one that failed before anything opened put it back)
    const held = rows.filter((r) => r.held).map((r) => r.name);
    if (!bench && held.length) printLine('Held from this computer: ' + held.join(', ') + ' (no bench helper opens its page over ' + (held.length > 1 ? 'these' : 'it') + ' or presses anything, until fleet open --bench <name>).');
    const px = rows.filter((r) => r.prox).map((r) => r.name);
    if (px.length && !bench) printLine(proxLine(px));
  }
  return rows.some((r) => r.code === 4) ? 4 : rows.some((r) => r.code === 1) ? 1 : code;
}

// prox on|off: the proximity override held (the headset never sleeps unworn) or given back, each read back
async function cmdProx() {
  const w = (F.args[0] || '').toLowerCase();
  if (!['on', 'off'].includes(w)) throw new Fail('Usage: fleet prox on|off [<name ...>|all]: on holds the proximity override (it never sleeps unworn), off gives it back (the end of the day).');
  const fl = fleetCfg(), names = namesOf(F.args.slice(1), fl, { owner: 'skip' });
  if (!names.length) throw new Fail(Object.keys(fl).length ? 'Nothing to do: every headset is the owner\'s (name it to include it).' : 'No headset named yet: node tools/bench/adb/adb.mjs fleet add <name>.', Object.keys(fl).length ? 1 : 3);
  const { R, code } = await reached(names);
  let bad = 0;
  await Promise.all(R.items.filter((it) => it.d).map(async (it) => {
    const r = await proxSet(runOf(it.d), it.name, w);
    if (r.ok) say(r.line); else { warn(r.line); bad = 1; }
  }));
  return code || bad;
}
// one headset's proximity override held ('on') or given back ('off'), read back: { ok, line } (fleet prox, and the console's End
// of day: SPEC 42.15)
export async function proxSet(run, n, w) {
  const b = await run(['shell', 'am', 'broadcast', '-a', 'com.oculus.vrpowermanager.' + (w === 'on' ? 'prox_close' : 'automation_disable')], { timeout: 10000 });
  if (!b.ok || /Exception|Error|Security|not allowed/i.test(b.out + b.err)) return { ok: false, line: n + ': refused (' + firstLine(b) + ').' };
  const now = await proxRead(run);
  if (now == null) return { ok: true, line: n + ': sent; this build does not report the override (not read back).' };
  if (w === 'on' && now === 'CLOSE') return { ok: true, line: n + ': held as worn (the proximity override): it never sleeps unworn, until a restart or fleet prox off ' + n + '.' };
  if (w === 'off' && now !== 'CLOSE') return { ok: true, line: n + ': given back (it reads ' + now + '): it sleeps when put down, as it is set to.' };
  return { ok: false, line: n + ': not taken: it reads ' + now + (w === 'off' ? ' (a running helper, fleet watch, holds it while it runs)' : '') + '.' };
}

// ---------- password: the relay's password to each headset's page, from this computer (EV, SPEC 42.11) ----------

// The owner, 10 December 2026: "is there a way to give the headsets the password for the relay via adb or a link or something".
// Never by a link or an address (AGENTS.md: the relay's password never goes into a log line, link, address, room key or file;
// shared.js keeps it per relay origin in localStorage relayTokens): the page's own Shared dialog takes it, as a person types it
// on the 2D page before AR, and checks it on the relay (/api/ping) before it keeps it. At v331 (the event site, branch main):
// on stories.lbi-netmed.com the dialog OFFERS the home relay (shared.js's HOME_RELAY; the field #shHome, Enter: homeTry, which
// keeps it once the relay accepts it and from then on uses that relay as one typed in); a relay that asks for it (a page the
// relay serves, or one opened with #relay=<it>: a 401 there) shows #shPass (Enter: authTry, the same check). HOST.collab.auth()
// says where it stands ({ state, at, home, offer }); homeTry itself is not reachable from outside, so the field and its Enter are
// the way in, after HOST.collab.dialog(true) has bound the dialog's listeners. Read back: only whether relayTokens has a key for
// the relay's origin (a boolean), never the password.
// the relays the app's copies offer, as shared.js's HOME_RELAY at networks-v331 (a page on that host offers it)
export const HOME_RELAYS = { 'stories.lbi-netmed.com': 'https://main.lab.lbi-netmed.com' };
// The relay whose password it is: --relay (https or http, or wss and ws as the page takes one; its address alone), else the
// site's: the event site's home relay, any other site's own origin (a relay serves its own page). { base (no trailing slash),
// origin, host, given (--relay naming another relay than the site's own), url (the site, opened on each headset), linkUrl (the
// site with #relay=<base>, as a room link names a relay: opened when the page neither offers nor uses a relay given) }
export function relayFor(site, given = '') {
  const s = new URL(site), own = (HOME_RELAYS[s.hostname] || s.origin).replace(/\/+$/, '');
  let base = own;
  if (given) {
    let v = String(given).trim();
    if (/[\x00-\x20\x7f"\\`]/.test(v)) throw new Fail('--relay holds a space, a quote or a control character: type it again.');
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(v)) v = 'https://' + v;
    v = v.replace(/^ws(s?):\/\//i, 'http$1://');
    let u;
    try { u = new URL(v); } catch { throw new Fail('--relay is not an address: ' + clean(String(given)).slice(0, 200)); }
    if (!/^https?:$/.test(u.protocol)) throw new Fail('--relay is https (or http on a local network), or wss or ws as the app takes it.');
    // (never a password in an address: one in --relay would sit in the shell's history and the process list)
    if (u.username || u.password || u.search || u.hash) throw new Fail("--relay takes the relay's address alone: no name, password, ? or # in it (the password is asked for, never given in an address).");
    base = (u.origin + u.pathname).replace(/\/+$/, '').replace(/\/api(\/ws)?$/, '');
  }
  checkUrl(base + '/', '--relay');
  const u = new URL(base);
  // (EV review, finding 3: plain http carries the password in the clear, from this computer's check and from every page's calls:
  // only for a relay on this computer or the local network, said once there; anywhere else refused)
  if (u.protocol === 'http:' && !localHost(u.hostname)) throw new Fail('The relay ' + u.host + ' is on plain http: its password would cross the internet in the clear, from this computer and from every headset. Plain http only for a relay on this computer or the local network (localhost, 10.x, 172.16 to 31.x, 192.168.x, 169.254.x, a .local name); give its https address (--relay https://..., or --site https://...). Nothing was done.');
  return { base, origin: u.origin, host: u.host, given: base !== own, plain: u.protocol === 'http:', url: site, linkUrl: site + '#relay=' + encodeURIComponent(base) };
}
// (EV review, finding 3) a host on this computer or the local network: loopback, the private and link-local ranges (IPv4 and
// IPv6), .local, .lan, .home.arpa, .localhost, or a name of one label (which resolves only on the local network)
export function localHost(h) {
  h = String(h || '').toLowerCase().replace(/^\[|\]$/g, '');
  if (h === 'localhost' || /\.(localhost|local|lan|home\.arpa)$/.test(h)) return true;
  const m = h.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (m) { const a = +m[1], b = +m[2]; return a === 127 || a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254); }
  if (h.includes(':')) return h === '::1' || /^f[cd][0-9a-f]{0,2}:/.test(h) || /^fe[89ab][0-9a-f]?:/.test(h);
  return !!h && !h.includes('.');
}
export const PW_PLAIN_LINE = (RL) => 'The relay at ' + RL.host + ' is on plain http (the local network): the password crosses that network in the clear on its way to it, from this computer\'s check and from each headset\'s page. At a venue, use the relay\'s https address.';
// (EV review, findings 2 and 4) why a relay's password is not taken ('' when it is): none; a control character; under 4
// characters (scrub keeps out of the printed lines only words of 4 or more: a shorter one could not be kept out of them); over
// 512; a character above U+00FF, which an HTTP header cannot carry (the page's own fetch refuses it as this computer's does).
// Never names the password
export function relayPwWhy(pw) {
  if (!pw) return 'No password';
  if (/[\x00-\x1f\x7f]/.test(pw)) return 'The password holds a control character (a stray one from a copy?)';
  if (pw.length < 4) return 'The password is shorter than 4 characters: this tool takes none that short (a word that short could not be kept out of every printed line). Give the relay a longer one, or type it on the headset by hand (Shared)';
  if (pw.length > 512) return 'The password is longer than 512 characters';
  if (/[^\x00-\xff]/.test(pw)) return 'The password holds a character an HTTP header cannot carry (above U+00FF, such as the euro sign): no browser could send it to the relay either, so it cannot be the relay\'s password';
  return '';
}
// why a fetch from this computer failed, in words (the error's code only: never its text)
const netWhy = (e) => {
  const c = String((e && e.cause && (e.cause.code || e.cause.name)) || (e && e.name) || '');
  if (/TimeoutError|AbortError|UND_ERR_CONNECT_TIMEOUT|ETIMEDOUT/.test(c)) return 'no answer in 8 s';
  if (/ENOTFOUND|EAI_AGAIN/.test(c)) return 'its name is not found (no internet on this computer?)';
  if (/ECONNREFUSED/.test(c)) return 'nothing answers there';
  if (/CERT|SELF_SIGNED|UNABLE_TO_VERIFY|ERR_TLS/.test(c)) return 'its certificate is not one this computer trusts (the laptop relay\'s own?)';
  return 'the connection failed' + (c ? ' (' + c.slice(0, 40) + ')' : '');
};
// (the laptop's own check, once, before any headset) GET <relay>/api/ping, first with no password (a relay that wants none says
// so; none at all never counts as a wrong try), then with it, as the page checks it: { st: 'right', 'wrong', 'limit', 'open' (it
// wants none), 'odd' (not this app's relay), 'away' (not reached from here), why }. No redirect is followed (the password stays
// with the relay named)
export async function relayPing(RL, pw, ms = 8000) {
  // (EV review, finding 4: a character an HTTP header cannot carry makes fetch throw a TypeError, which would read as not reached)
  if (/[^\x00-\xff]/.test(String(pw || ''))) return { st: 'badchars', why: 'holds a character an HTTP header cannot carry (above U+00FF, such as the euro sign): no browser could send it to the relay either' };
  const ping = async (t) => {
    try {
      const r = await fetch(RL.base + '/api/ping', { headers: t ? { Authorization: 'Bearer ' + t } : {}, cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(ms) });
      let j = null;
      try { j = await r.json(); } catch {}
      return { status: r.status, j };
    } catch (e) { return { err: netWhy(e) }; }
  };
  const isRelay = (j) => !!(j && typeof j === 'object' && (j.proto || j.now));
  const a = await ping('');
  if (a.err) return { st: 'away', why: a.err };
  if (a.status === 200 && isRelay(a.j)) return { st: 'open', why: 'it answered without a password' };
  if (a.status === 429) return { st: 'limit', why: 'it holds this network back for a minute (too many wrong passwords from it)' };
  if (a.status !== 401) return { st: 'odd', why: 'it answered ' + a.status + ', not as this app\'s relay does' };
  const b = await ping(pw);
  if (b.err) return { st: 'away', why: b.err };
  if (b.status === 200 && isRelay(b.j)) return { st: 'right', why: '' };
  if (b.status === 401) return { st: 'wrong', why: 'it says this is not its password' };
  if (b.status === 429) return { st: 'limit', why: 'it holds this network back for a minute (too many wrong passwords from it)' };
  return { st: 'odd', why: 'it answered ' + b.status + ' with the password, not as this app\'s relay does' };
}

// The in-page parts: fixed functions, sent as their source with their arguments as DevTools call arguments (callIn), never
// pasted into an expression. pwRead(want): where the page stands for the relay want = { base, origin }, by words and booleans
// only: kept (relayTokens has a key for its origin: never the value), relay (the one it uses: 'ours', 'other' or ''), auth
// (HOST.collab.auth().state) and at ('ours' when the relay that asks is this one), home and offer (the offered relay's state and
// whether it is this one), the dialog open, its Forget the password shown
function pwRead(want) {
  const H = (typeof HOST !== 'undefined' && HOST) || window.HOST || null, C = H && H.collab;
  const g = (f, d) => { try { const v = f(); return v === undefined || v === null ? d : v; } catch (e) { return d; } };
  const norm = (s) => String(s || '').trim().replace(/^ws(s?):\/\//i, 'http$1://').replace(/[?#].*$/, '').replace(/\/+$/, '').replace(/\/api(\/ws)?$/, '');
  const host = (s) => { try { return new URL(s).host; } catch (e) { return '?'; } };
  if (!C || typeof C.auth !== 'function' || typeof C.dialog !== 'function') return { collab: false, app: !!(H && H.shell) };
  const a = g(() => C.auth(), {}) || {}, relay = norm(g(() => C.relay, '')), offer = norm(a.offer);
  let kept = false;
  try { const t = JSON.parse(localStorage.getItem('relayTokens') || '{}'); kept = !!t && typeof t === 'object' && Object.prototype.hasOwnProperty.call(t, want.origin) && typeof t[want.origin] === 'string' && t[want.origin] !== ''; } catch (e) { kept = false; }
  const d = document.getElementById('shared'), fg = d && d.querySelector('[data-sh="forget"]');
  // (served: whether the page has asked its own server if it is a relay: null until then, which a page with no room in its address
  // does only when Shared opens; until then it names no relay even when its own server is one)
  const sv = g(() => (typeof C.internals === 'function' ? C.internals().served : null), null);
  return { collab: true, app: true, session: !!g(() => H.session, null), kept, served: sv === true ? true : sv === false ? false : null,
    relay: !relay ? '' : relay === want.base ? 'ours' : 'other', relayHost: relay && relay !== want.base ? host(relay) : '',
    auth: String(a.state || ''), at: !a.at ? '' : a.at === want.origin ? 'ours' : 'other', home: String(a.home || ''),
    offer: !offer ? '' : offer === want.base ? 'ours' : 'other', offerHost: offer && offer !== want.base ? host(offer) : '',
    code: String(g(() => C.code, '') || ''), open: !!(d && !d.hidden), forget: !!(fg && !fg.hidden),
    field: { home: !!document.getElementById('shHome'), pass: !!document.getElementById('shPass') } };
}
// the Shared dialog opened (its listeners bound at its first opening) or closed, as its button does: 'was' (open already), 'now'
// (opened or closed now), 'none' (no dialog)
function pwDialog(open) {
  const H = (typeof HOST !== 'undefined' && HOST) || window.HOST || null, C = H && H.collab, d = document.getElementById('shared');
  if (!C || typeof C.dialog !== 'function' || !d) return 'none';
  const was = !d.hidden;
  if (open && !was) C.dialog(true);
  else if (!open && was) C.dialog(false);
  return was === !!open ? 'was' : 'now';
}
// the password typed into the field (#shHome for the offered relay, #shPass for one that asks) and Enter pressed in it, as a
// person does; { sent, now: the page's state just after (its check starts at once: 'checking') }. Nothing of the field is read
function pwType(pw, how) {
  try {
    const H = (typeof HOST !== 'undefined' && HOST) || window.HOST || null, C = H && H.collab, f = document.getElementById(how === 'home' ? 'shHome' : 'shPass');
    if (!f || !C) return { sent: false, now: '' };
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(f, pw);
    f.dispatchEvent(new Event('input', { bubbles: true }));
    f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }));
    let a = {};
    try { a = C.auth() || {}; } catch (e) { a = {}; }
    return { sent: true, now: String((how === 'home' ? a.home : a.state) || '') };
  } catch (e) { return { sent: false, now: '' }; }
}
// both fields emptied (the page empties one only once its password is accepted), and the dialog closed when this opened it
function pwEnd(close) {
  for (const id of ['shHome', 'shPass']) {
    const f = document.getElementById(id);
    if (f) { try { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(f, ''); } catch (e) { f.value = ''; } }
  }
  if (close) { try { const H = (typeof HOST !== 'undefined' && HOST) || window.HOST || null; H.collab.dialog(false); } catch (e) { /* gone */ } }
  return 'ok';
}
// the dialog's Forget the password pressed, as a person presses it ('pressed', or 'none' while it is not shown)
function pwForgetPress() {
  const d = document.getElementById('shared'), b = d && d.querySelector('[data-sh="forget"]');
  if (!b || b.hidden) return 'none';
  b.click();
  return 'pressed';
}
// (EV review, finding 10) the password the page keeps for the relay, checked on that relay now by the page itself with its own
// word (never read out of the page): GET <relay>/api/ping with it, as the page's own calls send it. tell: the answer handed to the
// page's own relaySaw (networks-v331 has it on HOST.collab), so a refused word is let go by the page itself and its Shared dialog
// asks again ('stale'), as after any of its own calls; without tell (--check) the page is told nothing. 'ok', 'stale' (401),
// 'limit' (429), 'away' (no answer in 6 s), 'odd' (another answer), 'none' (no word kept for it)
async function pwVerify(want, tell) {
  let t = '';
  try { const o = JSON.parse(localStorage.getItem('relayTokens') || '{}'); t = o && typeof o === 'object' && typeof o[want.origin] === 'string' ? o[want.origin] : ''; } catch (e) { t = ''; }
  if (!t) return 'none';
  let st = 0, j = null;
  const ab = new AbortController(), to = setTimeout(() => ab.abort(), 6000);
  try {
    const r = await fetch(want.base + '/api/ping', { cache: 'no-store', headers: { Authorization: 'Bearer ' + t }, signal: ab.signal });
    st = r.status;
    try { j = await r.json(); } catch (e) { j = null; }
  } catch (e) { t = ''; return 'away'; } finally { clearTimeout(to); }
  if (tell) { try { const H = (typeof HOST !== 'undefined' && HOST) || window.HOST || null; if (H && H.collab && typeof H.collab.relaySaw === 'function') H.collab.relaySaw(want.base, st, t, j); } catch (e) { /* an older page: let go through its dialog */ } }
  t = '';
  return st >= 200 && st < 300 && j && typeof j === 'object' && (j.proto || j.now) ? 'ok' : st === 401 ? 'stale' : st === 429 ? 'limit' : 'odd';
}
// what pwVerify's word says after 'keeps a password for <relay>'
export const PW_VER_SAY = { ok: ', and the relay takes it (the page checked it just now)', away: ' (not checked: the relay was not reached from the headset)', limit: ' (not checked: the relay holds this network back for a minute)',
  odd: ' (not checked: the relay answered oddly)', skipped: ' (not checked: the relay held the network back at an earlier headset)' };
// a fixed function of this file run in the page with its arguments passed as DevTools call arguments: an exception is said by
// name only (its text could hold an argument), the global object it was called on let go; an async one waited for
export async function callIn(cdp, fn, args = [], ms = 6000) {
  const g = await cdp.send('Runtime.evaluate', { expression: 'globalThis', returnByValue: false }, ms);
  const id = g && g.result && g.result.objectId;
  if (!id) return { err: 'the page gave no global object' };
  try {
    const r = await cdp.send('Runtime.callFunctionOn', { functionDeclaration: fn.toString(), objectId: id, arguments: args.map((value) => ({ value })), returnByValue: true, awaitPromise: fn.constructor.name === 'AsyncFunction', silent: true }, ms);
    if (r.exceptionDetails) return { err: 'the page threw an error' };
    return { v: r.result ? r.result.value : undefined };
  } finally { cdp.send('Runtime.releaseObject', { objectId: id }).catch(() => {}); }
}
// the way the page takes the password now: 'already' (kept and used), 'pass' (the relay asks: #shPass), 'home' (offered: #shHome),
// 'other' (it uses or offers another relay), '' (not yet)
const pwWay = (r) => (!r ? '' : r.relay === 'ours' && r.kept && !r.auth ? 'already' : r.at === 'ours' && /^(need|stale|wrong|limit|away)$/.test(r.auth) ? 'pass'
  : r.offer === 'ours' && r.home !== 'checking' ? 'home' : r.relay === 'other' || r.offer === 'other' || r.at === 'other' ? 'other' : '');
export const PW_WORDS = { kept: 'kept and accepted', already: 'kept already, the relay takes it (left)', unverified: 'kept already, NOT checked (left)', stale: 'kept, REFUSED by the relay', wrong: 'WRONG on this headset', limit: 'too many wrong tries (this network)', away: 'NOT kept: the relay not reached',
  other: 'NOT given: another relay', none: 'NOT given: not asked for', failed: 'NOT given', stopped: 'not given (stopped)', forgotten: 'forgotten', 'none kept': 'none kept', byhand: 'kept: forget by hand', nopage: 'no page of the site' };
// the outcomes that leave a headset with a password the relay takes, or one kept that could not be checked (setup, the console)
export const PW_OK = ['kept', 'already', 'unverified'];
// One headset. mode 'give': the site opened in place in the tab it shows (openOn, held from this computer, not in AR), its Shared
// dialog opened, the relay's part waited for (8 s), the password typed into its field and Enter pressed, the page's own check
// waited for (10 s), the fields emptied and the dialog closed again. (EV review, finding 10) A word the page keeps already for
// that relay is checked on the relay by the page first (pwVerify): taken, left; refused (the relay's password changed since), let
// go by the page itself and the new one given. 'check': a page of the site read where it is, nothing opened or changed in it (a
// kept word checked on the relay by the page, the page told nothing). 'forget': the site opened, the dialog's Forget the
// password pressed. o: { RL (relayFor), site, pw, replace, fw, say, warn, noVerify (check: the network held back at an earlier
// headset, not checked again) }. { name, st (PW_WORDS' keys), kept, ver (pwVerify's word, when it ran), uses ('yes', 'no',
// 'another (<host>)'), why, code (0, 4 not done, 1 adb.json), held, stop (a refusal: the rest are not given it) }
export async function pwOn(it, mode, o) {
  const n = it.name, RL = o.RL, want = { base: RL.base, origin: RL.origin }, fw = o.fw || FW, run = runOf(it.d);
  const step = o.say || ((m) => say(n + ': ' + m)), bad = o.warn || ((m) => warn(n + ': ' + m));
  const res = { name: n, st: '', kept: null, ver: '', uses: '', why: '', code: 0, held: false, stop: false };
  const out = (st, why = '', ok = false) => { res.st = st; res.why = why; res.code = ok ? 0 : res.code || 4; if (why) (ok ? step : bad)(why); return res; };
  const usesOf = (r) => (r.relay === 'ours' ? 'yes' : r.relay === 'other' ? 'another (' + r.relayHost + ')' : r.served === null ? 'not known yet (it asks when Shared opens)' : 'no');
  if (mode === 'check') {
    const p = await pageOf(run, o.site, () => 0, fw);
    if (!p.target) return out('nopage', p.why + ': open the site first (fleet open ' + o.site + ' ' + n + '), or give the password (fleet password ' + n + ').');
    let cdp = null;
    try {
      cdp = await Cdp.open(wsOf(p.target));
      const r = (await callIn(cdp, pwRead, [want], 4000).catch((e) => ({ err: e.message }))).v || null;
      if (!r || !r.collab) return out('failed', 'not this app\'s page (' + shortUrl(p.target.url) + '): nothing read.');
      res.kept = r.kept; res.uses = usesOf(r);
      const where = '; uses that relay: ' + res.uses + ' (read on ' + shortUrl(p.target.url) + ', nothing changed).';
      if (!r.kept) return out('none kept', 'keeps no password for ' + RL.host + where, true);
      res.ver = o.noVerify ? 'skipped' : (await callIn(cdp, pwVerify, [want, false], 9000).catch(() => ({}))).v || 'odd';
      if (res.ver === 'stale') return out('stale', 'keeps a password for ' + RL.host + ', but the relay REFUSES it now (its password changed since?): fleet password ' + n + ' gives the new one (the page lets the old one go itself)' + where);
      return out('kept', 'keeps a password for ' + RL.host + (PW_VER_SAY[res.ver] || '') + where, true);
    } catch (e) { return out('failed', 'DevTools: ' + e.message); } finally { if (cdp) cdp.close(); }
  }
  // the dialog's Forget the password (forget, --replace before giving, and a refused word an older page did not let go):
  // 'forgotten', 'none kept', 'byhand', or a failure (the dialog opened first: a page its relay serves names that relay only once
  // Shared has asked, so the relay in use is read after that, up to 5 s)
  const forget = async (call, rd, r) => {
    if (!r.kept) return 'none kept';
    let opened = 'none';
    try {
      opened = (await call(pwDialog, [true])).v || 'none';
      if (opened === 'none') return 'failed';
      let end = Date.now() + 5000, k = r;
      while (Date.now() < end) { k = (await rd()) || k; if (k.forget || (k.served !== null && k.relay !== 'ours')) break; await sleep(300); }
      if (!k.forget) return k.relay !== 'ours' && (k.served !== null || k.relay) ? 'byhand' : 'failed';
      if ((await call(pwForgetPress, [])).v !== 'pressed') return 'failed';
      end = Date.now() + 3000;
      while (Date.now() < end) { k = await rd(); if (k && !k.kept) return 'forgotten'; await sleep(200); }
      return 'failed';
    } finally { await call(pwEnd, [opened === 'now']).catch(() => {}); }
  };
  let pass = 0;
  const then = async (cdp0, doc) => {
    // (EV review, finding 1: DevTools' connection found again when it drops, so the page's outcome is still read and its fields
    // still emptied; the connections opened here are closed at the end, openOn closes its own)
    const L = { c: cdp0, own: [] };
    const live = async () => {
      if (!L.c.closed) return L.c;
      const P = await pagesOf(run, fw);
      const p = P.pages.find((q) => q.url === doc.url) || P.pages.find((q) => q.url.startsWith(o.site));
      if (!p) throw new Error('DevTools lost the page and did not find it again');
      L.c = await Cdp.open(wsOf(p)); L.own.push(L.c);
      return L.c;
    };
    const call = async (fn, args = [], ms = 6000) => callIn(await live(), fn, args, ms);
    const rd = async () => { const a = await call(pwRead, [want], 4000).catch((e) => ({ err: e.message })); return a.v || null; };
    try { return await giveOn(call, rd, doc); } finally { for (const c of L.own) c.close(); }
  };
  const giveOn = async (call, rd, doc) => {
    let r = await rd();
    // (--relay naming a relay the page neither offers nor uses: opened once more with it named in the address, #relay=, which
    // the page takes as a room link's relay and uses from then on; never the password)
    if (r && r.collab && !pass && RL.given && r.offer !== 'ours' && r.relay !== 'ours') { res.relink = true; return; }
    if (!r || !r.collab) return out('failed', (r && r.app ? 'this page has no shared rooms to take a password (an older copy of the app?)' : 'not this app\'s page (' + shortUrl(doc.url) + ')') + ': nothing ' + (mode === 'forget' ? 'forgotten' : 'given') + '. Look: fleet shot ' + n + '.');
    if (mode === 'forget') {
      const f = await forget(call, rd, r);
      r = (await rd()) || r; res.kept = r.kept; res.uses = usesOf(r);
      if (f === 'forgotten') return out('forgotten', 'the password for ' + RL.host + ' forgotten (the page\'s own Forget the password)' + (r.relay === 'ours' ? '; it still names that relay and asks for the password again.' : '; it no longer uses that relay (rooms peer to peer until it is given again).'), true);
      if (f === 'none kept') return out('none kept', 'keeps no password for ' + RL.host + ': nothing to forget.', true);
      if (f === 'byhand') return out('byhand', 'keeps a password for ' + RL.host + ' but does not use that relay now, so its Shared dialog offers no Forget for it: on the headset, Quest Browser\'s settings, clear the data of ' + shortUrl(doc.url).replace(/\/.*$/, '') + ' (its rooms and settings go too), or fleet password --forget --relay ' + RL.base + ' ' + n + '.');
      return out('failed', 'the page\'s Forget the password did not take (the Shared dialog did not show it, or the password stayed): forget it by hand on the headset (Shared, Forget the password).');
    }
    // (EV review, finding 10) a word kept already for this relay, checked on it by the page now: taken, left; held back, the rest
    // stopped; not checked (the relay not reached from the headset), left and said; refused, let go by the page itself (v331's
    // relaySaw makes its dialog ask again, 'stale'; an older page is made to forget it by its dialog) and the new one given
    const keptNow = async () => {
      const v = (await call(pwVerify, [want, true], 9000).catch(() => ({}))).v || 'away';
      res.ver = v;
      if (v === 'none') return null;
      if (v === 'ok') { res.kept = true; res.uses = 'yes'; return out('already', 'keeps a password for ' + RL.host + ' already, uses that relay, and the relay takes it (the page checked it just now): left as it is (--replace gives it again).', true); }
      if (v === 'limit') { res.stop = true; return out('limit', RL.host + ' holds this headset\'s network back (too many wrong passwords from it in the last minute): nothing checked or given. Stopped: the rest are not given it; wait a minute, then run this again.'); }
      if (v !== 'stale') { res.kept = true; res.uses = 'yes'; return out('unverified', 'keeps a password for ' + RL.host + ' already and uses that relay, but it could not be checked (' + (v === 'away' ? 'the relay was not reached from the headset' : 'the relay answered oddly') + '): left as it is (--replace gives it again, and the page checks it).', true); }
      const k = (await rd()) || r;
      if (k.kept && (await forget(call, rd, k)) !== 'forgotten') return out('failed', 'the relay refuses the password it keeps for ' + RL.host + ' (its password changed since?), and the page did not let it go: forget it by hand (Shared, Forget the password), then run this again.');
      step('the password it kept for ' + RL.host + ' is refused by the relay now (its password changed since?): the page let it go; giving the new one.');
      return null;
    };
    let checked = false;
    if (r.kept && r.relay === 'ours' && !o.replace) { checked = true; const a = await keptNow(); if (a) return a; r = (await rd()) || r; }
    if (r.kept && o.replace) {
      const f = await forget(call, rd, r);
      if (f === 'forgotten') step('the password it kept for ' + RL.host + ' forgotten first (--replace).');
      else if (f !== 'none kept') return out('failed', 'the password it kept for ' + RL.host + ' could not be forgotten first (--replace): nothing given. ' + (f === 'byhand' ? 'It does not use that relay now: clear the site\'s data on the headset.' : 'Forget it by hand (Shared, Forget the password).'));
    }
    let opened = 'none', typed = null;
    try {
      opened = (await call(pwDialog, [true])).v || 'none';
      if (opened === 'none') return out('failed', 'the page has no Shared dialog (an older or another copy of the app?): nothing given.');
      let way = '', end = Date.now() + 8000;
      while (Date.now() < end) {
        r = (await rd()) || r; way = pwWay(r);
        // (a page its relay serves names it, and its word kept, only once Shared has asked: checked then)
        if (way === 'already' && !checked && !o.replace) { checked = true; const a = await keptNow(); if (a) return a; way = ''; continue; }
        if (way) break;
        await sleep(300);
      }
      if (way === 'already') { res.kept = true; res.uses = 'yes'; return out('unverified', 'keeps a password for ' + RL.host + ' already and uses that relay: left as it is (--replace gives it again).', true); }
      if (way === 'other') return out('other', 'the page uses ' + (r.relayHost || r.offerHost || 'another relay') + ', not ' + RL.host + ', so it neither offers nor asks for this one: nothing given. To switch it: --relay ' + RL.base + ' (the page is opened with that relay), or Forget the other relay\'s password in its Shared dialog first.');
      if (!way) return out('none', 'the page neither offers ' + RL.host + ' nor asks for its password after 8 s (' + (r.relay === 'ours' ? 'it uses that relay and was not asked for one' : 'no relay offered') + '): nothing given. Look: fleet shot ' + n + '.');
      // (from here a Ctrl+C, or this process stopped, empties the fields first: PW_LIVE)
      typed = { name: n, end: async () => { const a = await call(pwEnd, [true], 2500); if (a.err) throw new Error(a.err); } };
      PW_LIVE.add(typed);
      const t = (await call(pwType, [o.pw, way])).v || null;
      if (!t || !t.sent) return out('failed', 'the page\'s password field (' + (way === 'home' ? '#shHome' : '#shPass') + ') was not there to type into: nothing checked.');
      if (t.now !== 'checking') return out('failed', 'Enter in the page\'s password field started no check (it says ' + JSON.stringify(t.now || 'nothing') + '): nothing kept. Give it by hand (Shared, the relay\'s password).');
      step('the password typed into the page\'s Shared dialog (' + (way === 'home' ? 'the relay it offers, ' + RL.host : RL.host + ' asks for it') + '); the page checks it on the relay ...');
      // the page's own check (it gives up after 8 s itself), up to 10 s
      let st = 'checking';
      end = Date.now() + 10000;
      while (Date.now() < end) { await sleep(300); const k = await rd(); if (!k) continue; r = k; st = way === 'home' ? r.home : r.auth; if (st !== 'checking') break; }
      res.kept = r.kept; res.uses = usesOf(r);
      if (st === '' && r.kept) return out('kept', 'kept and accepted: the page checked it on ' + RL.host + (r.relay === 'ours' ? ' and uses that relay now.' : ' (it does not use that relay yet: ' + (r.relayHost ? 'it uses ' + r.relayHost : 'no relay in use') + ').'), true);
      res.stop = st === 'wrong' || st === 'limit';
      if (st === 'wrong') return out('wrong', 'the relay refused it from this headset (the page says it is not ' + RL.host + '\'s password), though this computer\'s check passed: does this headset reach another relay by that name, or did the password change since? Stopped: the rest are not given it (each wrong try counts against the venue\'s network).');
      if (st === 'limit') return out('limit', RL.host + ' holds this headset\'s network back (too many wrong passwords from it in the last minute): nothing kept. Stopped: the rest are not given it; wait a minute, then run this again.');
      if (st === 'away' || st === 'checking') return out('away', 'the headset could not reach ' + RL.host + (st === 'checking' ? ' (no answer in 10 s)' : '') + ': nothing kept. Its network (the venue Wi-Fi\'s firewall, or no internet there)? Run this again once it can reach it.');
      return out('failed', 'the page says ' + JSON.stringify(st) + ' after its check: nothing kept.');
    } finally {
      const e = await call(pwEnd, [opened === 'now']).catch(() => ({ err: 'gone' }));
      if (typed) { PW_LIVE.delete(typed); if (e.err) bad('its Shared dialog\'s password field could not be emptied (DevTools lost the page): close the Shared dialog on the headset.'); }
    }
  };
  let row;
  try {
    for (;;) {
      res.relink = false;
      row = await openOn(it, { url: pass ? RL.linkUrl : RL.url, site: o.site, ar: false, fw, say: o.say, warn: o.warn, then });
      if (!res.relink || pass++) break;
      step('the page neither offers nor uses ' + RL.host + ': opened again with that relay named in its address (#relay=, as a room link names one).');
    }
  } catch (e) { return out('failed', 'DevTools: ' + e.message); }
  delete res.relink;
  res.held = !!row.held;
  if (!res.st) { res.st = 'failed'; res.why = row.why || 'the site did not open'; res.code = row.code || 4; }
  return res;
}
// (EV review, finding 1) the pages a password was typed into and not emptied yet: Ctrl+C (main's quit, a question's Ctrl+C,
// setup's, the console's stop) empties each one's fields and closes its dialog first, best effort, on its DevTools connection
// (found again when it dropped), so the word is not left in a masked field on the headset
const PW_LIVE = new Set();
export async function pwLiveEnd(tell = (m) => warn(m)) {
  for (const e of [...PW_LIVE]) {
    PW_LIVE.delete(e);
    const ok = await Promise.race([e.end().then(() => true, () => false), sleep(4000).then(() => false)]);
    tell(e.name + ': stopped while its page held the password in its Shared dialog: ' + (ok ? 'the field emptied and the dialog closed.' : 'its field could not be emptied (DevTools lost the page): close the Shared dialog on the headset.'));
  }
}
// the password: FLEET_RELAY_PASSWORD (taken as this file loaded), else asked once at a terminal, hidden (lineIn's question: no
// history, nothing typed ahead shown, Ctrl+C clean); never an argument or a file. Where the input is not a terminal the typing
// could show, so it must come from the environment. Trimmed as the page trims it; refused when relayPwWhy says so; kept out of
// every line from here on. (EV review, finding 15) In two steps: relayPwFrom() before any headset is reached (the variable taken,
// or a terminal there to ask at: either refused at once, before adb), relayPwGet() once one is (the question asked only then)
// (EV review, finding 9: bash's read -rs makes a shell variable that is not exported, given to this one command alone)
export const RELAY_PW_HOW = 'set it hidden in FLEET_RELAY_PASSWORD first (PowerShell 7: $env:FLEET_RELAY_PASSWORD = Read-Host -MaskInput; Windows PowerShell 5: $s = Read-Host -AsSecureString; ' +
  '$env:FLEET_RELAY_PASSWORD = [Net.NetworkCredential]::new(\'\', $s).Password; cmd: run it from PowerShell instead; bash, macOS and Git Bash: read -rs FLEET_RELAY_PASSWORD, then FLEET_RELAY_PASSWORD="$FLEET_RELAY_PASSWORD" node ... on one line, so only that command gets it), or run this in a terminal (in Git Bash: winpty node ...)';
// (EV, SPEC 42.13: fromFile, the passwords file's relay-password, taken after the variable and before a terminal; the line saying
// so is the command's own From line)
function relayPwFrom(fromFile = null) {
  if (ENV_PW.v != null) {
    const pw = String(ENV_PW.v).trim();
    ENV_PW.v = null;
    const why = relayPwWhy(pw);
    if (why) throw new Fail(why + ': nothing was done.');
    secret(pw);
    say('The relay\'s password is taken from the environment (FLEET_RELAY_PASSWORD): never shown, held only until this command ends. Your shell still holds it: clear it when done (PowerShell: Remove-Item Env:FLEET_RELAY_PASSWORD; bash: unset FLEET_RELAY_PASSWORD).');
    return pw;
  }
  if (fromFile != null) {
    const why = relayPwWhy(fromFile);
    if (why) throw new Fail(why + ' (the passwords file\'s relay-password): nothing was done.');
    secret(fromFile);
    return fromFile;
  }
  if (!process.stdin.isTTY) throw new Fail('The relay\'s password is never read from an input that is not a terminal (the typing could show, or a script would have to hold it): write it in the passwords file (relay-password: ..., SPEC 42.13), or ' + RELAY_PW_HOW + '. Nothing was done.');
  return null;
}
async function relayPwGet(IN, RL, pw = relayPwFrom()) {
  if (pw != null) return pw;
  pw = await IN().next('The password of the relay ' + RL.host + ' (not shown, held only until this command ends; Enter alone: stop): ', { hidden: true });
  if (pw === null) throw new Fail('The input ended: nothing was done.');
  pw = String(pw).trim();
  const why = relayPwWhy(pw);
  if (why) throw new Fail(why + ': nothing was done.');
  secret(pw);
  return pw;
}
// the laptop's check said; true to go on. A wrong word, a held-back network or not this app's relay stops before any headset.
// needRight (--replace, EV review finding 8): the kept words are forgotten before this one is tried, so not reached from here stops
async function relayGate(RL, pw, ask, { needRight = false } = {}) {
  const c = await relayPing(RL, pw);
  if (c.st === 'right') { say('The relay at ' + RL.host + ' takes this password (checked once from this computer).'); return true; }
  if (c.st === 'badchars') throw new Fail('The password ' + c.why + ': nothing was done.');
  if (c.st === 'wrong') throw new Fail('The relay at ' + RL.host + ' says this is not its password (checked from this computer): no headset was touched. Try again (it is case-sensitive).');
  if (c.st === 'limit') throw new Fail('The relay at ' + RL.host + ' ' + c.why + ': no headset was touched. Wait a minute, then try again.');
  if (c.st === 'open') { say('The relay at ' + RL.host + ' wants no password (' + c.why + '): nothing to give.'); return false; }
  if (c.st === 'odd') throw new Fail(RL.base + ' ' + c.why + ': check --site or --relay. No headset was touched.');
  warn('The relay at ' + RL.host + ' was not reached from this computer (' + c.why + '), so the password is not checked here. The headsets may still reach it; each checks it itself, and the first refusal stops the rest.');
  if (needRight) throw new Fail('--replace forgets the password each headset keeps before it gives this one, so this computer\'s check must pass first: nothing was done. Without --replace each page checks the word it keeps on the relay itself and is given this one only when the relay refuses that.');
  if (F.yes) { say('--yes: going on.'); return true; }
  const a = await ask('Go on with the headsets? [y/N] ');
  if (a != null && /^y(es)?$/i.test(String(a).trim())) return true;
  throw new Fail('Nothing was given.');
}
// (a headset on the cable as well as over Wi-Fi: the cable taken, so the password never crosses the network; adb's cable serial
// is the headset's own serial number). items: reach's, each it.d replaced (never changed in place)
export async function pwCable(items, step) {
  if (!items.some((it) => it.d && it.d.net)) return;
  const cable = (await listDevices().catch(() => [])).filter((d) => !d.net && d.state === 'device');
  for (const it of items) { const c = it.d && it.d.net && cable.find((d) => d.serial === it.rec.serial); if (c) { it.d = Object.assign({}, c, { hw: it.rec.serial }); step(it.name + ': on the cable too: the password goes over the cable.'); } }
}
// (EV review, findings 8 and 11) what giving or forgetting does to each page, said once as a line (no question on the cable)
export const PW_TAKEN_LINE = (site) => 'Each page goes to ' + shortUrl(site) + ' in 2D, one headset after another: a headset in AR or in a room is taken out of it (and held from this computer until Bench page or fleet open --bench).';
// --check's words for a kept password, by pwVerify's
export const PW_CHECK_WORDS = { ok: 'yes, the relay takes it', stale: 'yes, REFUSED by the relay', away: 'yes, not checked (relay not reached)', limit: 'yes, not checked (network held back)', odd: 'yes, not checked', skipped: 'yes, not checked' };
export const PW_WIFI_LINE = (names) => 'adb over Wi-Fi is not encrypted (adb tcpip): the password crosses this network in the clear on its way to ' + names.join(', ') +
  '. Safer: on the cable (fleet setup --relay-password, or fleet password with the headset plugged in), or on your own Wi-Fi before the day.';
async function cmdPassword() {
  const fl = fleetCfg();
  if (F.check && F.forget) throw new Fail('--check or --forget, not both.');
  if (F.replace && (F.check || F.forget)) throw new Fail('--replace goes with giving the password, not with --check or --forget.');
  // (EV, SPEC 42.13) the passwords file, read once before anything: its relay (unless --relay; over --site's own, since its
  // relay-password belongs to it: said) and, to give it, its relay-password (unless FLEET_RELAY_PASSWORD). --check and --forget
  // need its address at most: a fault in it is said and they go on without it (EV review of the passwords file, finding 4)
  const mode = F.check ? 'check' : F.forget ? 'forget' : 'give';
  const PF = pwFileLoad({ soft: mode !== 'give' }), took = [], relayCli = !!F.relay, envPw = ENV_PW.v != null;
  if (PF && !F.relay && PF.v.relay != null) { F.relay = PF.v.relay; took.push('relay'); }
  const site = F.siteGiven ? F.site : MAIN_SITE, RL = relayFor(site, F.relay);
  const filePw = mode === 'give' && ENV_PW.v == null && PF && PF.v['relay-password'] != null ? PF.v['relay-password'] : null;
  if (filePw != null) took.push('relay-password');
  const wins = pwFileWins(PF, [relayCli && ['relay', '--relay'], mode === 'give' && envPw && ['relay-password', 'FLEET_RELAY_PASSWORD']].filter(Boolean));
  const siteLine = took.includes('relay') ? pwFileSiteLine(RL, F.siteGiven ? F.site : '') : '';
  const names = namesOf(F.args, fl, { none: 'refuse', owner: 'skip' });
  if (!names.length) throw new Fail('Nothing to do: every headset named is the owner\'s (name it to include it).', 1);
  let IN = null, pw = null;
  // (EV review, finding 1: a Ctrl+C at a question empties a page holding the password first)
  const In = () => IN || (IN = lineIn(async () => { holdsInFlightBack(); await pwLiveEnd(); await endScopes(); process.exit(130); }));
  const ask = async (q) => In().next(q);
  try {
    // (EV review, finding 15: the variable, or a terminal to ask at, before anything; the headsets reached next, and the password
    // asked for, and checked from this computer, only when one of them can take it)
    if (took.length) say(pwFileLine(PF, took));
    for (const l of [wins, siteLine]) if (l) say(l);
    if (mode === 'give') pw = relayPwFrom(filePw);
    const { R, code } = await reached(names);
    const ok = R.items.filter((it) => it.d);
    if (mode === 'give') {
      if (!ok.length) throw new Fail('No headset named was reached (the lines above say why): nothing ' + (pw == null ? 'asked for or ' : '') + 'given.', 3);
      if (RL.plain) warn(PW_PLAIN_LINE(RL));
      pw = await relayPwGet(In, RL, pw);
      if (!(await relayGate(RL, pw, ask, { needRight: F.replace }))) return 0;
      await pwCable(ok, say);
    }
    // (over Wi-Fi the DevTools traffic, the password in it, is not encrypted: said once, asked first; on the cable, one headset or
    // several, no question: EV review, finding 8. What happens to the pages: said once, finding 11)
    const wifi = mode === 'give' ? ok.filter((it) => it.d.net).map((it) => it.name) : [];
    if (wifi.length) warn(PW_WIFI_LINE(wifi));
    if (ok.length && mode !== 'check') say(PW_TAKEN_LINE(site));
    if (wifi.length && !F.yes) {
      const a = await ask('Give the relay\'s password to ' + ok.map((it) => it.name).join(', ') + ' (over Wi-Fi: ' + wifi.join(', ') + ')? [y/N] ');
      if (a == null || !/^y(es)?$/i.test(String(a).trim())) { await unforward(); say('Nothing was given.'); return 1; }
    }
    // one headset after another; a refusal on one (wrong, or the network held back) stops the rest; --check: a network held back
    // at one is not checked again
    const rows = [];
    let stop = null, noVerify = false;
    for (const it of ok) {
      if (stop) { rows.push({ name: it.name, st: 'stopped', kept: null, uses: '', why: 'stopped after ' + stop.name + '\'s refusal', code: 4 }); continue; }
      const x = await pwOn(it, mode, { RL, site, pw, replace: F.replace, noVerify });
      rows.push(x);
      if (x.stop) stop = x;
      if (x.ver === 'limit') noVerify = true;
    }
    await unforward();
    for (const it of R.items) if (!it.d) rows.push({ name: it.name, st: '', kept: null, uses: '', why: 'not reached: ' + it.why, code: 3 });
    rows.sort((a, b) => names.indexOf(a.name) - names.indexOf(b.name));
    printLine(table(['name', mode === 'check' ? 'password kept' : 'password', 'uses ' + RL.host, 'note'], rows.map((r) => [r.name, r.code === 3 ? 'not reached' : mode === 'check' && r.kept != null ? (r.kept ? PW_CHECK_WORDS[r.ver] || 'yes' : 'no') : PW_WORDS[r.st] || r.st, r.uses || '', r.code ? r.why : ''])));
    const held = rows.filter((r) => r.held).map((r) => r.name);
    if (held.length) printLine('Held from this computer: ' + held.join(', ') + ' (each page stays on ' + shortUrl(site) + ', in 2D; no bench helper opens its page over ' + (held.length > 1 ? 'these' : 'it') + '. A bench headset goes back with fleet open --bench <name>, or the console\'s Bench page).');
    if (mode === 'give' && rows.some((r) => r.st === 'kept')) printLine('The password is kept on each headset for ' + RL.host + ' (until Forget the password, or its site data is cleared); this computer keeps nothing.');
    return rows.some((r) => r.code === 4) ? 4 : rows.some((r) => r.code === 1) ? 1 : code;
  } finally { if (IN) IN.close(); pw = null; }
}

// ---------- the passwords file: the venue Wi-Fi and the relay's password, written once on this computer (EV, SPEC 42.13) ----------
// The owner, 11 December 2026: each headset gets the venue Wi-Fi and both passwords as it is added to the fleet (setup on the
// cable), and "also give the option to read all from a text file so that i do not have to type it each time". One plain UTF-8
// text file the owner writes by hand and keeps on the laptop, outside any repository: one "label: value" a line (PWF_LABELS, any
// case; lines starting with # and blank lines skipped; a UTF-8 BOM and CRLF line ends taken; the value is the text after the
// first colon, its surrounding spaces trimmed, so a password that starts or ends with a space is typed instead). A file with no
// known label, no comment first and no line starting with a "word:" is the --password-file of before: its first line is the
// Wi-Fi password. Read once a command by setup,
// password and the console (the passwords) and by ready and preflight (the Wi-Fi's name alone), from --password-file, else
// FLEET_PASSWORD_FILE, else ~/fleet-passwords.txt when it exists (--no-password-file: none). These tools READ it, and only
// fleet watch writes, its relay-password line alone (SPEC 42.16, pwFileWriteRelay): never copied, renamed or touched else. A
// fault is said by its line number and label alone, never the line's text (a mistyped line may be a password), and stops
// the command before anything is done; a file inside a git working tree is refused; one
// others may read is warned of (chmod 600). The values are held in memory until the command ends, kept out of every printed
// line, and reach no log line, link, address, argument, adb command, child's environment, the console's page or state, or any
// other file. The command line and the environment (--ssid, --security, --relay, FLEET_WIFI_PASSWORD, FLEET_RELAY_PASSWORD) win.
export const PWF_NAME = 'fleet-passwords.txt';
export const PWF_LABELS = ['wifi', 'wifi-password', 'wifi-security', 'relay-password', 'relay'];
const PWF_MAX = 64 * 1024;
// the file's relay as --relay takes it, written whole (https://, or http:// on a local network, or wss:// and ws://), so a
// relay-password written on a relay line by mistake is never taken for an address and printed; '' when fine. Never names it
const pwFileRelayWhy = (x) => {
  if (!/^(https?|wss?):\/\//i.test(x)) return "the relay's address written whole, starting with https:// (or http:// on a local network)";
  try { relayFor(MAIN_SITE, x); return ''; } catch (e) {
    const m = String(e && e.message);
    return /plain http/.test(m) ? 'on plain http, but not on this computer or the local network: give its https address'
      : /address alone/.test(m) ? "the relay's address alone: no name, password, ? or # in it"
        : /control character|space|quote/.test(m) ? 'holds a space, a quote or a control character' : 'not an address';
  }
};
// The file's text read: { v: { <label>: value }, at: { <label>: its line }, legacy (no known label: v['wifi-password'] is its
// first line, as --password-file read it before), nolabel (no known label, and not taken as that file), faults: [{ line, label
// ('' where the line names none of ours), why }] }. The values are checked as the commands check them: the network's name as
// --ssid (1 to 32 bytes), the security as --security, the Wi-Fi password by pwWhy (no control character), the relay's password
// by relayPwWhy, the relay as --relay. A fault keeps nothing of its line's text.
// (EV review of the passwords file, findings 1, 8 and 13) A file with no known label is the file of before only when its first
// line holds the password (not blank, not a comment) and no line starts with a "word:" (a label-like start): one whose every
// label is mistyped ('Wi-Fi password: ...', 'relay-pasword: ...'), one that starts with a comment, or an empty one is refused
// line by line, never sent as a Wi-Fi password. A file that is not UTF-8 text (a NUL, or a byte UTF-8 does not read: UTF-16,
// older Notepad's "Unicode") is refused whole
const PWF_LABELISH = /^[A-Za-z][\w -]{0,29}:/;
export function pwFileParse(text) {
  const lines = String(text == null ? '' : text).replace(/^\uFEFF/, '').split(/\r\n|\n|\r/);
  const out = (o) => Object.assign({ v: Object.create(null), at: Object.create(null), legacy: false, nolabel: false, faults: [] }, o);
  const enc = lines.findIndex((l) => /[\u0000\uFFFD]/.test(l));
  if (enc >= 0) return out({ faults: [{ line: enc + 1, label: '', why: 'not plain UTF-8 text (a NUL, or a byte UTF-8 does not read): save it as UTF-8 (TextEdit: Format, Make Plain Text; Notepad: Save as, Encoding UTF-8)' }] });
  const labelOf = (l) => { const i = l.indexOf(':'); return i > 0 ? l.slice(0, i).trim().toLowerCase() : ''; };
  const body = lines.map((l, i) => ({ l: l.trim(), n: i + 1 })).filter((x) => x.l && x.l[0] !== '#');
  if (!body.length) return out({ nolabel: true, faults: [{ line: 1, label: '', why: 'no label: value line at all (the file is empty, or comments alone)' }] });
  const v = Object.create(null), at = Object.create(null), faults = [];
  const bad = (line, label, why) => { faults.push({ line, label, why }); };
  const known = body.some((x) => PWF_LABELS.includes(labelOf(x.l)));
  let legacy = false;
  if (!known) {
    const first = lines[0].trim();
    if (first && first[0] !== '#' && !body.some((x) => PWF_LABELISH.test(x.l))) { legacy = true; v['wifi-password'] = lines[0]; at['wifi-password'] = 1; }
    else for (const x of body) bad(x.n, '', x.l.includes(':') ? 'not one of the labels (' + PWF_LABELS.join(', ') + ')' : 'no colon (each line is label: value)');
  } else {
    lines.forEach((raw, i) => {
      const n = i + 1, l = raw.trim();
      if (!l || l[0] === '#') return;
      const c = l.indexOf(':');
      if (c < 0) return bad(n, '', 'no colon (each line is label: value)');
      const k = l.slice(0, c).trim().toLowerCase();
      if (!PWF_LABELS.includes(k)) return bad(n, '', 'not one of the labels (' + PWF_LABELS.join(', ') + ')');
      if (at[k]) return bad(n, k, 'given twice (first on line ' + at[k] + ')');
      at[k] = n;
      const x = l.slice(c + 1).trim();
      if (!x) return bad(n, k, 'empty');
      v[k] = x;
    });
  }
  const chk = (k, why) => { if (v[k] != null && why) { bad(at[k], k, why); delete v[k]; } };
  if (v.wifi != null) chk('wifi', Buffer.byteLength(v.wifi) > 32 || /[\x00-\x1f\x7f]/.test(v.wifi) ? "the network's name is 1 to 32 bytes (a letter such as é takes two), no control character" : '');
  if (v['wifi-security'] != null) { v['wifi-security'] = v['wifi-security'].toLowerCase(); chk('wifi-security', ['wpa2', 'wpa3', 'open'].includes(v['wifi-security']) ? '' : 'wpa2, wpa3 or open'); }
  if (v['wifi-password'] != null) chk('wifi-password', /[\x00-\x1f\x7f]/.test(v['wifi-password']) ? 'holds a control character' : pwWhy(v['wifi-password']));
  if (v['relay-password'] != null) chk('relay-password', relayPwWhy(v['relay-password']));
  if (v.relay != null) chk('relay', pwFileRelayWhy(v.relay));
  faults.sort((a, b) => a.line - b.line);
  return { v, at, legacy, nolabel: !known && !legacy, faults };
}
// the git working tree a path lies in ('' when none): a .git, a folder or a file (a worktree's, a submodule's), beside it or in
// any folder above
export function gitTreeOf(p) {
  for (let d = path.dirname(p); ;) {
    try { fs.lstatSync(path.join(d, '.git')); return d; } catch {}
    const up = path.dirname(d);
    if (up === d) return '';
    d = up;
  }
}
// where the file is: { file, how } from --password-file, else FLEET_PASSWORD_FILE (a path, so it can be set once in ~/.zshrc),
// else ~/fleet-passwords.txt when anything is there (lstat: a broken link at that place is said, not taken for no file; EV
// review of the passwords file, finding 12); null with --no-password-file, or none. A leading ~ is this user's home folder (a
// shell leaves a quoted "~/..." as it is)
export function pwFileWhere(env = process.env) {
  if (F.noPwFile) return null;
  const home = os.homedir(), tilde = (p) => String(p).replace(/^~(?=$|[\\/])/, home);
  if (F.pwFile) return { file: path.resolve(tilde(F.pwFile)), how: '--password-file' };
  const e = env.FLEET_PASSWORD_FILE;
  if (e != null && String(e).trim()) return { file: path.resolve(tilde(String(e).trim())), how: 'FLEET_PASSWORD_FILE' };
  const d = path.join(home, PWF_NAME);
  try { fs.lstatSync(d); return { file: d, how: 'default' }; } catch { return null; }
}
const shArg = (t) => (/^[\w@%+=:,./-]+$/.test(t) ? t : shq(t));
// (EV review of the passwords file, findings 3 and 11) where to keep it instead, when the tree found holds the home folder too
// (a dotfiles repository: ~/.git), so the default place is no way out
const pwFileElsewhere = (g) => {
  const home = os.homedir(), inHome = g === home || home.startsWith(g.endsWith(path.sep) ? g : g + path.sep);
  if (!inHome) return ', such as ~/' + PWF_NAME + ' in your home folder (read by default)';
  return ': your home folder is inside that tree too (a dotfiles repository?), so ~/' + PWF_NAME + ' is no way out. Keep it in a folder outside ' + g +
    (process.platform === 'darwin' ? ' (on a Mac, for example /Users/Shared/fleet/' + PWF_NAME + ', made yours alone with chmod 600)' : ' (another disk, or a USB stick)') +
    ', named with --password-file <file> or FLEET_PASSWORD_FILE';
};
// Read once a command: { file, how, v, legacy } or null (none). Refused (a Fail before anything is done): it does not read, is
// not a file, is over 64 KB, lies inside a git working tree (its real path, links followed), or has a fault. Warned of (macOS,
// Linux) where others may read it (the exact chmod line), where it belongs to another user, or where its folder lets others
// put another file in its place (EV review of the passwords file, finding 5). names: ready and preflight, the Wi-Fi's name alone
// (the passwords let go at once); counted: the console, which holds the relay's password for its whole run (secretAdd, so one
// action's secretDrop keeps it out of the lines still); else each password kept out of every line until the command ends
// (secret). soft (findings 4 and 15: ready, preflight, password --check and --forget, which need a name or an address at most):
// a refusal is said as a warning and the command goes on without the file
// (SPEC 42.16) soft may be the words said after a refusal instead; fill (fleet watch): an empty relay-password line alone (the
// event kit's file as it comes) is no fault, the line to be filled; bad: why the file there was not taken
const PWF = { r: undefined, bad: '' };
export function pwFileLoad({ names = false, counted = false, soft = false, fill = false } = {}) {
  if (PWF.r !== undefined) return PWF.r;
  const w = pwFileWhere();
  if (!w) return (PWF.r = null);
  const named = 'The passwords file ' + w.file + (w.how === 'default' ? ' (the one in your home folder; --no-password-file reads none)' : ' (' + w.how + ')');
  const stop = (m) => {
    if (!soft) throw new Fail(m + ' Nothing was done.');
    warn(m + (typeof soft === 'string' ? soft : ' Going on without it (this command needs nothing from it but a name or an address).'));
    PWF.bad = m;
    return (PWF.r = null);
  };
  let real, st, t;
  try { real = fs.realpathSync(w.file); st = fs.statSync(real); } catch (e) { return stop(named + ' does not read (' + ((e && e.code) || 'an error') + ').'); }
  if (!st.isFile()) return stop(named + ' is not a file.');
  if (st.size > PWF_MAX) return stop(named + ' is over 64 KB, not a passwords file.');
  const g = gitTreeOf(real);
  if (g) return stop(named + (real !== w.file ? ', which is ' + real + ',' : '') + ' lies inside a git working tree (' + g + '): keep it outside the repository, so it can never be committed' + pwFileElsewhere(g) + '.');
  try { t = fs.readFileSync(real, 'utf8'); } catch (e) { return stop(named + ' does not read (' + ((e && e.code) || 'an error') + ').'); }
  const p = pwFileParse(t);
  t = null;
  // fill: an empty relay-password line, or a file with no line yet (made by touch, or comments alone; review finding 5), is
  // the place to write, not a fault
  const blank = fill && p.nolabel && p.faults.length === 1 && /^no label: value line at all/.test(p.faults[0].why);
  if (blank) { p.faults = []; p.nolabel = false; }
  const empty = blank || (fill && p.faults.some((f) => f.label === 'relay-password' && f.why === 'empty'));
  if (empty) p.faults = p.faults.filter((f) => !(f.label === 'relay-password' && f.why === 'empty'));
  if (p.faults.length) {
    return stop(named + ' is not taken: ' + p.faults.map((f) => 'line ' + f.line + (f.label ? ' (' + f.label + ')' : '') + ': ' + f.why).join('; ') +
      '. Each is said by its line and label alone, never its text (a mistyped line may be a password).' +
      (p.nolabel ? ' The file of before, with no label, has the Wi-Fi password on its first line, no comment above it and no line starting with a "word:"; a password with a colon in it goes on a line wifi-password: ...' : '') +
      ' Fix the file, or run with --no-password-file.');
  }
  if (process.platform !== 'win32') {
    if (st.mode & 0o077) { warn(named + ' may be read by other users of this computer. Make it yours alone:'); console.error(scrub('chmod 600 ' + shArg(w.file))); }
    const me = typeof process.getuid === 'function' ? process.getuid() : null;
    if (me != null && st.uid !== me) warn(named + ' belongs to another user of this computer (user id ' + st.uid + '), who could change it: write it yourself, in a folder of your own.');
    let dst = null;
    try { dst = fs.statSync(path.dirname(real)); } catch {}
    if (dst && (((dst.mode & 0o022) && !(dst.mode & 0o1000)) || (me != null && dst.uid !== me && dst.uid !== 0))) {
      warn(named + ' is in a folder other users of this computer may change (' + path.dirname(real) + '): they could put another file in its place. Keep it in a folder of your own, such as your home folder.');
    }
  }
  for (const k of ['wifi-password', 'relay-password']) {
    if (p.v[k] == null) continue;
    if (names) delete p.v[k];
    else if (counted) secretAdd(p.v[k]);
    else secret(p.v[k]);
  }
  return (PWF.r = { file: w.file, how: w.how, v: p.v, legacy: p.legacy, empty });
}
// what a command took from it, said once and never a password: 'From /Users/x/fleet-passwords.txt: the Wi-Fi's name and
// password, the relay's password and address (relay.example.org).' (EV review of the passwords file, finding 5: the relay's
// host said whenever its address is taken, before the password goes there; finding 1: the file of before named as such)
export function pwFileLine(r, took) {
  const W = { wifi: 'name', 'wifi-password': 'password', 'wifi-security': 'security' }, R = { 'relay-password': 'password', relay: 'address' };
  const and = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]);
  const w = PWF_LABELS.filter((k) => W[k] && took.includes(k)).map((k) => W[k]), rl = PWF_LABELS.filter((k) => R[k] && took.includes(k)).map((k) => R[k]);
  const parts = [];
  if (w.length) parts.push(r.legacy ? "the Wi-Fi's password (read as the old file without labels: its first line)" : "the Wi-Fi's " + and(w));
  let host = '';
  if (took.includes('relay') && r.v.relay != null) { try { host = relayFor(MAIN_SITE, r.v.relay).host; } catch {} }
  if (rl.length) parts.push("the relay's " + and(rl) + (host ? ' (' + host + ')' : ''));
  return 'From ' + r.file + ': ' + parts.join(', ') + '.';
}
// (EV review of the passwords file, findings 7 and 10) what the file holds but the command line or the environment won over,
// said once by label (never a value): wins [[label, by]]; '' when none
export function pwFileWins(r, wins) {
  const L = wins.filter(([k]) => r && r.v[k] != null).map(([k, by]) => by + ' wins over its ' + k);
  return L.length ? 'Not taken from ' + r.file + ': ' + L.join('; ') + '.' : '';
}
// (finding 10) the file's relay is taken over the relay of --site, since the file's relay-password belongs to it: said when the
// two differ; '' when they do not, or no --site was given
export function pwFileSiteLine(RL, site) {
  if (!site) return '';
  let own = '';
  try { own = relayFor(site, '').host; } catch {}
  return own && own !== RL.host ? "The passwords file's relay (" + RL.host + ') is used, not the relay of --site ' + shortUrl(site) + ' (' + own + "): the file's relay-password belongs to it. --relay <url> chooses another." : '';
}

// ---------- the relay's password for the helpers: from the passwords file, or asked and kept (SPEC 42.16) ----------
// The owner, 18 December 2026: "the fleet watch should ask for its password if it does not have it and save it on the computer
// if possible so it survives restarts"; asked where, the passwords file. fleet watch alone asks (hidden, at a terminal) and
// writes it; the helper run by hand (adb.mjs watch and check) and preflight's table read the file's relay-password as watch does.
// The password reaches the helpers only as NOTES_TOKEN in their environment: never an argument, a line, adb.json or the relay.
const originOf = (x) => { try { return new URL(String(x).trim().replace(/^ws(s?):\/\//i, 'http$1://')).origin; } catch { return ''; } };
const hostOf = (x) => { try { return new URL(originOf(x)).host || String(x); } catch { return String(x); } };
// the relay the helpers ask, as adb.mjs takes it: --relay, else NOTES_RELAY, else the bench site's origin
export const watchRelay = () => String(F.relay || process.env.NOTES_RELAY || new URL(F.benchSite).origin).replace(/\/+$/, '');
// the file's relay-password for the relay named: { PF, pw (null: none taken), other (its relay line names another relay), line
// (what is said, never the value) }. A file the reading refuses is said as a warning (soft) and nothing is taken
export function relayPwOfFile(relay, { fill = false } = {}) {
  const PF = pwFileLoad({ soft: ' Nothing is taken from it or written into it.', fill });
  if (!PF) return { PF, pw: null, other: false, line: '' };
  // the relay line first (review finding 1): a file naming another relay is that relay's, with a relay-password or without one,
  // so nothing of this relay's is taken from it or written into it
  // (said only where something was there to take, or where watch would write: fill)
  if (PF.v.relay != null && originOf(PF.v.relay) !== originOf(relay)) {
    const has = PF.v['relay-password'] != null;
    return { PF, pw: null, other: true, line: !has && !fill ? '' : (has ? 'Not taken from ' + PF.file + ': its relay-password belongs to'
      : 'Nothing written into ' + PF.file + ': it is kept for') + ' the relay on its relay line (' + hostOf(PF.v.relay) + '), not ' + hostOf(relay) + ', the relay asked here.' };
  }
  if (PF.v['relay-password'] == null) return { PF, pw: null, other: false, line: '' };
  return { PF, pw: PF.v['relay-password'], other: false, line: pwFileLine(PF, ['relay-password']) };
}
// (adb.mjs watch and check, run by hand without NOTES_TOKEN) the same reading with the helper's own --password-file
export function helperRelayPw(relay, file = '') {
  if (file) F.pwFile = file;
  return relayPwOfFile(relay);
}
const PWF_EOL = process.platform === 'win32' ? '\r\n' : '\n';
export const PWF_HEAD = "# fleet-passwords.txt: the event's passwords for the headset tools (tools/bench/SPEC.md 42.13). Keep it outside any repository, yours alone." + PWF_EOL;
// relay-password written into the passwords file (fleet watch alone): the file's other lines, comments and line ends kept byte for
// byte, its relay-password line replaced (or filled, or added at the end); or the file made, with one comment line first. Through
// a temporary file beside it and a rename, its mode kept (a new one 600). '' when written, else why not (never the value)
export function pwFileWriteRelay(file, pw) {
  let real = file, st = null, text = null;
  try { real = fs.realpathSync(file); st = fs.statSync(real); } catch (e) { if (!e || e.code !== 'ENOENT') return 'does not read (' + ((e && e.code) || 'an error') + ')'; }
  if (st) {
    if (!st.isFile()) return 'is not a file';
    if (st.size > PWF_MAX) return 'is over 64 KB';
    try { text = fs.readFileSync(real, 'utf8'); } catch (e) { return 'does not read (' + ((e && e.code) || 'an error') + ')'; }
  } else {
    try { real = path.join(fs.realpathSync(path.dirname(file)), path.basename(file)); } catch { return 'cannot be made: its folder ' + path.dirname(file) + ' is not there'; }
  }
  const g = gitTreeOf(real);
  if (g) return 'lies inside a git working tree (' + g + ')';
  let out;
  if (text == null) out = PWF_HEAD + 'relay-password: ' + pw + PWF_EOL;
  else {
    const eol = /\r\n/.test(text) ? '\r\n' : /\r/.test(text) && !/\n/.test(text) ? '\r' : /\n/.test(text) ? '\n' : PWF_EOL;
    const re = /^(\uFEFF?)[ \t]*relay-password[ \t]*:[^\r\n]*/im;
    out = re.test(text) ? text.replace(re, (m, bom) => bom + 'relay-password: ' + pw) : text + (text && !/[\r\n]$/.test(text) ? eol : '') + 'relay-password: ' + pw + eol;
  }
  const back = pwFileParse(out);
  if (back.faults.length || back.legacy || back.v['relay-password'] !== pw) return 'would not read back as written (left as it is)';
  const tmp = path.join(path.dirname(real), '.' + path.basename(real) + '.' + process.pid + '.tmp');
  try {
    fs.writeFileSync(tmp, out, { mode: 0o600, flag: 'wx' });
    if (process.platform !== 'win32') fs.chmodSync(tmp, st ? st.mode & 0o7777 : 0o600);
    fs.renameSync(tmp, real);
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch {}
    return 'could not be written (' + ((e && e.code) || 'an error') + ')';
  }
  return '';
}
// fleet watch's password, found once before the helpers start: null (none: NOTES_TOKEN set, which they inherit, or none at all),
// else the password for their environment. NOTES_TOKEN, else the file's relay-password (checked on the relay), else asked at a
// terminal, hidden, three tries at most; one typed that the relay takes is kept in the file unless saving is not allowed (said)
const PW_TRIES = 3;
async function watchPassword() {
  const relay = watchRelay(), host = hostOf(relay), RL = { base: relay };
  if (TOKEN) { say("The relay's password for the helpers: NOTES_TOKEN (the passwords file is not read for it)."); return null; }
  // where the file is, or where watch would make it (--password-file and FLEET_PASSWORD_FILE name it even when it is not there)
  const w = pwFileWhere();
  let there = false;
  if (w) { try { fs.lstatSync(w.file); there = true; } catch {} }
  const target = F.noPwFile ? '' : w ? w.file : path.join(os.homedir(), PWF_NAME);
  const R = there ? relayPwOfFile(relay, { fill: true }) : { PF: null, pw: null, other: false, line: '' };
  if (R.line) (R.other ? warn : say)(R.line);
  const noSave = F.noPwFile ? '--no-password-file' : F.noSavePw ? '--no-save-password'
    : there && !R.PF ? 'the passwords file is not taken (above)'
      : R.other ? "the passwords file's relay line names another relay, whose password it keeps or will keep (so it is asked here at each start; --relay " + hostOf(R.PF.v.relay) + ' would take it)'
        : R.PF && R.PF.legacy ? 'the passwords file is the old one without labels (its first line the Wi-Fi password): write wifi-password: before it, and it can be kept there' : '';
  let pw = R.pw, refused = false;
  if (pw != null) {
    const c = await relayPing(RL, pw);
    if (c.st === 'right') { say('The relay at ' + host + " takes the passwords file's relay-password (checked once from this computer)."); return pw; }
    if (c.st === 'open') { say('The relay at ' + host + ' wants no password (' + c.why + '): the helpers start without one.'); return null; }
    if (c.st !== 'wrong') { warn('The relay at ' + host + " was not checked (" + c.why + "): the passwords file's relay-password is given to the helpers as it is."); return pw; }
    warn('The relay at ' + host + " refused the passwords file's relay-password (" + R.PF.file + ').');
    refused = true; pw = null;
  }
  const none = refused ? "the passwords file's was refused" : 'the passwords file holds none for ' + host;
  if (!process.stdin.isTTY) {
    warn('The helpers start without the relay\'s password (jobs and statistics need it): NOTES_TOKEN is not set, ' + none + ', and this input is not a terminal, so none is asked. ' +
      'Run fleet watch once in a terminal (it asks, hidden, and keeps it in ' + (target || '~/' + PWF_NAME) + '), or write relay-password: <the password> into that file.');
    return null;
  }
  if (noSave) say("NOTES_TOKEN is not set and " + none + ". The password typed now is given to the helpers for this run, not kept: " + noSave + '.');
  else say("NOTES_TOKEN is not set and " + none + ': asked once here, then kept in ' + target + ' under relay-password once the relay takes it (--no-save-password: not kept).');
  const IN = lineIn(() => { process.exit(130); });
  try {
    for (let i = 1; i <= PW_TRIES; i++) {
      const a = await IN.next("The relay's password for the helpers (" + host + '; not shown; Enter alone: start without it): ', { hidden: true });
      const t = a == null ? '' : String(a).trim();
      if (!t) { warn("No password typed: the helpers start without the relay's password (jobs and statistics need it); nothing was kept."); return null; }
      const why = relayPwWhy(t);
      if (why) { warn(why + (i < PW_TRIES ? ': try again.' : '.')); continue; }
      secret(t);
      const c = await relayPing(RL, t);
      if (c.st === 'right') {
        say('The relay at ' + host + ' takes the password typed (checked once from this computer).');
        if (!noSave) {
          const made = !fs.existsSync(target), e = pwFileWriteRelay(target, t);
          if (e) warn('Not kept: ' + target + ' ' + e + '. The helpers have it for this run.');
          else say((made ? 'Made ' + target + (process.platform !== 'win32' ? ' (yours alone: mode 600)' : '') + ' with' : 'Wrote into ' + target + (refused ? ', replacing the refused one,' : '') + ' (its other lines as they were)') + ' the line relay-password: the next fleet watch takes it from there.');
        }
        return t;
      }
      if (c.st === 'wrong') { warn('The relay at ' + host + ' refused the password typed' + (i < PW_TRIES ? ': try again (it is case-sensitive).' : '.')); continue; }
      if (c.st === 'open') { say('The relay at ' + host + ' wants no password (' + c.why + '): the helpers start without one; nothing was kept.'); return null; }
      warn('The relay at ' + host + ' was not checked (' + c.why + '): the password typed is given to the helpers for this run and not kept.');
      return t;
    }
    warn(PW_TRIES + " tries, none taken: the helpers start without the relay's password (jobs and statistics need it); nothing was kept.");
    return null;
  } finally { IN.close(); }
}

// ---------- preflight: a bench day's settings on each headset (L5, SPEC 39.5) ----------

const FOUR_H = 4 * 3600 * 1000;
const CAMERA = ['android.permission.CAMERA', 'horizonos.permission.HEADSET_CAMERA'];
const PROX_UNDO = 'adb -s <address> shell am broadcast -a com.oculus.vrpowermanager.automation_disable (or a restart)';
const vnum = (v) => String(v || '').split(/[.\-+]/).map((x) => +x || 0);
const vcmp = (a, b) => { const x = vnum(a), y = vnum(b); for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
// the most common value (ties: the newest version, or the first)
const usual = (vals, cmp) => { const n = new Map(); for (const v of vals) if (v) n.set(v, (n.get(v) || 0) + 1); return [...n.entries()].sort((a, b) => b[1] - a[1] || (cmp ? cmp(b[0], a[0]) : 0))[0]?.[0] || ''; };
// The media volume (STREAM_MUSIC, stream 3; the owner, 9 December 2026: "Do Not Disturb — i think this caused me a lot of
// issues with no sound in the past, so better make sure all the quests play sound and are on about 30% volume if possible"):
// `cmd media_session volume --stream 3 --get` says "volume is 5 in range [0..15]" (Android 10: `media volume`); dumpsys audio's
// STREAM_MUSIC block says whether it is muted (getStreamVolume says 0 while muted, so the index kept under the mute is
// dumpsys's: the speaker's, else streamVolume, else the default device's), and its range where the command says nothing.
// { v, min, max, muted (null when not said) } or null. Untested on a headset: the two formats are AOSP's (SPEC 39.5).
export function parseVolume(get, dump) {
  const g = String(get || '').match(/volume is (\d+) in range \[(\d+)\.\.(\d+)\]/);
  const blk = (String(dump || '').split(/^- STREAM_MUSIC:[^\S\n]*$/m)[1] || '').split(/^- STREAM_/m)[0];
  const n = (re) => { const m = blk.match(re); return m ? +m[1] : null; };
  const mu = blk.match(/^\s*Muted: (true|false)/m), mc = n(/Mute count: (\d+)/);
  const muted = mu ? mu[1] === 'true' : mc != null ? mc > 0 : null;
  const dIx = n(/\(speaker\): (\d+)/) ?? n(/streamVolume:\s*(\d+)/) ?? n(/\(default\): (\d+)/);
  const min = g ? +g[2] : n(/^\s*Min: (\d+)/m) ?? 0, max = g ? +g[3] : n(/^\s*Max: (\d+)/m);
  const v = g && !(muted && +g[1] === 0 && dIx != null) ? +g[1] : dIx;
  return v == null || max == null || !(max > min) ? null : { v, min, max, muted };
}
// (per cent of the range: fine. Read only since 9 December 2026: all four headsets read 0 of 15 on the speaker and kept it
// against cmd media_session volume --set, --adj raise and an injected volume key, so the volume is set by hand; the owner:
// "do not further go into this". target: the third it should be, for the line that says so)
export const VOL_FINE = [20, 45];
const word = (r) => (r.ok ? String(r.out).trim() : null);
// each setting's own read (the fix reads its one key back after each try): { v (what it reads), ok (true, false, or null when
// unknown), say (the cell) }
const PF_READ = {
  dnd: async (sh) => {
    const z = word(await sh(['settings', 'get', 'global', 'zen_mode'])), zi = /^\d+$/.test(z || '') ? +z : z === 'null' ? 0 : null;
    return { v: zi, ok: zi == null ? null : zi === 0, say: zi == null ? 'unknown' : zi ? 'ON' : 'off' };
  },
  vol: async (sh) => {
    const [g0, d] = await Promise.all([sh(['cmd', 'media_session', 'volume', '--stream', '3', '--get']), sh(["dumpsys audio | grep -A 12 -E '^- STREAM_MUSIC:'"], 15000)]);
    const g = g0.ok && /volume is \d+ in range/.test(g0.out) ? g0 : await sh(['media', 'volume', '--stream', '3', '--get']);
    const p = parseVolume(g.ok ? g.out : '', d.ok ? d.out : '');
    if (!p) return { v: null, ok: null, say: 'unknown' };
    const pct = Math.round((p.v - p.min) / (p.max - p.min) * 100), fine = pct >= VOL_FINE[0] && pct <= VOL_FINE[1];
    return { v: Object.assign(p, { pct, target: Math.max(p.min, 1, Math.round(0.3 * p.max)) }), ok: !p.muted && fine,
      say: (p.muted ? 'MUTED, ' : '') + p.v + '/' + p.max + ' (' + pct + ' %' + (p.muted ? '' : pct < VOL_FINE[0] ? ', LOW' : pct > VOL_FINE[1] ? ', LOUD' : '') + ')' };
  },
  timeout: async (sh) => {
    const t = word(await sh(['settings', 'get', 'system', 'screen_off_timeout'])), ti = /^\d+$/.test(t || '') ? +t : null;
    return { v: ti, ok: ti == null ? null : ti >= 3600000, say: ti == null ? 'unknown' : ti >= 3600000 ? Math.round(ti / 60000) + ' min' : Math.round(ti / 1000) + ' s (SHORT)' };
  },
  saver: async (sh) => {
    const l = word(await sh(['settings', 'get', 'global', 'low_power'])), li = /^\d$/.test(l || '') ? +l : l === 'null' ? 0 : null;
    return { v: li, ok: li == null ? null : li === 0, say: li == null ? 'unknown' : li ? 'ON' : 'off' };
  },
  prox: async (sh) => {
    const r = await sh(['dumpsys', 'vrpowermanager']), prox = r.ok ? parseProx(r.out) : null;
    return { v: prox, ok: prox == null ? null : prox === 'CLOSE', say: prox == null ? 'not reported' : prox === 'CLOSE' ? 'held' : prox + ' (not held)' };
  },
};
// (HO, SPEC 39.4: the media volume alone, as preflight reads it, for the helper's care every five minutes)
export const volRead = (run) => PF_READ.vol((args, ms = 10000) => run(['shell'].concat(args), { timeout: ms }));
// one headset's settings, each as PF_READ gives it
export async function pfRead(run) {
  const sh = (args, ms = 10000) => run(['shell'].concat(args), { timeout: ms });
  const [dnd, vol, timeout, saver, prox, pk, gp, wf] = await Promise.all([
    PF_READ.dnd(sh), PF_READ.vol(sh), PF_READ.timeout(sh), PF_READ.saver(sh), PF_READ.prox(sh),
    sh(['dumpsys', 'package', BROWSER], 20000), sh(['getprop', 'debug.oculus.guardian_pause']), sh(['cmd', 'wifi', 'status']),
  ]);
  const g = word(gp), pkg = pk.ok ? parsePackage(pk.out) : null;
  let wifi = wf.ok ? parseWifi(wf.out) : null;
  if (!wifi) { const d = await sh(["dumpsys wifi | grep -m 4 -E 'Wi-Fi is|Wifi is|mWifiInfo'"]); wifi = d.ok ? parseWifi(d.out) : null; }
  const cam = pkg ? CAMERA.filter((c) => c in pkg.perms) : [];
  return {
    dnd, vol, timeout, saver,
    camera: { v: cam, ok: !pkg ? null : cam.length ? cam.every((c) => pkg.perms[c]) : null,
      say: !pkg ? 'unknown (no ' + BROWSER + ')' : !cam.length ? 'not asked for' : cam.map((c) => c.split('.').pop() + (pkg.perms[c] ? '' : ' NOT granted')).join(', ') },
    prox,
    wifi: { v: wifi, ok: null, say: !wifi ? 'unknown' : !wifi.on ? 'OFF' : !wifi.connected ? 'NOT connected' : (wifi.ssid ? '"' + wifi.ssid + '"' : '(hidden name)') + (wifi.rssi != null ? ' ' + wifi.rssi + ' dBm' : '') },
    browser: { v: pkg ? pkg.version : '', ok: null, say: pkg ? pkg.version || '?' : 'NOT installed' },
    guardian: { v: g, ok: null, say: g == null || g === '' ? 'not reported' : g === '1' || g === 'true' ? 'paused' : 'on' },
  };
}
// the fixes (--fix): each a list of tries, in order, until the key reads right; the guardian, the Wi-Fi and the browser's version
// are never written, the volume neither (a Quest keeps its own: VOL_FINE), and Do Not Disturb is only ever switched off (the
// owner's rule above)
const PF_FIX = {
  dnd: () => [['cmd', 'notification', 'set_dnd', 'off'], ['settings', 'put', 'global', 'zen_mode', '0']],
  timeout: () => [['settings', 'put', 'system', 'screen_off_timeout', String(FOUR_H)]],
  saver: () => [['cmd', 'power', 'set-mode', '0'], ['settings', 'put', 'global', 'low_power', '0']],
  prox: () => [['am', 'broadcast', '-a', 'com.oculus.vrpowermanager.prox_close']],
};
// a try the headset refused by its words (a missing command or service, an exception, a usage text); anything else is read back
export const PF_REFUSED = /^\s*(?:Exception\b|Error:|Security exception|java\.lang\.\w+|Unknown command|usage:)|: (?:not found|inaccessible or not found)\s*$|Can't find service/im;
const PF_WHAT = { dnd: 'Do Not Disturb', vol: 'the media volume', timeout: 'the screen timeout', saver: 'battery saver', camera: "Quest Browser's camera permission", prox: 'the proximity override', wifi: 'the Wi-Fi network', browser: "Quest Browser's version", guardian: 'the guardian' };
// One headset's preflight (also the helper's preflight step, SPEC 40.3: run is how adb is asked for it): its settings read, with
// fix the fixes tried (each try read back: the next only when the headset refused it or the key still reads wrong), and read
// again after a fix, so the table says what the headset holds now, not what was asked. guard(key), when given, is awaited before
// each setting's fix (the helper's step: whether a measuring job has started since); what it throws ends the fixes there, the
// error carrying the ones made before (e.fixed). { r, before, fixed }
export async function pfOne(run, fix, guard = null) {
  const r = await pfRead(run), fixed = [];
  const ask = async (k) => { if (!guard) return; try { await guard(k); } catch (e) { e.fixed = fixed.slice(); throw e; } };
  if (fix) {
    const sh = (args, ms = 10000) => run(['shell'].concat(args), { timeout: ms });
    for (const k of ['dnd', 'timeout', 'saver', 'prox']) {
      if (r[k].ok !== false) continue;
      await ask(k);
      for (const args of PF_FIX[k](r[k])) {
        const x = await sh(args);
        if (!x.ok || PF_REFUSED.test(x.out + '\n' + x.err)) continue;
        if ((await PF_READ[k](sh)).ok) break;
      }
      fixed.push(k);
    }
    if (r.camera.ok === false) { await ask('camera'); for (const c of r.camera.v) await run(['shell', 'pm', 'grant', BROWSER, c], { timeout: 10000 }); fixed.push('camera'); }
  }
  return { r: fixed.length ? await pfRead(run) : r, before: r, fixed };
}
// the settings told across the headsets (compare): the Wi-Fi network against ssid, else the one most are on; Quest Browser's
// version the same on all. One headset alone (the helper's step: compare false): the Wi-Fi only on and connected, its network
// not compared (same null), any version fine. { ssid, ver }
export function pfFinish(rows, { ssid = null, compare = true } = {}) {
  const net = !compare ? '' : ssid != null ? ssid : usual(rows.map((x) => x.r.wifi.v && x.r.wifi.v.connected ? x.r.wifi.v.ssid : ''));
  const ver = compare ? usual(rows.map((x) => x.r.browser.v), vcmp) : '';
  for (const x of rows) {
    const w = x.r.wifi.v;
    x.r.wifi.same = !w || !compare || !net || !w.connected ? null : ssidSame(w.ssid, net);
    x.r.wifi.ok = !w ? null : w.on && w.connected && x.r.wifi.same !== false;
    x.r.browser.ok = !x.r.browser.v ? false : !compare || rows.length < 2 ? true : x.r.browser.v === ver;
  }
  return { ssid: net, ver };
}
export const PF_KEYS = ['dnd', 'vol', 'timeout', 'saver', 'camera', 'prox', 'wifi', 'browser', 'guardian'];
// the settings a headset could not report (a note each, not counted)
const pfUnknown = (r) => PF_KEYS.filter((k) => r[k].ok == null && !['guardian', 'wifi', 'browser'].includes(k) && !(k === 'camera' && r.camera.say === 'not asked for'));
// One headset's row for the relay (SPEC 40.2): numbers, true or false and fixed words. Each cell's own short text (only the
// characters the relay takes), the Wi-Fi as its signal alone (on, connected, dBm, whether it is the others' network: never its
// name), the problems, the fixes made and refused and what it could not read as keys
export function pfRelayRow(name, x, { fix = false, how = 'fleet', job = '' } = {}) {
  const r = x.r, w = r.wifi.v, say = (t) => String(t == null ? '' : t).replace(/[^\w .,:%()/+-]/g, '?').slice(0, 80);
  const row = { name, at: Date.now(), fix: !!fix, how, ...(job ? { job } : {}) };
  for (const k of PF_KEYS) if (k !== 'wifi') row[k] = { ok: r[k].ok, say: say(r[k].say) };
  row.wifi = { ok: r.wifi.ok, on: w ? !!w.on : null, connected: w ? !!w.connected : null, rssi: w && Number.isFinite(w.rssi) ? Math.max(-127, Math.min(0, Math.round(w.rssi))) : null, same: r.wifi.same ?? null };
  row.problems = PF_KEYS.filter((k) => r[k].ok === false);
  row.fixed = x.fixed.filter((k) => r[k].ok === true);
  row.refused = x.fixed.filter((k) => r[k].ok !== true);
  row.unknown = pfUnknown(r);
  return row;
}
// preflight's rows to the relay (SPEC 40.2): a line saying where they went, or why not; never the password. post(path, body) is
// how the relay is asked ({ status, data }); say(m) how it is said
export async function pfSend(rows, post, say) {
  let r;
  try { r = await post('/api/bench/preflight', { rows }); } catch (e) { say('Preflight\'s table was not sent: the relay could not be reached (' + (e.name === 'TimeoutError' ? 'timed out' : e.message) + '); it stays on this computer.'); return false; }
  const err = (r.data && r.data.error) || '';
  if (r.status === 200) { say('Preflight\'s table went to the relay (no Wi-Fi network\'s name): node tools/bench/bench.mjs preflight shows it.'); return true; }
  say('Preflight\'s table was not sent: ' + (r.status === 401 ? 'the relay wants its password (set NOTES_TOKEN; it is never printed)' : r.status === 404 && err === 'no such endpoint' ? 'the relay takes no preflight tables yet (an older relay)'
    : r.status === 404 && /no bench/.test(err) ? 'this relay has no bench' : 'the relay answered ' + r.status + (err ? ': ' + err : '')) + '; it stays on this computer.');
  return false;
}
// (EV: preflight's words for one headset's problems, which setup and ready say too.) x: pfOne's answer (pfFinish run over it);
// fix: whether --fix was tried; asked: --ssid, else null; ssid and ver: pfFinish's; addr: its adb address. [{ k, m }] the
// problems, notes the lines that are not counted
export function pfLines(x, { fix = false, asked = null, ssid = '', ver = '', addr = '<address>' } = {}) {
  const r = x.r, L = [], notes = [];
  const bad = (k, m) => L.push({ k, m });
  if (r.dnd.ok === false) bad('dnd', "Do Not Disturb is on: it has silenced the headsets before (the owner's rule: off on every headset). " + (fix ? 'The headset kept it on: switch it off in its quick settings.' : '--fix switches it off.'));
  if (r.vol.ok === false) bad('vol', 'the media volume is ' + r.vol.say + ': ' + (r.vol.v.muted ? 'muted, ' : r.vol.v.pct < VOL_FINE[0] ? 'too low, ' : 'too loud, ') + "the narration and sounds may not be heard as meant (the owner's rule: about 30 %). Set it with the volume buttons to about a third (" + r.vol.v.target + ' of ' + r.vol.v.max + (r.vol.v.muted ? ', unmuted' : '') + '): a Quest keeps its volume against adb\'s commands, so preflight only reads it.');
  if (r.timeout.ok === false) bad('timeout', 'the screen timeout is ' + r.timeout.say.replace(' (SHORT)', '') + ': an unworn headset may sleep mid-run. ' + (fix ? 'The headset kept it: set it to the longest in its settings (Display, or Power).' : '--fix sets it to 4 hours.'));
  if (r.saver.ok === false) bad('saver', 'battery saver is on: it slows the CPU and GPU, so frame times are not comparable. ' + (fix ? 'The headset kept it on: switch it off in its settings (Battery).' : '--fix switches it off.'));
  if (r.camera.ok === false) bad('camera', "Quest Browser lacks its camera permission (" + r.camera.say + '): passthrough may stay black. ' + (fix ? 'pm grant was refused: allow it in Settings, Apps, Quest Browser, Permissions.' : '--fix grants it (pm grant).'));
  if (r.prox.ok === false) bad('prox', 'the proximity override is not held (' + r.prox.v + '): unworn, the headset sleeps as it is set to. ' + (fix ? 'The headset did not take it (this build may not have it).' : '--fix holds it (undo: ' + PROX_UNDO.replace('<address>', addr) + '); watch holds it too while it runs.'));
  if (r.wifi.ok === false) bad('wifi', !r.wifi.v.on ? 'Wi-Fi is off.' : !r.wifi.v.connected ? 'Wi-Fi is not connected to a network.' : 'Wi-Fi is on "' + r.wifi.v.ssid + '", ' + (asked != null ? 'not "' + asked + '" as asked' : 'not "' + ssid + '" like the others') + ': connect it in its Wi-Fi settings (preflight never changes the network).');
  if (r.browser.ok === false) bad('browser', !r.browser.v ? 'Quest Browser is not installed (or not readable).' : 'Quest Browser is ' + r.browser.v + ', the others ' + ver + ': update it (Library, Updates) so every headset runs the same browser.');
  if (r.guardian.say === 'paused') notes.push('note: the guardian is paused (debug.oculus.guardian_pause): read only, left as it is.');
  for (const k of pfUnknown(r)) notes.push('note: ' + PF_WHAT[k] + ' could not be read on this headset (' + r[k].say + '); not counted.');
  return { L, notes };
}
// (EV, SPEC 42.13) ready and preflight: the passwords file's wifi, when --ssid names none, is the network each headset is checked
// against (its name alone: the passwords are let go as the file is read). (EV review of the passwords file, findings 4 and 15:
// a fault in the file, or one inside a git working tree, is said and the morning check goes on without it)
function pwFileSsid() {
  const PF = pwFileLoad({ names: true, soft: true }), tell = F.json ? warn : say;
  if (!PF || PF.v.wifi == null) return;
  if (F.ssid == null) { F.ssid = PF.v.wifi; tell(pwFileLine(PF, ['wifi'])); } else tell(pwFileWins(PF, [['wifi', '--ssid']]));
}
async function cmdPreflight() {
  // (SPEC 42.16) the table's relay, and its password from the passwords file when NOTES_TOKEN is not set (read before the Wi-Fi's
  // name, so the one reading keeps it; said by label, never the value)
  const relay = (F.relay || process.env.NOTES_RELAY || new URL(F.site).origin).replace(/\/+$/, '');
  if (!TOKEN) { const R = relayPwOfFile(relay); if (R.pw != null) TOKEN = R.pw; if (R.line) (F.json || R.other ? warn : say)(R.line); }
  pwFileSsid();
  const fl = fleetCfg(), names = namesOf(F.args, fl);
  if (!names.length) throw new Fail('No headset named yet: node tools/bench/adb/adb.mjs fleet add <name>.', 3);
  const { R, code } = await reached(names);
  const rows = await Promise.all(R.items.filter((it) => it.d).map(async (it) => Object.assign({ name: it.name, d: it.d }, await pfOne(runOf(it.d), F.fix))));
  const { ssid, ver } = pfFinish(rows, { ssid: F.ssid });
  const keys = PF_KEYS;
  const cell = (x, k) => x.r[k].say + (x.fixed.includes(k) ? (x.r[k].ok ? ' (fixed)' : ' (fix refused)') : '');
  if (F.json) {
    console.log(JSON.stringify(rows.map((x) => ({ name: x.name, address: x.d.serial, fixed: x.fixed, ...Object.fromEntries(keys.map((k) => [k, { ok: x.r[k].ok, say: x.r[k].say }])) })), null, 2));
  } else {
    printLine(table(['name', 'Do Not Disturb', 'volume', 'screen timeout', 'battery saver', 'camera', 'proximity', 'Wi-Fi', 'Quest Browser', 'guardian'], rows.map((x) => [x.name, ...keys.map((k) => cell(x, k))])));
  }
  // a clear line per problem, with what fixes it
  let left = 0;
  const line = (m) => (F.json ? warn : console.log)(m);
  for (const x of rows) {
    const { L, notes } = pfLines(x, { fix: F.fix, asked: F.ssid, ssid, ver, addr: x.d.serial });
    for (const b of L) { left++; line(x.name + ': ' + b.m); }
    for (const m of notes) line(x.name + ': ' + m);
  }
  if (!F.json) printLine(left ? left + ' problem' + (left === 1 ? '' : 's') + ' left' + (F.fix ? ' after --fix.' : ': run again with --fix for the ones it can set.') : 'Every headset reached is ready' + (F.fix && rows.some((x) => x.fixed.length) ? ' (after --fix).' : '.'));
  // (SPEC 40.2: the table to the relay as well, so the cloud reads it: bench.mjs preflight)
  if (rows.length) {
    await pfSend(rows.map((x) => pfRelayRow(x.name, x, { fix: F.fix, how: 'fleet' })), async (p, body) => {
      const res = await fetch(relay + p, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, TOKEN ? { Authorization: 'Bearer ' + TOKEN } : {}), body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
      let data = null; try { data = await res.json(); } catch {}
      return { status: res.status, data };
    }, line);
  }
  return code || (left ? 5 : 0);
}

// ---------- ready: the morning check (EV, SPEC 42.4) ----------

// the site's release, from the laptop (<site>version.json, 8 s): its version, or '' with why
async function siteRelease(site) {
  try {
    const r = await fetch(new URL('version.json', site), { signal: AbortSignal.timeout(8000), cache: 'no-store' });
    if (!r.ok) return { why: 'the site answered ' + r.status };
    const j = await r.json();
    return typeof j.version === 'string' ? { v: j.version } : { why: 'the site\'s version.json names no version' };
  } catch (e) { return { why: 'the site could not be reached from this computer (' + (e.name === 'TimeoutError' ? 'timed out' : e.message) + ')' }; }
}
const RANK = { green: 0, amber: 1, red: 2 };
// one headset's cells, green, amber or red, each with its words, and the lines saying what to do
export function readyCells(it, x, { bat, awake, care, lu, rel, fix = false, asked = null, ssid = '', ver = '' }) {
  const C = {}, lines = [], n = it.name;
  const put = (k, c, say, line) => { C[k] = { c, say }; if (line && c !== 'green') lines.push(n + ': ' + line); };
  const d = it.d;
  put('reached', !d ? 'red' : d.net ? 'green' : 'amber', !d ? 'NOT reached' : d.net ? 'Wi-Fi' : 'cable only',
    !d ? 'not reached (' + it.why + '): after a restart its adb is off Wi-Fi; plug it in and run fleet setup (Enter keeps its name).' : 'answers on the cable only: its Wi-Fi address does not answer; run fleet setup with it on the cable.');
  if (!d) return { C, lines };
  if (!bat) put('battery', 'amber', 'unknown', 'its battery could not be read.');
  else put('battery', bat.level < 20 ? 'red' : bat.level < 40 ? 'amber' : 'green', bat.level + ' %' + (bat.charging ? ', charging' : bat.full ? ', full' : ''),
    'battery ' + bat.level + ' %' + (bat.charging ? ' (charging)' : '') + ': charge it before visitors put it on' + (bat.level < 20 ? ' (it may switch off within the hour)' : '') + '.');
  // the settings: preflight's problems (the Wi-Fi and the browser have cells of their own)
  const { L, notes } = pfLines(x, { fix, asked, ssid, ver, addr: d.serial });
  const set = L.filter((b) => !['wifi', 'browser'].includes(b.k));
  const redK = set.filter((b) => b.k === 'dnd' || b.k === 'camera' || (b.k === 'vol' && x.r.vol.v && x.r.vol.v.muted));
  put('settings', redK.length ? 'red' : set.length ? 'amber' : 'green', set.length ? set.map((b) => (b.k === 'vol' && x.r.vol.v && x.r.vol.v.muted ? 'muted' : PF_WHAT[b.k])).join(', ') : 'fine');
  for (const b of set) lines.push(n + ': ' + b.m);
  const br = x.r.browser;
  put('browser', br.ok ? 'green' : 'red', br.v || 'unknown', null);
  for (const b of L.filter((y) => y.k === 'browser')) lines.push(n + ': ' + b.m);
  const w = x.r.wifi.v;
  if (!w || !w.on || !w.connected || x.r.wifi.same === false) {
    put('wifi', 'red', !w ? 'unknown' : !w.on ? 'off' : !w.connected ? 'not connected' : 'on "' + w.ssid + '"', null);
    for (const b of L.filter((y) => y.k === 'wifi')) lines.push(n + ': ' + b.m);
    if (!w) lines.push(n + ': its Wi-Fi could not be read.');
  } else put('wifi', w.rssi != null && w.rssi < -70 ? 'amber' : 'green', '"' + (w.ssid || '(hidden)') + '"' + (w.rssi != null ? ' ' + w.rssi + ' dBm' : ''),
    'a weak Wi-Fi signal (' + w.rssi + ' dBm): pages and rooms may stall; nearer the access point, or another one.');
  const disk = care && care.disk;
  if (!disk) put('free', 'green', '-', null);
  else put('free', disk.freeGB < 0.5 ? 'red' : disk.freeGB < 2 ? 'amber' : 'green', disk.freeGB + ' GB',
    'only ' + disk.freeGB + ' GB free: a full store stops Quest Browser keeping the stories; clear space (old apps, recordings).');
  const h = care && care.heat, top = h ? heatTop(h) : null;
  put('heat', heatHot(h) ? 'amber' : 'green', top != null ? top + ' C' + (h.from === 'cached' ? ' cached' : '') + (h.status != null ? ', thermal ' + h.status : '') : h && h.status != null ? 'thermal ' + h.status : '-',
    'HOT (thermal status ' + (h && h.status) + '): the system holds it back; let it cool, off the charger, before it is worn.');
  put('awake', awake === 'asleep' ? 'amber' : 'green', awake || '-', 'asleep: put it on, or fleet prox on ' + n + ' (it then never sleeps unworn).');
  const x2 = lu && lu.x;
  if (!x2 || !x2.rel || !rel) put('release', 'green', !x2 ? '-' : x2.rel || '-', null);
  else put('release', x2.rel === rel ? 'green' : 'red', x2.rel, 'its page runs ' + x2.rel + ', the site serves ' + rel + ': reload it (fleet open ' + F.site + ' ' + n + ', or the console\'s Reload).');
  for (const m of notes) lines.push(n + ': ' + m);
  return { C, lines };
}
async function cmdReady() {
  pwFileSsid();
  const fl = fleetCfg(), names = namesOf(F.args, fl, { owner: F.fix ? 'skip' : '' });
  if (!names.length && Object.keys(fl).length) throw new Fail('Nothing to set: every headset is the owner\'s (name it to include it).', 1);
  if (!names.length) throw new Fail('No headset named yet: node tools/bench/adb/adb.mjs fleet setup (on the cable), or fleet add <name>.', 3);
  const [{ R, code }, rs] = await Promise.all([reached(names), siteRelease(F.site)]);
  if (rs.why) (F.json ? warn : say)('The site\'s release not read: ' + rs.why + '; the release column is not counted.');
  const rows = await Promise.all(R.items.map(async (it) => {
    if (!it.d) return { it };
    const run = runOf(it.d);
    const [b, p, care, x, lu] = await Promise.all([run(['shell', 'dumpsys', 'battery'], { timeout: 8000 }), run(['shell', 'dumpsys', 'power'], { timeout: 8000 }),
      careOf(run, { browser: BROWSER, prox: false }).catch(() => null), pfOne(run, F.fix), luRead(run)]);
    const pw = p.ok ? parsePower(p.out) : null;
    return { it, x, bat: b.ok ? parseBattery(b.out) : null, awake: pw ? (pw.asleep ? 'asleep' : 'awake') : '', care, lu };
  }));
  await unforward();
  const { ssid, ver } = pfFinish(rows.filter((r) => r.x).map((r) => r.x), { ssid: F.ssid });
  const out = rows.map((r) => {
    const { C, lines } = readyCells(r.it, r.x, { bat: r.bat, awake: r.awake, care: r.care, lu: r.lu, rel: rs.v || '', fix: F.fix, asked: F.ssid, ssid, ver });
    const overall = Object.values(C).reduce((a, c) => (RANK[c.c] > RANK[a] ? c.c : a), 'green');
    const model = (r.it.d && modelName(r.it.d)) || (r.it.rec && r.it.rec.model) || '';
    return { name: r.it.name, model, overall, cells: C, lines };
  });
  const KEYS = ['reached', 'battery', 'settings', 'browser', 'wifi', 'free', 'heat', 'awake', 'release'];
  if (F.json) console.log(JSON.stringify(out, null, 2));
  else {
    const tty = !!process.stdout.isTTY && !process.env.NO_COLOR;
    const paint = (c, t) => (!tty || c === 'green' ? t : (c === 'red' ? '\x1b[31m' : '\x1b[33m') + t + '\x1b[0m');
    const cell = (c) => (!c ? '' : paint(c.c, c.c === 'green' ? c.say : (c.c === 'red' ? 'RED ' : 'amber ') + c.say));
    printLine(table(['name', 'model', 'reached', 'battery', 'settings', 'Quest Browser', 'Wi-Fi', 'free', 'heat', 'awake', 'release'],
      out.map((o) => [o.name, o.model, ...KEYS.map((k) => cell(o.cells[k]))])));
    for (const o of out) for (const l of o.lines) printLine(l);
  }
  const ready = out.filter((o) => o.overall === 'green'), not = out.filter((o) => o.overall !== 'green');
  const why = (o) => KEYS.filter((k) => o.cells[k] && o.cells[k].c !== 'green').map((k) => (k === 'reached' ? 'not reached' : { battery: 'battery', settings: '', browser: 'Quest Browser', wifi: 'Wi-Fi', free: 'free', heat: 'heat', awake: '', release: 'release' }[k] + ' ' + o.cells[k].say).trim()).join(', ');
  (F.json ? warn : say)('Ready: ' + (ready.map((o) => o.name).join(', ') || 'none') + '.' + (not.length ? ' Not ready: ' + not.map((o) => o.name + ' (' + why(o) + ')').join('; ') + '.' : ''));
  return code || (not.length ? 5 : 0);
}

// ---------- mirror: one headset's eye in a window (scrcpy; EV, SPEC 42.6) ----------

// scrcpy's command (--scrcpy, else the PATH; a .mjs stand-in run with Node, as --adb is)
const scrcpyCmd = (p) => (/\.mjs$/i.test(p) ? [process.execPath, [path.resolve(p)]] : [p, []]);
// the version scrcpy names (scrcpy 3.3.1 <https://...>): [major, minor], null when it says none; { missing } when not found
export async function scrcpyVersion(p) {
  const [cmd, pre] = scrcpyCmd(p);
  return new Promise((res) => execFile(cmd, pre.concat(['--version']), { timeout: 10000, windowsHide: true }, (e, out, err) => {
    if (e && (e.code === 'ENOENT' || e.code === 'EACCES')) return res({ missing: true });
    const m = /scrcpy\s+v?(\d+)\.(\d+)/i.exec(String(out) + '\n' + String(err));
    res(m ? { v: [+m[1], +m[2]], text: m[1] + '.' + m[2] } : e ? { missing: true, why: String(err || e.message).split('\n')[0] } : { v: null, text: '' });
  }));
}
export const SCRCPY_MISSING = 'scrcpy is not installed. macOS: brew install scrcpy. Windows: winget install --exact Genymobile.scrcpy, or the zip from github.com/Genymobile/scrcpy/releases put on PATH. ' +
  'Linux: the release from github.com/Genymobile/scrcpy/releases, or snap install scrcpy (distribution packages are often older than 4.0). Or name it: --scrcpy <path>.';
// The screen holds both eyes side by side: one eye is half its width (wm size; else the model's own). A size read that is not
// two eyes side by side (narrower than 1.4 to 1: a single eye's or another surface's) is shown whole, no crop, no angle (EV
// review: half of one eye would be wrong). { crop, angle, size, read, whole }
export function mirrorCrop(model, sizeText, eye = 'left', angle = null) {
  const m = /(\d{3,5})\s*x\s*(\d{3,5})/.exec(String(sizeText || '').split('\n').filter((l) => /size/i.test(l)).pop() || '');
  const q3 = /quest[ _]?3/i.test(model || '');
  const [W, H] = m ? [+m[1], +m[2]] : q3 ? [4128, 2208] : [3664, 1920];
  const whole = W / H < 1.4, half = Math.floor(W / 2);
  const crop = eye === 'both' || whole ? '' : eye === 'right' ? half + ':' + H + ':' + half + ':0' : half + ':' + H + ':0:0';
  const a = angle != null ? angle : eye !== 'both' && !whole && q3 ? 22 : 0;
  return { crop, angle: a, size: W + 'x' + H, read: !!m, whole };
}
// (EV review) the window's picture as scrcpy's log names it (INFO: Texture: WxH, at its first frame), against the crop's shape:
// a line when they differ by more than 15 % (the crop wrong for this headset), '' when they agree or no size was logged yet
export function mirrorShape(logText, c) {
  const m = /Texture:\s*(\d+)\s*x\s*(\d+)/i.exec(String(logText || ''));
  if (!m) return '';
  const [cw, ch] = c.crop ? c.crop.split(':').slice(0, 2).map(Number) : c.size.split('x').map(Number);
  let a = cw / ch, t = +m[1] / +m[2];
  if (c.angle && Math.abs(c.angle) % 180 === 90) a = 1 / a;
  return Math.abs(t / a - 1) > 0.15 ? ' The window\'s picture is ' + m[1] + 'x' + m[2] + ', not the shape of the part asked for (' + (c.crop ? 'crop ' + c.crop : c.size) + '): the crop may not fit this headset.' : '';
}
// (EV review of the second fix round) one process by its pid: { args (its command line), start (ms) }, false when there is none,
// null when the process list cannot be read (ps -o etime=,args= -p, PowerShell's Win32_Process on Windows)
export async function procOf(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  const run = (cmd, args) => new Promise((res) => execFile(cmd, args, { timeout: 8000, windowsHide: true, maxBuffer: 1 << 20 }, (e, out) => res({ e, out: String(out || '') })));
  if (process.platform === 'win32') {
    const r = await run('powershell', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process -Filter \"ProcessId=" + pid + "\" | ForEach-Object { [pscustomobject]@{ s = $_.CreationDate.ToUniversalTime().ToString('o'); a = [string]$_.CommandLine + ' ' + [string]$_.ExecutablePath } } | ConvertTo-Json -Compress"]);
    if (r.e) return null;
    if (!r.out.trim()) return false;
    try { const x = JSON.parse(r.out); return { args: String(x.a || ''), start: Date.parse(x.s) }; } catch { return null; }
  }
  const r = await run('ps', ['-o', 'etime=,args=', '-p', String(pid)]);
  const t = r.out.trim();
  if (!t) return r.e && r.e.code === 1 ? false : r.e ? null : false;   // (ps -p: exit 1 and nothing when there is no such process)
  const m = t.match(/^(?:(\d+)-)?(?:(\d+):)?(\d+):(\d+)\s+(.*)$/);
  return m ? { args: m[5], start: Date.now() - ((+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + +m[3] * 60 + +m[4]) * 1000 } : null;
}
// One headset mirrored in a window of its own, started detached (its own exit not awaited): never controlling it, no sound, 24
// frames a second at most 1024 px (the headset encodes it: a cost to its frame time). ADB set to fleet's adb, so scrcpy's own
// adb never restarts the server (that would drop every wireless connection and forward). { ok, line } or { why, code }
export async function mirrorOn(it, { eye = 'left', angle = null, scrcpy = 'scrcpy' } = {}) {
  const ver = await scrcpyVersion(scrcpy);
  if (ver.missing) return { why: SCRCPY_MISSING, code: 1 };
  const run = runOf(it.d), model = modelName(it.d) || (it.rec && it.rec.model) || '';
  const ws = await run(['shell', 'wm', 'size'], { timeout: 8000 });
  const c = mirrorCrop(model, ws.ok ? ws.out : '', eye, angle);
  const args = ['-s', it.d.serial, '--window-title', it.name].concat(c.crop ? ['--crop', c.crop] : [], c.angle ? ['--angle', String(c.angle)] : [],
    ['--no-audio', '--no-control', '--max-fps', '24', '--video-bit-rate', '8M', '--max-size', '1024', '--video-buffer', '200']);
  // (EV look, console-lockdown sec-10: scrcpy's words beside adb.json, in a folder of this user's alone (0700), the file 0600 and
  // never through a link; owners-day ow-12: one window a headset, its pid kept beside it, a second Mirror said, not started)
  const dir = path.join(path.dirname(configFile()), 'mirror');
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  try { fs.chmodSync(dir, 0o700); } catch {}
  const log = path.join(dir, it.name + '.log'), pidf = path.join(dir, it.name + '.pid');
  let was = null;
  try { was = JSON.parse(fs.readFileSync(pidf, 'utf8')); } catch {}
  if (was && Number.isInteger(was.pid) && was.pid > 0 && Date.now() - (+was.at || 0) < 24 * 3600e3 && (() => { try { process.kill(was.pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } })()) {
    // (EV review of the second fix round: a pid is used again, fast on Windows: the window counts as open only while that pid is a
    // scrcpy started when the file was written; a process list that cannot be read keeps the old answer, open)
    const pr = await procOf(was.pid);
    if (pr === null || (pr && /scrcpy/i.test(pr.args) && !(Number.isFinite(pr.start) && Math.abs(pr.start - (+was.at || 0)) > 60000))) {
      return { why: 'already mirrored in a window of its own since ' + new Date(was.at).toTimeString().slice(0, 5) + ' (scrcpy, pid ' + was.pid + '): close that window first (a second would only take more of the headset\'s frame time).', code: 4 };
    }
  }
  if (was) { try { fs.rmSync(pidf, { force: true }); } catch {} }   // (a window closed, or the pid another program's now)
  let fd;
  try { fd = fs.openSync(log, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_TRUNC | (fs.constants.O_NOFOLLOW || 0), 0o600); }
  catch (e) { return { why: 'its log ' + log + ' could not be written (' + (e.code || e.message) + ').', code: 1 }; }
  const adb = /[\\/]/.test(F.adb) ? path.resolve(F.adb) : F.adb;
  const [cmd, pre] = scrcpyCmd(scrcpy);
  let ch;
  try { ch = spawn(cmd, pre.concat(args), { detached: true, stdio: ['ignore', fd, fd], env: Object.assign({}, process.env, { ADB: adb }), windowsHide: false }); }
  catch (e) { fs.closeSync(fd); return { why: 'scrcpy did not start: ' + e.message, code: 1 }; }
  fs.closeSync(fd);
  if (ch.pid) { try { fs.writeFileSync(pidf, JSON.stringify({ pid: ch.pid, at: Date.now() }), { mode: 0o600 }); } catch {} }
  // (a scrcpy that ends within 2 s did not mirror: its own words said)
  const early = await new Promise((res) => { const t = setTimeout(() => res(null), 2000); ch.once('exit', (code) => { clearTimeout(t); res({ code }); }); ch.once('error', (e) => { clearTimeout(t); res({ code: -1, err: e.message }); }); });
  ch.unref();
  if (early) { try { fs.rmSync(pidf, { force: true }); } catch {} }   // (scrcpy ended already: no window stands)
  if (early && early.code !== 0) {
    let said = early.err || '';
    try { said = said || fs.readFileSync(log, 'utf8').split('\n').map((l) => l.trim()).filter(Boolean).slice(-2).join(' '); } catch {}
    return { why: 'scrcpy ended at once' + (said ? ': ' + scrub(said) : '') + '.', code: 4 };
  }
  const old = ver.v && ver.v[0] < 4 ? ' scrcpy ' + ver.text + ' is older than 4.0, which fixed mirroring a Quest (a black screen or flicker since about Horizon OS v74): update it.' : '';
  let shape = '';
  try { shape = mirrorShape(fs.readFileSync(log, 'utf8'), c); } catch {}
  const what = eye === 'both' ? 'both eyes' : c.whole ? 'the whole screen (it reads ' + c.size + ', not two eyes side by side: no crop)' : 'the ' + eye + ' eye, crop ' + c.crop;
  return { ok: true, old, line: 'mirrored in a window of its own (scrcpy' + (ver.text ? ' ' + ver.text : '') + ', ' + what + (c.angle ? ', turned ' + c.angle + ' degrees' : '') +
    (c.read ? '' : ', the screen size not read: the ' + (/3/.test(model) ? 'Quest 3' : 'Quest 2') + "'s own " + c.size) + '; no sound, no control). Close the window to stop. It costs the headset some frame time, and it shows what the wearer sees: keep it to the team.' +
    shape + (eye === 'both' ? '' : ' A black window, half a picture or a wrong tilt: close it and run fleet mirror ' + it.name + ' --eye both (scrcpy\'s own words: ' + log + ').') };
}
async function cmdMirror() {
  const fl = fleetCfg();
  if (F.args.length !== 1) throw new Fail('Usage: fleet mirror <name> [--eye left|right|both] [--angle <deg>] [--scrcpy <path>] (one headset).');
  const names = namesOf(F.args, fl);
  const { R, code } = await reached(names);
  const it = R.items[0];
  if (!it.d) return code;
  const m = await mirrorOn(it, { eye: F.eye, angle: F.angle, scrcpy: F.scrcpy || 'scrcpy' });
  if (!m.ok) { warn(it.name + ': ' + m.why); return m.code; }
  say(it.name + ': ' + m.line);
  if (m.old) warn(it.name + ':' + m.old);
  return 0;
}

// ---------- setup: one headset after another on the cable (EV, SPEC 42.3) ----------

// The first free name for a model: a Quest 3 q3a, q3b ...; a Quest 3S q3sa ...; a Quest 2 q2a ...; a Quest Pro qpa ...; others qa ...
export function nameFor(model, taken) {
  const m = String(model || '').toLowerCase().replace(/[_\s]+/g, ' ');
  const pre = /quest 3s/.test(m) ? 'q3s' : /quest 3/.test(m) ? 'q3' : /quest 2/.test(m) ? 'q2' : /quest pro/.test(m) ? 'qp' : 'q';
  for (const c of 'abcdefghijklmnopqrstuvwxyz') if (!taken.has(pre + c)) return pre + c;
  for (let i = 2; ; i++) if (!taken.has(pre + 'a' + i)) return pre + 'a' + i;
}
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dayWords = (iso) => { const t = new Date(iso); return Number.isFinite(t.getTime()) ? t.getDate() + ' ' + MONTHS[t.getMonth()] : 'before'; };
// sh's single quotes around a word (a ' inside closed, escaped, opened again)
export const shq = (t) => "'" + String(t).replace(/'/g, "'\\''") + "'";

// The answers, one line each: typed at a terminal (a password not shown: nothing echoed, Backspace works, Ctrl+C gives the
// terminal back), else each next line of the input (scripts and the test). next(prompt) is the next line, null once the input
// has ended; waitFor(poll) polls every second until it answers ({ v }) or a line comes first ({ line }, null: ended).
// (EV look, wifi-password pw-1, pw-6, pw-7, owners-day ow-12) No history (the Up arrow never brings a password back); at a
// terminal nothing typed is echoed unless a plain question waits (a password typed ahead of its question never shows), and a
// line typed while nothing is asked (an Enter pressed twice while a headset is being set up) is dropped, not taken as the
// next answer; Ctrl+C at a hidden question ends its line first. Lines from a script or the test are all kept, in order.
export function lineIn(onInt, { input = process.stdin, output = process.stdout } = {}) {
  const tty = !!input.isTTY;
  let echo = !tty, hiddenNow = false, listening = 0;
  const out = new Writable({ write(c, e, cb) { if (echo) output.write(c); cb(); } });
  if (tty) { out.isTTY = true; out.columns = output.columns || 80; }
  const rl = createInterface({ input, output: out, terminal: tty, historySize: 0 });
  const q = [], waits = [];
  let ended = false;
  rl.on('line', (l) => { const w = waits.shift(); if (w) w(l); else if (!tty || listening) q.push(l); });
  rl.on('close', () => { ended = true; for (const w of waits.splice(0)) w(null); });
  if (tty) rl.on('SIGINT', () => { if (hiddenNow) output.write('\n'); hiddenNow = false; echo = false; onInt(); });
  const hold = (p) => { listening++; return p.finally(() => { listening--; }); };
  return {
    tty,
    next(prompt = '', { hidden = false } = {}) {
      if (q.length) { output.write(prompt + (tty ? '\n' : prompt ? '\n' : '')); return Promise.resolve(q.shift()); }
      if (ended) { if (prompt) output.write(prompt + '\n'); return Promise.resolve(null); }
      // (a hidden question written straight out, its line never drawn: what was typed ahead stays unseen)
      if (hidden && tty) { rl.setPrompt(''); output.write(prompt); hiddenNow = true; echo = false; }
      else { echo = true; rl.setPrompt(prompt); rl.prompt(); }
      return hold(new Promise((res) => waits.push((l) => {
        if (hiddenNow) { hiddenNow = false; output.write('\n'); } else if (!tty && prompt) output.write('\n');
        echo = !tty; res(l);
      })));
    },
    async waitFor(poll, every = 1000) {
      listening++; if (!hiddenNow) echo = true;   // (an Enter that finishes is seen; the password question never waits here)
      try {
        for (;;) {
          const v = await poll();
          if (v) return { v };
          if (q.length) return { line: q.shift() };
          if (ended) return { line: null };
          const got = await new Promise((res) => {
            const w = (l) => res({ l });
            waits.push(w);
            setTimeout(() => { const i = waits.indexOf(w); if (i >= 0) { waits.splice(i, 1); res(null); } }, every);
          });
          if (got) return { line: got.l };
        }
      } finally { listening--; echo = !tty; }
    },
    close() { hiddenNow = false; echo = !tty; try { rl.close(); } catch {} },
  };
}

async function wifiRead(run) {
  const r = await run(['shell', 'cmd', 'wifi', 'status'], { timeout: 8000 });
  let w = r.ok ? parseWifi(r.out) : null;
  if (!w) { const d = await run(['shell', "dumpsys wifi | grep -m 4 -E 'Wi-Fi is|Wifi is|mWifiInfo'"], { timeout: 8000 }); w = d.ok ? parseWifi(d.out) : null; }
  return w;
}
const wifiSay = (w) => (!w ? 'its Wi-Fi unknown' : !w.on ? 'Wi-Fi off' : !w.connected ? 'on no network' : 'on "' + (w.ssid || '(hidden)') + '"');

// (EV look, wifi-password pw-2) what the password question says: at a terminal it is not shown; where the input is not a
// terminal (Git Bash's mintty, some editors' terminals) the terminal itself may show it, and the question says so
const pwHow = (IN) => (IN.tty ? '(not shown' : '(this input is not a terminal: what you type may SHOW here; in Git Bash start it with winpty, or use cmd or PowerShell, or write it in the passwords file (wifi-password: ..., --password-file <file>) or give it in FLEET_WIFI_PASSWORD');
// (pw-2) the password given before setup asks: FLEET_WIFI_PASSWORD (taken out of this process's environment at once, so nothing
// it starts inherits it), else the passwords file's wifi-password (EV, SPEC 42.13; a file with no label: its first line, as
// --password-file was read before; the file is read once and left as it is: it is the owner's). Never shown, never written
// anywhere; scrubbed from every line like a typed one. { pw, from, file } or null
function pwGiven(PF) {
  let pw = null, from = '', file = false;
  if (process.env.FLEET_WIFI_PASSWORD != null) { pw = String(process.env.FLEET_WIFI_PASSWORD); from = 'the environment (FLEET_WIFI_PASSWORD)'; delete process.env.FLEET_WIFI_PASSWORD; }
  else if (PF && PF.v['wifi-password'] != null) { pw = PF.v['wifi-password']; from = PF.file + (PF.legacy ? ', its first line' : ''); file = true; }
  if (pw == null) return null;
  secret(pw);
  return { pw, from, file };
}
// (pw-4) a WPA passphrase is 8 to 63 bytes; the 64-digit hex key is a raw key Android's command takes only as a passphrase
export function pwWhy(p) {
  if (/^[0-9a-f]{64}$/i.test(p)) return 'A 64-digit hex key is not taken from adb (Android reads it as a passphrase)';
  const n = Buffer.byteLength(p);
  return n < 8 || n > 63 ? 'A WPA password is 8 to 63 bytes (this one is ' + n + ')' : '';
}
// (pw-8) the network the headset reports against the one asked for: the same after Unicode's normal form, or the headset's
// name given as hex (0x... or plain digits, as some Android builds report a name that is not plain text)
export function ssidSame(got, want) {
  const nf = (x) => String(x == null ? '' : x).replace(/^"(.*)"$/, '$1').normalize('NFC');
  const g = nf(got), w = nf(want);
  if (!g || !w) return false;
  if (g === w) return true;
  const h = g.replace(/^0x/i, '');
  if (/^([0-9a-f]{2})+$/i.test(h)) { try { return Buffer.from(h, 'hex').toString('utf8').normalize('NFC') === w; } catch {} }
  return false;
}
// one join from adb: the command sent through adb's stdin (never on a command line), then up to 30 s for the network and an
// address; { joined, refused, said, wf }
async function wifiJoin(d, run, pw, name) {
  const r = await adbIn(['-s', d.serial, 'shell', '-T'], 'cmd wifi connect-network ' + shq(F.ssid) + ' ' + F.security + (F.security === 'open' ? '' : ' ' + shq(pw)) + '\nexit\n', { timeout: 20000 });
  if (r.missing) throw Object.assign(new Error('adb was not found'), { missing: true });
  const said = scrub((String(r.out) + '\n' + String(r.err)).trim()).split(/\r?\n/).find((l) => l.trim()) || '';
  const refused = !r.ok || PF_REFUSED.test(said) || /Unknown command|Invalid argument|failed|denied/i.test(said);
  let joined = false, wf = null;
  for (let i = 0; i < 30 && !refused && !joined; i++) {
    await sleep(1000);
    wf = await wifiRead(run);
    if (wf && wf.connected && ssidSame(wf.ssid, F.ssid)) { const ip = await wifiIp(run); if (ip) { joined = true; say(name + ': joined "' + F.ssid + '" (' + ip + (wf.rssi != null ? ', ' + wf.rssi + ' dBm' : '') + ').'); } }
  }
  return { joined, refused, said: said.slice(0, 160), wf };
}

async function cmdSetup() {
  if (F.args.length) throw new Fail('Usage: fleet setup [--ssid <venue>] [--security wpa2|wpa3|open] [--site <url>] [--name <name>] [--no-fix] [--port <n>] [--password-file <file>|--no-password-file] [--relay-password|--no-relay-password] [--relay <url>] (it asks for the rest).');
  if (F.name) checkName(F.name);
  // (EV, SPEC 42.13) the passwords file, read once before anything: the Wi-Fi's name and security (unless --ssid, --security),
  // its password (unless FLEET_WIFI_PASSWORD), the relay's password (unless FLEET_RELAY_PASSWORD), given on the cable as
  // --relay-password gives it, without the switch (--no-relay-password: not), and its relay (unless --relay)
  const PF = pwFileLoad(), took = [];
  // (EV review of the passwords file, finding 7: what the command line and the environment won over, said once by label)
  const ssidCli = F.ssid != null, relayCli = !!F.relay, envWifi = process.env.FLEET_WIFI_PASSWORD != null, envRelay = ENV_PW.v != null;
  if (PF) {
    if (F.ssid == null && PF.v.wifi != null) { F.ssid = PF.v.wifi; took.push('wifi'); }
    if (!F.securityGiven && PF.v['wifi-security'] != null) { F.security = PF.v['wifi-security']; took.push('wifi-security'); }
    if (PF.v['relay-password'] != null && !F.noRelayPw) F.relayPw = true;
    if (F.relayPw && !F.relay && PF.v.relay != null) { F.relay = PF.v.relay; took.push('relay'); }
  }
  const rpFile = F.relayPw && ENV_PW.v == null && PF && PF.v['relay-password'] != null ? PF.v['relay-password'] : null;
  if (rpFile != null) took.push('relay-password');
  if (F.ssid != null && (!F.ssid || Buffer.byteLength(F.ssid) > 32 || /[\x00-\x1f\x7f]/.test(F.ssid))) throw new Fail("--ssid is the network's name, 1 to 32 bytes (a letter such as é takes two).");
  // (EV, SPEC 42.11) --relay-password: the relay of --site (the event site by default), or --relay
  const rpSite = F.siteGiven ? F.site : MAIN_SITE, RL = F.relayPw ? relayFor(rpSite, F.relay) : null;
  const rows = [], taken = new Set();
  let pw = null, noWifi = false, code = 0, rp = null, rpStop = '';
  // (EV look, wifi-password pw-2: a password given before setup asks, for an input that would show the typing. EV review of the
  // second fix round: one given where no password is used, without --ssid or with --security open, is said, and the variable
  // leaves this process's environment whatever happens, so adb and every other process it starts never inherit it)
  const use = F.ssid != null && F.security !== 'open';
  const fileWord = PF && PF.v['wifi-password'] != null ? (PF.how === '--password-file' ? '--password-file' : 'the passwords file') : '';
  const unused = use ? '' : [fileWord, process.env.FLEET_WIFI_PASSWORD != null ? 'FLEET_WIFI_PASSWORD' : ''].filter(Boolean).join(' and ');
  const given = use ? pwGiven(PF) : null;
  if (given && given.file) took.push('wifi-password');
  const wins = pwFileWins(PF, [ssidCli && ['wifi', '--ssid'], F.securityGiven && ['wifi-security', '--security'], use && envWifi && ['wifi-password', 'FLEET_WIFI_PASSWORD'],
    F.relayPw && envRelay && ['relay-password', 'FLEET_RELAY_PASSWORD'], F.relayPw && relayCli && ['relay', '--relay']].filter(Boolean));
  const siteLine = took.includes('relay') ? pwFileSiteLine(RL, F.siteGiven ? F.site : '') : '';
  delete process.env.FLEET_WIFI_PASSWORD;
  if (unused) warn('The password given (' + unused + ') is not used: ' + (F.ssid == null ? 'without --ssid <venue>' + (PF ? ' (or a wifi line in the passwords file)' : '') + ' this setup joins no Wi-Fi (it only reads the network each headset is on)' : '"' + F.ssid + '" is open (' + (took.includes('wifi-security') ? 'wifi-security: open' : '--security open') + ')') + '.');
  if (given) {
    const why = !given.pw ? 'The password given is empty' : pwWhy(given.pw);
    if (why) throw new Fail(why + ' (from ' + given.from + '): nothing done.');
    pw = given.pw;
  }
  // (EV look, owners-day ow-10: --site opens a page held from this computer, which a helper from before these tools knows nothing of;
  // EV review of fleet password, finding 12: --relay-password holds each page on the site too)
  if (F.siteGiven || F.relayPw) { const H = await oldHelpers(); for (const p of H.old) warn(OLD_LINE(p)); if (!H.list) warn(PROCS_LINE); }
  const done = (why) => {
    IN.close();
    if (why) warn(why);
    if (rows.length) {
      printLine(table(['name', 'model', 'serial', 'Wi-Fi address', 'network', 'settings left'].concat(rp ? ['relay password'] : [], ['notes']), rows.map((r) => [r.name, r.model, r.serial, r.addr || 'NOT over Wi-Fi', r.network, r.left.join(', ') || 'none'].concat(rp ? [PW_WORDS[r.rp] || r.rp || 'not given'] : [], [r.notes.join(' ')]))));
      if (rows.some((r) => r.addr)) printLine('All of them at once: node tools/bench/adb/adb.mjs fleet ready (the morning check), fleet open <url> all --ar.');
      // (EV review of fleet password, finding 12: the pages given the password stay on the site in 2D, held from this computer)
      const held = F.relayPw ? rows.filter((r) => r.held).map((r) => r.name) : [];
      if (held.length) printLine('Held from this computer: ' + held.join(', ') + ' (each page stays on ' + shortUrl(rpSite) + ', in 2D; no bench helper opens its page over ' + (held.length > 1 ? 'these' : 'it') + '. A bench headset goes back with fleet open --bench <name>, or the console\'s Bench page).');
    } else printLine('No headset was set up.');
    return code || (rows.some((r) => !r.addr) ? 3 : rows.some((r) => r.left.length || r.wifiBad || (rp && !PW_OK.includes(r.rp))) ? 5 : 0);
  };
  const ended = () => { code = 1; return done('The input ended: stopped here (nothing more done).'); };
  // (EV review of fleet password, finding 1: a page holding the password in its dialog emptied first)
  const IN = lineIn(async () => { await pwLiveEnd(); done('Stopped (Ctrl+C).'); process.exit(130); });
  process.once('exit', () => IN.close());
  process.once('SIGTERM', () => { IN.close(); process.exit(143); });
  // (EV, SPEC 42.13) what was taken from the passwords file (never a value), then what each headset gets, said first. (EV
  // review of the passwords file, findings 8 and 9: the relay's password held on the site, checked first from here, said)
  if (took.length) say(pwFileLine(PF, took));
  for (const l of [wins, siteLine]) if (l) say(l);
  if (took.length) {
    say('For each headset on the cable: ' + [F.name ? 'named ' + F.name : 'its name (Enter takes the one suggested)',
      F.ssid == null ? 'its Wi-Fi left as it is (no network named)' : 'joins "' + F.ssid + '" (' + F.security + (F.security === 'open' ? '' : pw != null ? ', the password given' : ', its password asked once') + ')',
      F.relayPw ? 'the relay\'s password given on the cable (' + RL.host + ', checked once from this computer before the first headset): its page opened on ' + shortUrl(rpSite) +
        ' in 2D for it and held from this computer (a bench headset leaves bench mode; --no-relay-password: none of this)' : PF.v['relay-password'] != null ? 'the relay\'s password not given (--no-relay-password)' : '',
      F.noFix ? 'the day\'s settings read, not set (--no-fix)' : 'the day\'s settings set', 'adb over Wi-Fi', F.siteGiven ? shortUrl(F.site) + ' opened' : ''].filter(Boolean).join('; ') + '.');
  }
  if (given && !given.file) say('The password of "' + F.ssid + '" is taken from ' + given.from + ': never shown, kept only until this setup ends.');
  if (!F.relayPw && ENV_PW.v != null) { ENV_PW.v = null; warn(F.noRelayPw ? 'FLEET_RELAY_PASSWORD is set but not used (--no-relay-password).' : 'FLEET_RELAY_PASSWORD is set but not used: --relay-password gives it to each headset on the cable.'); }
  // (EV, SPEC 42.11) --relay-password: the relay's password asked once for the whole setup (hidden; or FLEET_RELAY_PASSWORD) and
  // checked once from this computer before any headset, then given to each page while that headset is on the cable
  if (F.relayPw) {
    if (RL.plain) warn(PW_PLAIN_LINE(RL));
    // (EV review of the passwords file, finding 9: a refusal here stops before the first headset; how to set them up without it said)
    try { rp = await relayPwGet(() => IN, RL, relayPwFrom(rpFile)); if (!(await relayGate(RL, rp, (q) => IN.next(q)))) rp = null; }
    catch (e) {
      if (!(e instanceof Fail)) throw e;
      rp = null; code = 1;
      return done(e.message + ' Run again with --no-relay-password to set up the headsets without it' + (rpFile != null ? ' (or correct relay-password in ' + PF.file + ')' : '') + '.');
    }
  }
  say('Plug a headset in with a data cable (developer mode on; once per headset, about 20 s). ' + (F.name ? 'One headset: ' + F.name + '.' : 'Enter alone finishes.'));
  for (;;) {
    const w = await IN.waitFor(async () => (await listDevices().catch(() => [])).find((d) => !d.net && !taken.has(d.serial)) || null);
    if (!w.v) {
      if (w.line === null || w.line.trim() === '') break;
      say('Plug a headset in, or press Enter alone to finish.');
      continue;
    }
    let d = w.v;
    taken.add(d.serial);
    // (not ready yet: allowed on the headset, or plugged in again; Enter skips it)
    if (d.state !== 'device') {
      say(d.state === 'unauthorized' ? 'On the cable: a headset that has not allowed this computer yet. Put it on and allow USB debugging (tick Always allow); waiting (Enter skips it).'
        : 'On the cable: a headset adb lists as ' + d.state + ': unplug it and plug it in again; waiting (Enter skips it).');
      const u = await IN.waitFor(async () => { const e = (await listDevices().catch(() => [])).find((x) => x.serial === d.serial); return e && e.state === 'device' ? e : null; });
      if (!u.v) { if (u.line === null) return ended(); say('Skipped.'); continue; }
      d = u.v;
    }
    const run = runOf(d), hw = (await hwSerial(d.serial)) || d.serial, model = modelName(d) || d.model || 'a headset';
    // (EV review: the same headset under another cable serial, adb started again or plugged in again: set up once a run)
    const dup = rows.find((r) => r.serial === hw);
    if (dup) { say('On the cable: ' + hw + ' again, set up in this run as ' + dup.name + ': left alone. Unplug it and plug in the next, or press Enter to finish.'); continue; }
    const fl = fleetCfg(), known = Object.keys(fl).find((k) => fl[k].serial === hw) || '';
    say('On the cable: ' + model + ', ' + hw + ', ' + (known ? 'known as ' + known + ' (added ' + dayWords(fl[known].at) + ')' : 'not named yet') + '.');
    // its name: Enter takes the suggestion (a known headset's own)
    const sug = known || nameFor(model, new Set(Object.keys(fl).concat(rows.map((r) => r.name))));
    let name = '';
    for (;;) {
      let a = F.name;
      if (!a) { a = await IN.next('Its name [' + sug + ']: '); if (a === null) return ended(); a = a.trim().toLowerCase() || sug; }
      const why = nameWhy(a);
      const other = !why && fl[a] && fl[a].serial !== hw ? a + ' is already another headset (' + label(a, fl[a]) + '): choose another name, or fleet forget ' + a + ' first' : '';
      if (why || other) { warn(why ? why[0].toUpperCase() + why.slice(1) + '.' : other + '.'); if (F.name) { code = 1; return done(); } continue; }
      if (known && known !== a && !F.name) {
        const y = await IN.next('Rename ' + known + ' to ' + a + '? [y/N] ');
        if (y === null) return ended();
        if (!/^y(es)?$/i.test(y.trim())) continue;
      }
      name = a; break;
    }
    const row = { name, model, serial: hw, addr: '', network: F.ssid == null ? '' : '', left: [], notes: [], wifiBad: false };
    rows.push(row);
    const step = (m) => say(name + ': ' + m), bad = (m) => warn(name + ': ' + m);
    // the venue Wi-Fi, before adb leaves the cable (joining a network changes the address)
    if (F.ssid != null && !noWifi) {
      let wf = await wifiRead(run);
      if (wf && wf.connected && ssidSame(wf.ssid, F.ssid)) { step('already on "' + F.ssid + '".'); row.network = F.ssid; }
      else {
        if (F.security !== 'open' && pw == null) {
          const p = await IN.next('The password of "' + F.ssid + '" ' + pwHow(IN) + ', kept only until this setup ends; Enter alone: skip the Wi-Fi step): ', { hidden: true });
          if (p === null) return ended();
          const why = p ? pwWhy(p) : '';
          if (!p) { noWifi = true; say('No password: the Wi-Fi step is skipped in this run.'); }
          else if (why) { noWifi = true; warn(why + ': the Wi-Fi step is skipped in this run (join by hand, or start setup again to give it).'); }
          else { pw = p; secret(p); }
        }
        if (!noWifi) {
          step('joining "' + F.ssid + '" from adb (a Quest may not allow it; then by hand) ...');
          let j = await wifiJoin(d, run, pw, name);
          // (EV look, wifi-password pw-5) taken but not joined in 30 s: the password may be wrong, asked again at once for this
          // headset (Enter: by hand), a new one used from here on
          if (!j.joined && !j.refused && F.security !== 'open') {
            const p = await IN.next(name + ' did not join "' + F.ssid + '" in 30 s: the password may be wrong. Type it again ' + pwHow(IN) + '), or Enter alone: join it by hand: ', { hidden: true });
            if (p === null) return ended();
            const why = p ? pwWhy(p) : '';
            if (why) warn(why + ': join it by hand.');
            else if (p) { pw = p; secret(p); step('joining "' + F.ssid + '" again with the password typed now (used from this headset on) ...'); j = await wifiJoin(d, run, pw, name); }
          }
          wf = j.wf;
          if (j.joined) row.network = F.ssid;
          else {
            bad((j.refused ? 'this headset does not take the network from adb (' + (j.said || 'no answer') + ')' : 'not on "' + F.ssid + '" after 30 s (' + wifiSay(wf) + ')') +
              ': join it by hand on the headset (quick settings, Wi-Fi, ' + F.ssid + '; a network with a sign-in page or a company login only works this way). Its Wi-Fi settings are opened there.');
            await run(['shell', 'am', 'start', '-a', 'android.settings.WIFI_SETTINGS'], { timeout: 8000 });
            for (let k = 0; k < 2 && !row.network; k++) {
              const l = await IN.next(k ? 'Still not on it. Enter again skips it: ' : 'Joined by hand? Press Enter: ');
              if (l === null) return ended();
              wf = await wifiRead(run);
              if (wf && wf.connected && ssidSame(wf.ssid, F.ssid)) { step('on "' + F.ssid + '" now.'); row.network = F.ssid; }
            }
            if (!row.network) { row.network = 'NOT ' + F.ssid; row.wifiBad = true; row.notes.push('Not on "' + F.ssid + '" (' + wifiSay(wf) + '): join it by hand.'); }
          }
        }
      }
    }
    if (!row.network) { const wf = await wifiRead(run); row.network = wf && wf.connected ? wf.ssid || '(hidden)' : wifiSay(wf); }
    // the day's settings (preflight --fix, unless --no-fix), said now while the headset is in the hand
    const x = await pfOne(run, !F.noFix);
    pfFinish([x], { compare: false });
    const { L, notes } = pfLines(x, { fix: !F.noFix, addr: d.serial });
    if (x.fixed.length) step('set: ' + x.fixed.filter((k) => x.r[k].ok === true).map((k) => PF_WHAT[k]).join(', ') + '.');
    for (const b of L) { if (b.k === 'wifi' && F.ssid != null) continue; bad(b.m); row.left.push(PF_WHAT[b.k]); }
    for (const m of notes) step(m);
    // (EV, SPEC 42.11) the relay's password to its page, while it is on the cable (the DevTools traffic never crosses the network);
    // a refusal (wrong, or the network held back) stops it for the rest of this setup
    if (rp && !rpStop) {
      const x = await pwOn({ name, rec: { serial: hw }, d }, 'give', { RL, site: rpSite, pw: rp, say: step, warn: bad });
      await unforward();
      row.rp = x.st; row.held = row.held || x.held;
      if (x.stop) rpStop = name;
      if (x.code) row.notes.push('Relay password: ' + (PW_WORDS[x.st] || x.st) + '.');
    } else if (rp) { row.rp = 'stopped'; row.notes.push('Relay password not given (stopped after ' + rpStop + '\'s refusal).'); }
    // wireless adb (fleet add's words); a renamed headset's old name goes in the same write as the new one is saved (EV review:
    // never a moment with neither, nor the old one gone when the add fails), its owner's mark kept
    const keep = known && known !== name && fl[known].owner ? { owner: true } : null;
    try { row.addr = (await addOnCable(d, name, { quiet: true, keep, from: known && known !== name ? known : '' })).addr; }
    catch (e) {
      if (!(e instanceof Fail)) throw e;
      bad(e.message + (F.ssid != null ? ' This computer must be on "' + F.ssid + '" too.' : ''));
      row.notes.push('Not over Wi-Fi: ' + e.message.split(/[.:]/)[0] + '.');
    }
    // the site, in 2D (held from this computer like any fleet open)
    if (F.siteGiven && row.addr) {
      const it = { name, rec: fleetCfg()[name], d: { serial: row.addr } };
      const o = await openOn(it, { url: F.site, site: F.site, ar: false });
      row.held = row.held || !!o.held;
      if (o.code) row.notes.push('The site did not open: ' + o.why);
      await unforward();
    }
    say('By hand on ' + name + ', once: Quest Browser\'s WebXR flag, the question on its first AR, Space Setup in this room, Take all stories' + (PW_OK.includes(row.rp) ? '' : ', the relay\'s password if any (or fleet password ' + name + ')') + ' (docs/event-runbook.md, section 1). Write ' + name + ' on tape on its strap.');
    if (F.name) break;
    say('Unplug ' + name + ' and plug in the next, or press Enter to finish.');
  }
  return done();
}

// ---------- watch: one helper per headset ----------

async function cmdWatch() {
  const fl = fleetCfg(), names = namesOf(F.args, fl);
  if (!names.length) throw new Fail('No headset named yet: node tools/bench/adb/adb.mjs fleet add <name>.', 3);
  const w = Math.max(...names.map((n) => n.length));
  const K = new Map(names.map((n) => [n, { ch: null, tries: 0, next: 0, busy: false, serial: '', lostAt: 0, look: 0, again: false }]));
  let stopping = false;
  // (SPEC 42.16) the relay's password, found (or asked) once before any helper starts; given to each only in its environment
  const pw = await watchPassword();
  const env = pw != null ? Object.assign({}, process.env, { NOTES_TOKEN: pw }) : process.env;
  say('Serving ' + names.join(', ') + ': one helper each (adb.mjs watch --serial <its address> --name <its name>). Ctrl+C stops them all.');
  const pipe = (n, stream, err) => createInterface({ input: stream }).on('line', (l) => {
    const k = K.get(n);
    if (/Lost the headset/.test(l)) k.lostAt = k.lostAt || Date.now();
    if (/The headset is back/.test(l)) k.lostAt = 0;
    // (L5: the helper found its headset again at a new address by its serial number, and remembered it: the launcher follows)
    const mv = l.match(/answers at (\S+) now \(was /) || l.match(/The headset is back: (\S+?),? (?:over|on) /);
    if (mv && mv[1] !== k.serial) k.serial = mv[1];
    (err ? console.error : console.log)(n.padEnd(w) + ' | ' + scrub(l));
  });
  const start = async (n) => {
    const k = K.get(n), [it] = (await reach([n])).items;
    if (!it.d) { sayOnce('w:' + n, cantLine(it) + ' Trying again every minute.', true); k.next = Date.now() + 60000; return; }
    said.delete('w:' + n);
    if (it.note) say(n + ': ' + it.note + '.');
    // (--no-password-file: the password, or none, is this command's choice; a helper never reads the file itself)
    const ch = spawn(process.execPath, [ADB_MJS, 'watch', '--serial', it.d.serial, '--name', n, '--no-password-file', ...HOLDS_WORD, ...F.pass], { stdio: ['ignore', 'pipe', 'pipe'], env, windowsHide: true });
    Object.assign(k, { ch, serial: it.d.serial, started: Date.now(), lostAt: 0, again: false });
    pipe(n, ch.stdout, false); pipe(n, ch.stderr, true);
    ch.on('exit', (c, sig) => {
      k.ch = null;
      if (stopping) return;
      const quick = Date.now() - k.started < 60000 && !k.again;
      k.tries = quick ? k.tries + 1 : 0;
      const wait = k.again ? 0 : Math.min(60000, 10000 * 2 ** Math.min(k.tries - 1, 3));
      k.next = Date.now() + Math.max(0, wait);
      if (!k.again) say(n + ': its helper ended (' + (sig || 'exit ' + c) + '); starting it again in ' + Math.round(wait / 1000) + ' s.');
    });
  };
  const tick = async () => {
    for (const [n, k] of K) {
      if (stopping || k.busy) continue;
      k.busy = true;
      try {
        if (!k.ch && Date.now() >= k.next) await start(n);
        // (its helper has tried the same address for two minutes: the headset may have another now; found, the helper is
        // started again there)
        else if (k.ch && k.lostAt && Date.now() - k.lostAt > 120000 && Date.now() > k.look) {
          k.look = Date.now() + 60000;
          const [it] = (await reach([n])).items;
          if (it.d && it.d.serial !== k.serial) { say(n + ': found at ' + it.d.serial + ' (its helper looked at ' + k.serial + '): starting it there.'); k.again = true; k.ch.kill('SIGINT'); }
        }
      } catch (e) { sayOnce('e:' + n, n + ': ' + e.message, true); k.next = Date.now() + 60000; }
      k.busy = false;
    }
  };
  await tick();
  const iv = setInterval(() => { tick().catch(() => {}); }, 2000);
  return await new Promise((res) => {
    const stop = (sig) => {
      if (stopping) return;
      stopping = true; clearInterval(iv);
      say('Stopping every helper (each puts its headset\'s sleep back) ...');
      // (on Windows Ctrl+C reaches each helper through the console; a kill there would end it before it puts sleep back)
      for (const k of K.values()) if (k.ch && !(process.platform === 'win32' && sig === 'SIGINT')) { try { k.ch.kill(sig); } catch {} }
      const end = Date.now() + 30000;
      const wait = setInterval(() => { if ([...K.values()].every((k) => !k.ch) || Date.now() > end) { clearInterval(wait); res(sig === 'SIGTERM' ? 143 : 130); } }, 200);
    };
    process.on('SIGINT', () => stop('SIGINT'));
    process.on('SIGTERM', () => stop('SIGTERM'));
  });
}

// ---------- start ----------

export async function main(argv) {
  try { parse(argv); } catch (e) { console.error(scrub(e.message)); return e.code || 1; }
  // (FLEET_RELAY_PASSWORD, taken out of the environment as this file loaded: let go at once by every command but the two that use
  // it; the console never takes it, its Relay password is typed in its own dialog)
  if (F.sub !== 'password' && F.sub !== 'setup') ENV_PW.v = null;
  // (EV review of fleet password, finding 1: a page holding the password in its Shared dialog emptied before the forwards end)
  const quit = async () => { holdsInFlightBack(); await pwLiveEnd(); await endScopes(); process.exit(130); };
  if (F.sub !== 'watch') process.on('SIGINT', quit);
  try {
    const f = ({ add: cmdAdd, pair: cmdPair, forget: cmdForget, mark: cmdMark, list: cmdList, preflight: cmdPreflight, shot: cmdShot, lu: cmdLu, realign: cmdRealign, reopen: cmdReopen, watch: cmdWatch,
      open: cmdOpen, prox: cmdProx, setup: cmdSetup, mirror: cmdMirror, ready: cmdReady, password: cmdPassword,
      console: async () => (await import('./console.mjs')).runConsole() })[F.sub];
    if (!f) throw new Fail('fleet ' + F.sub + ' is not in this build yet.');
    return await f();
  } catch (e) {
    await endScopes();
    if (e && e.missing) { warn('adb was not found.'); return 3; }
    warn(e instanceof Fail ? e.message : 'Error: ' + ((e && e.message) || e));
    return e instanceof Fail ? e.code : 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2)).then((c) => process.exit(c));
