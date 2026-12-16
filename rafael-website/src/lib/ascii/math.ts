export type V = [number, number, number];
export type Mesh = V[][];
export function rotation(a: number, b: number, c: number) {
  const [x, y, z] = [a, b, c].map(Math.cos),
    [i, j, k] = [a, b, c].map(Math.sin);
  return ([u, v, w]: V): V => {
    const h = v * x - w * i,
      d = w * x + v * i,
      p = u * y + d * j;
    return [p * z - h * k, p * k + h * z, d * y - u * j];
  };
}
export function normal([a, b, c]: V[]) {
  const [x, y, z] = b.map((v, i) => v - a[i]),
    [u, v, w] = c.map((v, i) => v - a[i]);
  const n = [y * w - z * v, z * u - x * w, x * v - y * u];
  return n.map((s) => s / (Math.hypot(...n) || 1));
}
