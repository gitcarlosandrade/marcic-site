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

/** Página inicial da Marcic Tech: ordem da especificação (FR-020). */
export const techHomeSchema = z.object({
  ...base,
  /** `*trecho*` no título vira ênfase; `kicker` é o rótulo curto acima do título. */
  hero: hero.extend({ kicker: text, cta: text }),
  services: z.object({
    title: text,
    intro: text,
    problemLabel: text,
    whenLabel: text,
    /** Exatamente quatro serviços (FR-021). */
    items: z.array(z.object({ id: text, name: text, problem: text, when: text, subject: text })).length(4),
  }),
  /** Faixa do caso (PicoOrb como produto entregue); `alts` descreve as três telas, na ordem da faixa. */
  products: z.object({
    intro: text,
    linkLabel: text,
    eyebrow: text,
    caseTitle: text,
    facts: z.array(text).min(1),
    alts: z.array(text).length(3),
  }),
  about: z.object({ title: text, text, photoPlaceholder: text }),
  privacy: z.object({ title: text, text }),
  contact: z.object({ title: text, intro: text }),
});

/** Página inicial da Marcic Games (FR-040). */
export const gamesHomeSchema = z.object({
  ...base,
  hero: hero.extend({ kicker: text, cta: text, secondaryCta: text }),
  bosses,
  games: z.object({ title: text, cardText: text, soon: text, cardCta: text }),
  studio: z.object({ title: text, text, linkLabel: text }),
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
});
