// Escolha do identificador de medição (FR-100, ADR-0009): uma propriedade para o modo de avaliação e outra
// para produção, em shared/measurement.json. Sem identificador configurado, nada de medição entra no site.
export const MEASUREMENT_ID = /^G-[A-Z0-9]{6,12}$/;

export interface MeasurementConfig { evaluation: string; production: string }

/** Identificador da propriedade a usar, ou `undefined` (vazio = medição desligada). Formato inválido derruba o build. */
export function measurementIdFor(config: MeasurementConfig, mode: string): string | undefined {
  const id = (mode === "evaluation" ? config.evaluation : config.production).trim();
  if (id === "") return undefined;
  if (!MEASUREMENT_ID.test(id)) throw new Error(`shared/measurement.json: "${id}" não é um identificador G-… válido.`);
  return id;
}

/**
 * Para espalhar em `SiteConfig`: só inclui a chave quando há identificador (`exactOptionalPropertyTypes`).
 * `override` (variável MARCIC_MEASUREMENT_ID) existe só para `npm run verify:browser` montar um build de teste
 * em outra pasta; o fluxo de publicação não a define.
 */
export function measurementOf(config: MeasurementConfig, mode: string, override?: string): { measurementId?: string } {
  const id = override !== undefined && override !== "" ? override : measurementIdFor(config, mode);
  if (id !== undefined && !MEASUREMENT_ID.test(id)) throw new Error(`"${id}" não é um identificador G-… válido.`);
  return id === undefined ? {} : { measurementId: id };
}
