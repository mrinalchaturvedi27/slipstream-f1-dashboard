import { cn } from "@/lib/utils";

export function PositionPill({
  position,
  size = "md",
  variant = "default",
}: {
  position: string | number;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "podium";
}) {
  const p = typeof position === "string" ? parseInt(position, 10) : position;
  const isPodium = !isNaN(p) && p <= 3;

  const colors =
    p === 1
      ? "from-[#FFD700] to-[#a37a00] text-black"
      : p === 2
      ? "from-[#dfdfdf] to-[#7a7a7a] text-black"
      : p === 3
      ? "from-[#cd7f32] to-[#5a3812] text-white"
      : "from-[#1f232c] to-[#14171d] text-white";

  const sizing =
    size === "lg"
      ? "w-12 h-12 text-xl"
      : size === "sm"
      ? "w-7 h-7 text-xs"
      : "w-9 h-9 text-sm";

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-md font-[family-name:var(--font-display)] font-black bg-gradient-to-br border f1-number tabular-nums",
        sizing,
        colors,
        isPodium ? "border-white/20 shadow-[0_4px_20px_rgba(0,0,0,0.4)]" : "border-[var(--border)]",
      )}
    >
      {isNaN(p) ? "—" : p}
    </span>
  );
}
