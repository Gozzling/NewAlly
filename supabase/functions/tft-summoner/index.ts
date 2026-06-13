import {
  riotPlatformFetch,
  riotAccountFetch,
  jsonResponse,
  errorResponse,
  validateRiotId,
  validateRegion,
  validateSummonerName,
} from "../_shared/riot.ts";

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
    let rawGameName = String(body.gameName ?? "");
    let rawTagLine  = String(body.tagLine  ?? "");
    const region = validateRegion(String(body.region ?? "euw1"));

    // Support combined "GameName#TagLine" in 'name' field
    if (!rawGameName && body.name) {
      const combined = String(body.name);
      const hashIdx  = combined.lastIndexOf('#');
      if (hashIdx === -1) {
        rawGameName = combined;
      } else {
        rawGameName = combined.slice(0, hashIdx);
        rawTagLine  = combined.slice(hashIdx + 1);
      }
    }

    // If still no tagline after potential split, it might be a legacy summoner name
    if (rawGameName && !rawTagLine) {
      rawGameName = validateSummonerName(rawGameName);
    }

    const { gameName, tagLine } = validateRiotId(rawGameName, rawTagLine);

    // Step 1: resolve GameName#TagLine → PUUID via Riot Account API
    const account   = await riotAccountFetch(region, gameName, tagLine);
    // Step 2: get summoner record by PUUID
    const summoner  = await riotPlatformFetch(region, `/tft/summoner/v1/summoners/by-puuid/${account.puuid}`);

    return jsonResponse({
      id:            summoner.id,
      puuid:         summoner.puuid,
      name:          summoner.name,
      summonerLevel: summoner.summonerLevel,
      profileIconId: summoner.profileIconId,
    });
  } catch (err) {
    return errorResponse(err);
  }
});