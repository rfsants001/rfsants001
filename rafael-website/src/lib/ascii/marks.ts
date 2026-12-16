import masks from "./marks.json";
import type { Mesh, V } from "./math";

export type Mark = keyof typeof masks;
export function isMark(name: string): name is Mark {
  return Object.hasOwn(masks, name);
}

export interface Relief {
  mesh: Mesh;
  accents: Set<V[]>;
  extent: number;
}

const models = new Map<Mark, Relief>();

// "." is empty, "#" is the main face and "+" stands proud in a second ink.
// Merge contiguous runs into strips. Only the boundaries between heights need walls.
export function relief(name: Mark): Relief {
  const cached = models.get(name);
  if (cached) return cached;
  const mask = masks[name],
    h = mask.length,
    w = mask[0].length;
  const extent = Math.max(w, h) / 2;
  const thickness =
    extent * (name === "grimorio" || name === "benchport" ? 0.095 : 0.16);
  const heights = [-thickness, thickness * 0.65, thickness * 1.65];
  const mesh: Mesh = [],
    accents = new Set<V[]>();
  const cell = (x: number, y: number) => {
    const code = mask[y]?.[x];
    return code === "#" ? 1 : code === "+" ? 2 : 0;
  };
  function face(level: number, ...vertices: V[]) {
    for (const p of vertices) {
      p[0] -= w / 2;
      p[1] -= h / 2;
    }
    mesh.push(vertices);
    if (level === 2) accents.add(vertices);
  }
  function runs(
    length: number,
    value: (at: number) => number,
    add: (a: number, b: number, v: number) => void,
  ) {
    for (let a = 0; a < length;) {
      const v = value(a);
      let b = a + 1;
      while (b < length && value(b) === v) b++;
      if (v) add(a, b, v);
      a = b;
    }
  }
  // The pose always faces the reader, so the hidden back can stay open.
  for (let y = 0; y < h; y++) {
    runs(
      w,
      (x) => cell(x, y),
      (a, b, level) => {
        const z = heights[level];
        face(level, [a, y, z], [b, y, z], [b, y + 1, z], [a, y + 1, z]);
      },
    );
  }
  for (const vertical of [false, true]) {
    const at = (i: number, j: number) => (vertical ? cell(j, i) : cell(i, j));
    for (let j = 0; j <= (vertical ? w : h); j++) {
      runs(
        vertical ? h : w,
        (i) => {
          const l = at(i, j - 1),
            r = at(i, j);
          return l === r ? 0 : l * 3 + r;
        },
        (a, b, pair) => {
          const left = Math.floor(pair / 3),
            right = pair % 3;
          const p = (i: number, level: number): V =>
            vertical ? [j, i, heights[level]] : [i, j, heights[level]];
          face(
            Math.max(left, right),
            p(a, left),
            p(b, left),
            p(b, right),
            p(a, right),
          );
        },
      );
    }
  }
  const model = { mesh, accents, extent };
  models.set(name, model);
  return model;
}

export function markPose(t = 0, x = 0, y = 0, u = 0, v = 0): V {
  return [
    0.165 + Math.sin(t * 1.25) * 0.135 - y * 0.22 + Math.tanh(v) * 0.2,
    Math.sin(t - 0.82) * 0.38 + x * 0.32 + Math.tanh(u) * 0.3,
    Math.sin(t * 0.85 - 0.3) * 0.052,
  ];
}
