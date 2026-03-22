import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("~/lib/db/prisma.server", () => ({
  prisma: {
    item: { findUnique: vi.fn() },
    appSetting: { findMany: vi.fn() },
  },
}));

vi.mock("~/lib/availability/overdrive-service", () => ({
  checkLibbyAvailability: vi.fn(),
}));

vi.mock("~/lib/availability/bibliocommons-service", () => ({
  checkBibliocommonsAvailability: vi.fn(),
}));

import { loader } from "./api.availability";
import { prisma } from "~/lib/db/prisma.server";
import { checkLibbyAvailability } from "~/lib/availability/overdrive-service";
import { checkBibliocommonsAvailability } from "~/lib/availability/bibliocommons-service";

function makeRequest(itemId?: string) {
  const url = itemId
    ? `http://localhost/api/availability?itemId=${itemId}`
    : "http://localhost/api/availability";
  return new Request(url);
}

function makeArgs(itemId?: string) {
  return {
    request: makeRequest(itemId),
    params: {},
    context: {},
  } as Parameters<typeof loader>[0];
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(prisma.appSetting.findMany).mockResolvedValue([]);
});

describe("api.availability loader", () => {
  it("returns null for both when itemId is missing", async () => {
    const result = await loader(makeArgs());
    expect(result).toEqual({ libby: null, catalog: null });
    expect(vi.mocked(prisma.item.findUnique)).not.toHaveBeenCalled();
  });

  it("returns null for both when item is not found", async () => {
    vi.mocked(prisma.item.findUnique).mockResolvedValue(null);
    const result = await loader(makeArgs("item-1"));
    expect(result).toEqual({ libby: null, catalog: null });
  });

  it("returns null for both when no settings are configured", async () => {
    vi.mocked(prisma.item.findUnique).mockResolvedValue({
      title: "Dune",
      isbn: "9780441013593",
    } as never);

    const result = await loader(makeArgs("item-1"));
    expect(result).toEqual({ libby: null, catalog: null });
    expect(vi.mocked(checkLibbyAvailability)).not.toHaveBeenCalled();
    expect(vi.mocked(checkBibliocommonsAvailability)).not.toHaveBeenCalled();
  });

  it("calls checkLibbyAvailability when collectionToken setting is present", async () => {
    vi.mocked(prisma.item.findUnique).mockResolvedValue({
      title: "Dune",
      isbn: null,
    } as never);
    vi.mocked(prisma.appSetting.findMany).mockResolvedValue([
      { key: "libby.collectionToken", value: "spl" } as never,
    ]);
    vi.mocked(checkLibbyAvailability).mockResolvedValue({
      found: true,
      available: true,
      copiesOwned: 3,
      copiesAvailable: 2,
      url: null,
      waitlistWeeks: null,
    });

    const result = await loader(makeArgs("item-1"));

    expect(vi.mocked(checkLibbyAvailability)).toHaveBeenCalledWith("spl", null, "Dune");
    expect(result.libby).toMatchObject({ found: true, available: true });
  });

  it("calls checkBibliocommonsAvailability when subdomain and isbn are present", async () => {
    vi.mocked(prisma.item.findUnique).mockResolvedValue({
      title: "Dune",
      isbn: "9780441013593",
    } as never);
    vi.mocked(prisma.appSetting.findMany).mockResolvedValue([
      { key: "catalog.bibliocommons.subdomain", value: "seattle" } as never,
    ]);
    vi.mocked(checkBibliocommonsAvailability).mockResolvedValue({
      found: true,
      copiesAvailable: 2,
      copiesTotal: 5,
      holdsCount: null,
      url: null,
      branches: [],
    });

    const result = await loader(makeArgs("item-1"));

    expect(vi.mocked(checkBibliocommonsAvailability)).toHaveBeenCalledWith(
      "seattle",
      "9780441013593",
    );
    expect(result.catalog).toMatchObject({ found: true, copiesAvailable: 2 });
  });

  it("skips checkBibliocommonsAvailability when isbn is missing", async () => {
    vi.mocked(prisma.item.findUnique).mockResolvedValue({
      title: "Dune",
      isbn: null,
    } as never);
    vi.mocked(prisma.appSetting.findMany).mockResolvedValue([
      { key: "catalog.bibliocommons.subdomain", value: "seattle" } as never,
    ]);

    const result = await loader(makeArgs("item-1"));

    expect(vi.mocked(checkBibliocommonsAvailability)).not.toHaveBeenCalled();
    expect(result.catalog).toBeNull();
  });
});
