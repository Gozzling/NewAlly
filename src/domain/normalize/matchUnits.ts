import type { CanonicalItemSlot, CanonicalUnitSlot } from "@ally/shared-types";
import { lookupUnit } from "@/domain/catalog/buildCatalog";
import { normalizeChampionId, normalizeItemId } from "@/shared/gameEngine";
import { resolveCanonicalUnitName } from "@/utils/unitDisplay";
import { resolveUnitIconUrl } from "@/utils/resolveUnitIcon";

export type UnitBuildInput = {
  name: string;
  /** Full Riot character_id when available (e.g. TFT17_Ahri). */
  apiName?: string | null;
  starLevel?: number | null;
  items?: string[];
};

export function toCanonicalUnitSlots(builds: UnitBuildInput[]): CanonicalUnitSlot[] {
  return builds.map((u) => {
    const normalized = normalizeChampionId(u.name.trim());
    const name = resolveCanonicalUnitName(normalized);
    const catalog = lookupUnit(name);
    const items: CanonicalItemSlot[] = (u.items ?? [])
      .map((raw) => raw.trim())
      .filter(Boolean)
      .map((raw) => {
        const displayName = normalizeItemId(raw);
        return {
          name: displayName,
          displayName,
          iconUrl: null,
          components: null,
          knownInCatalog: false,
        };
      });

    const iconUrl = resolveUnitIconUrl({
      name,
      apiName: u.apiName ?? undefined,
      id: u.apiName ?? name,
    });

    return {
      name,
      displayName: catalog?.name ?? name,
      iconUrl,
      cost: catalog?.cost ?? null,
      metaTier: catalog?.metaTier ?? null,
      starLevel: u.starLevel ?? null,
      traits: catalog?.traits ? [...catalog.traits] : [],
      items,
      knownInCatalog: Boolean(catalog),
    };
  });
}
