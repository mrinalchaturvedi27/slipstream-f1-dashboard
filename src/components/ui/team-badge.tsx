import { teamFor } from "@/lib/teams";
import { cn } from "@/lib/utils";

export function TeamBadge({
  constructorId,
  name,
  size = "md",
  showName = false,
  className,
}: {
  constructorId?: string;
  name?: string;
  size?: "sm" | "md" | "lg";
  showName?: boolean;
  className?: string;
}) {
  const team = teamFor(constructorId, name);
  const sz = {
    sm: { w: "w-10 h-10", text: "text-[10px]" },
    md: { w: "w-14 h-14", text: "text-xs" },
    lg: { w: "w-20 h-20", text: "text-sm" },
  }[size];

  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span
        className={cn(
          "relative inline-flex items-center justify-center rounded-lg overflow-hidden shrink-0 border",
          sz.w,
        )}
        style={{
          background: `linear-gradient(135deg, ${team.primary}22 0%, ${team.secondary}dd 100%)`,
          borderColor: `${team.primary}55`,
        }}
      >
        <span className="absolute inset-0 racing-stripe opacity-40" />
        <span
          className="absolute top-0 left-0 right-0 h-1"
          style={{ background: team.primary, boxShadow: `0 0 8px ${team.primary}88` }}
        />
        <span
          className={cn(
            "relative font-[family-name:var(--font-display)] font-black tracking-tighter",
            sz.text,
          )}
          style={{ color: team.primary, textShadow: `0 0 12px ${team.primary}66` }}
        >
          {team.short}
        </span>
      </span>
      {showName && (
        <span className="flex flex-col">
          <span className="font-bold text-sm text-white">{team.name}</span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">
            Constructor
          </span>
        </span>
      )}
    </span>
  );
}
