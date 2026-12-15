import { createFileRoute } from "@tanstack/react-router";
import { NuvenHome } from "@/components/nuven-home";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Nuvem Bot — a sua melhor conexão" }, { name: "description", content: "Organize ideias em um quadro visual, conecte notas com setas e planeje os próximos passos do seu projeto com o Nuvem Bot." }] }),
  component: NuvenHome,
});
