import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { InformationPage } from "@/components/site-information";

const supportEmail = "contato@nuvembot.net";
const topics = ["Conta e acesso", "Projetos e documentos", "Orçamento e pagamento", "Entrega e revisão", "Privacidade", "Outros assuntos"];
const field = "mt-2 min-h-12 w-full rounded-xl border border-line bg-surface px-3 text-base text-ink";

export const Route = createFileRoute("/contato")({
  head: () => ({ meta: [{ title: "Contato — Nuven Bot" }] }),
  component: Contact,
});

function Contact() {
  return (
    <InformationPage title="Como podemos ajudar?">
      <p>Conte o que aconteceu. O formulário prepara a mensagem no seu aplicativo de e-mail para você revisar e enviar ao atendimento.</p>
      <form
        action={`mailto:${supportEmail}`}
        method="post"
        encType="text/plain"
        className="space-y-5 rounded-2xl border border-line bg-surface p-5 sm:p-7"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const topic = String(data.get("topic") ?? "");
          const protocol = String(data.get("protocol") ?? "").trim();
          const message = String(data.get("message") ?? "").trim();
          const body = protocol ? `Protocolo do pedido: ${protocol}\r\n\r\n${message}` : message;
          window.location.href = `mailto:${supportEmail}?subject=${encodeURIComponent(`Nuven Bot — ${topic}`)}&body=${encodeURIComponent(body)}`;
        }}
      >
        <label className="block text-sm font-medium text-navy">
          Assunto
          <select name="topic" required className={field} defaultValue="">
            <option value="" disabled>Selecione um assunto</option>
            {topics.map((topic) => <option key={topic}>{topic}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium text-navy">
          Protocolo do pedido (opcional)
          <input name="protocol" maxLength={80} className={field} />
        </label>
        <label className="block text-sm font-medium text-navy">
          Mensagem
          <textarea name="message" rows={5} required maxLength={600} className={`${field} py-3`} />
        </label>
        <p className="text-sm">Ao relatar um erro, inclua a página e o que aconteceu. Evite enviar senhas, chaves de API, números de cartão ou documentos sensíveis.</p>
        <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-navy px-4 text-sm font-medium text-surface sm:w-auto">
          <Mail size={18} aria-hidden="true" /> Preparar e-mail
        </button>
      </form>
      <p>Você também pode escrever diretamente para <a href={`mailto:${supportEmail}`} className="inline-flex min-h-11 max-w-full items-center break-all text-navy underline">{supportEmail}</a>.</p>
      <p>Solicitações de acesso, correção ou exclusão de dados precisam de confirmação de identidade. Nunca compartilhe sua senha.</p>
    </InformationPage>
  );
}
