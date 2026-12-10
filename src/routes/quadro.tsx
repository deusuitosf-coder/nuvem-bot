import { createFileRoute } from "@tanstack/react-router";
import { QuadroBot } from "@/components/quadro-board";

const tasks = { quadro: "Meu quadro de ideias", capturar: "Capture e organize", conectar: "Conecte suas ideias", guardar: "Guarde e leve com você" } as const;
type Task = keyof typeof tasks;
export const Route = createFileRoute("/quadro")({
  validateSearch: (search): { atividade?: Task } => {
    const value = search.atividade;
    return value === "capturar" || value === "conectar" || value === "guardar" ? { atividade: value } : {};
  },
  loaderDeps: ({ search }) => ({ task: search.atividade ?? "quadro" }),
  loader: ({ deps }) => deps.task,
  head: ({ loaderData }) => ({ meta: [{ title: tasks[loaderData ?? "quadro"] + " — Nuvem Bot" }] }),
  component: BoardPage,
});
function BoardPage() {
  const task = Route.useSearch().atividade ?? "quadro";
  return <main className="mx-auto min-h-screen max-w-5xl px-4 py-6 sm:px-8">
    <a className="inline-flex min-h-11 items-center text-navy underline" href="/">Voltar ao início</a>
    <h1 className="my-4 font-display text-4xl text-navy">{tasks[task]}</h1>
    {task === "quadro" && <div className="mb-5"><p className="font-display text-2xl text-navy">E se suas ideias ganhassem um espaço para se conectar?</p><p className="mt-1 text-muted">Nuvem Bot, ideias transformadas em possibilidades.</p></div>}
    <nav aria-label="Atividades do quadro" className="flex flex-wrap gap-2">
      {(Object.keys(tasks) as Task[]).filter(key => key !== task).map(key => <a key={key} className="inline-flex min-h-11 items-center rounded-xl border border-line px-3 text-navy" href={key === "quadro" ? "/quadro" : "/quadro?atividade=" + key}>{tasks[key]}</a>)}
    </nav>
    <QuadroBot task={task} />
  </main>;
}
