# Releases, pushes and the md files

<!-- toc (tools/docs/toc.mjs) -->
- 14: The logbook and the md files (1.3 KB)
- 29: Files a build rewrites (0.6 KB)
- 38: Git steps (0.7 KB)
<!-- /toc -->

Read on demand; the rules are in `AGENTS.md` ("Releases and files") and `CLAUDE.md` ("The machine and the checkout").
This file says how: the logbook and the md files at each release, and the git steps that have tripped sessions up. The
owner's words behind each rule are in `docs/history.md`, "Releases and the md files (moved out of CLAUDE.md, 14
December 2026)" and "House rules and the owner's working words".

## The logbook and the md files

Each step that finishes, not only a release, goes into the plan (`docs/plan.md`), the running record (`docs/now.md`,
one line a step) and the logbook as it is done. After each release pushed to `dev`, and
after each headset run written up in `docs/headset-runs.md`, the main conversation adds that day's posts to the
developer logbook (`tools/logbook/README.md`, "Adding a day": `node tools/logbook/pull.mjs` brings the folder down from the
relay into the scratchpad, the posts go at the top with the release in `tags`, the pictures as one sheet about 1,200 px
wide, `check.mjs`, then `tools/studio/push.mjs <folder> https://stories.lab.lbi-netmed.com --as logbook --replace`; the password only as
`COLLAB_TOKEN="$NOTES_TOKEN"` with `NODE_USE_ENV_PROXY=1`). A measurement post that compares frame times gets a chart
(`docs/agents/bench.md`, "Charts for the logbook"). In the same step the md files are brought up to date:
`whatsnew.json`, `docs/headset-runs.md`, `docs/plan.md`, `docs/now.md`, the `docs/agents/` detail files, `AGENTS.md`'s line for a
feature and the public architecture page (`node tools/docs/arch.mjs`; it never names the logbook, which is internal
only). The logbook is the diary; the md files stay the reference and are never replaced by a post. A release whose
posts are not in yet is said in the reply to the owner.

## Files a build rewrites

- `tools/studio/test/make.mjs` and an example's `make.mjs` rewrite the other scenes' `files.json` and `index.json`
  with new file times only: commit them with the change (the scan's `--check` calls them current), do not leave them.
- Merging a branch that regenerated a `docs/agents/*.md` file conflicts in its generated contents table (3 December
  2026, `stories.md`): take either side of the table by script, then run `node tools/docs/toc.mjs`; never merge the
  table by hand. A conflict in `packages/index.json` is `git show <branch>:packages/index.json > packages/index.json`
  and `node tools/packages/scan.mjs`.

## Git steps

- `git rev-parse --short A B` fails here ("Needed a single revision") and breaks an `&&` chain in front of a push: one
  `rev-parse` a revision.
- While a workflow builds on a worktree branch (`rest`), a commit on `dev` in the main checkout makes the two diverge.
  Bring `dev` forward with `git -C /home/user/airportnetworks merge --ff-only <a commit on rest>` (a named commit works
  while the workflow goes on), then push. If `dev` did get a commit of its own (docs written beside a running build, 6
  December 2026), merge it into the branch once the workflow is done (`git -C .claude/worktrees/rest merge dev`; no
  rebase), then fast-forward `dev` to the branch.
