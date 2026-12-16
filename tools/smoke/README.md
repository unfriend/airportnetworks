# The parts of `tools/smoke.mjs`

The smoke test is these files joined in the order of their names, byte for byte, by `node tools/paste.mjs`; it runs
as `tools/smoke.mjs` as before (it reads its own text for `--list` and `--blocks`). Each part holds whole blocks
(`if (runs('<id>'))` or `inGroup`, with the comment above it; the block `studio` is in two parts): find a block's
part with `grep -lE "(runs|inGroup)\('<id>'\)" tools/smoke/*.mjs`. Edit a part here, never `tools/smoke.mjs` itself, then run
`node tools/paste.mjs` and commit both (`--check` says when they are out of step). A new block goes into the part of
its neighbours, or a part of its own named between them (`24a-words.mjs`).
