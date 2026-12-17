# Lista de prontidão para liberar a indexação (FR-091, A-64, AC-077)

> Estado em 2026-12-16, na branch `feature/sites-v2`. **Nada aqui remove o `noindex`**: isso é a tarefa A-65 e só acontece com o seu "go" (prazo-limite 2027-01-03, quando o modo de avaliação expira).

| # | Item | Estado | Evidência / o que falta |
|---|---|---|---|
| 1 | `robots.txt` por modo (FR-083) | ☑ no código | `seo/robots.ts`, verificação `auditRobotsAndSitemap`; testes de mutação |
| 2 | Título, descrição, `<h1>`, canonical e hreflang (FR-084) | ☑ | `run.mjs --publish`: 22 verificações, 0 falhas; Lighthouse SEO 1,00 |
| 3 | Open Graph, cartões 1200×630 (FR-085) | ☑ no código · ☐ teste em redes | Nove cartões gerados e verificados; **falta** colar o link nos testes de cartão (A-35) depois de publicado |
| 4 | Dados estruturados fiéis (FR-086) | ☑ no código · ☐ validadores externos | Verificação interna de coincidência com o texto; **falta** validador do Schema.org e teste de resultados enriquecidos (manual, depois de publicado) |
| 5 | Search Console verificado e sitemaps enviados (FR-087) | ☐ | Depende de você (O-4: tokens); os sitemaps só seguem depois do A-65 |
| 6 | Faixa e notas de privacidade funcionando (AC-090) | ◐ | Funcionam no teste (85 + 107 verificações); **textos aguardam sua aprovação** e os IDs do GA4 (O-1, O-2) |
| 7 | Nenhuma página de compatibilidade indexável por engano (`/picoorb/privacy/`, `/picoorb/support/`) | ☑ | Páginas de URL única com `canonical` próprio; o `noindex` global sai só no A-65 (conferir o sitemap no momento) |
| 8 | Textos aprovados (nenhum `draft` nas páginas indexáveis) | ☐ | Rascunhos: PicoOrb (instalação/FAQ), Baixar, Imprensa, 2 notas de privacidade, 4 serviços e o caso (12 + 3 arquivos). `run.mjs --publish` **falha em produção** enquanto houver `draft` |
| 9 | A-28 com o Google real verde | ☑ em 2026-12-16 | `--google=real`: 107 ok, 0 falhas (ID de teste); repetir com o ID real no DebugView (medicao.md §7) |
| 10 | Aprovação do proprietário e o "go" | ☐ | Sua |

Para liberar: (1) aprovar textos → trocar `status` para `approved`; (2) passar os tokens e IDs; (3) responder "go" para A-65; (4) uma única mudança em `shared/release-mode.json` (`mode: "production"`); (5) enviar os sitemaps.

> **Atualização 2026-12-17:** o proprietário deu o "go" e o modo foi trocado para `production` (A-65). Itens 1, 2, 7, 8 e 10 cumpridos (sem rascunhos; `noindex` removido; `robots.txt` com `Sitemap`). Seguem pendentes os itens 3 (teste de cartões), 4 (validadores externos) e 5 (Search Console: tokens e envio dos sitemaps).
