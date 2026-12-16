export const mq = matchMedia("(prefers-reduced-motion: reduce)");
export const still = () =>
  mq.matches || document.documentElement.dataset.motion === "off";
export function watch(fn: () => void) {
  mq.addEventListener("change", fn);
  window.addEventListener("preferences", fn);
  document.addEventListener("visibilitychange", fn);
}
