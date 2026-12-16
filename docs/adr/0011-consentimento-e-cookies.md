# ADR-0011: Consentimento próprio, por site, e escopo dos cookies

- Status: **Proposed** (2026-12-16)
- Date: 2026-12-16
- Drivers: FR-076, FR-077, FR-080, FR-081, NFR-019, NFR-021, NFR-022, NFR-027, AC-061 a AC-065, AC-085, AC-089

## Context
Há dois sites em endereços diferentes (`marcic.tech` e `games.marcic.tech`). O `localStorage` é **por endereço**, mas o cookie do GA4, com `cookie_domain: "auto"`, é gravado em **`.marcic.tech`** e fica visível aos dois. Se o visitante aceita em `games` e recusa em `tech`, `tech` ainda teria um cookie de medição, o que fere AC-063 e AC-089. Revogar em um site apagaria o cookie do outro sem o outro saber.

## Options considered
| Option | Pros | Cons | Cost | Lock-in / exit cost |
|---|---|---|---|---|
| **A. Módulo próprio; escolha em `localStorage` por site; cookie do GA só do endereço (`cookie_domain: "none"`); ligação entre domínios para a visão unificada** | Recusar aqui = nenhum cookie meu aqui; sem terceiros; ≤ 3 KB; sem cookie de preferência | Duas escolhas (uma por site); a visão unificada só vale para quem aceitou nos dois | Pouco código | Nenhum |
| B. Cookie de preferência compartilhado em `.marcic.tech` | Uma escolha vale para os dois sites | Cria cookie próprio; muda a promessa "sem cookie do site" (FR-077); revogar mexe nos dois ao mesmo tempo | Pouco código | Baixo |
| C. Plataforma de consentimento (CMP) de terceiro | Pronta, com selo | Outro terceiro; peso; custo; menos controle da faixa e do visual | Pago ou limitado | Médio |
| D. `cookie_domain: "auto"` | Padrão do Google | Cookie compartilhado; falha em AC-089 | — | — |

## Decision
**Opção A.**
- **Estado** (`consent/state.js`, puro e testável): `marcic-consent` = `{ v, c, t }`. `v` = versão do texto da faixa; `c` = `granted` ou `denied`; `t` = data. Escolha com `v` antigo, ausente, inválida ou com mais de 12 meses = **sem escolha** (a faixa volta; NFR-027).
- **Padrão:** sem escolha ou `denied` = tudo negado; `granted` = só `analytics_storage` concedido, aplicado **antes** de o `gtag.js` ser injetado.
- **Faixa** (`ConsentBanner.astro`): não modal, sem prender o foco, aceitar e recusar com o mesmo destaque e alvo ≥ 44 px, texto nos três idiomas com a divulgação do modo avançado, `role="status"` para o anúncio, sem deslocar o layout (reservada no fluxo ou fixa sobre o rodapé sem empurrar conteúdo). Textos aprovados pelo proprietário.
- **Preferências** (`PrivacyPreferences`, no rodapé de todas as páginas, também nas legais): reabre a escolha.
- **Revogar ou recusar depois de aceitar:** **primeiro** `consent update` para negado, **depois** apagar `_ga` e `_ga_<ID>` do próprio endereço, com o mesmo `path=/` e sem `domain` (host-only), como foram gravados.
- **Em todo carregamento em que o estado não for `granted`** (sem escolha, escolha vencida, versão antiga do texto, negado, `localStorage` indisponível): apagar os cookies por prefixo (`^_ga(_|$)`). O Google renova a validade a cada página, então um cookie de quem aceitou há mais de 12 meses continuaria no navegador. O nome exato de `_ga_<ID>` (derivado do identificador, ou do `cookie_prefix`) é **a verificar na implementação**. Teste de navegador: aceitar, mudar a versão do texto, recarregar, esperar 0 cookies (AC-092).
- **Visão unificada (FR-080):** mesma propriedade e ligação entre domínios (`linker`) entre os dois endereços, **configurada só depois de `granted`** (com o estado negado, o linker não é configurado). Quem aceitou em `games` e abre `tech` sem ter aceitado levaria o identificador na URL (`_gl`); então, quando o estado for negado, **o código remove `_gl` da URL (`history.replaceState`) antes de qualquer ping**, e `url_passthrough` é **proibido** (código e teste). O comportamento do linker sob Consent Mode **não está descrito na documentação do Google: a verificar na implementação** (AC-089, AC-093: o teste inspeciona os parâmetros `dl` e `dr` das requisições de coleta do segundo site). Se o linker não funcionar com consentimento, a visão unificada degrada para "dois fluxos na mesma propriedade", e eu aviso.

## Consequences
- O visitante que visita os dois sites responde **duas vezes** (uma em cada); é o preço de não criar cookie próprio nem compartilhado.
- Apagar cookies de terceiros-do-Google é feito por nós a partir do `document.cookie`; se o Google mudar os nomes, o teste de navegador (AC-064) acusa.
- Sem prova de consentimento no servidor (lacuna conhecida, arquitetura §5).
- Rever se: os dados mostrarem que responder duas vezes derruba o aceite; o parecer jurídico exigir prova; o proprietário preferir uma escolha única (então Opção B).
