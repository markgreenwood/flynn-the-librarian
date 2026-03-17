import type { Route } from "./+types/items.reorder";
import { prisma } from "~/lib/db/prisma.server";

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const orderedIds = JSON.parse(formData.get("orderedIds")?.toString() ?? "[]") as string[];
  const tagId = formData.get("tagId")?.toString() || null;

  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    return { ok: false };
  }

  if (tagId) {
    await prisma.$transaction(
      orderedIds.map((itemId, index) =>
        prisma.tagItemOrder.upsert({
          where: { tagId_itemId: { tagId, itemId } },
          update: { position: index },
          create: { tagId, itemId, position: index },
        }),
      ),
    );
  } else {
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.item.update({
          where: { id },
          data: { globalPosition: index },
        }),
      ),
    );
  }

  return { ok: true };
}
