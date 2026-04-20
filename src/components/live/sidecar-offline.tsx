"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

const PROBE_INTERVAL_MS = 4000;
const MAX_PROBES = 60;

export function SidecarOfflinePanel() {
  const router = useRouter();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const tick = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);

    let probes = 0;
    let stopped = false;
    const probeTimer: ReturnType<typeof setInterval> = setInterval(async () => {
      if (stopped || ++probes > MAX_PROBES) {
        clearInterval(probeTimer);
        return;
      }
      try {
        const res = await fetch("/api/sidecar-ping", { cache: "no-store" });
        if (!res.ok) return;
        const { ok } = await res.json();
        if (ok) {
          stopped = true;
          clearInterval(probeTimer);
          router.refresh();
        }
      } catch {
        /* keep probing */
      }
    }, PROBE_INTERVAL_MS);

    return () => {
      clearInterval(tick);
      clearInterval(probeTimer);
    };
  }, [router]);

  const stage =
    elapsed < 8
      ? "Checking for the sidecar…"
      : elapsed < 40
      ? "Installing Python dependencies (one-time; FastF1 pulls pandas/numpy)…"
      : elapsed < 75
      ? "Still installing — first boot takes 30–60s."
      : "Sidecar is taking longer than expected.";

  return (
    <div className="panel p-6 border-[var(--accent)]/40 relative overflow-hidden">
      <div className="absolute inset-0 shimmer opacity-20 pointer-events-none" />
      <div className="relative flex items-start gap-4">
        <Loader2 className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5 animate-spin" />
        <div className="space-y-2 flex-1">
          <h3 className="font-bold text-white">FastF1 sidecar booting</h3>
          <p className="text-sm text-[var(--muted)]">{stage}</p>
          <div className="text-[11px] text-[var(--muted)] f1-number tabular-nums pt-1">
            elapsed: {elapsed}s
          </div>
          {elapsed >= 75 && (
            <p className="text-xs text-[var(--muted)] pt-2 leading-relaxed">
              If it never comes up, confirm <code className="text-white">npm run dev</code> is still
              running in your terminal — it launches the sidecar alongside Next.js. Manual
              fallback: <code className="text-white">node scripts/start-sidecar.mjs</code>.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
