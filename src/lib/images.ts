// Pulls real driver headshots from OpenF1's free drivers endpoint (which
// mirrors the F1.com CDN URLs). Matches them to Jolpica/Ergast driverId.

type OpenF1Driver = {
  driver_number: number;
  broadcast_name: string;
  full_name: string;
  name_acronym: string;
  team_name: string;
  team_colour?: string;
  first_name: string;
  last_name: string;
  headshot_url: string | null;
  country_code: string | null;
  session_key: number;
};

export type DriverMedia = {
  headshot: string | null;
  acronym: string | null;
  number: number | null;
  teamName: string | null;
  teamColour: string | null;
};

function norm(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

let _cache: { built: number; byId: Map<string, DriverMedia> } | null = null;

async function fetchOpenF1Drivers(): Promise<OpenF1Driver[]> {
  // "latest" gives us the most recent session; year queries fill in older
  // line-ups so we still have headshots for drivers who left mid-season.
  const year = new Date().getFullYear();
  const urls = [
    "https://api.openf1.org/v1/drivers?session_key=latest",
    `https://api.openf1.org/v1/drivers?year=${year}`,
    `https://api.openf1.org/v1/drivers?year=${year - 1}`,
  ];
  const settled = await Promise.allSettled(
    urls.map(async (url) => {
      const res = await fetch(url, { next: { revalidate: 86400 } });
      if (!res.ok) throw new Error(`openf1 ${res.status}`);
      return (await res.json()) as OpenF1Driver[];
    }),
  );
  return settled.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
}

async function buildCache(): Promise<Map<string, DriverMedia>> {
  if (_cache && Date.now() - _cache.built < 60 * 60 * 1000) return _cache.byId;

  const drivers = await fetchOpenF1Drivers();
  const byId = new Map<string, DriverMedia>();

  // prefer newest session data per driver (higher session_key)
  const byNumber = new Map<number, OpenF1Driver>();
  for (const d of drivers) {
    const prev = byNumber.get(d.driver_number);
    if (!prev || d.session_key > prev.session_key) byNumber.set(d.driver_number, d);
  }

  for (const d of byNumber.values()) {
    if (!d.headshot_url) continue;
    // Note: F1 CDN URLs contain "d_driver_fallback_image.png" as a Cloudinary
    // delivery hint — that's NOT the fallback being served, the real image
    // path is the part after `/content/dam/`. Only reject if there's no driver
    // path at all.
    if (!d.headshot_url.includes("/content/dam/")) continue;
    const media: DriverMedia = {
      headshot: d.headshot_url.replace("transform/1col", "transform/2col"),
      acronym: d.name_acronym,
      number: d.driver_number,
      teamName: d.team_name,
      teamColour: d.team_colour ? `#${d.team_colour}` : null,
    };

    // Key candidates to match against Ergast driverIds
    const first = norm(d.first_name);
    const last = norm(d.last_name);
    const candidates = [
      `${first}_${last}`,
      `${last}`,
      `${first[0]}_${last}`,
      norm(d.full_name),
      norm(d.broadcast_name),
    ];
    for (const c of candidates) if (c && !byId.has(c)) byId.set(c, media);
  }

  // Manual overrides for Ergast driverId quirks
  const fixes: Record<string, string[]> = {
    max_verstappen: ["max_verstappen"],
    hamilton: ["lewis_hamilton", "hamilton"],
    leclerc: ["charles_leclerc", "leclerc"],
    sainz: ["carlos_sainz", "sainz"],
    russell: ["george_russell", "russell"],
    norris: ["lando_norris", "norris"],
    piastri: ["oscar_piastri", "piastri"],
    alonso: ["fernando_alonso", "alonso"],
    stroll: ["lance_stroll", "stroll"],
    ocon: ["esteban_ocon", "ocon"],
    gasly: ["pierre_gasly", "gasly"],
    albon: ["alexander_albon", "albon"],
    tsunoda: ["yuki_tsunoda", "tsunoda"],
    bearman: ["oliver_bearman", "bearman"],
    hulkenberg: ["nico_hulkenberg", "hulkenberg"],
    bortoleto: ["gabriel_bortoleto", "bortoleto"],
    colapinto: ["franco_colapinto", "colapinto"],
    antonelli: ["andrea_kimi_antonelli", "kimi_antonelli", "antonelli"],
    hadjar: ["isack_hadjar", "hadjar"],
    lawson: ["liam_lawson", "lawson"],
    doohan: ["jack_doohan", "doohan"],
  };
  for (const [k, aliases] of Object.entries(fixes)) {
    const m = byId.get(k) ?? byId.get(aliases[aliases.length - 1]);
    if (m) for (const a of aliases) if (!byId.has(a)) byId.set(a, m);
  }

  _cache = { built: Date.now(), byId };
  return byId;
}

export async function getDriverMedia(driverId: string): Promise<DriverMedia | null> {
  try {
    const cache = await buildCache();
    return cache.get(norm(driverId)) || cache.get(driverId) || null;
  } catch {
    return null;
  }
}

export async function getDriverMediaBulk(driverIds: string[]): Promise<Record<string, DriverMedia | null>> {
  const cache = await buildCache().catch(() => new Map<string, DriverMedia>());
  const out: Record<string, DriverMedia | null> = {};
  for (const id of driverIds) {
    out[id] = cache.get(norm(id)) || cache.get(id) || null;
  }
  return out;
}
