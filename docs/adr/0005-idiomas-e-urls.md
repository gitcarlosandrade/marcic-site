# ADR-0005: Idiomas, estrutura de URLs e sugestão de idioma

- Status: **Accepted** (2026-12-16); a decisão 6 (sugestão automática) foi substituída pelo [ADR-0008](0008-sem-sugestao-de-idioma.md)
- Date: 2026-12-16
- Drivers: FR-002 a FR-006, FR-013, FR-047, NFR-006 (sem JavaScript obrigatório), NFR-011 (paridade), NFR-014 (SEO), restrição do app (política e suporte em URL única com âncoras `#pt`, `#en`, `#es`).

## Context
Três idiomas obrigatórios nos dois sites. O app abre `…/privacy/#en|#pt|#es` e `…/support/#en|#pt|#es`: essas duas páginas precisam de URL única com três seções. As demais páginas podem ter endereço por idioma.

## Options considered
| Option | Pros | Cons | Cost | Lock-in / exit cost |
|---|---|---|---|---|
| **A. pt-BR na raiz; `/en/` e `/es/` como prefixos** | Mantém as URLs atuais do pt; padrão para SEO (`hreflang` e `x-default` = pt); links compartilháveis | Duas árvores de rota para manter | R$ 0 | Baixo |
| B. Todos com prefixo (`/pt/`, `/en/`, `/es/`) e a raiz só redireciona | Simétrico | A raiz precisaria de redirecionamento (sem 301; só JS/meta) e piora SEO | R$ 0 | Baixo |
| C. Um único endereço com troca de idioma por JavaScript | Uma URL | Quebra NFR-006 e SEO | R$ 0 | Médio |

## Decision
**Opção A**, mais as regras abaixo.

1. **Rotas.** `/` = pt-BR, `/en/…` = inglês, `/es/…` = espanhol, nos dois sites. Exemplo: `games.marcic.tech/picoorb/`, `/en/picoorb/`, `/es/picoorb/`.
2. **Exceção legal (FR-003, FR-047).** `/picoorb/privacy/` e `/picoorb/support/` existem **uma vez só**, com três seções (`<section id="pt" lang="pt-BR">`, `id="en" lang="en"`, `id="es" lang="es"`); sem versões `/en/picoorb/privacy/`. O seletor de idioma dessas páginas troca a âncora e **permanece alcançável depois do salto** (FR-065: seletor fixo no topo da página, com `scroll-margin` nas seções).
3. **Conteúdo.** Textos em coleções de conteúdo por idioma, com esquema: se faltar qualquer chave em um idioma, o build falha (AC-002). Cada tradução tem `status: approved | draft`; o build de publicação falha se houver `draft` em conteúdo Must (NFR-011). Tradução automática só entra como rascunho para revisão do proprietário.
4. **Página 404.** O GitHub Pages serve **um único `404.html` por site**; ele é **uma só página com os três idiomas** (pt, en e es, cada trecho com `lang`) e link para a página inicial. Não existem `/en/404.html` nem `/es/404.html` (FR-012).
5. **Metadados por página.** `lang`, `<title>`, descrição, `canonical` e `hreflang` para as três versões e `x-default` (pt), mais `sitemap.xml` por site (`@astrojs/sitemap`) e `robots.txt`. As páginas legais usam `hreflang` apontando para si mesmas com as âncoras ignoradas.
6. **Sugestão automática (FR-005, Should).** Um script de menos de 1 KB, em arquivo próprio (`/assets/lang.js`, por causa da CSP do ADR-0001), lê `navigator.language`; se for `en*` ou `es*`, não houver escolha anterior e a página estiver em pt, mostra um aviso **não bloqueante** ("Ver em English?"), sem redirecionar. A escolha explícita é guardada em `localStorage` (não é cookie, não identifica a pessoa, só depois do clique). Sem JavaScript, o seletor e o `hreflang` continuam funcionando.
7. **Seletor.** Lista de links `<a lang hreflang>` dentro de `<nav aria-label>`, marcando o atual com `aria-current`; sem `<select>` com script.

## Consequences
- Positivo: sem redirecionamentos de idioma, sem loops, bom para busca e acessibilidade.
- Negativo: três vezes o conteúdo para traduzir e revisar (risco de prazo); duas exceções (páginas legais) tratadas à parte.
- Rever se: surgir um quarto idioma ou se a sugestão automática gerar queixas.
