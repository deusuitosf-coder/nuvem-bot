import { createFileRoute } from "@tanstack/react-router";
import { NuvenHome } from "@/components/nuven-home";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Nuven Bot — suas ideias, com espaço para crescer" }] }),
  component: NuvenHome,
});
