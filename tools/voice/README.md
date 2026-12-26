# tools/voice: a synthetic narration for a story

`narrate.mjs` reads a story's words from the running app, speaks them with a synthetic voice (Kokoro-82M through
kokoro-onnx; German with Piper) and fits the story to the recording: it writes the story's `NARRATION_SYNC` and
`NARRATION_ENDS` and `packages/<key>/audio/narration.mp3`. Every story but the airports (a human recording) is narrated this way
with the American voice `af_heart`, the owner's choice (29 October 2026, from samples of several voices): the tour
(*The future*, `#lbi`) first, the other fourteen in v109 (3 November 2026). A story in two languages (the pass story, *Pass it on* / *Weitersagen!*) gets one
recording per language on one timeline: English with Kokoro's `af_heart`, German with Piper's Thorsten voice
(`de_DE-thorsten-high`; the owner: "piper thorsten for the german part sounds great"), since Kokoro has no German.

Nothing here goes into the app except the MP3s and the two tables: the models, the Python environment and the spoken
lines (WAV files) stay outside the repository.

## Setup (once)

1. A Python 3.10 or newer with kokoro-onnx, piper-tts and soundfile, in a virtual environment outside the repository:

   ```sh
   python3 -m venv ~/kokoro/venv
   ~/kokoro/venv/bin/pip install kokoro-onnx piper-tts soundfile
   ```

   kokoro-onnx brings onnxruntime, phonemizer and espeak-ng (as `espeakng-loader`), which turns the text into phonemes.
   piper-tts (tried with 1.8.0) brings its own copy of espeak-ng for the same job. Only the stories in two languages
   need piper-tts.

2. The model files, Kokoro-82M v1.0 as ONNX and its voices, into a folder outside the repository: `kokoro-v1.0.onnx`
   (325 MB) and `voices-v1.0.bin` (28 MB) from kokoro-onnx's release *model-files-v1.0*
   (<https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0>); the model itself is
   <https://huggingface.co/hexgrad/Kokoro-82M>.

   ```sh
   cd ~/kokoro
   curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
   curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
   ```

3. For German, Piper's Thorsten voice (high quality, 114 MB) and its settings, from Piper's voices on Hugging Face
   (<https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/high>), into a folder outside the
   repository (the same one is fine):

   ```sh
   cd ~/kokoro
   curl -LO https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/high/de_DE-thorsten-high.onnx
   curl -LO https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/high/de_DE-thorsten-high.onnx.json
   ```

4. ffmpeg (with libmp3lame) and Playwright with Chromium, as for the smoke test.

Tell the tools where things are with environment variables:

```sh
export VOICE_PYTHON=~/kokoro/venv/bin/python   # the Python with kokoro-onnx and piper-tts (default: python3)
export KOKORO_DIR=~/kokoro                     # holds kokoro-v1.0.onnx and voices-v1.0.bin
export PIPER_DIR=~/kokoro                      # holds de_DE-thorsten-high.onnx and its .onnx.json (default: KOKORO_DIR)
export VOICE_CACHE=~/kokoro/cache              # the spoken lines, both voices' (default: $KOKORO_DIR/cache)
```

(`KOKORO_MODEL` and `KOKORO_VOICES` name Kokoro's two files directly, and `PIPER_MODEL` Piper's `.onnx`, if they are
called something else or live elsewhere.)

## Narrating a story

Each tool serves the folder itself on a free port (`tools/lib/serve.mjs`); give an address (`http://127.0.0.1:8787/`,
where the relay serves it) only to read a page served elsewhere:

```sh
node tools/voice/narrate.mjs lbi --lines        # what will be read, what is left out, and how it is said
node tools/voice/narrate.mjs lbi --phonemes     # the same with espeak-ng's phonemes: check every doubtful word
node tools/voice/narrate.mjs lbi --dry --out /tmp/try.mp3   # speak and lay out, write nothing into the app
node tools/voice/narrate.mjs lbi                # write packages/lbi/audio/narration.mp3 and the tables, rebuild the story
```

Options: `--voice af_heart` (any Kokoro voice: `af_*` and `am_*` American, `bf_*` and `bm_*` British), `--speed 1`,
`--lang en-us`, `--skip .credits` (what is small print), a base address to read the story from a server of your own.

Then `len` in the story's `story.json` (the script prints the new length) and `node tools/voice/check.mjs <key>`; a
story package needs nothing more before it is published. The maintainers, at a release, as after any change to a story's
timing: the chapter times in `docs/narration-timings.txt`, `node tools/smoke.mjs` and `node tools/audio.mjs`, and `node
tools/narration.mjs` (it rewrites `docs/narration.md` with the new times).

`node tools/voice/check.mjs <key>` (about five minutes; `--quick` three slideshow stops instead of all) checks the
story in headless Chromium with the recording the page decodes: every line's words start 0.3 s after its cue and
nothing else is spoken, each chapter starts with its heading and its words end where `NARRATION_ENDS` says, before its
slideshow stop; the words on the panel are the ones the recording was made from; the clock follows the sound; a jump to a line lands the sound there; the slideshow waits at every
chapter's end with the voice finished, and Next goes on in step. How it sounds can only be heard.

**After a story's text changes**, run it again: only the lines whose words changed are spoken again (each line is cached
by a hash of what is said, the engine's voice, the speed and the language), the timeline is laid out afresh, and the
tables and the MP3s are replaced. `tools/pace.mjs` leaves a story with an MP3 alone, so this is how a narrated story is
re-timed. The airports story keeps its human recording: the script refuses to replace it (`--dry --out` still tries a
voice on it).

## The words a recording was made from

A sentence can change and the old recording stay: the panel then says one thing and the voice another, and nothing showed
it. So since 25 December 2026 `narrate.mjs` writes `packages/<key>/src/recording.json` with every recording: one
fingerprint for each line it read, by language and chapter, and the recording's own; since 26 December 2026 also when each
line came in the story, where the chapters were, and the table the recording plays by (`at`, `times`). The checks read the words again as
`narrate.mjs` does (one reader, `tools/voice/words.mjs`) and compare:

- `node tools/voice/check.mjs <key>` **refuses** the story and names the sentence that changed: it is the recording's test
  (`--words`: this alone, without the timing).
- `node tools/packages/check.mjs packages/<key> --load` **warns** with the same sentence. It does not refuse, because an
  author without the voice's tools must still be able to show a story; the maintainer can record it afterwards.
- `node tools/voice/words.mjs <key>` says only this, in about 20 seconds.

The times count too: where every word is as it was but a line comes at another moment, or a chapter begins at another one, the
recording would run beside the picture, and the same checks say it. A record from before, without times, is not asked for them.

Of the words only the words count: another form of a dash, an apostrophe or a quotation mark is the same line, and a change of a
pronunciation (`say.json`) is not seen. The file is in `src/`, so writing it reaches no device. It is never edited by hand.

For a recording `narrate.mjs` did not make (a person's voice, or one put in by hand), listen to it, and when it says today's
words write the record: `node tools/voice/words.mjs <key> --record "<how you know>"`.

The recordings that were there before had no record. On 25 December 2026 each story's words were read from the app as it
was at the commit its recording came with, and again as they are today: where the two agree, today's words were recorded.
One had been made from other words: *The living muscle* (recorded: fibres *scattered all through your biceps*; the panel:
*through one part of your biceps*); that line was spoken again the same day. Two cannot be known: `airports`, whose recording is a person's and older
than the page its words can be read from, and `airports3d`, which plays the same recording to words of its own. For a
recording with no record `check.mjs` says so in a `note`, and `tools/voice/check.mjs` too.

## A story package

A story package (`packages/<key>/`, `tools/packages/SPEC.md`) is narrated the same way, by its key (`node
tools/voice/narrate.mjs ppicell`): its table is in `packages/<key>/src/engine/e3_story.js` (the template's one-line
`NARRATION_SYNC` is taken too), its recording goes to `packages/<key>/audio/narration.mp3`, and the script builds the
package and runs `node tools/packages/scan.mjs` afterwards, so the index lists the recording (the package plays it only
then). Its own pronunciations go in its folder, `packages/<key>/src/say.json`, as every story's (below). No `len` in `stories/list.js`: the
package's `story.json` has its own; no `VERSION` bump (a package changes without a release).

A story whose `src/timeline.json` holds a `narration` (the narration as data, the airports pilot of 7 December 2026;
`tools/engine/SPEC.md`, "The narration as data") keeps its two tables there, not in `e3_story.js`: the script then writes
the new pairs and ends into that file's `narration` (`narrationWrite` in `tools/engine/timeline.mjs`: its `about` and the
rest of the file kept, the table checked first and a bad one refused with the file left as it was), then builds and
scans as for any package. `tools/pace.mjs --write` does the same with its pairs. airports holds one (its recording is a
person's, which the script refuses to replace), and since F6 (8 December 2026) every story made from a template does,
starting with the story's own clock (`[[0, 0], [<end>, <end>]]`, no ends); the script writes a voice's there. With
`--dry` it prints the file's `narration` as it would be written and writes nothing: run that first and read it. A fault
in the file (the last chapter's end moved, the last pair not: the build refuses it too) or a voice laid out on chapters
the file no longer has (the page served from before a change) is said in the check's own words, exit 1, nothing
written: write the narration as the build asks (`[[0, 0], [<end>, <end>]]`, no ends), build, and run it again. A
two-language `ends` (the later of each chapter's) is tested by `node tools/engine/test-timeline.mjs` on a copy of
airports' file.

Proven end to end on 8 December 2026 (F6, `tools/engine/SPEC.md`, "The templates' narration (F6)"): a story made with
`node tools/packages/new.mjs` in a scratch copy of the app, `--lines`, `--dry`, the real run (Kokoro set up as "Setup
(once)" says) and `node tools/voice/check.mjs <key>`, all of it passing; the recording unheard.

A story with a script (`src/script.mjs`; `tools/story/README.md`, "The script") is written there: its words are the script's
`say` lines, and `node tools/story/score.mjs <key> --speak` lets the same voice say each new line to learn how long it takes
(`src/voice.json`: a line's length and where its sentences begin), so the pictures are laid out on what will be heard. How a word is
said is one file for both, `say.mjs`; `sentences.py` finds where a sentence begins in a spoken line, by its pauses (the sentences themselves are handed to it, as the
script counts them). Then
build, and render the recording with `narrate.mjs` as above; `score.mjs` says when it no longer fits.

## A story in two languages

A story that lists its languages (`LANGS`) and switches with `setLang(l, false)` (the pass story) is read in each, as
`tools/narration.mjs` reads it, spoken in each and laid out on **one** timeline, so the story's clock, its slideshow
stops and a shared room's station clock are the same in either language:

```sh
node tools/voice/narrate.mjs pass --phonemes             # both languages (--only de for one)
node tools/voice/narrate.mjs pass                        # packages/pass/audio/narration.mp3, packages/pass/audio/narration-de.mp3, the tables
node tools/voice/check.mjs pass --quick                  # English (the page's language in headless Chromium)
node tools/voice/check.mjs pass --quick --lang de        # German
```

- Each language has its voice: English Kokoro's `af_heart` (the first language takes `--voice`, `--speed` and
  `--lang` as above), German Piper's `de_DE-thorsten-high`. `--de-voice NAME` picks another Piper voice (a name looked
  up in `PIPER_DIR`, or a path to its `.onnx`), `--de-speed 1.1` speaks faster, and `--de-engine kokoro --de-voice ...
  --de-lang ...` would use Kokoro instead (`--en-voice` and so on work as well).
- The story is cut into stretches at every spoken line in either language. Each stretch lasts the longest of 1.1 times
  its story time, the English line plus its pause and the German line plus its pause. Where one language reads two
  cues as one line and the other as two (the English title runs on into the lower-case subtitle; the German title ends
  with an exclamation mark), that line spans both stretches and only needs the two together to be long enough.
- `NARRATION_ENDS` is where each chapter's words end in the later of the two, so a slideshow stop waits for either.
- Each language gets its own recording, levelled on its own, both as long as the later one needs: the first language's
  is `packages/<key>/audio/narration.mp3`, another's `packages/<key>/audio/narration-<lang>.mp3`. The story plays the one of the language
  on show and changes it in place when the language is switched (`audioLang` in `packages/pass/src/engine/e7_app.js`); a
  missing file leaves that language silent, as before.

## What is read

- Each chapter's lines, as `tools/narration.mjs` lists them: the text under each `data-at` cue, at its story time. A
  line the timeline's data times (`data-line`, its `data-at` empty) is read at its `line` event's time, the story's own
  (F6; before, such a line was read at its chapter's start); one no event times never shows and is left out. Its time
  comes from the story's timed elements (`ST.items`): where they cannot be read, the tools say how many lines then read
  at their chapter's start. The
  chapter's heading (its `h2`, or the title's `h1`) is read as a short announcement, with a longer pause after it.
- A line that carries on the one before (it starts in lower case, the one before has no full stop) is read with it:
  *A glimpse into the future* / *of network medicine* is one sentence.
- A figure and its caption (`<b>23</b><small>chromosomes</small>`) read as one phrase; a bold name and its text
  (`<b>Shape</b>A city's layout ...`) with a colon between. A line without an end gets a full stop, or a comma when it
  runs on into a figure or ends on a word like *to* (in German, *und*, *zu*, *der* and the like).
- Left out: small print (`.credits`: the credits and citations under each chapter, and the closing *Thank you* with
  the web addresses) and buttons (*Explore the scenes*). `--lines` lists what is left out.

## How it is said: `say.json`

The panels keep their text (British spelling, as everywhere but the qubits and ovary stories); `say.json` only changes
what is spoken. `units` after a number (`511 keV` -> *511 kilo electron volts*: Kokoro said *kee vee*), `words` as whole
words (abbreviations that read badly: `ATP` -> `A-T-P`, since *A T P* came out as *uh T P*; `PET` -> *pet*; names
respelt: `Menche` -> *Mensha*), `symbols` anywhere (`%`, `×`, `≈`, `±`, `<`, `>`, `=`, Greek letters) and `patterns`
(regular expressions: `5–10` -> *5 to 10*, `In 2021` -> *In twenty 21*, so years read the American way). A story's own
entries come first: since 20 December 2026 (the second modularity review, row 5) in its own folder,
`packages/<key>/src/say.json` (the same kinds, its German in a `de` section of its own; out of the package's fingerprint,
so a change there reaches no device until the narration is made again), so a new story's words need no line in `tools/`;
an entry left in `say.json`'s `stories.<key>` is still read, after the folder's. Kokoro reads most numbers with thousands separators, `%` and most words well, but
not all (`3,214 airports,` came out as *three, two hundred fourteen*: the pass story's English entries drop the
separator); check every line with `--phonemes` for capitals, digits, symbols and units, since nobody may be able to
listen where this runs. espeak-ng's phonemes are IPA: `ˈeɪtˈiːpˈiː` is *A-T-P*, `ɐ` an unstressed *a* (the article).

The top of `say.json` (`global`, `stories`) is English. Another language's rules have a section of their own (`de`,
with its own `global` and `stories`), so English rules never touch German text and the other way round. espeak-ng's
German reads German numbers (`3.214`, `0,5`, years) well; the German entries respell what it gets wrong (`Nachbar` ->
`Nachbaar`, *Nachbar* with a short *a*; `Zellkern` -> `Zell-Kern`; units such as `MHz` -> `Mega-Hertz`), read
brackets as commas (a pause, as a reader would) and, where no spelling makes espeak-ng stress a word right, give
Piper its phonemes in `[[...]]` (espeak-ng's German IPA, as `--phonemes` prints it: `Mukoviszidose` ->
`[[mˌuːkoːvɪstsiːdˈoːzə]]`, `Human Protein Atlas` in English sounds). Only Piper reads `[[...]]`. For Piper,
`--phonemes` shows a word espeak-ng takes for another language with its switch (`(en)flˈaɪts(de)`: Piper says it with
those phonemes) and marks a phoneme the voice does not know with `?` (Piper leaves it out).

## The timing

The story's animation stays in story time (`CH`, `data-at`, the tracks); `NARRATION_SYNC` maps the recording's clock to
it, and here it is built from the audio:

- the story is cut into stretches at every spoken line and at each chapter's start and end (cues without words, such as
  a figure appearing, are stretched with the line before them);
- a stretch lasts in the recording the longer of 1.1 times its story time (as `tools/pace.mjs`, so no animation is
  rushed) and 0.3 s + its line's audio + a pause (0.5 s; 1 s after a heading). Its line starts 0.3 s after its cue, as
  its text fades in, and a stretch slowed a lot runs its first 0.6 s at the light pace, so the text is there at once;
- a chapter's last line also leaves room for the slideshow: its words end at least 0.25 s before the chapter's stop
  (`narrT(b - 0.7)`), and the last 0.7 s of story time before the chapter's end run at the light pace. So a stop never
  cuts a line; `NARRATION_ENDS` (where each chapter's words end, to 0.05 s) lets the voice finish there anyway, as the
  airports' recording needs.

The recording is the lines placed on that timeline (24 kHz from Kokoro, 22.05 kHz from Piper), levelled to -16 LUFS
with peaks under -2.5 dB (ffmpeg's loudnorm, two passes), as a mono 44.1 kHz MP3 at 64 kbps, padded with silence to
1.1 s before the story ends (a longer file would stretch the story's timeline). The script checks the words' ends
against the recording itself (silencedetect) and that no line runs into the next.

Piper speaks a line sentence by sentence (`piper.py`): the sentences are joined with 0.25 s of quiet (about the pause
Kokoro leaves between two sentences of a line), and the quiet Piper leaves before a line (up to a quarter of a second)
is trimmed to 20 ms, as Kokoro's lines start, so the words start where the layout puts them. Piper's lines are cached
by a hash of `piper`, the voice, the speed, the language (the voice's espeak-ng language), that pause and the text.

## Licences

Kokoro-82M (hexgrad), the model and its voices, is Apache-2.0; kokoro-onnx, which runs it, is MIT. The recordings
it makes are ours to use; the story's credits say the narration is a synthetic voice (Kokoro). espeak-ng and
phonemizer (GPL-3) only run here, offline, to make the phonemes: nothing of them goes into the app, and neither do the
model or these tools.

Piper (piper-tts, GPL-3.0-or-later since its 1.3 release, with its own copy of espeak-ng) likewise only runs here,
offline: nothing of it goes into the app. The Thorsten voice's model card
(<https://huggingface.co/rhasspy/piper-voices/blob/main/de/de_DE/thorsten/high/MODEL_CARD>) says: dataset Thorsten-Voice
(<https://github.com/thorstenMueller/Thorsten-Voice>), licence CC0; training: finetuned from the U.S. English lessac
voice (high quality). Piper's voices repository is marked MIT. The lessac voice's own model card gives its dataset's
licence as the Blizzard 2013 Lessac data's
(<https://www.cstr.ed.ac.uk/projects/blizzard/2013/lessac_blizzard2013/license.html>), a research licence (research
purposes only, no commercial use). Whether that reaches a German voice finetuned from it is not settled; the app is
non-commercial outreach. The owner decides (`docs/data-and-permissions.md`). A story narrated with it should say in its
credits that the German narration is a synthetic voice (Piper, Thorsten). See `docs/data-and-permissions.md`.

## The script

A story's speech sounds like a human scientist speaking to a general audience (the owner, 23 November 2026; `AGENTS.md`,
"Conventions"). The voice does not read the panel: each spoken line is the `data-say` of the panel line it belongs to
(`narrate.mjs` speaks it, `check.mjs` checks it, the headset's subtitles show it), and `data-say=""` keeps a line
silent (headings, the title, captions; `.credits` is never read).

- One speaker talking to the listener: "we" and "you", questions, short sentences, one idea each.
- One running image through the story (Back into the cell: a house with rooms, walls and doors), the proper terms
  introduced once and kept on the panel and labels.
- Round numbers in speech ("eight in ten", "about 3,000"), computed from the data like the panel's exact ones.
- Point at the picture ("watch every dot fly home", "this one, GRB2"); each chapter ends on the next one's question.
- The panel keeps key points and exact numbers. Each line's `data-at` is the scene moment it speaks to; `narrate.mjs`
  stretches the story between them.
- Narration scripts are written on Fable (`CLAUDE.md`, "Keeping token use down"). `packages/ppicell` is the example.

