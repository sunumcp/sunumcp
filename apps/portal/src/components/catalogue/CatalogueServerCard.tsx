import Link from "next/link";
import type { ServerSummary } from "@/lib/api";
import { VerificationBadges } from "@/components/catalogue/VerificationBadges";
import {
  countryMeta,
  formatUpdatedAt,
  serverAvatarStyle,
  serverInitials,
} from "@/lib/catalogue-helpers";

function FlagMini({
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
      className="relative flex h-3.5 w-[21px] shrink-0 overflow-hidden rounded-[3px] outline outline-1 outline-black/10"
      style={{ flexDirection: dir }}
    >
      {bands.map((b, i) => (
        <span key={`${b}-${i}`} className="flex-1" style={{ background: b }} />
      ))}
      {star && (
        <svg width="7" height="7" viewBox="0 0 24 24" className="absolute left-[7px] top-[3.5px]">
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

export function CatalogueServerCard({ server }: { server: ServerSummary }) {
  const avatar = serverAvatarStyle(server.category);
  const country = countryMeta(server.country);
  const license = server.license?.trim() || null;
  const updatedLabel = formatUpdatedAt(server.updated_at);

  return (
    <Link
      href={`/servers/${encodeURIComponent(server.id)}`}
      className="sunu-ink sunu-lift flex flex-col gap-3.5 rounded-[18px] border border-[var(--sunumcp-line)] bg-white p-[22px] shadow-[0_1px_2px_rgba(15,31,25,0.04)] hover:border-[var(--sunumcp-green)]"
    >
      <div className="flex items-start gap-3">
        <span
          className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl font-[family-name:var(--font-display)] text-sm font-extrabold"
          style={{ background: avatar.bg, color: avatar.fg }}
        >
          {serverInitials(server.name)}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate font-[family-name:var(--font-display)] text-[17px] font-extrabold">
            {server.name}
          </span>
          <span className="flex flex-wrap items-center gap-1.5 text-[13px] text-[var(--sunumcp-muted-2)]">
            <span>par {server.publisher}</span>
            <span aria-hidden className="h-[3px] w-[3px] rounded-full bg-[#9AA8A1]" />
            <span
              className="inline-flex items-center gap-1"
              title={server.updated_at ? `Mis à jour ${updatedLabel}` : undefined}
            >
              <svg
                aria-hidden
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#6B7A73"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              {updatedLabel}
            </span>
          </span>
        </span>
        {license && (
          <span
            title={`Licence ${license}`}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--sunumcp-line)] px-2.5 py-1 text-xs font-semibold text-[var(--sunumcp-muted)]"
          >
            <svg
              aria-hidden
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#55645D"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z" />
            </svg>
            {license}
          </span>
        )}
      </div>

      <span className="min-h-[45px] text-[15px] leading-normal text-[var(--sunumcp-muted)]">
        {server.description}
      </span>

      <div className="flex items-center justify-between gap-2.5 border-t border-[var(--sunumcp-line-3)] pt-3.5">
        <span className="flex min-w-0 flex-wrap items-center gap-2 text-[13px] font-medium text-[var(--sunumcp-ink-2)]">
          {country && (
            <>
              <FlagMini
                dir={country.dir}
                bands={country.s}
                star={country.star}
                starFill={country.sf}
                starStroke={"ss" in country ? country.ss : undefined}
              />
              <span>{country.name}</span>
              <span aria-hidden className="h-[3px] w-[3px] rounded-full bg-[var(--sunumcp-muted-2)]" />
            </>
          )}
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <svg
              aria-hidden
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#55645D"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
            {server.tools_count}
          </span>
        </span>
        <VerificationBadges verification={server.verification} />
      </div>
    </Link>
  );
}