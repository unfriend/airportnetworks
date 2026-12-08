# Developer notes: the page and the tool

A note is a voice recording with pictures, pins and context, kept on the relay (`tools/notes/SPEC.md`).

## The page

Open `<relay>/notes/` (for example `https://stories.lab.lbi-netmed.com/notes/`). It asks once for the relay's password
and keeps it on that device. Notes are listed newest first (New, Done, All) and refresh every 15 s. Open a note to
listen, see its two pictures (press one to enlarge), follow the transcript's and the pins' times, then Mark done,
Copy as Markdown (paste it to Claude Code) or Delete (press twice within 3 s). A closed note has Open, Mark done (or Mark new) and Delete beside each
other, so it can be handled without opening it; *Mark all done (n)* in the header marks every new note the list shows
done, after a second press within 3 s. `?relay=https://...` picks another relay.

## The tool

```sh
export NOTES_TOKEN=<the relay's password>        # never printed or written
export NOTES_RELAY=https://stories.lab.lbi-netmed.com   # the default
node tools/notes/notes.mjs list [--all]
node tools/notes/notes.mjs pull <id|new> [--out dir]          # note.json, audio, pictures, note.md
node tools/notes/notes.mjs transcribe <id|new> [--model small] # then prints note.md
node tools/notes/notes.mjs done <id>
node tools/notes/notes.mjs perf <run id>                       # a run log's table: per chapter, the 10 worst seconds
node tools/notes/notes.mjs hands <run id|log.json> [--who name] # a run log's hand lines (v330), every 10 s
```

Run logs (developer mode, *Record a run* on the headset menu's Debug tab or the small button over the note button) are
listed by `list` and on the page under the notes; `pull <run id>` writes `log.json` and `perf.txt`.

*Record every device* (v330, developer mode, in a shared room: the Debug tab beside *Record a run*, or the Shared dialog)
makes every device in the room record a run log, developer mode or not, for 30 minutes at most; switched off, each ends and
sends its log, a second after the one before it in the members list. `list` marks those runs `room (Record every device)`;
the relay keeps the newest 200 of them (30 days at most), apart from the automatic runs' 60. A device that cannot send its
log keeps it in memory and sends it again every 30 s, also after a new run began (a reload loses it). For stray hands: switch it on, leave the room as it is for a minute or two (the hanging hands in
view), switch it off, then `hands <run id>` for each headset's run. Every run log carries the two hand lines every 10 s:
`hands sent` (a headset's own: `worn` 0 or 1, the presences sent, and per controller `trk`, `in` (in the last presence),
`why` not, `mv`/`deg` its largest move in mm and degrees) and `people drawn` (per other member: presences heard `n`, the
longest `gap`, `nh` the rays in its last presence, and per hand (`h0`, `h1`: list places, not left and right) `st` its still age in s, `k` its fade (0 gone), `mv`/`deg`; the grips `g`). Since v331 `deg` is the true angle: in
v330's logs a still hand read 1.2 to 2.9 degrees from rounding alone (and, by the same fault, did not fade). A hand with `k=0` and
a growing `st` here, whose headset's own run says `worn=0` with that controller `trk=1 in=1`, is a controller lying tracked
on an unworn headset. Every field: `docs/agents/shell.md`, "Run logs", **Hand logs**.

`transcribe` runs `tools/notes/transcribe.py` (faster-whisper, CPU, English or German found by itself). It uses
`uv run` when `uv` is there, else `python3 -I` with `pip install faster-whisper`; ffmpeg support comes with the package.
