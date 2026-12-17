// Textos de interface comuns aos dois sites. O tipo `Record<Lang, UiDict>` faz o compilador
// recusar um idioma sem todas as chaves (paridade de idiomas, NFR-011).
import type { Lang } from "./lang.ts";

export interface UiDict {
  skipToContent: string;
  languageNavLabel: string;
  mainNavLabel: string;
  contactTitle: string;
  contactWhatsappLabel: string;
  contactWriteUs: string;
  whatsappGreeting: string;
  whatsappDefault: string;
  footerStudioOf: string;
  footerRegistry: string;
  footerSocial: string;
  notFoundTitle: string;
  backHome: string;
  motionPause: string;
  motionResume: string;
  orbLabel: string;
  orbHint: string;
  orbHitsLabel: string;
}

export const ui: Record<Lang, UiDict> = {
  "pt-BR": {
    skipToContent: "Pular para o conteúdo",
    languageNavLabel: "Idioma",
    mainNavLabel: "Principal",
    contactTitle: "Contato",
    contactWhatsappLabel: "WhatsApp",
    contactWriteUs: "Chamar no WhatsApp",
    whatsappGreeting: "Olá, {site}!",
    whatsappDefault: "Olá, {site}! Vim pelo site e quero conversar.",
    footerStudioOf: "um estúdio da",
    footerRegistry: "Dados da empresa",
    footerSocial: "Redes sociais",
    notFoundTitle: "Página não encontrada",
    backHome: "Voltar para a página inicial",
    motionPause: "Pausar animações",
    motionResume: "Retomar animações",
    orbLabel: "Orbe do PicoOrb: ative para acelerar",
    orbHint: "Toque no orbe para acelerar",
    orbHitsLabel: "Devoluções",
  },
  en: {
    skipToContent: "Skip to content",
    languageNavLabel: "Language",
    mainNavLabel: "Main",
    contactTitle: "Contact",
    contactWhatsappLabel: "WhatsApp",
    contactWriteUs: "Chat on WhatsApp",
    whatsappGreeting: "Hello, {site}!",
    whatsappDefault: "Hello, {site}! I found you through the website and would like to talk.",
    footerStudioOf: "a studio of",
    footerRegistry: "Company details",
    footerSocial: "Social media",
    notFoundTitle: "Page not found",
    backHome: "Back to the home page",
    motionPause: "Pause animations",
    motionResume: "Resume animations",
    orbLabel: "PicoOrb orb: activate to speed it up",
    orbHint: "Tap the orb to speed it up",
    orbHitsLabel: "Returns",
  },
  es: {
    skipToContent: "Saltar al contenido",
    languageNavLabel: "Idioma",
    mainNavLabel: "Principal",
    contactTitle: "Contacto",
    contactWhatsappLabel: "WhatsApp",
    contactWriteUs: "Escríbenos por WhatsApp",
    whatsappGreeting: "¡Hola, {site}!",
    whatsappDefault: "¡Hola, {site}! Llegué por el sitio y quiero conversar.",
    footerStudioOf: "un estudio de",
    footerRegistry: "Datos de la empresa",
    footerSocial: "Redes sociales",
    notFoundTitle: "Página no encontrada",
    backHome: "Volver a la página de inicio",
    motionPause: "Pausar animaciones",
    motionResume: "Reanudar animaciones",
    orbLabel: "Orbe de PicoOrb: actívalo para acelerar",
    orbHint: "Toca el orbe para acelerar",
    orbHitsLabel: "Devoluciones",
  },
};
