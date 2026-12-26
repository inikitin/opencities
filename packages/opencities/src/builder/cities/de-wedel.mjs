import { holsteinGround, holsteinRoofs, WEDEL } from "../schleswigholstein.mjs";

// Wedel, on the Elbe just outside Hamburg. The survey ends at the state's border, so Hamburg keeps the map's heights. `step`: a dike is only about 50 meters wide, and the usual 32 meters between ground heights would lose it.
export default {
  box: WEDEL, outlines: holsteinRoofs, ground: holsteinGround, step: 12, hilly: true,
  groundSource: { name: "GeoBasis-DE/LVermGeo SH, ground model DGM5, edited by OpenCities", license: "CC BY 4.0", url: "https://geodaten.schleswig-holstein.de/gaialight-sh/_apps/dladownload/dl-dgm5.html", used: "Ground heights, with the dikes and the bank of the Elbe" },
  source: { name: "GeoBasis-DE/LVermGeo SH, 3D building models LoD2, edited by OpenCities", license: "CC BY 4.0", url: "https://geodaten.schleswig-holstein.de/gaialight-sh/_apps/dladownload/", used: "Heights of buildings that the map has no height for, and shapes and colors of roofs" },
};
