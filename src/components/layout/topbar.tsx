"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, Radio } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_MOBILE = [
  { href: "/", label: "Home" },
  { href: "/live", label: "Live" },
  { href: "/schedule", label: "Schedule" },
  { href: "/standings", label: "Standings" },
  { href: "/drivers", label: "Drivers" },
  { href: "/races", label: "Races" },
  { href: "/history", label: "History" },
  { href: "/news", label: "News" },
];

export function TopBar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [now, setNow] = useState<string>("");

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setNow(
        d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }) +
          " UTC" + (d.getTimezoneOffset() === 0 ? "" : ""),
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => setMobileOpen(false), [pathname]);

  const title =
    NAV_MOBILE.find((n) => (n.href === "/" ? pathname === "/" : pathname.startsWith(n.href)))?.label ||
    "Dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[rgba(7,8,10,0.8)] backdrop-blur-xl">
      <div className="flex items-center gap-3 px-4 md:px-6 h-14">
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden p-2 -ml-2 rounded-md hover:bg-white/5"
          aria-label="Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Link href="/" className="lg:hidden flex items-center gap-2 font-[family-name:var(--font-display)] font-black tracking-[0.2em] text-sm">
          <span className="w-7 h-7 rounded bg-[var(--accent)] flex items-center justify-center text-white text-sm leading-none">≫</span>
          SLIPSTREAM
        </Link>
        <div className="hidden lg:flex items-center gap-2">
          <span className="text-xs uppercase tracking-[0.25em] text-[var(--muted)]">Now viewing</span>
          <span className="font-[family-name:var(--font-display)] text-sm font-bold">{title}</span>
        </div>

        <div className="flex-1" />

        <div className="hidden md:flex items-center gap-2 px-3 h-9 rounded-md border border-[var(--border)] bg-[var(--surface)] w-64 text-[var(--muted)]">
          <Search className="w-4 h-4" />
          <span className="text-xs">Search drivers, races, seasons…</span>
          <span className="ml-auto text-[10px] border border-[var(--border)] rounded px-1.5 py-0.5">⌘K</span>
        </div>

        <Link
          href="/live"
          className="group hidden sm:flex items-center gap-2 text-xs font-medium px-3 h-9 rounded-md border border-[var(--accent)]/40 bg-[var(--accent)]/10 text-white hover:bg-[var(--accent)]/20 transition-colors"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inset-0 rounded-full bg-[var(--accent)] opacity-70 pulse-dot" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--accent)]" />
          </span>
          <Radio className="w-3.5 h-3.5" />
          LIVE
        </Link>

        <div className="f1-number text-xs text-[var(--muted)] tabular-nums hidden md:block min-w-[80px] text-right">
          {now}
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--border)] px-2 py-2 bg-[var(--surface)]/95">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
            {NAV_MOBILE.map((n) => {
              const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cn(
                    "px-3 py-2 rounded text-sm font-medium",
                    active ? "bg-[var(--accent)]/15 text-white" : "text-[var(--muted)] hover:bg-white/5",
                  )}
                >
                  {n.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
