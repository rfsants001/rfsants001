import { hashFor, pageId, pages, pathFor } from "./paths";
import { transfer } from "./motion/transfer";
import { installTTY, ttyRoute } from "./tty";
import { still, mq } from "./motion/state";
const one = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const root = document.documentElement,
  ds = root.dataset,
  en = root.lang === "en",
  t = (pt: string, eg: string) => (en ? eg : pt);
const log = one("#log"),
  screen = one("#deck"),
  fx = one<HTMLCanvasElement>(".transfer");
const aliases: Record<string, string> = {
  whoami: "sobre",
  "~": "inicio",
  "..": "inicio",
  ajuda: "help",
  limpar: "clear",
  tema: "theme",
  modo: "mode",
  abrir: "open",
  fisual: "visual",
};

let mode = "terminal",
  page = "inicio",
  project = "",
  busy = false;
const key = (s: string) =>
  pageId(s) ?? (Object.hasOwn(aliases, s) ? aliases[s] : s);
const clean = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const cards = Array.from(
  document.querySelectorAll<HTMLElement>("[data-project]"),
);
const findProject = (name: string) =>
  cards.find((c) => c.dataset.project === name.replaceAll(" ", "-"));
function save(k: string, v: string) {
  try {
    localStorage.setItem("devx." + k, v);
  } catch {}
}
function refresh() {
  one("#motion").textContent = still() ? "▷" : "Ⅱ";
  one("#motion").setAttribute("aria-pressed", String(!still()));
  one<HTMLButtonElement>("#motion").disabled = mq.matches;
  one<HTMLCanvasElement>("[data-field]").dataset.field =
    mode === "visual" ? "grid" : "off";
  window.dispatchEvent(new Event("preferences"));
}
function draw() {
  ds.mode = mode;
  one("#mode").textContent = mode.toUpperCase();
  one("#route").textContent = "~/" + pathFor(page, en, project);
  screen.querySelectorAll("section").forEach((s) => (s.hidden = s.id !== page));
  cards.forEach((c) => (c.hidden = !!project && c.dataset.project !== project));
  one("#all").hidden = !project;
  document.querySelectorAll<HTMLAnchorElement>("a[data-dest]").forEach((a) => {
    a.href = hashFor(mode, a.dataset.dest!, en);
    if (a.dataset.dest === page) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  const hash = hashFor(mode, page, en, project);
  one<HTMLAnchorElement>("#lang").hash = hashFor(mode, page, !en, project);
  if (location.hash !== hash) window.history.replaceState(null, "", hash);
  document.title = "rafa.devx / " + pathFor(page, en, project) + " — " + mode;
  ttyRoute(page, project);

  refresh();
}
function clear() {
  log.textContent = "";
}
async function navigate(next: string, target: string, item = "", push = true) {
  if (busy) return;
  clear();
  const change = next !== mode,
    changedPage = target !== page || item !== project;
  const previous = project;
  const initialHash = location.hash;
  const apply = () => {
    if (change && location.hash !== initialHash) return;
    mode = next;
    page = target;
    project = item;
    if (push)
      window.history.pushState(null, "", hashFor(mode, page, en, project));
    draw();
    if (changedPage || change) window.scrollTo(0, 0);
    if (mode === "visual") {
      if (item)
        findProject(item)
          ?.querySelector<HTMLElement>("h3 a")
          ?.focus({ preventScroll: true });
      else if (target === "projetos" && previous)
        findProject(previous)?.querySelector<HTMLElement>(".zoom")?.focus();
      else if (change)
        one("nav a[aria-current]").focus({ preventScroll: true });
    }
    if (!change && changedPage && mode === "visual" && !still())
      one("section:not([hidden])").animate(
        [
          { opacity: 0, transform: "translateY(12px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 260, easing: "ease-out" },
      );
  };
  if (!change || still()) {
    apply();
    return;
  }
  busy = true;
  try {
    const mark = item || (target === "inicio" ? "tandem" : "code");
    await transfer(fx, next === "visual", mark, apply);
  } finally {
    busy = false;
  }
  if (location.hash !== hashFor(mode, page, en, project)) restore();
}
function restore(first = false) {
  let [m, p, id] = location.hash.slice(1).split("/");
  if (!["visual", "terminal"].includes(m)) {
    m = "terminal";
  }
  p = pageId(p) ?? "inicio";
  id = p === "projetos" && id && findProject(id) ? id : "";
  if (first) {
    mode = m;
    page = p;
    project = id;
    draw();
  } else void navigate(m, p, id, false);
}
function motion(value: string) {
  ds.motion = value;
  save("motion", value);
  refresh();
}
function execute(raw: string) {
  if (busy) return;
  const str = clean(raw);
  if (!str) return;

  clear();
  let [word, ...args] = str.split(/\s+/),
    arg = args.join(" ");
  word = key(word);
  if (["cd", "go", "mode", "ir"].includes(word))
    word = key(arg.replace(/^~?\/?/, "").replace(/\/$/, "") || "inicio");
  const [dir, slug, extra] = word.split("/");
  const entry = key(dir) === "projetos" && slug && !extra && findProject(slug);
  if (entry) void navigate(mode, "projetos", entry.dataset.project);
  else if (pages.includes(word)) void navigate(mode, word);
  else if (["visual", "terminal"].includes(word))
    void navigate(word, page, project);
  else if (word === "open" && findProject(arg))
    void navigate(mode, "projetos", findProject(arg)!.dataset.project);
  else if (word === "motion" && ["on", "off"].includes(arg)) motion(arg);
  else if (word === "theme" && ["amber", "green", "paper"].includes(arg)) {
    ds.theme = arg;
    save("theme", arg);
    ds.crt = arg === "paper" ? "off" : "on";
    try {
      if (arg !== "paper") ds.crt = localStorage.getItem("devx.crt") || "on";
    } catch {}
    if (mode === "visual") void navigate("terminal", page, project);
    else refresh();
  } else if (word !== "clear")
    log.textContent = t(
      "Comando desconhecido. Digite help.",
      "Unknown command. Type help.",
    );
}
document
  .querySelectorAll<HTMLElement>("[data-switch]")
  .forEach(
    (b) =>
      (b.onclick = () =>
        void navigate(
          mode === "terminal" ? "visual" : "terminal",
          page,
          project,
        )),
  );
document.querySelectorAll<HTMLElement>("[data-dest]").forEach(
  (b) =>
    (b.onclick = (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      void navigate(mode, b.dataset.dest!);
    }),
);
one("#motion").onclick = () => motion(still() ? "on" : "off");
window.addEventListener("hashchange", () => restore());
mq.addEventListener("change", refresh);
restore(true);

installTTY(
  execute,
  () => page,
  () => project,
  () => busy,
);
