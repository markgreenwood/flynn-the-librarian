import type { Route } from "./+types/api.book-search";
import { OpenLibraryBookSearchService } from "~/lib/books/open-library-book-search-service";

const searchService = new OpenLibraryBookSearchService();

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const q = url.searchParams.get("q") ?? "";
  if (!q.trim()) return { results: [] };
  const results = await searchService.search(q);
  return { results };
}
