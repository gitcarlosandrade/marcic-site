// Lógica do rodapé separada da marcação, para testar sem renderizar (AC-011, AC-012, AC-013).
import type { SiteConfig } from "../config.ts";

export interface FooterModel {
  legal: string;
  studioOf: { name: string; href: string } | undefined;
  /** Texto "Razão social · CNPJ x" só com os dados que existem; `undefined` se não houver nenhum. */
  registry: string | undefined;
  social: { label: string; url: string }[];
}

export function footerModel(site: SiteConfig): FooterModel {
  const parts: string[] = [];
  const razao = site.razaoSocial?.trim();
  const cnpj = site.cnpj?.trim();
  if (razao) parts.push(razao);
  if (cnpj) parts.push(`CNPJ ${cnpj}`);
  return {
    legal: `© ${site.copyrightYear} ${site.legalOwner}`,
    studioOf: site.studioOf,
    registry: parts.length > 0 ? parts.join(" · ") : undefined,
    social: (site.social ?? []).filter((s) => s.url.trim() !== ""),
  };
}
