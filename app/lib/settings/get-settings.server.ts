import { prisma } from "~/lib/db/prisma.server";
import type { SettingKey } from "./keys";

export async function getSettings(): Promise<Record<SettingKey, string>> {
  const rows = await prisma.appSetting.findMany();
  return Object.fromEntries(rows.map((r) => [r.key, r.value])) as Record<SettingKey, string>;
}
