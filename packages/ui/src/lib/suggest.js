// Lógica da sugestão de idioma (FR-005), pura para testar fora do navegador.
export const STORAGE_KEY = "marcic-lang";
const OFFERED = ["en", "es"];

/**
 * Qual idioma sugerir, ou null.
 * - Só na versão em português e só sem escolha anterior (a escolha explícita prevalece, AC-007).
 * - Vale a primeira preferência do navegador entre pt, en e es; se for português, não há o que sugerir.
 * - Sem lista de idiomas (robôs, AC-008) não há sugestão.
 * @param {readonly string[] | undefined} languages `navigator.languages`
 * @param {string} current idioma da página (`document.documentElement.lang`)
 * @param {string | null} stored escolha guardada, se houver
 * @returns {"en" | "es" | null}
 */
export function suggestFor(languages, current, stored) {
  if (stored || current !== "pt-BR" || !languages) return null;
  for (const tag of languages) {
    const primary = String(tag).toLowerCase().split("-")[0];
    if (primary === "pt") return null;
    if (OFFERED.includes(primary)) return /** @type {"en" | "es"} */ (primary);
  }
  return null;
}
