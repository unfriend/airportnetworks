## The guides for story authors, judged as guides

Score 5 of 10. The guides are thorough and mostly accurate: 12 of 17 checks held. A scaffold, build messages and a checked rules table back them up. But they are written for someone who already knows the engine. They are long, ordered by build date and full of history. Their example story, hello, is not built the way the template builds a story. Three versions of 'start a story' disagree. There is no glossary, troubleshooting list or picture.

**What is good**

- One command writes a working story. tools/packages/new.mjs:42 takes --globe, --net, --cell, --protein, --body, --zoom, --data, --set, --title and --build, and writes test-data.mjs (line 418). Fields only the author knows say FILL IN, and check.mjs warns on them (2 hits). tools/packages/test-new.mjs tests it.
- Build errors say what to write. AUTHORING.md:52-62 lists each refusal, such as needs too low or a name declared twice, with the fix. The tools point into the guide 11 times by section, and 10 of those pointers resolve.
- The rules table gives a reason and a check status. AUTHORING.md:1193-1220: 26 rules, each with a Why column. 11 are refused by check.mjs, 3 are warned by lint.mjs and 12 are prose only. Lint exceptions are written down (`// check: allow random`, lint.mjs:35).
- HOST's story group is a generated table. tools/packages/SPEC.md:263-346 is written from tools/spec/surface.json by surface.mjs. Its --check is a row of the cheap checks (tools/lib/manifest.mjs:108), so the table cannot drift from the contract.
- working-on-a-story.md is a model of a task guide. It is 212 lines with a median sentence of 23 words, and only 4 lines carry a date. It is laid out as a loop: edit, preview, publish. It ends with 'When the command stops', the publish tool's messages with their fixes (lines 112-125).
- File references resolve. No backticked path in AUTHORING.md is missing. Across SPEC.md, DRAWING.md, the template README and working-on-a-story.md only 4 are missing (SPEC.md: packages/order.json, tools/design/*; working-on-a-story.md: packages/cdk5/models/).
- DRAWING.md cites every number. Each budget row says whether it was measured, derived or guessed, and gives its source (DRAWING.md:68, :234 citing docs/agents/stories.md:1648).

The checker on these: Build errors say what to write: Overstated: one cited pointer (story.mjs:1113 section 5 'A number control: a slider') dangles, so not all pointers resolve.

**Numbers**

- AUTHORING.md size: 2,269 lines, 32,149 words, 20 numbered sections, 48 bold sub-headings not in its contents list
- Words to read before a first published story: about 24,100 (AUTHORING up to section 11: 19,969; working-on-a-story 2,096; template README 2,051), plus SPEC.md's 6,786
- Quick start: 75 lines, 1,025 words, 71 distinct code spans; 19 prose sentences, median 21 words, 7 over 40, longest about 160
- Lines carrying history (version, plan code, date, owner): AUTHORING 137/2,269 (6.0%); packages SPEC 48/479 (10.0%); DRAWING 67/532 (12.6%); engine SPEC 317/3,952 (8.0%); working-on-a-story 4/212
- Line length (AUTHORING / engine SPEC): median 115 / 118 characters; longest 755 / 1,669; over 400 characters: 11 / 30 lines
- Bracket nesting in AUTHORING: 69 lines nested 2 deep, 10 lines 3 deep
- Accuracy checks: 17 statements checked: 12 hold, 1 partly (returned-object list), 4 fail (401 parts, r128, sample needs 341, dangling section pointer)
- Engine parts today: 652 //#part lines, 564 distinct names (guide says 401); @xr 113 parts (guide correct)
- Story rules: AUTHORING section 8: 26 (11 checked, 3 warned, 12 prose); AGENTS.md: 62 bullets in 8 headings (20 'shell and stories'); AGENTS+CLAUDE 47,093 B against rules.mjs's 46 KB line
- HOST story group documented: 79 rows, 75 with an empty 'Why'
- Pictures in the author guides: 0 in AUTHORING, packages SPEC, DRAWING, engine SPEC, working-on-a-story
- Missing path references: AUTHORING 0; packages SPEC 3; working-on-a-story 1

Recounted differently by the checker: Engine parts today: 652 //#part lines holds, but distinct names are 648, not 564. The guide's 401 is stale either way.

**Rows of the 17 December review, checked in the code**

- Row 8: HOST written down in groups (surface.json, contract.mjs, docs/spec/README.md): yes. SPEC.md:263-346 is generated from surface.json; surface --check is a cheap-check row (manifest.mjs:108). But 75 of 79 story names carry no meaning.
- Row 7: a declared hook (info, openStories) instead of strings run inside a story: partly. AUTHORING.md:140 and :1210 document it and check.mjs:317 enforces it. 12 stories are still in INFO_TODO (check.mjs:111).
- Row 3: one command for the cheap checks (tools/checks.mjs): partly. The command exists, but AUTHORING, working-on-a-story.md and the template README never mention checks.mjs (0 hits).
- Row 12: the developer tools as folders (extras/): yes. AUTHORING.md:1197 gives the A/X rule's reason as kept for extras (extras/), and check.mjs refuses a read of buttons[4].

**Findings**

### The guide's example story is built the old way (high, effort M) `guidelines-docs-1`

New; sharpens row 17. Sections 1 to 12 tell the author to open hello beside the guide. Hello does not use the standard groups, has no text.json and keeps whole copies of default engine files. What new.mjs writes looks different from the example.

- Why it matters: A newcomer, or an agent, copies the shape of the example. Hello teaches the old shape: whole-file copies that miss shared fixes, and no words file. That works against the owner's goal of stories independent of the shell's internals.
- Suggested: Make hello the first story moved under row 17: rebuild it with new.mjs and port its three sets. Or switch the guide's running example to starter-net and keep hello as an old-style case.
- Kept today by: prose only
- Where: `tools/packages/AUTHORING.md:80` ('open it beside this guide' (hello)); `packages/hello/src/engine/e7_app.js:6` (own 112-line copy (//#use @audio, @init); hello has e2, e3, e4, e6, e7 of its own); `tools/packages/template/engine/e3_story.js:16` (template: //#use @story-std; hello has no @story-std or @explore-std); `packages/hello/story.json:1` (needs 321, against 350+ for the starters)
- First check: **confirmed**. hello has e2,e3,e4,e6,e7 of its own, 0 hits for story-std/explore-std, no text.json, needs 321, and AUTHORING:80 names it as the example. Not new in substance: plan row 17 (line 1435) already counts hello as data-only, but the guide angle is new. Corrected: Row 17 already lists the older stories; new here is that the guide's running example is one of them.

### Three guides give three ways to start a story (high, effort S) `guidelines-docs-2`

New. AUTHORING says needs is the shell release and new.mjs writes the floor. The template README and SPEC's engine bullet say needs is sw.js's VERSION. working-on-a-story.md never mentions new.mjs: it says copy hello and rename the key in e7_app.js. AUTHORING's own sample story.json says needs 341, below the template's floor.

- Why it matters: Today shell.n is 393 and VERSION is v395. The VERSION advice is the very trap AUTHORING warns about (a needs of 344 was refused). The guide's sample needs of 341 fails the build. An author meets contradictions on the first page.
- Suggested: Keep one procedure, AUTHORING's new.mjs path. Cut the by-hand steps in template/README.md and working-on-a-story.md to a link. Fix SPEC.md's engine bullet. Drop the needs number from the sample story.json ('the build prints it').
- Kept today by: prose only; the build refuses a too-low needs
- Where: `tools/packages/AUTHORING.md:160` (needs = HOST.shell.n, can be below VERSION; sample at :189 has needs 341); `tools/packages/template/README.md:33` (needs = 'the number in sw.js's VERSION when you build', never below 321); `tools/packages/SPEC.md:68` (engine bullet: VERSION at its build, never below 276; the needs bullet at :62 says shell.n); `docs/working-on-a-story.md:186` (copy template or hello, rename key in e7_app.js, run lowpoly)
- First check: **partly**. Contradictions hold: template README:33 says VERSION, working-on-a-story:186 never mentions new.mjs (0 hits), AUTHORING:161 says shell.n, sample has needs 341. SPEC.md line 71 (not 68) also says new.mjs writes the floor, and line 55 says shell file number, so SPEC is mixed. Shell.n versus VERSION is only a trap when they differ. Corrected: README:33 and SPEC.md:71 call needs the VERSION at build; AUTHORING:161 and SPEC:55 say shell.n; working-on-a-story:186 has a by-hand copy path without new.mjs; sample needs 341 is stale.

### History and build order bury the instructions (medium, effort M) `guidelines-docs-3`

Sharpens row 21 (history out of the comments) to cover the guides. Lines carrying a version, plan code, date or owner: AUTHORING 137, SPEC.md 48, engine SPEC 317. Engine SPEC's 27 sections are in build order, the headings carry plan codes and dates, and it opens with a 723-word sentence.

- Why it matters: The instruction ('the build prints the lowest needs') sits inside dated stories that are already stale. The engine SPEC answers 'when was this built', not 'how do I do X'. A scientist cannot tell what still applies.
- Suggested: A short START.md. AUTHORING without dates or plan codes, in task order, at most 1,200 lines. A reference file ordered by concept. Move section 12 and the dated asides to docs/history/. Engine SPEC headings without slice codes.
- Kept today by: none
- Where: `tools/packages/AUTHORING.md:85` ('as it is at networks-v352' (dev is v395)); `tools/packages/AUTHORING.md:1448` (section 12 'What is coming': 27 rows, all 'done'); `tools/packages/AUTHORING.md:167` (needs: 'at v352 it is 350 ... 351 ... 352'; starters now 353 to 360); `tools/engine/SPEC.md:3` (one 723-word sentence listing slices; first section is arrangements)
- First check: **partly**. AUTHORING:85 'as it is at networks-v352' and section 12 'What is coming' (line 1448, all done) exist; dev is v395. Line counts for history lines not recounted. Judging it high-priority is subjective; it sharpens row 21. Corrected: Stale dated framing holds; exact percentages and the 723-word sentence unchecked.

### Stale facts that no check catches (medium, effort S) `guidelines-docs-4`

New. The guide says 'the engine's 401 parts': there are 652 //#part lines, 564 distinct names. It says K.THREE is r128: the app runs r187. The returned-object list omits langs. A build message cites a section 'A number control: a slider' that does not exist. rules.mjs checks references only in CLAUDE.md, AGENTS.md and docs/agents.

- Why it matters: An author who reads r128 documentation for K.THREE writes code that leans on three-compat.js. A dangling pointer in a build error sends the author to nothing. The author's guides are the only big documents no tool watches.
- Suggested: Extend rules.mjs's refs check to tools/packages/*.md and the template READMEs. Add a check that every 'AUTHORING.md, section N, "X"' in the tools names a real section and bold heading. Generate counts such as the number of parts, or drop them.
- Kept today by: none
- Where: `tools/packages/AUTHORING.md:145` ('the engine's 401 parts' (a 7 December count)); `tools/packages/AUTHORING.md:385` ('THREE (three.js r128)'; AGENTS.md:12 says r187); `tools/engine/e7_app.js:930` (langs is returned; AUTHORING.md:140 omits it); `tools/engine/story.mjs:1113` (message cites section 5 'A number control: a slider': no such heading)
- First check: **partly**. '401 parts' is stale (652 //#part lines; I count 648 distinct names, not 564). Dangling pointer confirmed: story.mjs:1113 cites section 5 'A number control: a slider', but AUTHORING says 'A slider or a...'. langs is returned at e7_app.js:931. r128 is stale: default is r187 (AGENTS:12); r128 is only a developer-mode option. Corrected: 652 //#part lines, 648 distinct names; K.THREE is r187 by default, r128 only as a developer-mode choice.

### No short path and no glossary (medium, effort S) `guidelines-docs-5`

New. The Quick start is 75 lines and 1,025 words. It uses 71 distinct code names (XDEF, PANES, COLLAB_V, SET_ORDER, exploreMore...) before section 1 says what a set is. One sentence there runs 160 words. 'station' first appears at line 1064 and GL.rig at 442. Nothing lists the concepts with one line each.

- Why it matters: Reaching a published story means about 24,000 words across three files (AUTHORING sections up to 11, working-on-a-story.md, the template README), plus SPEC.md, which wins where the two differ. A scientist needs the nouns first.
- Suggested: At the top of AUTHORING: a glossary of about 20 terms (set, param, part, group, default, pane, XDEF, PANES, timeline, chapter, explore mode, rig, station, COLLAB_V, needs, kit), one line each. Then a 30-minute first change: five commands and one edit of data.js or text.json.
- Kept today by: none
- Where: `tools/packages/AUTHORING.md:34` (XDEF, PANES, COLLAB_V in the Quick start's table); `tools/packages/AUTHORING.md:52` ('What tells you what is wrong': one sentence of about 160 words); `tools/packages/AUTHORING.md:1064` (first use of 'station')
- First check: **unverifiable**. Word and term counts (1,025 words, 71 code spans, 160-word sentence, 'station' at line 1064) not recounted. Quick start does start with Section 3 and names XDEF/PANES early. A glossary is a fair suggestion.
- Second check: **confirmed**. wc on AUTHORING.md lines 3-75, a count of distinct backticked names in them, and greps for station, GL.rig and glossary. Observed: The Quick start is lines 3-75 (about 73 lines), 1,018 words, 71 distinct backticked names (the review's figures were 75, 1,025 and 71). The first 'station' is at line 1064. The first 'GL.rig' is at line 442. grep -i glossary finds nothing in AUTHORING.md. Section 1 ('What a story is') starts at line 120.

### References missing: HOST, the set contract, build errors (medium, effort M) `guidelines-docs-6`

New. In the HOST story-group table 75 of 79 rows have an empty Why and none gives a signature or meaning. The full set contract lives in one story's folder (lbi), not in the engine. No list explains the build's messages; story.mjs has 30 fail( calls and 21 other message sites.

- Why it matters: An author or agent hitting a build refusal searches 197 KB of prose. A contract kept in another story's folder can change with that story. A list of names with no meanings is a fence, not a reference.
- Suggested: Move the set contract to tools/engine/SETS.md. Give each story-group name a one-line meaning in surface.json; the generated table shows it. Add 'When the build says...' to AUTHORING: one row per message family, with its fix.
- Kept today by: surface.mjs --check (names only); meanings prose
- Where: `tools/packages/SPEC.md:264` (story group table: 79 names, 75 with no 'Why'); `packages/lbi/src/SPEC.md:59` ('What a set exports', cited by AUTHORING.md:355 as the full contract); `docs/working-on-a-story.md:112` (a good errors list exists only for publish)
- First check: **partly**. HOST table recounted: 79 rows, 75 with empty Why: holds. SPEC.md table sits at lines 264-346. Set contract in lbi's SPEC and the 51 message count not checked.

### The author's rules are split and not kept in step (medium, effort M) `guidelines-docs-7`

New. AUTHORING section 8 has 26 rules. AGENTS.md has 62 rule bullets, 20 of them under 'The shell and stories'. working-on-a-story.md keeps its own list of five. Rules that bind stories, such as identical shared hooks, ts/h on moves made by hand, and the sfx lines, are absent from section 8. Nothing ties the lists together.

- Why it matters: To find the rules that concern a story, an author reads AGENTS' sections on the relay, studio and releases, which the 46 KB limit already squeezes. Three hand-kept copies drift.
- Suggested: Make section 8 (or tools/packages/RULES.md) the one source of story rules, each with an id. AGENTS.md links the ids instead of repeating them, which also frees part of its 47 KB. rules.mjs warns when an id is missing on either side.
- Kept today by: prose only (check.mjs and lint.mjs enforce 14 of 26)
- Where: `tools/packages/AUTHORING.md:1193` (26 rules: 11 checked, 3 warned, 12 prose); `AGENTS.md:237` ('Keep the shared hooks identical', not in section 8); `AGENTS.md:240` ('Every write of a move by hand carries ts', not in section 8); `docs/working-on-a-story.md:87` (its own five-rule list)
- First check: **unverifiable**. Section 8 table has about 26 rows (28 table lines incl. headers) matching the claim. The 62-bullet AGENTS count and the omissions were not rechecked; ts/h rule is in AGENTS (the reviewer's line 240 plausible).
- Second check: **partly**. Counted '- ' bullets under AGENTS.md '## Rules every change must keep' by sub-heading, counted rows in AUTHORING section 8's table and in docs/working-on-a-story.md, and grepped AUTHORING for the three rules. Observed: AGENTS.md has 62 bullets under 'Rules every change must keep': The shell and stories 20, Sound 6, Shared rooms 8, Releases and files 7, Built files and data 6, Science and wording 6, The studio 8, Reporting 1. AUTHORING section 8 has 26 rules. docs/working-on-a-story.md has 48 lines that are list or table items, which is a count of lines, not a rule list I could separate. In section 8 the sound rule is present but covers only 'sound only through HOST.audio (sfxCue, sfxAct...)' (line 1198); the 'identical shared hooks' rule and 'ts and h on every move by hand' are absent from the table: they appear only elsewhere in AGENTS.md, and AUTHORING's only hits for sfxCue are API description. I did not find the sfx-lines-identical rule in section 8. I did not read working-on-a-story.md to see whether it lists those rules, so 'its own list' is only partly checked.

### No pictures, and the story map is not linked (low, effort S) `guidelines-docs-8`

New. The author's guides and engine SPEC contain no images. docs/maps/story.png, the map of how a story is put together, drawn for authors (maps README:45), is linked from none of them.

- Why it matters: Sets, frames, the rig and panes are spatial ideas. A picture of the template's states and of the build flow would save pages of prose for a scientist.
- Suggested: Embed story.png in AUTHORING section 1. Add three shot.mjs pictures of the template (chapter 1, chapter 2, explore with its panel) next to section 2.
- Kept today by: none
- Where: `docs/maps/README.md:45` (map made 'before writing or changing a story'); `tools/packages/AUTHORING.md:137` ('How it runs' told in prose only; no link to docs/maps)
- First check: **confirmed**. docs/maps/story.png exists and AUTHORING.md has no link to docs/maps (0 hits).

### The front page gives a story author no way in (low, effort S) `guidelines-docs-9`

New. README.md, the GitHub front page, never mentions AUTHORING.md, new.mjs or working-on-a-story.md. Its Developing section lists each story's build in turn and serves the app with npx http-server, in a project that has no npm.

- Why it matters: A colleague invited to write a story lands on README.md first and finds no path to the starter.
- Suggested: Add a five-line 'Write a story' section to README.md: new.mjs, relay --watch --build, publish.mjs, and links to AUTHORING.md and working-on-a-story.md. Replace the per-story build list with one line.
- Kept today by: none
- Where: `README.md:415` (Developing: AGENTS.md and the architecture page only); `README.md:428` ('npx http-server -p 8123 -c-1 .')
- First check: **confirmed**. README.md has no hit for new.mjs or AUTHORING; the front page gives no author path. npx http-server line not rechecked.

Open questions of the reviewer: Did the earlier review (stories.md:55) count hello as a standard story? Today it has timeline.json but no text.json and no @story-std, so either the count or the reading was off. Is working-on-a-story.md's by-hand path (copy hello, rename the key in e7_app.js) still meant for fork authors, or should it give way to new.mjs? The owner should say which path is official. Should SPEC.md stay the authority where it and AUTHORING differ (AUTHORING.md:91)? SPEC.md itself contradicts itself on needs (lines 62 and 68).

