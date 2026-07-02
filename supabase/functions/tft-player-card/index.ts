import {
  riotPlatformFetch,
  riotAccountFetch,
  jsonResponse,
  errorResponse,
  validateRiotId,
  validateRegion,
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
    let gameNameInput = String(body.gameName ?? "");
    let tagLineInput  = String(body.tagLine  ?? "");
    const regionInput = String(body.region ?? "euw1");

    if (!gameNameInput && body.name) {
      const combined = String(body.name);
      const hashIdx  = combined.lastIndexOf('#');
      if (hashIdx === -1) {
        gameNameInput = combined;
      } else {
        gameNameInput = combined.slice(0, hashIdx);
        tagLineInput  = combined.slice(hashIdx + 1);
      }
    }

    const { gameName: g, tagLine: t } = validateRiotId(gameNameInput, tagLineInput);
    const r = validateRegion(regionInput);

    const account = await riotAccountFetch(r, g, t);
    const summoner = await riotPlatformFetch<{
      puuid: string; summonerLevel: number; profileIconId: number
    }>(r, `/tft/summoner/v1/summoners/by-puuid/${account.puuid}`);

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