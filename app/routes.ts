import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("/settings", "routes/settings.tsx"),
  route("/api/book-search", "routes/api.book-search.ts"),
  route("/api/goodreads-import", "routes/api.goodreads-import.ts"),
  route("/api/library-search", "routes/api.library-search.ts"),
  route("/api/availability", "routes/api.availability.ts"),
  route("/items/:id", "routes/items.$id.ts"),
  route("/items/:id/tags", "routes/items.$id.tags.ts"),
  route("/items/reorder", "routes/items.reorder.ts"),
  route("/tags", "routes/tags.ts"),
] satisfies RouteConfig;
