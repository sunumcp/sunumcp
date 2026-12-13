import Link from "next/link";
import { notFound } from "next/navigation";
import { FlagMini } from "@/components/FlagMini";
import { VerificationBadges } from "@/components/catalogue/VerificationBadges";
import { InstallPanel } from "@/components/servers/InstallPanel";
import { ServerDetailTabs } from "@/components/servers/ServerDetailTabs";
import { getInstall, getServer, type InstallConfig } from "@/lib/api";
import {
  countryMeta,
  formatUpdatedAt,
  serverAvatarStyle,
  serverInitials,
} from "@/lib/catalogue-helpers";
import { THEMES } from "@/lib/home-data";

export const dynamic = "force-dynamic";

const INSTALL_CLIENTS = ["claude-desktop", "cursor", "vscode", "chatgpt"] as const;

export default async function ServerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let server;
  const installs: Record<string, InstallConfig> = {};
  try {
    server = await getServer(id);
    await Promise.all(
      INSTALL_CLIENTS.map(async (client) => {
        try {
          installs[client] = await getInstall(id, client);
        } catch {
          /* keep others */
        }
      }),
    );
  } catch {
    notFound();
  }

  const avatar = serverAvatarStyle(server.category);
  const country = countryMeta(server.country);
  const theme = THEMES.find((t) => "category" in t && t.category === server.category);
  const license = server.license?.trim();
  const updated = formatUpdatedAt(server.updated_at);
  const repoHref = server.repository
    ? server.repository.startsWith("http")
      ? server.repository
      : `https://github.com/${server.repository.replace(/^\/+/, "")}`
    : null;

  const meta = [
    { label: "Éditeur", value: server.publisher },
    { label: "Version", value: server.version ?? "—" },
    { label: "Transport", value: server.hosted_by_hub && server.remote_url ? "HTTP" : "stdio" },
    { label: "Exécution", value: server.hosted_by_hub ? "Référence hub" : "Chez l’éditeur" },
    { label: "Licence", value: license ?? "—" },
    ...(server.hosted_by_hub ? [{ label: "Limite", value: "60 appels / min" }] : []),
  ];

  return (
    <main className="sunu-shell flex w-full flex-col gap-8 pb-24 pt-7">
      <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-2 text-[15px]">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-medium text-[var(--sunumcp-muted-2)] hover:text-[var(--sunumcp-ink)]"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 11l9-7 9 7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5 10v10h14V10" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Accueil
        </Link>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9AA8A1" strokeWidth="2.2">
          <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Link href="/catalogue" className="font-medium text-[var(--sunumcp-muted-2)] hover:text-[var(--sunumcp-ink)]">
          Catalogue
        </Link>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9AA8A1" strokeWidth="2.2">
          <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="font-bold text-[var(--sunumcp-ink)]" aria-current="page">
          {server.name}
        </span>
      </nav>

      <div className="flex w-full flex-col items-start gap-10 lg:flex-row lg:flex-nowrap">
        <div className="flex min-w-0 w-full flex-1 flex-col gap-6">
          <section className="flex flex-wrap items-start gap-6">
            <span
              className="inline-flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-[20px] font-[family-name:var(--font-display)] text-[22px] font-extrabold"
              style={{ background: avatar.bg, color: avatar.fg }}
            >
              {serverInitials(server.name)}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-3" style={{ flexBasis: 400 }}>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="m-0 text-[36px] leading-[1.1] font-extrabold">{server.name}</h1>
                {license && (
                  <span
                    title={`Licence ${license}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--sunumcp-line)] px-2.5 py-1 text-[13px] font-semibold text-[var(--sunumcp-muted)]"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#55645D" strokeWidth="2">
                      <path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z" />
                    </svg>
                    {license}
                  </span>
                )}
              </div>
              <span className="flex flex-wrap items-center gap-2 text-sm text-[var(--sunumcp-muted-2)]">
                <span>
                  par <span className="font-semibold text-[var(--sunumcp-ink)]">{server.publisher}</span>
                </span>
                <span aria-hidden className="h-[3px] w-[3px] rounded-full bg-[#9AA8A1]" />
                <span className="inline-flex items-center gap-1">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6B7A73" strokeWidth="2">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" strokeLinecap="round" />
                  </svg>
                  Mis à jour {updated}
                </span>
              </span>
              <p className="m-0 max-w-[720px] text-[17px] leading-relaxed text-[var(--sunumcp-ink-2)]">
                {server.description}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[13px] font-semibold">
                {country && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sunumcp-bg-soft)] py-1 pr-2.5 pl-1.5 text-[var(--sunumcp-ink-2)]">
                    <FlagMini
                      dir={country.dir}
                      bands={country.s}
                      star={country.star}
                      starFill={country.sf}
                      starStroke={"ss" in country ? country.ss : undefined}
                    />
                    {country.name}
                  </span>
                )}
                {theme && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sunumcp-bg-soft)] px-2.5 py-1 text-[var(--sunumcp-ink-2)]">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={theme.fg} strokeWidth="2">
                      <path d={theme.icon} strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {theme.name}
                  </span>
                )}
                <VerificationBadges verification={server.verification} align="start" />
              </div>
            </div>
          </section>

          <ServerDetailTabs server={server} />
        </div>

        <div className="flex w-full shrink-0 flex-col gap-5 lg:w-[340px] lg:max-w-[340px]">
          <InstallPanel installs={installs} hosted={server.hosted_by_hub} />

          <aside className="flex flex-col rounded-[20px] border border-[var(--sunumcp-line)] px-[22px] py-2">
            {meta.map((row, i) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3 py-3 text-sm"
                style={{ borderTop: i ? "1px solid #EDF1EE" : "0" }}
              >
                <span className="text-[var(--sunumcp-muted-2)]">{row.label}</span>
                <span className="text-right font-semibold">{row.value}</span>
              </div>
            ))}
            {repoHref ? (
              <a
                href={repoHref}
                target="_blank"
                rel="noreferrer"
                className="mb-3 mt-2 inline-flex w-full items-center justify-center gap-2 rounded-[11px] border border-[var(--sunumcp-line-2)] py-2.5 text-sm font-semibold"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
                </svg>
                Voir le dépôt
              </a>
            ) : (
              <span className="mb-3 mt-2 inline-flex w-full items-center justify-center gap-2 rounded-[11px] border border-[var(--sunumcp-line-2)] py-2.5 text-sm font-semibold text-[var(--sunumcp-muted-2)]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
                </svg>
                Voir le dépôt
              </span>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
