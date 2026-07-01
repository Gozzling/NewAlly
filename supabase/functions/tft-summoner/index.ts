import {
  riotPlatformFetch,
  riotAccountFetch,
  jsonResponse,
  errorResponse,
  validateRiotId,
  validateRegion,
} from "../_shared/riot.ts";

interface Summoner {
  id: string;
  puuid: string;
  name: string;
  summonerLevel: number;
  profileIconId: number;
}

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
    let gameName = String(body.gameName ?? "");
    let tagLine  = String(body.tagLine  ?? "");
    const sanitizedRegion = validateRegion(String(body.region ?? "euw1"));

    // Support combined "GameName#TagLine" in 'name' field
    if (!gameName && body.name) {
      const combined = String(body.name);
      const hashIdx  = combined.lastIndexOf('#');
      if (hashIdx === -1) {
        gameName = combined;
      } else {
        gameName = combined.slice(0, hashIdx);
        tagLine  = combined.slice(hashIdx + 1);
      }
    }

    const sanitizedRiotId = validateRiotId(gameName, tagLine);

    // Step 1: resolve GameName#TagLine → PUUID via Riot Account API
    const account   = await riotAccountFetch(sanitizedRegion, sanitizedRiotId.gameName, sanitizedRiotId.tagLine);
    // Step 2: get summoner record by PUUID
    const summoner  = await riotPlatformFetch<Summoner>(sanitizedRegion, `/tft/summoner/v1/summoners/by-puuid/${account.puuid}`);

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