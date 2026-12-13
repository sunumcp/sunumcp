export function LogoMark({
  size = 40,
  variant = "color",
  className = "",
}: {
  size?: number;
  variant?: "color" | "onDark";
  className?: string;
}) {
  const green = variant === "onDark" ? "#FFFFFF" : "#0E5A43";
  const orange = variant === "onDark" ? "#F08A5D" : "#CF6A3D";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden
      className={className}
    >
      <g fill="none" strokeWidth="11" strokeLinecap="round">
        <path d="M41.53 36.36 A30 30 0 0 1 78.47 36.36" stroke={green} />
        <path d="M83.64 41.53 A30 30 0 0 1 83.64 78.47" stroke={orange} />
        <path d="M78.47 83.64 A30 30 0 0 1 41.53 83.64" stroke={green} />
        <path d="M36.36 78.47 A30 30 0 0 1 36.36 41.53" stroke={orange} />
      </g>
      <circle cx="60" cy="12" r="9" fill={green} />
      <circle cx="108" cy="60" r="9" fill={orange} />
      <circle cx="60" cy="108" r="9" fill={green} />
      <circle cx="12" cy="60" r="9" fill={orange} />
      <rect
        x="53"
        y="53"
        width="14"
        height="14"
        rx="3.5"
        fill="#E9A23B"
        transform="rotate(45 60 60)"
      />
    </svg>
  );
}

function Diamond({ onDark = false }: { onDark?: boolean }) {
  return (
    <svg
      width="7"
      height="7"
      viewBox="0 0 8 8"
      aria-hidden
      className="sunu-wordmark__diamond mx-[0.12em] mb-[0.28em] shrink-0 self-end"
    >
      <rect
        x="1.2"
        y="1.2"
        width="5.6"
        height="5.6"
        rx="0.8"
        fill={onDark ? "#E9A23B" : "#E9A23B"}
        transform="rotate(45 4 4)"
      />
    </svg>
  );
}

/** Wordmark : sunu (voix) + losange or + MCP (protocole) */
export function Wordmark({
  size = "md",
  onDark = false,
  className = "",
  showDiamond = true,
}: {
  size?: "sm" | "md" | "lg" | "xl";
  onDark?: boolean;
  className?: string;
  showDiamond?: boolean;
}) {
  const scale =
    size === "xl"
      ? "text-[2.15rem] leading-none"
      : size === "lg"
        ? "text-[1.85rem] leading-none"
        : size === "sm"
          ? "text-[1.15rem] leading-none"
          : "text-[1.55rem] leading-none";
  const sunuColor = onDark ? "text-white" : "text-[var(--sunumcp-ink)]";
  const mcpColor = onDark ? "text-[#9FD8C0]" : "text-[var(--sunumcp-green)]";

  return (
    <span
      className={`sunu-wordmark inline-flex items-baseline ${scale} ${className}`}
      aria-label="sunuMCP"
    >
      <span className={`sunu-wordmark__sunu ${sunuColor}`}>sunu</span>
      {showDiamond && <Diamond onDark={onDark} />}
      <span className={`sunu-wordmark__mcp ${mcpColor}`}>MCP</span>
    </span>
  );
}

export function BrandMark({
  size = 40,
  className = "",
  onDark = false,
}: {
  size?: number;
  className?: string;
  onDark?: boolean;
}) {
  const wordSize = size >= 44 ? "xl" : size >= 36 ? "lg" : size < 28 ? "sm" : "md";
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <LogoMark size={size} variant={onDark ? "onDark" : "color"} />
      <Wordmark size={wordSize} onDark={onDark} />
    </span>
  );
}
