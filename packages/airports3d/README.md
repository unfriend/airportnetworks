# The living network (`#airports3d`)

Network theory told with the world's airline network on a living globe: real relief, sea and clouds, day and night, and
planes that fly its routes. The same eight ideas as Network theory: Airports (`#airports`): nodes, edges, degree, hubs,
shortest paths, betweenness, communities and robustness; then the network is yours to explore, from the whole globe down to
a single runway. Days pass as the story is told: the sun comes up over the Atlantic, the airports light up in Europe's
dusk, the routes and the towers of the hubs stand in its night, a trip from Ushuaia to Tiksi flies over sunlit land from a
dawn to an evening, the regions pass in their own colours as the evening goes west round the globe, and the hubs are closed
by night until a last dawn finds the network whole again.

- **Made by**: the app's authors.
- **Voice**: a human recording, the one of Network theory: Airports. `audio/narration.mp3` is a copy of
  `packages/airports/audio/narration.mp3`, byte for byte, with its timing (`src/timeline.json`, `narration`), so the
  chapters, their times and what is said are that story's.
- **Data**: the network is that story's too, taken from its `src/sets/model.js` by the build: OpenFlights as it was in 2014
  (3,214 airports, 18,858 non-stop routes), its statistics computed with NetworkX on the full graph. Every number shown is
  computed from it as the page runs (`src/sets/data.js`). The Earth: relief NOAA ETOPO 2022, land NASA Blue Marble, night
  lights NASA Black Marble, clouds NASA VIIRS (22 September 2024), currents NOAA, sea ice JAXA AMSR2 through NASA GIBS,
  lakes Natural Earth.
- **Permission**: open data (OpenFlights under the Open Database License, the rest public or free to use with its source
  named); the story's last panel names them all.
- **Not to scale**, and the Globe tab says so: heights are drawn about 20 times and planes some thousand times larger than
  life, and the planes keep to no timetable. The sun is right for the time and day shown.

Its sources are `src/` (`src/README.md` says what each file is for).
