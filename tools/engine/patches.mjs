// What a story's files look for by its words in a text, a shader's above all: every .replace(..), .indexOf(..), .split(..) of
// a file, read as statements (slim.mjs's tokens), never as lines, so a chain that goes on over ten lines, a text in a name, a
// search inside a helper are all seen. A shared maker's text is changed by some sets for a thing of their own; a line
// reworded in tools/engine/e1_head.js would leave such a set as it was made, and nobody told: tools/engine/test-extend.mjs
// looks each of these up in the makers' texts (tools/engine/SPEC.md, "The film layer").
//   patches(source) -> [{ how, find, line, shader, half, kind }]
//     how: 'replace', 'indexOf' ..;  find: the string or the regular expression looked for (null: worked out as the program
//     runs, `raw` its words);  line: its line in the source (from 1)
//     shader: whether it is looked for in a material's shader or in one of the light's own texts (FX.code.mesh; else in a text of the story's own);  half: 'vertex',
//     'fragment', or '' for both;  kind: the maker it came from (FX.solid -> 'solid'), '' where the statement does not say
//   words(source) -> [{ text, line, of }]   the story's own texts, each string and template: of, the finds its replacement stands in for
import vm from 'vm';
import { tokens } from './slim.mjs';
const FIND = new Set(['replace', 'replaceAll', 'split', 'indexOf', 'lastIndexOf', 'search', 'match', 'matchAll', 'includes']);
const CLOSES = new Set([')', ']', '}']), OPENS = new Set(['(', '[', '{']);
const value = t => vm.runInNewContext('(' + t.v + ')');
const isText = t => t.k === 'str' || t.k === 'tpl';

function reader(source) {
  const T = tokens(source).filter(t => t.k !== 'c');
  const sign = (i, v) => !!T[i] && T[i].k === 'p' && T[i].v === v, id = (i, v) => !!T[i] && T[i].k === 'id' && (v === undefined || T[i].v === v);
  // where the bracket that i closes was opened; where the expression that begins at i ends (its , or ; or the bracket round it)
  const opened = i => { for (let d = 0; i > 0; i--) if (T[i].k === 'p') { if (CLOSES.has(T[i].v)) d++; else if (OPENS.has(T[i].v) && --d === 0) break; } return i; };
  const ends = i => { for (let d = 0; i < T.length; i++) if (T[i].k === 'p') { if (OPENS.has(T[i].v)) d++; else if (CLOSES.has(T[i].v)) { if (!d--) break; } else if (!d && (T[i].v === ',' || T[i].v === ';')) break; } return i; };
  const said = (i, j) => T.slice(i, j).map(t => t.v).join(' ');
  // the nth value handed over in a call whose first begins at i: [from, to], or null
  const handed = (i, n) => { for (; n > 0; n--) { i = ends(i); if (!sign(i, ',')) return null; i++; } return sign(i, ')') ? null : [i, ends(i)]; };
  // what a name last became before `at`: [from, to, where], or null (name = .., never name.x = ..)
  const became = (name, at) => { for (let q = at; q >= 0; q--) if (id(q, name) && sign(q + 1, '=') && !sign(q - 1, '.')) return [q + 2, ends(q + 2), q]; return null; };
  // the texts looked for at [i, j): one written there, a name of one, or a helper's own parameter, and then what each of its callers hands over
  function finds([i, j], at, deep = 0) {
    const t = T[i], lost = [{ find: null, raw: said(i, j), at: i }];
    if (j - i !== 1) return lost;
    if (t.k === 're' || t.k === 'str' || (t.k === 'tpl' && t.last && t.v.startsWith('`'))) return [{ find: value(t), raw: t.v, at: i }];
    if (t.k !== 'id' || deep > 3) return lost;
    const b = became(t.v, at); if (b && b[1] - b[0] === 1 && T[b[0]].k !== 'num') return finds(b, b[2], deep + 1);
    for (let q = at; q > 2; q--) {
      if (!sign(q, '=>') || !sign(q - 1, ')')) continue;
      const o = opened(q - 1), n = said(o + 1, q - 1).split(' , ').findIndex(p => p.split(' ')[0] === t.v); if (n < 0 || !sign(o - 1, '=')) continue;
      const calls = []; for (let z = 0; z < T.length; z++) if (id(z, T[o - 2].v) && sign(z + 1, '(') && !sign(z - 1, '.')) { const a = handed(z + 2, n); if (a) calls.push(...finds(a, z, deep + 1)); }
      return calls.length ? calls : lost;
    }
    return lost;
  }
  return { T, sign, id, opened, ends, said, handed, became, finds };
}

export function patches(source) {
  const R = reader(source), { T, sign, id, said } = R, out = [], lineOf = i => source.slice(0, T[i].at).split('\n').length;
  for (let i = 2; i < T.length; i++) {
    if (!id(i) || !FIND.has(T[i].v) || !sign(i - 1, '.') || !sign(i + 1, '(') || sign(i + 2, ')')) continue;
    // back over the chain to what it begins with: a name (m, in m.fragmentShader.replace(..).replace(..)), a text, a bracket
    let j = i - 2;
    for (;;) {
      if (T[j].k === 'p' && CLOSES.has(T[j].v)) { j = R.opened(j); if (T[j - 1] && (T[j - 1].k === 'id' || (T[j - 1].k === 'p' && CLOSES.has(T[j - 1].v)))) { j--; continue; } break; }
      if (T[j].k === 'tpl') { while (j > 0 && !T[j].v.startsWith('`')) j--; break; }
      if (sign(j - 1, '.')) { j -= 2; continue; } break;
    }
    // whose text it is: said there, or by the name's own line (const v = m.vertexShader), or over both halves ([k] of a loop)
    let on = said(j, i - 1), from = id(j) ? j : -1, whose = id(j) ? T[j].v : ''; const HALF = /\b(vertex|fragment)Shader\b/;
    if (!HALF.test(on) && from >= 0) { const b = R.became(whose, i), t = b ? said(b[0], b[1]) : ''; if (/^[\w$ .[\]]*\b(vertex|fragment)Shader\b/.test(t)) { on = t; whose = t.split(' ')[0]; from = b[2]; } }
    const both = /\[ (\w+) \]/.exec(on), loop = both && new RegExp(`\\b${both[1]} of \\[ 'vertexShader' , 'fragmentShader' \\]`).test(said(Math.max(0, i - 80), i)), shader = HALF.test(on) || !!loop || /^FX(K|MELT)? \. (?!(\w+ \. )*\w+ \()/.test(on);
    // which maker made it: followed from name to name (m = e.material, e = FX.links(..))
    let kind = '';
    for (let n = 0, w = whose, at = from; shader && w && n < 4; n++) { const b = R.became(w, at); if (!b) break; const t = said(b[0], b[1]), k = /^(?:new THREE \. Mesh \( [\w$. ]+ , |FX \. over \( |\w+ \( )*FX \. (solid|glass|floor|beads|links|threads|glow)\b/.exec(t); if (k) { kind = k[1]; break; } if (!/^[\w$]+( \. material| \. children \[ \d+ \])+$/.test(t)) break; w = t.split(' ')[0]; at = b[2] - 1; }
    for (const f of R.finds([i + 2, R.ends(i + 2)], i)) out.push({ how: T[i].v, find: f.find, raw: f.raw, line: lineOf(f.at), shader, half: loop ? '' : (HALF.exec(on) || ['', ''])[1], kind });
  }
  return out;
}

// the story's own texts. A patch's replacement often says again what it looked for ('void main() {' -> 'uniform float uX;\nvoid main() {'): `of` names what it looked
// for, so that this one does not count as the place where it is found; what is looked for itself is no text of the story's
export function words(source) {
  const R = reader(source), { T, sign, id } = R, of = new Map(), skip = new Set();
  for (let i = 2; i < T.length; i++) {
    if (!id(i) || !FIND.has(T[i].v) || !sign(i - 1, '.') || !sign(i + 1, '(')) continue;
    const e = R.ends(i + 2), L = R.finds([i + 2, e], i); for (const f of L) if (f.find !== null) skip.add(f.at);
    if (sign(e, ',')) for (let q = e + 1; q < R.ends(e + 1); q++) if (isText(T[q])) of.set(q, [...(of.get(q) || []), ...L.map(f => f.raw)]);
  }
  return T.map((t, i) => (isText(t) && !skip.has(i) ? { text: t.k === 'str' ? value(t) : t.v.replace(/\\n/g, '\n').replace(/\\([`$\\])/g, '$1'), of: of.get(i) || [] } : null)).filter(Boolean);
}
