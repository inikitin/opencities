import assert from "node:assert/strict";
import { test } from "node:test";
import { METERS } from "../src/builder/geo.mjs";
import { placer, SAN_DIEGO_SCAN, tilesAround, UTM11 } from "../src/builder/sandiego.mjs";
import { newestScan } from "../src/builder/scan.mjs";

test("zone 11's grid agrees with PROJ, there and back", () => {
  // EPSG:6318 to EPSG:6340, worked out with pyproj.
  const [east, north] = UTM11.to(32.715, -117.163);
  assert.ok(Math.hypot(east - 484_724.445, north - 3_619_704.281) < 0.01, `${east} ${north}`);
  const [lat, lon] = UTM11.from(east, north);
  assert.ok(Math.abs(lat - 32.715) < 1e-8 && Math.abs(lon + 117.163) < 1e-8);
});
test("the scan's files are named by their southwest corner", () => {
  assert.deepEqual(tilesAround([32.715, -117.163], 50), ["484619"]);
  assert.ok(SAN_DIEGO_SCAN.url("484619").endsWith("_11SMS484619.laz"));
});
test("a point in a file lands where the map expects it", () => {
  const center = [32.71, -117.16], [x, y] = placer("484619", center)(...UTM11.to(32.715, -117.163));
  assert.ok(Math.hypot(x + 0.003 * METERS * Math.cos((32.71 * Math.PI) / 180), y - 0.005 * METERS) < 0.05, `${x} ${y}`);
});
test("San Diego uses its 2024 scan", async () => {
  assert.equal((await newestScan([32.715, -117.163])).year, 2024);
});
