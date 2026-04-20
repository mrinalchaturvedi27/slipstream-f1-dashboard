"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Calendar,
  Trophy,
  Users,
  Flag,
  History,
  Radio,
  Newspaper,
} from "lucide-react";

const NAV = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/live", label: "Live", icon: Radio, pulse: true },
  { href: "/schedule", label: "Schedule", icon: Calendar },
  { href: "/standings", label: "Standings", icon: Trophy },
  { href: "/drivers", label: "Drivers", icon: Users },
  { href: "/races", label: "Races", icon: Flag },
  { href: "/history", label: "History", icon: History },
  { href: "/news", label: "News", icon: Newspaper },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden lg:flex w-60 flex-col border-r border-[var(--border)] bg-[rgba(10,12,16,0.6)] backdrop-blur-xl sticky top-0 h-screen">
      <div className="p-5 border-b border-[var(--border)]">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-10 h-10 rounded-lg bg-[var(--accent)] flex items-center justify-center overflow-hidden shadow-[0_0_30px_rgba(225,6,0,0.5)] group-hover:shadow-[0_0_40px_rgba(225,6,0,0.8)] transition-shadow">
            <span className="font-[family-name:var(--font-display)] text-white text-xl font-black tracking-tighter leading-none">≫</span>
            <div className="absolute inset-0 racing-stripe opacity-50" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-[family-name:var(--font-display)] text-[14px] font-black tracking-[0.25em]">SLIPSTREAM</span>
            <span className="text-[10px] text-[var(--muted)] tracking-[0.2em] uppercase">F1 Command Center</span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-3 overflow-y-auto">
        <div className="space-y-0.5">
          {NAV.map(({ href, label, icon: Icon, pulse }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all relative",
                  active
                    ? "bg-[var(--accent)]/10 text-white border border-[var(--accent)]/30"
                    : "text-[var(--muted)] hover:text-white hover:bg-white/5 border border-transparent",
                )}
              >
                {active && (
                  <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[var(--accent)] shadow-[0_0_10px_rgba(225,6,0,0.8)]" />
                )}
                <Icon className={cn("w-4 h-4 shrink-0", active && "text-[var(--accent)]")} />
                <span className="flex-1">{label}</span>
                {pulse && (
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inset-0 rounded-full bg-[var(--accent)] opacity-60 pulse-dot" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--accent)]" />
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="p-4 border-t border-[var(--border)]">
        <div className="panel p-3 relative overflow-hidden">
          <div className="checker absolute inset-0 opacity-[0.08]" />
          <div className="relative">
            <div className="text-[10px] text-[var(--muted)] uppercase tracking-[0.2em] mb-1">Season</div>
            <div className="font-[family-name:var(--font-display)] text-2xl font-black text-gradient-red">2026</div>
            <div className="text-[11px] text-[var(--muted)] mt-0.5">Formula 1 World Championship</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
