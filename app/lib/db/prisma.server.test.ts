// @vitest-environment node
import { execSync } from "child_process";
import path from "path";
import { beforeAll, afterAll, beforeEach, describe, it, expect } from "vitest";
import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const TEST_DB_PATH = path.resolve(process.cwd(), "prisma/test.db");
const TEST_DB_URL = `file:${TEST_DB_PATH}`;

let prisma: PrismaClient;

beforeAll(() => {
  execSync("npx prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: TEST_DB_URL },
    stdio: "pipe",
  });
  const adapter = new PrismaLibSql({ url: TEST_DB_URL });
  prisma = new PrismaClient({ adapter });
});

afterAll(async () => {
  await prisma.$disconnect();
  const { unlink } = await import("fs/promises");
  await unlink(TEST_DB_PATH).catch(() => undefined);
});

beforeEach(async () => {
  await prisma.tagItemOrder.deleteMany();
  await prisma.itemTag.deleteMany();
  await prisma.item.deleteMany();
  await prisma.tag.deleteMany();
});

describe("Item CRUD", () => {
  it("creates and reads an item", async () => {
    const item = await prisma.item.create({
      data: { title: "Dune", author: "Frank Herbert" },
    });

    expect(item.id).toBeTruthy();
    expect(item.title).toBe("Dune");
    expect(item.author).toBe("Frank Herbert");
    expect(item.status).toBe("to_read");
    expect(item.priority).toBe("medium");

    const found = await prisma.item.findUnique({ where: { id: item.id } });
    expect(found).not.toBeNull();
    expect(found!.title).toBe("Dune");
  });

  it("updates an item", async () => {
    const item = await prisma.item.create({
      data: { title: "Foundation", author: "Isaac Asimov" },
    });

    const updated = await prisma.item.update({
      where: { id: item.id },
      data: { status: "reading", priority: "high" },
    });

    expect(updated.status).toBe("reading");
    expect(updated.priority).toBe("high");
  });

  it("deletes an item", async () => {
    const item = await prisma.item.create({
      data: { title: "1984", author: "George Orwell" },
    });

    await prisma.item.delete({ where: { id: item.id } });

    const found = await prisma.item.findUnique({ where: { id: item.id } });
    expect(found).toBeNull();
  });
});

describe("Tag CRUD", () => {
  it("creates a tag", async () => {
    const tag = await prisma.tag.create({ data: { name: "sci-fi" } });
    expect(tag.id).toBeTruthy();
    expect(tag.name).toBe("sci-fi");
  });

  it("assigns a tag to an item and removes it", async () => {
    const item = await prisma.item.create({
      data: { title: "Neuromancer", author: "William Gibson" },
    });
    const tag = await prisma.tag.create({ data: { name: "cyberpunk" } });

    await prisma.itemTag.create({
      data: { itemId: item.id, tagId: tag.id },
    });

    const itemWithTags = await prisma.item.findUnique({
      where: { id: item.id },
      include: { tags: { include: { tag: true } } },
    });
    expect(itemWithTags!.tags).toHaveLength(1);
    expect(itemWithTags!.tags[0].tag.name).toBe("cyberpunk");

    await prisma.itemTag.delete({
      where: { itemId_tagId: { itemId: item.id, tagId: tag.id } },
    });

    const itemAfterRemoval = await prisma.item.findUnique({
      where: { id: item.id },
      include: { tags: true },
    });
    expect(itemAfterRemoval!.tags).toHaveLength(0);
  });

  it("cascades delete of item to itemTag rows", async () => {
    const item = await prisma.item.create({
      data: { title: "Snow Crash", author: "Neal Stephenson" },
    });
    const tag = await prisma.tag.create({ data: { name: "dystopia" } });
    await prisma.itemTag.create({ data: { itemId: item.id, tagId: tag.id } });

    await prisma.item.delete({ where: { id: item.id } });

    const orphans = await prisma.itemTag.findMany({
      where: { itemId: item.id },
    });
    expect(orphans).toHaveLength(0);
  });
});
