import Link from "next/link";
import { FOOTER_COLS } from "@/lib/home-data";
import { BrandMark } from "./Logo";
import { WaxPattern } from "./WaxPattern";

export function Footer() {
  return (
    <footer className="bg-[var(--sunumcp-bg-soft)]">
      <WaxPattern height={8} variant="footer" />
      <div className="sunu-shell flex flex-col gap-12 pb-9 pt-16">
        <div className="flex flex-wrap justify-between gap-14">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <Link href="/" className="sunu-ink">
              <BrandMark size={48} />
            </Link>
            <p className="text-[15px] leading-relaxed text-[var(--sunumcp-muted)] md:whitespace-nowrap">
              Le registre communautaire des serveurs MCP pour l&apos;Afrique.
            </p>
            <div className="flex gap-2.5">
              {[
                {
                  label: "GitHub",
                  path: "M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21",
                },
                {
                  label: "LinkedIn",
                  path: "M3 3h18v18H3zM8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7",
                },
                {
                  label: "Nous écrire",
                  path: "M3 5h18v14H3zM3 7l9 6 9-6",
                },
              ].map((s) => (
                <a
                  key={s.label}
                  href="/docs"
                  aria-label={s.label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--sunumcp-line-2)] bg-white"
                >
                  <svg
                    aria-hidden
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#33433C"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={s.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Pied de page" className="flex flex-wrap gap-16">
            {FOOTER_COLS.map((col) => (
              <div key={col.title} className="flex min-w-[120px] flex-col gap-3.5">
                <span className="text-xs font-bold tracking-[0.08em] text-[var(--sunumcp-muted-2)]">
                  {col.title}
                </span>
                {col.links.map((lk) => (
                  <Link
                    key={lk.label}
                    href={lk.href}
                    className="text-[15px] font-medium text-[var(--sunumcp-ink)] hover:text-[var(--sunumcp-green)]"
                  >
                    {lk.label}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--sunumcp-line-2)] pt-6 text-sm text-[var(--sunumcp-muted-2)]">
          <span>© {new Date().getFullYear()} sunuMCP · Code sous licence libre · Compatible MCP Registry</span>
          <span>Fait à Dakar, pour tout le continent.</span>
        </div>
      </div>
    </footer>
  );
}
