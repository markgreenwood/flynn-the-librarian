import type { Route } from "./+types/api.goodreads-import";
import { prisma } from "~/lib/db/prisma.server";
import { parseGoodreadsCSV } from "~/lib/goodreads/goodreads-csv-parser";

export async function action({ request }: Route.ActionArgs) {
  try {
    const formData = await request.formData();
    const file = formData.get("csv");
    if (!(file instanceof File) || file.size === 0) {
      return { error: "No file provided" };
    }
    const csvText = await file.text();

    const { rows } = parseGoodreadsCSV(csvText);
    if (rows.length === 0) {
      return { error: "CSV contained no valid rows" };
    }

    const normalize = (s: string) => s.toLowerCase().trim().replace(/\s+/g, " ");
    const existing = await prisma.item.findMany({ select: { title: true, author: true } });
    const existingKeys = new Set(
      existing.map((i) => `${normalize(i.title)}|||${normalize(i.author)}`),
    );
    const newRows = rows.filter(
      (r) => !existingKeys.has(`${normalize(r.title)}|||${normalize(r.author)}`),
    );
    const skipped = rows.length - newRows.length;

    const allTagNames = [...new Set(newRows.flatMap((r) => r.tags))];
    const tagRecords = await Promise.all(
      allTagNames.map((name) =>
        prisma.tag.upsert({ where: { name }, update: {}, create: { name } }),
      ),
    );
    const tagByName = new Map(tagRecords.map((t) => [t.name, t]));

    const maxItem = await prisma.item.findFirst({
      orderBy: { globalPosition: "desc" },
      select: { globalPosition: true },
    });
    const nextPosition = (maxItem?.globalPosition ?? -1) + 1;

    await prisma.$transaction(async (tx) => {
      for (let i = 0; i < newRows.length; i++) {
        const row = newRows[i];
        const item = await tx.item.create({
          data: {
            title: row.title,
            author: row.author,
            coverUrl: row.coverUrl,
            isbn: row.isbn,
            status: row.status,
            completionDate: row.completionDate,
            globalPosition: nextPosition + i,
          },
        });
        for (const tagName of row.tags) {
          const tag = tagByName.get(tagName);
          if (tag) await tx.itemTag.create({ data: { itemId: item.id, tagId: tag.id } });
        }
      }
    });

    return { imported: newRows.length, skipped };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return { error: "Import failed: " + message };
  }
}
