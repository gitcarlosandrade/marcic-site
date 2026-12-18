// Configuração de cada site, lida pelos componentes compartilhados.
import type { Lang } from "./i18n/lang.ts";

export interface NavItem {
  /** Caminho sem prefixo de idioma, com âncora opcional (ex.: "/#contato"). */
  path: string;
  label: Record<Lang, string>;
}

export interface SiteConfig {
  id: "tech" | "games";
  /** Nome da marca como aparece no cabeçalho e no rodapé. */
  name: string;
  /** Origem pública do site, sem barra final (ex.: "https://marcic.tech"). */
  origin: string;
  /** E-mail só para avisos legais, privacidade e suporte; o contato comercial é por WhatsApp. */
  email: string;
  /** WhatsApp em dígitos com DDI e DDD (ex.: "5511974344993"). */
  whatsapp: string;
  nav: NavItem[];
  /** URLs (já com hash, vindas de `?url`) das fontes usadas acima da dobra, pré-carregadas para evitar salto de layout. */
  preloadFonts: string[];
  /** Variante do símbolo em uso (ver packages/ui/src/brand/symbols.mjs). */
  symbol: "a" | "b";
  /** Modo de publicação para avaliação: todas as páginas saem com `noindex` (ver shared/release-mode.json). */
  noindex: boolean;
  /** Identificador GA4 desta publicação; ausente = sem medição, sem faixa e CSP só do próprio domínio (ADR-0010). */
  measurementId?: string;
  /** Mostra a barra fina de progresso de leitura no topo (Tech). */
  scrollProgress?: boolean;
  /** Ano inicial do "©" (fixo, para o build ser determinístico). */
  copyrightYear: number;
  /** Linha legal depois do ano (ex.: "Marcic Tech"). */
  legalOwner: string;
  /** Só a Marcic Games informa de quem é estúdio. */
  studioOf?: { name: string; href: string };
  /** Dados opcionais: só aparecem no rodapé quando preenchidos (FR-009, FR-010). */
  razaoSocial?: string;
  cnpj?: string;
  social?: { label: string; url: string }[];
  /** Melhorias opcionais da Tech (sem afetar a Games). */
  headerCta?: { path: string; label: Record<Lang, string> };
  stickyHeader?: boolean;
  compactLang?: boolean;
  leadEndpoint?: string;
  foundingYear?: string;
  areaServed?: string;
  footerTagline?: Record<Lang, string>;
  footerServices?: { slug: string; label: Record<Lang, string> }[];
  footerCase?: { path: string; label: Record<Lang, string> };
  gamesLink?: { url: string; label: Record<Lang, string> };
}
