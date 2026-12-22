# The living globe's maps: where they come from

Every map is measured, not drawn; the steps here only turn the sources into six cube faces, a mesh and a few small tables,
which go to `packages/airports3d/data/`. The sources themselves (about 1 GB) are not in the repository.

| What you see | Source | Terms |
| --- | --- | --- |
| Mountains, the sea's depth, the ground's mesh | NOAA National Centers for Environmental Information, *ETOPO 2022 15 Arc-Second Global Relief Model*, the 60 arc-second surface file, doi:10.25921/fd45-gt74 | public domain (US government) |
| The land's colour, the shallows' colour | NASA Earth Observatory, *Blue Marble: Next Generation* with shaded relief and bathymetry, through NASA GIBS | free to use, credit NASA |
| The cities at night | NASA Earth Observatory, *Black Marble 2016* (VIIRS day/night band), through NASA GIBS | free to use, credit NASA |
| The ground close up (`data/near/`): heights | ETOPO 2022 again, at its own 60 arc seconds | public domain |
| ... its colour, a texel about 1.6 km | *Blue Marble: Next Generation*, August 2004, at 1 km, through NASA GIBS | free to use, credit NASA |
| ... its lights at night | *Black Marble 2016* at 1 km, through NASA GIBS | free to use, credit NASA |
| ... its lakes, rivers and shores | the MODIS land and water mask at 1 km, through NASA GIBS | free to use, credit NASA |
| The clouds | VIIRS true colour of 22 September 2024 from Suomi NPP and NOAA-20, NASA GIBS: one real day's weather, the sun's glint and the ground taken out (21 March 2024 only helps to know the clear ground) | free to use, credit NASA |
| The sea's ice | AMSR2 sea ice concentration of 22 September 2024 (JAXA's instrument on GCOM-W1, NASA LANCE), read back from the picture NASA GIBS serves; its plates, leads and floes are drawn into it (`bake_ice.py`), their shapes are not measured | free to use, credit NASA and JAXA |
| The currents in the water | NOAA CoastWatch, geostrophic currents from satellite altimetry, one day of June 2026 (ERDDAP `nesdisSSH1day`) | free to use, credit NOAA |
| Lakes, and the coast where the land lies below the sea's level (the Caspian, the Netherlands) | Natural Earth, 1:10m lakes and ocean | public domain |
| Airports, routes, communities | the airports story's own data (`packages/airports/src/sets/model.js`: OpenFlights.org routes, 2014) | as that story: `docs/data-and-permissions.md` |

What is changed on purpose: heights are drawn 15 to 25 times too tall (`H` in `bake_relief.py`), or no mountain would show on a globe
this size; the clouds' height likewise; of the ground close up (`bake_near.py`) the broad shapes as much, and the small ones in wild
mountains less than those, or every valley would be a slot; the land's colours are graded; snow is laid on high ground where the relief
says so. The clouds drift as one picture and are no forecast. The currents' speed on show is far faster than life.

## Making them again

The raw folder's contents: `etopo.nc`, `bm/`, `night/` and `cl/` (GIBS tiles; `bm6/`, `bk6/` and `wm6/`: level 6, 80 x 40 tiles of 512,
of `BlueMarble_NextGeneration`, `VIIRS_Black_Marble` and `MODIS_Water_Mask`, a file `<row>-<column>`), `ice.png`, `currents.nc`, `lakes/`, `ocean/` (Natural Earth's shapes). Then, from
this folder (numpy, scipy, numba, Pillow with AVIF, netCDF4), each step a minute or less:

```
python3 bake_maps.py <raw> <work>        # the sources onto one grid
python3 bake_ice.py <raw> <work>         # the sea's ice, as floes
python3 bake_relief.py <raw> <work>      # heights, slopes, the way to the shore
python3 bake_land.py <raw> <work>        # the land's colour, snow, ice
python3 bake_sky.py <raw> <work>         # lights, depth, clouds, currents
python3 bake_comm.py <work> <comm.json> <colours.json>   # the communities' wash of colour
python3 bake_mesh.py <work> ../../data/ground.bin 90000
python3 bake_heights.py <work> ../../data <airports.json>
python3 encode.py <work> ../../data
python3 bake_near.py <raw> <work> ../../data maps       # the ground close up: its sources onto one grid (8 minutes),
python3 bake_near.py <raw> <work> ../../data heights    # its heights, after bake_mesh and bake_heights (3 minutes),
python3 bake_near.py <raw> <work> ../../data tiles      # its tiles (half an hour with two at once; names behind it make only those)
```

`near/` holds a file for each piece of 15 degrees that has land in it (`near/tiles.json` names them; `<face><i><j>`, each side of a cube
in six by six): four lengths, then four AVIF pictures: colour; the fall of the ground, east beside north; the way to
the water's edge beside the lights; and what the fine height adds to the coarse mesh's. A page fetches the few it needs when a
viewer comes near (`sets/near.js`), a headset and a phone none.

`comm.json` is one `[latitude, longitude, community, routes]` an airport, `airports.json` the airports' places in the same
order, `colours.json` the community colours, all from the airports story's model.
