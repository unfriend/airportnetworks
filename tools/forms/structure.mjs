// What a structure file holds, before one draws it: its title, its chains (those alike together), its ligands, its size, and how many
// chains the whole assembly has.   node tools/forms/structure.mjs 2DN1 | 2DN1-assembly1 | <a .cif file> | <its address> [more]
// (a name of the Protein Data Bank is fetched as a script would, models.mjs, fetched: once, outside the repository)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetched, readCIF } from './models.mjs';

// a value of the file's header: on the item's own line, on the next one, or between two lines that begin with ;
const word = (T, name) => { const i = T.findIndex(l => l.startsWith(name + ' ') || l.trim() === name); if (i < 0) return ''; const r = T[i].slice(name.length).trim(), n = T[i + 1] || ''; if (r) return r.replace(/^(['"])(.*)\1$/, '$2'); if (!n.startsWith(';')) return n.trim().replace(/^(['"])(.*)\1$/, '$2'); const o = [n.slice(1)]; for (let k = i + 2; k < T.length && !T[k].startsWith(';'); k++) o.push(T[k]); return o.join(' ').trim(); };
const box = (a, L) => ['x', 'y', 'z'].map(k => { let lo = 1e9, hi = -1e9; for (const i of L) { lo = Math.min(lo, a[k][i]); hi = Math.max(hi, a[k][i]); } return Math.round(hi - lo); }).join(' x ');
export function structure(file) {
  const T = fs.readFileSync(file, 'latin1').split('\n'), a = readCIF(file), chains = new Map(), small = new Map(), out = [`${path.basename(file)}: ${word(T, '_struct.title') || 'no title'}`];
  for (let i = 0; i < a.n; i++) { const M = a.het[i] ? small : chains, k = a.het[i] ? a.res[i] : a.chain[i]; if (!M.has(k)) M.set(k, []); M.get(k).push(i); }
  // (chains with the same residues one after the other are one kind)
  const kinds = new Map(); for (const [c, L] of chains) { const R = []; let was = null; for (const i of L) { const s = a.seq[i]; if (s !== was) { R.push(a.res[i]); was = s; } } const k = R.join(' '); if (!kinds.has(k)) kinds.set(k, { n: R.length, of: [], L }); kinds.get(k).of.push(c); }
  out.push(`  ${a.n} atoms (no hydrogen, no water), ${box(a, [...Array(a.n).keys()])} Angstrom, ${chains.size} chain${chains.size === 1 ? '' : 's'}`);
  for (const q of [...kinds.values()].slice(0, 24)) out.push(`  chain${q.of.length > 1 ? 's' : ' '} ${q.of.length > 12 ? q.of.slice(0, 12).join(' ') + ` and ${q.of.length - 12} more` : q.of.join(' ')}: ${q.n} residues, ${q.L.length} atoms, ${box(a, q.L)} Angstrom${q.of.length > 1 ? ' each' : ''}`);
  if (kinds.size > 24) out.push(`  and ${kinds.size - 24} more kinds of chain`);
  for (const [r, L] of small) { const one = new Map(); for (const i of L) { const k = a.chain[i] + ' ' + a.seq[i]; one.set(k, (one.get(k) || []).concat(i)); } const f = [...one.values()][0], C = [...new Set(L.map(i => a.chain[i]))]; out.push(`  ligand ${r}: ${one.size}, ${f.length} atom${f.length === 1 ? '' : 's'} each${f.length > 1 ? ', ' + box(a, f) + ' Angstrom' : ''}, in chain${C.length > 1 ? 's' : ''} ${C.slice(0, 12).join(' ')}${C.length > 12 ? ' ...' : ''}`); }
  const i = T.findIndex(l => l.startsWith('_pdbx_struct_assembly.')), said = []; if (i > 0) { const cols = []; let j = i; if (T[i - 1].trim() === 'loop_') { for (; T[j].startsWith('_'); j++) cols.push(T[j].trim().split('.')[1]); for (; j < T.length && !T[j].startsWith('#'); j++) { const f = T[j].match(/'[^']*'|"[^"]*"|\S+/g) || []; if (f.length === cols.length) said.push([f[cols.indexOf('id')], f[cols.indexOf('oligomeric_count')]]); } } else said.push([word(T, '_pdbx_struct_assembly.id'), word(T, '_pdbx_struct_assembly.oligomeric_count')]); }
  if (said.length) out.push(`  the whole as it is found (-assembly<n>.cif): ${said.slice(0, 6).map(([n, c]) => `${n}: ${c} chain${c === '1' ? '' : 's'}`).join(', ')}${said.some(s => +s[1] > 12) ? '. That is a shell or a fibre: take the plain .cif and pick the chains you want' : ''}`);
  return out.join('\n');
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const L = process.argv.slice(2); if (!L.length || L[0].startsWith('-')) { console.log('node tools/forms/structure.mjs 2DN1 | 2DN1-assembly1 | <a .cif file> | <its address> [more]'); process.exitCode = 2; }
  else for (const w of L) try { console.log(structure(fs.existsSync(w) ? w : fetched(/^https?:/.test(w) ? w : `https://files.rcsb.org/download/${w.replace(/\.cif$/i, '').replace(/^\w{4}/, x => x.toUpperCase())}.cif`))); } catch (e) { console.log(`${w}: ${e.message.split('\n')[0]}`); process.exitCode = 1; }
}
