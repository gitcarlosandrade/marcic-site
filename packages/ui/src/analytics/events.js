// Lista fechada de eventos de medição (FR-078, ADR-0009): nome e parâmetros permitidos.
// Tudo o que não está aqui é descartado antes de chegar ao Google. Os valores só podem ser "identificadores":
// letras, números, ponto, hífen e sublinhado, até 40 caracteres. Assim nem um e-mail (tem "@") nem um texto
// digitado (tem espaço) conseguem passar como parâmetro.
export const EVENTS = Object.freeze({
  contact_click: ["service", "channel", "placement"],
  diagnostic_start: ["service", "stage"],
  diagnostic_submit: ["service", "stage", "mode"],
  service_select: ["service", "placement"],
  brand_link_click: ["target"],
  store_click: ["store", "placement"],
  download_page_view: [],
  press_kit_download: ["file"],
  language_switch: ["to"],
  video_start: ["video"],
});

const VALUE = /^[a-z0-9][a-z0-9._-]{0,39}$/i;

/** @returns {{ name: string, params: Record<string, string> } | null} */
export function sanitizeEvent(name, params) {
  if (typeof name !== "string" || !Object.prototype.hasOwnProperty.call(EVENTS, name)) return null;
  const allowed = EVENTS[name];
  const clean = {};
  for (const key of allowed) {
    const value = params ? params[key] : undefined;
    if (typeof value === "string" && VALUE.test(value)) clean[key] = value;
  }
  return { name, params: clean };
}
