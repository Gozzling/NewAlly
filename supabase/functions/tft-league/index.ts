import {
  riotPlatformFetch,
  jsonResponse,
  errorResponse,
  validatePuuid,
  validateRegion,
} from "../_shared/riot.ts";

// GET /tft/league/v1/entries/by-summoner/{summonerId}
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
    const sanitizedSummonerId = validatePuuid(String(body.summonerId ?? ""));

    const data = await riotPlatformFetch(
      sanitizedRegion,
      `/tft/league/v1/by-puuid/${encodeURIComponent(sanitizedSummonerId)}`,
    );

    return jsonResponse(data);
  } catch (err) {
    return errorResponse(err);
  }
});
