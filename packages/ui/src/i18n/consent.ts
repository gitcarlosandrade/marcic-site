// Textos da faixa de consentimento (FR-076) e do controle de preferências (FR-077).
// Qualquer mudança de sentido exige subir `CONSENT_TEXT_VERSION`: quem aceitou na versão anterior é perguntado de novo
// (NFR-027) e a versão antiga fica no histórico do Git como única prova de qual texto foi mostrado (ADR-0009, decisão 8).
// Os textos precisam da aprovação do proprietário antes de a medição entrar (AC-090).
import type { Lang } from "./lang.ts";

export const CONSENT_TEXT_VERSION = 1;

export interface ConsentTexts {
  title: string;
  body: string;
  more: string;
  accept: string;
  refuse: string;
  notice: string;
  preferences: string;
  savedGranted: string;
  savedDenied: string;
}

export const consentTexts: Record<Lang, ConsentTexts> = {
  "pt-BR": {
    title: "Privacidade e medição",
    body: "Usamos o Google Analytics para entender quais páginas ajudam quem nos visita. Se você aceitar, ele grava cookies e mede o seu uso. Se recusar, não grava cookies, mas o Google ainda recebe sinais de acesso sem cookie e sem identificador persistente, com o endereço de rede e dados do navegador, como o tipo de aparelho e a página de origem. Você pode mudar de ideia quando quiser em “Preferências de privacidade”, no rodapé.",
    more: "Ler a nota de privacidade",
    notice: "Privacidade",
    accept: "Aceitar",
    refuse: "Recusar",
    preferences: "Preferências de privacidade",
    savedGranted: "Preferência salva: medição aceita.",
    savedDenied: "Preferência salva: medição recusada.",
  },
  en: {
    title: "Privacy and measurement",
    body: "We use Google Analytics to understand which pages help our visitors. If you accept, it stores cookies and measures how you use the site. If you refuse, it stores no cookies, but Google still receives access signals without cookies and without a persistent identifier, including your network address and browser data such as device type and the referring page. You can change your mind at any time in “Privacy preferences” in the footer.",
    more: "Read the privacy notice",
    notice: "Privacy",
    accept: "Accept",
    refuse: "Refuse",
    preferences: "Privacy preferences",
    savedGranted: "Preference saved: measurement accepted.",
    savedDenied: "Preference saved: measurement refused.",
  },
  es: {
    title: "Privacidad y medición",
    body: "Usamos Google Analytics para entender qué páginas ayudan a quienes nos visitan. Si aceptas, guarda cookies y mide tu uso. Si rechazas, no guarda cookies, pero Google aún recibe señales de acceso sin cookies y sin identificador persistente, con la dirección de red y datos del navegador, como el tipo de dispositivo y la página de origen. Puedes cambiar de opinión cuando quieras en “Preferencias de privacidad”, en el pie de página.",
    more: "Leer el aviso de privacidad",
    notice: "Privacidad",
    accept: "Aceptar",
    refuse: "Rechazar",
    preferences: "Preferencias de privacidad",
    savedGranted: "Preferencia guardada: medición aceptada.",
    savedDenied: "Preferencia guardada: medición rechazada.",
  },
};
