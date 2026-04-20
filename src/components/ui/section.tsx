import Link from "next/link";
import { cn } from "@/lib/utils";

export function Section({
  title,
  subtitle,
  action,
  href,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: string;
  href?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("space-y-3", className)}>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-lg font-black tracking-wider uppercase text-white">
            {title}
          </h2>
          {subtitle && <p className="text-xs text-[var(--muted)] mt-0.5">{subtitle}</p>}
        </div>
        {href && action && (
          <Link
            href={href}
            className="text-[11px] uppercase tracking-[0.2em] text-[var(--muted)] hover:text-white transition-colors"
          >
            {action} →
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="absolute inset-0 grid-bg opacity-30" />
      <div className="hero-glow" />
      <div className="relative px-4 md:px-8 py-8 md:py-12 flex items-end justify-between gap-6 flex-wrap">
        <div>
          {eyebrow && (
            <div className="text-[11px] uppercase tracking-[0.3em] text-[var(--accent)] font-bold mb-2">
              {eyebrow}
            </div>
          )}
          <h1 className="font-[family-name:var(--font-display)] text-3xl md:text-5xl font-black tracking-tight text-gradient-silver">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-[var(--muted)] mt-2 max-w-2xl">{description}</p>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
