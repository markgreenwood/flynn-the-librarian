import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("~/lib/db/prisma.server", () => ({
  prisma: {
    item: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
    },
    tag: { findMany: vi.fn() },
  },
}));

import { loader, action } from "./home";
import { prisma } from "~/lib/db/prisma.server";

const mockItem = {
  id: "1",
  title: "Dune",
  author: "Frank Herbert",
  status: "to_read",
  priority: "medium",
  completionDate: null,
  ownedOnKindle: false,
  isbn: null,
  globalPosition: 0,
  description: null,
  coverUrl: null,
  tags: [{ tag: { id: "t1", name: "sci-fi" } }],
  tagOrders: [],
};

const mockTag = { id: "t1", name: "sci-fi" };

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(prisma.item.findMany).mockResolvedValue([]);
  vi.mocked(prisma.tag.findMany).mockResolvedValue([]);
});

function makeLoaderArgs(search = "") {
  return {
    request: new Request(`http://localhost/${search}`),
    params: {},
    context: {},
  } as Parameters<typeof loader>[0];
}

describe("home loader", () => {
  it("returns items and tags", async () => {
    vi.mocked(prisma.item.findMany).mockResolvedValue([mockItem] as never);
    vi.mocked(prisma.tag.findMany).mockResolvedValue([mockTag] as never);

    const result = await loader(makeLoaderArgs());

    expect(result.tags).toEqual([mockTag]);
    expect(result.items).toHaveLength(1);
    expect(result.items[0].title).toBe("Dune");
    expect(result.items[0].tags).toEqual([{ id: "t1", name: "sci-fi" }]);
  });

  it("returns empty lists when there are no items or tags", async () => {
    const result = await loader(makeLoaderArgs());
    expect(result).toEqual({ items: [], tags: [] });
  });

  it("passes status filter to prisma query", async () => {
    await loader(makeLoaderArgs("?status=reading"));
    expect(vi.mocked(prisma.item.findMany)).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ status: "reading" }) }),
    );
  });

  it("passes tagId filter to prisma query", async () => {
    await loader(makeLoaderArgs("?tagId=tag-1"));
    expect(vi.mocked(prisma.item.findMany)).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ tags: { some: { tagId: "tag-1" } } }),
      }),
    );
  });
});

describe("home action", () => {
  function makeRequest(data: Record<string, string>) {
    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => formData.append(k, v));
    return new Request("http://localhost/", { method: "POST", body: formData });
  }

  it("returns validation errors when title and author are missing", async () => {
    const result = await action({
      request: makeRequest({}),
      params: {},
      context: {},
    } as Parameters<typeof action>[0]);
    expect(result).toMatchObject({
      errors: { title: expect.any(String), author: expect.any(String) },
    });
  });

  it("returns a title error when author is provided but title is missing", async () => {
    const result = await action({
      request: makeRequest({ author: "Frank Herbert" }),
      params: {},
      context: {},
    } as Parameters<typeof action>[0]);
    expect(result).toMatchObject({ errors: { title: expect.any(String) } });
  });

  it("creates the item and redirects on success", async () => {
    vi.mocked(prisma.item.findFirst).mockResolvedValue(null);
    vi.mocked(prisma.item.create).mockResolvedValue({} as never);

    const result = await action({
      request: makeRequest({ title: "Dune", author: "Frank Herbert" }),
      params: {},
      context: {},
    } as Parameters<typeof action>[0]);

    expect(result).toBeInstanceOf(Response);
    expect((result as Response).status).toBe(302);
    expect(vi.mocked(prisma.item.create)).toHaveBeenCalledOnce();
  });
});
