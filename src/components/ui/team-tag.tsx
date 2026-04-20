import { teamFor } from "@/lib/teams";
import { cn } from "@/lib/utils";

export function TeamTag({
  constructorId,
  name,
  className,
  showName = true,
}: {
  constructorId?: string;
  name?: string;
  className?: string;
  showName?: boolean;
}) {
  const team = teamFor(constructorId, name);
  return (
    <span className={cn("inline-flex items-center gap-2 text-xs", className)}>
      <span
        className="w-1 h-4 rounded-sm shrink-0"
        style={{ background: team.primary, boxShadow: `0 0 8px ${team.primary}88` }}
      />
      {showName && <span className="text-[var(--muted)] truncate">{team.name}</span>}
    </span>
  );
}
