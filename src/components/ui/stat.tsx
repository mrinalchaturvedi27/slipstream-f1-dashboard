import { cn } from "@/lib/utils";

export function Stat({
  label,
  value,
  hint,
  className,
  accent,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  className?: string;
  accent?: string;
}) {
  return (
    <div className={cn("panel p-4 relative overflow-hidden", className)}>
      {accent && (
        <div
          className="absolute top-0 left-0 right-0 h-[2px]"
          style={{ background: accent, boxShadow: `0 0 12px ${accent}88` }}
        />
      )}
      <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--muted)]">{label}</div>
      <div className="font-[family-name:var(--font-display)] text-3xl font-black mt-1 text-white">{value}</div>
      {hint && <div className="text-[11px] text-[var(--muted)] mt-1">{hint}</div>}
    </div>
  );
}
