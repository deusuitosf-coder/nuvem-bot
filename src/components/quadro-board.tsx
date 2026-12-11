import { NuvinhaAtividade, pintarAtividade } from "@/components/nuvinha-atividade";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { BOARD_STORAGE_KEY, mergeBoards, parseBoard, serializeBoard } from "@/lib/quadro-storage";
import { plainText } from "@/lib/guardrails";
import { applyTool, emptyBoard, runTurn, type Board, type Caixa, type Note } from "@/lib/quadro";

const tone: Record<Note["cor"], string> = {
  navy: "bg-navy text-surface",
  sky: "bg-mist text-navy",
  mist: "bg-surface text-navy",
  ok: "bg-mist text-ok",
  warn: "bg-mist text-warn",
};

function center(item: Note | Caixa) {
  return { x: item.x + 96, y: item.y + 48 };
}

const guides = [
  {
    id: "capturar",
    title: "Capture e organize",
    description: "Separe uma ideia em três notas para decidir por onde começar.",
    questions: ["Qual ideia você quer tirar da cabeça?", "O que precisa de atenção primeiro?", "Qual é o menor passo que você pode dar?"],
    labels: ["Ideia", "Prioridade", "Próximo passo"],
    action: "Criar notas organizadas",
  },
  {
    id: "conectar",
    title: "Conecte suas ideias",
    description: "Monte um mapa de causa e efeito com setas.",
    questions: ["O que provoca a situação?", "Que efeito isso produz?", "Que solução você quer tentar?"],
    labels: ["Causa", "Efeito", "Solução"],
    action: "Montar mapa de conexões",
  },
] as const;

export function QuadroBot({ task }: { task: "quadro" | "capturar" | "conectar" | "guardar" }) {
  const [board, setBoard] = useState<Board>(emptyBoard);
  const boardRef = useRef(board);
  boardRef.current = board;
  const [draft, setDraft] = useState("");
  const [ready, setReady] = useState(false);
  const [storageMessage, setStorageMessage] = useState("Carregando rascunho local…");
  const [canSave, setCanSave] = useState(true);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(BOARD_STORAGE_KEY);
      if (raw !== null) setBoard(parseBoard(raw));
      setReady(true);
    } catch {
      setCanSave(false);
      setReady(true);
      setStorageMessage("Não foi possível ler o rascunho. O conteúdo armazenado foi preservado. Exporte as novas notas para não perdê-las.");
    }
  }, []);
  useEffect(() => {
    if (!ready || !canSave) return;
    try {
      localStorage.setItem(BOARD_STORAGE_KEY, serializeBoard(board));
      setStorageMessage("Salvo neste navegador. Não sincroniza com outros aparelhos.");
    } catch {
      setStorageMessage("Não foi possível salvar. Exporte o quadro antes de fechar esta página.");
    }
  }, [board, ready, canSave]);

  function exportBoard(filename = "nuven-bot-quadro") {
    try {
      const url = URL.createObjectURL(new Blob([serializeBoard(board)], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = filename + ".json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return true;
    } catch {
      setStorageMessage("Não foi possível exportar este quadro.");
      return false;
    }
  }
  const [log, setLog] = useState<{ who: "voce" | "bot"; text: string }[]>([
    { who: "bot", text: "Peça notas, um diagrama ou a análise de um faturamento fictício. Eu não prevejo o mercado." },
  ]);

  const [working, setWorking] = useState(false);
  const [failed, setFailed] = useState(false);
  async function send(value: string) {
    if (!ready || working) return;
    const clean = plainText(value, 400);
    if (!clean) return;
    setWorking(true);
    setFailed(false);
    try {
      await pintarAtividade();
      const turn = runTurn(clean, boardRef.current);
    setBoard(turn.board);
    setLog((current) => [...current, { who: "voce", text: clean }, { who: "bot", text: turn.said }]);
    setDraft("");
    } catch { setDraft(clean); setFailed(true); } finally { setWorking(false); }
  }

  const [guideResult, setGuideResult] = useState<Record<string, string>>({});

  function submitGuide(event: FormEvent<HTMLFormElement>, guide: typeof guides[number]) {
    event.preventDefault();
    if (!ready) return;
    const data = new FormData(event.currentTarget);
    const answers = guide.labels.map((_, index) => plainText(String(data.get(String(index)) ?? ""), 96));
    const report = (message: string) => setGuideResult((current) => ({ ...current, [guide.id]: message }));
    if (answers.some((answer) => !answer)) {
      report("Responda às três perguntas para montar o seu modelo.");
      return;
    }
    const current = boardRef.current;
    const y = Math.max(-132, ...[...current.notes, ...current.boxes].map((item) => item.y)) + 148;
    let next = current;
    const ids = answers.map((answer, index) => {
      const text = guide.labels[index] + ": " + answer;
      const args = { x: 16 + index * 230, y };
      next = guide.id === "capturar"
        ? applyTool(next, { name: "criar_nota", args: { ...args, texto: text } }).board
        : applyTool(next, { name: "criar_caixa", args: { ...args, titulo: text } }).board;
      return guide.id === "capturar" ? next.notes.at(-1)!.id : next.boxes.at(-1)!.id;
    });
    if (guide.id === "conectar") {
      next = applyTool(next, { name: "criar_seta", args: { de: ids[0], para: ids[1] } }).board;
      next = applyTool(next, { name: "criar_seta", args: { de: ids[1], para: ids[2] } }).board;
    }
    try {
      serializeBoard(next);
      setBoard(next);
      report(guide.id === "capturar"
        ? `Criei três notas. Comece por: ${answers[2]}`
        : `Liguei causa, efeito e solução. Para lidar com “${answers[1]}”, tente: ${answers[2]}`);
    } catch {
      report("O quadro atingiu seu limite. Exporte uma cópia antes de continuar.");
    }
  }

  const items = [...board.notes, ...board.boxes];
  const byId = new Map(items.map((item) => [item.id, item]));

  return (
    <section id="quadro" className="mt-4 rounded-[var(--radius-card)] border border-line bg-surface p-4">
      <h2 className="font-display text-xl text-navy">Área de trabalho</h2>
      <p role="status" className="mt-2 text-sm text-muted">{storageMessage}</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {guides.filter(guide => guide.id === task).map((guide) => (
          <section id={guide.id} key={guide.id} className="min-w-0 rounded-xl border border-line bg-bg p-4">
            
            <p className="mt-1 text-sm text-muted">{guide.description}</p>
            <form className="mt-3 grid gap-3" onSubmit={(event) => submitGuide(event, guide)}>
              {guide.questions.map((question, index) => (
                <label key={question} className="text-sm text-navy">
                  {question}
                  <input required maxLength={guide.id === "conectar" ? 68 : 96} name={String(index)} className="mt-1 min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-base" />
                </label>
              ))}
              <button disabled={!ready || working} className="min-h-11 rounded-xl bg-navy px-4 text-sm text-surface disabled:opacity-50">{guide.action}</button>
            </form>
            <p role="status" className="mt-2 break-words text-sm text-navy">{guideResult[guide.id]}</p>
          </section>
        ))}
      </div>
      {task === "guardar" && <section id="guardar" className="mt-4 rounded-xl border border-line bg-bg p-4">
      
      <p className="mt-1 text-sm text-muted">Baixe uma cópia para depois abrir em outro aparelho.</p>
      <form className="mt-3 grid gap-2" onSubmit={(event) => {
        event.preventDefault();
        if (!ready) return;
        const name = String(new FormData(event.currentTarget).get("nome") ?? "").trim();
        const filename = name.replace(/[^\p{L}\p{N} _-]/gu, "").trim() || "nuven-bot-quadro";
        if (exportBoard(filename)) {
          setGuideResult((current) => ({ ...current, guardar: `Cópia preparada: ${filename}.json. Para abrir em outro aparelho, leve o arquivo e use “Adicionar backup JSON ao quadro”.` }));
        }
      }}>
        <label className="text-sm text-navy">Que nome você quer dar à cópia?
          <input name="nome" maxLength={60} placeholder="Meu projeto" className="mt-1 min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-base" />
        </label>
        <button type="submit" disabled={!ready || working} className="mt-3 min-h-11 rounded-xl border border-line px-4 text-sm text-navy disabled:opacity-50">Exportar quadro JSON</button>
      </form>
      <p role="status" className="mt-2 break-words text-sm text-navy">{guideResult.guardar}</p>
      <label className="mt-3 block text-sm text-navy">Adicionar backup JSON ao quadro
        <input type="file" accept=".json,application/json" disabled={!ready || working} className="mt-2 block w-full text-sm" onChange={async (event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (!file) return;
          try {
            if (file.size > 2_000_000) throw new Error("Arquivo muito grande.");
            const incoming = parseBoard(await file.text());
            // Validate the entire append before making any state change.
            const next = mergeBoards(boardRef.current, incoming);
            setBoard(next);
          } catch {
            setStorageMessage("Backup inválido ou limite excedido. Suas notas atuais foram preservadas.");
          }
        }} />
      </label>
      </section>}
      <p className="mt-4 text-sm leading-relaxed text-muted">O pedido chama uma ferramenta. O quadro muda. Os números do exemplo são fictícios.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.8fr)]">
        <div className="relative max-h-[32rem] min-h-80 overflow-auto rounded-[var(--radius-card)] border border-line bg-bg" role="region" aria-label="Quadro de notas">
          <div className="relative min-w-[44rem]" style={{ height: Math.max(448, ...items.map((item) => item.y + 148)) }}>
            <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
              {board.arrows.map((arrow) => {
                const from = byId.get(arrow.de);
                const to = byId.get(arrow.para);
                if (!from || !to) return null;
                const start = center(from);
                const end = center(to);
                return <line key={arrow.id} x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="currentColor" className="text-sky" strokeWidth="2" />;
              })}
            </svg>
            {board.notes.map((note, index) => (
              <article key={note.id} className={`absolute w-44 rounded-[var(--radius-card)] border border-line p-3 shadow-sm ${tone[note.cor]}`} style={{ left: note.x, top: note.y }}>
                <p className="text-xs">Nota {index + 1}</p>
                <p className="mt-1 break-words text-sm leading-relaxed">{note.texto}</p>
              </article>
            ))}
            {board.boxes.map((box, index) => (
              <article key={box.id} className="absolute w-52 rounded-[var(--radius-card)] border border-navy bg-surface p-3 text-navy" style={{ left: box.x, top: box.y }}>
                <p className="text-xs">Caixa {index + 1}</p>
                <h3 className="mt-1 break-words text-sm font-medium leading-relaxed">{box.titulo}</h3>
              </article>
            ))}
          </div>
        </div>
        <div className="flex min-h-80 flex-col rounded-[var(--radius-card)] border border-line bg-bg p-3">
          <div className="flex flex-1 flex-col gap-2 overflow-auto" aria-live="polite">
            {log.map((line, index) => (
              <p key={`${line.who}-${index}`} className={`rounded-xl px-3 py-2 text-sm leading-relaxed ${line.who === "bot" ? "bg-surface text-navy" : "bg-navy text-surface"}`}>
                {line.text}
              </p>
            ))}
          </div>
          <NuvinhaAtividade escrevendo={working} mensagem={working ? "Preparando sua resposta…" : ""} />
          {failed && <p role="alert">Não foi possível concluir o pedido.</p>}
          <form
            className="mt-3 grid gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              send(draft);
            }}
          >
            <label className="text-sm text-navy" htmlFor="quadro-chat">
              Pedido
              <input
                id="quadro-chat"
                disabled={!ready || working}
                maxLength={400}
                placeholder="Crie uma nota: minha ideia"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-base"
              />
            </label>
            <button type="submit" disabled={!ready || working || !draft.trim()} className="min-h-11 rounded-xl bg-navy px-4 text-sm text-surface disabled:opacity-50">
              {failed ? "Tentar novamente" : "Enviar"}
            </button>
          </form>
          <div className="mt-2 grid gap-2">
            <button type="button" className="min-h-11 rounded-xl border border-line px-3 text-left text-sm text-navy" onClick={() => send("Crie 3 notas sobre problemas do cliente.")}>
              Criar 3 notas
            </button>
            <button type="button" className="min-h-11 rounded-xl border border-line px-3 text-left text-sm text-navy" onClick={() => send("Analise faturamento de R$ 10.000 com 100 clientes e aumento de 15%.")}>
              Analisar faturamento
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
