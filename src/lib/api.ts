import type {
  ErgastResponse,
  Race,
  StandingsList,
  Driver,
  Constructor,
  Season,
} from "./types";

const BASE = "https://api.jolpi.ca/ergast/f1";

async function fetchJson<T>(path: string, revalidate = 600): Promise<T> {
  const url = `${BASE}${path}`;
  const res = await fetch(url, {
    next: { revalidate },
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`F1 API ${res.status} for ${url}`);
  }
  return (await res.json()) as T;
}

// --- Schedule / Races ---

export async function getCurrentSchedule(): Promise<Race[]> {
  const data = await fetchJson<
    ErgastResponse<{ RaceTable: { season: string; Races: Race[] } }>
  >("/current.json?limit=100");
  return data.MRData.RaceTable.Races;
}

export async function getSeasonSchedule(season: string | number): Promise<Race[]> {
  const data = await fetchJson<
    ErgastResponse<{ RaceTable: { season: string; Races: Race[] } }>
  >(`/${season}.json?limit=100`);
  return data.MRData.RaceTable.Races;
}

export async function getRaceResults(
  season: string | number,
  round: string | number,
): Promise<Race | null> {
  const data = await fetchJson<
    ErgastResponse<{ RaceTable: { Races: Race[] } }>
  >(`/${season}/${round}/results.json?limit=100`, 300);
  return data.MRData.RaceTable.Races[0] ?? null;
}

export async function getQualifyingResults(
  season: string | number,
  round: string | number,
): Promise<Race | null> {
  const data = await fetchJson<
    ErgastResponse<{ RaceTable: { Races: Race[] } }>
  >(`/${season}/${round}/qualifying.json?limit=100`, 300);
  return data.MRData.RaceTable.Races[0] ?? null;
}

export async function getSprintResults(
  season: string | number,
  round: string | number,
): Promise<Race | null> {
  try {
    const data = await fetchJson<
      ErgastResponse<{ RaceTable: { Races: Race[] } }>
    >(`/${season}/${round}/sprint.json?limit=100`, 300);
    return data.MRData.RaceTable.Races[0] ?? null;
  } catch {
    return null;
  }
}

export async function getLastRaceResults(): Promise<Race | null> {
  try {
    const data = await fetchJson<
      ErgastResponse<{ RaceTable: { Races: Race[] } }>
    >("/current/last/results.json?limit=100", 300);
    return data.MRData.RaceTable.Races[0] ?? null;
  } catch {
    return null;
  }
}

// --- Standings ---

export async function getDriverStandings(
  season: string | number = "current",
): Promise<StandingsList | null> {
  const data = await fetchJson<
    ErgastResponse<{ StandingsTable: { StandingsLists: StandingsList[] } }>
  >(`/${season}/driverStandings.json?limit=100`, 300);
  return data.MRData.StandingsTable.StandingsLists[0] ?? null;
}

export async function getConstructorStandings(
  season: string | number = "current",
): Promise<StandingsList | null> {
  const data = await fetchJson<
    ErgastResponse<{ StandingsTable: { StandingsLists: StandingsList[] } }>
  >(`/${season}/constructorStandings.json?limit=100`, 300);
  return data.MRData.StandingsTable.StandingsLists[0] ?? null;
}

export async function getDriverSeasonStandings(driverId: string): Promise<
  { season: string; position: string; points: string; wins: string }[]
> {
  // Jolpica requires season_year on the bare /drivers/{id}/driverStandings.json
  // endpoint, so we first fetch the seasons the driver competed in and then
  // ask for each season's standing in parallel.
  const seasonsResp = await fetchJson<
    ErgastResponse<{ SeasonTable: { Seasons: { season: string }[] } }>
  >(`/drivers/${driverId}/seasons.json?limit=100`).catch(() => null);

  const seasons = seasonsResp?.MRData.SeasonTable.Seasons.map((s) => s.season) ?? [];
  if (!seasons.length) return [];

  // Jolpica free tier throttles around 4 req/s — chunk to stay safely under.
  const BATCH = 4;
  const out: { season: string; position: string; points: string; wins: string }[] = [];
  for (let i = 0; i < seasons.length; i += BATCH) {
    const chunk = seasons.slice(i, i + BATCH);
    const chunkResults = await Promise.all(
      chunk.map(async (season) => {
        try {
          const data = await fetchJson<
            ErgastResponse<{ StandingsTable: { StandingsLists: StandingsList[] } }>
          >(`/${season}/drivers/${driverId}/driverStandings.json`, 86400);
          const list = data.MRData.StandingsTable.StandingsLists[0];
          const ds = list?.DriverStandings?.[0];
          return ds
            ? { season, position: ds.position, points: ds.points, wins: ds.wins }
            : null;
        } catch {
          return null;
        }
      }),
    );
    for (const r of chunkResults) if (r) out.push(r);
    if (i + BATCH < seasons.length) await new Promise((r) => setTimeout(r, 250));
  }

  return out.sort((a, b) => parseInt(a.season, 10) - parseInt(b.season, 10));
}

// --- Drivers ---

export async function getCurrentDrivers(): Promise<Driver[]> {
  const data = await fetchJson<
    ErgastResponse<{ DriverTable: { Drivers: Driver[] } }>
  >("/current/drivers.json?limit=100");
  return data.MRData.DriverTable.Drivers;
}

export async function getSeasonDrivers(season: string | number): Promise<Driver[]> {
  const data = await fetchJson<
    ErgastResponse<{ DriverTable: { Drivers: Driver[] } }>
  >(`/${season}/drivers.json?limit=100`);
  return data.MRData.DriverTable.Drivers;
}

export async function getDriver(driverId: string): Promise<Driver | null> {
  const data = await fetchJson<
    ErgastResponse<{ DriverTable: { Drivers: Driver[] } }>
  >(`/drivers/${driverId}.json`);
  return data.MRData.DriverTable.Drivers[0] ?? null;
}

export async function getDriverResults(driverId: string, season?: string | number) {
  const path = season
    ? `/${season}/drivers/${driverId}/results.json?limit=100`
    : `/drivers/${driverId}/results.json?limit=100`;
  const data = await fetchJson<
    ErgastResponse<{ RaceTable: { Races: Race[] } }>
  >(path);
  return data.MRData.RaceTable.Races;
}

// --- Constructors ---

export async function getCurrentConstructors(): Promise<Constructor[]> {
  const data = await fetchJson<
    ErgastResponse<{ ConstructorTable: { Constructors: Constructor[] } }>
  >("/current/constructors.json?limit=100");
  return data.MRData.ConstructorTable.Constructors;
}

// --- Seasons ---

export async function getSeasons(): Promise<Season[]> {
  const data = await fetchJson<
    ErgastResponse<{ SeasonTable: { Seasons: Season[] } }>
  >("/seasons.json?limit=100");
  return data.MRData.SeasonTable.Seasons;
}

export async function getSeasonChampion(season: string | number) {
  const standings = await getDriverStandings(season);
  return standings?.DriverStandings?.[0] ?? null;
}
