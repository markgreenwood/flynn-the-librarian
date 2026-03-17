import type { Route } from "./+types/items.$id.tags";
import { prisma } from "~/lib/db/prisma.server";

export async function action({ request, params }: Route.ActionArgs) {
  const { id: itemId } = params;
  const formData = await request.formData();
  const intent = formData.get("intent")?.toString();
  const tagId = formData.get("tagId")?.toString() ?? "";

  if (intent === "add-tag") {
    await prisma.itemTag.create({ data: { itemId, tagId } });
    return { ok: true };
  }

  if (intent === "remove-tag") {
    await prisma.itemTag.delete({ where: { itemId_tagId: { itemId, tagId } } });
    return { ok: true };
  }

  return { ok: false };
}
