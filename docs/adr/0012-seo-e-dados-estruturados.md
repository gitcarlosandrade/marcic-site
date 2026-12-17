# ADR-0012: SEO gerado do conteúdo, dados estruturados fiéis e imagens de compartilhamento offline

- Status: **Accepted** (2026-12-16)
- Date: 2026-12-16
- Drivers: FR-083 a FR-088, FR-091, FR-096, NFR-023, NFR-024, NFR-025, AC-070 a AC-077; ADR-0005 (idiomas e URLs)

## Context
Hoje o `Base.astro` emite título, descrição, `canonical` e `hreflang`, e o sitemap já existe. Faltam `robots.txt`, Open Graph, cartões, JSON-LD e verificações. A Google só concede resultado enriquecido de aplicativo com **avaliação ou resenha** (confirmado na documentação em 2026-12-16); antes do lançamento não há nenhuma e é proibido inventar.

## Options considered
| Option | Pros | Cons | Cost | Lock-in / exit cost |
|---|---|---|---|---|
| **A. Metadados e JSON-LD gerados do mesmo conteúdo YAML que a página exibe; verificação no `dist`** | Marcação e texto não divergem; trilíngue por construção; sem dependência | Código de builders | Baixo | Nenhum |
| B. JSON-LD escrito à mão em cada página | Simples ao começar | Diverge do texto; esquecido em novas páginas (NFR-026) | Baixo agora, alto depois | Nenhum |
| C. Plugin de SEO de terceiro | Pronto | Dependência para pouco ganho; menos controle da fidelidade | Dependência | Médio |

Imagens de compartilhamento (1200×630): **(i)** renderizar offline por script (Chrome headless) e commitar JPEG ≤ 200 KB; **(ii)** gerar no build; **(iii)** serviço externo. Escolha (i): build e CI sem navegador, saída revisável no Git, sem terceiro.

## Decision
**Opção A**, com:
- `packages/ui/src/seo/`: `meta` (título ≤ 60, descrição ≤ 160, Open Graph, Twitter Card, `og:locale` e alternados), `jsonld` (builders de `Organization`, `WebSite`, `VideoGame` + `MobileApplication`, `BreadcrumbList`, `FAQPage` apenas com perguntas visíveis). **Regra no código: nenhum `aggregateRating` nem `review` sem dado real**; antes disso, a marcação é válida e fiel, e o resultado enriquecido não é esperado (AC-073 reescrito).
- **`robots.txt` por modo:** em `evaluation`, `Allow: /` **sem** bloquear (para o robô conseguir ver o `noindex`) e sem linha de sitemap; em `production`, `Allow: /` com `Sitemap:`. Páginas de compatibilidade e 404 ficam como estão.
- **Sitemap** existente, só com URLs indexáveis; enviado ao Search Console **só depois do T-91**.
- **Search Console:** por **prefixo de URL** nos dois endereços, verificação por arquivo ou `meta` (não depende do DNS nem do Squarespace); token público.
- **Idiomas:** continua o ADR-0005 (prefixo `/en/` e `/es/`, sem slugs localizados). `/servicos/<nome>/` e `/casos/picoorb/` usam o mesmo caminho nos três idiomas com o prefixo. Revisitar slugs localizados só se o SEO em en e es pedir.
- **Imagens de compartilhamento:** `tools/brand/og.mjs` compõe o cartão (identidade, texto, captura) em Chrome headless a partir do mesmo HTML/fontes do site e grava JPEG via `sharp` em `public/img/og/`; um por marca, idioma e página-chave; texto alternativo no conteúdo.
- **Verificação no `dist` (NFR-025):** títulos e descrições únicos e dentro do limite; um `<h1>`; `canonical`/`hreflang` recíprocos; imagem existe e mede 1200×630; JSON-LD parseia **e cada afirmação coincide com o texto visível**; sitemap sem `noindex`.

## Consequences
- `sharp` e `puppeteer-core` passam a ser dependências de desenvolvimento declaradas (já presentes no `node_modules`; licenças a registrar no plano).
- O cartão exige renderização manual quando a identidade ou o texto mudar (script único, saída commitada).
- Se o proprietário quiser o resultado enriquecido de aplicativo, depende de avaliações reais nas lojas.
- Rever se: o SEO em en e es pedir slugs localizados; o Google mudar as regras de `SoftwareApplication`.

## Adendo (2026-12-16): como ficou
- `packages/ui/src/seo/` (`meta`, `jsonld`, `robots`); `Base.astro` recebe `ogKey` e `jsonLd`; textos alternativos dos cartões em `seo/og-alt.json`.
- Cartões 1200×630 JPEG (≤ 200 KB, hoje 37 a 78 KB) por marca, idioma e página-chave, gerados por `tools/brand/og.mjs` (puppeteer-core + sharp, agora declarados em `tools/brand/package.json`).
- Verificações no `dist` (`tools/checks/src/checks/seo.mjs`): título ≤ 60, descrição ≤ 160, únicos, um `<h1>`, cartão existente com o tamanho certo, `og:*` iguais ao título, à descrição e ao canonical, JSON-LD que parseia, **sem nota nem avaliação** e com cada pergunta, resposta e nome presentes no texto da página; `robots.txt` e sitemap por modo.
- Dois títulos da Tech (pt-BR e es) foram encurtados para caber em 60 caracteres.
