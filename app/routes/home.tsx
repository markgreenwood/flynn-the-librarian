import type { Route } from "./+types/home";
import { Welcome } from "~/welcome/welcome";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Flynn the Librarian" },
    { name: "description", content: "Flynn welcomes you!" },
  ];
}

export default function Home() {
  return <Welcome />;
}
