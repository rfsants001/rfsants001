import type { V, Mesh } from "./math";
export function box(x = 0, y = 0, z = 0, w = 1, h = 1, d = 1): Mesh {
  const p: V[] = Array.from({ length: 8 }, (_, i) => [
    x + (i & 1 ? w : -w),
    y + (i & 2 ? h : -h),
    z + (i & 4 ? d : -d),
  ]);
  return [
    [0, 1, 3, 2],
    [4, 5, 7, 6],
    [0, 4, 5, 1],
    [2, 6, 7, 3],
    [0, 2, 6, 4],
    [1, 3, 7, 5],
  ].map((f) => f.map((i) => p[i]));
}
export function round(sphere = false, link = 0): Mesh {
  const point = (i: number, j: number): V => {
    const a = (i * Math.PI) / 20,
      b = (j * Math.PI) / 9,
      r = sphere ? Math.cos(b) : 0.82 + 0.31 * Math.cos(b),
      x = r * Math.cos(a) + link * 0.5,
      y = r * Math.sin(a),
      z = Math.sin(b) * (sphere ? 1 : 0.31);
    return link === 1 ? [x, z, y] : [x, y, z];
  };
  const m: Mesh = [];
  for (let i = 0; i < 40; i++)
    for (let j = sphere ? -4.5 : 0; j < (sphere ? 4.5 : 18); j++)
      m.push([
        point(i, j),
        point(i + 1, j),
        point(i + 1, j + 1),
        point(i, j + 1),
      ]);
  return m;
}
export function poly(d20 = true) {
  const p: V[] = [],
    m: Mesh = [];
  for (const a of [-1, 1])
    for (const b of d20 ? [-1, 1] : [0]) {
      let c = (b * (1 + Math.sqrt(5))) / 2;
      p.push([a, c, 0], [c, 0, a], [0, a, c]);
    }
  const near = (a: V, b: V) =>
    Math.hypot(...a.map((v, i) => v - b[i])) < 2.01 &&
    (d20 || a.some((v, i) => v * b[i] === 0 && v !== 0));
  p.forEach((a, i) =>
    p.slice(i + 1).forEach((b, j) =>
      p.slice(i + j + 2).forEach((c) => {
        if (near(a, b) && near(b, c) && near(c, a)) m.push([a, b, c]);
      }),
    ),
  );
  return m;
}
export function bars(rows: number[][]) {
  return rows.flatMap((r, j) =>
    r.flatMap((h, i) =>
      box(
        i - (r.length - 1) / 2,
        1 - h / 2,
        j - (rows.length - 1) / 2,
        0.42,
        h / 2,
        0.42,
      ),
    ),
  );
}

// The two halves meet along the centre of each chevron.
export function codeMark(): Mesh {
  function prism(points: [number, number][]): Mesh {
    const face = (z: number) => points.map(([x, y]): V => [x, y, z]);
    const front = face(0.58),
      back = face(-0.58);
    return [
      front,
      back,
      ...points.map((_, i) => {
        const j = (i + 1) % points.length;
        return [front[i], front[j], back[j], back[i]];
      }),
    ];
  }
  const mesh = prism([
    [0.48, -3.4],
    [1.56, -3.4],
    [-0.48, 3.4],
    [-1.56, 3.4],
  ]);
  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      mesh.push(
        ...prism([
          [5.8 * x, 0],
          [2.58 * x, 2.72 * y],
          [2.58 * x, 1.34 * y],
          [4.2 * x, 0],
        ]),
      );
    }
  return mesh;
}
