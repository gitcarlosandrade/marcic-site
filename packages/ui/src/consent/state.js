// Escolha de consentimento (ADR-0011): puro, sem acesso ao navegador além do `storage` recebido.
// Guardada em localStorage, por site, na chave `marcic-consent` como { v, c, t }:
//   v = versão do texto da faixa, c = "granted" | "denied", t = instante da escolha (ms desde 1970).
// Escolha ausente, inválida, de outra versão do texto ou com mais de 12 meses vale como "sem escolha" (null).
export const CONSENT_KEY = "marcic-consent";
export const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;
const FUTURE_SLACK_MS = 24 * 60 * 60 * 1000;

/** @returns {"granted" | "denied" | null} */
export function parseChoice(raw, version, now) {
  if (typeof raw !== "string") return null;
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof value !== "object" || value === null) return null;
  const { v, c, t } = value;
  if (v !== version) return null;
  if (c !== "granted" && c !== "denied") return null;
  if (typeof t !== "number" || !Number.isFinite(t)) return null;
  if (t > now + FUTURE_SLACK_MS) return null;
  if (now - t > MAX_AGE_MS) return null;
  return c;
}

/** `storage` indisponível ou que lança erro (modo privado, política do navegador) = sem escolha = negado. */
export function readChoice(storage, version, now) {
  try {
    if (!storage) return null;
    return parseChoice(storage.getItem(CONSENT_KEY), version, now);
  } catch {
    return null;
  }
}

/** @returns {boolean} false se não foi possível gravar (a escolha vale só nesta página). */
export function writeChoice(storage, choice, version, now) {
  if (choice !== "granted" && choice !== "denied") return false;
  try {
    if (!storage) return false;
    storage.setItem(CONSENT_KEY, JSON.stringify({ v: version, c: choice, t: now }));
    return true;
  } catch {
    return false;
  }
}
