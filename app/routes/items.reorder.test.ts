import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("~/lib/db/prisma.server", () => ({
  prisma: {
    item: { update: vi.fn() },
    tagItemOrder: { upsert: vi.fn() },
    $transaction: vi.fn(),
  },
}));

import { action } from "./items.reorder";
import { prisma } from "~/lib/db/prisma.server";

function makeRequest(data: Record<string, string>) {
  const formData = new FormData();
  Object.entries(data).forEach(([k, v]) => formData.append(k, v));
  return new Request("http://localhost/items/reorder", {
    method: "POST",
    body: formData,
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(prisma.$transaction).mockImplementation((ops: unknown) =>
    Promise.all(ops as unknown as Promise<unknown>[]),
  );
  vi.mocked(prisma.item.update).mockResolvedValue({} as never);
  vi.mocked(prisma.tagItemOrder.upsert).mockResolvedValue({} as never);
});

describe("items.reorder action", () => {
  it("returns ok: false for empty orderedIds", async () => {
    const result = await action({
      request: makeRequest({ orderedIds: "[]" }),
      params: {},
    } as Parameters<typeof action>[0]);
    expect(result).toEqual({ ok: false });
  });

  it("wraps global updates in a transaction", async () => {
    const orderedIds = ["id1", "id2", "id3"];
    await action({
      request: makeRequest({ orderedIds: JSON.stringify(orderedIds) }),
      params: {},
    } as Parameters<typeof action>[0]);
    expect(vi.mocked(prisma.$transaction)).toHaveBeenCalledOnce();
  });

  it("updates globalPosition for each item in order", async () => {
    const orderedIds = ["id1", "id2", "id3"];
    await action({
      request: makeRequest({ orderedIds: JSON.stringify(orderedIds) }),
      params: {},
    } as Parameters<typeof action>[0]);

    expect(vi.mocked(prisma.item.update)).toHaveBeenCalledTimes(3);
    expect(vi.mocked(prisma.item.update)).toHaveBeenCalledWith({
      where: { id: "id1" },
      data: { globalPosition: 0 },
    });
    expect(vi.mocked(prisma.item.update)).toHaveBeenCalledWith({
      where: { id: "id2" },
      data: { globalPosition: 1 },
    });
    expect(vi.mocked(prisma.item.update)).toHaveBeenCalledWith({
      where: { id: "id3" },
      data: { globalPosition: 2 },
    });
  });

  it("returns ok: true after a successful global reorder", async () => {
    const result = await action({
      request: makeRequest({ orderedIds: JSON.stringify(["id1", "id2"]) }),
      params: {},
    } as Parameters<typeof action>[0]);
    expect(result).toEqual({ ok: true });
  });

  it("upserts TagItemOrder positions when tagId is provided", async () => {
    const orderedIds = ["id1", "id2"];
    await action({
      request: makeRequest({ orderedIds: JSON.stringify(orderedIds), tagId: "tag1" }),
      params: {},
    } as Parameters<typeof action>[0]);

    expect(vi.mocked(prisma.tagItemOrder.upsert)).toHaveBeenCalledTimes(2);
    expect(vi.mocked(prisma.tagItemOrder.upsert)).toHaveBeenCalledWith({
      where: { tagId_itemId: { tagId: "tag1", itemId: "id1" } },
      update: { position: 0 },
      create: { tagId: "tag1", itemId: "id1", position: 0 },
    });
    expect(vi.mocked(prisma.tagItemOrder.upsert)).toHaveBeenCalledWith({
      where: { tagId_itemId: { tagId: "tag1", itemId: "id2" } },
      update: { position: 1 },
      create: { tagId: "tag1", itemId: "id2", position: 1 },
    });
  });

  it("does not call item.update when tagId is provided", async () => {
    await action({
      request: makeRequest({
        orderedIds: JSON.stringify(["id1", "id2"]),
        tagId: "tag1",
      }),
      params: {},
    } as Parameters<typeof action>[0]);
    expect(vi.mocked(prisma.item.update)).not.toHaveBeenCalled();
  });

  it("returns ok: true after a successful tag reorder", async () => {
    const result = await action({
      request: makeRequest({
        orderedIds: JSON.stringify(["id1", "id2"]),
        tagId: "tag1",
      }),
      params: {},
    } as Parameters<typeof action>[0]);
    expect(result).toEqual({ ok: true });
  });
});
