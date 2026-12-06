import type { MouseEvent, ReactNode } from "react";
import { AccountAccess } from "@/components/account-access";
import { QuoteBuilder } from "@/components/quote-builder";
import { ArrowRight, Cloud, FileText, Layers, Lightbulb, Menu, Play, Target, Zap } from "lucide-react";

export function NuvenHome({ children }: { children?: ReactNode }) {
  function closeMenu(event: MouseEvent<HTMLAnchorElement>) {
    const menu = event.currentTarget.closest("details");
    if (menu) menu.open = false;
  }

  function openQuote() {
    const details = document.getElementById("orcamento");
    if (details instanceof HTMLDetailsElement) details.open = true;
  }
  return (
    <main className="mx-auto max-w-6xl px-5 py-6 font-sans text-ink sm:px-8 sm:py-8">
      <header className="relative flex flex-wrap items-center justify-between gap-4 rounded-t-3xl bg-surface px-4 py-4 sm:px-7">
        <a href="/" aria-label="Nuven Bot — início" className="flex items-center gap-3 font-display text-2xl font-bold text-navy">
          <img src="/nuven-logo.svg" alt="" width="64" height="64" className="h-16 w-16" />
          Nuven Bot
        </a>
        <nav aria-label="Navegação principal" className="hidden items-center gap-5 text-sm font-medium text-navy lg:flex">
          <a href="#como-funciona">Como funciona</a>
          <a href="#servicos">Serviços</a>
          <a href="/contato">Atendimento</a>
        </nav>
        <details className="group lg:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl border border-line px-3 text-navy [&::-webkit-details-marker]:hidden"><Menu size={20} /> Menu</summary>
          <nav aria-label="Navegação para telas menores" className="absolute right-4 top-full z-10 grid rounded-xl border border-line bg-surface p-2 text-sm text-navy shadow-lg">
            <a href="#como-funciona" onClick={closeMenu} className="content-center rounded-lg px-3 min-h-11 hover:bg-mist">Como funciona</a>
            <a href="#servicos" onClick={closeMenu} className="content-center rounded-lg px-3 min-h-11 hover:bg-mist">Serviços</a>
            <a href="/contato" className="content-center rounded-lg px-3 min-h-11 hover:bg-mist">Atendimento</a>
          </nav>
        </details>
        <div className="flex flex-wrap items-center gap-2" aria-label="Acesso à conta">
          <a href="#entrar" className="inline-flex min-h-11 items-center rounded-xl border border-sky px-4 font-medium text-navy">Entrar</a>
          <a href="#criar-conta" className="nuven-action">Criar conta</a>
        </div>
      </header>

      <section className="nuven-hero grid items-center gap-7 rounded-3xl px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-2 lg:px-10">
        <div className="relative min-w-0">
          <h1 className="max-w-lg font-display text-4xl leading-none font-bold text-navy sm:text-5xl lg:text-6xl">Suas ideias, com espaço para crescer.</h1>
          <p className="mt-5 max-w-xs leading-relaxed text-ink">Organize notas, conecte etapas e planeje seu próximo passo.</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-2">
            <a href="/nuvem#quadro" className="nuven-action">Testar o quadro <ArrowRight size={18} aria-hidden="true" /></a>
            <img src="/nuvinha-prancheta.webp" width="192" height="144" alt="" className="mx-auto h-28 w-36 object-contain sm:h-36 sm:w-48" />
          </div>
        </div>
        <div className="relative min-w-0 rounded-2xl border border-line bg-surface shadow-lg">
          <p className="flex items-center gap-2 rounded-t-2xl border-b border-line bg-mist px-4 py-3 font-medium text-navy"><Cloud size={19} aria-hidden="true" /> Quadro de ideias</p>
          <ol className="grid gap-2 p-3 sm:grid-cols-3 sm:p-4">
            {[
              { Icon: Lightbulb, title: "Ideia", text: "Valide o tema e registre notas." },
              { Icon: FileText, title: "Plano", text: "Defina etapas, recursos e prazo." },
              { Icon: Target, title: "Próximo passo", text: "Execute a primeira ação do plano." },
            ].map(({ Icon, title, text }) => <li key={title} className="flex min-w-0 items-start gap-3 rounded-xl border border-line px-3 py-3 sm:block">
              <Icon className="shrink-0 rounded-lg bg-mist p-2 text-sky" size={34} aria-hidden="true" />
              <div className="sm:mt-2"><p className="font-semibold leading-tight text-navy">{title}</p><p className="mt-1 text-sm text-muted">{text}</p></div>
            </li>)}
          </ol>
        </div>
      </section>

      <section id="servicos" className="rounded-b-3xl bg-surface px-5 py-8 sm:px-8 sm:py-10">
        <h2 className="text-center font-display text-3xl font-bold text-navy sm:text-4xl">Escolha como começar</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { Icon: Play, title: "Demonstração", text: "Abra o quadro e organize suas primeiras ideias.", value: "Grátis", detail: "Acesso ao quadro local", href: "/nuvem#quadro", action: "Abrir demonstração" },
            { Icon: Zap, title: "Serviço simples", text: "Um serviço pontual para avançar com sua ideia.", value: "R$ 100", detail: "Referência por serviço", href: "#orcamento", action: "Pedir orçamento simples" },
            { Icon: Layers, title: "Projeto personalizado", text: "Uma solução sob medida para seu objetivo.", value: "A partir de R$ 800", detail: "Referência inicial", href: "#orcamento", action: "Pedir orçamento personalizado" },
          ].map(({ Icon, title, text, value, detail, href, action }) => <article key={title} className="flex min-w-0 flex-col rounded-2xl border border-line p-4">
            <Icon size={35} className="rounded-lg bg-mist p-2 text-sky" aria-hidden="true" />
            <h3 className="mt-3 font-display text-xl font-bold leading-tight text-navy">{title}</h3>
            <p className="mt-2 mb-4 flex-1 text-sm leading-relaxed text-muted">{text}</p>
            <div className="rounded-xl bg-mist px-3 py-3 text-center text-navy"><p className="font-display text-xl font-bold">{value}</p><p className="text-sm">{detail}</p></div>
            <a href={href} onClick={href === "#orcamento" ? openQuote : undefined} className="mt-2 inline-flex min-h-11 items-center font-medium text-sky underline">{action}</a>
          </article>)}
        </div>
        <p className="mt-5 text-center text-sm text-muted">Valores e escopo sujeitos à confirmação. O orçamento não gera cobrança.</p>
      </section>

      <section id="como-funciona" className="grid items-start gap-6 py-8 sm:py-10 lg:grid-cols-2">
        <div className="rounded-3xl border border-line bg-surface p-5 sm:p-7">
          <h2 className="font-display text-3xl font-bold text-navy">Como funciona</h2>
          <ul className="mt-4 grid gap-3 leading-relaxed text-muted">
            <li><a href="/nuvem#capturar" className="font-medium text-sky underline">Capture e organize</a>. Escreva uma ideia e transforme em nota.</li>
            <li><a href="/nuvem#conectar" className="font-medium text-sky underline">Conecte suas ideias</a>. Escolha duas ideias e ligue uma à outra.</li>
            <li><a href="/nuvem#guardar" className="font-medium text-sky underline">Guarde e leve com você</a>. Baixe ou importe uma cópia do quadro.</li>
            <li><a href="/conta" className="font-medium text-sky underline">Minha conta</a>. Guarde projetos na nuvem e compartilhe por e-mail.</li>
            <li><a href="/documentos" className="font-medium text-sky underline">Documentos</a>. Extraia texto de PDF e TXT.</li>
            <li><a href="/nuvem#calculadora" className="font-medium text-sky underline">Simulação</a>. Explore cenários para refletir sobre sua ideia.</li>
          </ul>
          <p className="mt-4 rounded-xl bg-mist p-4 text-sm text-navy">Com conta confirmada, até 2 testes de ideias e 1 de documento com IA, conforme a disponibilidade do provedor e os limites do serviço.</p>
        </div>
        <AccountAccess embedded />
      </section>

      <details id="orcamento" className="rounded-3xl border border-line bg-mist p-5 sm:p-8">
        <summary className="inline-flex min-h-12 cursor-pointer items-center rounded-xl bg-navy px-6 py-3 font-medium text-surface">Fazer orçamento</summary>
        <QuoteBuilder />
      </details>
      <section className="my-8 flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-navy p-6 text-surface sm:p-8"><div><p className="text-xs tracking-widest text-mist">VAMOS ORGANIZAR O PRÓXIMO PASSO</p><h2 className="mt-3 font-display text-3xl">Uma ideia de cada vez.</h2><p className="mt-3 max-w-xl leading-relaxed text-mist">Explore o quadro, conheça os documentos ou converse sobre o serviço de que você precisa.</p></div><a href="/contato" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-surface px-5 font-medium text-navy">Entrar em contato <ArrowRight size={18} aria-hidden="true" /></a></section>
      {children}
      <footer className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line py-6 text-sm text-muted"><div><p>Nuven Bot · Ideias com espaço para crescer.</p><p className="mt-2">Desenvolvido com apoio do ChatGPT.</p></div><a href="/nuvem" className="min-h-11 content-center text-navy">Acessar demonstração →</a></footer>
    </main>
  );
}
