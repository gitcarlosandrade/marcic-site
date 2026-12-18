// CSP de cada página, gerada por site (ADR-0010). Sem medição configurada: exatamente a CSP só do próprio domínio.
// Com medição: soma só as origens do Google necessárias ao GA4. Nunca `unsafe-*`, `*` nem `data:` em script.
export const GOOGLE_SCRIPT_HOSTS = ["https://www.googletagmanager.com"] as const;
export const GOOGLE_IMG_HOSTS = ["https://www.googletagmanager.com", "https://*.google-analytics.com"] as const;
export const GOOGLE_CONNECT_HOSTS = ["https://www.googletagmanager.com", "https://*.google-analytics.com"] as const;

export interface CspOptions { measurement: boolean; leadOrigin?: string }

export function buildCsp({ measurement, leadOrigin }: CspOptions): string {
  const connectHosts = [
    "'self'",
    ...(measurement ? GOOGLE_CONNECT_HOSTS : []),
    ...(leadOrigin ? [leadOrigin] : []),
  ];
  const directives: [string, string[]][] = [
    ["default-src", ["'self'"]],
    ["script-src", ["'self'", ...(measurement ? GOOGLE_SCRIPT_HOSTS : [])]],
    ["style-src", ["'self'"]],
    ["img-src", ["'self'", ...(measurement ? GOOGLE_IMG_HOSTS : [])]],
    // Declarar `connect-src` apaga a herança de `default-src`: o 'self' precisa voltar aqui.
    ...(measurement || leadOrigin ? ([["connect-src", connectHosts]] as [string, string[]][]) : []),
    ["font-src", ["'self'"]],
    ["base-uri", ["'none'"]],
    ["form-action", leadOrigin ? [leadOrigin] : ["'none'"]],
  ];
  return directives.map(([name, values]) => `${name} ${values.join(" ")}`).join("; ");
}
