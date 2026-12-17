# Plano de implementação: SEO, medição, consentimento e captação (PicoOrb primeiro)

- Status: **Aprovado pelo proprietário em 2026-12-16** ("O plano todo está aprovado. Faça tudo e me entregue pronto."). Implementação em andamento no `feature/sites-v2`; **nenhuma publicação em `main` sem o "go" de cada ponto P1 a P5**. Legenda da coluna final: ☑ feito e verificado · ◐ feito, falta aprovação sua ou dado seu · ☐ pendente.
- Especificação: [requirements/seo-analytics-acquisition.md](../requirements/seo-analytics-acquisition.md) rev. 5.1 (e rev. 5.1 de [sites-marcic.md](../requirements/sites-marcic.md))
- Arquitetura e ADRs (aceitos em 2026-12-16): [architecture/seo-analytics-acquisition.md](../architecture/seo-analytics-acquisition.md) · [ADR-0009](../adr/0009-medicao-ga4-consent-mode-avancado.md) a [ADR-0013](../adr/0013-ativos-de-conversao.md) · design: [design-system.md §14](../design/design-system.md)
- Plano anterior (continua valendo, outras tarefas): [sites-marcic.md](sites-marcic.md). **Prefixo `A-##` neste plano** para não colidir com os `T-##` e `R-##` de lá; o "T-91" de que você fala (tirar o `noindex`) é a tarefa **A-65** daqui.
- Estado de partida (reverificado em 2026-12-16): `main` e `feature/sites-v2` com os dois sites no ar em modo de avaliação (`noindex`), `main` em `9429c4d` mais os documentos desta fase; Astro 7.5.2, Node 26; `sharp` 0.35.6 só como dependência indireta do Astro; `puppeteer-core` 26.2.0 só como dependência indireta do Lighthouse; `ffmpeg` local usado por `tools/media`. **Fato novo que afeta o calendário:** o modo de avaliação **expira em 2027-01-03** e, depois disso, o `Publicar` **falha** até o modo ser trocado (`tools/checks/src/checks/files.mjs`). Ou seja, a indexação (A-65) acontece até 01-03, ou eu peço para estender a data.

## 0. Regras de execução
1. **Commits e pushes ao `feature/sites-v2`:** no fim de cada incremento eu proponho o commit e espero o seu "go" (D2). **Avançar `main` publica nos dois sites e exige o seu "go" a cada vez** (D5); este plano tem 5 pontos de publicação (P1 a P5), todos pedem aprovação.
2. **Nada de medição no ar sem os textos aprovados** (AC-090): a faixa, as duas notas de privacidade e a CSP entram na **mesma publicação** (P2), e o build falha se faltar algum.
3. **Texto novo = aprovação sua.** Eu redijo tudo em pt-BR, en e es e entrego em lotes; nada marcado `approved` sem o seu "ok".
4. **Itens marcados [você]** dependem de uma ação ou decisão sua (§2A). Quando um deles atrasar, aviso o que desliza e proponho opções, não corto por conta própria.
5. **Medição:** o GA4 é o único terceiro; nenhum pixel de anúncio, nenhum formulário, nenhuma captura de e-mail (D-9). Qualquer coisa além disso eu pergunto.
6. **Verificação honesta:** só afirmo que algo passou se rodei e vi a saída. O que o Google faz de fato (linker sob consentimento, nome do cookie `_ga_<ID>`, parâmetro de estado nas requisições, hosts da CSP) está marcado "a verificar" e é resolvido no **spike A-01** antes de a implementação depender dele.
7. Node 26: `export PATH=$HOME/.node26/bin:$PATH ASTRO_TELEMETRY_DISABLED=1`. Comandos-padrão de validação: `npm run typecheck`, `npm test`, `npm run build`, `node tools/checks/src/run.mjs --publish`, `npm run lint:html`, `npm run verify:browser` (a criar em A-28).

## 1. Incrementos e calendário
Hoje: quarta, 2026-12-16. Congelamento: 2027-01-04. Lançamento do PicoOrb: 2027-01-08. Feriados: 12-24/25 e 01-01 (conto como dias de baixa disponibilidade sua para aprovações). São **19 dias para tudo ser Must**: o caminho crítico é **aprovação de texto**, não código.

| # | Incremento | Valor entregue | Período | Publicação / marco |
|---|---|---|---|---|
| A0 | Preparação e spike | Dependências levantadas; comportamento real do Google confirmado | 12-16 → 12-18 | M-A0 (12-18): spike entregue, ADRs com os "a verificar" resolvidos |
| A1 | **Landing do PicoOrb** | Chamada para instalar, `/picoorb/baixar/`, QR, FAQ, vídeo (se houver), kit de imprensa, texto de busca | 12-17 → 12-22 | **P1 (12-22):** publicar em avaliação (sem medição) |
| A2 | **Medição e consentimento** | Faixa, preferências, CSP por site, notas de privacidade, GA4 em avaliação | 12-18 → 12-24 | **P2 (12-23, se IDs e textos aprovados):** medição no ar em avaliação |
| A3 | **Base de SEO** | `robots.txt`, Open Graph, cartões, JSON-LD, verificações | 12-22 → 12-27 | **P3 (12-27)** |
| A4 | **Páginas da Tech** | 4 serviços e o caso PicoOrb, nos 3 idiomas | 12-26 → 12-30 | **P4 (12-30):** depende de aprovar os textos até 12-29 |
| A5 | **Planos** (documentos) | Lançamento do PicoOrb, captação da Tech, guia de medição e roteiro do GA4 | 12-18 → 12-30 | O do PicoOrb primeiro (12-19) |
| A6 | Endurecimento | `/visual-qa` ≥ 4,0, Lighthouse com o Google real, revisão de código e segurança | 12-29 → 01-02 | M-A6 (01-02) |
| A7 | **Indexação** | `noindex` sai, propriedade de produção, sitemaps enviados | até **01-03** | **P5 (com o seu "go")**, depois da lista de prontidão |
| A8 | Lançamento | Botões das lojas ligados no dia | 01-06 → 01-08 | junta-se ao T-92 do plano anterior |

**Caminho crítico:** A-00 → [você: IDs do GA4 e textos de privacidade] → A-25/A-27 → P2 → A-60 → A-64 → A-65 (até 01-03). Em paralelo e também crítico: aprovar os textos do PicoOrb (12-23) e da Tech (12-29).

## 2. Tarefas
Tamanhos: S ≤ 2 h, M ≤ meio dia, L ≈ 1 dia. Todas terminam com os comandos de validação do §0.7; abaixo só os específicos. `☐` = a fazer.

### A0 · Preparação e spike
| ID | Tarefa | Depende de | ACs | Testes | Validação | Tam. | Risco | Status |
|---|---|---|---|---|---|---|---|---|
| A-00 | Levantar e **consolidar as dependências suas** (§2A) e os padrões das decisões abertas; pedir o que é urgente (GA4, vídeo) | — | — | — | revisão sua | S | Atrasos suas bloqueiam o P2 | ✅ (§2A) |
| A-01 | ✅ **feito em 2026-12-16 (resultado em [architecture §11](../architecture/seo-analytics-acquisition.md))** · **Spike (descartável, fora do `main`)** em página de teste local com **identificador falso** `G-TEST…`: carregar o `gtag.js` real com consentimento negado e com `granted`; observar (a) hosts exigidos pela CSP (com e sem `*.google.com` e `*.analytics.google.com`), (b) o parâmetro de estado nas requisições, (c) cookies (`_ga_<ID>`, `cookie_domain: none`, `cookie_flags`, `cookie_prefix`), (d) comportamento do linker e de `_gl` com consentimento negado e concedido entre dois hosts locais, (e) peso e impacto no Lighthouse móvel, (f) eventos automáticos da medição aprimorada, (g) que o shim com `arguments` funciona. **Só toca o Google com um identificador falso; nenhum dado seu.** Resultado: nota técnica em `docs/architecture/seo-analytics-acquisition.md` (§"Verificado no spike") e **ajuste dos ADRs 0009 a 0011 só se um fato contrariar o que está escrito, com aviso a você antes** | A-00 | AC-084, AC-088 a AC-095 (resolve os "a verificar") | Roteiro manual com Chrome headless; saída anexada | `node` do script do spike; leitura das requisições | M | Google pode se comportar diferente do documentado; se o linker não funcionar com consentimento, FR-080 degrada (aviso) | ☑ |

### A1 · Landing do PicoOrb (S1)
| ID | Tarefa | Depende de | ACs | Testes | Validação | Tam. | Risco | Status |
|---|---|---|---|---|---|---|---|---|
| A-10 | ✅ feito em 2026-12-16 (dados em `sites/games/src/data/picoorb.json` + `lib/stores.ts`, validados em teste) · Dados das lojas: `sites/games/src/content/games/picoorb.yaml` (`state`, `launchDate`, `stores.ios.url`, `stores.android.url`), esquema Zod (só `apps.apple.com` e `play.google.com`, HTTPS; `available` exige as duas) e `lib/stores.ts` | — | AC-078 | unit: esquema aceita/recusa hosts e estados | `npm test`, `npm run typecheck` | S | Baixo | ☑ |
| A-11 | ✅ feito em 2026-12-16 · `StoreButtons` (estende `StoreBadge`): "Em breve" com data em texto; botões de loja quando `available`; **chamada para instalar acima da dobra** em `GamePage` e na home da Games; botões em texto da marca (selos oficiais só com autorização por arquivo, FR-048) | A-10 | AC-078 | unit: estados; verificação do `dist` (sem botão morto) | `npm run build`, `run.mjs --publish` | M | Selos dependem de [você] | ☑ |
| A-12 | ✅ feito em 2026-12-16 (textos em rascunho para aprovação) · Página **`/picoorb/baixar/`** nos 3 idiomas (modelo `DownloadPage`, coleção `download`), os dois botões sempre visíveis; `store-highlight.js` (≈0,3 KB) só **destaca** a loja do aparelho, sem redirecionar | A-10, A-11 | AC-079 | unit do destaque (UA → loja); verificação sem JS no `dist` | build; Chrome headless com e sem JS, iOS/Android/desktop | M | Baixo | ☑ |
| A-13 | ✅ feito em 2026-12-16 (QR decodificados no macOS e conferidos) · **QR code:** gerador offline `tools/media/qr.mjs` (SVG) a partir de `tools/media/qr-campaigns.json` (origem, meio, campanha) apontando para `/picoorb/baixar/?utm_…`; `QrBlock` visível ≥ 1024 px na página do jogo; dependência de gerador de QR a **conferir** (licença, tamanho, manutenção) antes de adotar | A-12 | AC-079, AC-069 | unit: o SVG gerado decodifica para a URL esperada (decodificação no teste, sem rede) | `node tools/media/qr.mjs`; `npm test` | M | Escolha da biblioteca | ☑ |
| A-14 | ✅ feito em 2026-12-16 (texto em rascunho para aprovação) · **FAQ** de 4 a 6 perguntas na página do jogo (`FaqList` com `details`/`summary`), 3 idiomas; **texto para você aprovar** | — | AC-071 (estrutura), AC-073 (depois) | esquema: 4 a 6 itens, mesmas chaves nos 3 idiomas | build; verificação de paridade | M | Aprovação de texto | ☑ |
| A-15 | ✅ componente e orçamento feitos em 2026-12-16; o arquivo de vídeo depende da sua decisão (O-3) · `VideoPlayer` (`preload="none"`, sem `autoplay`, `poster` ≤ 200 KB, `<track>` de legenda) e **verificação de orçamento** (≤ 6 MB por vídeo, ≤ 15 MB no total). **Só aparece se houver vídeo configurado**; a página funciona igual sem ele. Produção do arquivo: [você fornece] **ou** eu monto a partir das capturas e material do jogo (A-15b) | A-11 | AC-080 | unit: orçamento; verificação do `dist` (sem `autoplay`, sem terceiro) | build; Chrome headless | M | **Vídeo pode não existir no dia** | ◐ vídeo depende de O-3 |
| A-15b | Montar o vídeo curto (ffmpeg local, a partir de `tap_the_dot/assets` e capturas) **se você decidir assim**; legenda ou transcrição nos 3 idiomas | A-15, [você] | AC-080 | tamanho e reprodução | `ffprobe`; Chrome headless | M | Sem gravação do jogo o resultado é uma apresentação de telas, não jogo em movimento | ☐ |
| A-16 | ✅ feito em 2026-12-16 (textos em rascunho para aprovação) · **Kit de imprensa** `/picoorb/imprensa/` nos 3 idiomas: textos curto e longo, fatos, logotipo, capturas e arte em alta qualidade como arquivos; `tools/media` gera os derivados com orçamento próprio (a fixar aqui e registrar no ADR-0013) | A-14 | AC-081 | unit: manifesto de arquivos (nomes, tipos, tamanhos); verificação do `dist` | build; abrir cada arquivo | M | Peso no repositório público | ☑ |
| A-17 | **Texto de busca** da página do jogo (FR-096): título e descrição por idioma com a palavra do jogo e a categoria, cabeçalhos que respondem às dúvidas; **para você aprovar** | A-14 | AC-071 | verificação de limites (título ≤ 60, descrição ≤ 160) | `run.mjs --publish` | S | Aprovação de texto | ☑ |
| A-18 | Revisão visual da S1 (caminho rápido): 360, 390, 768, 1280, 1920; estados "em breve" e "disponível" simulado; teclado e foco | A-11 a A-17 | AC-079, AC-078 | Chrome headless; captura de tela | execução manual com evidência | M | Baixo | ◐ 1280 e 390 conferidos; 360, 768 e 1920 não |
| **P1** | **[go]** Publicar a S1 em avaliação (sem medição) | A-18 | — | Publicar verde; fumaça Tech 7/7 e Games ≥ 11/11 (atualizada) | `node tools/smoke/run.mjs` | S | Reversão: `git revert` | ☐ |

### A2 · Medição e consentimento (S2)
| ID | Tarefa | Depende de | ACs | Testes | Validação | Tam. | Risco | Status |
|---|---|---|---|---|---|---|---|---|
| A-20 | `consent/state.js` (puro): ler, gravar, validar, versão do texto, vencimento de 12 meses, `localStorage` em `try/catch` (falhou = negado) | A-01 | AC-063, AC-085, AC-092 | unit: escolha válida, vencida, versão antiga, inválida, storage indisponível | `npm test` | S | Baixo | ☑ |
| A-21 | `analytics/events.js` (lista fechada de eventos e parâmetros; descarta o que sai da lista) e `analytics/ga4.js` (único ponto com o `gtag`; shim com `arguments`) | A-01 | AC-067, AC-094 | unit com `gtag` falso: só os nomes e parâmetros da lista; shim empurra `arguments` | `npm test` | M | Baixo | ☑ |
| A-22 | `consent/measure.js` (arquivo próprio): consentimento padrão negado **antes** do `gtag.js`; aplica a escolha guardada; injeta o `gtag.js` depois de `load` e ociosidade (`requestIdleCallback` com recuo para `setTimeout`); `cookie_domain: none`, `cookie_flags`, `cookie_expires` 180 dias, sinais do Google off; `page_location`/`page_referrer` fixados (origem, caminho, `utm_*`); linker só depois de `granted`; remove `_gl` da URL se negado; **apaga cookies `^_ga(_\|$)` em todo carregamento sem `granted`**; revogar = `update` negado e **depois** apagar | A-20, A-21, A-23 | AC-061 a AC-064, AC-088, AC-089, AC-092 a AC-094 | unit para as partes puras; navegador em A-28 | `npm test`; JS próprio medido (≤ 20 KB; acréscimo ≤ 3 KB) | L | **Maior risco técnico**; ver A-01 | ☑ |
| A-23 | `lib/csp.ts` (`buildCsp(site)`, `connect-src 'self'` reposto), `shared/measurement.json` (`evaluation`, `production`), esquema do identificador, `Base.astro` usando a CSP gerada e carregando `measure.js` só com identificador configurado; **sem identificador = CSP de hoje, sem script e sem faixa** | A-01 | AC-084, AC-091 | unit: CSP com/sem medição, `'self'` presente, sem `unsafe-*`, hosts só da lista; seleção avaliação/produção | `npm test`, `npm run build` | M | Lista de hosts (A-01) | ☑ |
| A-24 | `ConsentBanner` e `PrivacyPreferences` (no `Footer`, todas as páginas, inclusive legais): estados do design system §14, mesmo destaque para Aceitar e Recusar, sem deslocar o layout, `role="region"`/`role="status"`, alvos ≥ 44 px, tokens existentes; **textos nos 3 idiomas com a divulgação do modo avançado (para você aprovar)** | A-20, A-22 | AC-061, AC-063, AC-065, AC-066 | verificação do `dist`; teste de navegador (teclado, foco, CLS 0) | build; Chrome headless; axe | L | Texto e estética sensíveis; aprovação | ◐ revisado a 1280 e 390; textos aguardam aprovação |
| A-25 | **Notas de privacidade** `/privacidade/` em cada site, 3 idiomas (coleção `privacy`, versão `v` do texto): o que é medido, por quê, quem recebe, **sinais sem cookie mesmo ao recusar, com endereço de rede e dados do navegador**, base legal, transferência internacional, retenção, como recusar e revogar, e-mail, registro de hospedagem. A **Games ganha a nota** (hoje não tem); a da Tech é reescrita; links no rodapé e na faixa. **Texto para você aprovar**, e cada versão fica imutável no Git | A-24 | AC-066, AC-090 | esquema: `status: approved` obrigatório com medição ligada; paridade de idiomas | `run.mjs --publish` | M | Aprovação; base legal pede revisão jurídica (recomendada) | ☑ |
| A-26 | Instrumentar com `data-track`: e-mail de contato (com o serviço), botões de loja, links entre marcas, seletor de idioma, downloads do kit, início de vídeo; `analytics/track.js` com ouvinte delegado (sem JS em linha) | A-21, A-11, A-16 | AC-067 | unit: ouvinte e mapeamento; navegador: cada ação emite 1 evento | `npm test`; A-28 | M | Baixo | ☑ |
| A-27 | **Verificações do build** (`tools/checks`): CSP de cada página igual à esperada; **terceiros só da lista**; `preconnect`/`dns-prefetch` para o Google proibidos; bloco `application/ld+json` aceito como dado (único "script em linha" permitido); **medição ligada sem faixa, preferências, nota aprovada e CSP = falha (AC-090)**; orçamento de JS inclui `measure.js`; novas coleções entram na paridade de idiomas (AC-087) | A-23, A-25 | AC-084, AC-087, AC-090 | unit: casos positivos e negativos de cada regra (mutação na CSP e nos textos) | `npm test`; `run.mjs --publish` | M | Regras novas podem reprovar páginas atuais | ☑ |
| A-28 | **Verificação em navegador** `npm run verify:browser` (Chrome headless): estados inicial, recusado, revogado, aceito, escolha vencida e versão trocada; dois sites (aceitar em `games`, recusar em `tech`); cookies de medição em `document.cookie`; `Set-Cookie`; requisições só da lista e com estado negado; **ordem real** (consentimento antes do Google); nenhuma outra chave em `localStorage`/`sessionStorage`/IndexedDB; nomes de evento e URLs enviados; UTM preservada ao aceitar na própria página; violações de CSP. Versão **com o Google real** = **portão de publicação (AC-095)**; versão com o Google bloqueado roda na CI | A-22, A-23, A-24, A-26 | AC-061 a AC-065, AC-067, AC-069, AC-088 a AC-095 | é o próprio teste de integração | `npm run verify:browser` | L | Rede e Google real tornam o teste frágil; a CI usa a versão bloqueada | ☑ |
| A-29 | Lighthouse: na CI **com o Google bloqueado** (orçamento próprio, determinístico); tarefa semanal agendada **com o Google real** que abre issue se desempenho < 90 ou houver violação de CSP | A-28 | AC-083, AC-084 | execução da CI | `npm run lighthouse`; workflow semanal | M | Flakiness da rede | ☑ |
| A-2A | **Roteiro de configuração do GA4** em `docs/marketing/medicao.md`: criar as duas propriedades, fluxo de dados com os dois endereços, retenção de eventos 2 meses, sinais e personalização desativados, compartilhamento de dados desligado, medição aprimorada **desligada**, "Redact data", filtros de tráfego interno e de desenvolvedor, lista de referências indesejadas, termos de tratamento de dados, eventos de conversão, 2FA | A-00 | AC-068 | revisão sua | leitura | S | Passos dependem da interface do Google | ☑ |
| A-2B | [você] Criar as **duas propriedades GA4** e passar os identificadores `G-…`; eu gravo em `shared/measurement.json` | A-2A | AC-091 | — | conferir no DebugView (A-2C) | S | **Bloqueia o P2** | ☐ |
| A-2C | Conferir no **DebugView** da propriedade de avaliação: eventos da lista, sem eventos automáticos, UTM, ligação entre domínios | A-2B, A-28 | AC-067, AC-069, AC-089 | evidência por captura | manual | S | Depende de A-2B | ☐ |
| **P2** | **[go]** Publicar a S2 em avaliação, com a propriedade de avaliação: faixa, preferências, notas e CSP **juntas** | A-25, A-27, A-28 (com o Google real), A-2B | AC-090, AC-091 | Publicar verde; fumaça; A-28 com o Google real passou **antes** do push | `npm run verify:browser`; `node tools/smoke/run.mjs` | S | Reversão: `shared/measurement.json` vazio desliga tudo (cookies já gravados persistem até vencer, limite conhecido) | ☐ |

### A3 · Base de SEO (S3)
| ID | Tarefa | Depende de | ACs | Testes | Validação | Tam. | Risco | Status |
|---|---|---|---|---|---|---|---|---|
| A-30 | `seo/meta.ts` e `Base.astro`: Open Graph, Twitter Card, `og:locale` e alternados, título ≤ 60 e descrição ≤ 160, imagem de compartilhamento por página | A-17 | AC-071, AC-072 | unit: limites e campos | `npm test`, `npm run build` | M | Baixo | ☑ |
| A-31 | `seo/jsonld.ts`: `Organization`, `WebSite`, `VideoGame`+`MobileApplication`, `BreadcrumbList`, `FAQPage` (só com perguntas visíveis), **sempre do mesmo conteúdo da página**; sem `aggregateRating` nem `review` | A-14, A-30 | AC-073 | unit: cada afirmação existe no texto da página; **falha se houver nota** | `npm test`; validador do Schema.org (manual) | M | Validação externa manual | ☑ |
| A-32 | **Imagens de compartilhamento** 1200×630 por marca, idioma e página-chave: `tools/brand/og.mjs` (Chrome headless com as fontes do site + `sharp` para JPEG ≤ 200 KB), saída em `public/img/og/`, texto alternativo no conteúdo; declarar `sharp` e `puppeteer-core` como dependências de desenvolvimento | A-30 | AC-072 | verificação: existe, mede 1200×630, ≤ 200 KB | `node tools/brand/og.mjs`; `run.mjs` | M | Dependências já presentes (licenças a registrar) | ☑ |
| A-33 | `robots.txt` por modo (`evaluation`: `Allow: /` sem bloquear e **sem** `Sitemap`; `production`: com `Sitemap`); sitemap só com URLs indexáveis; arquivo ou `meta` de verificação do Search Console (token [você], A-35) | A-30 | AC-070 | unit: conteúdo por modo | `run.mjs --publish` | S | Bloquear no `robots.txt` esconderia o `noindex` do robô | ☑ |
| A-34 | **Verificações de SEO no `dist`**: título e descrição únicos e dentro do limite, um `<h1>`, `canonical` e `hreflang` recíprocos, imagem de compartilhamento existente e do tamanho certo, JSON-LD que parseia **e coincide com o texto visível**, sitemap sem `noindex` | A-30, A-31, A-32, A-33 | AC-071, AC-073, AC-087 | unit: positivos e negativos (mutação) | `npm test`; `run.mjs --publish` | M | Regras novas podem reprovar páginas atuais | ☑ |
| A-35 | [você] Criar as propriedades do **Search Console por prefixo de URL** (`https://marcic.tech/`, `https://games.marcic.tech/`) e passar os tokens; eu publico a verificação e, **depois do A-65**, envio os sitemaps. Teste de cartões em redes e mensageiros | A-33 | AC-072, AC-074 | evidência manual | Search Console; testes de cartões | S | Depende de você | ☐ |
| **P3** | **[go]** Publicar a S3 | A-34, A-35 (verificação) | AC-070, AC-077 (parcial) | Publicar verde; fumaça com `robots.txt`, sitemap, cartão, JSON-LD | `node tools/smoke/run.mjs` | S | Reversão por `git revert` | ☐ |

### A4 · Páginas da Tech (S4)
| ID | Tarefa | Depende de | ACs | Testes | Validação | Tam. | Risco | Status |
|---|---|---|---|---|---|---|---|---|
| A-40 | Coleções `services` e `cases`; modelos `ServicePage` (problema, quando faz sentido, 3 a 4 passos, 4 a 6 perguntas, e-mail com assunto) e `CasePage`; rotas `/servicos/<nome>/` e `/casos/picoorb/` nos 3 idiomas; sitemap; JSON-LD de `BreadcrumbList` e `FAQPage` | A-31, A-34 | AC-075, AC-076, AC-086 | esquema: estrutura e 4 a 6 FAQ; criar um serviço de teste só com arquivos de conteúdo (AC-086) | `npm run build`; `run.mjs --publish` | L | Estrutura trilíngue | ☑ |
| A-41 | **Redigir os textos**: 4 serviços × 3 idiomas (com "como trabalhamos" e FAQ) e o caso PicoOrb × 3; só afirmo o que está verificado (sem números inventados); **entrega em lotes para você aprovar**; verificação de termos de controle (§9.1 da especificação) | A-40 | AC-075, AC-076 | verificação de termos (explicação na mesma frase) | `run.mjs --publish` | L | **Maior volume de aprovação; alvo 12-29** | ◐ rascunho, aguarda aprovação |
| A-42 | Home da Tech: linhas de serviço levam às páginas; faixa do caso leva a `/casos/picoorb/`; contato continua a um clique; ajuste de navegação | A-40 | AC-075 | verificação de links no `dist` | build; Chrome headless | S | Baixo | ☑ |
| **P4** | **[go]** Publicar a S4 | A-41 aprovados | — | Publicar verde; fumaça | `node tools/smoke/run.mjs` | S | Reversão por `git revert` | ☐ |

### A5 · Planos (documentos)
| ID | Tarefa | Depende de | ACs | Testes | Validação | Tam. | Risco | Status |
|---|---|---|---|---|---|---|---|---|
| A-50 | `docs/marketing/lancamento-picoorb.md`: calendário de 3 semanas antes a 4 depois de 2027-01-08; **pré-registro (Google Play) e pré-venda (App Store)** como alavancas (ação sua nas lojas); canais orgânicos (loja, comunidades, vídeo curto, imprensa de nicho, criadores pequenos sem pagamento), conteúdos prontos com UTM e QR, metas de instalação propostas | A-13, A-16 | AC-082 | revisão sua | leitura | M | "Agressivo" sem verba: limite de alcance explícito | ☑ |
| A-51 | `docs/marketing/captacao-tech.md`: público, mensagem, palavras-chave em pt-BR, canais sem verba (busca, LinkedIn, indicações e parcerias, diretórios, o PicoOrb como prova), cadência em 1 a 2 h por semana, metas de 90 dias, ritual mensal | A-40 | AC-082 | revisão sua | leitura | M | Depende das respostas sobre o cliente-alvo e as redes (discovery §9) | ☑ |
| A-52 | Finalizar `docs/marketing/medicao.md`: convenção de **UTM**, o que cada painel mostra (GA4, Search Console, App Store Connect, Play Console), os 6 números do relatório mensal | A-2A | AC-082, AC-069 | revisão sua | leitura | S | Baixo | ☑ |

### A6 · Endurecimento e documentação
| ID | Tarefa | Depende de | ACs | Testes | Validação | Tam. | Risco | Status |
|---|---|---|---|---|---|---|---|---|
| A-60 | **`/visual-qa`** (Tier 2) em todas as rotas novas e alteradas, nos estados inicial/recusado/aceito, 360 a 1920 px, teclado, 200% de texto, leitor de tela possível, axe, CLS, Lighthouse **com o Google real**; pontuação ≥ 4,0 e nenhum defeito crítico | P2 a P4 | AC-065, AC-083 | relatório em `docs/design/visual-qa.md` | execução manual com evidência | L | Pode exigir correção de layout da faixa | ☐ |
| A-61 | **Fixar os orçamentos** de peso e de terceiros com a medição real da primeira entrega (NFR-021) e registrar no ADR-0009 e no design system; se Lighthouse < 90 nos dois estados, **parar e propor o recuo** (modo básico no primeiro carregamento), sem decidir por você | A-60 | AC-083 | medição registrada | `npm run lighthouse` | S | Pode forçar decisão sua | ☐ |
| A-62 | Revisão de engenharia da mudança inteira (`/eng-review`: código, segurança e testes) e correção dos achados | A-60 | todos | relatório | revisão | M | Achados podem exigir retrabalho | ☐ |
| A-63 | **Documentação**: arquitetura "como construída", ADRs (adendos dos fatos verificados), design system §14, requisitos (notas), README, `docs/sdd-status.md`, memória | A-62 | — | — | leitura | M | Baixo | ☐ |
| A-64 | **Lista de prontidão para indexar (FR-091)** executada com evidência: FR-083 a FR-088 em produção; sitemap e `robots.txt` corretos; Search Console verificado; faixa e notas funcionando; nenhuma página de compatibilidade indexável por engano; textos aprovados; A-28 com o Google real verde | P3, P4, A-61 | AC-077 | checklist com evidência | `run.mjs --publish`; fumaça | S | Baixo | ☐ |

### A7 · Indexação e lançamento
| ID | Tarefa | Depende de | ACs | Testes | Validação | Tam. | Risco | Status |
|---|---|---|---|---|---|---|---|---|
| A-65 | **[go] Liberar a indexação (o "T-91")**: em **uma mudança só**, `release-mode.json` sai do modo de avaliação (sem `noindex`), `shared/measurement.json` passa à propriedade de produção, `robots.txt` ganha a linha do sitemap, publicação em `main`, envio dos sitemaps no Search Console. **Prazo duro: 2027-01-03** (depois o `Publicar` falha). Reversão: `git revert` e reaplicar o modo de avaliação | A-64, [você: go] | AC-077, AC-091 | Publicar verde; fumaça; páginas sem `noindex`; propriedade correta nos pings | `node tools/smoke/run.mjs`; conferência no DebugView | S | Indexar com algum defeito. A lista de prontidão (A-64) existe para evitar | ☐ |
| A-70 | **Dia do lançamento (2027-01-08)**, junto do T-92 do plano anterior: `picoorb.yaml` para `state: available` com as duas URLs de loja, publicação e fumaça; **o "go" de `main` continua sendo seu** | A-65, [você: links das lojas] | AC-078 | fumaça; os botões levam às fichas certas | `node tools/smoke/run.mjs` | S | Links atrasados | ☐ |

## 2A. Dependências suas
| # | O que | Para quê | Prazo | Se atrasar |
|---|---|---|---|---|
| O-1 | Criar as **2 propriedades GA4** e passar os `G-…` (A-2B) | P2 | **12-19** | P2 vira 12-27; a landing já terá ido em P1 |
| O-2 | **Aprovar a faixa e as 2 notas de privacidade** (rascunho meu em 12-19) | P2, AC-090 | **12-22** | A medição **não** entra; o build impede |
| O-3 | **Vídeo do PicoOrb:** fornecer o arquivo ou autorizar a montagem a partir das capturas | A-15b | **12-18** | Landing sai sem vídeo (a página funciona igual) |
| O-4 | **Search Console** por prefixo de URL: passar os tokens | A-33, A-35 | 12-24 | Verificação e envio de sitemaps atrasam; indexação (A-65) idem |
| O-5 | **Aprovar textos do PicoOrb** (FAQ, busca, imprensa) | P1 em `approved`; sem aprovação sobem como `draft` (modo de avaliação permite) | 12-21 | P1 sobe com `draft`; indexar exige `approved` |
| O-6 | **Aprovar textos da Tech** (4 serviços, caso) | P4 | **12-29** | P4 sai sem as páginas; indexação segue |
| O-7 | **Decidir** as proteções opcionais (fuso europeu e Global Privacy Control) | A-22 | 12-18 | Seguem **desligadas** (padrão) |
| O-8 | **Revisão jurídica** da base legal e da transferência internacional (recomendada) | A-25 | 12-28 | Segue sem; fica registrado como risco aceito |
| O-9 | **Classificação etária** do jogo nas lojas (menores) | Nota de privacidade | 12-28 | Fica como lacuna registrada |
| O-10 | **Selos oficiais** das lojas: autorização por arquivo (FR-048) | A-11 | 12-28 | Botões de texto com a marca |
| O-11 | Responder a pergunta do cliente-alvo da Tech e as redes existentes (discovery §9) | A-51 | 12-26 | O plano da Tech usa as suposições registradas |
| O-12 | **Pré-registro** no Google Play e **pré-venda** na App Store (ação nas lojas) | A-50 | 12-24 | Perde-se captação antes do lançamento |
| O-13 | **Autorizar cada publicação** (P1 a P5) e os **links das lojas** (01-06 a 01-08) | P1 a P5, A-70 | por evento | Nada sobe sem o "go" |

## 3. Dependências novas
| Pacote/serviço | Por quê | Licença | Alternativas |
|---|---|---|---|
| `sharp` 0.35.6 (só dev) | JPEG das imagens de compartilhamento | Apache-2.0 (a binária inclui libvips; **registrar a licença dos binários em A-32**) | `ffmpeg` (já usado) |
| `puppeteer-core` 26.2.0 (só dev) | Renderizar os cartões e rodar o teste de navegador com o Chrome instalado | Apache-2.0 | Playwright (nova dependência maior) |
| Gerador de QR (proposta: `qrcode-generator`, só dev) | QR em SVG, offline | **A conferir em A-13** (MIT, sem dependências, manutenção, tamanho) | Escrever o codificador (descartado) |
| Google Analytics 4 / `gtag.js` | Medição decidida (ADR-0009) | Termos do Google | Contador sem cookie (rejeitado por você) |
| `ffmpeg` (já usado) | Vídeo e derivados | LGPL/GPL conforme a build local | — |
Nenhuma entra no JavaScript do site além do `gtag.js` do Google; versões exatas no lockfile.

## 4. Riscos, mitigações e reversão
| # | Risco | Mitigação | Reversão |
|---|---|---|---|
| P-1 | **Aprovações de texto** no calendário curto (faixa, 2 notas, FAQ, imprensa, 4 serviços, caso) | Lotes e rascunhos adiantados; ordem por prioridade; o que atrasar eu aviso e proponho cortar, **você decide** | — |
| P-2 | O Google se comporta diferente do documentado (linker, nome do cookie, hosts) | **Spike A-01 antes de implementar**; ADR ajustado com aviso | FR-080 degrada para dois fluxos na mesma propriedade |
| P-3 | Lighthouse < 90 com o `gtag.js` | Carregamento tardio; medir em A-61; recuo proposto a você | Modo básico no primeiro carregamento (decisão sua) |
| P-4 | Medição publicada sem textos aprovados | Build falha (AC-090) | `shared/measurement.json` vazio |
| P-5 | Cookie de medição antigo | Apagado em todo carregamento sem `granted` | — |
| P-6 | Modelagem do GA4 não ativa no tráfego orgânico | Aceito (ADR-0009); painéis das lojas e Search Console | — |
| P-7 | **Prazo duro de 01-03** do modo de avaliação | A-64 e A-65 reservados com folga; se faltar, estender `until` com seu aviso | Estender `until` |
| P-8 | Teste com o Google real é frágil | CI bloqueia o Google; o real é portão manual antes de cada publicação com medição | — |
| P-9 | Vídeo inexistente no dia | Componente e orçamento prontos; A-15b se você decidir | A página funciona sem ele |
| P-10 | Regras novas do `dist` reprovam páginas atuais | Corrigir páginas e regras no mesmo incremento; cada regra com teste positivo e negativo | — |
| P-11 | Repositório público: ativos de imprensa e vídeo pesam | Orçamentos por tipo; derivados leves; nada de segredo | `git revert` |
| P-12 | **Publicação = produção** | Cada P pede "go"; fumaça logo depois; reversão por `git revert` em cerca de 1 minuto de fluxo | `git revert <faixa>` e push |
| P-13 | Captação "agressiva" × 1 a 2 h por semana e sem verba | Eu produzo antes do lançamento tudo o que dá para produzir; o plano de cadência respeita seu tempo; verba, tempo ou canais pagos = **nova decisão e nova especificação** | — |
| P-14 | Rollback da medição não apaga cookies já gravados | Limite conhecido; vencem em 180 dias | — |

## 5. Definition of Done
Por incremento: tarefas feitas; testes escritos e passando (`npm test`, `npm run typecheck`, `npm run build`, `node tools/checks/src/run.mjs --publish`, `npm run lint:html`, `npm run verify:browser` quando houver); nenhum aviso novo; ACs do incremento verificados com evidência; commit proposto a você.
Do plano todo:
- [ ] Todas as tarefas A-00 a A-70 concluídas (ou cortadas **por decisão sua**, registradas)
- [ ] Testes escritos e passando (comandos executados e saída vista)
- [ ] Lint, tipos e verificações do `dist` limpos; nenhuma origem de terceiro fora da lista do ADR-0010
- [ ] **A-28 com o Google real passou antes de cada publicação com medição** (AC-095)
- [ ] Cada AC (061 a 095) verificado com evidência vinculada (§6)
- [ ] `/visual-qa` rodado (Tier 2): pontuação ≥ 4,0, nenhum defeito crítico; `docs/design/` atualizado
- [ ] Orçamentos de desempenho e de terceiros **medidos e fixados** (A-61)
- [ ] Revisão de engenharia e segurança feita e achados tratados (A-62)
- [ ] Docs e ADRs descrevem o que foi construído; `docs/sdd-status.md` e memória atualizados
- [ ] Lista de prontidão (A-64) executada; A-65 só com o seu "go"

## 6. Cobertura dos critérios de aceitação
| AC | Tarefa(s) | AC | Tarefa(s) |
|---|---|---|---|
| AC-061 | A-22, A-24, A-28 | AC-079 | A-12, A-13, A-18 |
| AC-062 | A-22, A-26, A-28, A-2C | AC-080 | A-15, A-15b |
| AC-063 | A-20, A-22, A-24, A-28 | AC-081 | A-16 |
| AC-064 | A-22, A-28 | AC-082 | A-50, A-51, A-52 |
| AC-065 | A-24, A-28, A-60 | AC-083 | A-29, A-60, A-61 |
| AC-066 | A-24, A-25, A-60 | AC-084 | A-23, A-27, A-29 |
| AC-067 | A-21, A-26, A-28, A-2C | AC-085 | A-20 |
| AC-068 | A-2A, A-2B | AC-086 | A-40 |
| AC-069 | A-13, A-28, A-2C, A-52 | AC-087 | A-27, A-34 |
| AC-070 | A-33 | AC-088 | A-22, A-28 |
| AC-071 | A-14, A-17, A-30, A-34 | AC-089 | A-22, A-28, A-2C |
| AC-072 | A-30, A-32, A-35 | AC-090 | A-25, A-27, P2 |
| AC-073 | A-31, A-34 | AC-091 | A-23, A-2B, A-65 |
| AC-074 | A-35 | AC-092 | A-20, A-22, A-28 |
| AC-075 | A-40, A-41, A-42 | AC-093 | A-22, A-28 |
| AC-076 | A-40, A-41 | AC-094 | A-21, A-22, A-28 |
| AC-077 | A-64, A-65 | AC-095 | A-28, P2 |
| AC-078 | A-10, A-11, A-70 | | |
