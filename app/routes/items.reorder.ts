import type { Route } from "./+types/items.reorder";
import { prisma } from "~/lib/db/prisma.server";
import { z } from "zod";

const ReorderSchema = z.object({
  orderedIds: z.string().transform((s) => z.array(z.string()).parse(JSON.parse(s))),
  tagId: z.string().optional(),
});

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const parsed = ReorderSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false };

  const { orderedIds, tagId } = parsed.data;
  if (orderedIds.length === 0) return { ok: false };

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
