export function NuvinhaAtividade({ escrevendo, mensagem }: { escrevendo: boolean; mensagem: string }) {
  return <div role="status" className="mt-2 flex items-center gap-2 text-sm text-navy">
    {mensagem && <svg aria-hidden="true" viewBox="0 0 64 56" className="h-10 w-12 shrink-0" fill="white" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 39a10 10 0 0 1-2-20 14 14 0 0 1 26-4 12 12 0 0 1 5 24Z"/>
      <path d="M18 24h1m8 0h1m-8 6q3 3 6 0"/>
      <rect x="32" y="29" width="21" height="23" rx="3" fill="#e6f5ff"/>
      <path d="M38 29h9v4h-9z"/>
      {escrevendo ? <path className="nuvinha-lapis" d="m41 44 1-5 12-12 4 4-12 12z" fill="#ffcf70"/> : <path d="m37 42 4 4 7-9"/>}
    </svg>}{mensagem}
  </div>;
}

// Give the browser a paint opportunity before synchronous board calculations.
export function pintarAtividade() {
  return new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
}
