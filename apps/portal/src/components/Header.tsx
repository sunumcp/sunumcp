"use client";

import Link from "next/link";
import { useState } from "react";
import { BrandMark } from "./Logo";

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--sunumcp-line-3)] bg-white">
      <div className="sunu-shell flex flex-wrap items-center gap-6 py-3.5">
        <Link href="/" className="sunu-ink shrink-0">
          <BrandMark size={42} />
        </Link>

        <div className="ml-auto hidden h-9 items-center gap-2 md:flex">
          <Link
            href="/publier"
            className="sunu-solid inline-flex h-9 items-center rounded-[10px] bg-[var(--sunumcp-green)] px-3 text-sm font-semibold text-white hover:bg-[var(--sunumcp-green-hover)]"
            style={{ color: "#ffffff" }}
          >
            Publier
          </Link>
        </div>

        <button
          type="button"
          className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--sunumcp-line-2)] md:hidden"
          aria-expanded={open}
          aria-label="Menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "×" : "☰"}
        </button>
      </div>

      {open && (
        <div className="border-t border-[var(--sunumcp-line-3)] px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-3 text-[15px] font-medium">
            <Link
              href="/publier"
              onClick={() => setOpen(false)}
              className="sunu-solid inline-flex items-center justify-center rounded-[10px] bg-[var(--sunumcp-green)] px-3 py-1.5 text-center text-sm font-semibold text-white"
              style={{ color: "#ffffff" }}
            >
              Publier
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
