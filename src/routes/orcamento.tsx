import { createFileRoute } from "@tanstack/react-router";
import { QuoteBuilder } from "@/components/quote-builder";

export const Route = createFileRoute("/orcamento")({
  validateSearch: (search): { servico?: "empresa" } => search.servico === "empresa" ? { servico: "empresa" } : {},
  head: () => ({ meta: [{ title: "Orçamento — Nuvem Bot" }] }),
  component: Budget,
});
function Budget() {
  const service = Route.useSearch().servico ?? "simples";
  return <main className="mx-auto max-w-4xl px-5 py-6"><a className="inline-flex min-h-11 items-center text-navy underline" href="/">Voltar ao início</a><QuoteBuilder key={service} service={service} /></main>;
}
