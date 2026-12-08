The font files the Bliss XP room's generator (`tools/studio/xp/make.mjs`) draws with, vendored on 8 December 2026 (row M1
of `docs/plan-2026-12-08.md`; the owner: "can we vendor in these fonts or use fonts that can be vendored in?") so that
`make.mjs` and its `--check` need no fonts on the machine (checked with Chromium given an empty fontconfig: the same
result). Two are the files whose own outlines the 3D letters are made of (`FONTS` with `letters`; `kit.js` `XP.FF`); the
others are the faces the pictures' text is drawn in (`kit.js` `XP.FACES`, loaded into the generator's page as web fonts:
the faces the machine's fontconfig gave for those families when the room was made, and Liberation Serif Bold for
Chromium's generic serif, the info sign's "i"). Each is copied unchanged from Debian's packages, byte for byte the file
the room was made with (`FONTS`' `made`, which keeps each file's version, size and SHA-256):

| File | Font and version | Debian package | Bytes | Used for | Licence |
| --- | --- | --- | --- | --- | --- |
| `LiberationSans-BoldItalic.ttf` | Liberation Sans Bold Italic 2.1.5 | `fonts-liberation` 1:2.1.5-3 | 409,108 | 3D letters, pictures | SIL OFL 1.1 |
| `LiberationSans-Bold.ttf` | Liberation Sans Bold 2.1.5 | `fonts-liberation` 1:2.1.5-3 | 414,568 | pictures | SIL OFL 1.1 |
| `LiberationSerif-Bold.ttf` | Liberation Serif Bold 2.1.5 | `fonts-liberation` 1:2.1.5-3 | 370,196 | pictures | SIL OFL 1.1 |
| `DejaVuSans-Bold.ttf` | DejaVu Sans Bold 2.37 | `fonts-dejavu-core` 2.37-8 | 708,920 | 3D letters, pictures | Bitstream Vera and Arev |
| `DejaVuSans.ttf` | DejaVu Sans 2.37 | `fonts-dejavu-core` 2.37-8 | 759,720 | pictures | Bitstream Vera and Arev |
| `DejaVuSansMono.ttf` | DejaVu Sans Mono 2.37 | `fonts-dejavu-mono` 2.37-8 | 343,140 | pictures | Bitstream Vera and Arev |
| `DejaVuSansMono-Bold.ttf` | DejaVu Sans Mono Bold 2.37 | `fonts-dejavu-mono` 2.37-8 | 334,268 | pictures | Bitstream Vera and Arev |

Upstream: Liberation https://github.com/liberationfonts, DejaVu https://dejavu-fonts.github.io/.

**Licences.** Liberation: the SIL Open Font License 1.1 (`LICENSE-Liberation.txt`, the licence section of Debian's
`/usr/share/doc/fonts-liberation/copyright`; the fonts' own name tables name the same licence). DejaVu: the Bitstream
Vera licence and the Arev fonts' licence, DejaVu's own changes in the public domain (`LICENSE-DejaVu.txt`, the licence
text in the fonts' own name table, entry 13: Debian's `/usr/share/doc/fonts-dejavu-core/copyright` text with the Arev
section as well). Both allow redistribution with other software: the SIL Open Font License lets the fonts be "used,
studied, modified and redistributed freely as long as they are not sold by themselves" and "bundled, embedded,
redistributed and/or sold with any software"; the Bitstream Vera and Arev licences grant the right "to reproduce and
distribute the Font Software ... and/or sell copies", never a typeface sold by itself, with their notices kept, and
renamed only if modified.

Only the generator reads them (it serves them to its own page as `/xp-fonts/<name>.ttf`): they are never in `sw.js`
`SHELL`, the relay's `APP_FILES` or `APP_DIRS`, or anything the app loads. Never edit them; to make the room from another
version, put the new file here and update `FONTS`' `made` on purpose (`tools/studio/xp/README.md`).
