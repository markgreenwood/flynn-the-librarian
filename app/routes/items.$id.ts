import type { Route } from "./+types/items.$id";
import { prisma } from "~/lib/db/prisma.server";
import { z } from "zod";

const UpdateStatusSchema = z.object({ status: z.string().min(1) });
const UpdateCompletionDateSchema = z.object({ completionDate: z.string().optional() });
const UpdatePrioritySchema = z.object({ priority: z.string().min(1) });
const ToggleKindleSchema = z.object({ ownedOnKindle: z.string().optional() });
const UpdateIsbnSchema = z.object({ isbn: z.string().optional() });

export async function loader({ params }: Route.LoaderArgs) {
  const item = await prisma.item.findUnique({ where: { id: params.id } });
  if (!item) throw new Response("Not found", { status: 404 });
  return { item };
}

export async function action({ request, params }: Route.ActionArgs) {
  const { id } = params;
  const formData = await request.formData();
  const intent = formData.get("intent")?.toString();
  const data = Object.fromEntries(formData);

  if (intent === "update-status") {
    const parsed = UpdateStatusSchema.safeParse(data);
    if (!parsed.success) return { ok: false, error: "Invalid input" };
    const { status } = parsed.data;
    const completionDate = status === "completed" ? new Date().toISOString().slice(0, 10) : null;
    try {
      await prisma.item.update({ where: { id }, data: { status, completionDate } });
      return { ok: true };
    } catch {
      return { ok: false, error: "Failed to update status" };
    }
  }

  if (intent === "update-completion-date") {
    const parsed = UpdateCompletionDateSchema.safeParse(data);
    if (!parsed.success) return { ok: false, error: "Invalid input" };
    const completionDate = parsed.data.completionDate || null;
    try {
      await prisma.item.update({ where: { id }, data: { completionDate } });
      return { ok: true };
    } catch {
      return { ok: false, error: "Failed to update completion date" };
    }
  }

  if (intent === "update-priority") {
    const parsed = UpdatePrioritySchema.safeParse(data);
    if (!parsed.success) return { ok: false, error: "Invalid input" };
    try {
      await prisma.item.update({ where: { id }, data: { priority: parsed.data.priority } });
      return { ok: true };
    } catch {
      return { ok: false, error: "Failed to update priority" };
    }
  }

  if (intent === "toggle-kindle") {
    const parsed = ToggleKindleSchema.safeParse(data);
    if (!parsed.success) return { ok: false, error: "Invalid input" };
    const ownedOnKindle = parsed.data.ownedOnKindle === "true";
    try {
      await prisma.item.update({ where: { id }, data: { ownedOnKindle } });
      return { ok: true };
    } catch {
      return { ok: false, error: "Failed to update Kindle status" };
    }
  }

  if (intent === "update-isbn") {
    const parsed = UpdateIsbnSchema.safeParse(data);
    if (!parsed.success) return { ok: false, error: "Invalid input" };
    const isbn = parsed.data.isbn?.trim() || null;
    try {
      await prisma.item.update({ where: { id }, data: { isbn } });
      return { ok: true };
    } catch {
      return { ok: false, error: "Failed to update ISBN" };
    }
  }

  return { ok: false };
}
