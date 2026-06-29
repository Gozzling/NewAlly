import {
  riotPlatformFetch,
  riotAccountFetch,
  jsonResponse,
  errorResponse,
  parseRiotId,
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
    const region = validateRegion(String(body.region ?? "euw1"));

    const { gameName, tagLine } = parseRiotId(
      body.name ? String(body.name) : undefined,
      body.gameName ? String(body.gameName) : undefined,
      body.tagLine ? String(body.tagLine) : undefined,
    );

    // Step 1: resolve GameName#TagLine → PUUID via Riot Account API
    const account   = await riotAccountFetch(region, gameName, tagLine);
    // Step 2: get summoner record by PUUID
    const summoner  = await riotPlatformFetch<{
      id: string;
      puuid: string;
      name: string;
      summonerLevel: number;
      profileIconId: number;
    }>(region, `/tft/summoner/v1/summoners/by-puuid/${account.puuid}`);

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