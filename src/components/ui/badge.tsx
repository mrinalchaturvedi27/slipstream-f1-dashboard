import { cn } from "@/lib/utils";

export function Badge({
  children,
  className,
  color,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  color?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.15em] border",
        className,
      )}
      style={{
        borderColor: color ? `${color}55` : "var(--border)",
        background: color ? `${color}1a` : "var(--surface-2)",
        color: color || "var(--muted)",
        ...style,
      }}
    >
      {children}
    </span>
  );
}
