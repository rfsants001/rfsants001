import { pages, pathFor } from "./paths";
import { still, mq } from "./motion/state";
const get = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
const ds = document.documentElement.dataset,
  en = document.documentElement.lang === "en";
const t = (a: string, b: string) => (en ? b : a);
const input = get<HTMLInputElement>("#entry"),
  area = get("#session"),
  history = get("#scrollback"),
  welcome = get("#welcome"),
  startup = get("#startup"),
  lines = get("#bootlines");
const paths = pages.map((id) => pathFor(id, en));
const locale = en ? "en-US" : "pt-BR";
const language = en ? "lang pt" : "lang en";
const files = get<HTMLTemplateElement>("#files").content;
const slugs = Array.from(
  files.querySelectorAll<HTMLElement>("[data-file]"),
  (el) => el.dataset.file!,
);
let current = "",
  position = 0,
  started = Date.now(),
  timer = 0;
const past: string[] = [];
const prefix = get("#prefix");
const caret = get("#caret");
function cursor() {
  // CSS ch tracks the active face, including after a font swap or zoom.
  const column = Array.from(
    input.value.slice(0, input.selectionStart ?? 0).normalize("NFC"),
  ).length;
  caret.style.setProperty(
    "--cursor-x",
    "calc(" + column + "ch - " + input.scrollLeft + "px)",
  );
}
for (const name of ["keyup", "click", "input", "select", "scroll", "focus"])
  input.addEventListener(name, cursor);
document.addEventListener("selectionchange", () => {
  if (document.activeElement === input) cursor();
});
function bottom() {
  area.scrollTop = area.scrollHeight;
  cursor();
}
function focus() {
  if (
    ds.mode === "terminal" &&
    !ds.boot &&
    matchMedia("(pointer:fine)").matches
  )
    input.focus({ preventScroll: true });
}
function output(text: string, cls = "response") {
  const line = document.createElement("div");
  line.textContent = text;
  line.className = cls;
  history.append(line);
  return line;
}
function echo(text: string) {
  const line = output(prefix.textContent + " ", "echo"),
    v = document.createElement("b");
  v.textContent = text;
  line.append(v);
}
function link(parent: HTMLElement, name: string, label = name) {
  const button = document.createElement("button");
  button.textContent = label;
  button.dataset.key = name;
  parent.append(button);
}
function list() {
  const row = output("", "shortcuts");
  for (const name of paths) link(row, name, name + "/");
}
// Keep a single animated canvas. Older terminal output retains a still frame.
const liveObject = get("#welcome .phosphor .object");
function moveObject(target: HTMLElement) {
  const snapshot = liveObject.cloneNode(true) as HTMLElement;
  const canvas = snapshot.querySelector("canvas")!;
  const original = liveObject.querySelector("canvas")!;
  if (original.width && original.height)
    canvas.getContext("2d")?.drawImage(original, 0, 0);
  liveObject.replaceWith(snapshot);
  target.replaceChildren(liveObject);
}
function show(page: string, item: string) {
  if (page === "inicio") {
    const copy = welcome
      .querySelector(".fetch")!
      .cloneNode(true) as HTMLElement;
    copy.querySelector("#uptime")?.removeAttribute("id");
    moveObject(copy.querySelector<HTMLElement>(".phosphor")!);
    history.append(copy);
    return;
  }
  const fragment = get<HTMLTemplateElement>(
    "#" +
      (page === "projetos" ? "files" : page === "sobre" ? "resume" : "social"),
  ).content.cloneNode(true) as DocumentFragment;
  if (page === "projetos") {
    fragment.querySelectorAll<HTMLElement>("[data-file]").forEach((el) => {
      if (item && el.dataset.file !== item) el.remove();
      else if (!item) el.querySelector(".details")?.remove();
    });
    output(
      item
        ? "~/" + pathFor("projetos", en, item)
        : t(
            "8 projetos · clique no nome ou digite open <nome>",
            "8 projects · select a name or type open <name>",
          ),
      "dim",
    );
  }
  history.append(fragment);
}
export function ttyRoute(page: string, item: string, force = false) {
  if (ds.mode !== "terminal") return;
  const path = pathFor(page, en, item);
  if (current !== path || force) {
    if (current || page !== "inicio" || force) show(page, item);
    current = path;
    prefix.textContent =
      "rafa@devx:~" + (page === "inicio" ? "" : "/" + path) + "$";
  }
  focus();
  if (history.children.length) bottom();
}
function tick() {
  if (!document.hidden && ds.mode === "terminal" && !still()) {
    get("#uptime").textContent = new Date(Date.now() - started)
      .toISOString()
      .slice(11, 19);
  }
}
setInterval(tick, 1000);
function finish() {
  clearInterval(timer);
  startup.hidden = true;
  delete ds.boot;
  focus();
  cursor();
}
function boot() {
  if (still()) {
    finish();
    return;
  }
  ds.boot = "run";
  startup.hidden = false;
  startup.scrollTop = 0;
  const data = [
    "DEVX BIOS  1.04     640K RAM ... OK",
    "Booting DevX GNU/Linux ...",
    "[    0.000000] Linux version 6.12.0-devx (x86_64)",
    "[    0.021344] Console: VGA 80x25",
    "[    0.084631] Loading initial ramdisk ...",
    "[    0.112908] /dev/vda1: clean, 1024/8192 files",
    "[    0.162044] Mounting /home/rafa ...",
    "[ OK ] Started virtual console tty1",
    "[ OK ] Loaded 8 project directories",
    "[ OK ] Reached target Multi-User System.",
    "",
    "devx login: rafa",
    "session: rafa@devx  /  ACCESS GRANTED",
  ];
  const text = data.join("\n"),
    start = performance.now();
  function frame() {
    const elapsed = performance.now() - start;
    if (elapsed > 1480 || still()) {
      finish();
      return;
    }
    const n = Math.min(text.length, Math.floor((text.length * elapsed) / 1210));
    const scrambled = Array.from(text.slice(n, n + 38), (c) =>
      /\s/.test(c) ? c : "01AEF#9/+:"[Math.floor(Math.random() * 10)],
    ).join("");
    lines.textContent = text.slice(0, n) + scrambled;
    startup.scrollTop = startup.scrollHeight;
  }
  timer = window.setInterval(frame, 46);
  frame();
}
export function installTTY(
  run: (s: string) => void,
  page: () => string,
  item: () => string,
  busy: () => boolean,
) {
  const login = () => {
    get("#login").textContent =
      "Last login: " + new Date().toLocaleString(locale) + " on tty1";
  };
  login();
  function execute(raw: string) {
    if (busy()) return;
    const text = raw.trim(),
      s = text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
    input.value = "";
    echo(text);
    if (text) {
      past.push(text);
      position = past.length;
    }
    if (["clear", "limpar", "reset", "reboot", "boot"].includes(s)) {
      welcome.hidden = true;
      if (!welcome.contains(liveObject)) moveObject(get("#welcome .phosphor"));
      history.replaceChildren();
      if (!["clear", "limpar"].includes(s)) {
        current = "";
        run("inicio");
        welcome.hidden = false;
        started = Date.now();
        login();
        area.scrollTop = 0;
        boot();
      }
    } else if (s === "help" || s === "ajuda" || s === "?") {
      output(t("Comandos disponíveis", "Available commands"));
      for (const [name, desc] of [
        ["ls", t("listar diretórios", "list directories")],
        ["cd " + pathFor("projetos", en), t("ver projetos", "browse projects")],
        ["open forja", t("abrir projeto", "inspect a project")],
        [
          pathFor("sobre", en),
          t("experiência profissional", "work experience"),
        ],
        [pathFor("contato", en), t("links de contato", "contact links")],
        ["visual", t("abrir interface gráfica", "start graphical interface")],
        ["fastfetch", t("resumo do sistema", "system summary")],
        ["theme green", "amber / green / paper"],
        ["font vt", "font cascadia / font vt"],
        ["crt off", "crt on / crt off"],
        ["motion off", "motion on / off"],
        ["reboot", t("repetir boot", "replay boot")],
        ["clear", t("limpar terminal", "clear terminal")],
        ["history", t("histórico", "command history")],
        [language, t("mudar para inglês", "switch to Portuguese")],
      ]) {
        const row = output("");
        link(row, name);
        row.append(" ".repeat(15 - name.length) + desc);
      }
      output(
        t(
          "↑ ↓  histórico   ·   Tab  completar   ·   Ctrl+L  limpar",
          "↑ ↓  history   ·   Tab  autocomplete   ·   Ctrl+L  clear",
        ),
        "dim",
      );
    } else if (/^font (vt|cascadia)$/.test(s)) {
      ds.ttyFont = s.split(" ")[1];
      try {
        localStorage.setItem("devx.ttyFont", ds.ttyFont);
      } catch {}
      output("[ OK ] " + (ds.ttyFont === "vt" ? "VT323" : "Cascadia Mono"));
      document.fonts.ready.then(bottom);
    } else if (s === "crt on" || s === "crt off") {
      if (ds.theme === "paper") {
        output(
          t(
            "CRT disponível nos temas amber e green.",
            "CRT is available with amber and green themes.",
          ),
        );
      } else {
        ds.crt = s === "crt on" ? "on" : "off";
        try {
          localStorage.setItem("devx.crt", ds.crt);
        } catch {}
        output("[ OK ] " + s);
      }
    } else if (s === "font" || s === "crt") {
      const row = output("", "shortcuts");
      for (const opt of s === "font"
        ? ["font cascadia", "font vt"]
        : ["crt on", "crt off"])
        link(row, opt);
    } else if (s === "ls" || s === "ls -la" || s === "ls -l") {
      if (page() === "projetos") show("projetos", "");
      else list();
    } else if (s === "pwd")
      output("/home/rafa" + (page() === "inicio" ? "" : "/" + current));
    else if (s === "whoami")
      output("Rafael Santos · Full Stack Engineer @ CI&T");
    else if (s === "uname" || s === "uname -a")
      output("Linux devx 6.12.0-devx #1 SMP x86_64 GNU/Linux");
    else if (s === "history")
      output(past.map((v, i) => i + 1 + "  " + v).join("\n"));
    else if (s === "date") output(new Date().toLocaleString(locale));
    else if (s === "fastfetch" || s === "neofetch") show("inicio", "");
    else if (s === "lang" || s === "idioma" || s === "language")
      get<HTMLAnchorElement>("#lang").click();
    else if (
      /^(?:(?:lang|idioma|language)\s+)?(?:en(?:-us)?|english|ingles|pt(?:-br)?|portugues|portuguese)$/.test(
        s,
      )
    ) {
      const wantsEnglish = /(?:^|\s)(en|en-us|english|ingles)$/.test(s);
      if (wantsEnglish !== en) get<HTMLAnchorElement>("#lang").click();
      else output(en ? "[ OK ] English" : "[ OK ] Português");
    } else if (s === "cat readme.txt") {
      output(
        t(
          "Rafael Santos · Digite help para começar.",
          "Rafael Santos · Type help to begin.",
        ),
      );
      list();
    } else if (s === "cd .." && item()) run("projetos");
    else if (s === "startx" || s === "gui") run("visual");
    else if (/^theme (amber|green|paper)$|^motion (on|off)$/.test(s)) {
      run(s);
      output("[ OK ] " + s);
    } else if (s) {
      const before = current;
      const command = slugs.includes(s) ? "open " + s : s;
      run(command);
      const message = get("#log").textContent;
      if (message) output(message);
      else if (before === current && !busy() && ds.mode === "terminal")
        ttyRoute(page(), item(), true);
    }
    if (!ds.boot) {
      bottom();
      focus();
    }
  }
  get("#line").onsubmit = (e) => {
    e.preventDefault();
    execute(input.value);
  };
  get("#tty").onclick = (e) => {
    const el = e.target as HTMLElement,
      b = el.closest<HTMLElement>("[data-key]");
    if (b) execute(b.dataset.key!);
    else if (
      !el.closest("a,button,input") &&
      !window.getSelection()?.toString()
    )
      input.focus();
  };
  window.addEventListener("pointerdown", (e) => {
    if (ds.boot) {
      finish();
      e.preventDefault();
    }
  });
  window.addEventListener("keydown", (e) => {
    if (ds.mode !== "terminal") return;
    if (ds.boot) {
      finish();
      if (e.key === "Enter" || e.key === "Escape") e.preventDefault();
    }
    if (e.ctrlKey && e.key === "l") {
      e.preventDefault();
      execute("clear");
    }
    if (e.key === "Escape") {
      input.value = "";
      focus();
      cursor();
    }
    if (
      e.target !== input &&
      e.key.length === 1 &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !(e.target as HTMLElement).closest("a,button")
    )
      input.focus();
  });
  input.onkeydown = (e) => {
    if (["ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      position = Math.max(
        0,
        Math.min(past.length, position + (e.key === "ArrowUp" ? -1 : 1)),
      );
      input.value = past[position] || "";
      requestAnimationFrame(cursor);
    }
    if (e.key === "Tab" && !e.shiftKey && input.value) {
      const options = [
        ...paths,
        language,
        "visual",
        "fastfetch",
        "help",
        "history",
        "whoami",
        "clear",
        "reboot",
        "theme green",
        "theme amber",
        "theme paper",
        "font cascadia",
        "font vt",
        "crt on",
        "crt off",
        "motion off",
        "motion on",
        ...paths.map((v) => "cd " + v),
        ...slugs.map((v) => "open " + v),
      ];
      const found = options.filter((v) =>
        v.startsWith(input.value.toLowerCase()),
      );
      if (found.length === 1 && input.value !== found[0]) {
        e.preventDefault();
        input.value = found[0];
        cursor();
      }
    }
  };
  mq.addEventListener("change", () => {
    if (ds.boot && still()) finish();
  });
  if (ds.mode === "terminal") boot();
}
