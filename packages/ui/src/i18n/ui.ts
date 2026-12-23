// Textos de interface comuns aos dois sites. O tipo `Record<Lang, UiDict>` faz o compilador
// recusar um idioma sem todas as chaves (paridade de idiomas, NFR-011).
import type { Lang } from "./lang.ts";

export interface UiDict {
  skipToContent: string;
  languageNavLabel: string;
  mainNavLabel: string;
  contactTitle: string;
  contactWhatsappLabel: string;
  contactEmailLabel: string;
  contactWriteUs: string;
  whatsappGreeting: string;
  whatsappDefault: string;
  footerStudioOf: string;
  footerRegistry: string;
  footerSocial: string;
  footerServicesHeading: string;
  footerCompanyHeading: string;
  footerContactHeading: string;
  notFoundTitle: string;
  backHome: string;
  motionPause: string;
  motionResume: string;
  orbLabel: string;
  orbHint: string;
  orbHitsLabel: string;
  orbBurst: string;
}

export const ui: Record<Lang, UiDict> = {
  "pt-BR": {
    skipToContent: "Pular para o conteúdo",
    languageNavLabel: "Idioma",
    mainNavLabel: "Principal",
    contactTitle: "Contato",
    contactWhatsappLabel: "WhatsApp",
    contactEmailLabel: "E-mail",
    contactWriteUs: "Chamar no WhatsApp",
    whatsappGreeting: "Olá! Vim pelo site da {site}.",
    whatsappDefault: "Olá! Vim pelo site da {site} e gostaria de conversar sobre um projeto.",
    footerStudioOf: "um estúdio da",
    footerRegistry: "Dados da empresa",
    footerSocial: "Redes sociais",
    footerServicesHeading: "Serviços",
    footerCompanyHeading: "Empresa",
    footerContactHeading: "Contato",
    notFoundTitle: "Página não encontrada",
    backHome: "Voltar para a página inicial",
    motionPause: "Pausar animações",
    motionResume: "Retomar animações",
    orbLabel: "Orbe do PicoOrb: ative para acelerar",
    orbHint: "Toque no orbe para acelerar",
    orbHitsLabel: "Devoluções",
    orbBurst: "+50% FAST!",
  },
  en: {
    skipToContent: "Skip to content",
    languageNavLabel: "Language",
    mainNavLabel: "Main",
    contactTitle: "Contact",
    contactWhatsappLabel: "WhatsApp",
    contactEmailLabel: "Email",
    contactWriteUs: "Chat on WhatsApp",
    whatsappGreeting: "Hi! I found {site}'s website.",
    whatsappDefault: "Hi! I found {site}'s website and would like to talk about a project.",
    footerStudioOf: "a studio of",
    footerRegistry: "Company details",
    footerSocial: "Social media",
    footerServicesHeading: "Services",
    footerCompanyHeading: "Company",
    footerContactHeading: "Contact",
    notFoundTitle: "Page not found",
    backHome: "Back to the home page",
    motionPause: "Pause animations",
    motionResume: "Resume animations",
    orbLabel: "PicoOrb orb: activate to speed it up",
    orbHint: "Tap the orb to speed it up",
    orbHitsLabel: "Returns",
    orbBurst: "+50% FAST!",
  },
  es: {
    skipToContent: "Saltar al contenido",
    languageNavLabel: "Idioma",
    mainNavLabel: "Principal",
    contactTitle: "Contacto",
    contactWhatsappLabel: "WhatsApp",
    contactEmailLabel: "Correo",
    contactWriteUs: "Escríbenos por WhatsApp",
    whatsappGreeting: "¡Hola! Llegué por el sitio de {site}.",
    whatsappDefault: "¡Hola! Llegué por el sitio de {site} y me gustaría conversar sobre un proyecto.",
    footerStudioOf: "un estudio de",
    footerRegistry: "Datos de la empresa",
    footerSocial: "Redes sociales",
    footerServicesHeading: "Servicios",
    footerCompanyHeading: "Empresa",
    footerContactHeading: "Contacto",
    notFoundTitle: "Página no encontrada",
    backHome: "Volver a la página de inicio",
    motionPause: "Pausar animaciones",
    motionResume: "Reanudar animaciones",
    orbLabel: "Orbe de PicoOrb: actívalo para acelerar",
    orbHint: "Toca el orbe para acelerar",
    orbHitsLabel: "Devoluciones",
    orbBurst: "+50% FAST!",
  },
};
