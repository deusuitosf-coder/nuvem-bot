import { useRef, useState } from "react";
import { ArrowUpRight, ClipboardList, CreditCard, FileText, Lightbulb, Mail, UserRound, X } from "lucide-react";
import type { Lang } from "@/lib/nuvem-lang";

const destinations = [
  { href: "/nuvem#calculadora", Icon: Lightbulb },
  { href: "/documentos", Icon: FileText },
  { href: "/orcamento", Icon: ClipboardList },
  { href: "/conta#pedidos", Icon: CreditCard },
  { href: "/conta", Icon: UserRound },
  { href: "/contato", Icon: Mail },
];

const copy = {
  pt: {
    greeting: "Olá! Escolha o que você quer fazer.",
    close: "Fechar Nuvem Piloto",
    language: "Idioma do assistente",
    labels: ["Testar uma ideia", "Analisar um documento", "Montar um orçamento", "Acompanhar pagamento", "Acessar minha conta", "Falar com o suporte"],
    support: "Use a página de contato para preparar um e-mail para o atendimento humano.",
  },
  en: {
    greeting: "Hi! Choose what you’d like to do.",
    close: "Close Nuvem Piloto",
    language: "Assistant language",
    labels: ["Test an idea", "Analyze a document", "Build a quote", "Check payment status", "Open my account", "Contact support"],
    support: "Use the contact page to prepare an email for human support.",
  },
  es: {
    greeting: "¡Hola! Elige qué quieres hacer.",
    close: "Cerrar Nuvem Piloto",
    language: "Idioma del asistente",
    labels: ["Probar una idea", "Analizar un documento", "Preparar un presupuesto", "Consultar el pago", "Acceder a mi cuenta", "Contactar con soporte"],
    support: "Usa la página de contacto para preparar un correo para el equipo de soporte.",
  },
};

export function NuvemPiloto() {
  const [language, setLanguage] = useState<Lang>("pt");
  const panel = useRef<HTMLElement>(null);
  const text = copy[language];
  return (
    <div className="print:hidden">
      <button
        type="button"
        popoverTarget="nuvem-piloto"
        className="fixed right-3 bottom-3 z-40 inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-navy px-4 font-sans text-sm font-semibold text-surface shadow-lg sm:right-5 sm:bottom-5"
      >
        <img src="/nuvem-piloto.webp" alt="" width="28" height="28" className="size-7 rounded-full object-cover" />
        Nuvem Piloto
      </button>
      <section
        id="nuvem-piloto"
        ref={panel}
        popover="auto"
        aria-labelledby="nuvem-piloto-title"
        lang={language === "pt" ? "pt-BR" : language}
        className="fixed inset-auto right-3 bottom-17 m-0 max-h-[calc(100dvh-5rem)] w-sm max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-2xl border border-line bg-surface p-4 font-sans text-ink shadow-xl sm:right-5 sm:bottom-19"
      >
        <header className="flex items-center gap-3">
          <img src="/nuvem-piloto.webp" alt="" width="40" height="40" className="size-10 rounded-lg object-cover" />
          <h2 id="nuvem-piloto-title" className="min-w-0 flex-1 font-display text-xl text-navy">Nuvem Piloto</h2>
          <button
            type="button"
            popoverTarget="nuvem-piloto"
            popoverTargetAction="hide"
            aria-label={text.close}
            className="grid size-11 shrink-0 place-items-center rounded-lg text-navy hover:bg-mist"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </header>
        <p className="mt-3 rounded-xl bg-mist px-3 py-2 text-sm text-navy">{text.greeting}</p>
        <label className="mt-3 flex flex-wrap items-center justify-between gap-x-2 text-sm text-muted">
          {text.language}
          <select
            className="min-h-11 rounded-lg border border-line bg-surface px-2 text-navy"
            value={language}
            onChange={(event) => setLanguage(event.currentTarget.value as Lang)}
          >
            <option value="pt" lang="pt-BR">Português</option>
            <option value="en" lang="en">English</option>
            <option value="es" lang="es">Español</option>
          </select>
        </label>
        <ul className="mt-2 grid gap-1">
          {destinations.map(({ href, Icon }, index) => (
            <li key={href}>
              <a href={href} onClick={() => panel.current?.hidePopover()} className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-navy hover:bg-mist">
                <Icon aria-hidden="true" size={17} className="shrink-0 text-sky" />
                <span className="flex-1">{text.labels[index]}</span>
                <ArrowUpRight aria-hidden="true" size={15} className="shrink-0" />
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 border-t border-line pt-3 text-sm text-muted">{text.support}</p>
      </section>
    </div>
  );
}
