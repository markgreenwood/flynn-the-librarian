import type { Route } from "./+types/api.availability";
import { prisma } from "~/lib/db/prisma.server";
import { checkLibbyAvailability } from "~/lib/availability/overdrive-service";
import { checkBibliocommonsAvailability } from "~/lib/availability/bibliocommons-service";
import type { LibbyResult } from "~/lib/availability/overdrive-service";
import type { CatalogResult } from "~/lib/availability/bibliocommons-service";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const itemId = url.searchParams.get("itemId") ?? "";
  if (!itemId) return { libby: null, catalog: null };

  const [item, settings] = await Promise.all([
    prisma.item.findUnique({ where: { id: itemId }, select: { title: true, isbn: true } }),
    prisma.appSetting.findMany(),
  ]);

  if (!item) return { libby: null, catalog: null };

  const s = Object.fromEntries(settings.map((r) => [r.key, r.value]));
  const collectionToken = s["libby.collectionToken"] ?? "";
  const catalogSubdomain = s["catalog.bibliocommons.subdomain"] ?? "";

  const libbyPromise: Promise<LibbyResult | null> = collectionToken
    ? checkLibbyAvailability(collectionToken, item.isbn ?? null, item.title)
    : Promise.resolve(null);

  const catalogPromise: Promise<CatalogResult | null> =
    catalogSubdomain && item.isbn
      ? checkBibliocommonsAvailability(catalogSubdomain, item.isbn)
      : Promise.resolve(null);

  const [libby, catalog] = await Promise.all([libbyPromise, catalogPromise]);
  return { libby, catalog };
}
