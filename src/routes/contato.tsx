import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { InformationPage } from "@/components/site-information";

export const Route = createFileRoute("/contato")({
  head: () => ({ meta: [{ title: "Contato — Nuven Bot" }] }),
  component: Contact,
});

const supportEmail = "contato@nuvembot.net";

function Contact() {
  return (
    <InformationPage title="Como podemos ajudar?">
      <form className="grid gap-4 rounded-3xl border border-line bg-surface p-4 text-navy shadow-sm sm:p-6" onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const subject = encodeURIComponent(`Nuven Bot — ${data.get("assunto")}`);
        const protocol = String(data.get("protocolo") ?? "").trim();
        const message = String(data.get("mensagem") ?? "").trim();
        if (!message) {
          const field = event.currentTarget.elements.namedItem("mensagem");
          if (field instanceof HTMLTextAreaElement) field.focus();
          return;
        }
        const body = encodeURIComponent(protocol ? `Protocolo: ${protocol}\n\n${message}` : message);
        window.location.href = `mailto:${supportEmail}?subject=${subject}&body=${body}`;
      }}>
        <label className="grid gap-1 text-sm font-medium"><span id="contact-subject-label">Assunto</span>
          <select aria-labelledby="contact-subject-label" name="assunto" required defaultValue="" className="min-h-11 w-full rounded-xl border border-line bg-bg px-3 text-base">
            <option value="" disabled>Selecione um tema</option>
            <option>Dúvida sobre o produto</option><option>Problema de acesso</option>
            <option>Orçamento</option><option>Privacidade e dados</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium">Protocolo (opcional)
          <input name="protocolo" maxLength={40} placeholder="Ex.: 12345" className="min-h-11 w-full rounded-xl border border-line bg-bg px-3 text-base" />
        </label>
        <label className="grid gap-1 text-sm font-medium">Mensagem
          <textarea name="mensagem" required maxLength={1500} rows={4} placeholder="Descreva sua dúvida ou solicitação." className="w-full min-w-0 rounded-xl border border-line bg-bg p-3 text-base" />
        </label>
        <button className="nuven-action"><Mail size={18} aria-hidden="true" />Preparar e-mail</button>
        <p className="text-center text-sm text-muted">O envio é feito no seu aplicativo de e-mail.</p>
      </form>
      <p>Você também pode escrever para <a className="break-all font-medium text-sky underline" href={`mailto:${supportEmail}`}>{supportEmail}</a>. Ao relatar um erro, informe a página e o que aconteceu.</p>
      <p>Evite incluir senhas, chaves de API, números de cartão ou documentos sensíveis.</p>
      <p>Solicitações de acesso, correção ou exclusão de dados precisam de confirmação de identidade.</p>
    </InformationPage>
  );
}
