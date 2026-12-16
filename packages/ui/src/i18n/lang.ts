// Idiomas, caminhos localizados e retorno ao pt-BR (ADR-0005).
export const LANGS = ["pt-BR", "en", "es"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "pt-BR";

/** Nome de cada idioma escrito no próprio idioma (usado no seletor). */
export const LANG_LABEL: Record<Lang, string> = { "pt-BR": "Português", en: "English", es: "Español" };

/** Prefixo de rota: pt-BR fica na raiz; en e es usam /en e /es. */
const PREFIX: Record<Lang, string> = { "pt-BR": "", en: "/en", es: "/es" };

/**
 * Caminho de `path` no idioma `lang`. `path` começa com "/" e pode ter âncora ("/#contato").
 * Ex.: localizedPath("en", "/#contato") => "/en/#contato".
 */
export function localizedPath(lang: Lang, path: string): string {
  if (!path.startsWith("/")) throw new Error(`O caminho precisa começar com "/": ${path}`);
  return `${PREFIX[lang]}${path}` === "" ? "/" : `${PREFIX[lang]}${path}`;
}

/** Os três endereços da mesma página, para `hreflang` e para o seletor de idioma. */
export function alternatesFor(path: string): Record<Lang, string> {
  return { "pt-BR": localizedPath("pt-BR", path), en: localizedPath("en", path), es: localizedPath("es", path) };
}

/**
 * Escolhe o texto do idioma pedido; se faltar, cai no pt-BR e devolve o idioma real,
 * para a página marcar o trecho com `lang` correto (FR-002, AC-003).
 * Lança erro se nem o pt-BR existir: o português é a base obrigatória.
 */
export function pickWithFallback<T>(values: Partial<Record<Lang, T>>, lang: Lang): { value: T; lang: Lang } {
  const wanted = values[lang];
  if (wanted !== undefined) return { value: wanted, lang };
  const base = values[DEFAULT_LANG];
  if (base === undefined) throw new Error("Falta o texto em pt-BR, que é a base obrigatória.");
  return { value: base, lang: DEFAULT_LANG };
}
