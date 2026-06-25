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

export function validateRegion(region: string): string {
  const r = String(region).toLowerCase().trim();
  if (/[\x00-\x1F\x7F]/.test(r)) {
    throw new RiotError("Control characters not allowed", "BAD_REQUEST", 400);
  }
  if (VALID_REGIONS.has(r) || VALID_CONTINENTS.has(r)) return r;
  throw new RiotError(`Invalid region: ${region}`, "BAD_REQUEST", 400);
}

export function validateRiotId(
  gameName: string,
  tagLine: string,
): { gameName: string; tagLine: string } {
  const g = String(gameName).trim();
  const t = String(tagLine).trim();

  if (/[\x00-\x1F\x7F]/.test(g) || /[\x00-\x1F\x7F]/.test(t)) {
    throw new RiotError("Control characters not allowed", "BAD_REQUEST", 400);
  }
  if (!g || g.length > 16) {
    throw new RiotError("Invalid gameName length", "BAD_REQUEST", 400);
  }
  if (!t || t.length > 5) {
    throw new RiotError("Invalid tagLine length", "BAD_REQUEST", 400);
  }
  return { gameName: g, tagLine: t };
}

export function parseRiotId(name: string): { gameName: string; tagLine: string } {
  const combined = String(name).trim();
  const hashIdx = combined.lastIndexOf("#");
  if (hashIdx === -1) {
    return { gameName: combined, tagLine: "" };
  }
  return {
    gameName: combined.slice(0, hashIdx),
    tagLine: combined.slice(hashIdx + 1),
  };
}

export function validateSummonerName(name: string): string {
  const n = String(name).trim();
  if (/[\x00-\x1F\x7F]/.test(n)) {
    throw new RiotError("Control characters not allowed", "BAD_REQUEST", 400);
  }
  if (!n || n.length > 16) {
    throw new RiotError("Invalid summoner name length", "BAD_REQUEST", 400);
  }
  return n;
}

export function validatePuuid(puuid: string): string {
  const p = String(puuid).trim();
  if (/[\x00-\x1F\x7F]/.test(p)) {
    throw new RiotError("Control characters not allowed", "BAD_REQUEST", 400);
  }
  // Riot PUUID format: base64-encoded string, typically 78 characters
  if (!p || p.length < 63 || p.length > 100) {
    throw new RiotError("Invalid PUUID length", "BAD_REQUEST", 400);
  }
  if (!/^[A-Za-z0-9+/=_:-]+$/.test(p)) {
    throw new RiotError("Invalid PUUID format", "BAD_REQUEST", 400);
  }
  return p;
}

export function validateMatchId(matchId: string): string {
  const m = String(matchId).trim();
  if (/[\x00-\x1F\x7F]/.test(m)) {
    throw new RiotError("Control characters not allowed", "BAD_REQUEST", 400);
  }
  if (!m || m.length < 5 || m.length > 64) {
    throw new RiotError("Invalid matchId length", "BAD_REQUEST", 400);
  }
  if (!/^[A-Z0-9_]+$/.test(m)) {
    throw new RiotError("Invalid matchId format", "BAD_REQUEST", 400);
  }
  return m;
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
  const r = validateRegion(region);
  const { gameName: g, tagLine: t } = validateRiotId(gameName, tagLine);
  await waitForRateLimit();
  const continent = regionToContinent(r);
  const url = `https://${continent}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(g)}/${encodeURIComponent(t)}`;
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
  const r = validateRegion(region);
  await waitForRateLimit();
  const apiKey = getApiKey();
  const url = `https://${r}.api.riotgames.com${endpoint}`;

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
  const r = validateRegion(region);
  await waitForRateLimit();
  const apiKey = getApiKey();
  const url = `https://${r}.api.riotgames.com${endpoint}`;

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
  const r = validateRegion(region);
  await waitForRateLimit();
  const apiKey = getApiKey();
  const continent = regionToContinent(r);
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