// Esquema do conteúdo de página, igual nos três idiomas (ADR-0005, decisão 3).
// Campo obrigatório ausente em qualquer idioma derruba o build (AC-002).
import { z } from "astro/zod";

export const pageSchema = z.object({
  /** `draft` bloqueia só a publicação (NFR-011): a verificação de publicação recusa rascunhos. */
  status: z.enum(["approved", "draft"]),
  title: z.string().min(1),
  description: z.string().min(1).max(200),
  hero: z.object({ title: z.string().min(1), lead: z.string().min(1) }),
  contactIntro: z.string().min(1),
});
export type PageContent = z.infer<typeof pageSchema>;
