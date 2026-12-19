// ================================================================== KINDS ==
// The studio's registry of kinds (the modularity and code review, plan row MR, row 12, step 3a, 19 December 2026): one entry
// a kind of item, in layout.json's order, each filled by the kind's own file with kindOn(letter, hooks) as the studio
// loads, so a question the shared code once asked with a chain of tests of the item's letter (is it a screen, a link card?
// ...) is one read of the item's entry, it.K, set as the item is made (makeItem, e6_items.js). Pasted after records.js
// (it reads RECS.KINDS) and before e4_files.js and every kind's file (which fill it at their top level). Hooks are filled
// once, at load, never in a function: tools/studio/test-kinds.mjs holds every kindOn call at the top level and every item
// made with its own kind's entry. A kind without a hook answers as the old chain's else branch did. Step 3a registered the
// screen-like kinds, screens (v, e6q_screens.js), link cards (k, e6zp_link.js) and data networks (w, e6zp_dnet.js); step
// 3b the other ten: cut-outs (x, e6b_cuts.js), groups (g, e6c_groups.js), shapes (p, e6d_shapes.js), paintings (d,
// e6r_paint.js), sequences (q, e6s_seq.js) and networks (n, e6zn_net.js) from their own files, and the four whose item
// code lives in e6_items.js, objects (o), trigger cubes (c), sounds (s) and empties (e), at the end of that file. The hooks
// (docs/agents/studio.md, "The registry of kinds"):
//   make(it, id)            its look and holder, as makeItem makes it
//   drop(it)                its own clean-up as removeItem lets it go
//   rec(it, was, glide)     its record taken, after its place (applyRec)
//   box(it, out)            its box in the items' frame, into out, returned (itemTopInto, groupBox)
//   wmax                    a number, not a function: it is sized by its width alone (rec.w, from 0.2 m), at most this
//                           (poseOf, groupMove, carryWrite, holdRange, tcRead)
//   hit                     true: it is pointed at by its look's unseen box, look.hit (pickables, visitPick)
//   sub(it, me)             its line in a list (itemSub; me: the words of its motion, path, lock and whether it is hidden
//                           for you, which each kind puts where its line had them)
//   tile(it, card, state, C)  its card's tile and words, and its state's words (the item card, itemCard; C: the Items
//                           pane's picks, with C.pk and C.ticks)
//   blocks(it, B, dis, mv, ed)  its card's blocks (the item pane, itemBlocks); true: the card is whole (a group, a
//                           sequence, a network: none of the blocks every placed kind has under its own)
//   noplace                 true: it has no place of its own (a group, whose members have theirs; a sequence; a network):
//                           not posed, faded or drawn by the items' loop (applyRec, itemsStep, the cubes' lists)
//   fade                    a word, how it fades in the items' loop (itemsStep): 'snap' (shown or not at once: a painting,
//                           a data network), 'hide' (while editing, hidden for you shows its unseen box at once: an
//                           object, a shape, a screen, a link card), 'edit' (seen only while editing: a cube, an empty),
//                           'cut' (a cut-out: while editing, unless its object's cut-outs are hidden); null: it fades
//                           with whether it is shown (a sound)
//   both                    a number: how a second hand on it sizes it (carryItem, e8_xr.js): 1, its one scale (an
//                           object); 3, every side alike, its shape kept (a cut-out, a shape, a screen, a painting, a link
//                           card, a data network); null: not at all
const KIND_HOOKS = { make: 'function', drop: 'function', rec: 'function', box: 'function', wmax: 'number', hit: 'boolean', sub: 'function', tile: 'function', blocks: 'function', noplace: 'boolean', fade: 'string', both: 'number' };
// (every entry made with every hook, null until its kind's file fills it: one shape for all, so a read of it.K.wmax in a
// frame's loop over the items stays the same read whatever the kind)
const kindBlank = (k, desc) => Object.assign({ k, desc }, Object.fromEntries(Object.keys(KIND_HOOKS).map(h => [h, null])));
const KIND = Object.fromEntries(RECS.KINDS.map(e => [e.k, kindBlank(e.k, e)]));
const NO_KIND = Object.freeze(kindBlank('', null));   // (a kind not described, which norm never lets through: no hooks)
const kindEntry = k => KIND[k] || NO_KIND;
function kindOn(k, hooks) {
  const E = KIND[k];
  if (!E) throw new Error(`kindOn: no kind ${k} in records.js`);
  for (const h in hooks) {
    if (!KIND_HOOKS[h] || typeof hooks[h] !== KIND_HOOKS[h]) throw new Error(`kindOn ${k}: ${h} is not a hook (${Object.keys(KIND_HOOKS).join(', ')}) or not a ${KIND_HOOKS[h] || 'known type'}`);
    if (E[h] !== null) throw new Error(`kindOn ${k}: ${h} given twice`);
    E[h] = hooks[h];
  }
}
