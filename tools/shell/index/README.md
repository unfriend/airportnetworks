# The parts of `index.html`

`index.html` (the app shell: its head and style, the page, the `HOST` script) is these files joined in the order of
their names, byte for byte, by `node tools/paste.mjs`. Edit a part here, never `index.html` itself, then run
`node tools/paste.mjs` and commit both (`--check` says when they are out of step). A `.js` part is script alone, an
`.html` part holds a tag line. `tools/release.mjs` writes its stamps into the parts that hold them, then pastes.
`node tools/paste.mjs --list index.html` shows which lines each part holds; `--where index.html:<line>` finds a line.
