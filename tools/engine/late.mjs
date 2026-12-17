// A story put together when it opens (v276, docs/agents/shell.md, "Stories put together when they open"): the one
// function that turns a story's main.js in its new form (its own code, the //#use lines left in) into the program its
// build used to write. Used in two places, the same text in both: by Node (every story build's --check and --full
// through tools/engine/story.mjs, tools/packages/check.mjs) and by the shell, whose engine.js (tools/engine/pack.mjs)
// carries assemble's source as it is here, taken with Function.prototype.toString, never typed out again. So assemble reads nothing but its arguments.
// The form: a line `//#from <area>` (taken out, newline and all) says which parts file (tools/engine/<area>.js) the
// //#use lines after it name; each line `//#use name name ...` is replaced by those parts, in that order, joined by
// newlines, exactly as tools/engine/parts.mjs expand() does; the parts pasted are not read again. Then the first line
// `//@@KIT@@` (which part K brings) is replaced by the kit, as the builds paste it (kitText below).
// parts: { <area>: { <name>: <text> } }; kit: the kit's text; alias (the engine contract, 16 December 2026; optional):
// { <area>: { <old name>: <part's name now> } }, pack.mjs's ALIAS: a name a released story's main.js may still name that
// is no longer a part, read as the part it became (engine.js passes its own when the shell gives none). Throws on a
// //#use before any //#from or an unknown part (neither a part nor an alias of one).
export function assemble(text, parts, kit, alias) {
  let area = null;
  const out = String(text).replace(/^\/\/#from (\S+)[ \t]*\n|^\/\/#use (.+)$/gm, (_, from, names) => {
    if (from) { area = from; return ''; }
    const P = area && parts[area];
    if (!P) throw new Error(area ? 'the engine has no parts file ' + area : 'a //#use line before any //#from line');
    return names.trim().split(/\s+/).map(n => {
      const A = alias && alias[area], to = Object.prototype.hasOwnProperty.call(P, n) ? n : A && Object.prototype.hasOwnProperty.call(A, n) ? A[n] : null;
      if (to === null || !Object.prototype.hasOwnProperty.call(P, to)) throw new Error('the engine\'s ' + area + ' has no part ' + n);
      return P[to];
    }).join('\n');
  });
  return out.replace('//@@KIT@@\n', () => kit);
}
// the kit as the builds paste it (tools/engine/kit.js with its Node export and its head comment replaced)
export function kitText(raw) {
  return raw.replace("if (typeof module !== 'undefined') module.exports = { makeKit };\n", '')
    .replace(/^(\/\/.*\n)+/, '// Shared helpers for the 3D sets (the tour\'s kit): makeKit(THREE) returns K.\n');
}
// a parts file's text as { name: text } (the same split as parts.mjs parts())
export function partsOf(text, area) {
  const P = {}, bits = text.split(/^\/\/#part (\S+)\n/m);
  for (let i = 1; i < bits.length; i += 2) {
    if (Object.prototype.hasOwnProperty.call(P, bits[i])) throw new Error(`tools/engine/${area}.js names the part ${bits[i]} twice`);
    P[bits[i]] = bits[i + 1].slice(0, -1);   // each part's text ends with one newline of its own
  }
  return P;
}
