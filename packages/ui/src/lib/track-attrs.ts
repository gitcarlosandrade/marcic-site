// Atributos `data-track-*` lidos por analytics/track.js (FR-078). Os nomes e os parâmetros permitidos estão em
// analytics/events.js; aqui só se montam os atributos, para a marcação não repetir o formato.
export function trackAttrs(event: string, params: Record<string, string | undefined> = {}): Record<string, string> {
  const attrs: Record<string, string> = { "data-track": event };
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) attrs[`data-track-${key.toLowerCase()}`] = value;
  }
  return attrs;
}
