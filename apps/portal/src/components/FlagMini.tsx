export function FlagMini({
  dir,
  bands,
  star,
  starFill,
  starStroke,
  className = "h-3.5 w-[21px]",
}: {
  dir: "row" | "column";
  bands: string[];
  star?: boolean;
  starFill?: string;
  starStroke?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={`relative flex shrink-0 overflow-hidden rounded-[3px] outline outline-1 outline-black/10 ${className}`}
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
