import type { Route } from "./+types/tags";
import { prisma } from "~/lib/db/prisma.server";
import { z } from "zod";

const CreateTagSchema = z.object({ name: z.string().min(1) });
const DeleteTagSchema = z.object({ tagId: z.string().min(1) });
const RenameTagSchema = z.object({ tagId: z.string().min(1), name: z.string().min(1) });

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent")?.toString();
  const data = Object.fromEntries(formData);

  if (intent === "create-tag") {
    const parsed = CreateTagSchema.safeParse(data);
    if (!parsed.success) return { ok: false, error: "Name is required" };
    try {
      await prisma.tag.create({ data: { name: parsed.data.name } });
      return { ok: true };
    } catch {
      return { ok: false, error: "Failed to create tag" };
    }
  }

  if (intent === "delete-tag") {
    const parsed = DeleteTagSchema.safeParse(data);
    if (!parsed.success) return { ok: false, error: "Invalid input" };
    try {
      await prisma.tag.delete({ where: { id: parsed.data.tagId } });
      return { ok: true };
    } catch {
      return { ok: false, error: "Failed to delete tag" };
    }
  }

  if (intent === "rename-tag") {
    const parsed = RenameTagSchema.safeParse(data);
    if (!parsed.success) return { ok: false, error: "Name is required" };
    try {
      await prisma.tag.update({
        where: { id: parsed.data.tagId },
        data: { name: parsed.data.name },
      });
      return { ok: true };
    } catch {
      return { ok: false, error: "Failed to rename tag" };
    }
  }

  return { ok: false };
}
