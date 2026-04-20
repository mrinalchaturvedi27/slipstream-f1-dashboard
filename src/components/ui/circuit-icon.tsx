import { flagFor } from "@/lib/teams";

export function CircuitChip({
  country,
  locality,
  size = "md",
}: {
  country: string;
  locality?: string;
  size?: "sm" | "md" | "lg";
}) {
  const flag = flagFor(country);
  const sz = size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-xl";
  return (
    <span className="inline-flex items-center gap-2">
      <span className={sz} aria-hidden>{flag}</span>
      {locality && <span className="text-xs text-[var(--muted)]">{locality}</span>}
    </span>
  );
}
