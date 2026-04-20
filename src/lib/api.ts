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
  const data = await fetchJson<
    ErgastResponse<{ StandingsTable: { StandingsLists: StandingsList[] } }>
  >(`/drivers/${driverId}/driverStandings.json?limit=100`);
  return (data.MRData.StandingsTable.StandingsLists || []).map((s) => ({
    season: s.season,
    position: s.DriverStandings?.[0]?.position ?? "-",
    points: s.DriverStandings?.[0]?.points ?? "0",
    wins: s.DriverStandings?.[0]?.wins ?? "0",
  }));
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
    : `/drivers/${driverId}/results.json?limit=30`;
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
