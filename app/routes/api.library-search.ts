import type { Route } from "./+types/api.library-search";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const q = url.searchParams.get("q") ?? "";
  if (!q.trim()) return { libraries: [] };

  try {
    const resp = await fetch(
      `https://thunder.api.overdrive.com/v2/libraries?q=${encodeURIComponent(q)}&limit=10`,
    );
    if (!resp.ok) return { libraries: [] };
    const data = (await resp.json()) as { items?: { name: string; collectionToken: string }[] };
    return { libraries: data.items ?? [] };
  } catch {
    return { libraries: [] };
  }
}
