import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, FileText, CreditCard, CircleHelp } from "lucide-react";
import { InformationPage } from "@/components/site-information";

export const Route = createFileRoute("/contato")({ head: () => ({ meta: [{ title: "Atendimento — Nuven Bot" }] }), component: Contact });
function Contact() {
  const [topic, setTopic] = useState("Dúvida sobre o serviço");
  const [protocol, setProtocol] = useState("");
  const [description, setDescription] = useState("");
  const [prepared, setPrepared] = useState(false);
  const field = "mt-2 min-h-12 w-full rounded-xl border border-line bg-surface px-4 py-3 text-base text-ink";
  return <InformationPage title="Como podemos ajudar?">
    <p>Encontre orientação sobre sua conta, seu pedido ou um pagamento. Para conversar com o atendimento, prepare uma mensagem e envie pelo seu aplicativo de e-mail.</p>
    <div className="grid gap-4 sm:grid-cols-3">{[
      { Icon: CircleHelp, title: "Conta e acesso", text: "Entrar, confirmar e-mail ou recuperar senha.", href: "/conta" },
      { Icon: FileText, title: "Orçamentos", text: "Descrever uma entrega e solicitar análise.", href: "/#orcamento" },
      { Icon: CreditCard, title: "Meus pedidos", text: "Consultar protocolo e confirmação do pagamento.", href: "/conta" },
    ].map(({ Icon, title, text, href }) => <a key={title} href={href} className="rounded-2xl border border-line bg-surface p-5 text-navy"><Icon size={24} aria-hidden="true" /><h2 className="mt-3 text-lg font-medium">{title}</h2><p className="mt-2 text-sm text-muted">{text}</p></a>)}</div>
    <section className="rounded-2xl border border-line bg-surface p-5 sm:p-7" aria-labelledby="mensagem-titulo">
      <h2 id="mensagem-titulo" className="font-display text-2xl text-navy">Prepare sua mensagem</h2>
      <p className="mt-3 text-sm">Destino: contato@nuvembot.net. A entrega e o prazo de resposta deste canal ainda precisam ser confirmados pelo responsável.</p>
      <form className="mt-5 space-y-5" onSubmit={e => { e.preventDefault(); const body = `Assunto: ${topic}\nProtocolo: ${protocol.trim() || "Não informado"}\n\n${description.trim()}`; window.location.href = `mailto:contato@nuvembot.net?subject=${encodeURIComponent("Nuven Bot — " + topic)}&body=${encodeURIComponent(body)}`; setPrepared(true); }}>
        <label className="block font-medium text-navy">Assunto<select className={field} value={topic} onChange={e => { setTopic(e.target.value); setPrepared(false); }}>{["Dúvida sobre o serviço", "Problema de acesso", "Acompanhamento de pedido", "Pagamento ou cancelamento", "Privacidade e dados"].map(value => <option key={value}>{value}</option>)}</select></label>
        <label className="block font-medium text-navy">Protocolo do pedido (opcional)<input className={field} value={protocol} onChange={e => { setProtocol(e.target.value); setPrepared(false); }} maxLength={80} /></label>
        <label className="block font-medium text-navy">Como podemos ajudar?<textarea required minLength={10} maxLength={2000} rows={5} className={field} value={description} onChange={e => { setDescription(e.target.value); setPrepared(false); }} placeholder="Conte o que aconteceu e em qual página. Não inclua senhas, chaves de API ou dados do cartão." /></label>
        <button type="submit" className="inline-flex min-h-12 items-center gap-3 rounded-xl bg-navy px-5 font-medium text-surface"><Mail size={20} aria-hidden="true" />Abrir mensagem no e-mail</button>
        <p className="text-sm">Este formulário não envia nem armazena a mensagem. Revise e clique em enviar no seu aplicativo de e-mail.</p>
        {prepared && <p role="status" className="rounded-xl bg-mist p-4 text-navy">Solicitamos a abertura do seu aplicativo de e-mail. A mensagem ainda não foi enviada. Se ele não abriu, escreva diretamente para contato@nuvembot.net.</p>}
      </form>
    </section>
    <section aria-labelledby="ajuda-titulo"><h2 id="ajuda-titulo" className="font-display text-2xl text-navy">Dúvidas rápidas</h2><div className="mt-4 divide-y divide-line">{[
      ["O pagamento apareceu como pendente?", "Voltar da página de pagamento não confirma a cobrança. Consulte Meus pedidos na sua conta e atualize a lista. Se houver divergência, informe o protocolo ao atendimento antes de repetir o pagamento."],
      ["Como pedir cancelamento ou revisão?", "Escolha Pagamento ou cancelamento e informe o protocolo e o motivo. O atendimento precisa verificar o pedido e as condições aplicáveis; o envio da mensagem não confirma um estorno."],
      ["Não recebi o e-mail de acesso.", "Confira a pasta de spam e se digitou o endereço corretamente. Se continuar sem acesso, descreva o problema ao atendimento. Nunca envie sua senha."],
      ["Como solicitar acesso ou exclusão dos meus dados?", "Escolha Privacidade e dados. O atendimento poderá solicitar uma confirmação de identidade por um meio adequado, sem pedir sua senha."],
    ].map(([question, answer]) => <details key={question} className="py-3"><summary className="min-h-11 cursor-pointer content-center font-medium text-navy">{question}</summary><p className="py-3">{answer}</p></details>)}</div></section>
  </InformationPage>;
}
