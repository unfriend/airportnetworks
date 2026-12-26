// Declared arguments for the tools (plan row MR, row 3; the review's tools-6): each tool says once which flags it takes,
// with their types, and this parses them over node:util's parseArgs. An unknown flag, a flag without its value (at the
// end, before another flag, or empty as --x=), a value given to a flag that takes none, a value that is no number for a
// number, or an argument where the tool takes none prints one line and the usage, and exits 2. --help (and -h) prints the
// usage from the same declaration and exits 0, unless the tool declares help itself (tools/collab.mjs prints its rounds).
//   import { args } from './lib/args.mjs';
//   const { values: V, positionals } = args({
//     tool: 'tools/paste.mjs',                      // the name in the one line
//     usage: 'node tools/paste.mjs [--check] [file ...]',   // one or more lines
//     about: 'what it does, in a line or two',      // optional
//     flags: {
//       check: { type: 'boolean', help: 'exits 1 when one is out of step' },
//       root: { type: 'string', value: '<dir>', help: 'another copy of the app' },
//       j: { type: 'number', short: 'j', value: '<k>', default: 1, help: 'k at a time' },
//       every: { type: 'number', over: 0 },              // a number over nought; least: 1 takes 1 too. Else refused in the one line
//       design: { type: 'boolean', hidden: true },  // taken, never listed (the tool says why itself)
//     },
//     positionals: '<file> ...',                    // or false (the default): no positional arguments
//   });
// Types: boolean, string, number (a string turned into a number; not a number: refused). A flag given twice keeps the
// last, as parseArgs does; with multiple: true (a string's) its value is the list of them all, empty when none was given.
// A number may be below nought: --tilt -60. separate: true on a flag refuses its --flag=value form, for a flag a tool also
// reads by itself as the argument after it (a story's build.mjs finds the app's folder by --root before it can parse
// anything: --root=/x was taken here and then left unread, the build going on with the folder it was in). Exit codes: 0 for
// --help, 2 for a usage error; the tool keeps its own for everything else (1: a check failed). The text is written synchronously before the exit, so a pipe (| wc -l) gets every line.
// Node built-ins only; tools that copy a tool alone into a temporary tree copy this file with it (tools/docs/test-rules.mjs,
// the smoke test's release round).
import fs from 'node:fs';
import { parseArgs } from 'node:util';

// write the whole text to stdout or stderr before going on (a pipe that is full answers EAGAIN: try again)
export function say(text, fd = 1) {
  const b = Buffer.from(text.endsWith('\n') ? text : text + '\n');
  for (let at = 0; at < b.length;) {
    try { at += fs.writeSync(fd, b, at, b.length - at); } catch (e) { if (e.code !== 'EAGAIN') throw e; }
  }
}
export const flagName = (k, f) => (f.short && f.short === k ? '-' + k : '--' + k);
// a flag without its value, its value shown as it is written (--shots needs a value: --shots <dir>)
const needs = (name, f) => `${name} needs a value${f && f.value ? `: ${name} ${f.value}` : ''}`;
// the usage: its lines, then the flags, each with its value and its help
export function usageOf(spec) {
  const F = Object.entries(spec.flags || {}).filter(([, f]) => !f.hidden);
  const name = ([k, f]) => `${flagName(k, f)}${f.short && f.short !== k ? `, -${f.short}` : ''}${f.type !== 'boolean' ? ' ' + (f.value || '<value>') : ''}`;
  const w = Math.max(0, ...F.map(e => name(e).length));
  const L = [].concat(spec.usage || `node ${spec.tool}`).map((l, i) => (i ? '       ' : 'usage: ') + l);
  if (spec.about) L.push(...[].concat(spec.about));
  if (F.length) { L.push('flags:'); for (const e of F) L.push(`  ${name(e).padEnd(w)}  ${e[1].help || ''}`.trimEnd()); }
  return L.join('\n');
}
// the one line for a parseArgs error, in the tool's own words
function lineOf(e, spec) {
  const m = /'(-[^' ,]+)(?:, (--[^' ]+))?/.exec(e.message || ''), flag = m ? m[1] : '', F = spec.flags || {};
  const key = flag.replace(/^--?/, ''), f = F[key] || Object.values(F).find(x => x.short === key);
  if (e.code === 'ERR_PARSE_ARGS_UNKNOWN_OPTION') return `unknown flag ${flag}`;
  if (e.code === 'ERR_PARSE_ARGS_UNEXPECTED_POSITIONAL') return `${(/'([^']*)'/.exec(e.message) || [])[1] || 'an argument'}: this tool takes no such argument`;
  if (e.code === 'ERR_PARSE_ARGS_INVALID_OPTION_VALUE') {
    if (/does not take an argument/.test(e.message)) return `${flag} takes no value`;
    return needs(flag, f);
  }
  return String(e.message || e).split('\n')[0];
}
// parse; on a usage error throws { usage: true, line } when spec.throw is set (the tests), else prints and exits 2
export function args(spec, argv = process.argv.slice(2)) {
  const F = spec.flags || {}, own = Object.prototype.hasOwnProperty.call(F, 'help');
  const options = {};
  for (const [k, f] of Object.entries(F)) options[k] = Object.assign({ type: f.type === 'boolean' ? 'boolean' : 'string' }, f.short ? { short: f.short } : {}, f.multiple ? { multiple: true } : {});
  if (!own) options.help = { type: 'boolean', short: 'h' };
  const refuse = line => {
    if (spec.throw) throw Object.assign(new Error(line), { usage: true, line });
    say(`${spec.tool}: ${line}\n${usageOf(spec)}`);
    process.exit(2);
  };
  // (a number below nought after its flag: parseArgs would take -60 for flags of its own)
  const below = argv.reduce((L, a) => { const f = /^--([^=]+)$/.exec(L.length ? L[L.length - 1] : ''); if (f && F[f[1]] && F[f[1]].type === 'number' && !F[f[1]].separate && /^-\.?\d/.test(a)) L[L.length - 1] += '=' + a; else L.push(a); return L; }, []);
  let r;
  try { r = parseArgs({ args: below, options, strict: true, allowPositionals: !!spec.positionals, tokens: true }); }
  catch (e) { if (!/^ERR_PARSE_ARGS_/.test(e.code || '')) throw e; return refuse(lineOf(e, spec)); }
  const values = {};
  for (const [k, f] of Object.entries(F)) {
    let v = r.values[k];
    if (f.multiple) { v = v || []; if (v.includes('')) return refuse(needs(flagName(k, f), f)); values[k] = v; continue; }
    if (v === '' && f.type !== 'boolean') return refuse(needs(flagName(k, f), f));
    if (v !== undefined && f.type === 'number') { const n = Number(v); if (!Number.isFinite(n)) return refuse(`${flagName(k, f)} needs a number, not ${v}`); if (f.over !== undefined && n <= f.over) return refuse(`${flagName(k, f)} needs a number over ${f.over}, not ${v}`); if (f.least !== undefined && n < f.least) return refuse(`${flagName(k, f)} needs ${f.least} or more, not ${v}`); v = n; }
    values[k] = v !== undefined ? v : 'default' in f ? f.default : f.type === 'boolean' ? false : undefined;
  }
  for (const t of r.tokens) if (t.kind === 'option' && t.inlineValue && F[t.name] && F[t.name].separate)
    return refuse(`${t.rawName}=${t.value}: give its value as the argument after it, ${t.rawName} ${t.value} (the tool reads it only there)`);
  if (!own && r.values.help) {
    if (spec.throw) return { values, positionals: r.positionals, help: true };
    say(usageOf(spec));
    process.exit(0);
  }
  return { values, positionals: r.positionals };
}
