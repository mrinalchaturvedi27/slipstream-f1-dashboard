export type TeamMeta = {
  id: string;
  name: string;
  short: string;
  primary: string;
  secondary: string;
  accent: string;
  gradient: string;
};

const make = (
  id: string,
  name: string,
  short: string,
  primary: string,
  secondary = "#0a0a0a",
  accent = "#ffffff",
): TeamMeta => ({
  id,
  name,
  short,
  primary,
  secondary,
  accent,
  gradient: `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)`,
});

export const TEAMS: Record<string, TeamMeta> = {
  mercedes: make("mercedes", "Mercedes", "MER", "#27F4D2", "#0e3a37", "#000000"),
  red_bull: make("red_bull", "Red Bull Racing", "RBR", "#3671C6", "#0c1e4a", "#FFD700"),
  ferrari: make("ferrari", "Ferrari", "FER", "#E80020", "#3a0008", "#fff700"),
  mclaren: make("mclaren", "McLaren", "MCL", "#FF8000", "#3a1c00", "#47C7FC"),
  aston_martin: make("aston_martin", "Aston Martin", "AST", "#229971", "#0a3025", "#cedc00"),
  alpine: make("alpine", "Alpine", "ALP", "#0093CC", "#001f3f", "#ff87bc"),
  williams: make("williams", "Williams", "WIL", "#64C4FF", "#001a40", "#ffffff"),
  rb: make("rb", "RB", "RB", "#6692FF", "#0c1a3a", "#ffffff"),
  sauber: make("sauber", "Kick Sauber", "SAU", "#52E252", "#0c2e0c", "#000000"),
  haas: make("haas", "Haas", "HAA", "#B6BABD", "#222222", "#FF0000"),
  // Aliases / future names
  alphatauri: make("alphatauri", "AlphaTauri", "AT", "#5E8FAA", "#0c1a3a", "#ffffff"),
  alfa: make("alfa", "Alfa Romeo", "ALF", "#900000", "#3a0000", "#ffffff"),
  renault: make("renault", "Renault", "REN", "#FFF500", "#332a00", "#000000"),
  toro_rosso: make("toro_rosso", "Toro Rosso", "STR", "#469BFF", "#0c1a3a", "#ffffff"),
  force_india: make("force_india", "Force India", "FI", "#F596C8", "#3a0e26", "#000000"),
  racing_point: make("racing_point", "Racing Point", "RP", "#F596C8", "#3a0e26", "#000000"),
  lotus_f1: make("lotus_f1", "Lotus", "LOT", "#FFB800", "#332600", "#000000"),
  brawn: make("brawn", "Brawn GP", "BGP", "#B6F542", "#0e3a0c", "#000000"),
  bmw_sauber: make("bmw_sauber", "BMW Sauber", "BMW", "#293276", "#000033", "#ffffff"),
  toyota: make("toyota", "Toyota", "TOY", "#CC0000", "#330000", "#ffffff"),
  honda: make("honda", "Honda", "HON", "#cccccc", "#222222", "#FF0000"),
  jaguar: make("jaguar", "Jaguar", "JAG", "#0E5C2F", "#022611", "#FFD700"),
  jordan: make("jordan", "Jordan", "JOR", "#FFD700", "#332600", "#000000"),
  prost: make("prost", "Prost", "PRO", "#0033A0", "#000814", "#ffffff"),
  benetton: make("benetton", "Benetton", "BEN", "#00B050", "#003318", "#ffffff"),
  arrows: make("arrows", "Arrows", "ARR", "#FF6600", "#3a1a00", "#ffffff"),
  tyrrell: make("tyrrell", "Tyrrell", "TYR", "#003366", "#000814", "#ffffff"),
  minardi: make("minardi", "Minardi", "MIN", "#000000", "#222222", "#ffffff"),
};

const FALLBACK = make("default", "Team", "TEA", "#888888", "#222222", "#ffffff");

export function teamFor(constructorId?: string, name?: string): TeamMeta {
  if (constructorId && TEAMS[constructorId]) return TEAMS[constructorId];
  if (name) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    if (TEAMS[slug]) return TEAMS[slug];
    for (const key of Object.keys(TEAMS)) {
      if (slug.includes(key) || key.includes(slug)) return TEAMS[key];
    }
  }
  return FALLBACK;
}

export const COUNTRY_FLAGS: Record<string, string> = {
  British: "🇬🇧", British_GP: "🇬🇧", UK: "🇬🇧", "United Kingdom": "🇬🇧", England: "🇬🇧",
  German: "🇩🇪", Germany: "🇩🇪",
  Italian: "🇮🇹", Italy: "🇮🇹", Italia: "🇮🇹",
  Spanish: "🇪🇸", Spain: "🇪🇸",
  French: "🇫🇷", France: "🇫🇷",
  Dutch: "🇳🇱", Netherlands: "🇳🇱",
  Australian: "🇦🇺", Australia: "🇦🇺",
  Japanese: "🇯🇵", Japan: "🇯🇵",
  Chinese: "🇨🇳", China: "🇨🇳",
  Monaco: "🇲🇨", Monégasque: "🇲🇨", Monegasque: "🇲🇨",
  Brazilian: "🇧🇷", Brazil: "🇧🇷",
  Mexican: "🇲🇽", Mexico: "🇲🇽",
  American: "🇺🇸", USA: "🇺🇸", "United States": "🇺🇸",
  Canadian: "🇨🇦", Canada: "🇨🇦",
  Belgian: "🇧🇪", Belgium: "🇧🇪",
  Austrian: "🇦🇹", Austria: "🇦🇹",
  Hungarian: "🇭🇺", Hungary: "🇭🇺",
  Singaporean: "🇸🇬", Singapore: "🇸🇬",
  Bahraini: "🇧🇭", Bahrain: "🇧🇭",
  "Saudi Arabian": "🇸🇦", "Saudi Arabia": "🇸🇦",
  Qatari: "🇶🇦", Qatar: "🇶🇦",
  Emirati: "🇦🇪", UAE: "🇦🇪", "United Arab Emirates": "🇦🇪", "Abu Dhabi": "🇦🇪",
  Russian: "🇷🇺", Russia: "🇷🇺",
  Turkish: "🇹🇷", Turkey: "🇹🇷",
  Portuguese: "🇵🇹", Portugal: "🇵🇹",
  Argentine: "🇦🇷", Argentina: "🇦🇷",
  Finnish: "🇫🇮", Finland: "🇫🇮",
  Danish: "🇩🇰", Denmark: "🇩🇰",
  Swedish: "🇸🇪", Sweden: "🇸🇪",
  Swiss: "🇨🇭", Switzerland: "🇨🇭",
  Polish: "🇵🇱", Poland: "🇵🇱",
  Thai: "🇹🇭", Thailand: "🇹🇭",
  Indonesian: "🇮🇩", Indonesia: "🇮🇩",
  Malaysian: "🇲🇾", Malaysia: "🇲🇾",
  "New Zealander": "🇳🇿", "New Zealand": "🇳🇿",
  "South African": "🇿🇦", "South Africa": "🇿🇦",
  Azerbaijani: "🇦🇿", Azerbaijan: "🇦🇿",
  Korean: "🇰🇷", "South Korea": "🇰🇷", Korea: "🇰🇷",
  Indian: "🇮🇳", India: "🇮🇳",
  Irish: "🇮🇪", Ireland: "🇮🇪",
  Czech: "🇨🇿", "Czech Republic": "🇨🇿",
  Estonian: "🇪🇪", Estonia: "🇪🇪",
  Colombian: "🇨🇴", Colombia: "🇨🇴",
  Venezuelan: "🇻🇪", Venezuela: "🇻🇪",
};

export function flagFor(nationalityOrCountry?: string) {
  if (!nationalityOrCountry) return "🏁";
  return COUNTRY_FLAGS[nationalityOrCountry] || "🏁";
}
