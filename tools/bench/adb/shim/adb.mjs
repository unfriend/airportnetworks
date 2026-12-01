#!/usr/bin/env node
// A stand-in for adb, for tools/bench/adb/test.mjs only: no headset, no Android. It answers the commands the helper
// sends, as a Quest 3 answers them as far as known, and writes each command line to $SHIM_DIR/adb.log.
//   SHIM_DIR       folder for adb.log (required)
//   SHIM_DEVICES   one (default) | none | two | unauth | other | wifi (no cable: only what adb connect reached) | phone (a
//                  Pixel 8 alone: Chrome's DevTools socket, no VrApi lines, dumpsys battery, thermalservice and power,
//                  screencap an error) | both (a Quest and that phone)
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
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const dir = process.env.SHIM_DIR || '';
if (dir) { try { fs.appendFileSync(path.join(dir, 'adb.log'), JSON.stringify(argv) + '\n'); } catch {} }
let a = argv.slice();
const target = a[0] === '-s' ? a[1] : '';
if (a[0] === '-s') a = a.slice(2);
const out = (s) => process.stdout.write(s);
const say = (s, code = 0) => { out(s); process.exitCode = code; };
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
const netState = (addr) => { if (!st.connected.includes(addr)) return null; const n = net(); return n.down || n.restart ? 'offline' : process.env.SHIM_WIFI_AUTH === 'unauth' ? 'unauthorized' : 'device'; };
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

async function main() {
  const c = a.join(' ');
  if (target && a[0] !== 'devices') {
    const x = stateOf(target);
    if (x !== 'device') { process.stderr.write(x ? 'error: device ' + x + '\n' : "error: device '" + target + "' not found\n"); process.exitCode = 1; return; }
  }
  if (a[0] === 'get-state') return say('device\n');
  if (a[0] === 'connect') {
    const addr = String(a[1] || ''), [ip, port] = addr.split(':'), n = net();
    if (WIFI === 'none' || ip !== WIFI || n.down) return say("failed to connect to '" + addr + "': No route to host\n", 1);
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
      (WIFI === 'none' ? '' : '    inet ' + WIFI + '/24 brd 192.168.1.255 scope global wlan0\n       valid_lft forever preferred_lft forever\n'));
  }
  if (c === 'shell ip route') return say(WIFI === 'none' ? '' : '192.168.1.0/24 dev wlan0 proto kernel scope link src ' + WIFI + '\n');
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
    const url = String(a[i + 1] || '').replace(/^'|'$/g, '');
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
      'Cached temperatures:\n\tTemperature{mValue=36.4, mType=0, mName=cpu-0, mStatus=0}\n\tTemperature{mValue=33.1, mType=2, mName=battery, mStatus=0}\nHAL Ready: true\n');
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
