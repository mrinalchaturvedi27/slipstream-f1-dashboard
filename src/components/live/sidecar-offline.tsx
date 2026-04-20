"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RefreshCw } from "lucide-react";

export function SidecarOfflinePanel() {
  const router = useRouter();
  const [elapsed, setElapsed] = useState(0);
  const [tries, setTries] = useState(0);
  const [online, setOnline] = useState(false);

  // Ambient ticker and periodic health check against Next's data layer.
  useEffect(() => {
    const start = Date.now();
    const tick = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);

    const probe = async () => {
      try {
        // We hit our own /live route as a lightweight no-op; if the sidecar
        // has come online, the next render will include real data.
        const res = await fetch("/api/sidecar-ping", { cache: "no-store" });
        if (res.ok) {
          const { ok } = await res.json();
          if (ok) {
            setOnline(true);
            setTimeout(() => router.refresh(), 600);
          }
        }
      } catch {
        /* noop */
      }
      setTries((t) => t + 1);
    };

    const probeTimer = setInterval(probe, 4000);
    // Kick one off immediately after ~1s so we don't wait for the first interval.
    const first = setTimeout(probe, 1200);

    return () => {
      clearInterval(tick);
      clearInterval(probeTimer);
      clearTimeout(first);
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
        {online ? (
          <RefreshCw className="w-5 h-5 text-[var(--green)] shrink-0 mt-0.5 animate-spin" />
        ) : (
          <Loader2 className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5 animate-spin" />
        )}
        <div className="space-y-2 flex-1">
          <h3 className="font-bold text-white">
            {online ? "Sidecar online — reloading…" : "FastF1 sidecar booting"}
          </h3>
          <p className="text-sm text-[var(--muted)]">
            {online ? "Fetching live data now." : stage}
          </p>
          <div className="flex items-center gap-4 text-[11px] text-[var(--muted)] f1-number tabular-nums pt-1">
            <span>elapsed: {elapsed}s</span>
            <span>probes: {tries}</span>
          </div>
          {elapsed >= 75 && !online && (
            <p className="text-xs text-[var(--muted)] pt-2 leading-relaxed">
              If it never comes up, confirm <code className="text-white">npm run dev</code> is still running in your
              terminal — it launches the sidecar alongside Next.js. Manual fallback:{" "}
              <code className="text-white">node scripts/start-sidecar.mjs</code>.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
