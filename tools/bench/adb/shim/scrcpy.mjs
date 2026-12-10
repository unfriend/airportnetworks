#!/usr/bin/env node
// A stand-in for scrcpy (tools/bench/adb/test.mjs, fleet mirror and the console's Mirror; EV, SPEC 42.6): --version names
// SHIM_SCRCPY_VERSION (default 4.0); otherwise its arguments and the ADB it was given go to $SHIM_DIR/scrcpy.log, one JSON line
// a start, and it stays up for SHIM_SCRCPY_MS (default 3000) as a window would, or ends at once with SHIM_SCRCPY_FAIL's words;
// SHIM_SCRCPY_TEXTURE (WxH): its first frame's line, as scrcpy logs it (INFO: Texture: WxH)
import fs from 'node:fs';
import path from 'node:path';
const a = process.argv.slice(2);
if (a.includes('--version')) { console.log('scrcpy ' + (process.env.SHIM_SCRCPY_VERSION || '4.0') + ' <https://github.com/Genymobile/scrcpy>'); process.exit(0); }
const dir = process.env.SHIM_DIR || '.';
fs.appendFileSync(path.join(dir, 'scrcpy.log'), JSON.stringify({ args: a, ADB: process.env.ADB || null, at: Date.now() }) + '\n');
if (process.env.SHIM_SCRCPY_FAIL) { console.error('ERROR: ' + process.env.SHIM_SCRCPY_FAIL); process.exit(1); }
if (process.env.SHIM_SCRCPY_TEXTURE) console.log('INFO: Texture: ' + process.env.SHIM_SCRCPY_TEXTURE);
setTimeout(() => process.exit(0), +(process.env.SHIM_SCRCPY_MS || 3000));
