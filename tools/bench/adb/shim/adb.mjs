#!/usr/bin/env node
// A stand-in for adb, for tools/bench/adb/test.mjs only: no headset, no Android. It answers the commands the helper
// sends, as a Quest 3 answers them as far as known, and writes each command line to $SHIM_DIR/adb.log.
//   SHIM_DIR       folder for adb.log (required)
//   SHIM_DEVICES   one (default) | none | two | unauth | other | wifi (no cable: only what adb connect reached) | phone (a
//                  Pixel 8 alone: Chrome's DevTools socket, no VrApi lines, dumpsys battery, thermalservice and power,
//                  screencap an error) | both (a Quest and that phone) | fleet (two Quest 3 and two Quest 2 over Wi-Fi,
//                  each with its own DevTools: SHIM_DEVTOOLS_MAP; see fleetMain below)
//   SHIM_RECORD    ok (default: screenrecord writes a small valid MP4) | none (an error, no file) | empty (a zero-length file)
//   SHIM_METACAM   (unset: the capture service refuses) | ok (START_CAPTURE and STOP_CAPTURE answered, no file made) | nostop
//                  (START_CAPTURE answered, STOP_CAPTURE refused) | file (both answered, STOP_CAPTURE leaves a video in
//                  /sdcard/Oculus/VideoShots, which `shell ls -t` lists)
//   SHIM_WIFI      the headset's Wi-Fi address (default 192.168.1.23); none: on no Wi-Fi
//   SHIM_WIFI_AUTH unauth: the headset over Wi-Fi has not allowed this computer
//   SHIM_WIFI_SERIAL the serial number the headset gives over Wi-Fi (default: the same as on the cable)
//   SHIM_BATTERY  charging (default: 87 %, AC) | low (15 %, on USB power, discharging)
// Wireless state: $SHIM_DIR/shim-state.json (the shim's own: tcpip port, connected addresses) and $SHIM_DIR/net.json
// (the test's only: { down: the headset off the network, restart: it restarted, so wireless adb is off; battery: {...};
// asleep: the phone asleep until the wake-up key comes; thermal: its thermal status }); the device's files (a recording)
// in $SHIM_DIR/device/
//   SHIM_DEVTOOLS  the local Chromium's remote-debugging port (stands in for Quest Browser's DevTools socket)
//   SHIM_LOG_SEC   how many seconds `logcat` streams before it ends (default 120)
//   SHIM_SKEW_MS   the headset's clock less the computer's, in ms (default 0): logcat's times are the headset's
//   SHIM_SECRET_SHA the sha256 (hex) of a password the test gives fleet password, or several joined by commas (EV, SPEC 42.11): each call notes in
//                  $SHIM_DIR/secret-seen.log any environment variable or argument of its own that is it (the name or the
//                  argument's place only, never the value), and whether FLEET_RELAY_PASSWORD is in its environment at all. An
//                  entry <sha>:<bytes>:<rk> (the password's UTF-8 length and its rolling hash, rkOf below) is also looked for
//                  INSIDE a longer variable, argument or the standard input of adb shell -T (noted as stdin) (EV review of
//                  the passwords file, finding 2)
//   SHIM_STDIN_OK  the sha256 entries (commas) allowed on adb shell -T's standard input: the Wi-Fi's password, which is how it
//                  is meant to arrive (fleet setup's join); any other noted
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const dir = process.env.SHIM_DIR || '';
if (dir) { try { fs.appendFileSync(path.join(dir, 'adb.log'), JSON.stringify(argv) + '\n'); } catch {} }
// (adb shell -T's command line comes on its standard input: read once here, so the secret check sees it too)
const STDIN_T = (() => { const i = argv.indexOf('shell'); return i >= 0 && argv[i + 1] === '-T' && argv.length === i + 2; })();
let STDIN = null;
if (STDIN_T) { try { STDIN = fs.readFileSync(0, 'utf8'); } catch { STDIN = ''; } }
// a rolling hash of n bytes (Rabin-Karp, mod 1e9+7, base 256): only a window whose rolling hash matches is hashed by sha256
const rkOf = (b) => { let x = 0; for (const c of b) x = (x * 256 + c) % 1000000007; return x; };
if (dir && process.env.SHIM_SECRET_SHA) {
  const h = (v) => crypto.createHash('sha256').update(v).digest('hex');
  const W = process.env.SHIM_SECRET_SHA.split(',').map((e) => { const [s, n, r] = e.split(':'); return { s, n: +n || 0, r: +r || 0 }; }), want = W.map((w) => w.s), hits = [];
  const okIn = String(process.env.SHIM_STDIN_OK || '').split(',').filter(Boolean);
  const P = 1000000007;
  const inside = (v, skip = []) => {
    const b = Buffer.from(String(v));
    for (const w of W) {
      if (!w.n || b.length < w.n || skip.includes(w.s)) continue;
      let pow = 1;
      for (let i = 1; i < w.n; i++) pow = (pow * 256) % P;
      let x = rkOf(b.subarray(0, w.n));
      for (let i = 0; ; i++) {
        if (x === w.r && h(b.subarray(i, i + w.n)) === w.s) return true;
        if (i + w.n >= b.length) break;
        x = ((x - (b[i] * pow) % P + P) % P * 256 + b[i + w.n]) % P;
      }
    }
    return false;
  };
  for (const [k, v] of Object.entries(process.env)) if (k !== 'SHIM_SECRET_SHA' && k !== 'SHIM_STDIN_OK' && (want.includes(h(String(v))) || want.includes(h(String(v).trim())) || inside(v))) hits.push('env:' + k);
  argv.forEach((v, i) => { if (want.includes(h(String(v))) || inside(v)) hits.push('arg:' + i); });
  if (STDIN != null && inside(STDIN, okIn)) hits.push('stdin');
  if (process.env.FLEET_RELAY_PASSWORD != null) hits.push('env:FLEET_RELAY_PASSWORD (set)');
  if (hits.length) { try { fs.appendFileSync(path.join(dir, 'secret-seen.log'), JSON.stringify(hits) + '\n'); } catch {} }
}
let a = argv.slice();
const target = a[0] === '-s' ? a[1] : '';
if (a[0] === '-s') a = a.slice(2);
const out = (s) => process.stdout.write(s);
const say = (s, code = 0) => { out(s); process.exitCode = code; };
// one shell word unquoted as sh reads it: '...' kept whole, \x the character, the rest as it is (am start's address)
const shUnq = (t) => { let o = '', m; const re = /'([^']*)'|\\(.)|([^'\\]+)/gs; while ((m = re.exec(t))) o += m[1] != null ? m[1] : m[2] != null ? m[2] : m[3]; return o; };
const SERIAL = '2G0YC1ZF8B0123', PHONE = '3A281FDH2000PX';
const rd = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const STATE = dir ? path.join(dir, 'shim-state.json') : '', NETF = dir ? path.join(dir, 'net.json') : '';
const st = Object.assign({ tcpip: 0, connected: [] }, rd(STATE, {}));
const net = () => rd(NETF, {});
const save = () => { if (STATE) fs.writeFileSync(STATE, JSON.stringify(st)); };
const MODE = process.env.SHIM_DEVICES || 'one';
const WIFI = process.env.SHIM_WIFI || '192.168.1.23';
const USB = MODE === 'one' ? [SERIAL] : MODE === 'two' ? [SERIAL, '2G0YC1ZF8B9999'] : MODE === 'other' ? ['emulator-5554'] : MODE === 'phone' ? [PHONE] : MODE === 'both' ? [SERIAL, PHONE] : [];
// the phone answers: the one asked by -s, or the phone alone
const onPhone = () => target === PHONE || (!target && MODE === 'phone');
// the device's own storage (a recording), as files in the shim's folder
const devFile = (p) => path.join(dir, 'device', String(p).replace(/^\/+/, '').replace(/[\/]/g, '__'));
const isAddr = (x) => /^[\d.]+:\d+$/.test(x || '');
// an address adb connect reached: device, or offline when the headset left the network or restarted, or unauthorized
// (L5: net.json's ip, a new address Wi-Fi gave the headset: the old one goes offline, adb's mDNS lists the new one when mdns)
const IP = () => net().ip || WIFI;
const netState = (addr) => { if (!st.connected.includes(addr)) return null; const n = net(); return n.down || n.restart || addr.split(':')[0] !== IP() ? 'offline' : process.env.SHIM_WIFI_AUTH === 'unauth' ? 'unauthorized' : 'device'; };
const stateOf = (x) => (isAddr(x) ? netState(x) : USB.includes(x) ? 'device' : MODE === 'unauth' && x === SERIAL ? 'unauthorized' : null);
const DEVTOOLS = +process.env.SHIM_DEVTOOLS || 0;

async function navigate(url) {
  // the browser's first page goes to the address, as Quest Browser opens it in its current tab
  const list = await (await fetch('http://127.0.0.1:' + DEVTOOLS + '/json/list')).json();
  const t = list.find((x) => x.type === 'page');
  if (!t) return;
  await new Promise((ok) => {
    const ws = new WebSocket('ws://127.0.0.1:' + DEVTOOLS + '/devtools/page/' + t.id);
    ws.addEventListener('open', () => ws.send(JSON.stringify({ id: 1, method: 'Page.navigate', params: { url } })));
    ws.addEventListener('message', () => { ws.close(); ok(); });
    ws.addEventListener('error', () => ok());
    setTimeout(ok, 3000);
  });
}

// three shapes of VrApi line seen across system versions, and lines the helper must not choke on
const SHAPES = [
  (n) => 'FPS=72/72,Prd=45ms,Tear=0,Early=0,Stale=' + (n % 3 === 0 ? 1 : 0) + ',Stale2/5/10/max=0/0/0/0,VSnc=1,Lat=-1,Fov=0,CPU4/GPU=4/' + (n % 2 ? 4 : 3) + ',2419/525MHz,OC=FF,TA=0/0/0,SP=N/N/N,Mem=2092MHz,Free=1520MB,PLS=0,Temp=36.' + (n % 10) + 'C/0.0C,TW=2.97ms,App=6.56ms,GD=0.00ms,CPU&GPU=8.93ms,LCnt=1(DR72,LM0),GPU%=0.88,CPU%=0.41(W0.45),DSF=1.00,CFL=15.94/23.27,ICFLp95=21.31',
  (n) => 'FPS=' + (60 + (n % 5)) + ',Prd=38ms,Tear=0,Early=0,Stale=2,VSnc=0,Lat=1,Fov=0,CPU/GPU=3/3,1478/490MHz,OC=FF,TA=0/0/0,SP=N/F/N,Mem=1804MHz,Free=2088MB,PSM=0,PLS=0,Temp=34.0C/0.0C,TW=3.10ms,App=12.10ms,GD=0.00ms',
  (n) => 'FPS=90/90,Prd=30ms,Tear=0,Early=0,Stale=0,CPU4/GPU=2/2,1708/415MHz,Free=1800MB,Temp=33.5C,GPU%=62,LCnt=2(DR90,LM0),NewField=7',
];
const BAD = [
  'VrApi   : FPS=72/72,garbled line without a time',
  'FPS=???,Stale=x',
  'IntentionallyNotAStatsLine',
];
const MP4 = [
  'AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAN2bW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAA+gAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAA',
  'AAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAqB0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAA+gAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAA',
  'AAAAAAAAAAAAAABAAAAAAEAAAAAwAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAPoAAAQAAABAAAAAAIYbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAAAoAAAAKABVxAAAAAAALWhkbHIAAAAAAA',
  'AAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABw21pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAYNzdGJsAAAAv3N0c2QA',
  'AAAAAAAAAQAAAK9hdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAEAAMABIAAAASAAAAAAAAAABFUxhdmM2MC4zMS4xMDIgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAANWF2Y0MBZAAK/+EAGGdkAA',
  'qs2UR7ARAAAAMAEAAAAwCg8SJZYAEABmjr48siwP34+AAAAAAQcGFzcAAAAAEAAAABAAAAFGJ0cnQAAAAAAAAYIAAAGCAAAAAYc3R0cwAAAAAAAAABAAAABQAACAAAAAAUc3RzcwAAAAAAAAABAAAA',
  'AQAAADhjdHRzAAAAAAAAAAUAAAABAAAQAAAAAAEAACgAAAAAAQAAEAAAAAABAAAAAAAAAAEAAAgAAAAAHHN0c2MAAAAAAAAAAQAAAAEAAAAFAAAAAQAAAChzdHN6AAAAAAAAAAAAAAAFAAAC0gAAAA',
  '4AAAAMAAAADAAAAAwAAAAUc3RjbwAAAAAAAAABAAADpgAAAGJ1ZHRhAAAAWm1ldGEAAAAAAAAAIWhkbHIAAAAAAAAAAG1kaXJhcHBsAAAAAAAAAAAAAAAALWlsc3QAAAAlqXRvbwAAAB1kYXRhAAAA',
  'AQAAAABMYXZmNjAuMTYuMTAwAAAACGZyZWUAAAMMbWRhdAAAAq0GBf//qdxF6b3m2Ui3lizYINkj7u94MjY0IC0gY29yZSAxNjQgcjMxMDggMzFlMTlmOSAtIEguMjY0L01QRUctNCBBVkMgY29kZW',
  'MgLSBDb3B5bGVmdCAyMDAzLTIwMjMgLSBodHRwOi8vd3d3LnZpZGVvbGFuLm9yZy94MjY0Lmh0bWwgLSBvcHRpb25zOiBjYWJhYz0xIHJlZj0zIGRlYmxvY2s9MTowOjAgYW5hbHlzZT0weDM6MHgx',
  'MTMgbWU9aGV4IHN1Ym1lPTcgcHN5PTEgcHN5X3JkPTEuMDA6MC4wMCBtaXhlZF9yZWY9MSBtZV9yYW5nZT0xNiBjaHJvbWFfbWU9MSB0cmVsbGlzPTEgOHg4ZGN0PTEgY3FtPTAgZGVhZHpvbmU9Mj',
  'EsMTEgZmFzdF9wc2tpcD0xIGNocm9tYV9xcF9vZmZzZXQ9LTIgdGhyZWFkcz0xIGxvb2thaGVhZF90aHJlYWRzPTEgc2xpY2VkX3RocmVhZHM9MCBucj0wIGRlY2ltYXRlPTEgaW50ZXJsYWNlZD0w',
  'IGJsdXJheV9jb21wYXQ9MCBjb25zdHJhaW5lZF9pbnRyYT0wIGJmcmFtZXM9MyBiX3B5cmFtaWQ9MiBiX2FkYXB0PTEgYl9iaWFzPTAgZGlyZWN0PTEgd2VpZ2h0Yj0xIG9wZW5fZ29wPTAgd2VpZ2',
  'h0cD0yIGtleWludD0yNTAga2V5aW50X21pbj01IHNjZW5lY3V0PTQwIGludHJhX3JlZnJlc2g9MCByY19sb29rYWhlYWQ9NDAgcmM9Y3JmIG1idHJlZT0xIGNyZj0yMy4wIHFjb21wPTAuNjAgcXBt',
  'aW49MCBxcG1heD02OSBxcHN0ZXA9NCBpcF9yYXRpbz0xLjQwIGFxPTE6MS4wMACAAAAAHWWIhAAS//73rd+BNoFa7pXOLSVreQDky2wRNS+BAAAACkGaJGxD//6p06AAAAAIQZ5CeIIfBfUAAAAIAZ',
  '5hdEP/CVgAAAAIAZ5jakP/CVk='].join('');
// a small valid MP4 (64 x 48, grey, 1 s), padded past 10 KB with a free box (still a valid file)
const video = () => { const b = Buffer.from(MP4, 'base64'), f = Buffer.alloc(12288); f.writeUInt32BE(f.length, 0); f.write('free', 4); return Buffer.concat([b, f]); };
const pad = (n) => String(n).padStart(5, ' ');
const line = (t, body, tag = 'VrApi') => (t / 1000).toFixed(3).padStart(15, ' ') + pad(1234) + pad(1290) + ' I ' + tag.padEnd(8, ' ') + ': ' + body + '\n';

// ---------- fleet care, preflight and the system trace (L5, SPEC 38 and 39): one device's answers ----------
// D: the device as it is (its profile, the test's knobs over it): boot (its boot id), noprox (a build without the proximity
// override: no "Virtual proximity state" line, the broadcasts answered and nothing held), proxStuck (prox_close taken but
// nothing held), old (Android 10, a Quest 2's older build: no cmd wifi status, no set_dnd, no set-mode), wifi ({ ssid, rssi,
// mbps, mhz } or 'off'), freeKB, front ('browser', 'shell' or an app's package), browser (Quest Browser's versionName or ''
// when not installed), cam ('granted', 'denied' or 'none': not asked for), guardian (debug.oculus.guardian_pause), noatrace,
// atraceExit (atrace -t's exit code), atraceMaxKB (an atrace -b over it refused at once, exit 1, its words naming SECRET), zen, timeout, saver (their first values), vol, volMax (the media volume and its range's top, 5 of 15 unless said), muted,
// novol (a build that answers neither the volume command nor dumpsys audio). S: what a command changed (saved by save()): zen,
// timeout, saver, vol, muted, cam, prox, proxBoot. An old build has no `cmd media_session`, only `media volume`, and dumpsys
// audio's older "Mute count". The system trace's text, the kgsl sampler's lines and ps come from $SHIM_DIR/systrace.txt, kgsl.txt and ps.txt
// (ps before the capture from ps-before.txt when there is one: the first ps after an atrace -t is the listing after it).
const BOOT0 = '1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed';
const SECRET = 'com.secret.other';   // (an app the owner has: its name must never reach the relay)
async function careReply(a, D, S, save) {
  const c = a.join(' '), boot = D.boot || BOOT0, sh = a[0] === 'shell';
  if (!sh) return false;
  const v = (k) => (S[k] !== undefined ? S[k] : D[k]);
  const done = (t, code = 0) => { say(t, code); return true; };
  if (c === 'shell cat /proc/sys/kernel/random/boot_id') return done(boot + '\n');
  if (c === 'shell dumpsys vrpowermanager') {
    if (D.noprox) return done('VR POWER MANAGER (dumpsys vrpowermanager)\n  mHeadsetMounted=false\n  mSleepTimeoutMs=900000\n');
    const pr = S.proxBoot === boot ? S.prox || 'FAR' : 'FAR';
    return done('VR POWER MANAGER (dumpsys vrpowermanager)\n  mHeadsetMounted=false\n  Virtual proximity state: ' + pr + '\n  mSleepTimeoutMs=900000\n');
  }
  // (plan row OL, the sleep step: sleepBy in care says what lets this headset sleep: open (default: prox_open, an older
  // build), disable (automation_disable alone, its sensor uncovered: a build that ignores prox_open), key (the sleep key
  // alone), never (nothing); asleep until the wake-up key, as dumpsys power says)
  const by = D.sleepBy || 'open', nap = async () => { S.slept = boot; await save(); };
  if (a[1] === 'am' && a[2] === 'broadcast') {
    const act = a[4] || '';
    if (!D.noprox && !D.proxStuck && act === 'com.oculus.vrpowermanager.prox_close') { S.prox = 'CLOSE'; S.proxBoot = boot; await save(); }
    if (!D.noprox && act === 'com.oculus.vrpowermanager.automation_disable') { S.prox = 'DISABLED'; S.proxBoot = boot; await save(); if (by === 'disable') await nap(); }
    // (plan row OL: the sleep step lets the hold go as the headset taken off)
    if (!D.noprox && by !== 'disable' && act === 'com.oculus.vrpowermanager.prox_open') { S.prox = 'OPEN'; S.proxBoot = boot; await save(); if (by === 'open') await nap(); }
    return done('Broadcasting: Intent { act=' + act + ' flg=0x400000 }\nBroadcast completed: result=0\n');
  }
  if (c === 'shell input keyevent KEYCODE_SLEEP') { if (by !== 'never') await nap(); return done(''); }
  if (c === 'shell input keyevent KEYCODE_WAKEUP' && S.slept) { S.slept = ''; await save(); }   // (then answered below as before)
  if (c === 'shell dumpsys power' && S.slept === boot) return done('POWER MANAGER (dumpsys power)\n\nPower Manager State:\n  mWakefulness=Asleep\n  mWakefulnessChanging=false\n\nDisplay Power: state=OFF\n');
  const W = v('wifi') || { ssid: 'BenchNet', rssi: -52, mbps: 1201, mhz: 5180 };   // (EV: S.wifi, a network joined by fleet setup)
  if (c === 'shell cmd wifi status') {
    if (D.old) return done('Unknown command: status\n', 255);
    if (W === 'off') return done('Wifi is disabled\nWifi scanning is only available when wifi is enabled\n');
    return done('Wifi is enabled\nWifi scanning is always available\n==== Primary ClientModeManager instance ====\nWifi is connected to "' + W.ssid + '"\nWifiInfo: SSID: "' + W.ssid +
      '", BSSID: 02:00:00:00:00:00, MAC: 02:00:00:00:00:00, IP: /192.168.1.9, Security type: 2, Supplicant state: COMPLETED, Wi-Fi standard: 6, RSSI: ' + W.rssi +
      ', Link speed: ' + W.mbps + 'Mbps, Tx Link speed: ' + W.mbps + 'Mbps, Frequency: ' + W.mhz + 'MHz, Net ID: 0, Metered hint: false\n');
  }
  if (c.startsWith('shell dumpsys wifi |')) {
    if (W === 'off') return done('Wi-Fi is disabled\n');
    return done('Wi-Fi is enabled\nmWifiInfo SSID: "' + W.ssid + '", BSSID: 02:00:00:00:00:00, MAC: 02:00:00:00:00:00, Supplicant state: COMPLETED, RSSI: ' + W.rssi + ', Link speed: ' + W.mbps + 'Mbps, Frequency: ' + W.mhz + 'MHz, Net ID: 0\n');
  }
  if (c === 'shell df /sdcard' || c === 'shell df /data') {
    const tot = D.totalKB || 110000000, free = D.freeKB == null ? 43300000 : D.freeKB;
    return done('Filesystem       1K-blocks     Used Available Use% Mounted on\n/dev/fuse        ' + tot + ' ' + (tot - free) + ' ' + free + ' ' + Math.round((tot - free) / tot * 100) + '% /storage/emulated\n');
  }
  if (c === 'shell dumpsys activity activities') {
    const f = D.front || 'browser', pkg = f === 'browser' ? 'com.oculus.browser' : f === 'shell' ? 'com.oculus.vrshell' : f;
    const rec = (id, p, act, t) => 'ActivityRecord{' + id + ' u0 ' + p + '/' + act + ' t' + t + '}';
    if (D.old) {
      return done('ACTIVITY MANAGER ACTIVITIES (dumpsys activity activities)\nDisplay #0 (activities from top to bottom):\n\n  Stack #12: type=standard mode=fullscreen\n    * TaskRecord{4a1 #42 A=' + pkg + ' U=0 StackId=12 sz=1}\n      * Hist #0: ' + rec('5b2', pkg, '.Main', 42) +
        '\n          packageName=' + pkg + '\n          visible=true sleeping=false\n  Stack #3: type=standard mode=fullscreen\n    * TaskRecord{6c3 #7 A=' + SECRET + ' U=0 StackId=3 sz=1}\n      * Hist #0: ' + rec('7d4', SECRET, '.Main', 7) +
        '\n          visible=false sleeping=true\n\n  mResumedActivity: ' + rec('5b2', pkg, '.Main', 42) + '\n  mFocusedActivity: ' + rec('5b2', pkg, '.Main', 42) + '\n');
    }
    return done('ACTIVITY MANAGER ACTIVITIES (dumpsys activity activities)\nDisplay #0 (activities from top to bottom):\n' +
      '  * Task{a1b2c3 #42 type=standard A=10060:' + pkg + ' U=0 visible=true visibleRequested=true mode=fullscreen translucent=false sz=1}\n    * Hist  #0: ' + rec('d4e5f6', pkg, '.PanelActivity', 42) + '\n' +
      (pkg !== 'com.oculus.vrshell' ? '  * Task{0f0f0f #2 type=home A=1000:com.oculus.vrshell U=0 visible=true visibleRequested=true mode=fullscreen translucent=true sz=1}\n    * Hist  #0: ' + rec('abcdef', 'com.oculus.vrshell', '.MainActivity', 2) + '\n' : '') +
      '  * Task{111111 #7 type=standard A=10150:' + SECRET + ' U=0 visible=false visibleRequested=false mode=fullscreen translucent=false sz=1}\n    * Hist  #0: ' + rec('222222', SECRET, '.Main', 7) + '\n' +
      '  ResumedActivity: ' + rec('d4e5f6', pkg, '.PanelActivity', 42) + '\n');
  }
  const KEYS = { 'global zen_mode': 'zen', 'system screen_off_timeout': 'timeout', 'global low_power': 'saver' };
  if (a[1] === 'settings' && (a[2] === 'get' || a[2] === 'put') && KEYS[a[3] + ' ' + a[4]]) {
    const k = KEYS[a[3] + ' ' + a[4]];
    if (a[2] === 'get') { const x = v(k); return done((x == null ? 'null' : String(x)) + '\n'); }
    S[k] = /^\d+$/.test(a[5] || '') ? +a[5] : a[5]; await save(); return done('');
  }
  if (c === 'shell cmd notification set_dnd on' || c === 'shell cmd notification set_dnd off') { if (D.old) return done('Unknown command: set_dnd\n', 255); S.zen = a[4] === 'on' ? 1 : 0; await save(); return done(''); }
  // the media volume (stream 3): `cmd media_session volume` (an old build: `media volume` only) and dumpsys audio's block
  if ((a[1] === 'cmd' && a[2] === 'media_session' && a[3] === 'volume') || (a[1] === 'media' && a[2] === 'volume')) {
    if (D.novol || (D.old && a[1] === 'cmd')) return a[1] === 'cmd' ? done("cmd: Can't find service: media_session\n", 255) : done('/system/bin/sh: media: inaccessible or not found\n', 127);
    const mx = D.volMax || 15, i = a.indexOf('--set');
    if (i > 0 && /^\d+$/.test(a[i + 1] || '')) { S.vol = +a[i + 1]; if (S.vol > 0) S.muted = false; await save(); return done('[V] will set volume to index=' + S.vol + '\n[V] Connecting to AudioService\n'); }
    if (a.includes('--get')) return done('[V] will get volume\n[V] Connecting to AudioService\n[V] volume is ' + (v('muted') ? 0 : v('vol') ?? 5) + ' in range [0..' + mx + ']\n');
    return done('usage: media volume [options]\n', 1);
  }
  if (c.startsWith('shell dumpsys audio |')) {
    if (D.novol) return done('', 1);
    const mx = D.volMax || 15, x = v('vol') ?? 5, mu = !!v('muted');
    return done('- STREAM_MUSIC:\n' + (D.old ? '   Mute count: ' + (mu ? 1 : 0) : '   Muted: ' + mu + '\n   Muted Internally: false') + '\n   Min: 0\n   Max: ' + mx + '\n   streamVolume:' + (mu ? 0 : x) +
      '\n   Current: 2 (speaker): ' + x + ', 4000000 (usb_headset): 3, 40000000 (default): 9\n   Devices: speaker\n--\n- STREAM_ALARM:\n   Muted: false\n   Min: 1\n   Max: 7\n   streamVolume:6\n');
  }
  if (c === 'shell cmd power set-mode 0') { if (D.old) return done('Unknown command: set-mode\n', 255); S.saver = 0; await save(); return done(''); }
  if (c === 'shell dumpsys package com.oculus.browser') {
    if (D.browser === '') return done('Unable to find package: com.oculus.browser\n');
    const cam = v('cam') || 'granted';
    return done('Packages:\n  Package [com.oculus.browser] (3f1a2b):\n    userId=10060\n    versionCode=392001065 minSdk=29 targetSdk=32\n    versionName=' + (D.browser || '39.2.0.10.65') +
      '\n    flags=[ SYSTEM HAS_CODE ALLOW_CLEAR_USER_DATA ]\n    requested permissions:\n      android.permission.INTERNET\n' + (cam === 'none' ? '' : '      android.permission.CAMERA\n      horizonos.permission.HEADSET_CAMERA\n') +
      '    User 0: ceDataInode=1234 installed=true hidden=false\n      runtime permissions:\n        android.permission.RECORD_AUDIO: granted=true, flags=[ USER_SET ]\n' +
      (cam === 'none' ? '' : '        android.permission.CAMERA: granted=' + (cam === 'granted') + ', flags=[ USER_SET ]\n        horizonos.permission.HEADSET_CAMERA: granted=' + (cam === 'granted') + ', flags=[ ]\n'));
  }
  if (a[1] === 'pm' && a[2] === 'grant' && a[3] === 'com.oculus.browser') {
    if (/CAMERA$/.test(a[4] || '')) { S.cam = 'granted'; await save(); }
    return done('');
  }
  if (c === 'shell getprop debug.oculus.guardian_pause') return done((D.guardian || '') + '\n');
  // the system trace
  if (c === 'shell atrace --list_categories') {
    if (D.noatrace) return done('/system/bin/sh: atrace: inaccessible or not found\n', 127);
    return done('         gfx - Graphics\n       input - Input\n        view - View System\n          wm - Window Manager\n          am - Activity Manager\n       sched - CPU Scheduling\n         irq - IRQ Events\n        freq - CPU Frequency\n        idle - CPU Idle\n        disk - Disk I/O\n     thermal - Thermal event\n  memreclaim - Kernel Memory Reclaim\n  binder_driver - Binder Kernel driver\n');
  }
  const file = (n) => { try { return fs.readFileSync(path.join(dir, n), 'utf8'); } catch { return ''; } };
  if (a[1] === 'atrace' && a[2] === '-t') {
    fs.appendFileSync(path.join(dir, 'atrace.log'), JSON.stringify(a.slice(1)) + '\n');
    fs.writeFileSync(path.join(dir, 'ps.phase'), 'after');
    // (atraceMaxKB: a buffer the headset will not give, refused at once with nothing traced, its words naming an app's package)
    if (D.atraceMaxKB && a[4] === '-b' && +a[5] > D.atraceMaxKB) { process.stderr.write('atrace: error setting buffer_size_kb for ' + SECRET + ': Cannot allocate memory\n'); return done('', 1); }
    await new Promise((r) => setTimeout(r, Math.min(2, +a[3] || 1) * 1000));
    return done(file('systrace.txt') || 'capturing trace... done\nTRACE:\n', D.atraceExit || 0);   // (atraceExit: an atrace that ends with an error)
  }
  if (c === 'shell atrace --async_stop > /dev/null 2>&1') { fs.appendFileSync(path.join(dir, 'atrace.log'), JSON.stringify(['atrace', '--async_stop']) + '\n'); return done(''); }
  if (c === 'shell ls /sys/class/kgsl/kgsl-3d0') return done('available_frequencies\ndevfreq\ngpu_busy_percentage\ngpubusy\ngpuclk\nmax_gpuclk\nthermal_pwrlevel\n');
  if (c.startsWith('shell for p in /sys/devices/system/cpu/cpufreq/policy*')) return done('policy0 0 1 2 3 / 2016000 1785600\npolicy4 4 5 6 7 / 2841600 2016000\n');
  if (sh && /kgsl-3d0/.test(c) && /while/.test(c)) {
    fs.appendFileSync(path.join(dir, 'sampler.log'), c + '\n');
    await new Promise((r) => setTimeout(r, 200));
    return done(file('kgsl.txt'));
  }
  if (c === 'shell ps -A -T -o USER,PID,PPID,TID,NAME,CMD') {
    const after = file('ps.phase') === 'after';
    fs.writeFileSync(path.join(dir, 'ps.phase'), 'before');
    fs.appendFileSync(path.join(dir, 'ps.log'), (after ? 'after' : 'before') + '\n');
    return done(after ? file('ps.txt') : file('ps-before.txt') || file('ps.txt'));
  }
  return false;
}

// ---------- SHIM_DEVICES=fleet: four headsets at once (L3, tools/bench/adb/fleet.mjs) ----------
// Two Quest 3 and two Quest 2, each with its own Wi-Fi address, battery and DevTools (SHIM_DEVTOOLS_MAP: {"<serial>": port},
// each a stand-in for that headset's Quest Browser). On the cable only those $SHIM_DIR/fleet-net.json's `cable` names; q2b
// offers Wireless debugging (pairing at pairPort with `code`, then a TLS port, wdPort, that adb's mDNS lists). The test's
// knobs in fleet-net.json: cable, down (off the network), restart (wireless adb off), asleep, wdPort, pairPort, code. The
// shim's own state in fleet-state.json: tcpip ports, the paired ones, the connected addresses, the woken. Each capture
// (metacam's TAKE_SCREENSHOT or screencap) takes 1.5 s and is written to fleet-shots.jsonl with its start and end.
const FLEET = [
  { hw: '2G0YC1ZF8B0123', model: 'Quest_3', product: 'eureka', ip: '192.168.1.31', bat: { level: 87, status: 2, ac: true, usb: false, temp: 312 }, metacam: true,
    care: { boot: 'aaaaaaaa-0000-4000-8000-000000000031', heat: [41.5, 39.0, 33.1, 30.2, 28.4], wifi: { ssid: 'BenchNet', rssi: -52, mbps: 1201, mhz: 5180 }, freeKB: 43300000, front: 'browser', zen: 0, vol: 5, timeout: 14400000, saver: 0, browser: '39.2.0.10.65', cam: 'granted', guardian: '0' } },
  { hw: '2G0YC1ZF8B0456', model: 'Quest_3', product: 'eureka', ip: '192.168.1.32', bat: { level: 64, status: 3, ac: false, usb: false, temp: 330 }, metacam: true,
    care: { boot: 'aaaaaaaa-0000-4000-8000-000000000032', heat: [52.5, 50.0, 34.0, 33.0, 31.5], status: 2, wifi: { ssid: 'BenchNet', rssi: -61, mbps: 866, mhz: 5500 }, freeKB: 12600000, front: 'browser', zen: 1, vol: 1, timeout: 15000, saver: 1, browser: '39.2.0.10.65', cam: 'denied', guardian: '1' } },
  { hw: '1WMHH81A2B0001', model: 'Quest_2', product: 'hollywood', ip: '192.168.1.33', bat: { level: 41, status: 3, ac: false, usb: false, temp: 305 }, metacam: false,
    care: { boot: 'aaaaaaaa-0000-4000-8000-000000000033', heat: [38.0, null, 30.5, null], noprox: true, old: true, wifi: { ssid: 'Guest', rssi: -74, mbps: 433, mhz: 5745 }, freeKB: 1572864, front: 'shell', zen: 1, vol: 15, timeout: 3600000, saver: 0, browser: '39.2.0.10.65', cam: 'none', guardian: '' } },
  { hw: '1WMHH81A2B0002', model: 'Quest_2', product: 'hollywood', ip: '192.168.1.34', bat: { level: 15, status: 3, ac: false, usb: false, temp: 340 }, metacam: true, wd: true,
    care: { boot: 'aaaaaaaa-0000-4000-8000-000000000034', heat: [40.0, 37.5, 34.0, 31.0], wifi: { ssid: 'BenchNet', rssi: -58, mbps: 866, mhz: 5180 }, freeKB: 20971520, front: SECRET, zen: 1, vol: 6, muted: true, timeout: 14400000, saver: 0, browser: '38.1.0.7.52', cam: 'granted', guardian: '' } },
];
// a device's dumpsys thermalservice: its status and temperatures (cpu, gpu, battery, skin, and a Quest 3's surface estimate;
// null or missing: not listed), under both headings as Android prints them, the cached ones as the current ones. (The Quest 3s
// name their sensors as q3u's real report of 18 December 2026 did, shim/thermal-q3.mjs: then the skin type is a board sensor)
const thermalLines = (h) => (h && h[4] != null ? [[0, 'cpu-1-0-0'], [1, 'gpuss-0'], [2, 'battery'], [3, 'soc-usr'], [3, 'surf-virt-usr']] : [[0, 'cpu-0-0-usr'], [1, 'gpuss-0-usr'], [2, 'battery'], [3, 'skin-therm']]).map(([t, n], i) => (h && h[i] != null ? '\tTemperature{mValue=' + h[i] + ', mType=' + t + ', mName=' + n + ', mStatus=0}\n' : '')).join('');
const thermalText = (status, h) => 'IsStatusOverride: false\nThermal Status: ' + (status || 0) + '\nCached temperatures:\n' + thermalLines(h) + 'HAL Ready: true\nCurrent temperatures from HAL:\n' + thermalLines(h);
const PNG1 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
async function fleetMain() {
  const SF = path.join(dir, 'fleet-state.json'), NF = path.join(dir, 'fleet-net.json');
  const fresh = () => Object.assign({ tcpip: {}, paired: [], connected: [], woken: [], care: {} }, rd(SF, {}));
  const fs0 = fresh();
  // (several shims run at once, as fleet.mjs asks each headset in parallel: a change of state is made under a lock, on the
  // state read again, and written whole by a rename, so no reader sees half a file and no change is lost; adb's own server
  // keeps one list)
  const fsave = () => { const t = SF + '.' + process.pid; fs.writeFileSync(t, JSON.stringify(fs0)); fs.renameSync(t, SF); };
  const locked = async (f) => {
    const L = SF + '.lock';
    let fd = null;
    for (let i = 0; i < 300 && fd === null; i++) { try { fd = fs.openSync(L, 'wx'); } catch (e) { if (e.code !== 'EEXIST') throw e; await new Promise((r) => setTimeout(r, 10)); } }
    try { Object.assign(fs0, fresh()); return f(); } finally { if (fd !== null) { fs.closeSync(fd); fs.unlinkSync(L); } }
  };
  const knobs = () => Object.assign({ cable: [], down: [], restart: [], asleep: [], unauth: [], nowifi: [], wdPort: 37123, pairPort: 41234, code: '482913' }, rd(NF, {}));
  let N = knobs();
  const MAP = (() => { try { return JSON.parse(process.env.SHIM_DEVTOOLS_MAP || '{}'); } catch { return {}; } })();
  const byIp = (addr) => FLEET.find((d) => d.ip === String(addr || '').split(':')[0]);
  // an address adb connect reached: device; offline when the headset left the network, restarted, or the port is no longer one it listens on
  const addrState = (addr) => {
    if (!fs0.connected.includes(addr)) return null;
    const d = byIp(addr), port = +addr.split(':')[1];
    if (!d || N.down.includes(d.hw) || N.restart.includes(d.hw)) return 'offline';
    return port === fs0.tcpip[d.hw] || (d.wd && port === N.wdPort && fs0.paired.includes(d.hw)) ? 'device' : 'offline';
  };
  const devOf = (x) => (isAddr(x) ? byIp(x) : FLEET.find((d) => d.hw === x && N.cable.includes(d.hw)));
  const stOf = (x) => (isAddr(x) ? addrState(x) : N.cable.includes(x) && FLEET.some((d) => d.hw === x) ? ((N.unauth || []).includes(x) ? 'unauthorized' : 'device') : null);
  const entry = (sr, d, how) => sr + '\tdevice ' + (how === 'usb' ? 'usb:1-' + (FLEET.indexOf(d) + 1) + ' ' : '') + 'product:' + d.product + ' model:' + d.model + ' device:' + d.product + ' transport_id:' + (FLEET.indexOf(d) + (how === 'usb' ? 3 : 11)) + '\n';
  const c = a.join(' ');
  if (a[0] === 'devices') {
    let s = 'List of devices attached\n';
    for (const d of FLEET) if (N.cable.includes(d.hw)) s += (N.unauth || []).includes(d.hw) ? d.hw + '\tunauthorized usb:1-' + (FLEET.indexOf(d) + 1) + ' transport_id:' + (FLEET.indexOf(d) + 3) + '\n' : entry(d.hw, d, 'usb');
    for (const addr of fs0.connected) { const x = addrState(addr), d = byIp(addr); s += x === 'device' ? entry(addr, d, 'net') : addr + '\t' + x + ' transport_id:20\n'; }
    return say(s + '\n');
  }
  if (a[0] === 'connect') return locked(() => {
    const addr = String(a[1] || ''), d = byIp(addr), port = +addr.split(':')[1];
    if (!d || N.down.includes(d.hw)) return say("failed to connect to '" + addr + "': No route to host\n", 1);
    if (N.restart.includes(d.hw)) return say("failed to connect to '" + addr + "': Connection refused\n", 1);
    const tls = d.wd && port === N.wdPort;
    if (!(port === fs0.tcpip[d.hw] || tls)) return say("failed to connect to '" + addr + "': Connection refused\n", 1);
    if (tls && !fs0.paired.includes(d.hw)) return say('failed to authenticate to ' + addr + '\n', 1);
    if (addrState(addr) === 'device') return say('already connected to ' + addr + '\n');
    if (!fs0.connected.includes(addr)) fs0.connected.push(addr);
    fsave();
    return say('connected to ' + addr + '\n');
  });
  if (a[0] === 'disconnect') return locked(() => {
    const addr = a[1];
    if (addr && !fs0.connected.includes(addr)) return say("error: no such device '" + addr + "'\n", 1);
    fs0.connected = addr ? fs0.connected.filter((x) => x !== addr) : []; fsave();
    return say('disconnected ' + (addr || 'everything') + '\n');
  });
  if (a[0] === 'pair') return locked(() => {
    const hp = String(a[1] || ''), d = byIp(hp);
    if (!d || !d.wd || N.down.includes(d.hw)) return say('Failed: Unable to start pairing client.\n', 1);
    if (+hp.split(':')[1] !== N.pairPort || a[2] !== N.code) return say('Failed: Wrong password or connection was dropped.\n', 1);
    if (!fs0.paired.includes(d.hw)) fs0.paired.push(d.hw);
    fsave();
    return say('Successfully paired to ' + hp + ' [guid=adb-' + d.hw + '-AbCdEf]\n');
  });
  if (c === 'mdns services') {
    let s = 'List of discovered mdns services\n';
    for (const d of FLEET) if (d.wd && !N.down.includes(d.hw) && !N.restart.includes(d.hw)) s += 'adb-' + d.hw + '-AbCdEf\t_adb-tls-connect._tcp\t' + d.ip + ':' + N.wdPort + '\nadb-' + d.hw + '-AbCdEf\t_adb-tls-pairing._tcp\t' + d.ip + ':' + N.pairPort + '\n';
    return say(s);
  }
  if (!target) {
    const n = FLEET.filter((d) => N.cable.includes(d.hw)).length + fs0.connected.filter((x) => addrState(x) === 'device').length;
    if (n !== 1) { process.stderr.write(n ? 'error: more than one device/emulator\n' : 'error: no devices/emulators found\n'); process.exitCode = 1; return; }
  }
  const x = target ? stOf(target) : 'device';
  if (x !== 'device') { process.stderr.write(x ? 'error: device ' + x + '\n' : "error: device '" + target + "' not found\n"); process.exitCode = 1; return; }
  const d = target ? devOf(target) : FLEET.find((e) => N.cable.includes(e.hw)) || byIp(fs0.connected.find((y) => addrState(y) === 'device'));
  const port = +MAP[d.hw] || 0;
  if (a[0] === 'get-state') return say('device\n');
  if (a[0] === 'tcpip') {
    if (isAddr(target)) return say('error: tcpip needs the device on the cable here\n', 1);
    return locked(() => { fs0.tcpip[d.hw] = +a[1]; fsave(); return say('restarting in TCP mode port: ' + a[1] + '\n'); });
  }
  if (c === 'shell getprop ro.serialno') return say(d.hw + '\n');
  if (c === 'shell ip -f inet addr show wlan0') return say('35: wlan0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500\n    inet ' + d.ip + '/24 brd 192.168.1.255 scope global wlan0\n');
  if (c === 'shell ip route') return say('192.168.1.0/24 dev wlan0 proto kernel scope link src ' + d.ip + '\n');
  if (c === 'shell cat /proc/net/unix') return say('Num       RefCount Protocol Flags    Type St Inode Path\n0000000000000000: 00000002 00000000 00010000 0001 01 51235 @chrome_devtools_remote\n');
  if (a[0] === 'forward') {
    if (a[1] === '--remove' || a[1] === '--remove-all') return say('');
    if (a[2] === 'localabstract:chrome_devtools_remote' && port) return say(port + '\n');
    return say('error: cannot bind listener: cannot connect to the socket\n', 1);
  }
  const nav = async (url) => {
    // (this headset's page, through its DevTools stand-in)
    const list = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
    const t = list.find((y) => y.type === 'page');
    if (!t) return;
    await new Promise((ok) => {
      const ws = new WebSocket('ws://127.0.0.1:' + port + '/devtools/page/' + t.id);
      ws.addEventListener('open', () => ws.send(JSON.stringify({ id: 1, method: 'Page.navigate', params: { url } })));
      ws.addEventListener('message', () => { ws.close(); ok(); });
      ws.addEventListener('error', () => ok());
      setTimeout(ok, 3000);
    });
  };
  if (c === 'shell am force-stop com.oculus.browser') { await nav('about:blank'); return say(''); }
  // (EV: fleet setup's by-hand Wi-Fi step opens the headset's Wi-Fi settings; fleet mirror reads the screen's size)
  if (c === 'shell am start -a android.settings.WIFI_SETTINGS') return say('Starting: Intent { act=android.settings.WIFI_SETTINGS }\n');
  // (EV review: fleet-net.json's wmsize[<serial>] answers another size, as a headset that reports one eye's)
  if (c === 'shell wm size') return say('Physical size: ' + ((N.wmsize || {})[d.hw] || (d.model === 'Quest_2' ? '3664x1920' : '4128x2208')) + '\n');
  // (EV, SPEC 42.3: adb -s X shell -T, its command line on stdin: cmd wifi connect-network '<ssid>' <security> ['<password>'],
  // sh-unquoted. The network joined goes into the headset's care state as its Wi-Fi (the name only: the password is never kept,
  // logged or said). An Android 10 build (old) has no such command; nowifi: refused, as a SecurityException)
  if (a[0] === 'shell' && a[1] === '-T' && a.length === 2) {
    const input = STDIN || '';
    const unq = (t) => { const o = []; const re = /'((?:[^']|'\\'')*)'|(\S+)/g; let m; while ((m = re.exec(t))) o.push(m[1] != null ? m[1].split("'\\''").join("'") : m[2]); return o; };
    for (const ln of input.split('\n')) {
      const w = unq(ln.trim());
      if (!w.length || w[0] === 'exit') continue;
      if (w[0] !== 'cmd' || w[1] !== 'wifi' || w[2] !== 'connect-network') return say('/system/bin/sh: ' + w[0] + ': not understood here\n', 127);
      const D = Object.assign({}, d.care, (N.care || {})[d.hw] || {});
      if (D.old) return say('Unknown command: connect-network\n', 255);
      if (N.nowifi.includes(d.hw)) return say("Exception occurred while executing 'connect-network':\njava.lang.SecurityException: WifiService: Neither user 2000 nor current process has android.permission.NETWORK_SETTINGS.\n", 255);
      if (!['open', 'owe', 'wpa2', 'wpa3'].includes(w[4]) || (w[4] !== 'open' && w[4] !== 'owe' && !(w[5] && w[5].length >= 8))) return say('Invalid argument\n', 255);
      // (EV review: fleet-net.json's wifipw, the sha256 of the venue's password (never the password itself in a file): another
      // is taken as a real headset takes it, and never joins)
      if (N.wifipw && w[4] !== 'open' && crypto.createHash('sha256').update(String(w[5])).digest('hex') !== N.wifipw) return say('Connection initiated \n');
      await locked(() => { fs0.care = fs0.care || {}; fs0.care[d.hw] = Object.assign(fs0.care[d.hw] || {}, { wifi: { ssid: w[3], rssi: -48, mbps: 866, mhz: 5180 } }); fsave(); });
      return say('Connection initiated \n');
    }
    return say('');
  }
  if (a[0] === 'shell' && a[1] === 'am' && a[2] === 'start') {
    // (EV review: fleet-net.json's nostart[<serial>]: Quest Browser does not take the address)
    if ((N.nostart || []).includes(d.hw)) return say('Error: Activity not started, unable to resolve Intent { act=android.intent.action.VIEW }\n');   // (am's own way: exit 0)
    // (EV look, hold-lock hold-12: fleet-net.json's slowstart[<serial>]: am start answers after 6 s, so a test can stop fleet open in between)
    if ((N.slowstart || []).includes(d.hw)) await new Promise((r) => setTimeout(r, 6000));
    // (EV look, sec-12: the address sh-unquoted as the headset's shell reads it, so ' and $ in it arrive as they are)
    const url = shUnq(String(a[a.indexOf('-d') + 1] || ''));
    await nav(url);
    return say('Starting: Intent { act=android.intent.action.VIEW dat=' + url.split('#')[0] + '... pkg=' + a[a.length - 1] + ' }\n');
  }
  {
    // (L5: each headset's fleet care, preflight and system trace; its settings in fleet-state.json's care, its knobs in
    // fleet-net.json's care[<serial>])
    const D = Object.assign({}, d.care, (N.care || {})[d.hw] || {}), S = (fs0.care || {})[d.hw] || {};
    const saveS = () => locked(() => { fs0.care = fs0.care || {}; fs0.care[d.hw] = S; fsave(); });
    if (await careReply(a, D, S, saveS)) return;
    if (c === 'shell dumpsys thermalservice') return say(thermalText(D.status, D.heat));
  }
  if (a[0] === 'shell' && a[1] === 'am' && a[2] === 'broadcast') return say('Broadcasting: Intent { act=' + a[4] + ' flg=0x400000 }\nBroadcast completed: result=0\n');
  if (a[0] === 'shell' && a[1] === 'dumpsys' && a[2] === 'battery') {
    const b = d.bat;
    return say('Current Battery Service state:\n  AC powered: ' + b.ac + '\n  USB powered: ' + b.usb + '\n  Wireless powered: false\n  status: ' + b.status + '\n  health: 2\n  present: true\n  level: ' + b.level + '\n  scale: 100\n  temperature: ' + b.temp + '\n');
  }
  if (a[0] === 'shell' && a[1] === 'dumpsys' && a[2] === 'power') {
    const asleep = N.asleep.includes(d.hw) && !fs0.woken.includes(d.hw);
    return say('Power Manager State:\n  mWakefulness=' + (asleep ? 'Asleep' : 'Awake') + '\n\nDisplay Power: state=' + (asleep ? 'OFF' : 'ON') + '\n');
  }
  if (a[0] === 'shell' && a[1] === 'dumpsys' && a[2] === 'thermalservice') return say('Thermal Status: 0\n');
  if (a[0] === 'shell' && a[1] === 'input' && a[2] === 'keyevent' && a[3] === 'KEYCODE_WAKEUP') return locked(() => { if (!fs0.woken.includes(d.hw)) fs0.woken.push(d.hw); fsave(); return say(''); });
  if (a[0] === 'shell' && (a[1] === 'input' || (a[1] === 'wm' && a[2] === 'dismiss-keyguard'))) return say('');
  const shot = async (how) => {
    const t0 = Date.now();
    await new Promise((r) => setTimeout(r, 1500));
    fs.appendFileSync(path.join(dir, 'fleet-shots.jsonl'), JSON.stringify({ hw: d.hw, how, t0, t1: Date.now() }) + '\n');
  };
  const SHOTD = path.join(dir, 'fleet-device', d.hw);
  if (a[0] === 'shell' && a[1] === 'am' && a[2] === 'startservice') {
    const act = a[a.indexOf('-a') + 1];
    if (act === 'TAKE_SCREENSHOT' && d.metacam) {
      await shot('metacam');
      fs.mkdirSync(SHOTD, { recursive: true });
      fs.writeFileSync(path.join(SHOTD, 'com.oculus.vrshell-' + Date.now() + '.png'), Buffer.from(PNG1, 'base64'));
      return say('Starting service: Intent { act=' + act + ' cmp=com.oculus.metacam/.capture.CaptureService }\n');
    }
    return say('Error: Not found; no service started.\n');
  }
  if (a[0] === 'shell' && a[1] === 'ls' && a[a.length - 1] === '/sdcard/Oculus/Screenshots') {
    const fl = fs.existsSync(SHOTD) ? fs.readdirSync(SHOTD).sort().reverse() : [];
    if (fl.length) return say(fl.join('\n') + '\n');
    process.stderr.write('ls: /sdcard/Oculus/Screenshots: No such file or directory\n'); process.exitCode = 1; return;
  }
  if (a[0] === 'exec-out' && a[1] === 'cat') {
    const f = path.join(SHOTD, path.basename(String(a[2])));
    if (!fs.existsSync(f)) { process.stderr.write(a[2] + ': No such file or directory\n'); process.exitCode = 1; return; }
    process.stdout.write(fs.readFileSync(f));
    return;
  }
  if (a[0] === 'exec-out' && a[1] === 'screencap') { await shot('screencap'); process.stdout.write(Buffer.from(PNG1, 'base64')); return; }
  if (a[0] === 'logcat') {
    // (one line a second while the headset answers at this address)
    const sec = +process.env.SHIM_LOG_SEC || 120, t0 = Date.now();
    let n = 0;
    for (let k = 3; k >= 1; k--) out(line(Date.now() - k * 1000, SHAPES[n % 3](n++)));
    await new Promise((done) => {
      const iv = setInterval(() => {
        Object.assign(fs0, fresh()); N = knobs();
        out(line(Date.now(), SHAPES[n % 3](n++)));
        if (Date.now() - t0 > sec * 1000) { clearInterval(iv); done(); }
        if (target && stOf(target) !== 'device') { clearInterval(iv); process.exitCode = 1; done(); }
      }, 1000);
    });
    return;
  }
  say('shim adb: not understood: ' + c + '\n', 1);
}

async function main() {
  if (MODE === 'fleet') return fleetMain();
  const c = a.join(' ');
  if (target && a[0] !== 'devices') {
    const x = stateOf(target);
    if (x !== 'device') { process.stderr.write(x ? 'error: device ' + x + '\n' : "error: device '" + target + "' not found\n"); process.exitCode = 1; return; }
  }
  if (a[0] === 'get-state') return say('device\n');
  if (a[0] === 'connect') {
    const addr = String(a[1] || ''), [ip, port] = addr.split(':'), n = net();
    if (WIFI === 'none' || ip !== IP() || n.down) return say("failed to connect to '" + addr + "': No route to host\n", 1);
    if (n.restart || st.tcpip !== +port) return say("failed to connect to '" + addr + "': Connection refused\n", 1);
    if (st.connected.includes(addr)) return say('already connected to ' + addr + '\n');
    st.connected.push(addr); save();
    return say('connected to ' + addr + '\n');
  }
  if (a[0] === 'disconnect') {
    const addr = a[1];
    if (addr && !st.connected.includes(addr)) return say("error: no such device '" + addr + "'\n", 1);
    st.connected = addr ? st.connected.filter((x) => x !== addr) : []; save();
    return say('disconnected ' + (addr || 'everything') + '\n');
  }
  if (a[0] === 'tcpip') {
    if (!target || isAddr(target)) return say('error: tcpip needs the device on the cable here\n', 1);
    st.tcpip = +a[1]; save();
    return say('restarting in TCP mode port: ' + a[1] + '\n');
  }
  if (a[0] === 'usb') {
    st.tcpip = 0; st.connected = st.connected.filter((x) => x !== target); save();
    return say('restarting in USB mode\n');
  }
  if (c === 'shell getprop ro.serialno') return say((target && !isAddr(target) ? target : process.env.SHIM_WIFI_SERIAL || SERIAL) + '\n');
  if (c === 'shell ip -f inet addr show wlan0') {
    return say('35: wlan0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc mq state UP group default qlen 3000\n' +
      (WIFI === 'none' ? '' : '    inet ' + IP() + '/24 brd 192.168.1.255 scope global wlan0\n       valid_lft forever preferred_lft forever\n'));
  }
  if (c === 'shell ip route') return say(WIFI === 'none' ? '' : '192.168.1.0/24 dev wlan0 proto kernel scope link src ' + IP() + '\n');
  if (c === 'mdns services') {
    const n = net();
    return say('List of discovered mdns services\n' + (n.mdns && st.tcpip && !n.down && !n.restart ? 'adb-' + SERIAL + '\t_adb._tcp\t' + IP() + ':' + st.tcpip + '\n' : ''));
  }
  {
    // (L5: fleet care, preflight and the system trace; the knobs in net.json's care, what a command changed in shim-state.json)
    const D = Object.assign({}, net().care || {}), S = st.care || (st.care = {});
    if (!onPhone() && await careReply(a, D, S, () => save())) return;
  }
  if (c === 'shell getprop dhcp.wlan0.ipaddress') return say('\n');
  if (a[0] === 'devices') {
    const m = MODE;
    let s = 'List of devices attached\n';
    const q = (sr, st) => sr + '\t' + st + ' usb:1-1 product:eureka model:Quest_3 device:eureka transport_id:3\n';
    if (m === 'one') s += q(SERIAL, 'device');
    if (m === 'two') s += q(SERIAL, 'device') + q('2G0YC1ZF8B9999', 'device');
    if (m === 'both') s += q(SERIAL, 'device');
    if (m === 'phone' || m === 'both') s += PHONE + '\tdevice usb:1-2 product:shiba model:Pixel_8 device:shiba transport_id:4\n';
    if (m === 'unauth') s += SERIAL + '\tunauthorized usb:1-1 transport_id:3\n';
    if (m === 'other') s += 'emulator-5554\tdevice product:sdk_gphone64 model:sdk_gphone64_x86_64 device:emu64x transport_id:1\n';
    for (const addr of st.connected) {
      const x = netState(addr);
      s += x === 'device' ? q(addr, 'device').replace('usb:1-1 ', '').replace('transport_id:3', 'transport_id:7') : addr + '\t' + x + ' transport_id:7\n';
    }
    return say(s + '\n');
  }
  if (c === 'shell cat /proc/net/unix') {
    return say('Num       RefCount Protocol Flags    Type St Inode Path\n' +
      '0000000000000000: 00000002 00000000 00010000 0001 01 51234 @webview_devtools_remote_4321\n' +
      '0000000000000000: 00000002 00000000 00010000 0001 01 51235 @chrome_devtools_remote\n' +
      '0000000000000000: 00000003 00000000 00000000 0001 03 51236 /dev/socket/logdw\n');
  }
  if (a[0] === 'forward') {
    if (a[1] === '--remove' || a[1] === '--remove-all') return say('');
    if (a[2] === 'localabstract:chrome_devtools_remote') return say(DEVTOOLS + '\n');
    return say('error: cannot bind listener: cannot connect to the socket\n', 1);
  }
  if (a[0] === 'shell' && a[1] === 'am' && a[2] === 'start') {
    const i = a.indexOf('-d');
    const url = shUnq(String(a[i + 1] || ''));
    await navigate(url);
    return say('Starting: Intent { act=android.intent.action.VIEW dat=' + url.split('#')[0] + '... pkg=' + a[a.length - 1] + ' }\n');
  }
  if (a[0] === 'shell' && a[1] === 'am' && a[2] === 'broadcast') return say('Broadcasting: Intent { act=' + a[4] + ' flg=0x400000 }\nBroadcast completed: result=0\n');
  if (a[0] === 'shell' && a[1] === 'am' && a[2] === 'startservice') {
    const act = a[a.indexOf('-a') + 1], m = process.env.SHIM_METACAM || '';
    if (m === 'file' && act === 'STOP_CAPTURE') { fs.mkdirSync(path.join(dir, 'device'), { recursive: true }); fs.writeFileSync(devFile('/sdcard/Oculus/VideoShots/com.oculus.vrshell-' + Date.now() + '.mp4'), video()); }
    if (/CAPTURE$/.test(act) && (m === 'ok' || m === 'file' || (m === 'nostop' && act === 'START_CAPTURE'))) return say('Starting service: Intent { act=' + act + ' cmp=com.oculus.metacam/.capture.CaptureService }\n');
    return say('Error: Not found; no service started.\n');
  }
  if (a[0] === 'shell' && a[1] === 'ls' && a[a.length - 1] === '/sdcard/Oculus/VideoShots') {
    // (the capture folder as device/ holds it, newest first)
    const pre = 'sdcard__Oculus__VideoShots__', d = path.join(dir, 'device');
    const fl = fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.startsWith(pre)).map((f) => [f.slice(pre.length), fs.statSync(path.join(d, f)).mtimeMs]) : [];
    if (fl.length) return say(fl.sort((x, y) => y[1] - x[1]).map((x) => x[0]).join('\n') + '\n');
  }
  if (a[0] === 'shell' && a[1] === 'ls') { process.stderr.write('ls: ' + a[a.length - 1] + ': No such file or directory\n'); process.exitCode = 1; return; }
  if (a[0] === 'shell' && a[1] === 'dumpsys' && a[2] === 'battery') {
    const b = Object.assign(process.env.SHIM_BATTERY === 'low' ? { level: 15, status: 3, ac: false, usb: true, temp: 352 } : { level: 87, status: 2, ac: true, usb: false, temp: 312 }, net().battery || {});
    return say('Current Battery Service state:\n  AC powered: ' + b.ac + '\n  USB powered: ' + b.usb + '\n  Wireless powered: false\n  Max charging current: 3000000\n' +
      '  status: ' + b.status + '\n  health: 2\n  present: true\n  level: ' + b.level + '\n  scale: 100\n  voltage: 4120\n  temperature: ' + b.temp + '\n  technology: Li-ion\n');
  }
  if (a[0] === 'shell' && a[1] === 'dumpsys' && a[2] === 'thermalservice') {
    const t = net().thermal == null ? 1 : net().thermal;
    return say('IsStatusOverride: false\nThermalEventListeners:\n\tcallbacks: 2\nThermalStatusListeners:\n\tcallbacks: 1\nThermal Status: ' + t + '\n' +
      // (the cached CPU an old 87 C, as q3u's most likely was on 18 December: read, it would show; the current section wins)
      'Cached temperatures:\n\tTemperature{mValue=87.0, mType=0, mName=cpu-0, mStatus=0}\n\tTemperature{mValue=33.1, mType=2, mName=battery, mStatus=0}\nHAL Ready: true\n' +
      'Current temperatures from HAL:\n\tTemperature{mValue=36.4, mType=0, mName=cpu-0, mStatus=0}\n\tTemperature{mValue=33.1, mType=2, mName=battery, mStatus=0}\n' +
      // (a Quest 3's surface estimate, by its real name: what the helper reads as the headset's heat)
      '\tTemperature{mValue=31.2, mType=3, mName=surf-virt-usr, mStatus=0}\n');
  }
  if (a[0] === 'shell' && a[1] === 'dumpsys' && a[2] === 'power') {
    const asleep = !!net().asleep && !st.woken;
    return say('POWER MANAGER (dumpsys power)\n\nPower Manager State:\n  mDirty=0x0\n  mWakefulness=' + (asleep ? 'Asleep' : 'Awake') + '\n  mWakefulnessChanging=false\n  mIsPowered=true\n' +
      '  mStayOn=false\n\nDisplay Power: state=' + (asleep ? 'OFF' : 'ON') + '\n');
  }
  if (a[0] === 'shell' && a[1] === 'input' && a[2] === 'keyevent' && a[3] === 'KEYCODE_WAKEUP') { st.woken = true; save(); return say(''); }
  if (a[0] === 'shell' && a[1] === 'wm' && a[2] === 'dismiss-keyguard') return say('');
  if (a[0] === 'shell' && a[1] === 'screenrecord') {
    // (screenrecord --time-limit <sec> <path>: the recording takes its seconds, at most 5 here)
    const f = a[a.length - 1], sec = +a[a.indexOf('--time-limit') + 1] || 3, how = process.env.SHIM_RECORD || 'ok';
    if (onPhone()) return say('screenrecord: not on this test phone\n', 1);
    await new Promise((r) => setTimeout(r, Math.min(5, sec) * 1000));
    if (how === 'none') { process.stderr.write('ERROR: unable to create video encoder (-38)\n'); process.exitCode = 1; return; }
    fs.mkdirSync(path.join(dir, 'device'), { recursive: true });
    fs.writeFileSync(devFile(f), how === 'empty' ? Buffer.alloc(0) : video());
    return say('');
  }
  if (a[0] === 'exec-out' && a[1] === 'cat') {
    const f = devFile(a[2]);
    if (!fs.existsSync(f)) { process.stderr.write(a[2] + ': No such file or directory\n'); process.exitCode = 1; return; }
    process.stdout.write(fs.readFileSync(f));
    return;
  }
  if (a[0] === 'pull') {
    // (adb pull <remote> <local>: the file copied to this computer, a line of what it did)
    const f = devFile(a[1]);
    if (!fs.existsSync(f)) { process.stderr.write("adb: error: failed to stat remote object '" + a[1] + "': No such file or directory\n"); process.exitCode = 1; return; }
    fs.copyFileSync(f, a[2]);
    return say(a[1] + ': 1 file pulled, 0 skipped. (' + fs.statSync(f).size + ' bytes in 0.010s)\n');
  }
  if (a[0] === 'shell' && a[1] === 'rm') {
    const f = devFile(a[a.length - 1]);
    if (!fs.existsSync(f)) return say('rm: ' + a[a.length - 1] + ': No such file or directory\n', 1);
    fs.rmSync(f);
    return say('');
  }
  if (a[0] === 'exec-out' && a[1] === 'screencap') {
    // (a phone's pictures go through DevTools only: a screencap there is an error, so a call to it fails the round)
    if (onPhone()) { process.stderr.write('shim adb: screencap on the phone is not allowed\n'); process.exitCode = 1; return; }
    // a 1x1 PNG
    process.stdout.write(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'));
    return;
  }
  if (a[0] === 'logcat') {
    // the buffer first (the five seconds before), then one line a second, with odd lines among them
    const sec = +process.env.SHIM_LOG_SEC || 120;
    if (onPhone()) { await new Promise((r) => setTimeout(r, Math.min(sec, 10) * 1000)); return; }   // (a phone: no VrApi)
    let n = 0;
    const skew = +process.env.SHIM_SKEW_MS || 0;
    const now = Date.now() + skew;
    for (let k = 5; k >= 1; k--) out(line(now - k * 1000, SHAPES[n % 3](n++)));
    out('--------- beginning of main\n');
    const t0 = Date.now();
    await new Promise((done) => {
      const iv = setInterval(() => {
        const t = Date.now() + skew;
        out(line(t, SHAPES[n % 3](n)));
        if (n % 4 === 0) out(BAD[(n / 4) % BAD.length] + '\n');
        if (n % 5 === 0) out(line(t, 'FPS=abc,Stale=nope'));          // a stats line with no number: unreadable
        if (n % 6 === 0) out(line(t, 'Some other VrApi message: layer 3 submitted'));
        if (n % 7 === 0) out(line(t, 'FPS=72/72', 'OtherTag'));       // another tag: not ours
        n++;
        if (t - skew - t0 > sec * 1000) { clearInterval(iv); done(); }
        if (target && stateOf(target) !== 'device') { clearInterval(iv); process.exitCode = 1; done(); }
      }, 1000);
    });
    return;
  }
  if (a[0] === 'shell' && a[1] === 'input') return say('');
  say('shim adb: not understood: ' + c + '\n', 1);
}
main().catch((e) => { process.stderr.write('shim adb: ' + e.message + '\n'); process.exitCode = 1; });
