import Link from "next/link";
import type { ToolSearchHit } from "@/lib/api";

export function CatalogueToolHit({ hit }: { hit: ToolSearchHit }) {
  return (
    <Link
      href={`/servers/${encodeURIComponent(hit.server_id)}#tool-${encodeURIComponent(hit.tool)}`}
      className="sunu-ink sunu-lift flex flex-col gap-2 rounded-[18px] border border-[var(--sunumcp-line)] bg-white p-5 shadow-[0_1px_2px_rgba(15,31,25,0.04)] hover:border-[var(--sunumcp-green)]"
    >
      <div className="flex flex-wrap items-center gap-2">
        <code className="rounded-lg bg-[var(--sunumcp-bg-soft)] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[13px] text-[#0B3B2D]">
          {hit.tool}
        </code>
        {hit.read_only && (
          <span className="rounded-full bg-[var(--sunumcp-green-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--sunumcp-green)]">
            Lecture seule
          </span>
        )}
      </div>
      <p className="m-0 text-[15px] leading-relaxed text-[var(--sunumcp-muted)]">{hit.description}</p>
      <span className="text-[13px] font-semibold text-[var(--sunumcp-muted-2)]">
        Serveur : {hit.server_name} →
      </span>
    </Link>
  );
}