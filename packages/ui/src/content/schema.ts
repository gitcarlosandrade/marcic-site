// Esquemas do conteúdo de página, iguais nos três idiomas (ADR-0005, decisão 3).
// Campo obrigatório ausente em qualquer idioma derruba o build (AC-002).
import { z } from "astro/zod";

const text = z.string().min(1);
const base = {
  /** `draft` bloqueia a publicação, salvo no modo de avaliação (shared/release-mode.json). */
  status: z.enum(["approved", "draft"]),
  title: text,
  description: text.max(200),
};
const hero = z.object({ title: text, lead: text });
/** Fileira dos sete chefes (Games): título, frase e nome acessível da lista. */
const bosses = z.object({ title: text, lead: text, label: text });

const option = z.object({ id: text, label: text });

/** Página inicial da Marcic Tech: ordem da especificação + arquitetura de captação. */
export const techHomeSchema = z.object({
  ...base,
  /** `*trecho*` no título vira ênfase; `kicker` é o rótulo curto acima do título. */
  hero: hero.extend({
    kicker: text,
    cta: text,
    secondaryCta: text,
    trustNote: text,
    preview: z.object({
      badge: text,
      title: text,
      items: z.array(z.object({ label: text, detail: text })).length(4),
    }),
  }),
  trustMetrics: z.array(z.object({ value: text, label: text })).length(4),
  services: z.object({
    title: text,
    intro: text,
    problemLabel: text,
    whenLabel: text,
    moreLabel: text,
    modeTodayLabel: text.optional(),
    modeMarcicLabel: text.optional(),
    diagnoseLabel: text.optional(),
    /** Exatamente quatro serviços (FR-021). */
    items: z.array(z.object({
      id: text,
      name: text,
      problem: text,
      when: text,
      today: text.optional(),
      after: text.optional(),
    })).length(4),
  }),
  process: z.object({
    eyebrow: text,
    title: text,
    intro: text,
    steps: z.array(z.object({
      title: text,
      text,
      approval: text.optional(),
      diagram: text.optional(),
    })).length(4),
  }),
  /** Faixa do caso (PicoOrb como produto entregue); `alts` descreve as três telas, na ordem da faixa. */
  products: z.object({
    intro: text,
    linkLabel: text,
    /** Link para a página do caso (/casos/...). */
    caseLabel: text,
    eyebrow: text,
    caseTitle: text,
    facts: z.array(text).min(1),
    alts: z.array(text).length(3),
  }),
  about: z.object({
    eyebrow: text,
    title: text,
    text,
    body: text,
    facts: z.array(z.object({ label: text, value: text })).length(4),
    noteTitle: text.optional(),
    noteBody: text.optional(),
    noteSign: text.optional(),
    testimonials: z.array(z.object({ quote: text, author: text, role: text })).optional(),
  }),
  diagnostic: z.object({
    quickFormLabel: text,
    quickServiceLabel: text,
    quickStageLabel: text,
    quickCta: text,
    title: text,
    intro: text,
    stepLabels: z.array(text).length(3),
    serviceLegend: text,
    stageLegend: text,
    stages: z.array(option).length(3),
    nextLabel: text,
    backLabel: text,
    submitLabel: text,
    nameLabel: text,
    namePlaceholder: text,
    companyLabel: text,
    companyPlaceholder: text,
    contactLabel: text,
    contactPlaceholder: text,
    emailLabel: text,
    emailPlaceholder: text,
    summaryLabel: text,
    summaryPlaceholder: text,
    missingError: text,
    sentTitle: text,
    sentLead: text,
    readyTitle: text,
    readyLead: text,
    sendWhatsappLabel: text,
    sendEmailLabel: text,
    copyLabel: text,
    copiedLabel: text,
    resetLabel: text,
    mailSubject: text,
    channelsTitle: text,
    slaItems: z.array(text).length(3),
  }),
  privacy: z.object({ title: text, text }).optional(),
  contact: z.object({ title: text, intro: text }).optional(),
});

/** Página de um serviço da Tech (FR-089): o arquivo `services/<idioma>/<nome>.yaml` define a rota `/servicos/<nome>/`. */
export const serviceSchema = z.object({
  ...base,
  /** Mesmo `id` da linha de serviço da home; é o valor do parâmetro `service` na medição. */
  id: text,
  name: text,
  serviceType: text,
  hero: hero.extend({ kicker: text, cta: text }),
  problem: z.object({ title: text, text }),
  when: z.object({ title: text, text }),
  scenarios: z.object({
    title: text,
    items: z.array(z.object({ title: text, text })).length(3),
  }),
  deliverables: z.object({
    title: text,
    items: z.array(text).min(4).max(6),
  }),
  /** Como trabalhamos: de 3 a 4 passos. */
  steps: z.object({ title: text, items: z.array(z.object({ title: text, text })).min(3).max(4) }),
  /** Perguntas frequentes: de 4 a 6, todas visíveis (o JSON-LD repete exatamente estas). */
  faq: z.object({ title: text, items: z.array(z.object({ q: text, a: text })).min(4).max(6) }),
  contact: z.object({ title: text, text, subject: text }),
  breadcrumbs: z.object({ label: text, services: text }),
  /** Rótulo do link "ver os outros serviços" que leva à lista da home. */
  allServices: text,
  relatedTitle: text,
});

/** Página de caso (FR-090): modelo reutilizável; `/casos/<nome>/`. */
export const caseSchema = z.object({
  ...base,
  name: text,
  hero: hero.extend({ kicker: text }),
  delivered: z.object({ title: text, items: z.array(text).min(3) }),
  why: z.object({ title: text, text }),
  work: z.object({ title: text, text }),
  /** Telas do caso: um texto alternativo por imagem informada na página. */
  alts: z.array(text).length(3),
  links: z.object({ title: text, game: text, press: text, contact: text, contactSubject: text }),
  breadcrumbs: z.object({ label: text, cases: text }),
});

/** Página inicial da Marcic Games (FR-040). */
export const gamesHomeSchema = z.object({
  ...base,
  hero: hero.extend({ kicker: text, cta: text, secondaryCta: text }),
  bosses,
  games: z.object({ title: text, cardText: text, soon: text, cardCta: text }),
  studio: z.object({ title: text, text, linkLabel: text }),
  manifesto: z.object({ title: text, pillars: z.array(z.object({ title: text, text })).length(3) }).optional(),
  atelier: z.object({ eyebrow: text, title: text, lead: text, sketches: z.array(z.object({ tag: text, title: text, text })).min(2) }).optional(),
  contact: z.object({ intro: text }),
});

/** Página de um jogo no modelo padrão (FR-041, FR-044). */
export const gameSchema = z.object({
  ...base,
  name: text,
  hero,
  bosses,
  state: z.object({ label: text, text }),
  about: z.object({
    title: text,
    intro: text,
    how: text,
    featuresTitle: text,
    features: z.array(z.object({ title: text, text })).min(1),
    closing: text,
  }),
  gallery: z.object({ title: text, alts: z.array(text).min(1) }),
  links: z.object({ title: text, privacy: text, support: text }),
  /** Chamada para instalar (FR-092): o estado vem de `src/data/picoorb.json`; aqui só os textos. */
  install: z.object({
    /** Título da seção de instalação no fim da página. */
    sectionTitle: text,
    soon: text,
    /** Aparece antes da data de lançamento, por exemplo "Lançamento em". */
    launchPrefix: text,
    ios: text,
    android: text,
    downloadLink: text,
  }),
  /** Perguntas frequentes visíveis na página (FR-096): de 4 a 6. */
  faq: z.object({ title: text, items: z.array(z.object({ q: text, a: text })).min(4).max(6) }),
  /** Vídeo curto opcional (FR-094): só aparece se `src/data/picoorb.json` trouxer o arquivo. */
  video: z.object({ title: text, posterAlt: text, transcript: text }).optional(),
});

/** Página "Baixar" (FR-093): os dois botões sempre visíveis; o QR aponta para ela. */
export const downloadSchema = z.object({
  ...base,
  hero,
  yours: text,
  stepsTitle: text,
  steps: z.array(text).length(3),
  qr: z.object({ title: text, hint: text, alt: text }),
  back: text,
});

/** Kit de imprensa (FR-095): textos, fatos e arquivos. `{launch}` nos valores vira a data de lançamento. */
export const pressSchema = z.object({
  ...base,
  hero,
  facts: z.object({ title: text, items: z.array(z.object({ label: text, value: text })).min(4) }),
  short: z.object({ title: text, text }),
  long: z.object({ title: text, paragraphs: z.array(text).min(2) }),
  assets: z.object({
    title: text,
    lead: text,
    emblemTitle: text,
    emblem: text,
    symbol: text,
    charactersTitle: text,
    screenshotsTitle: text,
    download: text,
    fileInfo: text,
  }),
  contact: z.object({ title: text, text }),
});

/** Seções obrigatórias da nota de privacidade (FR-079, AC-066): faltar uma derruba o build. */
export const PRIVACY_SECTION_IDS = ["controller", "measured", "recipients", "accepted", "refused", "legal-basis", "transfer", "retention", "choices", "email-hosting"] as const;

/** Nota de privacidade do site (FR-079): versionada; cada versão fica no Git (ADR-0009, decisão 8). */
export const privacySchema = z
  .object({
    ...base,
    hero,
    /** Parágrafo curto para a página inicial da Tech quando há medição (substitui "sem cookies nem análise"). */
    summary: text,
    summaryLink: text,
    version: z.number().int().positive(),
    updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    versionLabel: text,
    updatedLabel: text,
    /** `{email}` vira o endereço do site. */
    sections: z.array(z.object({ id: z.string().regex(/^[a-z-]+$/), title: text, body: z.array(text).min(1) })).min(PRIVACY_SECTION_IDS.length),
  })
  .superRefine((value, ctx) => {
    const have = new Set(value.sections.map((s) => s.id));
    for (const id of PRIVACY_SECTION_IDS) {
      if (!have.has(id)) ctx.addIssue({ code: "custom", path: ["sections"], message: `Falta a seção obrigatória "${id}".` });
    }
  });
