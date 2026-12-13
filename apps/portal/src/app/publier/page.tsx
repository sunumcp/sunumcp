export default function PublierPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-semibold">Publier un serveur MCP</h1>
      <p className="mt-2 text-[var(--sunumcp-muted)]">
        V1 : publication via GitHub OAuth + scan automatique. Branchement auth à venir.
      </p>
      <div className="mt-8 space-y-4 rounded-xl border border-[var(--sunumcp-line)] bg-white p-6">
        <label className="block text-sm font-medium">
          URL du dépôt GitHub
          <input
            type="url"
            placeholder="https://github.com/org/sn-mon-serveur"
            className="mt-1 w-full rounded-lg border border-[var(--sunumcp-line)] px-3 py-2"
            disabled
          />
        </label>
        <p className="text-sm text-[var(--sunumcp-muted)]">
          Ou depuis le terminal :{" "}
          <code className="rounded bg-[#e3f1eb] px-1.5 py-0.5">sunumcp publish</code>
        </p>
        <button
          type="button"
          disabled
          className="rounded-lg bg-[var(--sunumcp-green)]/50 px-4 py-2 text-white"
        >
          Lancer le scan (bientôt)
        </button>
      </div>
      <ul className="mt-8 list-disc space-y-2 pl-5 text-sm text-[var(--sunumcp-muted)]">
        <li>Licence ouverte et README obligatoires</li>
        <li>Scan : secrets, dépendances, SBOM, probe MCP, descriptions d’outils</li>
        <li>
          Badge <strong>scanné</strong> automatique · <strong>vérifié</strong> après relecture
        </li>
        <li>Pas de secrets / paiements hébergés sur le hub</li>
      </ul>
    </div>
  );
}
