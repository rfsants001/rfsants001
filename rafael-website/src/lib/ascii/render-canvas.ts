import { watch, still } from "../motion/state";
import { shapes, type Shape } from "./shapes";
import { isMark, markPose, relief } from "./marks";
import { raster } from "./raster";
import { ramps, type Ramp } from "./ramps";
type Draw = (
  w: number,
  h: number,
  ratio: number,
  dt: number,
) => string[] | ReturnType<typeof raster>;
export function surface(
  c: HTMLCanvasElement,
  draw: Draw,
  fps = 30,
  field = false,
) {
  const ctx = c.getContext("2d");
  if (!ctx) return;
  const mark = isMark(c.dataset.shape ?? "");
  let primary: string | CanvasGradient, secondary: string;
  let active = false,
    id = 0,
    last = 0,
    w = 0,
    h = 0,
    dx = 0,
    dy = 0;
  function tick(now: number) {
    if (!ctx) return;
    if (now - last >= 1000 / fps - 1 || !last) {
      const drawing = draw(
        w,
        h,
        dx / dy,
        last ? Math.min(0.1, (now - last) / 1000) : 0,
      );
      last = now;
      ctx.clearRect(0, 0, c.width, c.height);
      const { lines, accent } = Array.isArray(drawing)
        ? { lines: drawing, accent: undefined }
        : drawing;
      ctx.fillStyle = primary;
      lines.forEach((line, i) => {
        if (line.trim()) ctx.fillText(line, 0, i * dy);
      });
      if (accent) {
        ctx.fillStyle = secondary;
        accent.forEach((line, i) => {
          if (line.trim()) ctx.fillText(line, 0, i * dy);
        });
      }
    }
    if (!still() && c.dataset.field !== "off") id = requestAnimationFrame(tick);
  }
  function reset() {
    cancelAnimationFrame(id);
    last = 0;
    if (!ctx || !active || document.hidden) return;
    const a = c.clientWidth,
      b = c.clientHeight,
      r = devicePixelRatio || 1;
    if (!a || !b) return;
    c.width = Math.round(a * r);
    c.height = Math.round(b * r);
    ctx.scale(r, r);
    const size = mark
      ? Math.max(
          3.8,
          Math.min(10, a / (c.dataset.shape === "grimorio" ? 56 : 42)),
        )
      : field
        ? 16
        : c.dataset.shape === "code"
          ? Math.max(4.4, Math.min(9, a / 50))
          : c.dataset.shape === "logo"
            ? Math.max(3, a / 95)
            : Math.max(6, Math.min(12, a / (innerWidth < 600 ? 44 : 65)));
    ctx.font =
      (mark ? "700 " : "") + size + "px " + getComputedStyle(c).fontFamily;
    ctx.textBaseline = "top";
    const style = getComputedStyle(c);
    ctx.fillStyle = style.color;
    secondary = style.color;
    if (mark && document.documentElement.dataset.mode === "visual") {
      const ink = ctx.createLinearGradient(a * 0.25, 0, a * 0.7, b);
      ink.addColorStop(0, style.getPropertyValue("--mark-light").trim());
      ink.addColorStop(1, style.getPropertyValue("--mark-dark").trim());
      ctx.fillStyle = ink;
      secondary = style.getPropertyValue("--mark-detail").trim();
    } else if (
      document.documentElement.dataset.mode === "visual" &&
      c.hasAttribute("data-shape")
    ) {
      const ink = ctx.createLinearGradient(
        0,
        0,
        c.clientWidth * 0.55,
        c.clientHeight,
      );
      const colors = ["--acid", "--ice", "--pink", "--violet"];
      colors.forEach((name, i) =>
        ink.addColorStop(i / 3, style.getPropertyValue(name).trim()),
      );
      ctx.fillStyle = ink;
    }
    primary = ctx.fillStyle;
    dx = ctx.measureText("M").width;
    dy = size * 1.1;
    w = Math.floor(a / dx);
    h = Math.floor(b / dy);
    tick(performance.now());
    c.parentElement?.classList.add("ready");
  }
  new IntersectionObserver(([e]) => {
    active = e.isIntersecting;
    reset();
  }).observe(c);
  new ResizeObserver(reset).observe(c);
  watch(reset);
  document.fonts.ready.then(reset);
}
export function mount(c: HTMLCanvasElement) {
  const shape = c.dataset.shape as Shape,
    mark = isMark(shape),
    mesh = mark ? relief(shape) : shapes[shape](),
    logo = shape === "logo";
  let t = 0,
    x = 0,
    y = 0,
    u = 0,
    v = 0,
    hover = false;
  c.onpointerdown = (e) => {
    if (e.pointerType === "mouse" && c.dataset.interactive === "true")
      c.setPointerCapture(e.pointerId);
  };
  c.onpointermove = (e) => {
    if (
      still() ||
      e.pointerType !== "mouse" ||
      c.dataset.interactive !== "true"
    )
      return;
    hover = true;
    if (e.buttons) {
      u += e.movementX * 0.012;
      v -= e.movementY * 0.012;
      if (mark) {
        u = Math.max(-1.5, Math.min(1.5, u));
        v = Math.max(-1.5, Math.min(1.5, v));
      }
    }
    x = Math.max(-0.5, Math.min(0.5, e.offsetX / c.clientWidth - 0.5));
    y = Math.max(-0.5, Math.min(0.5, e.offsetY / c.clientHeight - 0.5));
  };
  c.onpointerleave = () => {
    x = y = 0;
    hover = false;
  };
  surface(
    c,
    (w, h, r, dt) => {
      if (still()) {
        t = u = v = x = y = 0;
      }
      t += dt * Number(c.dataset.speed) * (hover ? 1.55 : 1);
      if (mark)
        return raster(
          mesh,
          w,
          h,
          r,
          markPose(t, x, y, u, v),
          ramps[c.dataset.ramp as Ramp],
          true,
        );
      return raster(
        mesh,
        w,
        h,
        r,
        shape === "code"
          ? [
              0.23 + Math.sin(t * 1.25) * 0.12,
              Math.sin(t - 0.78) * 0.43 + x * 0.3 + u,
              Math.sin(t * 0.85 - 0.4) * 0.065,
            ]
          : logo
            ? [0.22 - y * 0.3, Math.sin(t) * 0.26 + u, 0.015]
            : [
                0.6 + v - y * 0.55 + Math.sin(t) * 0.24,
                -0.52 + t + u + x * 0.6,
                0.22 + t * 0.13,
              ],
        ramps[c.dataset.ramp as Ramp],
      );
    },
    Number(c.dataset.fps),
  );
}
