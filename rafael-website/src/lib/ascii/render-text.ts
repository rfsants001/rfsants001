import { isMark, markPose, relief } from "./marks";
import { raster } from "./raster";
import { shapes, type Shape } from "./shapes";
import { ramps, type Ramp } from "./ramps";
export function frame(shape: Shape, ramp: Ramp) {
  return poster(shape, ramp).lines.join("\n");
}
export function poster(shape: Shape, ramp: Ramp, splitInks = false) {
  if (isMark(shape)) {
    return raster(
      relief(shape),
      84,
      42,
      0.58,
      markPose(),
      ramps[ramp],
      splitInks,
    );
  }
  return raster(
    shapes[shape](),
    shape === "logo" ? 146 : 84,
    shape === "logo" ? 25 : 42,
    0.58,
    shape === "code"
      ? [0.24, -0.3, -0.04]
      : shape === "logo"
        ? [0.2, -0.12, 0]
        : [0.55, -0.47, 0.18],
    ramps[ramp],
  );
}
