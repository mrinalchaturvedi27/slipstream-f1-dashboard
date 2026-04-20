// Thin client for the FastF1 Python sidecar
const BASE = process.env.SIDECAR_URL || "http://localhost:8000";

export type SidecarHealth = { ok: boolean; time: string };
export type LiveStatus = {
  live: boolean;
  event?: string;
  session?: string;
  round?: number;
  started_at?: string;
  ends_at?: string;
  reason?: string;
  recorder?: { running: boolean; started_at: string | null; messages_captured: number };
};

export type SessionPayload = {
  year: number | null;
  round: number | null;
  event_name: string | null;
  circuit_name: string | null;
  session_name: string | null;
  date: string | null;
  results: Record<string, unknown>[];
  laps: Record<string, unknown>[];
  weather: Record<string, unknown>[];
  messages: Record<string, unknown>[];
};

async function jget<T>(path: string, revalidate = 10): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { next: { revalidate } });
  if (!res.ok) throw new Error(`sidecar ${res.status}`);
  return (await res.json()) as T;
}

export const sidecar = {
  available: async (): Promise<boolean> => {
    try {
      const r = await fetch(`${BASE}/health`, {
        next: { revalidate: 5 },
        signal: AbortSignal.timeout(1500),
      });
      return r.ok;
    } catch {
      return false;
    }
  },
  liveStatus: () => jget<LiveStatus>("/live/status", 15),
  liveTiming: () => jget<{ running: boolean; timing: Record<string, unknown> }>("/live/timing", 5),
  latestSession: () => jget<SessionPayload>("/session/latest", 120),
};
