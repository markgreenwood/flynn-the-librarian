import type { Route } from "./+types/api.availability";
import { prisma } from "~/lib/db/prisma.server";
import { checkLibbyAvailability } from "~/lib/availability/overdrive-service";
import { checkBibliocommonsAvailability } from "~/lib/availability/bibliocommons-service";
import { checkOreillyAvailability } from "~/lib/availability/oreilly-service";
import type { LibbyResult } from "~/lib/availability/overdrive-service";
import type { CatalogResult } from "~/lib/availability/bibliocommons-service";
import type { OreillyResult } from "~/lib/availability/oreilly-service";
import { getSettings } from "~/lib/settings/get-settings.server";
import { SETTING_KEYS } from "~/lib/settings/keys";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const itemId = url.searchParams.get("itemId") ?? "";
  if (!itemId) return { libby: null, catalog: null, oreilly: null };

  const [item, settings] = await Promise.all([
    prisma.item.findUnique({ where: { id: itemId }, select: { title: true, isbn: true } }),
    getSettings(),
  ]);

  if (!item) return { libby: null, catalog: null, oreilly: null };

  const collectionToken = settings[SETTING_KEYS.libbyCollectionToken] ?? "";
  const catalogSubdomain = settings[SETTING_KEYS.catalogSubdomain] ?? "";
  const oreillyEnabled = settings[SETTING_KEYS.oreillyEnabled] === "true";

  const libbyPromise: Promise<LibbyResult | null> = collectionToken
    ? checkLibbyAvailability(collectionToken, item.isbn ?? null, item.title)
    : Promise.resolve(null);

  const catalogPromise: Promise<CatalogResult | null> =
    catalogSubdomain && item.isbn
      ? checkBibliocommonsAvailability(catalogSubdomain, item.isbn)
      : Promise.resolve(null);

  const oreillyPromise: Promise<OreillyResult | null> = oreillyEnabled
    ? checkOreillyAvailability(item.isbn ?? null, item.title)
    : Promise.resolve(null);

  const [libby, catalog, oreilly] = await Promise.all([
    libbyPromise,
    catalogPromise,
    oreillyPromise,
  ]);
  return { libby, catalog, oreilly };
}
