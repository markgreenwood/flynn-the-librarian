import { useLoaderData } from "react-router";
import type { Route } from "./+types/home";
import { prisma } from "~/lib/db/prisma.server";
import { ReadingList } from "~/components/ReadingList";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Flynn the Librarian" },
    { name: "description", content: "Your personal reading list manager." },
  ];
}

export async function loader() {
  const items = await prisma.item.findMany({
    orderBy: { globalPosition: "asc" },
  });
  return { items };
}

export default function Home() {
  const { items } = useLoaderData<typeof loader>();
  return <ReadingList items={items} />;
}
