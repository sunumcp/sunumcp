import type { ServerSummary } from "@/lib/api";

type BadgeSpec = {
  label: string;
  className: string;
  icon: "scan" | "verified" | "pending";
};

function badgeIcon(kind: BadgeSpec["icon"]) {
  if (kind === "verified") {
    return (
      <svg
        aria-hidden
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    );
  }
  if (kind === "pending") {
    return (
      <svg
        aria-hidden
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M9 15l2 2 4-4" />
    </svg>
  );
}

export function verificationBadgeSpecs(
  verification: ServerSummary["verification"],
): BadgeSpec[] {
  if (verification === "verified") {
    return [
      {
        label: "Scanné",
        className: "bg-[var(--sunumcp-blue-soft)] text-[var(--sunumcp-blue)]",
        icon: "scan",
      },
      {
        label: "Vérifié",
        className: "bg-[var(--sunumcp-green-soft)] text-[var(--sunumcp-green)]",
        icon: "verified",
      },
    ];
  }
  if (verification === "scanned") {
    return [
      {
        label: "Scanné",
        className: "bg-[var(--sunumcp-blue-soft)] text-[var(--sunumcp-blue)]",
        icon: "scan",
      },
    ];
  }
  return [
    {
      label: "Non scanné",
      className: "border border-[var(--sunumcp-line)] bg-[var(--sunumcp-bg-soft)] text-[var(--sunumcp-muted-2)]",
      icon: "pending",
    },
  ];
}

export function VerificationBadges({
  verification,
  align = "end",
}: {
  verification: ServerSummary["verification"];
  align?: "end" | "start";
}) {
  const specs = verificationBadgeSpecs(verification);

  return (
    <span
      className={`flex shrink-0 flex-wrap gap-1.5 ${align === "end" ? "justify-end" : "justify-start"}`}
    >
      {specs.map((b) => (
        <span
          key={b.label}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none tracking-[0.01em] ${b.className}`}
        >
          {badgeIcon(b.icon)}
          {b.label}
        </span>
      ))}
    </span>
  );
}