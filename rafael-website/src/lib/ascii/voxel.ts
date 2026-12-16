import { box } from "./geometry";
const glyphs: Record<string, number[]> = {
  r: [0, 0, 22, 25, 16, 16, 16],
  a: [0, 0, 14, 1, 15, 17, 15],
  f: [6, 9, 8, 30, 8, 8, 8],
  ".": [0, 0, 0, 0, 0, 6, 6],
  d: [1, 1, 15, 17, 17, 17, 15],
  e: [0, 0, 14, 17, 31, 16, 14],
  v: [0, 0, 17, 17, 17, 10, 4],
  x: [0, 0, 17, 10, 4, 10, 17],
};
export const bitmap = (s: string) =>
  Array.from({ length: 7 }, (_, j) =>
    [...s]
      .map((c) =>
        glyphs[c][j].toString(2).padStart(5, "0").replaceAll("0", " "),
      )
      .join(" "),
  );
export function voxel(layers: string[][]) {
  return layers.flatMap((layer, k) =>
    layer.flatMap((row, j) =>
      [...row].flatMap((c, i) =>
        c === " "
          ? []
          : box(
              i - (row.length - 1) / 2,
              j - (layer.length - 1) / 2,
              k - (layers.length - 1) / 2,
              0.5,
              0.5,
              0.5,
            ),
      ),
    ),
  );
}
