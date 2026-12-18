// Dados estruturados (FR-086, ADR-0012): construídos do MESMO conteúdo que a página exibe, para marcação e texto
// nunca divergirem. Regra do código: nenhuma nota nem avaliação (`aggregateRating`, `review`) sem dado real:
// os builders nem aceitam esses campos. Cada função devolve um objeto simples para virar JSON.
import type { SiteConfig } from "../config.ts";
import type { Lang } from "../i18n/lang.ts";

export type JsonLd = Record<string, unknown>;
const CONTEXT = "https://schema.org";

export function organization(site: SiteConfig): JsonLd {
  const sameAs = (site.social ?? []).map((s) => s.url.trim()).filter((u) => u !== "");
  return {
    "@context": CONTEXT,
    "@type": "Organization",
    name: site.name,
    url: `${site.origin}/`,
    logo: `${site.origin}/favicon.svg`,
    email: site.email,
    ...(site.whatsapp ? { telephone: `+${site.whatsapp}` } : {}),
    ...(site.foundingYear ? { foundingDate: site.foundingYear } : {}),
    ...(site.areaServed ? { areaServed: site.areaServed } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function webSite(site: SiteConfig, lang: Lang): JsonLd {
  return { "@context": CONTEXT, "@type": "WebSite", name: site.name, url: `${site.origin}/`, inLanguage: lang };
}

export interface Crumb { name: string; url: string }

export function breadcrumbs(crumbs: Crumb[]): JsonLd {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
  };
}

/** Só perguntas que a página mostra, com a resposta exatamente como aparece. */
export function faqPage(items: { q: string; a: string }[]): JsonLd {
  return {
    "@context": CONTEXT,
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
}

export interface GameInput {
  name: string;
  description: string;
  url: string;
  image: string;
  publisher: SiteConfig;
  /** Endereços das lojas só quando o jogo já está publicado; antes disso, nenhuma oferta é declarada. */
  stores?: { ios: string; android: string };
  languages: Lang[];
}

export function videoGame(g: GameInput): JsonLd {
  const offers = g.stores
    ? [g.stores.ios, g.stores.android].map((url) => ({
        "@type": "Offer",
        price: "0",
        priceCurrency: "BRL",
        availability: "https://schema.org/InStock",
        url,
      }))
    : undefined;
  return {
    "@context": CONTEXT,
    "@type": ["VideoGame", "MobileApplication"],
    name: g.name,
    description: g.description,
    url: g.url,
    image: g.image,
    applicationCategory: "GameApplication",
    operatingSystem: "iOS, Android",
    gamePlatform: ["iOS", "Android"],
    inLanguage: g.languages,
    publisher: { "@type": "Organization", name: g.publisher.name, url: `${g.publisher.origin}/` },
    ...(offers ? { offers } : {}),
  };
}

/** Serviço oferecido pela empresa (só quando há página de serviço correspondente). */
export function serviceJsonLd(s: { name: string; description: string; url: string; serviceType: string; provider: SiteConfig; areaServed?: string }): JsonLd {
  return {
    "@context": CONTEXT,
    "@type": "Service",
    name: s.name,
    description: s.description,
    url: s.url,
    serviceType: s.serviceType,
    provider: { "@type": "Organization", name: s.provider.name, url: `${s.provider.origin}/` },
    ...(s.areaServed ? { areaServed: s.areaServed } : {}),
  };
}

/** Serializa para dentro de <script type="application/ld+json">: `<` escapado para nada fechar o bloco antes da hora. */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
