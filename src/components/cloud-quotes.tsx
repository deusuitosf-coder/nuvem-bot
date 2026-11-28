import { useEffect, useState } from "react";
import { cloudClient } from "@/lib/nuven-cloud";
type Request = { id: string; scope: string; service: string; complexity: string; state: string; units: number };
export function CloudQuotes() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [message, setMessage] = useState("");
  const [returnStatus, setReturnStatus] = useState(false);
  const [accepted, setAccepted] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  async function refresh() {
    const { data, error } = await cloudClient().from("nuven_quote_requests").select("id,scope,service,complexity,state,units").order("created_at", { ascending: false }).limit(100);
    if (error) { setMessage("Não foi possível carregar os pedidos."); return; }
    setRequests(data ?? []);
  }
  useEffect(() => { refresh(); setReturnStatus(new URLSearchParams(window.location.search).get("pagamento") === "aguardando-confirmacao"); }, []);
  return <section className="mt-10 border-t border-line pt-8"><h2 className="font-display text-3xl text-navy">Meus pedidos de orçamento</h2><p className="mt-4 leading-relaxed text-muted">O pedido registrado fica na sua conta para acompanhamento. Projetos complexos precisam de escopo e preço final confirmados. Pagamentos dependem da ativação da conta de recebimento.</p><a href="/#orcamento" className="mt-4 inline-flex min-h-11 items-center text-sky underline">Montar novo orçamento</a><button className="ml-4 min-h-11 text-navy underline" onClick={refresh}>Atualizar pedidos</button>
    {returnStatus && <p role="status" className="mt-5 rounded-xl bg-mist p-4 text-navy">Você voltou do checkout. A confirmação depende do processamento do pagamento; confira o estado do pedido abaixo. Use Atualizar pedidos para consultar novamente. Não repita o pagamento enquanto a confirmação estiver pendente.</p>}
    {!requests.length && <p className="mt-4 text-sm text-muted">Nenhum pedido registrado nesta conta.</p>}
    <div className="mt-5 space-y-4">{requests.map(request => <article key={request.id} className="rounded-xl border border-line bg-surface p-5"><p className="text-sm text-sky">{request.state === "paid" ? "Pagamento confirmado" : request.state === "reviewing" ? "Em análise" : request.state === "approved" ? "Orçamento aprovado" : "Pedido registrado"}</p><p className="mt-2 break-words whitespace-pre-wrap text-navy">{request.scope}</p><p className="mt-2 break-all text-xs text-muted">Protocolo: {request.id}</p>
      {(request.state === "received" || request.state === "reviewing") && <p className="mt-4 text-sm text-muted">Aguarde a análise e a confirmação das condições. Este pedido ainda não está liberado para pagamento.</p>}
      {request.state === "paid" && <p className="mt-4 text-sm text-muted">Para acompanhar a entrega ou solicitar uma revisão, fale com o atendimento e informe o protocolo. A confirmação do pagamento não significa que o serviço foi entregue automaticamente.</p>}
      {request.state === "approved" && (request.service !== "simples" || request.complexity !== "padrao") && <p className="mt-4 text-sm text-muted">Serviço personalizado: confirme o valor final e as instruções com o atendimento. Não há cobrança automática deste orçamento inicial.</p>}
      {request.state === "approved" && request.service === "simples" && request.complexity === "padrao" && <div className="mt-4 rounded-xl bg-mist p-4"><p className="font-medium text-navy">Total: {(request.units * 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</p><p className="mt-2 text-sm text-muted">{request.units} serviço(s) × R$ 100. Pagamento único, sem renovação mensal. A confirmação não representa entrega automática.</p><label className="mt-4 flex min-h-11 items-start gap-3 text-sm text-navy"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={!!accepted[request.id]} onChange={e => setAccepted(current => ({ ...current, [request.id]: e.target.checked }))} /><span>Conferi com o atendimento o escopo, o prazo e as revisões deste pedido e li os <a href="/termos" className="underline">termos de uso</a>.</span></label><button disabled={busy || !accepted[request.id]} className="mt-4 min-h-11 rounded-xl border border-line px-4 text-navy disabled:opacity-50" onClick={async () => { setBusy(true); setMessage(""); try {
        const { data, error } = await cloudClient().functions.invoke("nuven-service", { body: { action: "checkout", quote_id: request.id } });
        if (error) { const detail = await error.context?.json().catch(() => null); throw new Error(detail?.error ?? "Pagamento indisponível; nenhuma cobrança foi criada."); }
        if (data.error) throw new Error(data.error);
        if (typeof data.url !== "string" || new URL(data.url).origin !== "https://checkout.stripe.com") throw new Error("Endereço de pagamento inválido.");
        window.location.assign(data.url);
      } catch (error) { setMessage(error instanceof Error ? error.message : "Pagamento indisponível."); } finally { setBusy(false); } }}>Abrir pagamento seguro</button><p className="mt-3 text-sm text-muted">Você será direcionado ao checkout do Stripe. Os dados do cartão são preenchidos lá. Se o pagamento estiver indisponível, nenhuma cobrança será criada por este botão.</p></div>}
      <a href="/contato" className="mt-3 flex min-h-11 items-center text-sm text-sky underline">Tirar dúvidas sobre este pedido</a>
    </article>)}</div>{message && <p role="status" className="mt-5 text-sm text-muted">{message}</p>}
  </section>;
}
