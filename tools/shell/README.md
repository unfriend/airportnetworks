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
  tool's head, on a wrapped unit whose table, alias line and gives differ ((w)), on a unit whose lines no longer fall where its anchors put them, and on a stale table in
  `docs/agents/shared-rooms.md`. A name recorded but no longer used is a note.
- `--table` prints each unit measured; `--json` and `--refs` the same with every name and site, for the comparison.
- `--fit`, after a merge that edited a unit's part elsewhere (the studio as a page, row 13, removes `STUDIO` from
  several parts): the lines fitted to the anchors again, the names measured again; a name that vanished is dropped, a
  new take, give or field of `C` refuses and names its line, and nothing is written. `--fit --allow-new` takes new
  names: only for a unit's first record or a widening the review agreed. It writes the table in `shared-rooms.md` too;
  then `node tools/docs/toc.mjs`.
- `node tools/shell/test-units.mjs`: the fixtures, one crossing of each kind, the lexer's traps, `--fit` and a wrapped
  unit (a name missing from its alias line, an extra key in its table, a `let` handed out, a once hoisted function read
  at load above it).

The rule: a unit reaches another only through what that unit gives and what its own takes name; the takes only
shrink. A wrapped unit is `const TALK = (() => { ... return Object.freeze({ ... }); })();` and one alias line
`const { talkIn, ... } = TALK;`, so the code outside keeps its names; `Object.freeze` holds the table only, never a state
object such as `CAM`.
After a wrap the unit's names live in its inner closure and only the alias line declares them at the top level: the
check goes on measuring the same way (its gives are the alias line's names that code outside names), and the unit's
anchors move to its closure's `const` and its alias line in the same step (talk: `TALK` and `talkLine`).

### Wrapping a unit (the recipe; talk was the first, step 1)

1. **The hoisting trap first.** Inside one closure a `function` declaration is hoisted over the whole of it, so code
   above the unit that runs while `shared.js` loads may call it today. After the wrap the name is a `const` made by the
   alias line, and a read before that line throws. So: list every give with how it is declared (`node
   tools/shell/units.mjs --json` names the sites) and, for each site outside the unit, whether it runs at load or only
   later. The check's case (d) sees the alias line's names as consts declared at that line, and follows the closure's
   own statements, its IIFEs and the named functions they call at load (transitively); it does not follow a callback
   another function runs at load (`forEach`, `quiet(fn)`, a settings def's getter): read those by hand. The same the
   other way: a take declared below the unit, or a `let`, read while the inner closure's body runs. Talk's case: none of
   its 40 gives (29 functions, 11 consts) is read at load outside it; the calls from the per-frame and socket code above
   it are guarded by `HOST.collab`, which is set after the alias line. Never reorder parts to dodge a finding.
2. **The wrap.** The unit's lines, unchanged but for two more spaces of indent (empty lines stay empty), become the body
   of `const <NAME> = (() => { ... return Object.freeze({ <every give> }); })();`, then one alias line `const { <every
   give> } = <NAME>;` and nothing else. Each entry a bare name (no renames). Outside sites keep their names. A short
   comment above the `const` says what it is. Check first that no string or template in the unit runs over a line end
   (indenting it would change the string).
3. **The record.** In `units.json` the unit gets `"wrapped": "<NAME>"` and its anchors become `<NAME>` and a name of
   the alias line; then `node tools/shell/units.mjs --fit` (its lines), `--write-doc` (it is the table's job to say
   which units are inner closures) and `node tools/docs/toc.mjs`. For a wrapped unit `--check` holds the table's names,
   the alias line's and the gives to one set, refuses a `let` or `var` handed out, and goes on measuring takes and
   fields of `C` as before (shrink only). That nothing inside is named outside is the language's job now, not the
   check's.
4. **The proofs.** `node tools/paste.mjs`; a script that strips the wrapper and the two spaces and finds the part as it
   was on `dev`, byte for byte; the TypeScript comparison below, and an identifier-by-identifier comparison of `dev`'s
   `shared.js` against the new (every binding the same declaration, except the outside uses of the gives, now the
   alias line's); `node tools/spec/contract.mjs` and `node tools/spec/surface.mjs --check`; a headless page, old
   against new: `HOST.collab` and `HOST.room` member for member, each give's type, and each alias the very object the
   table holds; the unit's smoke blocks, relay tests and room rounds. The release is the main conversation's, measured
   on a Quest 3 at once.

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
and every unit's gives, takes and fields of `C` were the same; the checker took about 2 s. On 19 December 2026 (step 1,
talk wrapped) both found 1,492 top-level names (101 of talk's gone into `TALK`, `TALK` and the 40 alias names come)
and the same 15,575 uses, every unit the same.
