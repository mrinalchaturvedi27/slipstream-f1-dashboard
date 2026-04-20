"use client";

import { useEffect, useState } from "react";

function diff(target: number) {
  const now = Date.now();
  let s = Math.max(0, Math.floor((target - now) / 1000));
  const d = Math.floor(s / 86400); s -= d * 86400;
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60); s -= m * 60;
  return { d, h, m, s, done: target <= now };
}

export function Countdown({ targetISO, className }: { targetISO: string; className?: string }) {
  const target = new Date(targetISO).getTime();
  const [t, setT] = useState(() => diff(target));

  useEffect(() => {
    const id = setInterval(() => setT(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  const cell = (label: string, value: number) => (
    <div className="flex flex-col items-center min-w-[58px]">
      <div className="f1-number text-3xl md:text-4xl font-black tabular-nums text-white">
        {value.toString().padStart(2, "0")}
      </div>
      <div className="text-[9px] uppercase tracking-[0.25em] text-[var(--muted)] mt-1">
        {label}
      </div>
    </div>
  );

  if (t.done) {
    return (
      <div className={className}>
        <div className="inline-flex items-center gap-2 text-[var(--accent)] font-bold">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inset-0 rounded-full bg-[var(--accent)] opacity-70 pulse-dot" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--accent)]" />
          </span>
          <span className="uppercase tracking-[0.25em] text-sm">Lights out</span>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="flex items-center gap-3 md:gap-5">
        {cell("Days", t.d)}
        <span className="text-2xl text-[var(--muted)]">:</span>
        {cell("Hours", t.h)}
        <span className="text-2xl text-[var(--muted)]">:</span>
        {cell("Mins", t.m)}
        <span className="text-2xl text-[var(--muted)]">:</span>
        {cell("Secs", t.s)}
      </div>
    </div>
  );
}
