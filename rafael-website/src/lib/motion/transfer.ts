import { isMark } from "../ascii/marks";
import { poster } from "../ascii/render-text";
import { mq, still } from "./state";

type Context = CanvasRenderingContext2D;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
function smooth(a: number, b: number, t: number) {
  const p = clamp((t - a) / (b - a));
  return p * p * (3 - 2 * p);
}
const token = (name: string, at: Element = document.documentElement) =>
  getComputedStyle(at)
    .getPropertyValue("--" + name)
    .trim();

// Rasterize a bank of fading columns once, then move them as strips.
function streams(step: number, colors: string[]) {
  const bank = document.createElement("canvas");
  const count = colors.length * 4;
  const bright = token("milk");
  bank.width = count * step;
  bank.height = 32 * step;
  const pen = bank.getContext("2d")!;
  const alphabet = "RAFA.DEVX</>01{}+|=$#%*:<>[]^/01";
  pen.font = "500 " + (step - 1) + "px " + token("mono");
  pen.textBaseline = "top";
  pen.textAlign = "center";
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < 32; j++) {
      pen.globalAlpha = (1 - j / 32) ** 2;
      pen.fillStyle = j === 0 ? bright : colors[i % colors.length];
      pen.fillText(
        alphabet[Math.floor(Math.random() * alphabet.length)],
        (i + 0.5) * step,
        bank.height - (j + 1) * step,
      );
    }
  }
  return bank;
}

function boot(ctx: Context, w: number, h: number, name: string) {
  const shape = isMark(name) ? name : "code";
  const { lines, accent } = poster(shape, "dense", true);
  const brand =
    document.querySelector('[data-project="' + shape + '"]') ??
    document.documentElement;
  const night = token("night"),
    bright = token("milk"),
    stroke = token("stroke"),
    cyan = token("ice"),
    pink = token("pink");
  const primary = token("mark-light", brand) || cyan,
    detail = token("mark-detail", brand) || pink;
  const mono = token("mono"),
    display = token("display");
  const step = Math.round(Math.max(12, Math.min(19, w / 85)));
  const palette = [
    document.documentElement.dataset.theme === "paper" ? bright : token("fg"),
    cyan,
    pink,
    token("acid"),
    token("violet"),
    cyan,
  ];
  const bank = streams(step, palette);
  const columns = Array.from({ length: Math.ceil(w / step) }, (_, i) => ({
    x: i * step,
    offset: Math.random() * 0.115,
    speed: 0.14 + Math.random() * 0.12,
    tint: 1 + Math.floor(Math.random() * (palette.length - 1)),
    index: Math.floor(Math.random() * 4),
    delay: Math.random() * 0.08 + Math.abs((i * step) / w - 0.5) * 0.12,
  }));
  const size = Math.min(w / 65, h / 108, 10);
  const row = size * 1.03,
    height = lines.length * row;
  const top = (h - height) / 2 - 14;
  const span = Math.min(w * 0.8, Math.max(244, height * 1.28));
  const left = (w - span) / 2;
  const center = ctx.createRadialGradient(
    w / 2,
    h / 2,
    span * 0.28,
    w / 2,
    h / 2,
    span * 0.96,
  );
  center.addColorStop(0, night);
  center.addColorStop(1, "transparent");
  const label =
    shape === "code"
      ? "RAFA.DEVX"
      : brand
          .querySelector("h3 a")
          ?.textContent?.split("↗")[0]
          .trim()
          .toUpperCase() || "RAFA.DEVX";
  const fall = Array.from(
    { length: lines[0].length },
    () => Math.random() * 0.2,
  );
  return (t: number) => {
    ctx.clearRect(0, 0, w, h);
    const out = smooth(0.66, 1, t);
    for (const col of columns) {
      const head = ((t - col.offset) / col.speed) * h;
      if (head <= 0) continue;
      ctx.fillStyle = night;
      ctx.fillRect(col.x, 0, step + 1, Math.min(h, head + 1));
      const vintage = t < 0.09 + col.offset;
      const sx = (col.index * palette.length + (vintage ? 0 : col.tint)) * step;
      const cycle = h + bank.height * 0.7;
      ctx.globalAlpha = (1 - 0.4 * smooth(0.2, 0.4, t)) * (1 - out);
      const y = head % cycle;
      ctx.drawImage(
        bank,
        sx,
        0,
        step,
        bank.height,
        col.x,
        y - bank.height,
        step,
        bank.height,
      );
      if (y < h)
        ctx.drawImage(
          bank,
          sx,
          0,
          step,
          bank.height,
          col.x,
          y + cycle - bank.height,
          step,
          bank.height,
        );
      ctx.globalAlpha = 1;
    }
    // A staggered mask resolves the moving columns into the destination mark.
    const opacity = smooth(0.18, 0.32, t) * (1 - smooth(0.65, 0.81, t));
    if (opacity > 0) {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.fillStyle = center;
      ctx.fillRect(0, 0, w, h);
      ctx.font = "700 " + size + "px " + mono;
      ctx.textBaseline = "top";
      const dx = ctx.measureText("M").width;
      const start = (w - lines[0].length * dx) / 2;
      ctx.save();
      ctx.beginPath();
      fall.forEach((delay, i) => {
        const depth = smooth(0.16 + delay, 0.36 + delay, t);
        ctx.rect(start + dx * i, top, dx + 0.4, height * depth);
      });
      ctx.clip();
      const render = (rows: string[], color: string) => {
        ctx.fillStyle = color;
        rows.forEach((line, j) => ctx.fillText(line, start, top + j * row));
      };
      render(lines, primary);
      if (accent) render(accent, detail);
      ctx.restore();
      const base = top + height;
      const progress = clamp((t - 0.16) / 0.48);
      ctx.font = (w < 500 ? 12 : 15) + "px " + display;
      ctx.fillStyle = bright;
      ctx.fillText("BOOT // " + label, left, base + 6);
      ctx.textAlign = "right";
      ctx.fillStyle = cyan;
      ctx.fillText(Math.round(progress * 100) + "%", left + span, base + 6);
      for (let i = 0; i < 32; i++) {
        ctx.fillStyle = i >= progress * 32 ? stroke : i < 24 ? cyan : pink;
        ctx.fillRect(left + (i * span) / 32, base + 31, span / 32 - 2, 4);
      }
      ctx.restore();
    }
    // Peel the screen away in the same columns, starting in the middle.
    if (t > 0.69)
      for (const col of columns) {
        const y = h * smooth(0.69 + col.delay, 0.85 + col.delay, t);
        ctx.clearRect(col.x, 0, step, y);
        if (y > 0 && y < h) {
          ctx.fillStyle = palette[col.tint];
          ctx.fillRect(col.x, y, step, 2);
        }
      }
  };
}

// The dark shutters move in viewport coordinates so long, scrolled pages
// collapse into the same scanline as the one-screen terminal.
function powerCycle(ctx: Context, w: number, h: number) {
  const night = token("night"),
    cyan = token("ice"),
    white = token("milk");
  return (t: number) => {
    const close = t < 0.5 ? smooth(0.02, 0.35, t) : 1 - smooth(0.61, 1, t);
    const half = ((1 - close) * h) / 2;
    const beam = w * (1 - 0.98 * (smooth(0.3, 0.48, t) - smooth(0.5, 0.65, t)));
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = night;
    ctx.fillRect(0, 0, w, h / 2 - half);
    ctx.fillRect(0, h / 2 + half, w, h / 2 - half + 1);
    ctx.save();
    ctx.globalAlpha = smooth(0.24, 0.34, t) * (1 - smooth(0.61, 0.75, t));
    ctx.shadowColor = t < 0.5 ? cyan : token("fg");
    ctx.shadowBlur = 16;
    ctx.fillStyle = ctx.shadowColor;
    ctx.fillRect((w - beam) / 2, h / 2 - 2, beam, 4);
    ctx.fillStyle = white;
    ctx.fillRect((w - beam) / 2, h / 2 - 1, beam, 2);
    ctx.restore();
  };
}

export function transfer(
  canvas: HTMLCanvasElement,
  forward: boolean,
  name: string,
  apply: () => void,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx || still() || document.hidden) {
    apply();
    return;
  }
  const w = innerWidth,
    h = innerHeight;
  const scale = Math.min(devicePixelRatio || 1, 2, 2200 / Math.max(w, h));
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  ctx.scale(scale, scale);
  const paint = forward ? boot(ctx, w, h, name) : powerCycle(ctx, w, h);
  const duration = forward ? 1680 : 860;
  return new Promise<void>((resolve) => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    const start = performance.now();
    let switched = false,
      id = 0;
    function swap() {
      if (switched) return;
      switched = true;
      apply();
    }
    function end() {
      controller.abort();
      cancelAnimationFrame(id);
      canvas.classList.remove("live");
      canvas.width = canvas.height = 0;
      swap();
      resolve();
    }
    function tick(now: number) {
      const t = clamp((now - start) / duration);
      if (t >= 1 || still() || document.hidden) {
        end();
        return;
      }
      if (t >= 0.5) swap();
      paint(t);
      id = requestAnimationFrame(tick);
    }
    canvas.classList.add("live");
    canvas.addEventListener("click", end, options);
    window.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          end();
        }
      },
      options,
    );
    document.addEventListener("visibilitychange", end, options);
    mq.addEventListener("change", end, options);
    id = requestAnimationFrame(tick);
  });
}
