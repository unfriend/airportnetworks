// The big plain tables of src/sets/ out of the program and into a data file (src/SPEC.md, section 7, "The program is written slim"): build.mjs calls
// move() for each file of its TABLES, and the story reads what it writes with FORMS.table (src/sets/forms.js), first unpacked in the loader's Worker.
//   move(text, name)  text: a file that is `const NAME = {..};`, two levels of plain numbers, strings and lists. Gives { program, raw, moved, tables }:
//     program  the same object, but each entry (of the first level, or of the second) that takes over MOVE characters is a getter that asks
//              FORMS.table for it, so whoever reads NAME.a.b notices nothing. The small ones stay as they are and can be read at any time;
//              the others only once the files are in: in a set's build, not where the set is made (SETS.x = function (K) {..})
//     raw      the data file before gzip, in the format of tools/forms/pack.mjs (D3F1) with one more thing in its head, tables: { 'a.b': its value },
//              where a list of numbers is { $: [offset, how many, type] } and a list of such lists { $: all of them, n: how long each is }
// Every number is kept exactly, to the last bit: whole numbers in the smallest type that holds all of a list (u8, u16, s16, s32), a list
// with any other as 64-bit floats. A number that would not come back so (-0, NaN) is refused. The proof, number by number through the
// story's own loader: node packages/dive3/src/test-places.mjs tables.
import vm from 'vm';
export const MOVE = 400;   // (characters as it stands in the source)
export const TYPE = { u8: Uint8Array, u16: Uint16Array, s16: Int16Array, s32: Int32Array, f64: Float64Array };
const nums = a => Array.isArray(a) && a.length > 0 && a.every(x => typeof x === 'number'), lists = a => Array.isArray(a) && a.length > 0 && a.every(x => Array.isArray(x) && x.every(y => typeof y === 'number'));

// the object the file declares, and its name
export function valueOf(text) {
  const m = /^(?:export )?const (\w+) = \{/m.exec(text); if (!m) throw new Error('tables: no `const NAME = {` at the start of a line');
  const box = {}; vm.runInNewContext(`${text.replace(/^export (?=const )/gm, '')}\nthis.out = ${m[1]};`, box); return { name: m[1], value: structuredClone(box.out) };
}
export function move(text, file) {
  const { name, value } = valueOf(text), tables = {}, parts = []; let off = 0;
  const odd = (v, at) => { if (typeof v === 'number' && (!Number.isFinite(v) || Object.is(v, -0))) throw new Error(`tables: ${at} is ${Object.is(v, -0) ? '-0' : v}, which would not come back as it is`); if (v && typeof v === 'object') for (const k in v) odd(v[k], `${at}.${k}`); }; odd(value, name);
  const put = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), o = off, pad = (4 - b.length % 4) % 4; parts.push(b, Buffer.alloc(pad)); off += b.length + pad; return o; };
  const ref = a => {
    let lo = 0, hi = 0; for (const x of a) { if (x < lo) lo = x; if (x > hi) hi = x; }
    const t = !a.every(Number.isInteger) ? 'f64' : lo >= 0 && hi < 256 ? 'u8' : lo >= 0 && hi < 65536 ? 'u16' : lo >= -32768 && hi < 32768 ? 's16' : lo >= -(2 ** 31) && hi < 2 ** 31 ? 's32' : 'f64';
    return [put(TYPE[t].from(a)), a.length, t];
  };
  const code = (v, at) => (nums(v) && v.length > 3 ? { $: ref(v) } : lists(v) ? { $: ref(v.flat()), n: ref(v.map(x => x.length)) } : Array.isArray(v) ? v.map(x => code(x, at))
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => { if (k === '$') throw new Error(`tables: ${at} has an entry named $`); return [k, code(x, at)]; })) : v);
  const long = v => v && typeof v === 'object' && JSON.stringify(v).length > MOVE, moved = [];
  const get = (k, path) => { tables[path] = 0; moved.push(path); return `get ${k}() { return FORMS.table('${path}'); }`; }, word = k => { if (!/^[A-Za-z_]\w*$/.test(k)) throw new Error(`tables: the entry ${k} is no plain name`); return k; };
  const plain = v => v && typeof v === 'object' && !Array.isArray(v), at = p => p.split('.').slice(1).reduce((o, k) => o[k], value);
  const body = Object.keys(value).map(k => { const v = value[k], p = `${file}.${word(k)}`; return !long(v) ? `${k}: ${JSON.stringify(v)}` : plain(v) ? `${k}: { ${Object.keys(v).map(q => (long(v[q]) ? get(word(q), `${p}.${q}`) : `${word(q)}: ${JSON.stringify(v[q])}`)).join(', ')} }` : get(k, p); });
  for (const p of moved) tables[p] = code(at(p), p);
  const j = Buffer.from(JSON.stringify({ hash: '', stats: {}, meshes: {}, crowds: {}, maps: {}, anchors: {}, tables }), 'utf8'), h = Buffer.alloc(8); h.write('D3F1', 0, 'latin1'); h.writeUInt32LE(j.length, 4);
  return { name, value, moved, tables, program: `const ${name} = {\n${body.join(',\n')},\n};\n`, raw: Buffer.concat([h, j, Buffer.alloc((4 - (8 + j.length) % 4) % 4), ...parts]) };
}
