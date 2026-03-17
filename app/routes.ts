import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("/api/book-search", "routes/api.book-search.ts"),
  route("/items/:id", "routes/items.$id.ts"),
] satisfies RouteConfig;
