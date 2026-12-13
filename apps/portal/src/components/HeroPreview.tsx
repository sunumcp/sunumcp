import Link from "next/link";

export function HeroPreview() {
  return (
    <div className="sunu-fade-up-delay w-full">
      <div className="overflow-hidden rounded-[24px] border border-[var(--sunumcp-line)] bg-white shadow-[0_28px_64px_rgba(15,31,25,0.14)]">
        <div className="flex items-center gap-3.5 border-b border-[var(--sunumcp-line-3)] px-5 py-4 sm:px-6">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[var(--sunumcp-green-soft)] font-[family-name:var(--font-display)] text-[15px] font-extrabold text-[var(--sunumcp-green)]">
            JF
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-[family-name:var(--font-display)] text-[18px] font-extrabold">
              sn-jours-feries
            </span>
            <span className="text-[13px] text-[var(--sunumcp-muted-2)]">Sandbox · lecture seule</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--sunumcp-green-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--sunumcp-green)]">
            <svg
              aria-hidden
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
            Vérifié
          </span>
        </div>

        <div className="flex flex-col gap-3.5 px-5 py-5 font-[family-name:var(--font-mono)] text-[13.5px] leading-relaxed sm:px-6">
          <div className="flex items-center gap-2">
            <span className="font-[family-name:var(--font-sans)] text-[11px] font-semibold tracking-[0.06em] text-[var(--sunumcp-muted-2)]">
              APPEL
            </span>
            <span className="h-px flex-1 bg-[var(--sunumcp-line-3)]" />
          </div>
          <code className="rounded-[12px] bg-[var(--sunumcp-bg-soft)] px-3.5 py-3 text-[#0B3B2D]">
            is_holiday(date=&quot;2027-04-04&quot;)
          </code>
          <div className="flex items-center gap-2">
            <span className="font-[family-name:var(--font-sans)] text-[11px] font-semibold tracking-[0.06em] text-[var(--sunumcp-muted-2)]">
              RÉPONSE
            </span>
            <span className="h-px flex-1 bg-[var(--sunumcp-line-3)]" />
            <span className="font-[family-name:var(--font-sans)] text-xs font-semibold text-[var(--sunumcp-green)]">
              200 · 84 ms
            </span>
          </div>
          <pre className="overflow-x-auto rounded-[12px] bg-[var(--sunumcp-ink)] px-4 py-3.5 text-[#CFE3DA]">
            <code>
              {"{\n  "}
              <span style={{ color: "#F2B48F" }}>&quot;ferie&quot;</span>
              {": "}
              <span style={{ color: "#E9A23B" }}>true</span>
              {",\n  "}
              <span style={{ color: "#F2B48F" }}>&quot;nom&quot;</span>
              {": "}
              <span style={{ color: "#9FD8C0" }}>&quot;Fête de l&apos;Indépendance&quot;</span>
              {",\n  "}
              <span style={{ color: "#F2B48F" }}>&quot;pays&quot;</span>
              {": "}
              <span style={{ color: "#9FD8C0" }}>&quot;SN&quot;</span>
              {"\n}"}
            </code>
          </pre>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[var(--sunumcp-line-3)] bg-[#FAFBFA] px-5 py-4 sm:px-6">
          <span className="text-[13px] text-[var(--sunumcp-muted-2)]">
            Claude · Cursor · VS Code · ChatGPT
          </span>
          <Link
            href="/servers/sn.jours-feries"
            className="sunu-solid inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--sunumcp-ink)] px-3.5 py-2 text-[13px] font-semibold hover:opacity-90"
          >
            Installer
            <svg
              aria-hidden
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 4v12M6 10l6 6 6-6M5 20h14" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}
