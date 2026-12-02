/**
 * Recruitment for human-review roles (reviewers, video verifiers) is limited
 * to developing countries. Canada, the United States and Europe are always
 * refused. Pure helpers — no browser, no fetch.
 *
 * Country lists reuse the ISO sets already used for regional ambiance, plus
 * US and EU overseas territories that would otherwise slip through (Puerto
 * Rico, French overseas departments, …).
 */
import { regionForCountry, normalizeCountryCode } from "./region.ts";

/** US territories and EU/French overseas regions treated as blocked. */
const EXTRA_BLOCKED_CODES = new Set([
  "AS", // American Samoa
  "GU", // Guam
  "MP", // Northern Mariana Islands
  "PR", // Puerto Rico
  "UM", // US Minor Outlying Islands
  "VI", // US Virgin Islands
  "BL", // Saint Barthélemy (France)
  "GF", // French Guiana (EU outermost)
  "GP", // Guadeloupe (EU outermost)
  "MF", // Saint Martin (France)
  "MQ", // Martinique (EU outermost)
  "PM", // Saint Pierre and Miquelon (France)
  "RE", // Réunion (EU outermost)
  "YT", // Mayotte (EU outermost)
]);

/** Normalised name (no accents, lower case) → ISO code of a blocked country. */
const BLOCKED_NAME_TO_CODE: Record<string, string> = {
  canada: "CA",
  "etats unis": "US",
  "etats unis d amerique": "US",
  "united states": "US",
  "united states of america": "US",
  usa: "US",
  us: "US",
  america: "US",
  "amerique du nord": "US",
  "puerto rico": "PR",
  "porto rico": "PR",
  europe: "EU",
  "union europeenne": "EU",
  "european union": "EU",
  "union europea": "EU",
  france: "FR",
  "ile de france": "FR",
  allemagne: "DE",
  germany: "DE",
  alemania: "DE",
  autriche: "AT",
  austria: "AT",
  belgique: "BE",
  belgium: "BE",
  belgica: "BE",
  "pays bas": "NL",
  netherlands: "NL",
  holanda: "NL",
  "paises bajos": "NL",
  holland: "NL",
  luxembourg: "LU",
  luxemburgo: "LU",
  suisse: "CH",
  switzerland: "CH",
  suiza: "CH",
  "liechtenstein": "LI",
  monaco: "MC",
  andorre: "AD",
  andorra: "AD",
  "saint marin": "SM",
  "san marino": "SM",
  "vatican": "VA",
  "holy see": "VA",
  "royaume uni": "GB",
  "united kingdom": "GB",
  "reino unido": "GB",
  "grande bretagne": "GB",
  "great britain": "GB",
  "gran bretana": "GB",
  england: "GB",
  "angleterre": "GB",
  "inglaterra": "GB",
  scotland: "GB",
  "ecosse": "GB",
  "escocia": "GB",
  wales: "GB",
  "pays de galles": "GB",
  "gales": "GB",
  "irlande du nord": "GB",
  "northern ireland": "GB",
  irlande: "IE",
  ireland: "IE",
  irlanda: "IE",
  espagne: "ES",
  spain: "ES",
  espana: "ES",
  portugal: "PT",
  italie: "IT",
  italy: "IT",
  italia: "IT",
  grece: "GR",
  greece: "GR",
  grecia: "GR",
  chypre: "CY",
  cyprus: "CY",
  chipre: "CY",
  malte: "MT",
  malta: "MT",
  pologne: "PL",
  poland: "PL",
  polonia: "PL",
  "republique tcheque": "CZ",
  "czech republic": "CZ",
  czechia: "CZ",
  chequia: "CZ",
  slovaquie: "SK",
  slovakia: "SK",
  eslovaquia: "SK",
  hongrie: "HU",
  hungary: "HU",
  hungria: "HU",
  roumanie: "RO",
  romania: "RO",
  rumanía: "RO",
  rumania: "RO",
  bulgarie: "BG",
  bulgaria: "BG",
  "croatie": "HR",
  croatia: "HR",
  croacia: "HR",
  slovenie: "SI",
  slovenia: "SI",
  eslovenia: "SI",
  "bosnie herzegovine": "BA",
  "bosnia and herzegovina": "BA",
  "bosnia herzegovina": "BA",
  "bosnia": "BA",
  "serbie": "RS",
  serbia: "RS",
  montenegro: "ME",
  "macedoine du nord": "MK",
  "north macedonia": "MK",
  "macedonia del norte": "MK",
  albanie: "AL",
  albania: "AL",
  kosovo: "XK",
  ukraine: "UA",
  "ucrania": "UA",
  "moldavie": "MD",
  moldova: "MD",
  "bielorussie": "BY",
  belarus: "BY",
  "belarusia": "BY",
  russie: "RU",
  russia: "RU",
  rusia: "RU",
  "estonie": "EE",
  estonia: "EE",
  lettonie: "LV",
  latvia: "LV",
  letonia: "LV",
  lituanie: "LT",
  lithuania: "LT",
  lituania: "LT",
  finlande: "FI",
  finland: "FI",
  finlandia: "FI",
  "suede": "SE",
  sweden: "SE",
  suecia: "SE",
  norvege: "NO",
  norway: "NO",
  noruega: "NO",
  danemark: "DK",
  denmark: "DK",
  dinamarca: "DK",
  islande: "IS",
  iceland: "IS",
  islandia: "IS",
  "iles feroe": "FO",
  "faroe islands": "FO",
  gibraltar: "GI",
  "guernesey": "GG",
  guernsey: "GG",
  jersey: "JE",
  "ile de man": "IM",
  "isle of man": "IM",
  "reunion": "RE",
  "la reunion": "RE",
  mayotte: "YT",
  "guyane": "GF",
  "guyane francaise": "GF",
  "french guiana": "GF",
  guadeloupe: "GP",
  martinique: "MQ",
};

export type RecruitmentCountryDecision =
  | { blocked: false; normalized: string }
  | { blocked: true; reason: "empty" | "blocked" };

export function normalizeCountryName(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function codeFromInput(raw: string): string {
  const compact = normalizeCountryCode(raw);
  if (/^[A-Z]{2}$/.test(compact)) return compact;
  const named = BLOCKED_NAME_TO_CODE[normalizeCountryName(raw)];
  return named ?? "";
}

export function isBlockedRecruitmentCode(code: string): boolean {
  const iso = normalizeCountryCode(code);
  if (!iso) return false;
  if (iso === "EU" || iso === "UK") return true;
  if (EXTRA_BLOCKED_CODES.has(iso)) return true;
  const region = regionForCountry(iso);
  return region === "europe" || region === "seasonal";
}

/**
 * Decide whether a free-text country of residence is allowed for these roles.
 * Empty or too short → "empty". Canada, the US, Europe (and listed territories)
 * → "blocked". Anything else is left for Indiana's review (developing-country
 * checkbox is required separately on the form).
 */
export function recruitmentCountryDecision(raw: string): RecruitmentCountryDecision {
  const trimmed = String(raw ?? "").replace(/\s+/g, " ").trim();
  if (trimmed.length < 2) return { blocked: true, reason: "empty" };
  const code = codeFromInput(trimmed);
  if (code && isBlockedRecruitmentCode(code)) return { blocked: true, reason: "blocked" };
  const normalized = normalizeCountryName(trimmed);
  if (normalized === "europe" || normalized.includes("union europeenne") || normalized.includes("european union")) {
    return { blocked: true, reason: "blocked" };
  }
  return { blocked: false, normalized: trimmed };
}

export function isBlockedRecruitmentCountry(raw: string): boolean {
  const decision = recruitmentCountryDecision(raw);
  return decision.blocked && decision.reason === "blocked";
}
