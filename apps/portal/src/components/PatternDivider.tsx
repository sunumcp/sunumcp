export function PatternDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`mx-auto max-w-6xl px-4 ${className}`} aria-hidden>
      <div className="sunu-pattern w-full" />
    </div>
  );
}
