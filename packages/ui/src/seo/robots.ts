// robots.txt por modo de publicação (ADR-0012). Em avaliação NÃO se bloqueia nada: bloquear esconderia o `noindex`
// do robô, e a página ainda poderia aparecer no Google só com o endereço. A linha de sitemap só entra em produção.
export function robotsTxt(mode: string, origin: string): string {
  const lines = ["User-agent: *", "Allow: /"];
  if (mode !== "evaluation") lines.push("", `Sitemap: ${origin}/sitemap-index.xml`);
  return `${lines.join("\n")}\n`;
}
