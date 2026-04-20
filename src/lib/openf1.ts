// OpenF1 API client (live + recent telemetry)
// Docs: https://openf1.org/

const BASE = "https://api.openf1.org/v1";

export type OpenF1Session = {
  session_key: number;
  meeting_key: number;
  location: string;
  date_start: string;
  date_end: string;
  session_type: string; // Practice, Qualifying, Race
  session_name: string;
  country_name: string;
  circuit_short_name: string;
  year: number;
};

export type OpenF1DriverInfo = {
  driver_number: number;
  full_name: string;
  name_acronym: string;
  team_name: string;
  team_colour: string;
  country_code: string;
  headshot_url?: string;
  session_key: number;
};

export type OpenF1Position = {
  date: string;
  driver_number: number;
  position: number;
  session_key: number;
};

async function fetchJson<T>(path: string, revalidate = 30): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    next: { revalidate },
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`OpenF1 ${res.status} for ${path}`);
  return (await res.json()) as T;
}

export async function getLatestSession(): Promise<OpenF1Session | null> {
  const sessions = await fetchJson<OpenF1Session[]>("/sessions?session_key=latest");
  return sessions[0] ?? null;
}

export async function getSessionDrivers(sessionKey: number | "latest" = "latest"): Promise<OpenF1DriverInfo[]> {
  return fetchJson<OpenF1DriverInfo[]>(`/drivers?session_key=${sessionKey}`);
}

export async function getLatestPositions(sessionKey: number | "latest" = "latest"): Promise<OpenF1Position[]> {
  // Returns positions over time; we'll dedupe to most recent per driver
  const data = await fetchJson<OpenF1Position[]>(`/position?session_key=${sessionKey}`, 15);
  const latest = new Map<number, OpenF1Position>();
  for (const p of data) {
    const prev = latest.get(p.driver_number);
    if (!prev || new Date(p.date) > new Date(prev.date)) latest.set(p.driver_number, p);
  }
  return Array.from(latest.values()).sort((a, b) => a.position - b.position);
}

export async function getRecentSessions(year?: number): Promise<OpenF1Session[]> {
  const y = year ?? new Date().getFullYear();
  return fetchJson<OpenF1Session[]>(`/sessions?year=${y}`, 600);
}
