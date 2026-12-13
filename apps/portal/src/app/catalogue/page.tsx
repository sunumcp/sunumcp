import Link from "next/link";
import { CatalogueServerCard } from "@/components/catalogue/CatalogueServerCard";
import { searchServers } from "@/lib/api";
import { buildCatalogueHref, toggleCountryHref, type CatalogueSearchParams } from "@/lib/catalogue-url";
import { COUNTRIES, THEMES } from "@/lib/home-data";

export const dynamic = "force-dynamic";

function PathIcon({ d, stroke, size = 15 }: { d: string; stroke: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={d} />
    </svg>
  );
}

function SidebarFlag({
  dir,
  bands,
  star,
  starFill,
  starStroke,
}: {
  dir: "row" | "column";
  bands: string[];
  star?: boolean;
  starFill?: string;
  starStroke?: string;
}) {
  return (
    <span
      aria-hidden
      className="relative flex h-4 w-6 shrink-0 overflow-hidden rounded-[3px] outline outline-1 outline-black/10"
      style={{ flexDirection: dir }}
    >
      {bands.map((b, i) => (
        <span key={`${b}-${i}`} className="flex-1" style={{ background: b }} />
      ))}
      {star && (
        <svg width="8" height="8" viewBox="0 0 24 24" className="absolute left-2 top-1">
          <path
            d="M12 2L14.35 8.76L21.51 8.91L15.8 13.24L17.88 20.09L12 16L6.12 20.09L8.2 13.24L2.49 8.91L9.65 8.76Z"
            fill={starFill === "none" ? "transparent" : starFill || "#000"}
            stroke={starStroke || "none"}
            strokeWidth={starStroke ? 2.4 : 0}
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
}

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    country?: string;
    category?: string;
    verified?: string;
    view?: string;
  }>;
}) {
  const raw = await searchParams;
  const params: CatalogueSearchParams = {
    q: raw.q,
    country: raw.country,
    category: raw.category,
    verified: raw.verified,
    view: raw.view,
  };
  const q = params.q ?? "";
  const verifiedOnly = params.verified === "true";

  let servers: Awaited<ReturnType<typeof searchServers>>["servers"] = [];
  let total = 0;
  let error = false;

  try {
    const data = await searchServers(q, {
      category: params.category,
      country: params.country,
      verified: verifiedOnly,
      cache: "no-store",
    });
    servers = data.servers;
    total = data.total;
  } catch {
    error = true;
  }

  const verifiedHref = buildCatalogueHref(params, {
    verified: verifiedOnly ? undefined : "true",
  });

  return (
    <main className="sunu-shell flex w-full flex-col gap-8 pb-24 pt-7">
      <CatalogueTopBar
        params={params}
        q={q}
        total={total}
        verifiedOnly={verifiedOnly}
        verifiedHref={verifiedHref}
      />

      <div className="grid w-full grid-cols-1 items-start gap-x-10 gap-y-8 sm:grid-cols-[minmax(200px,248px)_minmax(0,1fr)]">
        <aside aria-label="Filtres" className="flex min-w-0 flex-col gap-7 sm:col-start-1 sm:row-start-1">
          <div className="flex flex-col gap-1.5">
            <span className="mb-1.5 text-xs font-bold tracking-[0.08em] text-[var(--sunumcp-muted-2)]">
              DOMAINE
            </span>
            {THEMES.map((d) => {
              const category = "category" in d ? d.category : undefined;
              const active =
                (category && params.category === category) ||
                (!category && !params.category && params.q === d.q);
              const href = category
                ? buildCatalogueHref(params, { category, q: undefined })
                : buildCatalogueHref(params, { q: d.q, category: undefined });
              return (
                <Link
                  key={d.name}
                  href={href}
                  className={`sunu-ink flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-sm hover:bg-[var(--sunumcp-bg-soft)] ${
                    active ? "bg-[var(--sunumcp-bg-soft)] font-bold" : "font-medium"
                  }`}
                >
                  <span
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                    style={{ background: d.bg }}
                  >
                    <PathIcon d={d.icon} stroke={d.fg} />
                  </span>
                  {d.name}
                </Link>
              );
            })}
            <Link
              href={buildCatalogueHref(params, { category: undefined })}
              className="sunu-link px-2.5 py-1.5 text-sm font-semibold"
            >
              Tous les domaines →
            </Link>
          </div>

          <div className="flex flex-col gap-1">
            <span className="mb-1.5 text-xs font-bold tracking-[0.08em] text-[var(--sunumcp-muted-2)]">
              PAYS
            </span>
            {COUNTRIES.slice(0, 6).map((c) => {
              const checked = params.country?.toUpperCase() === c.code;
              return (
                <Link
                  key={c.code}
                  href={toggleCountryHref(params, c.code)}
                  className="sunu-ink flex items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-left text-sm hover:bg-[var(--sunumcp-bg-soft)]"
                >
                  <span
                    aria-hidden
                    className="flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-[5px] border-[1.5px]"
                    style={{
                      borderColor: checked ? "var(--sunumcp-green)" : "#C5D0C9",
                      background: checked ? "var(--sunumcp-green)" : "#FFFFFF",
                    }}
                  >
                    {checked && (
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.4">
                        <path d="M5 12l5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </span>
                  <SidebarFlag
                    dir={c.dir}
                    bands={c.s}
                    star={c.star}
                    starFill={c.sf}
                    starStroke={"ss" in c ? c.ss : undefined}
                  />
                  {c.name}
                </Link>
              );
            })}
            <Link
              href={buildCatalogueHref(params, { country: undefined })}
              className="sunu-link px-2.5 py-1.5 text-sm font-semibold"
            >
              Tous les pays →
            </Link>
          </div>
        </aside>

        <section
          aria-label="Résultats"
          className="flex min-w-0 w-full flex-col gap-[18px] sm:col-start-2 sm:row-start-1"
        >

          {error && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              API indisponible — démarrez <code className="font-mono">apps/api</code>.
            </p>
          )}

          {!error && servers.length === 0 && (
            <p className="text-sm text-[var(--sunumcp-muted)]">Aucun serveur trouvé.</p>
          )}

          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
            {servers.map((s) => (
              <CatalogueServerCard key={s.id} server={s} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function CatalogueTopBar({
  params,
  q,
  total,
  verifiedOnly,
  verifiedHref,
}: {
  params: CatalogueSearchParams;
  q: string;
  total: number;
  verifiedOnly: boolean;
  verifiedHref: string;
}) {
  return (
    <div className="flex flex-col gap-5">
      <h1 className="sr-only">Catalogue</h1>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 text-[15px]">
          <Link href="/" className="sunu-muted inline-flex items-center gap-1.5 font-medium hover:text-[var(--sunumcp-ink)]">
            <svg
              aria-hidden
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 11l9-7 9 7" />
              <path d="M5 10v10h14V10" />
            </svg>
            Accueil
          </Link>
          <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9AA8A1" strokeWidth="2.2">
            <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="font-bold text-[var(--sunumcp-ink)]" aria-current="page">
            Catalogue
          </span>
        </nav>

        <div className="flex flex-wrap items-center gap-3.5">
          <Link
            href={verifiedHref}
            role="switch"
            aria-checked={verifiedOnly}
            className="sunu-ink inline-flex items-center gap-2.5 rounded-full border border-[var(--sunumcp-line-2)] bg-white py-1.5 pr-2 pl-3 text-sm font-semibold hover:border-[var(--sunumcp-green)]"
          >
            <svg
              aria-hidden
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--sunumcp-green)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
            Vérifiés uniquement
            <span
              aria-hidden
              className="flex h-5 w-[34px] items-center rounded-full p-0.5"
              style={{
                background: verifiedOnly ? "var(--sunumcp-green)" : "#C5D0C9",
                justifyContent: verifiedOnly ? "flex-end" : "flex-start",
              }}
            >
              <span className="h-4 w-4 rounded-full bg-white shadow-[0_1px_2px_rgba(15,31,25,0.25)]" />
            </span>
          </Link>
          <span className="rounded-full bg-[var(--sunumcp-green-soft)] px-2.5 py-1.5 text-[13px] font-bold text-[var(--sunumcp-green)]">
            {total} serveur{total === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      <form
        role="search"
        action="/catalogue"
        className="flex w-full gap-1.5 rounded-2xl border border-[var(--sunumcp-line-2)] bg-white p-1.5 shadow-[0_6px_20px_rgba(15,31,25,0.05)]"
      >
        {params.country && <input type="hidden" name="country" value={params.country} />}
        {params.category && <input type="hidden" name="category" value={params.category} />}
        {verifiedOnly && <input type="hidden" name="verified" value="true" />}
        <label htmlFor="catalogue-q" className="sr-only">
          Rechercher un serveur
        </label>
        <div className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5">
          <svg
            aria-hidden
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#55645D"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            id="catalogue-q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Jours fériés, pharmacies de garde, open data…"
            className="min-w-0 flex-1 border-0 bg-transparent py-2.5 text-base outline-none placeholder:text-[var(--sunumcp-muted-2)]"
          />
        </div>
        <button
          type="submit"
          aria-label="Rechercher"
          className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[11px] bg-[var(--sunumcp-green)] hover:bg-[var(--sunumcp-green-hover)]"
        >
          <svg
            aria-hidden
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 3L10 14" />
            <path d="M21 3l-7 18-4-7-7-4z" />
          </svg>
        </button>
      </form>
    </div>
  );
}