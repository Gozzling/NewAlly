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

    const summonerId = String(body.summonerId ?? "").trim();
    const region = validateRegion(String(body.region ?? "euw1"));

    // In TFT API v1, entries/by-summoner/{summonerId} uses the encrypted summoner ID,
    // which has a similar format to PUUID (string length check and character set).
    // We use validatePuuid here as a proxy for the encrypted summoner ID validation.
    validatePuuid(summonerId);

    const data = await riotPlatformFetch(
      region,
      `/tft/league/v1/by-puuid/${encodeURIComponent(summonerId)}`,
    );

    return jsonResponse(data);
  } catch (err) {
    return errorResponse(err);
  }
});
