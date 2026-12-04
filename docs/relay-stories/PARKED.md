# A relay's own stories: parked

4 December 2026. The owner: "forget about the relays own stories for now, i feel this adds a lot of extra burden for
not a lot of convenience". This branch is kept so the work is not lost; nothing of it is merged into `dev`.

What is here:

- **Step one, built and verified** (0a7959df, ba445345, 64cbd949): a relay started with `--stories <dir>` builds each
  story folder it finds there and serves it beside the app's own (`relay/stories.mjs`, hooks in `relay/server.mjs`,
  `relay/README.md`, "Your own stories"). As built, those stories are public to anyone who can open the relay's address.
  `node relay/test.mjs` passed whole (1563 checks, 61 of them for this), and a page check passed 10 of 10
  (`tools/relay-stories.mjs`). Nobody has tried it on a hosted relay or in a headset.
- **Step two, designed only** (`password-design.md`, with its two critiques beside it): the same stories behind the
  relay's password, as the owner asked ("like studio scenes they need a password, if we want them to be public we put
  them into git"), and a list that follows the folder. Not built.

To pick it up again: merge `dev` in first (the branch stands on 9c10500f, before networks-v273), read the design's first
section, then build step two before anyone hosts unpublished stories with it.
