# The room test's rounds

`node tools/collab.mjs` is the runner; the rounds are the files here. What each round checks is in
`docs/agents/testing.md` ("Shared rooms"); `node tools/collab.mjs --list` prints every flag, `--list --checks` every
check under its round.

## The files

- `head.mjs`: the run's state and what every round shares: `OPT` and `shots` (set once by the runner's `configure`),
  `check`, `round`, the browser (`launchBrowser`, `browser`), the main relay (`startRelay`, `stopRelay`, `base`, `port`
  and `setPort`), a round's own relays (`relayOn`, `relayOff`, `freePort`), the pages (`open`, `until`, `peek`, `ready`,
  ...), `root`, `fromRoot` (a file of the repository for a dynamic import) and `def`, the rounds' list.
- `kit.mjs`: the pretend room and the pretend headset: poses (`rot`, `apply`, `ROOM` and `setRoom`, `SHARED`, `FLOOR`,
  `LOCAL`, `TIP`), `xrInstall` and its seat counter (kept private here, so each pretend device in a run takes the next
  seat of `tools/lib/seats.mjs`, whatever round it is in), frames, walks, views, and following a person.
- `stories.mjs`: `STORIES`, the per-story part's table (how to add a story: the comment at its top; a story on a set of
  cards with no entry gets one made from its shared state, `autoEntry`), the stories a pretend headset walks between,
  and `applyKeys` for `--quick` and `--keys`.
- `NN-words.mjs`: one round each, in the main run's order (`00-main` the main part: rooms, every story, three pages,
  the pretend headset; `01-headset` to `35-output` the named rounds; `36-p2p`, `37-near`, `38-names`), then the rounds
  run only by their flag (`40-follow` to `46-calib`).

## Adding a round

1. Pick the number: where it runs in the main run (a free number between two files, or the next one), or 40 and up for
   a round run only by its flag. The file's name is `NN-words.mjs`, the words what the round is about.
2. Write the round as an `async function` with its checks (`check(name, ok, detail)`; every name unique in the whole
   test: `--list --checks | grep '^  check' | sort | uniq -d` prints none). Import what it uses from `head.mjs`,
   `kit.mjs` and `stories.mjs`, and from no other round's file. A path in the repository goes through `root` or
   `fromRoot`, never through this file's own folder.
3. Register it once, at the end of the file:

   ```js
   def('fooRound', { flag: 'foo', about: 'only the foo: fooRound, in a room of its own (main)', main: true, stories: false }, () => fooRound());
   ```

   `id` is its name in the end table; `flag` the flag that runs it alone (`--foo`); `flagId` its name when run by its
   flag, where that differs (the ten-headset round: `circlesOnly`); `about` its line in `--list`; `main` whether the
   main run takes it; `stories` whether `--stories` does; `options` more flags of its own, rows as in `--list`
   (`[['--cases <a,b>', 'with --reload: ...']]`, read as `OPT.cases` while the round runs).
4. Give it a row in `docs/agents/testing.md`'s table of rounds: `node tools/collab.mjs --check-docs` (one of
   `node tools/checks.mjs`'s checks) says when a flag has none. A flag of the runner's own (its `FLAGS`) needs only
   a mention in that section.

A module reads no flag while it loads: `OPT` is `null` until the runner has read the command line. A round that takes
a story from `STORIES` at load (the peer-to-peer round, the All stories round) keeps it whatever `--quick` or `--keys`
drop, since the runner calls `applyKeys` only once every file has loaded.

## Running

- No flag: the main run, every round marked `main` in the order of the files (about 70 minutes, estimated, not yet measured
  whole: about 50 before row 5 of the second modularity review took some 15 more stories into the per-story part, each
  story a minute or more there; `--round main --keys <key>`, one story and the pretend headset's, took 7 to 9 minutes).
- A round's flag, or `--round <id,...>` (an id, a flag without its dashes, or a file's words): those rounds alone, each
  in the order of the files, under the name `flagId` or `id`. Several flags run each one (before 18 December 2026 only
  the first given ran).
- `--stories`: the rounds marked `stories` (the main part, peer to peer, rooms on this network, room names).
- `--keys <a,b>`: the per-story loop of the main part limited to those stories (and the last, the pretend headset's).
  The main part's tail (three pages, the pretend headset, following a person) still runs, so a main part still takes
  ten minutes or more: run it in the background. With rounds that leave the main part out, `--keys` and `--quick`
  change nothing, and a `note:` says so.
- `--shots <dir>`: the runner makes the folder once, before the first round.
