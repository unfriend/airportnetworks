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
| `engine/e2_scene.js` | the globe's options (`GLOBE`), the clock the planes and clouds run on, the camera on a page and the middle of the picture beside the panel (`freeMiddle`), the page's card (`PAGECARD`) |
| `engine/e3_story.js` | each chapter's words (`storyHTML`), the glide through the camera's and the sun's keys, the long flight (`FLY`), where the labels go (`placeLabels`), and what is worked out rather than placed: the path's flights, the towers' labels, the closures' steps, the sound cues on them (`storyTimed`) |
| `engine/e4_explore.js` | explore mode: the shared state (`XDEF`, `COLLAB_V`), the six tabs and the bar (`PANES`), picking, a path flown leg by leg (`TOUR`), the key of the colours and towers (`keyDraw`), the globe in hand |
| `engine/e5_xr.js`, `engine/e6_panels.js` | the headset: the globe's size, a pick by the ray, the panel's rows, the keyboard |
| `engine/e7_app.js` | story and explore mode, the way back to where the story was left (`APP.left`), the address's options |
| `test-data.mjs` | a check of every number the story quotes, the sun, a place's position, the timeline's keys, how fast the camera turns, the recording's timing |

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

The camera and the sun do not stop at their keys: they glide through all of them, at the recording's pace, since the story's
own clock runs up to eight times faster in one sentence than in another; the lines and labels come and go at that pace too
(`fadeVal`). The camera's way is then evened out over the second
or so about each moment (`SOFT` in `engine/e3_story.js`), so neither a key nor a change of pace is felt. Move a key and the
way through its neighbours follows. `test-data.mjs` flies the whole way a tenth of a second at a time: at most 15 degrees a
second of the recording, that speed never changing by more than one from a tenth to the next; it says where it is worst.
Nor does the view ever come to a stop before the end (the test holds that too): where it turns back, one of its values
(the latitude, the height, the heading) is still under way.

Between 109 and 132.4 s of the recording the camera goes with the plane (`FLY`): the timeline has no camera key there, and
`flyCam` works one out every half second from the plane's own way, evened out more than the plane's, so that it stops at no
airport and the globe passes below without wheeling. The keys before and after it have to be in reach of where that way
begins (Ushuaia) and ends (Tiksi).

The picture's middle is the middle of what the panel leaves free: a place looked at stands there on a page, and in the middle
of the screen on a phone. A label whose place is behind the panel, a caption or the bar, or so near the globe's edge that its
ground is seen edge on, fades out; none is pushed to an edge. A tower's label stands beside its top with a fine line to it;
in a headset, which draws each label by itself, only towers well apart are named.

The card beside the globe is dark glass whichever of the shell's looks a device has (the engine's part `pageCard`, this story's
own rules in `PAGECARD`, `engine/e2_scene.js`), as
what is behind it is space. It is as tall as what the chapter has said so far and not there before the first
word; every line has its place from the start. A phone shows the picture alone, with the number a chapter counts and the
communities' names over it (`bigNumber`, `keyDraw`).

The last camera key is explore mode's first view (`GLOBE.explore`) and the last sun key the light its clock opens with
(`hour`, `day` in `XDEF`); `test-data.mjs` holds both together.

What the light is for: a network shows best against the night, a place by day. So the lit routes, the towers and the
closures have the night or the evening under them, with the day's edge in the picture wherever it can be, and the Earth
steps back (`world_dim`, at most 0.4) rather than going grey. For the communities the view goes west from Alaska, once
round to Europe, and the night with it, so every region is seen in its colour: `world_wcomm` lasts until Europe is there.

## The globe in explore mode

On a page the hand holds the ground (`engine/e4_explore.js`, "the globe in hand"): what is under the pointer stays under it
as one drags, scrolls or pinches, at every height. Only over the whole globe a hand going sideways spins it as one would a
globe on a table, without tipping it towards a pole (`orbitDrag`).

| Hand | What it does |
| --- | --- |
| drag; a finger | turns the globe; let go while moving, it runs on a little |
| wheel; pinch | closer and further (0.1 to 5 radii), towards the pointer |
| Shift and drag, the right button; two fingers up or down | leans the view back |
| Shift and drag sideways; two fingers turning | turns the view round the place |
| double click | comes down there |
| the arrows, + and - (Shift: leaning) | the same from the keyboard |

The view leans back by itself as it comes down (`leanAt`: upright from 2.8 radii, 70 degrees at 0.1), so the way to a pick
ends at the runway with the horizon in the picture. Near the ground the camera stands on the land (`handGround`): it never
goes into a mountain, leans less where one would hide the place, and draws the lit routes thinner.

A path in the Paths tab is lit by day: where the clock has night, the light is turned to the nearest day and goes along with
the flight (`pathLon`; each person's own, never in the shared state, and not in a headset); the other tabs have the clock's
light. A stop is named as its flight comes there, and an end that is round the back has its name beside the globe's edge.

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
