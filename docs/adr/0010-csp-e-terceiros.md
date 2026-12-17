# ADR-0010: CSP gerada por site e fronteira de terceiros

- Status: **Accepted** (2026-12-16)
- Date: 2026-12-16
- Drivers: NFR-020, NFR-019, NFR-008, FR-075, AC-084; restrição do [ADR-0001](0001-hospedagem-e-dns.md) (GitHub Pages: só `<meta>` CSP, sem cabeçalhos)

## Context
A CSP atual é uma constante em `packages/ui/src/layouts/Base.astro`: tudo `'self'`. A medição exige liberar origens do Google. Liberar origens é **enfraquecer um controle de segurança**: precisa ser mínimo, explícito, localizado e testado.

## Options considered
| Option | Pros | Cons | Cost | Lock-in / exit cost |
|---|---|---|---|---|
| **A. Função `buildCsp(site)` pura; origens do Google só onde há medição** | Sem medição = CSP idêntica à de hoje; um lugar define a lista; testável | Mais uma peça de código | Baixo | Nenhum |
| B. Constante única com as origens do Google em todos os sites e páginas | Simples | Libera terceiros onde não há medição (ex.: modo sem identificador) | Nenhum | Nenhum |
| C. Nonce ou hash | Mais estrito para scripts em linha | Não há script em linha; `<meta>` com nonce exige servidor | Alto | — |
| D. Remover a CSP | — | Perde o controle atual | — | — |

## Decision
**Opção A.** `buildCsp(site)` em `packages/ui/src/lib/csp.ts`, usada pelo `Base.astro`.
- **Sem medição configurada:** a CSP de hoje, sem mudança.
- **Com medição:** soma `script-src https://www.googletagmanager.com`, `img-src https://www.googletagmanager.com https://*.google-analytics.com` e `connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com`. **`connect-src` deve repor `'self'`** (hoje herdado de `default-src`; ao declarar o diretivo ele se perde). Lista inicial a partir da linha de GA4 da tabela de CSP do Google (conferida em 2026-12-16), **sem** `https://*.google.com`, que a tabela lista em `connect-src` mas é amplo; `https://*.analytics.google.com` aparece na documentação de endpoints do Google, **não na tabela** (a verificar). **O teste com o Google real (AC-095) decide** o que entra a mais, e é **portão de publicação**: excluir um host necessário descartaria sinais em silêncio. Sem `doubleclick`, `googleads` nem `*.google.<TLD>`. **Proibido** `preconnect` e `dns-prefetch` para o Google (contatariam o Google antes do arquivo de consentimento).
- **Nunca:** `unsafe-inline`, `unsafe-eval`, `*`, `data:` em `script-src`. `base-uri 'none'` e `form-action 'none'` ficam.
- **JSON-LD** (`<script type="application/ld+json">`) é bloco de dados, não código executável: não precisa de liberação. A verificação "sem script em linha" passa a aceitar esse tipo e **só** ele.
- **Verificação:** a checagem do `dist` compara a CSP de cada página com a esperada, acusa qualquer origem fora da lista e **proíbe `preconnect`/`dns-prefetch` para o Google**; ela **não enxerga scripts injetados**, então a **ordem real** (arquivo de consentimento antes do Google) e as requisições são conferidas **no navegador**; o teste de navegador captura `securitypolicyviolation`; a checagem de "terceiros" vira "**só** a lista do ADR, **só** injetados pelo arquivo de consentimento" (não é apagada).

## Consequences
- Aumenta a superfície: o `gtag.js` roda com acesso ao DOM em todas as páginas; sem SRI possível. **Risco aceito**, documentado na arquitetura §5.
- Limites do `<meta>` CSP continuam (sem `frame-ancestors`, sem relatório).
- Atualizações do Google na lista de origens exigem atualizar esta ADR e o teste; a fumaça semanal detecta a quebra.
- Rever se: o proprietário trocar de fornecedor de medição; o GitHub Pages passar a permitir cabeçalhos; surgirem violações legítimas novas.

## Adendo (2026-12-16): verificação
- A CSP de cada página é gerada por `packages/ui/src/lib/csp.ts` e a verificação do `dist` exige **igualdade** com a esperada (com ou sem medição). Qualquer origem a mais ou a menos reprova.
- Único script em linha aceito: `application/ld+json` (dado, não código). `preconnect` e `dns-prefetch` para o Google são proibidos.
- Medição é tudo ou nada: o `meta marcic-ga`, a faixa, o controle de preferências, o link da nota de privacidade e o script de medição existem em todas as páginas ou em nenhuma.
