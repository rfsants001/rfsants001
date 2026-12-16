import { codeMark, box, poly, bars, round } from "./geometry";
import { voxel, bitmap } from "./voxel";
export const shapes = {
  code: codeMark,
  torus: () => round(),
  cube: () => box(),
  sphere: () => round(true),
  d20: () => poly(),
  octa: () => poly(false),
  rings: () => [...round(false, -1), ...round(false, 1)],
  bars: () =>
    bars([
      [1, 2, 3, 1],
      [3, 1, 4, 2],
      [2, 1, 2, 3],
    ]),
  logo: () => voxel(Array(2).fill(bitmap("rafa.devx"))),
  book: () =>
    voxel([
      ["### ###", "#######", "#######", "#######", "### ###"],
      ["### ###", "# # # #", "### ###", "# # # #", "### ###"],
    ]),
};
export type Shape = keyof typeof shapes | import("./marks").Mark;
