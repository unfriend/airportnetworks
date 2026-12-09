# The headset camera check (9 December 2026)

Bench scripts that asked whether a web page can get the picture of a Quest's passthrough camera. Written up as part 58 of
`docs/headset-runs-2026-12-08.md`: through WebXR (`camera-access`) it is refused; through the webcam route
(`getUserMedia`) two cameras are given once the wearer allows it. Nothing in the app changed. Each file is the body of an
async function `(api, args)`, as `bench.mjs script <file>` takes it (`tools/bench/SPEC.md` 14).

| File | What it does |
|---|---|
| `cam-a.js` | Part A, read-only: whether the browser has `XRWebGLBinding.prototype.getCameraImage`, `XRCamera` and `XRView.prototype.camera`, what the permissions policy and the camera permission say, what `enumerateDevices` lists. |
| `cam-b1.js` | Part B, the WebXR route: wraps the page's `navigator.xr.requestSession` for one ask (in memory only) so the next AR session asks for `camera-access` as an *optional* feature, then ends the session so the adb helper presses Enter AR. |
| `cam-b2.js` | Part B, read-only: what the session that asked got (features, `view.camera` in a few frames, the permission). Only numbers leave the page. |
| `cam-b3.js` | Part B, the sharper ask: the same wrap with `camera-access` as a *required* feature; if refused, the shell's own ask goes out unchanged in the same press. Read with `cam-b2.js`. |
| `cam-c.js` | Part C, the webcam route: `getUserMedia({ video: true })`, the cameras listed, their sizes and rates, whether each picture is live (an 8 x 8 mean read twice). No picture leaves the headset. |
| `cam-d.js` | Part D: the camera running while the AR view is on, one camera at 1,728 x 1,728 and both at 1,280 x 1,280; the video frames a second and the session's own frame rate before, during and after. The video is only decoded, never drawn. |
| `cam-e.js` | Part E: one still of one camera, shrunk to a JPEG, returned in the step's answer. |

**Order they ran in:** A; B (`cam-b1.js`, `cam-b2.js`, then `cam-b3.js`, `cam-b2.js`); C; D; E.

**Command form** (the test relay needs `--bench-scripts` on and the page in bench mode; `<name>` is the headset):

    node tools/bench/bench.mjs script tools/bench/camera/cam-a.js --need any --with asis --hs <name> --limit 30 --wait 120 --json

`cam-d.js` takes `--need ar`; `cam-e.js` takes `--args '{"i":0,"size":640}'`. Parts B1 and B3 end the AR session; the adb
helper then presses Enter AR (a Quest's AR ladder is not stepped).

**Read before running:**

- Part C raises a question in the headset (the browser asks the wearer to allow the camera). Someone has to answer it, and
  it may take the page out of AR (not known whether the question does it or leaving AR to answer does).
- Part E returns a picture of the room. Run it only at the owner's word. Its picture stays in that job's record on the
  relay; it never goes into the repository, a note, a log or the logbook.
- **The camera permission is kept.** Once the wearer has pressed Allow in part C, the browser keeps *granted* for the test
  site's origin (`https://stories.lab.lbi-netmed.com`). Until it is reset there (the Quest Browser's site settings for that
  site: Camera), any page of the site, and so any bench script from someone holding the relay's password while
  `--bench-scripts` is on and the page is in bench mode, can read both cameras without a further question. On q3u this has
  been so since 9 December 2026.
