// Turku's own laser scan and aerial photo, which the City of Turku shares under CC BY 4.0.
import sharp from "sharp";
import { gridOf } from "./grid.mjs";
import { getBytes } from "./net.mjs";

/** The city center, the harbor and the islands closest to them, [south, west, north, east]. The scan covers nearly all of the city. */
export const TURKU = [60.39, 22.13, 60.51, 22.4];
const FILES = "https://turku.asiointi.fi/3d/pistepilvi", SIDE = 500;

/** Finland's own grid for this longitude, ETRS-GK23 (EPSG:3877). */
const GK23 = gridOf({ middle: 23, east0: 23_500_000 });
export const gk23 = GK23.to, fromGk23 = GK23.from;

/** Names of the scan's files, 500 m on a side and named by their northwest corner, that touch a square map. */
export function tilesAround(center, half) {
  const [w, s, e, n] = GK23.around(center, half), out = [];
  for (let x = Math.floor(w / SIDE) * SIDE; x < e; x += SIDE) for (let y = Math.ceil(s / SIDE) * SIDE; y - SIDE < n; y += SIDE) out.push(`${x}_${y}`);
  return out;
}

export function placer(name, center) {
  const [east, north] = name.split("_").map(Number);
  return GK23.placer([east, north - SIDE], SIDE, center);
}

/** For `scan.mjs`: whole files of about 100 MB each, so few are read at once. Sea has no file. The city marks bridge decks with 10, where most scans use 17. */
export const TURKU_SCAN = {
  name: "Turku 2021", year: 2021, box: TURKU, tiles: tilesAround, placer, kinds: { 10: "bridge" }, url: (name) => `${FILES}/${name}.laz`,
  source: { name: "City of Turku, 3D laser scan 2021 (Turun kaupungin kaupunkitietomalli)", license: "CC BY 4.0", url: "https://avoindata.suomi.fi/data/en_GB/dataset/turun-kaupungin-kaupunkitietomalli" },
};

/** The city's photo of June 26, 2022, in which buildings don't lean. It ends near the city's border, so the regional photo of August 7, 2023 fills the corners. */
const SHARP = "Ilmakuva 2022 True ortho", WIDER = "Ilmakuva 2023";
/** What makes the asphalt of the main streets a neutral gray in the first photo: red, green and blue. */
const BALANCE = [1.04, 0.98, 1.01];
/** The second photo has darker, grayer woods. Each pair is one of its values and what the first photo has at the same share of the ground both cover, for red, green and blue. */
const MATCH = [
  [[0, 0], [48, 29], [59, 52], [71, 82], [97, 126], [130, 162], [165, 193], [188, 209], [255, 250]],
  [[0, 0], [50, 47], [61, 68], [73, 95], [96, 134], [128, 164], [160, 190], [182, 205], [255, 250]],
  [[0, 0], [53, 21], [63, 43], [72, 68], [91, 98], [122, 147], [156, 188], [179, 207], [255, 250]],
].map((pairs) => Uint8Array.from({ length: 256 }, (_, v) => { const i = Math.max(1, pairs.findIndex(([x]) => x >= v)), [[x0, y0], [x1, y1]] = [pairs[i - 1], pairs[i]]; return Math.round(y0 + ((y1 - y0) * (v - x0)) / (x1 - x0)); }));
const photoAt = (layer, [w, s, e, n], size) => `https://turku.asiointi.fi/TeklaOGCWeb/WMS.ashx?${new URLSearchParams({ SERVICE: "WMS", VERSION: "1.1.1", REQUEST: "GetMap", LAYERS: layer, STYLES: "", SRS: "EPSG:4326", BBOX: [w, s, e, n].join(","), WIDTH: size, HEIGHT: size, FORMAT: "image/png" })}`;

/** Which pixels of a square photo were never taken. The server sends those nearly black, with some noise, so small squares are judged first, and then the dark pixels along their edges. */
export function missing(rgb, size, cell = 16) {
  const across = Math.ceil(size / cell), dark = (k) => Math.max(rgb[k * 3], rgb[k * 3 + 1], rgb[k * 3 + 2]) < 14, count = new Uint32Array(across * across), all = new Uint32Array(across * across), out = new Uint8Array(size * size);
  const each = (on) => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) on(y * size + x, Math.floor(y / cell) * across + Math.floor(x / cell), Math.floor(x / cell)); };
  each((k, c) => { all[c]++; if (dark(k)) count[c]++; });
  const empty = Uint8Array.from(count, (n, c) => +(n > all[c] * 0.97));
  if (!empty.includes(1)) return null;
  each((k, c, i) => { out[k] = +(empty[c] || (dark(k) && [-across, 0, across].some((r) => [-1, 0, 1].some((q) => i + q >= 0 && i + q < across && empty[c + r + q])))); });
  return out;
}

/** Lays the first photo over the second, which is seen where `gaps` says the first was never taken. */
export function overlay(top, under, gaps) {
  const out = Buffer.alloc(top.length);
  for (let i = 0; i < top.length; i += 3) {
    const gap = gaps?.[i / 3];
    for (let c = 0; c < 3; c++) out[i + c] = gap ? MATCH[c][under[i + c]] : Math.min(255, Math.round(top[i + c] * BALANCE[c]));
  }
  return out;
}

async function turkuPhoto(box, size) {
  const read = async (layer) => sharp(await getBytes(photoAt(layer, box, size), { timeout: 90_000 })).removeAlpha().raw().toBuffer(), top = await read(SHARP), gaps = missing(top, size);
  return sharp(overlay(top, gaps && (await read(WIDER)), gaps), { raw: { width: size, height: size, channels: 3 } }).png({ compressionLevel: 1 }).toBuffer();
}

export const TURKU_PHOTO = {
  box: TURKU, read: turkuPhoto,
  source: { name: "City of Turku, true orthophoto 2022 (Turun ilmakuva 2022), with the regional orthophoto 2023 (Turun seudun ilmakuva 2023) at the edges", license: "CC BY 4.0", url: "https://avoindata.suomi.fi/data/en_GB/dataset/turun-ilmakuva-2022" },
};
