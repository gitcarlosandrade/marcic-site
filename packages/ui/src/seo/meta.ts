// Metadados de compartilhamento e busca (FR-084, FR-085, ADR-0012): puro, gerado do mesmo conteúdo que a página mostra.
import type { Lang } from "../i18n/lang.ts";

export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const OG_LOCALE: Record<Lang, string> = { "pt-BR": "pt_BR", en: "en_US", es: "es_ES" };
const FILE_CODE: Record<Lang, string> = { "pt-BR": "pt", en: "en", es: "es" };

export interface OgImage { url: string; alt: string; width: number; height: number }

/** Imagem de compartilhamento de uma página-chave de uma marca (gerada por tools/brand/og.mjs). */
export function ogImageFor(origin: string, key: string, lang: Lang, alt: string): OgImage {
  return { url: new URL(`/img/og/${key}-${FILE_CODE[lang]}.jpg`, origin).href, alt, width: OG_WIDTH, height: OG_HEIGHT };
}

export interface MetaInput {
  siteName: string;
  lang: Lang;
  title: string;
  description: string;
  /** URL canônica absoluta da página. */
  url: string;
  image: OgImage;
}

export interface MetaTag { attr: "property" | "name"; key: string; content: string }

export function buildMeta(i: MetaInput): MetaTag[] {
  const og = (key: string, content: string): MetaTag => ({ attr: "property", key, content });
  const tw = (key: string, content: string): MetaTag => ({ attr: "name", key, content });
  const others = (Object.keys(OG_LOCALE) as Lang[]).filter((l) => l !== i.lang);
  return [
    og("og:type", "website"),
    og("og:site_name", i.siteName),
    og("og:title", i.title),
    og("og:description", i.description),
    og("og:url", i.url),
    og("og:locale", OG_LOCALE[i.lang]),
    ...others.map((l) => og("og:locale:alternate", OG_LOCALE[l])),
    og("og:image", i.image.url),
    og("og:image:width", String(i.image.width)),
    og("og:image:height", String(i.image.height)),
    og("og:image:alt", i.image.alt),
    tw("twitter:card", "summary_large_image"),
    tw("twitter:title", i.title),
    tw("twitter:description", i.description),
    tw("twitter:image", i.image.url),
    tw("twitter:image:alt", i.image.alt),
  ];
}
