import Image from "next/image";
import { cn } from "@/lib/utils";

export function DriverAvatar({
  src,
  initials,
  number,
  color,
  size = "md",
  className,
}: {
  src?: string | null;
  initials: string;
  number?: string | null;
  color?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const sz = {
    xs: { box: 28, cls: "w-7 h-7 text-[10px]" },
    sm: { box: 40, cls: "w-10 h-10 text-xs" },
    md: { box: 56, cls: "w-14 h-14 text-sm" },
    lg: { box: 88, cls: "w-[88px] h-[88px] text-base" },
    xl: { box: 144, cls: "w-36 h-36 text-lg" },
  }[size];

  const accent = color || "var(--border)";

  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center rounded-full overflow-hidden shrink-0",
        sz.cls,
        className,
      )}
      style={{
        background: `linear-gradient(135deg, ${accent}33, ${accent}11)`,
        boxShadow: `0 0 0 2px ${accent}88, 0 6px 24px rgba(0,0,0,0.4)`,
      }}
    >
      {src ? (
        <Image
          src={src}
          alt={initials}
          width={sz.box}
          height={sz.box}
          className="object-cover w-full h-full"
          unoptimized
        />
      ) : (
        <span className="font-[family-name:var(--font-display)] font-black uppercase" style={{ color: accent }}>
          {initials.slice(0, 3)}
        </span>
      )}
      {number && size !== "xs" && size !== "sm" && (
        <span
          className="absolute -bottom-0.5 -right-0.5 f1-number text-[10px] font-black px-1.5 rounded-md border-2 border-[var(--background)]"
          style={{ background: accent, color: "#000" }}
        >
          {number}
        </span>
      )}
    </div>
  );
}
