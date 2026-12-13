export function WaxPattern({
  height = 20,
  variant = "hero",
}: {
  height?: number;
  variant?: "hero" | "cta" | "footer";
}) {
  const id = `wax-${variant}`;
  if (variant === "cta") {
    return (
      <svg width="100%" height={height} aria-hidden className="block">
        <defs>
          <pattern id={id} width="80" height={height} patternUnits="userSpaceOnUse">
            <path d={`M0 ${height} L6 0 L12 ${height} Z`} fill="#E9A23B" />
            <path d={`M20 ${height} L26 0 L32 ${height} Z`} fill="#F08A5D" />
            <rect
              x="48"
              y="2"
              width="8"
              height="8"
              rx="1.5"
              fill="#9FD8C0"
              transform="rotate(45 52 6)"
            />
          </pattern>
        </defs>
        <rect width="100%" height={height} fill={`url(#${id})`} />
      </svg>
    );
  }
  if (variant === "footer") {
    return (
      <svg width="100%" height={height} aria-hidden className="block">
        <defs>
          <pattern id={id} width="80" height={height} patternUnits="userSpaceOnUse">
            <rect width="80" height={height} fill="#0B3B2D" />
            <path d={`M0 ${height} L4 0 L8 ${height} Z`} fill="#0E5A43" />
            <path d={`M20 ${height} L24 0 L28 ${height} Z`} fill="#CF6A3D" />
            <rect
              x="50"
              y="1.5"
              width="5"
              height="5"
              rx="1"
              fill="#E9A23B"
              transform="rotate(45 52.5 4)"
            />
            <path d={`M64 ${height} L68 0 L72 ${height} Z`} fill="#2E8A6A" />
          </pattern>
        </defs>
        <rect width="100%" height={height} fill={`url(#${id})`} />
      </svg>
    );
  }
  return (
    <svg width="100%" height={height} aria-hidden className="block">
      <defs>
        <pattern id={id} width="80" height={height} patternUnits="userSpaceOnUse">
          <rect width="80" height={height} fill="#0B3B2D" />
          <path d={`M0 ${height} L10 0 L20 ${height} Z`} fill="#0E5A43" />
          <path d={`M20 ${height} L30 0 L40 ${height} Z`} fill="#CF6A3D" />
          <rect
            x="48"
            y="4"
            width="12"
            height="12"
            rx="2"
            fill="#E9A23B"
            transform="rotate(45 54 10)"
          />
          <path d={`M62 ${height} L71 0 L80 ${height} Z`} fill="#2E8A6A" />
        </pattern>
      </defs>
      <rect width="100%" height={height} fill={`url(#${id})`} />
    </svg>
  );
}
