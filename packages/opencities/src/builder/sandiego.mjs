// The laser scan of San Diego from November 2024, which the US Geological Survey shares as plain files. The usual US store still ends at 2014 here.
import { gridOf } from "./grid.mjs";

const FILES = "https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/LPC/Projects/CA_SanDiegoCo_D24/CA_SanDiegoCo_2_D24/LAZ/USGS_LPC_CA_SanDiegoCo_D24_11SMS", SIDE = 1000;
/** UTM zone 11 north, on NAD83(2011) (EPSG:6340). */
export const UTM11 = gridOf({ middle: -117, scale: 0.9996, east0: 500_000 });

/** Files are named by the kilometers east and north of their southwest corner, without the leading 3 of the second. */
export function tilesAround(center, half) {
  const [w, s, e, n] = UTM11.around(center, half), out = [];
  for (let x = Math.floor(w / SIDE); x * SIDE < e; x++) for (let y = Math.floor(s / SIDE); y * SIDE < n; y++) out.push(`${x}${y - 3000}`);
  return out;
}
export const placer = (name, center) => UTM11.placer([Number(name.slice(0, 3)) * SIDE, (3000 + Number(name.slice(3))) * SIDE], SIDE, center);

/** The box is the part of the city whose files share one name. The server is slow for each request, so a file is read in several `pieces` at once. The Navy's base on North Island was left out of the scan. */
export const SAN_DIEGO_SCAN = {
  name: "CA_SanDiegoCo_2_D24", year: 2024, box: [32.6, -117.3, 32.8, -117.02], tiles: tilesAround, placer, pieces: 8_000_000, url: (name) => `${FILES}${name}.laz`,
  source: { name: "US Geological Survey 3DEP", license: "Public domain", url: "https://www.usgs.gov/3d-elevation-program" },
};
