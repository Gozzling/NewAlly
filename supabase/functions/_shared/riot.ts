export class RiotError extends Error {
  code: string;
  status: number;
  constructor(message: string, code: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
    this.name = "RiotError";
  }
}

const VALID_REGIONS = new Set([
  "br1", "eun1", "euw1", "jp1", "kr", "la1", "la2", "na1", "oc1", "tr1", "ru",
  "ph2", "sg2", "th2", "tw2", "vn2",
]);

const VALID_CONTINENTS = new Set(["americas", "europe", "asia", "sea"]);

function hasControlCharacters(s: string): boolean {
  // eslint-disable-next-line no-control-regex
  return /[\x00-\x1F\x7F]/.test(s);
}

export function validateRegion(region: string): string {
  if (hasControlCharacters(region)) {
    throw new RiotError("Invalid region format", "BAD_REQUEST", 400);
  }
  const r = region.trim().toLowerCase();
  if (VALID_REGIONS.has(r) || VALID_CONTINENTS.has(r)) return r;
  throw new RiotError(`Invalid region: ${region}`, "BAD_REQUEST", 400);
}

export function validateRiotId(gameName: string, tagLine: string): { gameName: string; tagLine: string } {
  if (hasControlCharacters(gameName) || hasControlCharacters(tagLine)) {
    throw new RiotError("Invalid Riot ID format", "BAD_REQUEST", 400);
  }

  const cleanGameName = gameName.trim();
  const cleanTagLine = tagLine.trim();

  if (!cleanGameName || cleanGameName.length > 16) {
    throw new RiotError("Invalid gameName length", "BAD_REQUEST", 400);
  }
  if (!cleanTagLine || cleanTagLine.length > 5) {
    throw new RiotError("Invalid tagLine length", "BAD_REQUEST", 400);
  }

  return { gameName: cleanGameName, tagLine: cleanTagLine };
}

export function validateSummonerName(name: string): string {
  if (hasControlCharacters(name)) {
    throw new RiotError("Invalid summoner name format", "BAD_REQUEST", 400);
  }
  const cleanName = name.trim();
  if (!cleanName || cleanName.length > 16) {
    throw new RiotError("Invalid summoner name length", "BAD_REQUEST", 400);
  }
  return cleanName;
}

export function validatePuuid(puuid: string): string {
  if (hasControlCharacters(puuid)) {
    throw new RiotError("Invalid PUUID format", "BAD_REQUEST", 400);
  }
  const cleanPuuid = puuid.trim();
  // Riot PUUID format: base64-encoded string, typically 78 characters
  if (!cleanPuuid || cleanPuuid.length < 63 || cleanPuuid.length > 100) {
    throw new RiotError("Invalid PUUID length", "BAD_REQUEST", 400);
  }
  if (!/^[A-Za-z0-9+/=_:-]+$/.test(cleanPuuid)) {
    throw new RiotError("Invalid PUUID format", "BAD_REQUEST", 400);
  }
  return cleanPuuid;
}

export function validateMatchId(matchId: string): string {
  if (hasControlCharacters(matchId)) {
    throw new RiotError("Invalid matchId format", "BAD_REQUEST", 400);
  }
  const cleanMatchId = matchId.trim();
  if (!cleanMatchId || cleanMatchId.length < 5 || cleanMatchId.length > 64) {
    throw new RiotError("Invalid matchId length", "BAD_REQUEST", 400);
  }
  if (!/^[A-Z0-9_]+$/.test(cleanMatchId)) {
    throw new RiotError("Invalid matchId format", "BAD_REQUEST", 400);
  }
  return cleanMatchId;
}

function regionToContinent(region: string): string {
  const r = region.toLowerCase();
  switch (r) {
    case "br1":
    case "la1":
    case "la2":
    case "na1":
    case "americas":
      return "americas";
    case "eun1":
    case "euw1":
    case "tr1":
    case "ru":
    case "europe":
      return "europe";
    case "jp1":
    case "kr":
    case "asia":
      return "asia";
    case "sea":
    case "oc1":
    case "ph2":
    case "sg2":
    case "th2":
    case "tw2":
    case "vn2":
      return "sea";
    default:
      return "europe";
  }
}

function getApiKey(): string {
  const key = Deno.env.get("RIOT_API_KEY");
  if (!key) throw new RiotError("RIOT_API_KEY secret not set", "NO_KEY", 500);
  return key;
}

const windowMs = 1000;
const maxRequests = 20;
let timestamps: number[] = [];

async function waitForRateLimit(): Promise<void> {
  const now = Date.now();
  timestamps = timestamps.filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0];
    const delay = windowMs - (now - oldest) + 50;
    await new Promise((r) => setTimeout(r, delay));
    return waitForRateLimit();
  }
  timestamps.push(Date.now());
}

export async function riotAccountFetch(
  region: string,
  gameName: string,
  tagLine: string,
): Promise<{ puuid: string; gameName: string; tagLine: string }> {
  const cleanRegion = validateRegion(region);
  const { gameName: cleanGameName, tagLine: cleanTagLine } = validateRiotId(gameName, tagLine);
  await waitForRateLimit();
  const continent = regionToContinent(cleanRegion);
  const url = `https://${continent}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(cleanGameName)}/${encodeURIComponent(cleanTagLine)}`;
  const res = await fetch(url, { headers: { "X-Riot-Token": getApiKey() } });
  if (res.status === 404) throw new RiotError("Player not found", "NOT_FOUND", 404);
  if (res.status === 403) throw new RiotError("Invalid API key", "FORBIDDEN", 403);
  if (!res.ok) throw new RiotError(`Riot API error ${res.status}`, "API_ERROR", res.status);
  return res.json();
}

export async function riotPlatformFetch<T>(
  region: string,
  endpoint: string,
): Promise<T> {
  const cleanRegion = validateRegion(region);
  await waitForRateLimit();
  const apiKey = getApiKey();
  const url = `https://${cleanRegion}.api.riotgames.com${endpoint}`;

  const res = await fetch(url, {
    headers: { "X-Riot-Token": apiKey },
  });

  if (res.status === 404) throw new RiotError("Player not found", "NOT_FOUND", 404);
  if (res.status === 429) throw new RiotError("Rate limited by Riot", "RATE_LIMIT", 429);
  if (res.status === 403) throw new RiotError("Invalid API key", "FORBIDDEN", 403);
  if (!res.ok) throw new RiotError(`Riot API error ${res.status}`, "API_ERROR", res.status);

  return (await res.json()) as T;
}

/** Platform host; 404 → null (used for spectator “no active game”). */
export async function riotPlatformFetchOrNull<T>(
  region: string,
  endpoint: string,
): Promise<T | null> {
  const cleanRegion = validateRegion(region);
  await waitForRateLimit();
  const apiKey = getApiKey();
  const url = `https://${cleanRegion}.api.riotgames.com${endpoint}`;

  const res = await fetch(url, {
    headers: { "X-Riot-Token": apiKey },
  });

  if (res.status === 404) return null;
  if (res.status === 429) throw new RiotError("Rate limited by Riot", "RATE_LIMIT", 429);
  if (res.status === 403) {
    const hint = (await res.text().catch(() => "")).slice(0, 280);
    if (hint) console.error(`[Riot 403 Hint] ${hint}`);
    throw new RiotError("Forbidden (403): invalid key or product not allowed", "FORBIDDEN", 403);
  }
  if (!res.ok) {
    const hint = (await res.text().catch(() => "")).slice(0, 280);
    if (hint) console.error(`[Riot ${res.status} Hint] ${hint}`);
    throw new RiotError(`Riot API error ${res.status}`, "API_ERROR", res.status);
  }

  const text = await res.text();
  if (!text || !text.trim()) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new RiotError("Riot returned non-JSON body for spectator", "API_ERROR", 502);
  }
}

export async function riotRegionalFetch<T>(
  region: string,
  endpoint: string,
): Promise<T> {
  const cleanRegion = validateRegion(region);
  await waitForRateLimit();
  const apiKey = getApiKey();
  const continent = regionToContinent(cleanRegion);
  const url = `https://${continent}.api.riotgames.com${endpoint}`;

  const res = await fetch(url, {
    headers: { "X-Riot-Token": apiKey },
  });

  if (res.status === 404) throw new RiotError("Data not found", "NOT_FOUND", 404);
  if (res.status === 429) throw new RiotError("Rate limited by Riot", "RATE_LIMIT", 429);
  if (res.status === 403) throw new RiotError("Invalid API key", "FORBIDDEN", 403);
  if (!res.ok) throw new RiotError(`Riot API error ${res.status}`, "API_ERROR", res.status);

  return (await res.json()) as T;
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    },
  });
}

export function errorResponse(err: unknown): Response {
  if (err instanceof RiotError) {
    const isInternal = err.status >= 500;
    if (isInternal) {
      console.error("[Riot Internal Error]", err);
    }
    return jsonResponse(
      {
        error: isInternal ? "Internal Riot API Error" : err.message,
        code: err.code,
      },
      isInternal ? 502 : err.status,
    );
  }
  console.error("[Unexpected Internal Error]", err);
  return jsonResponse({ error: "An unexpected error occurred", code: "INTERNAL_ERROR" }, 500);
}