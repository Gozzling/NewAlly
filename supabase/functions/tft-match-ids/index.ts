import {
  riotRegionalFetch,
  jsonResponse,
  errorResponse,
  validatePuuid,
  validateRegion,
} from "../_shared/riot.ts";

// GET /tft/match/v1/matches/by-puuid/{puuid}/ids
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  try {
    const body = await req.json().catch(() => ({} as Record<string, unknown>));
    const sanitizedRegion = validateRegion(String(body.region ?? "euw1"));
    const sanitizedPuuid = validatePuuid(String(body.puuid ?? ""));
    const count = Math.min(Math.max(Number(body.count ?? 20), 1), 50);
    const offset = Math.max(Number(body.offset ?? 0), 0);

    const data = await riotRegionalFetch<string[]>(
      sanitizedRegion,
      `/tft/match/v1/matches/by-puuid/${encodeURIComponent(sanitizedPuuid)}/ids?count=${count}&start=${offset}`,
    );

    return jsonResponse(data);
  } catch (err) {
    return errorResponse(err);
  }
});
