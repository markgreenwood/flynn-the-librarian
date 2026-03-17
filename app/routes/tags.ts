import type { Route } from "./+types/tags";
import { prisma } from "~/lib/db/prisma.server";

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent")?.toString();

  if (intent === "create-tag") {
    const name = formData.get("name")?.toString().trim() ?? "";
    if (!name) return { ok: false, error: "Name is required" };
    await prisma.tag.create({ data: { name } });
    return { ok: true };
  }

  if (intent === "delete-tag") {
    const tagId = formData.get("tagId")?.toString() ?? "";
    await prisma.tag.delete({ where: { id: tagId } });
    return { ok: true };
  }

  if (intent === "rename-tag") {
    const tagId = formData.get("tagId")?.toString() ?? "";
    const name = formData.get("name")?.toString().trim() ?? "";
    if (!name) return { ok: false, error: "Name is required" };
    await prisma.tag.update({ where: { id: tagId }, data: { name } });
    return { ok: true };
  }

  return { ok: false };
}
