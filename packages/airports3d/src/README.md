# The living network: its sources

This folder is the `src/` of the story package `packages/airports3d/`. What the globe draws (the set `world`, its parts and
their contract: params, places, budgets) is in `SPEC.md`; this file is about the story, its light, its camera and explore
mode. The author's guide is `tools/packages/AUTHORING.md`.

| File | What is in it |
| --- | --- |
| `timeline.json` | the chapters, the recording's timing and every timed change, in blocks: the camera, the sun, the Earth's dimming, clouds and planes, then the rest in time order |
| `text.json` | every word, by its key |
| `sets/data.js` | the numbers the story quotes, computed from the network (`AIRPORTS3D_DATA`), and where the sun stands at a day and hour |
| `sets/*.js` | the globe (`SPEC.md`) |
| `engine/e2_scene.js` | the globe's options (`GLOBE`), the clock the planes and clouds run on, the camera on a page |
| `engine/e3_story.js` | each chapter's words (`storyHTML`), the glide through the camera's and the sun's keys, the long flight (`FLY`), and what is worked out rather than placed: the path's flights, the towers' labels, the closures' steps, the sound cues on them (`storyTimed`) |
| `engine/e4_explore.js` | explore mode: the shared state (`XDEF`, `COLLAB_V`), the six tabs and the bar (`PANES`), picking, the globe in hand |
| `engine/e5_xr.js`, `engine/e6_panels.js` | the headset: the globe's size, a pick by the ray, the panel's rows, the keyboard |
| `engine/e7_app.js` | story and explore mode, the address's options |
| `test-data.mjs` | a check of every number the story quotes, the sun, a place's position, the timeline's keys, the recording's timing |

The network and its maths are cut from `packages/airports/src/sets/model.js` by `build.mjs` (`AIRNET`); that file is never
changed for this story's sake.

## Tuning the camera and the light

Both are rows of `timeline.json`, by story time (0 to 216 s; the page's clock shows the recording's, 0:00 to 3:51):

- `{ "t": 52, "on": "camera", "what": "globe", "ll": [lat, lon, height, tilt, heading] }`: the place looked at, the height
  over it in globe radii (0.7 to 3.2), how far the view leans back (0 to 60 degrees) and the way it looks (0 north, 90
  east). A longitude may run on past 180, so the globe turns one way.
- `{ "t": 52, "on": "world_sun", "what": "key", "v": -430 }`: the longitude the sun stands over, which falls as a day
  passes (360 a day, never back); `world_sunl` is its latitude. It is local noon where the two
  longitudes agree, sunset 90 degrees east of the sun.

The camera and the sun do not stop at their keys: they glide through all of them (`glide`), at the recording's pace, since
the story's own clock runs up to eight times faster in one sentence than in another. Move a key and the way through its
neighbours follows. Between 109.4 and 130.4 s of the recording the camera is the plane's: it flies the path of five
flights from behind and above (`FLY` in `engine/e3_story.js`: when, how long it slows at each airport, its tilt, height and
heading, and how far ahead of the plane it looks), so the timeline has no camera key there. The first key after it, and the sun's, say where the light goes on.

The last camera key is explore mode's first view (`GLOBE.explore`) and the last sun key the light its clock opens with
(`hour`, `day` in `XDEF`); `test-data.mjs` holds both together.

What the light is for: a network shows best against the night, a place by day. So the lit routes, the towers and the
closures have the night or the evening under them, with the day's edge in the picture wherever it can be, and the Earth
steps back (`world_dim`, at most 0.4) rather than going grey.

## The globe in explore mode

On a page the hand holds the ground (`engine/e4_explore.js`, "the globe in hand"): what is under the pointer stays under it
as one drags, scrolls or pinches, at every height.

| Hand | What it does |
| --- | --- |
| drag; a finger | turns the globe; let go while moving, it runs on a little |
| wheel; pinch | closer and further (0.05 to 5 radii), towards the pointer |
| Shift and drag, the right button; two fingers up or down | leans the view back |
| Shift and drag sideways; two fingers turning | turns the view round the place |
| double click | comes down there |
| the arrows, + and - (Shift: leaning) | the same from the keyboard |

The view leans back by itself as it comes down (`leanAt`: upright from 2.8 radii, 70 degrees at 0.05), so the way to a pick
ends at the runway with the horizon in the picture. Near the ground the camera stands on the land (`handGround`): it never
goes into a mountain, leans less where one would hide the place, and draws the lit routes thinner.

## Addresses

`#airports3d&t=60` (seconds of the recording), and explore mode: `#airports3d&explore` with `&tab=<airport |
path | hubs | communities | closures | globe>` (or as the tabs say it: `airports`, `paths`, `groups`), `&color=<plain | deg | btw | comm>`, `&pillars=<off | deg | btw>`, `&k=<airports
closed>`, `&iso=<community>`, `&q=<an airport, or A to B>`, `&hour=<0 to 24, UTC>`, `&dim` (the network brought forward),
`&at=<lat,lon,height,tilt,heading>` and `&nofly` (no flight to a pick, the light there at once).

```
node packages/airports3d/src/build.mjs && node tools/packages/scan.mjs   # after every change in src/
node packages/airports3d/src/test-data.mjs                               # the story's own test
node tools/packages/check.mjs packages/airports3d --load                 # the rules, then the story in a page and the headset's panel
node tools/engine/shot.mjs airports3d world --t 3                        # the globe alone in a picture
```
