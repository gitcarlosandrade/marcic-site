// Rotas das páginas de conteúdo: o nome do arquivo YAML (igual nos três idiomas) é o fim do endereço.
import { getCollection } from "astro:content";

/** Nomes (slugs) de uma coleção, lidos dos arquivos em português; a verificação de paridade garante en e es. */
export async function slugsOf(collection: "services" | "cases"): Promise<string[]> {
  const entries = await getCollection(collection);
  return entries.filter((e) => e.id.startsWith("pt-br/")).map((e) => e.id.slice("pt-br/".length)).sort();
}
