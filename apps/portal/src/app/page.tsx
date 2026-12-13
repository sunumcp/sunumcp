import Link from "next/link";
import { HeroPreview } from "@/components/HeroPreview";
import { LogoMark } from "@/components/Logo";
import { WaxPattern } from "@/components/WaxPattern";
import { searchServers } from "@/lib/api";
import {
  COUNTRIES,
  POPULAR_TAGS,
  SCAN_CHECKS,
  STEPS,
  THEMES,
  VERIFY_CHECKS,
  WAYS,
} from "@/lib/home-data";

function PathIcon({ d, stroke = "currentColor", size = 24 }: { d: string; stroke?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={d} />
    </svg>
  );
}

function Flag({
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
      className="relative flex h-6 w-9 overflow-hidden rounded outline outline-1 outline-black/10"
      style={{ flexDirection: dir }}
    >
      {bands.map((b, i) => (
        <span key={`${b}-${i}`} className="flex-1" style={{ background: b }} />
      ))}
      {star && (
        <svg
          width="11"
          height="11"
          viewBox="0 0 24 24"
          className="absolute left-[12.5px] top-[6.5px]"
        >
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

function initials(name: string) {
  const parts = name.replace(/^sn-/, "").split(/[-_]/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2) || "MCP";
}

export default async function HomePage() {
  let servers: Awaited<ReturnType<typeof searchServers>>["servers"] = [];
  let apiOk = true;
  try {
    const data = await searchServers("");
    servers = data.servers.slice(0, 6);
  } catch {
    apiOk = false;
  }

  return (
    <div>
      {/* Hero — plein premier écran dès lg (hors header sticky ~4.5rem) */}
      <section className="relative flex flex-col overflow-hidden bg-[var(--sunumcp-bg-soft)] lg:min-h-[calc(100dvh-4.5rem)]">
        <div className="sunu-shell grid w-full flex-1 items-center gap-10 py-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)] lg:gap-12 lg:py-10 xl:gap-14">
          <div className="sunu-fade-up flex min-w-0 flex-col gap-5">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--sunumcp-line)] bg-white px-3 py-1.5 text-[13px] font-semibold text-[var(--sunumcp-ink-2)]">
              <span className="h-2 w-2 rounded-full bg-[var(--sunumcp-gold)]" />
              Registre communautaire · compatible MCP Registry
            </span>

            <h1 className="m-0 text-[clamp(2.35rem,5.2vw,3.65rem)] font-extrabold leading-[1.05]">
              Les outils MCP de l&apos;Afrique,{" "}
              <span className="text-[var(--sunumcp-green)]">vérifiés</span>{" "}
              <span className="text-[var(--sunumcp-orange)]">ensemble.</span>
            </h1>

            <form
              role="search"
              action="/catalogue"
              className="flex w-full gap-1.5 rounded-2xl border border-[var(--sunumcp-line-2)] bg-white p-1.5 shadow-[0_10px_30px_rgba(15,31,25,0.07)]"
            >
              <label htmlFor="home-q" className="sr-only">
                Rechercher un serveur ou un outil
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
                  id="home-q"
                  name="q"
                  type="search"
                  placeholder="Jours fériés, pharmacies de garde, open data…"
                  className="min-w-0 flex-1 border-0 bg-transparent py-3 text-base outline-none placeholder:text-[var(--sunumcp-muted-2)]"
                />
              </div>
              <button
                type="submit"
                aria-label="Rechercher"
                className="flex min-h-12 min-w-14 shrink-0 items-center justify-center self-stretch rounded-[11px] bg-[var(--sunumcp-green)] px-4 hover:bg-[var(--sunumcp-green-hover)]"
              >
                <svg
                  aria-hidden
                  width="20"
                  height="20"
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

            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-bold tracking-[0.08em] text-[var(--sunumcp-muted-2)]">
                RECHERCHES POPULAIRES
              </span>
              <div className="flex flex-wrap gap-2 text-sm font-medium">
                {POPULAR_TAGS.map((t) => (
                  <Link
                    key={t.name}
                    href={`/catalogue?q=${encodeURIComponent(t.q)}`}
                    className="sunu-ink inline-flex items-center gap-2 rounded-full border border-[var(--sunumcp-line)] bg-white py-1.5 pl-1.5 pr-3.5 shadow-[0_1px_2px_rgba(15,31,25,0.04)] hover:border-[var(--sunumcp-green)]"
                  >
                    <span
                      className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-full"
                      style={{ background: t.bg }}
                    >
                      <PathIcon d={t.icon} stroke={t.fg} size={14} />
                    </span>
                    {t.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="flex min-w-0 w-full items-center lg:pl-2">
            <HeroPreview />
          </div>
        </div>

        <WaxPattern height={20} variant="hero" />
      </section>

      <div className="flex w-full flex-col gap-[104px] py-[88px]">
        {/* Continent */}
        <section aria-labelledby="continent" className="sunu-shell flex flex-col gap-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-bold tracking-[0.08em] text-[var(--sunumcp-orange)]">
                PARTOUT SUR LE CONTINENT
              </span>
              <h2 id="continent" className="m-0 text-[clamp(1.75rem,4vw,2.375rem)] font-extrabold leading-tight">
                Pensé pour nos pays et nos services.
              </h2>
            </div>
            <Link href="/catalogue" className="sunu-link text-[15px] font-semibold">
              Explorer le catalogue →
            </Link>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-3">
            {THEMES.map((th) => (
              <Link
                key={th.name}
                href={`/catalogue?q=${encodeURIComponent(th.q)}`}
                className="sunu-ink sunu-lift flex items-center gap-4 rounded-[18px] border border-[var(--sunumcp-line)] bg-white py-4 pl-4 pr-[18px] shadow-[0_1px_2px_rgba(15,31,25,0.04)] hover:border-[var(--sunumcp-green)]"
              >
                <span
                  className="inline-flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[14px]"
                  style={{ background: th.bg }}
                >
                  <PathIcon d={th.icon} stroke={th.fg} />
                </span>
                <span className="flex-1 font-[family-name:var(--font-display)] text-[17px] font-bold leading-snug">
                  {th.name}
                </span>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--sunumcp-bg-soft)]">
                  <PathIcon d="M5 12h14M13 6l6 6-6 6" stroke="#33433C" size={14} />
                </span>
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-[18px] rounded-[22px] border border-[var(--sunumcp-line)] bg-white p-[26px]">
            <div className="flex items-center justify-between gap-3">
              <span className="font-[family-name:var(--font-display)] text-lg font-extrabold">
                Par pays
              </span>
              <Link href="/catalogue" className="sunu-link text-sm font-semibold">
                Tous les pays →
              </Link>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
              {COUNTRIES.map((c) => (
                <Link
                  key={c.code}
                  href={`/catalogue?country=${c.code}`}
                  className="sunu-ink sunu-lift flex items-center gap-3 rounded-[14px] bg-[var(--sunumcp-bg-soft)] px-3.5 py-3 hover:bg-[var(--sunumcp-green-soft)]"
                >
                  <Flag
                    dir={c.dir}
                    bands={c.s}
                    star={c.star}
                    starFill={c.sf}
                    starStroke={"ss" in c ? c.ss : undefined}
                  />
                  <span className="text-[15px] font-semibold">{c.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Steps */}
        <section aria-labelledby="gestes" className="sunu-shell flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-bold tracking-[0.08em] text-[var(--sunumcp-orange)]">
              COMMENT ÇA MARCHE
            </span>
            <h2 id="gestes" className="m-0 text-[clamp(1.75rem,4vw,2.375rem)] font-extrabold leading-tight">
              De la recherche à l&apos;usage, en trois gestes.
            </h2>
          </div>
          <ol className="m-0 grid list-none gap-5 p-0 md:grid-cols-3">
            {STEPS.map((s) => (
              <li
                key={s.n}
                className="flex flex-col gap-3.5 rounded-[20px] bg-[var(--sunumcp-bg-soft)] p-7"
              >
                <span
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full font-[family-name:var(--font-display)] text-[17px] font-extrabold text-white"
                  style={{ background: s.color }}
                >
                  {s.n}
                </span>
                <span className="font-[family-name:var(--font-display)] text-[22px] font-extrabold">
                  {s.title}
                </span>
                <span className="text-[15px] leading-relaxed text-[var(--sunumcp-muted)]">{s.text}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Trust */}
        <section aria-labelledby="badges" className="sunu-shell flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-bold tracking-[0.08em] text-[var(--sunumcp-orange)]">
              LA CONFIANCE
            </span>
            <h2 id="badges" className="m-0 text-[clamp(1.75rem,4vw,2.375rem)] font-extrabold leading-tight">
              Deux badges, deux promesses.
            </h2>
            <p className="m-0 max-w-2xl text-[17px] leading-relaxed text-[var(--sunumcp-muted)]">
              Chaque fiche dit clairement ce qu&apos;une machine a contrôlé, et ce qu&apos;un humain a
              relu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex min-w-[min(100%,380px)] flex-1 flex-col gap-[22px] rounded-[22px] border border-[#DCE6F5] bg-white p-7 shadow-[0_1px_2px_rgba(15,31,25,0.04)]">
              <div className="flex items-center gap-4">
                <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--sunumcp-blue-soft)]">
                  <PathIcon d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6zM9 12l2 2 4-4" stroke="#2B4A86" size={28} />
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold tracking-[0.08em] text-[var(--sunumcp-blue)]">
                    ÉTAPE 1 · AUTOMATIQUE
                  </span>
                  <span className="font-[family-name:var(--font-display)] text-[22px] font-extrabold">
                    Scanné
                  </span>
                </span>
              </div>
              <ul className="m-0 flex list-none flex-col gap-3 border-t border-[var(--sunumcp-line-3)] p-0 pt-[18px]">
                {SCAN_CHECKS.map((it) => (
                  <li key={it} className="flex items-center gap-3 text-[15px] text-[var(--sunumcp-ink-2)]">
                    <span className="inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[var(--sunumcp-blue-soft)]">
                      <PathIcon d="M5 12l5 5 9-10" stroke="#2B4A86" size={12} />
                    </span>
                    {it}
                  </li>
                ))}
              </ul>
            </div>

            <span
              aria-hidden
              className="mx-auto inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--sunumcp-line)] bg-white"
            >
              <PathIcon d="M5 12h14M13 6l6 6-6 6" stroke="#55645D" size={16} />
            </span>

            <div className="flex min-w-[min(100%,380px)] flex-1 flex-col gap-[22px] rounded-[22px] border border-[#CFE6DA] bg-white p-7 shadow-[0_1px_2px_rgba(15,31,25,0.04)]">
              <div className="flex items-center gap-4">
                <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--sunumcp-green-soft)]">
                  <PathIcon d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6zM9 12l2 2 4-4" stroke="#0E5A43" size={28} />
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold tracking-[0.08em] text-[var(--sunumcp-green)]">
                    ÉTAPE 2 · HUMAINE
                  </span>
                  <span className="font-[family-name:var(--font-display)] text-[22px] font-extrabold">
                    Vérifié
                  </span>
                </span>
              </div>
              <ul className="m-0 flex list-none flex-col gap-3 border-t border-[var(--sunumcp-line-3)] p-0 pt-[18px]">
                {VERIFY_CHECKS.map((it) => (
                  <li key={it} className="flex items-center gap-3 text-[15px] text-[var(--sunumcp-ink-2)]">
                    <span className="inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[var(--sunumcp-green-soft)]">
                      <PathIcon d="M5 12l5 5 9-10" stroke="#0E5A43" size={12} />
                    </span>
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Featured */}
        <section aria-labelledby="une" className="sunu-shell flex flex-col gap-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-bold tracking-[0.08em] text-[var(--sunumcp-orange)]">
                À LA UNE
              </span>
              <h2 id="une" className="m-0 text-[clamp(1.75rem,4vw,2.375rem)] font-extrabold leading-tight">
                Des serveurs prêts à l&apos;emploi.
              </h2>
            </div>
            <Link href="/catalogue" className="sunu-link text-[15px] font-semibold">
              Tout le catalogue →
            </Link>
          </div>

          {!apiOk && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              API indisponible — lancez l’API locale pour peupler cette section.
            </p>
          )}

          <div className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {servers.map((s) => (
              <Link
                key={s.id}
                href={`/servers/${encodeURIComponent(s.id)}`}
                className="sunu-ink sunu-lift flex flex-col gap-3.5 rounded-[18px] border border-[var(--sunumcp-line)] bg-white p-[22px] shadow-[0_1px_2px_rgba(15,31,25,0.04)] hover:border-[var(--sunumcp-green)]"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl bg-[var(--sunumcp-green-soft)] font-[family-name:var(--font-display)] text-sm font-extrabold text-[var(--sunumcp-green)]">
                    {initials(s.name)}
                  </span>
                  <span className="flex flex-1 flex-col">
                    <span className="font-[family-name:var(--font-display)] text-[17px] font-extrabold">
                      {s.name}
                    </span>
                    <span className="text-[13px] text-[var(--sunumcp-muted-2)]">par {s.publisher}</span>
                  </span>
                  <span className="rounded-lg bg-[var(--sunumcp-bg-soft)] px-2 py-1 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--sunumcp-ink-2)]">
                    {s.country}
                  </span>
                </div>
                <span className="min-h-[45px] text-[15px] leading-snug text-[var(--sunumcp-muted)]">
                  {s.description}
                </span>
                <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
                  {s.verification !== "none" && (
                    <span className="rounded-full bg-[var(--sunumcp-blue-soft)] px-2.5 py-1 text-[var(--sunumcp-blue)]">
                      Scanné
                    </span>
                  )}
                  {s.verification === "verified" && (
                    <span className="rounded-full bg-[var(--sunumcp-green-soft)] px-2.5 py-1 text-[var(--sunumcp-green)]">
                      Vérifié
                    </span>
                  )}
                  <span className="rounded-full bg-[var(--sunumcp-bg-soft)] px-2.5 py-1 text-[var(--sunumcp-muted)]">
                    {s.tools_count} outils
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Community CTA — full-bleed */}
        <section
          aria-labelledby="commun"
          className="w-full overflow-hidden bg-[var(--sunumcp-green-deep)] text-white"
        >
          <WaxPattern height={12} variant="cta" />
          <div className="sunu-shell flex flex-col gap-10 py-12 md:py-16">
            <div className="flex flex-wrap items-center gap-9">
              <LogoMark size={112} variant="onDark" className="shrink-0" />
              <div className="flex min-w-[min(100%,480px)] flex-1 flex-col gap-3">
                <h2 id="commun" className="m-0 text-[clamp(1.75rem,4vw,2.5rem)] font-extrabold leading-tight">
                  Chacun met la main à la pâte.
                </h2>
                <p className="m-0 max-w-[600px] text-[17px] leading-relaxed text-[#CFE3DA]">
                  Développeurs, administrations, chercheurs, entreprises : le registre grandit avec
                  chaque contribution, d&apos;où que vous soyez sur le continent.
                </p>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {WAYS.map((w) => (
                <Link
                  key={w.title}
                  href={w.href}
                  className="sunu-solid sunu-lift flex flex-col gap-2.5 rounded-[18px] border border-[#1F5A4A] bg-[#11483A] p-6 hover:bg-[#155240]"
                >
                  <span className="font-[family-name:var(--font-display)] text-[19px] font-extrabold text-white">
                    {w.title}
                  </span>
                  <span className="text-[15px] leading-relaxed text-[#CFE3DA]">{w.text}</span>
                  <span className="mt-1 text-[15px] font-bold text-[var(--sunumcp-gold)]">
                    {w.cta} →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
