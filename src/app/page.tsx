import { redirect } from "next/navigation";

/**
 * La racine redirige vers la version française localisée (canonique).
 * Le proxy effectue déjà cette redirection pour les autres chemins.
 */
export default function RootPage() {
  redirect("/fr");
}
