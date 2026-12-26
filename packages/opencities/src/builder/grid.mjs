// Between latitude and longitude and the flat meter grids that surveys use (transverse Mercator on the GRS80 globe).
import { METERS } from "./geo.mjs";

/** One such grid: its middle longitude, the scale there, and the number that its middle has in the east. */
export function gridOf({ middle, scale = 1, east0 }) {
  const a = 6378137, f = 1 / 298.257222101, e2 = f * (2 - f), r = Math.PI / 180;
  const to = (lat, lon) => {
    const p = lat * r, s = Math.sin(p), c = Math.cos(p), t = Math.tan(p) ** 2;
    const n = a / Math.sqrt(1 - e2 * s * s), rho = (a * (1 - e2)) / (1 - e2 * s * s) ** 1.5, q = n / rho, w = (lon - middle) * r * c;
    const m = a * ((1 - e2 / 4 - (3 * e2 ** 2) / 64 - (5 * e2 ** 3) / 256) * p - (3 / 8) * (e2 + e2 ** 2 / 4 + (15 * e2 ** 3) / 128) * Math.sin(2 * p) + (15 / 256) * (e2 ** 2 + (3 * e2 ** 3) / 4) * Math.sin(4 * p) - ((35 * e2 ** 3) / 3072) * Math.sin(6 * p));
    const east = n * w * (1 + (w ** 2 / 6) * (q - t) + (w ** 4 / 120) * (4 * q ** 3 * (1 - 6 * t) + q ** 2 * (1 + 8 * t) - 2 * q * t + t * t));
    return [east0 + scale * east, scale * (m + n * Math.tan(p) * (w ** 2 / 2 + (w ** 4 / 24) * (4 * q * q + q - t)))];
  };
  /** Back again, by stepping closer until it fits. */
  const from = (east, north) => {
    let lat = north / METERS, lon = middle + (east - east0) / (METERS * Math.cos((lat * Math.PI) / 180));
    for (let i = 0; i < 6; i++) { const [e, n] = to(lat, lon); lat += (north - n) / METERS; lon += (east - e) / (METERS * Math.cos((lat * Math.PI) / 180)); }
    return [lat, lon];
  };
  /** The west and south, then the east and north ends of a square map on this grid. */
  const around = ([lat0, lon0], half) => {
    const kx = METERS * Math.cos((lat0 * Math.PI) / 180), corners = [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([x, y]) => to(lat0 + (y * half) / METERS, lon0 + (x * half) / kx)), [es, ns] = [0, 1].map((k) => corners.map((c) => c[k]));
    return [Math.min(...es), Math.min(...ns), Math.max(...es), Math.max(...ns)];
  };
  /** Turns a file's own coordinates into meters east and north of the map's center, given the file's southwest corner and side. Straight lines between the corners of one file are right to within a centimeter. */
  const placer = ([e0, n0], side, [lat0, lon0]) => {
    const n1 = n0 + side, kx = METERS * Math.cos((lat0 * Math.PI) / 180);
    const [a, b, c, d] = [[e0, n0], [e0 + side, n0], [e0, n1], [e0 + side, n1]].map(([e, n]) => { const [lat, lon] = from(e, n); return [(lon - lon0) * kx, (lat - lat0) * METERS]; });
    return (east, north) => {
      const u = (east - e0) / side, v = (north - n0) / side, on = (k) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (c[k] * (1 - u) + d[k] * u) * v;
      return [on(0), on(1)];
    };
  };
  return { to, from, around, placer };
}
