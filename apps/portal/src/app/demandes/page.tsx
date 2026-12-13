import { listRequests } from "@/lib/api";

export default async function DemandesPage() {
  let requests: Array<{
    id: string;
    title: string;
    description: string;
    status: string;
    votes: number;
  }> = [];
  try {
    requests = await listRequests();
  } catch {
    requests = [];
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-semibold">Serveurs demandés</h1>
      <p className="mt-2 text-[var(--sunumcp-muted)]">
        Proposez une capacité manquante. Un vote par compte (auth bientôt).
      </p>
      <ul className="mt-8 space-y-3">
        {requests.map((r) => (
          <li key={r.id} className="rounded-xl border border-[var(--sunumcp-line)] bg-white p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold">{r.title}</h2>
                <p className="mt-1 text-sm text-[var(--sunumcp-muted)]">{r.description}</p>
                <p className="mt-2 text-xs uppercase tracking-wide text-[var(--sunumcp-muted)]">
                  {r.status}
                </p>
              </div>
              <span className="rounded-full bg-[#e3f1eb] px-3 py-1 text-sm font-medium">
                {r.votes}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
