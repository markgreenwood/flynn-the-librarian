import type { Route } from "./+types/items.$id";
import { prisma } from "~/lib/db/prisma.server";

export async function action({ request, params }: Route.ActionArgs) {
  const { id } = params;
  const formData = await request.formData();
  const intent = formData.get("intent")?.toString();

  if (intent === "update-status") {
    const status = formData.get("status")?.toString() ?? "";
    const completionDate = status === "completed" ? new Date().toISOString().slice(0, 10) : null;
    await prisma.item.update({
      where: { id },
      data: { status, completionDate },
    });
    return { ok: true };
  }

  if (intent === "update-completion-date") {
    const completionDate = formData.get("completionDate")?.toString() || null;
    await prisma.item.update({
      where: { id },
      data: { completionDate },
    });
    return { ok: true };
  }

  if (intent === "update-priority") {
    const priority = formData.get("priority")?.toString() ?? "";
    await prisma.item.update({ where: { id }, data: { priority } });
    return { ok: true };
  }

  if (intent === "toggle-kindle") {
    const ownedOnKindle = formData.get("ownedOnKindle") === "true";
    await prisma.item.update({ where: { id }, data: { ownedOnKindle } });
    return { ok: true };
  }

  if (intent === "update-isbn") {
    const isbn = formData.get("isbn")?.toString().trim() || null;
    await prisma.item.update({ where: { id }, data: { isbn } });
    return { ok: true };
  }

  return { ok: false };
}
