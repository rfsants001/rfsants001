// Keep the section IDs stable in both documents. Accept either language on input.
const english: Record<string, string> = {
  inicio: "home",
  projetos: "projects",
  sobre: "about",
  contato: "contact",
};
export const pages = Object.keys(english);

export function pageId(name: string) {
  return pages.find((id) => name === id || name === english[id]);
}

export function pathFor(id: string, en: boolean, project = "") {
  const slug = en ? english[id] : id;
  return slug + (project ? "/" + project : "");
}

export function hashFor(mode: string, id: string, en: boolean, project = "") {
  return "#" + mode + "/" + pathFor(id, en, project);
}
