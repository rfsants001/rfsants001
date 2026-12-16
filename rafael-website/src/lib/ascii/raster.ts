import { rotation, normal, type V, type Mesh } from "./math";
import type { Relief } from "./marks";

export function raster(
  object: Mesh | Relief,
  w: number,
  h: number,
  ratio: number,
  angles: V,
  ramp: string,

  splitInks = false,
) {
  const model = Array.isArray(object) ? undefined : object;
  const mesh = Array.isArray(object) ? object : object.mesh;
  const rot = rotation(...angles),
    depth = new Float32Array(w * h),
    cells = Array<string>(w * h).fill(" ");
  const ink =
    splitInks && model?.accents.size ? new Uint8Array(w * h) : undefined;
  let radius = model?.extent ?? 0;
  if (!model) {
    for (const face of mesh)
      for (const p of face) radius = Math.max(radius, Math.hypot(...p));
  }
  const scale = (Math.min(w * ratio, h) * (model ? 0.435 : 0.47)) / radius;
  function project([x, y, z]: V): V {
    const q = 1 / (4 - z / radius);
    return [w / 2 + (x * scale * 4 * q) / ratio, h / 2 + y * scale * 4 * q, q];
  }
  // A strip light reflected across the face travels with the viewing angle.
  function reflection(x: number, y: number, light: number) {
    const offset =
      ((x - w / 2) * ratio + (y - h / 2) * 0.48) / h + angles[1] * 1.15;
    const band = Math.max(0, 1 - Math.abs(offset) * 2.8);
    const strength = Math.min(
      1,
      0.51 + 0.24 * light + 0.14 * (1 - y / h) + 0.35 * band * band,
    );
    return ramp[1 + Math.round((ramp.length - 2) * strength)];
  }
  function triangle(
    [a, b, c]: V,
    [d, e, f]: V,
    [g, j, k]: V,
    ch: string,
    accent: boolean,
    frontLight?: number,
  ) {
    const det = (e - j) * (a - g) + (g - d) * (b - j);
    if (Math.abs(det) < 0.00001) return;
    const endX = Math.min(w - 1, Math.floor(Math.max(a, d, g))),
      endY = Math.min(h - 1, Math.floor(Math.max(b, e, j)));
    for (let y = Math.max(0, Math.ceil(Math.min(b, e, j))); y <= endY; y++)
      for (let x = Math.max(0, Math.ceil(Math.min(a, d, g))); x <= endX; x++) {
        const u = ((e - j) * (x - g) + (g - d) * (y - j)) / det,
          v = ((j - b) * (x - g) + (a - g) * (y - j)) / det,
          t = 1 - u - v;
        if (Math.min(u, v, t) < -1e-6) continue;
        const z = u * c + v * f + t * k,
          i = y * w + x;
        if (z > depth[i]) {
          depth[i] = z;
          cells[i] =
            frontLight === undefined ? ch : reflection(x, y, frontLight);
          if (ink) ink[i] = Number(accent);
        }
      }
  }
  for (const face of mesh) {
    const points = face.map(rot),
      [x, y, z] = normal(points),
      light = Math.max(0, (-0.46 * x - 0.68 * y + 0.56 * z) * (z < 0 ? -1 : 1)),
      // Keep a bright front and darker side walls, even on small dotted marks.
      front = model && face.every((p) => p[2] === face[0][2]),
      shade = model ? 0.14 + 0.28 * light : light,
      ch = ramp[1 + Math.round((ramp.length - 2) * shade)],
      accent = model?.accents.has(face) ?? false,
      p = points.map(project);
    for (let i = 2; i < p.length; i++)
      triangle(p[0], p[i - 1], p[i], ch, accent, front ? light : undefined);
  }
  const lines = (grid: string[]) =>
    Array.from({ length: h }, (_, y) => grid.slice(y * w, y * w + w).join(""));
  if (!ink) return { lines: lines(cells) };
  const top = Array<string>(cells.length).fill(" ");
  for (let i = 0; i < cells.length; i++) {
    if (!ink[i]) continue;
    top[i] = cells[i];
    cells[i] = " ";
  }
  return { lines: lines(cells), accent: lines(top) };
}
