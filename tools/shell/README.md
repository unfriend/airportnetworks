# tools/shell

The shell's sources and checks: `index/` and `shared/`, the parts that `node tools/paste.mjs` joins into `index.html`
and `shared.js`; `test-settings.mjs`, the headset settings' table held to the old getters and setters; `test-pages.mjs`,
the contract for pages that are not stories (no page named by key here; `docs/agents/shell.md`, "Pages that are not
stories: the contract"); and the units of `shared.js` below.

## The units of shared.js

`shared.js` is one closure. `units.json` writes down six of its units (talk and live sound, the trackers, camera mode
with the preview camera, phone AR, alignment, the menu) and each one's surface: `gives` (its top-level names that code
outside it names), `takes` (the closure's top-level names declared outside it that it names), `cReads` and `cWrites`
(the fields of the room's state `C` it reads and writes), `anchors` (the top-level names it starts and ends with; `^`
and `$` a part's edges), `lines` (derived from the anchors) and `why`. `_knownD` lists a case (d) finding left for a
shell release, with its reason. The modularity and code review's row 11 (plan row MR) wraps the units one by one; its
step 0 wrote them down and made the check.

- `node tools/shell/units.mjs --check` (one of the cheap checks, about 0.3 s): red on a crossing, (a) to (d) in the
  tool's head, on a unit whose lines no longer fall where its anchors put them, and on a stale table in
  `docs/agents/shared-rooms.md`. A name recorded but no longer used is a note.
- `--table` prints each unit measured; `--json` and `--refs` the same with every name and site, for the comparison.
- `--fit`, after a merge that edited a unit's part elsewhere (the studio as a page, row 13, removes `STUDIO` from
  several parts): the lines fitted to the anchors again, the names measured again; a name that vanished is dropped, a
  new take, give or field of `C` refuses and names its line, and nothing is written. `--fit --allow-new` takes new
  names: only for a unit's first record or a widening the review agreed. It writes the table in `shared-rooms.md` too;
  then `node tools/docs/toc.mjs`.
- `node tools/shell/test-units.mjs`: the fixtures, one crossing of each kind, the lexer's traps and `--fit`.

The rule: a unit reaches another only through what that unit gives and what its own takes name; the takes only
shrink. A wrapped unit is `const TALK = (() => { ... return Object.freeze({ ... }); })();` and one alias line
`const { talkIn, ... } = TALK;`, so the code outside keeps its names; `Object.freeze` holds the table only, never a state
object such as `CAM`.
After a wrap the unit's names live in its inner closure and only the alias line declares them at the top level: the
check goes on measuring the same way (its gives are the alias line's names that code outside names), and the unit's
anchors move to its closure's `const` and its alias line in the same step.

### The TypeScript comparison (the second gate, at every unit step)

The lexer's scopes are checked against TypeScript's checker, which resolves every identifier of `shared.js` itself.
TypeScript is not a dependency of the repository: the script lives outside the tree (on the cloud machine,
`/opt/node22/lib/node_modules/typescript`; the step 0 builder's copy was `compare.cjs` in its scratch folder). To run it
again, write a CommonJS script outside the tree that:

1. builds a program of `shared.js` alone (`allowJs`, `noLib`, `noResolve`, `noEmit`) and takes its checker;
2. finds the closure (the first function expression) and its top-level declarations: each name of a `VariableStatement`
   (patterns walked), `FunctionDeclaration` and `ClassDeclaration` of its body, by the name's start offset;
3. walks every identifier that is not one of those names and asks `getSymbolAtLocation` (for a shorthand property,
   `getShorthandAssignmentValueSymbol`); one whose symbol is declared by a top-level name is a use: `[offset, name,
   declaration's offset]`; a use of `C` that is a property access's object gives that field;
4. compares the uses, as a set, with `node tools/shell/units.mjs --refs` (`refs`, the same triples; `decls` the names),
   and, unit by unit with `--json`'s `l0`, `l1` (shared.js lines), the gives, the takes and the fields of `C` (reads and
   writes together).

Any difference is a finding. On 18 December 2026 (step 0) both found 1,552 top-level names and the same 16,123 uses,
and every unit's gives, takes and fields of `C` were the same; the checker took about 2 s.
