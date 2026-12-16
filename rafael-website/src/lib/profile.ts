export function profile(en: boolean) {
  const t = (pt: string, eng: string) => (en ? eng : pt);
  return {
    role: t("Engenheiro de software pleno", "Mid-level Software Engineer"),
    pitch: t(
      "Desenvolvo aplicações web e mobile desde 2019. Na CI&T, ajudei a criar do zero a arquitetura de dois apps e desenvolvi ferramentas para automatizar testes de ponta a ponta.",
      "I’ve been building web and mobile apps since 2019. At CI&T, I helped design the architecture for two apps from scratch and built tools to automate end-to-end testing.",
    ),
    tools: t(
      "Uso Codex e MCP no dia a dia. Criei o",
      "I use Codex and MCP in my daily work. I built",
    ),
    gatewright: t(
      "para que outros devs possam definir regras e revisar o trabalho de agentes de IA.",
      "so developers can set rules for AI coding agents and review their work.",
    ),
    availability: t(
      "Busco vagas PJ e também considero propostas CLT.",
      "I prefer contract work (PJ) and welcome full-time offers (CLT).",
    ),
    action: t("Falar no LinkedIn", "Message me on LinkedIn"),
    projects: t("Ver projetos", "View projects"),
    education: t(
      "Análise e Desenvolvimento de Sistemas",
      "Degree in Systems Analysis and Development",
    ),
    personal: t(
      "Também crio conteúdo sobre tecnologia. Nas horas livres, gosto de RPG de mesa, música e livros.",
      "I also create tech content. Off the clock, I enjoy tabletop RPGs, music and books.",
    ),
    jobs: [
      {
        time: t("2025 — hoje", "2025 — present"),
        company: "CI&T",
        brief: t(
          "Micro frontends, BFF e validação de eventos no Firebase.",
          "Micro frontends, BFF and Firebase event validation.",
        ),
        work: t(
          "Desenvolvo micro frontends com Angular, Ionic e Capacitor integrados a um BFF. Minhas ferramentas de QA verificam se as ações dos usuários disparam os eventos esperados no Firebase.",
          "I build micro frontends with Angular, Ionic and Capacitor, backed by a BFF. My QA tools check that user actions trigger the right events in Firebase.",
        ),
      },
      {
        time: "2022 — 2025",
        company: "IBM",
        brief: t(
          "Modernização de sistemas e componentes reutilizáveis.",
          "Legacy modernization and reusable components.",
        ),
        work: t(
          "Modernizei sistemas legados e criei componentes reutilizáveis e padrões de front-end compartilhados entre equipes.",
          "I modernized legacy systems and created reusable components and frontend standards for multiple teams.",
        ),
      },
      { time: "2020 — 2022", company: "Hubify", work: "WordPress · PHP · AWS" },
      { time: "2019", company: "V2Saúde", work: "Java · Spring Boot" },
    ],
  };
}
export type Profile = ReturnType<typeof profile>;
