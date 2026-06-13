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

    if (rawGameName && !rawTagLine) {
      rawGameName = validateSummonerName(rawGameName);
    }

    const { gameName, tagLine } = validateRiotId(rawGameName, rawTagLine);

    const account = await riotAccountFetch(region, gameName, tagLine);
    const summoner = await riotPlatformFetch<{
      puuid: string; summonerLevel: number; profileIconId: number
    }>(region, `/tft/summoner/v1/summoners/by-puuid/${account.puuid}`);

    return jsonResponse({
      name:          `${account.gameName}#${account.tagLine}`,
      puuid:         account.puuid,
      level:         summoner.summonerLevel,
      profileIconId: summoner.profileIconId,
      rank:          null,
      tier:          null,
      lp:            null,
    });

  } catch (err) {
    return errorResponse(err);
  }
});