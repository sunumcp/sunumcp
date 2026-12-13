"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function CatalogueError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="sunu-shell flex flex-col gap-4 py-16">
      <h1 className="m-0 text-2xl font-extrabold">Catalogue indisponible</h1>
      <p className="m-0 max-w-lg text-[var(--sunumcp-muted)]">
        Erreur de chargement (souvent un cache Next.js corrompu en dev). Arrêtez tous les serveurs
        <code className="mx-1 font-mono text-sm">npm run dev</code>, supprimez{" "}
        <code className="font-mono text-sm">apps/portal/.next</code>, puis relancez un seul
        instance.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-[10px] bg-[var(--sunumcp-green)] px-4 py-2 text-sm font-semibold text-white"
        >
          Réessayer
        </button>
        <Link href="/" className="sunu-link text-sm font-semibold">
          Retour à l&apos;accueil
        </Link>
      </div>
    </main>
  );
}