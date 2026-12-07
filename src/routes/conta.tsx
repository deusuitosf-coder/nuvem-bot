import { createFileRoute } from "@tanstack/react-router";
import { AccountAccess } from "@/components/account-access";

export const Route = createFileRoute("/conta")({
  head: () => ({ meta: [{ title: "Minha conta e projetos — Nuven Bot" }] }),
  validateSearch: (search): { modo?: "cadastro" } => search.modo === "cadastro" ? { modo: "cadastro" } : {},
  component: Conta,

});

function Conta() {
  const { modo } = Route.useSearch();
  return <AccountAccess key={modo ?? "login"} initialMode={modo === "cadastro" ? "signup" : "login"} />;
}
