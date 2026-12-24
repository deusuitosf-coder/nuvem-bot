import { AGENTS, ROUNDS } from "@/lib/sim-engine";
import { useEffect, type ReactNode } from "react";
import { ArrowRight, Check, ClipboardList, FileText, GitBranch, Layers, Lightbulb, Mail, Play, StickyNote } from "lucide-react";

export function NuvenHome({ children }: { children?: ReactNode }) {
  useEffect(() => {
    const legacy = () => {
      const hash = window.location.hash;
      if (hash === "#orcamento") window.location.replace("/orcamento");
      if (hash === "#criar-conta") window.location.replace("/conta?modo=cadastro");
      if (hash === "#entrar") window.location.replace("/conta");
    };
    legacy();
    window.addEventListener("hashchange", legacy);
    return () => window.removeEventListener("hashchange", legacy);
  }, []);
  return (
    <main className="mx-auto max-w-6xl px-5 py-6 font-sans text-ink sm:px-8 sm:py-8">
      <header className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 pb-5">
        <a href="/" aria-label="Nuvem Bot — início" className="flex items-center gap-2.5 text-navy">
          <img src="/nuven-logo.svg" alt="" width="40" height="40" />
          <span className="font-display text-2xl">Nuvem Bot</span>
        </a>
        <nav aria-label="Navegação principal" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-base font-semibold text-navy">
          <a href="#como-funciona" className="min-h-11 content-center">Como funciona</a>
          <a href="#servicos" className="min-h-11 content-center">Serviços</a>
          <a href="/contato" className="min-h-11 content-center">Atendimento</a>
          <a href="/conta" className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface px-4">Entrar</a>
          <a href="/conta?modo=cadastro" className="inline-flex min-h-11 items-center rounded-xl bg-navy px-4 text-surface">Criar conta</a>
        </nav>
      </header>

      <section className="grid items-center gap-7 rounded-3xl border border-line bg-mist p-5 sm:p-9 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="min-w-0">
          <h1 className="max-w-md font-display font-bold text-4xl leading-tight text-navy sm:text-5xl lg:text-6xl">E se suas ideias ganhassem um espaço para se conectar? <span className="block">Nuvem Bot, a sua melhor conexão.</span></h1>
          <p className="mt-4 max-w-sm text-lg font-medium leading-relaxed text-navy">Organize notas, conecte etapas e planeje seu próximo passo.</p>
          <a href="/quadro" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-navy px-4 py-3 font-medium text-surface">
            Experimentar o quadro <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>
        <div className="flex min-w-0 flex-col items-center gap-3">
          <div className="relative isolate grid aspect-[2/1] w-full place-items-center overflow-hidden rounded-2xl">
            <svg viewBox="0 0 400 200" aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 h-full w-full">
              {[false, true].map((lower) => (
                <g key={String(lower)} transform={lower ? "translate(400 200) rotate(180)" : undefined}>
                  {Array.from({ length: 13 }, (_, index) => {
                    const x = 12 + index * 31;
                    const y = 12 + ((index * 37) % 53);
                    const hubX = 56 + Math.floor(index / 4) * 95;
                    const hubY = 58 + (index % 3) * 5;
                    const route = `M ${x} ${y} L ${hubX} ${hubY} L 200 100`;
                    return (
                      <g key={x}>
                        <path d={route} fill="none" stroke="#789db7" strokeOpacity=".65" strokeWidth="1.6" />
                        <circle cx={x} cy={y} r={index % 3 === 0 ? 3.5 : 2} fill="#4486a3" />
                        {index % 2 === 0 && <circle r="2.5" fill="#228e92" className="motion-reduce:hidden">
                          <animateMotion path={route} dur="5s" begin={`-${index * 0.7}s`} repeatCount="indefinite" />
                        </circle>}
                      </g>
                    );
                  })}
                </g>
              ))}
            </svg>
            <img src="/nuvem-piloto.webp" alt="Nuvinha com uma prancheta" width="205" height="234" className="w-24 rounded-2xl sm:w-28 lg:w-32" />
          </div>
          <div className="w-full min-w-0 rounded-2xl border border-line bg-surface p-3 shadow-sm sm:p-4">
            <p className="flex items-center gap-2 border-b border-line pb-3 text-base font-bold text-navy">
              <ClipboardList size={18} aria-hidden="true" /> Exemplo de quadro
            </p>
            <ol className="mt-3 grid gap-2 text-navy min-[500px]:grid-cols-3">
              {[
                { title: "Ideia", detail: "Organizar uma feira", Icon: Lightbulb, href: "/quadro?atividade=capturar" },
                { title: "Plano", detail: "Listar tarefas e responsáveis", Icon: ClipboardList, href: "/quadro?atividade=conectar" },
                { title: "Próximo passo", detail: "Convidar a equipe", Icon: Check, href: "/quadro" },
              ].map(({ title, detail, Icon, href }) => (
                <li key={title} className="min-w-0">
                  <a href={href} className="block h-full rounded-xl border border-line bg-bg p-3 transition-colors hover:border-sky hover:bg-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky active:bg-mist">
                    <Icon size={22} className="text-sky" aria-hidden="true" />
                    <p className="mt-2 text-base font-bold">{title}</p>
                    <p className="mt-1 break-words text-sm font-medium leading-relaxed text-navy">{detail}</p>
                    <span className="mt-3 flex items-center gap-1 text-sm font-semibold text-navy">Abrir <ArrowRight size={16} aria-hidden="true" /></span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section aria-labelledby="simulacao-titulo" className="my-5 rounded-2xl border border-line bg-mist p-5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-7">
        <div>
          <h2 id="simulacao-titulo" className="font-display text-2xl leading-tight text-navy sm:text-3xl">
            {AGENTS.toLocaleString("pt-BR")} agentes virtuais em {ROUNDS} rodadas
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Veja como perfis simulados reagem ao mesmo cenário e acompanhe a adesão a cada rodada.
          </p>
        </div>
        <a href="/nuvem#demonstracao-agentes" className="nuven-action mt-4 shrink-0 sm:mt-0">
          Ver agentes em ação <ArrowRight size={18} aria-hidden="true" />
        </a>
      </section>

      <section id="servicos" aria-labelledby="servicos-title" className="py-10 sm:py-12">
        <h2 id="servicos-title" className="text-center font-display text-3xl text-navy sm:text-4xl">Escolha como começar</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { Icon: Play, title: "Demonstração", description: "Conheça o quadro e pratique como organizar suas ideias.", price: "Grátis", detail: "Quadro de demonstração", label: "Abrir demonstração", href: "/quadro" },
            { Icon: ClipboardList, title: "Serviço simples", description: "Planeje um serviço pontual para organizar sua ideia.", price: "R$ 100", detail: "por serviço", label: "Ver orçamento simples", href: "/orcamento" },
            { Icon: Layers, title: "Projeto personalizado", description: "Descreva seu objetivo e o que precisa ser entregue.", price: "R$ 800", detail: "valor inicial, sob orçamento", label: "Ver orçamento de projeto", href: "/orcamento?servico=empresa" },
          ].map(({ Icon, title, description, price, detail, label, href }) => (
            <article key={title} className="flex min-w-0 flex-col rounded-2xl border border-line bg-surface p-5 text-navy">
              <h3 className="flex items-center gap-2 font-semibold"><Icon size={20} className="shrink-0 text-sky" aria-hidden="true" />{title}</h3>
              <p className="mb-4 mt-2 flex-1 text-sm leading-relaxed text-muted">{description}</p>
              <div className="rounded-xl bg-mist px-3 py-4 text-center">
                <p className="font-display text-3xl">{price}</p>
                <p className="mt-1 text-xs text-muted">{detail}</p>
              </div>
              <a href={href} className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 text-center text-sm font-medium text-navy underline">
                {label} <ArrowRight size={16} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
        <p className="mt-4 text-center text-sm text-muted">Valores e escopo sujeitos à confirmação. O orçamento é uma estimativa.</p>
      </section>

      <section id="como-funciona" className="border-t border-line py-12">
        <p className="text-sm tracking-widest text-sky">O QUE VOCÊ PODE FAZER HOJE</p>
        <h2 className="mt-3 font-display text-3xl text-navy sm:text-4xl">Menos ideias espalhadas. Mais clareza.</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            { Icon: StickyNote, title: "Capture e organize", action: "Abrir notas e caixas", href: "/quadro?atividade=capturar", body: "Crie notas e caixas com comandos simples. Organize o conteúdo e consulte um resumo do que está no quadro." },
            { Icon: GitBranch, title: "Conecte suas ideias", action: "Abrir quadro de conexões", href: "/quadro?atividade=conectar", body: "Ligue notas e caixas em diagramas. A demonstração também inclui cenários calculados, sem prever o mercado." },
            { Icon: FileText, title: "Guarde e leve com você", action: "Abrir quadro e backups", href: "/quadro?atividade=guardar", body: "O quadro salva neste navegador. Exporte um backup JSON ou acrescente um backup ao quadro sem substituir as notas atuais." },
          ].map(({ Icon, title, body, action, href }) => <article key={title} className="rounded-2xl border border-line bg-surface p-6"><Icon className="text-sky" size={28} aria-hidden="true" /><h3 className="mt-4 text-xl font-medium text-navy">{title}</h3><p className="mt-3 leading-relaxed text-muted">{body}</p><a href={href} className="mt-4 inline-flex min-h-11 items-center gap-2 font-medium text-sky underline">{action}<ArrowRight size={16} aria-hidden="true" /></a></article>)}
        </div>
        <p className="mt-8 rounded-xl bg-mist p-5 text-sm leading-relaxed text-navy">O quadro de demonstração salva neste navegador. Em Minha conta, crie projetos privados na nuvem e conceda acesso por e-mail. Em Documentos, extraia texto de PDF e TXT. IA e pagamentos dependem da ativação do provedor; não há cobrança automática ativa.</p>
      </section>


      <section id="para-quem" className="border-t border-line py-12">
        <h2 className="font-display text-3xl text-navy sm:text-4xl">Um próximo passo para cada rotina.</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Autônomos", "Separe pedidos, entregas e etapas de cada trabalho."],
            ["Lojas e pequenos negócios", "Planeje uma promoção e organize as ações antes de investir."],
            ["Equipes e empresas", "Mapeie processos e visualize as prioridades de um projeto."],
            ["Professores e estudantes", "Conecte assuntos, monte resumos e planeje trabalhos."],
            ["Criadores de conteúdo", "Reúna pautas, roteiros e ideias para suas publicações."],
            ["Documentos", "Organize a lista de documentos, o total de páginas e o escopo do seu pedido de orçamento. Leia PDF e TXT. Para análise por IA: 1 teste grátis por conta, até 3 páginas e 6.000 caracteres, quando o provedor for ativado."],
          ].map(([title, body]) => <article key={title} className="min-w-0 break-inside-avoid border-t border-line pt-4"><h3 className="font-display text-2xl leading-snug text-sky">{title}</h3><p className="mt-2 leading-relaxed text-muted">{body}</p><a href={title === "Documentos" ? "/documentos" : "/conta"} className="mt-3 inline-flex min-h-11 items-center text-sky underline">{title === "Documentos" ? "Abrir documentos" : "Abrir meus projetos"}</a></article>)}
        </div>
      </section>
      <section className="grid gap-6 border-t border-line py-12 sm:grid-cols-2" aria-label="Escolha por onde começar">
        <article className="rounded-2xl bg-mist p-6"><h2 className="font-display text-2xl text-navy">Explore um cenário</h2><p className="mt-3 leading-relaxed text-muted">Ajuste a mudança e veja como os cenários demonstrativos respondem. Use a conta como ponto de reflexão.</p><a href="/nuvem" className="mt-4 inline-flex min-h-11 items-center text-navy underline">Abrir simulação</a></article>
        <article className="rounded-2xl bg-mist p-6"><h2 className="font-display text-2xl text-navy">Organize no quadro</h2><p className="mt-3 leading-relaxed text-muted">Crie notas, conecte ideias e leve um backup. O conteúdo fica salvo neste navegador.</p><a href="/quadro" className="mt-4 inline-flex min-h-11 items-center text-navy underline">Abrir meu quadro</a></article>
      </section>
      <section id="duvidas" className="grid gap-8 border-t border-line py-12 lg:grid-cols-2">
        <div><p className="text-xs font-medium tracking-widest text-sky">ANTES DE COMEÇAR</p><h2 className="mt-3 font-display text-3xl text-navy sm:text-4xl">Tudo mais claro, desde o primeiro passo.</h2><p className="mt-4 leading-relaxed text-muted">Escolha como quer trabalhar. Aqui você encontra as diferenças entre a demonstração, sua conta e os serviços sob orçamento.</p><a href="/contato" className="mt-5 inline-flex min-h-11 items-center gap-2 font-medium text-sky underline">Falar com o atendimento <Mail size={18} aria-hidden="true" /></a></div>
        <div className="divide-y divide-line rounded-2xl border border-line bg-surface px-5">
          {[
            ["Preciso instalar alguma coisa?", "Não. O Nuvem Bot funciona pelo navegador. Use o mesmo endereço no celular e no computador."],
            ["Onde minhas notas ficam salvas?", "O quadro de demonstração salva neste navegador. Os projetos da sua conta ficam na nuvem. Você também pode exportar um JSON do quadro; esse arquivo não é um backup completo da conta."],
            ["Como funciona a análise por IA?", "Ela depende de conta confirmada, configuração do provedor e limites de uso. O texto só é enviado para análise quando você solicita. Confira as respostas antes de usá-las."],
            ["Gerar um orçamento já faz uma cobrança?", "Não. O rascunho ajuda a definir o escopo. Qualquer contratação precisa de confirmação do pedido, do preço e das condições de entrega."],
            ["Posso compartilhar um projeto?", "Na sua conta, o dono do projeto pode conceder leitura ou edição a um e-mail. A pessoa precisa entrar na própria conta para acessar o projeto compartilhado."],
          ].map(([question, answer]) => <details key={question} className="py-3"><summary className="min-h-11 cursor-pointer content-center pr-3 font-medium leading-relaxed text-navy">{question}</summary><p className="pb-3 pt-3 text-sm leading-relaxed text-muted">{answer}</p></details>)}
        </div>
      </section>

      <section className="my-8 flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-navy p-6 text-surface sm:p-8"><div><p className="text-xs tracking-widest text-mist">VAMOS ORGANIZAR O PRÓXIMO PASSO</p><h2 className="mt-3 font-display text-3xl">Uma ideia de cada vez.</h2><p className="mt-3 max-w-xl leading-relaxed text-mist">Explore o quadro, conheça os documentos ou converse sobre o serviço de que você precisa.</p></div><a href="/contato" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-surface px-5 font-medium text-navy">Entrar em contato <ArrowRight size={18} aria-hidden="true" /></a></section>
      {children}
      <footer className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line py-6 text-sm text-muted"><div><p>Nuvem Bot</p><p className="mt-2">Desenvolvido com apoio do ChatGPT.</p></div><a href="/nuvem" className="min-h-11 content-center text-navy">Acessar demonstração →</a></footer>
    </main>
  );
}
