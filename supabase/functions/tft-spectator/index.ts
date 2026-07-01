import {
  riotPlatformFetchOrNull,
  jsonResponse,
  errorResponse,
  validatePuuid,
  validateRegion,
} from "../_shared/riot.ts";

// Platform: /lol/spectator/v5/active-games/by-summoner/{encryptedSummonerId} (Riot uses PUUID here)
// POST JSON body: { puuid, region } — same as supabase.functions.invoke from the app.
// GET ?puuid=&region= — for quick checks in the browser (still needs Authorization: Bearer <anon>).
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  if (req.method !== "GET" && req.method !== "POST") {
    return jsonResponse({ error: "Use GET or POST", code: "METHOD_NOT_ALLOWED" }, 405);
  }

  try {
    let rawPuuid = "";
    let rawRegion = "euw1";

    if (req.method === "GET") {
      const u = new URL(req.url);
      rawPuuid = String(u.searchParams.get("puuid") ?? "");
      rawRegion = String(u.searchParams.get("region") ?? "euw1");
    } else {
      const body = await req.json().catch(() => ({} as Record<string, unknown>));
      rawPuuid = String(body.puuid ?? "");
      rawRegion = String(body.region ?? "euw1");
    }

    const sanitizedRegion = validateRegion(rawRegion);
    const sanitizedPuuid = validatePuuid(rawPuuid);

    console.log(`[tft-spectator] region=${sanitizedRegion} puuid=${sanitizedPuuid.slice(0, 8)}…`);

    const data = await riotPlatformFetchOrNull<Record<string, unknown>>(
      sanitizedRegion,
      `/lol/spectator/v5/active-games/by-summoner/${encodeURIComponent(sanitizedPuuid)}`,
    );

    if (data === null) {
      console.log("[tft-spectator] Riot 404 or empty — no active TFT game");
    }

    return jsonResponse(data);
  } catch (err) {
    console.error("[tft-spectator]", err);
    return errorResponse(err);
  }
});
