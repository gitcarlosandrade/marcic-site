// Funções puras de conteúdo, testáveis sem o Astro.
import { LANGS, type Lang } from "../i18n/lang.ts";

/** Entrada mínima que a verificação de publicação precisa conhecer. */
export interface StatusEntry { id: string; status: "approved" | "draft" }

/** Lista os identificadores em rascunho: a publicação só segue se esta lista estiver vazia. */
export function draftIds(entries: StatusEntry[]): string[] {
  return entries.filter((e) => e.status === "draft").map((e) => e.id).sort();
}

/** Caminhos de chaves (a.b.c) de um objeto de conteúdo; vetores expandem por índice (a.0.b). */
export function keyPaths(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object") return [prefix];
  const entries: [string, unknown][] = Array.isArray(value)
    ? value.map((v, i): [string, unknown] => [String(i), v])
    : Object.entries(value as Record<string, unknown>);
  if (entries.length === 0) return [prefix];
  return entries.flatMap(([k, v]) => keyPaths(v, prefix ? `${prefix}.${k}` : k));
}

/** Compara as chaves dos três idiomas; devolve o que falta em cada um em relação à união (AC-002). */
export function parityGaps(byLang: Record<Lang, unknown>): Partial<Record<Lang, string[]>> {
  const sets = LANGS.map((l) => [l, new Set(keyPaths(byLang[l]))] as const);
  const all = new Set(sets.flatMap(([, s]) => [...s]));
  const gaps: Partial<Record<Lang, string[]>> = {};
  for (const [l, s] of sets) {
    const missing = [...all].filter((k) => !s.has(k)).sort();
    if (missing.length > 0) gaps[l] = missing;
  }
  return gaps;
}

/** Garante que a entrada existe; uma página sem texto num idioma deve quebrar o build, não renderizar vazia. */
export function requireEntry<T>(entry: T | undefined, id: string): T {
  if (entry === undefined) throw new Error(`Conteúdo ausente: "${id}". Os três idiomas são obrigatórios.`);
  return entry;
}

/** Identificador da entrada: o carregador `glob` do Astro normaliza para minúsculas ("pt-br/home"). */
export function contentId(lang: Lang, slug: string): string {
  return `${lang.toLowerCase()}/${slug}`;
}
