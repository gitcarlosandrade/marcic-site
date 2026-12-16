// Textos de interface comuns aos dois sites. O tipo `Record<Lang, UiDict>` faz o compilador
// recusar um idioma sem todas as chaves (paridade de idiomas, NFR-011).
import type { Lang } from "./lang.ts";

export interface UiDict {
  skipToContent: string;
  languageNavLabel: string;
  mainNavLabel: string;
  contactTitle: string;
  contactEmailLabel: string;
  contactWriteUs: string;
  footerStudioOf: string;
  footerRegistry: string;
  footerSocial: string;
  notFoundTitle: string;
  backHome: string;
  suggestRegionLabel: string;
  suggestPrompt: string;
  suggestDismiss: string;
}

export const ui: Record<Lang, UiDict> = {
  "pt-BR": {
    skipToContent: "Pular para o conteúdo",
    languageNavLabel: "Idioma",
    mainNavLabel: "Principal",
    contactTitle: "Contato",
    contactEmailLabel: "E-mail",
    contactWriteUs: "Escrever para nós",
    footerStudioOf: "um estúdio da",
    footerRegistry: "Dados da empresa",
    footerSocial: "Redes sociais",
    notFoundTitle: "Página não encontrada",
    backHome: "Voltar para a página inicial",
    suggestRegionLabel: "Sugestão de idioma",
    suggestPrompt: "Quer ver esta página em português?",
    suggestDismiss: "Não, obrigado",
  },
  en: {
    skipToContent: "Skip to content",
    languageNavLabel: "Language",
    mainNavLabel: "Main",
    contactTitle: "Contact",
    contactEmailLabel: "Email",
    contactWriteUs: "Write to us",
    footerStudioOf: "a studio of",
    footerRegistry: "Company details",
    footerSocial: "Social media",
    notFoundTitle: "Page not found",
    backHome: "Back to the home page",
    suggestRegionLabel: "Language suggestion",
    suggestPrompt: "Read this page in English?",
    suggestDismiss: "No, thanks",
  },
  es: {
    skipToContent: "Saltar al contenido",
    languageNavLabel: "Idioma",
    mainNavLabel: "Principal",
    contactTitle: "Contacto",
    contactEmailLabel: "Correo electrónico",
    contactWriteUs: "Escríbenos",
    footerStudioOf: "un estudio de",
    footerRegistry: "Datos de la empresa",
    footerSocial: "Redes sociales",
    notFoundTitle: "Página no encontrada",
    backHome: "Volver a la página de inicio",
    suggestRegionLabel: "Sugerencia de idioma",
    suggestPrompt: "¿Quieres ver esta página en español?",
    suggestDismiss: "No, gracias",
  },
};
