# The second modularity review of 20 December 2026: the print-out

A print-out of the review's own output, not hand-written (the ranked list of seven rows, the owner's choices and the
questions that wait for the owner: `docs/plan.md`, "The second modularity review (MR2)"). The page you are reading is the
only hand-written file here. The other files are the review's findings file cut at its `## ` headings, the text of each
part byte for byte (the cut loses nothing: the parts' bytes add up to the findings file's 296,509 bytes, and the parts
laid end to end in the order below give the file back exactly).

## What was asked

The owner, 20 December 2026: "modularity review: dont change anything for now, review this for modularity, stories and
shell should be as independent as possible. how good a template and guidelines is it for creating new stories? what can be
improved? code quality? test coverage?" The session's checkout was `main` (networks-v362, 644 commits behind `dev`); the
main conversation saw it, the owner answered "oh good spot, please do the review for dev", and the review was read again
on `dev`.

## How it was read

Read only, on `dev` at networks-v395 (shell 393, commit `c8e98db`, before the two example stories).

- Workflow `wf_674be6e6-d9c` (61 minutes, 27 agents, 4,790,763 agent tokens): twelve areas, each read by one agent and each
  finding checked by a second agent who opened the cited places again; two agents each built an example story following
  only `tools/packages/AUTHORING.md` (the hands-on parts); one agent ran the checks and quick tests in a copy of `dev` and
  timed them.
- Follow-up workflow `wf_43371714-0ce` (10 minutes, 5 Sonnet agents, 551,487 agent tokens): the claims still unsettled
  were run or counted again ("Claims run a second time").
- Result: 108 findings. After the second check 70 were confirmed and 38 confirmed in part (corrected); none was left
  unsettled. Where the checker corrects the reader, the checker's word stands. Severity and effort (S, M, L) are the
  reviewer's.
- Cost: about 5.3M agent tokens in the two finished runs (a first run on the old `main` was stopped and is not counted).

## The reviewers' scores, out of 10

| Area (the file) | Score | Findings | Confirmed | In part |
|---|---:|---:|---:|---:|
| What the shell still knows about particular stories (`shell-knows-stories.md`) | 7 | 9 | 6 | 3 |
| The contract between a story and the shell (`contract.md`) | 6 | 9 | 5 | 4 |
| Shared rooms (`rooms.md`) | 6 | 9 | 5 | 4 |
| The shared engine as a module system (`engine.md`) | 6 | 8 | 6 | 2 |
| Dependencies between stories (`story-to-story.md`) | 6 | 7 | 5 | 2 |
| How far the older stories are from the standard (`older-stories.md`) | 5 | 8 | 4 | 4 |
| The templates and the scaffold tool (`templates.md`) | 7 | 10 | 6 | 4 |
| The guides for story authors (`guides.md`) | 5 | 9 | 4 | 5 |
| Code quality of the shell and relay (`quality-shell-relay.md`) | 6 | 10 | 5 | 5 |
| Code quality of the engine, tools and stories (`quality-engine-tools-stories.md`) | 6 | 10 | 7 | 3 |
| Test coverage (`tests.md`) | 6 | 10 | 10 | 0 |
| Independent delivery (`delivery.md`) | 7 | 9 | 7 | 2 |
| Total | | 108 | 70 | 38 |

## The files, in reading order

- `overview.md`: the findings file's opening and its table of scores (the text before the first `## ` heading).
- `shell-knows-stories.md`: what shell code still names a story, and what a new story needs outside its folder.
- `contract.md`: `HOST` in groups, the story hooks, the lifecycle, versions.
- `rooms.md`: shared rooms, story state and the room client.
- `engine.md`: the engine as a module system (parts, groups, `//#use` and `//#extend`, floors, the build).
- `story-to-story.md`: sets, data and models one story takes from another.
- `older-stories.md`: how far the existing stories are from the standard a new story gets.
- `templates.md`: the eight templates and `new.mjs`.
- `guides.md`: the guides for story authors, judged as guides.
- `quality-shell-relay.md`: code quality of the shell, its modules, the extras and the relay.
- `quality-engine-tools-stories.md`: code quality of the engine sources, the Node tools and the story sources.
- `tests.md`: test coverage, what is tested, how, when, and the gaps.
- `delivery.md`: how independently a story is developed, published, cached and loaded.
- `second-run.md`: claims run or counted a second time (the follow-up workflow), each with its result.
- `hands-on-exring.md`: building A ring of neighbours (`exring`) from the plain template, with the friction.
- `hands-on-exhubs.md`: building Hubs (`exhubs`) from the network template, with the friction.
- `checks-timed.md`: the checks and quick tests, run and timed in a copy of `dev`.

## Reading it

- Paths under `/tmp/claude-0/` in the text were the session's scratch folders (copies of `dev`, counting scripts, logs).
  They no longer exist; the claims they carried are written out in the text beside them.
- Counts are as read on 20 December 2026 and drift. File and line numbers are for `dev` at `c8e98db` and move as files
  change.
- The two example stories (`packages/exring/`, `packages/exhubs/`) came after the reading; their hands-on parts describe
  how they were built. The four headset runs of them are in `docs/headset-runs.md`, part 116.
- No password, token or address of a person is in this folder.
