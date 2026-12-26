# What we learned building San Diego

## Heights

- **The newest scan may not be in the usual store.** The store of US scans that `measure` reads can be years behind, and then new towers come out as the low buildings that stood there before. So `builder/usgs.mjs` asks the [3DEP index](https://index.nationalmap.gov/arcgis/rest/services/3DEPElevationIndex/MapServer/24) for a newer scan of any US place, and reads its plain files. Each file says which grid and unit it uses. That can be several gigabytes and take half an hour. A newer scan that misses half the map, or is over 25 GB there, is passed over, and `measure` says so.
- **Count what is drawn on the far shore.** Past the limit, the builder first leaves out buildings across the water from the center, so a whole district there can come out nearly empty. With `--near` or `--mid`, the builder fills the map around those spots, the opening view and every building with its own file instead. Compare each district with the map, not only the total.
- **A tree can pass for a tower.** Where a scan doesn't mark plants, a tall tree over a low roof can become a tower on it. `isRoof` in `measure` asks that a tower's points lie level with those beside them, as a roof's do and leaves don't. A whole small roof under a tree can still read too high.
- **Look for towers drawn twice.** The map can draw a building's base and its towers as separate outlines. `measure` leaves out any part of an outline where the map already has a building in sections, so the towers' roofs don't count for the base too.
- **A new scan still catches buildings half built.** Compare the floors on the map with the measured height. A tower under construction comes out too low, sometimes with a crane above it, and a newer building is an empty lot. An empty lot can also mean the building was torn down, so check each one by hand. A scan can leave out a military base too, which then keeps estimated heights.
- **Check what a published height is measured from.** If a city's older towers are all listed taller than the scan's roofs by about the height of their streets above the sea, the list counts from the sea. Keep the scan's heights.

## Shapes

- **Some landmarks ask for approval of commercial use of their building.** Keep such a landmark to a few plain blocks, and don't make it the subject of the share pictures.
- **Bridges have no posts in the water.** The builder draws them only on land. A script in `site/scripts/art/` can add the piers where the laser scan hit them: look for returns beside the road and well below it.
- **The middle of a curved bridge can be open water.** The tour counts a stop within 150 m of its shape, and flies to the shape's middle. On a strong bend that middle can be farther than that from the road, and the tour never finishes. Give the landmark's id only to a part whose middle is on the bridge.

## Ground, photos and trees

- **Move the sharper photos to the landmarks.** With `--near` and `--mid`, the two sharper photos can cover landmarks away from the center. After such a change, empty the browser's cache before you look, or old photos show up in the new spots, such as water on a park.
