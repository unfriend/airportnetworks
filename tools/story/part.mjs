// A tool run as a part of another run (all.mjs): its words kept, and never believed for its exit code alone.
//   const r = await part(file, args, { cwd, ends, quiet, most, grace })     { ok, code, t: seconds, text, why }
// ok: it exited 0 and its words end as they do when its work is done (ends, a pattern of its last line). why, when not ok and its
// own words do not say it: it said nothing at all, it stopped short of its last line, or it was stopped here. Stopped is a part that has
// said nothing for `quiet` seconds (a tool at work says how far it is every five, and the longest silence there is, a story
// that will not load, ends by itself after 240) or that has run for `most`. It is asked to end first: Playwright then closes
// its browser; after `grace` seconds it is ended, and its browser with it, whose pipe has closed.
import { spawn } from 'node:child_process';

export const PROGRESS = /^ {2}\w+ \d+ of \d+/;
export const part = (file, args = [], { cwd, ends = /\S/, quiet = 300, most = 7200, grace = 20 } = {}) => new Promise(done => {
  const t0 = Date.now(), p = spawn(process.execPath, [file, ...args], { cwd, stdio: ['ignore', 'pipe', 'pipe'] }), s = t => Math.round((Date.now() - t) / 1000);
  let text = '', heard = t0, why = '', last = null, over = false;
  for (const o of [p.stdout, p.stderr]) o.on('data', d => { text += d; heard = Date.now(); });
  const stop = w => { why = w; p.kill('SIGTERM'); last = setTimeout(() => p.kill('SIGKILL'), 1000 * grace); };
  const clock = setInterval(() => { if (why) return; if (s(heard) >= quiet) stop(`it said nothing for ${quiet} s: stopped`); else if (s(t0) >= most) stop(`not done after ${most} s: stopped`); }, 500);
  const end = code => {
    if (over) return; over = true; clearInterval(clock); clearTimeout(last); for (const o of [p.stdout, p.stderr]) o.destroy();
    const L = text.split('\n').map(l => l.trimEnd()).filter(l => l.trim() && !PROGRESS.test(l));
    if (!why && code === 0 && !L.length) why = 'it said nothing, and exited 0';
    else if (!why && code === 0 && !ends.test(L[L.length - 1])) why = `it stopped short of its last line, and exited 0: ${L[L.length - 1].trim().slice(0, 120)}`;
    done({ ok: code === 0 && !why, code, t: (Date.now() - t0) / 1000, text, why, lines: L });
  };
  p.on('error', e => { text += e.message + '\n'; end(1); }); p.on('close', c => end(c === null ? 1 : c));
  // (a process of its own that outlived it may hold its output open: two seconds, no more)
  p.on('exit', c => setTimeout(() => end(c === null ? 1 : c), 2000).unref());
});
