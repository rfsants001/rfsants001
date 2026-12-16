const gradients = [
  [1, 1, 0],
  [-1, 1, 0],
  [1, -1, 0],
  [-1, -1, 0],
  [1, 0, 1],
  [-1, 0, 1],
  [1, 0, -1],
  [-1, 0, -1],
  [0, 1, 1],
  [0, -1, 1],
  [0, 1, -1],
  [0, -1, -1],
];
export function simplex(x: number, y: number, z: number) {
  const s = (x + y + z) / 3,
    i = Math.floor(x + s),
    j = Math.floor(y + s),
    k = Math.floor(z + s),
    t = (i + j + k) / 6;
  x += t - i;
  y += t - j;
  z += t - k;
  function corner(a: number, b: number, c: number) {
    const l = (a + b + c) / 6,
      u = x - a + l,
      v = y - b + l,
      w = z - c + l,
      r = 0.6 - u * u - v * v - w * w;
    if (r <= 0) return 0;
    let hash =
      ((i + a) * 73856093) ^ ((j + b) * 19349663) ^ ((k + c) * 83492791);
    hash = Math.imul(hash ^ (hash >>> 16), 0x45d9f3b);
    const [p, q, d] = gradients[(hash >>> 0) % 12];
    return r ** 4 * (p * u + q * v + d * w);
  }
  const a = +(x >= y) + +(x >= z),
    b = +(y > x) + +(y >= z),
    c = 3 - a - b;
  return (
    32 *
    (corner(0, 0, 0) +
      corner(+(a === 2), +(b === 2), +(c === 2)) +
      corner(+(a > 0), +(b > 0), +(c > 0)) +
      corner(1, 1, 1))
  );
}
