# Arquitetura: SEO, medição, consentimento e conversão (PicoOrb e Marcic Tech)

- Status: **Aprovada pelo usuário em 2026-12-16** ("Sim"). As decisões em aberto do §9 seguem com o padrão proposto até ele responder. Extensão de [sites-marcic.md](sites-marcic.md); o que não está aqui continua como lá.
- Especificação: [seo-analytics-acquisition.md](../requirements/seo-analytics-acquisition.md) rev. 5.1 (aprovada com alterações em 2026-12-16)
- ADRs propostos: [0009 medição](../adr/0009-medicao-ga4-consent-mode-avancado.md) · [0010 CSP e terceiros](../adr/0010-csp-e-terceiros.md) · [0011 consentimento e escopo dos cookies](../adr/0011-consentimento-e-cookies.md) · [0012 SEO e dados estruturados](../adr/0012-seo-e-dados-estruturados.md) · [0013 ativos de conversão](../adr/0013-ativos-de-conversao.md)
- Escopo de UI: Tier 2, dentro do design system aprovado; componentes novos em [design-system.md §14](../design/design-system.md) (item de aprovação próprio). Sem nova direção visual.

## 1. Drivers
| Driver | Origem | Efeito na arquitetura |
|---|---|---|
| Medição no **modo avançado** do Consent Mode: o Google recebe sinais sem cookie mesmo ao recusar | D-7, FR-075 | É a primeira vez que há terceiro no site; precisa de fronteira (adaptador), lista fechada de endereços e divulgação ao visitante |
| **0 cookies** antes de aceitar, depois de recusar e depois de revogar | NFR-019 | O cookie do GA4 não pode vazar entre os dois endereços; apagar na revogação |
| CSP estrita (`script-src 'self'`) | NFR-020, ADR-0001 | CSP passa a ser **gerada por site**, com a lista do Google só onde há medição |
| Sem JS em linha (CSP) | ADR-0001 | O consentimento padrão tem de vir de arquivo próprio, **antes** do script do Google |
| JS próprio ≤ 20 KB; Lighthouse ≥ 90 nos dois estados | NFR-021 | Script do Google carregado **depois** da renderização e da ociosidade; orçamento de terceiros medido e fixado |
| Landing do PicoOrb primeiro; tudo o que está descrito é Must; congelamento em 2027-01-04 (19 dias) | D-8, D-9 | Entrega em fatias verticais na ordem da §10; conteúdo trilíngue e aprovações são o caminho crítico |
| Custo zero e sem servidor | ADR-0001 | Nada de proxy nem GTM no servidor; tudo estático |
| Sem formulário, sem captura de e-mail, sem pixels de anúncio, sem verba | D-2, D-9 | Conversão = botão de loja, QR, e-mail de contato; medição só de GA4 |
| Conteúdo e marcação **fiéis**: sem nota inventada | FR-086, AC-073 | JSON-LD gerado do **mesmo** conteúdo que a página exibe |
| Adicionar página nova só com arquivos de conteúdo | NFR-026 | Coleções de conteúdo e modelos de página |

## 2. Visão geral
Continua sendo um **monólito modular estático** (Astro, `packages/ui` compartilhado). Não há back-end e não haverá. A novidade é uma **fronteira com um fornecedor** (Google) e quatro módulos em `packages/ui`.

```mermaid
flowchart LR
  V[Visitante] -->|HTTPS| T[marcic.tech GitHub Pages]
  V -->|HTTPS| G[games.marcic.tech GitHub Pages]
  T -. "sinais e eventos (consentimento negado ou concedido)" .-> GA[(Google Analytics 4 e googletagmanager.com)]
  G -. "idem" .-> GA
  O[Proprietário] -->|commit e go| R[(Repositório público)]
  R -->|Publicar| T
  R -->|Publicar| G
  O -->|painéis| GA
  O -->|painéis| SC[Search Console]
  SC -. rastreia e indexa .-> T
  SC -. rastreia e indexa .-> G
  L[App Store e Google Play] <-->|botões, QR| G
```

```mermaid
flowchart TB
  subgraph packages/ui
    CFG[config e shared/measurement.json] --> CSP[lib/csp.ts: gera a CSP]
    CFG --> BASE[layouts/Base.astro]
    CSP --> BASE
    SEO[seo/: meta, og, jsonld] --> BASE
    CONSENT[consent/state.js: estado e versão] --> MEASURE[consent/measure.js: padrão negado, injeta gtag, aplica a escolha]
    MEASURE --> ADAPTER[analytics/ga4.js: único ponto que fala com o gtag]
    EVENTS[analytics/events.js: lista fechada e validação] --> ADAPTER
    BANNER[ConsentBanner e PrivacyPreferences] --> CONSENT
  end
  CONTENT[(content/*: YAML por idioma)] --> SEO
  CONTENT --> PAGES[páginas e modelos]
  TOOLS[tools/brand e tools/media: imagens de compartilhamento, QR, derivados] --> ASSETS[(public/ ativos commitados)]
  PAGES --> DIST[dist estático]
  BASE --> DIST
  ASSETS --> DIST
```

**Regras de dependência:** `analytics/events.js` (a lista fechada) não conhece o Google; só `ga4.js` importa o `gtag`; páginas e componentes **nunca** chamam `gtag`, só marcam elementos com `data-track`. `consent/state.js` é puro (sem DOM), testável sem navegador. A CSP nasce de uma função pura a partir da configuração do site.

### 2.1 Fluxo de uma página com medição
1. HTML estático, com CSP **gerada** para o site (§5). Sem JS em linha.
2. `measure.js` (arquivo próprio, `defer`) lê a escolha guardada (`localStorage`), **define o consentimento padrão** (tudo negado, ou `analytics_storage` concedido se a escolha válida for "aceito"), configura o gtag (`cookie_domain: none`, sinais desativados, ligação entre domínios) e só então, depois do `load` e de ociosidade, **injeta** o `gtag.js`. Ordem garantida por código, não por posição no HTML.
3. Sem escolha válida: `ConsentBanner` aparece (sem deslocar o layout). **Aceitar** → `consent update` concedido e escolha gravada. **Recusar** → gravada; o consentimento fica negado. O Google continua recebendo sinais sem cookie (modo avançado), e a faixa **diz isso**.
4. Cliques marcados com `data-track` viram eventos pela lista fechada; qualquer nome ou parâmetro fora da lista é descartado (e falha um teste).
5. "Preferências de privacidade" (rodapé) reabre a escolha; **revogar** nega o consentimento (primeiro) e depois apaga os cookies `_ga` e `_ga_<ID>` do próprio endereço. **Em todo carregamento sem estado concedido** os cookies de medição que existirem também são apagados.

## 3. Escolhas de tecnologia
| Concern | Escolha | Alternativas | Racional | ADR |
|---|---|---|---|---|
| Medição | **GA4 por `gtag.js` direto**, atrás de um adaptador, Consent Mode v2 **avançado** | GTM (contêiner); contador sem cookie (Plausible, Umami); GA4 pelo servidor (precisa de servidor); só painéis das lojas | Decisão do proprietário. `gtag.js` direto: menos código de terceiro e **nenhum contêiner editável fora do Git** (a origem do Google é a mesma do GTM); só 10 eventos fixos, sem necessidade de contêiner | 0009 |
| CSP e terceiros | CSP `<meta>` **gerada por site**, lista fechada do Google só onde há medição | CSP fixa permissiva; sem CSP; cabeçalho real (impossível no GitHub Pages) | Mantém `self` onde não há medição; um único lugar define a lista | 0010 |
| Consentimento | Módulo próprio ≤ 3 KB, `localStorage` **por site**, escolha versionada | Plataforma de consentimento de terceiro (CMP); cookie compartilhado em `.marcic.tech` | CMP traria mais terceiros, peso e custo; cookie compartilhado quebraria "recusar aqui = nenhum cookie meu aqui" | 0011 |
| Escopo dos cookies | `cookie_domain: none` (cookie só do endereço), ligação entre domínios para a visão unificada | `auto` (cookie em `.marcic.tech`) | `auto` deixaria um cookie de medição em `marcic.tech` para quem aceitou só em `games` (fere AC-089) | 0011 |
| SEO | Metadados e JSON-LD **gerados do conteúdo**; `robots.txt` e sitemap por modo de publicação | Marcação escrita à mão por página; plugin SEO de terceiros | Elimina divergência entre marcação e texto visível (AC-073) | 0012 |
| Imagens de compartilhamento | Renderizadas **offline** por script (Chrome headless, já usado nas verificações) e **commitadas** como JPEG ≤ 200 KB | Gerar no build; serviço externo de imagens | Build e CI sem navegador; saída revisável no Git | 0012 |
| Conversão | Dados das lojas em YAML com URL validada por esquema; página `/picoorb/baixar/` estática; QR gerado offline; vídeo próprio | Redirecionamento automático por aparelho; vídeo no YouTube; encurtador de links | Sem terceiro novo e sem surpresa para o visitante; funciona sem JS | 0013 |

**Dependências novas (todas só de desenvolvimento, nenhuma entra no JS do site):** `sharp` (Apache-2.0, já presente no `node_modules` por causa do Astro; passa a ser declarada), `puppeteer-core` (Apache-2.0, já usado nas verificações locais; passa a ser declarada) e um **gerador de QR** (proposta: `qrcode-generator`, MIT, sem dependências; **licença, tamanho e manutenção a conferir no plano**). Nenhuma biblioteca de consentimento, de analytics nem de SEO.

## 4. Dados
Continua não havendo banco de dados do site. O que nasce é **estado no navegador do visitante** e **configuração pública**:
| Dado | Onde vive | Esquema/validação | Retenção |
|---|---|---|---|
| Escolha de consentimento | `localStorage` do **próprio site**, chave `marcic-consent`: `{ v: <versão do texto>, c: "granted" \| "denied", t: <data> }` | Validada na leitura; qualquer valor inválido, ausente ou de versão antiga = sem escolha | Até 12 meses ou até mudar (FR-077) |
| Cookies de medição | `_ga`, `_ga_<ID>` do **próprio endereço** (só depois de aceitar) | Apagados na revogação com o mesmo domínio e caminho | Validade reduzida a 180 dias (proposta; a padrão do Google é 2 anos) |
| Identificadores da medição (públicos) | `shared/measurement.json`: `{ evaluation: "G-…", production: "G-…" }` | Formato `^G-[A-Z0-9]{6,}$`; falha do build se o modo exigir e estiver vazio | Git |
| Texto e versão da faixa e das notas | `sites/*/src/content/privacy/{pt-BR,en,es}/*.yaml` | Esquema Zod; `status: approved` obrigatório com medição ligada (AC-090) | Git |
| Lojas do jogo | `sites/games/src/content/games/picoorb.yaml`: `state: coming-soon \| available`, `stores.ios.url`, `stores.android.url`, `launchDate` | URL só em `apps.apple.com` ou `play.google.com`, HTTPS; `available` exige as duas | Git |
| Serviços, casos, FAQ, kit de imprensa | `sites/*/src/content/{services,cases,faq,press}/<idioma>/*.yaml` | Esquema Zod; mesmas chaves nos três idiomas; FAQ de 4 a 6 itens | Git |
| Verificação do Search Console | Arquivo `google<token>.html` ou `<meta name="google-site-verification">` | Token não é segredo; conferido pela verificação do `dist` | Git |
| Dados de uso no Google | Propriedade GA4 (fora do nosso controle) | Retenção de eventos de 2 meses (proposta), sinais desativados | Política do Google e da propriedade |

Eventos medidos (lista fechada, FR-078; parâmetros sem dado pessoal): `page_view` (idioma, site), `contact_email_click` (`service`), `brand_link_click` (`destination`: `games` ou `tech`), `store_click` (`store`, `placement`), `download_page_view`, `press_kit_download` (`asset`), `language_switch` (`to`), `video_start`, `qr_visit` (derivado da UTM), `faq_expand` (opcional). A lista e os parâmetros permitidos vivem em `events.js`.

## 5. Modelo de segurança
- **AuthN/AuthZ:** continuam não existindo contas no site. O controle é **quem escreve no repositório** e **quem acessa as propriedades do Google** (GA4 e Search Console), com verificação em duas etapas. Nenhum segredo novo: os identificadores `G-…` e o token do Search Console são públicos por natureza.
- **CSP gerada por site (ADR-0010):** sem medição, continua `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'`. Com medição, soma só: `script-src https://www.googletagmanager.com`; `img-src https://www.googletagmanager.com https://*.google-analytics.com`; `connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com` (`'self'` é reposto, porque declarar o diretivo o tiraria; a tabela de CSP do Google para GA4, conferida em 2026-12-16, também lista `https://*.google.com`, que **fica de fora** por ser amplo; o **teste com o Google real é portão de publicação** e decide o que mais entra). Sem `unsafe-inline`, sem `unsafe-eval`, sem curinga amplo. **Limite conhecido:** CSP por `<meta>` não tem `frame-ancestors` nem relatório de violações.
- **Terceiro com acesso ao DOM em todas as páginas (risco novo):** o `gtag.js` roda com os privilégios da página. Se o Google fosse comprometido, o site também seria. Não há SRI possível (o arquivo muda). **Risco aceito** pelo proprietário ao escolher o GA4; mitigações: sem formulário, sem login, sem dado sensível na página, lista fechada de endereços, sem `eval`, ensaio de violação de CSP no teste.
- **Privacidade:** o modo avançado envia sinais sem cookie ao Google mesmo ao recusar (endereço de rede e dados do navegador chegam ao servidor do Google; ele afirma não gravar o IP no GA4). **Obrigatório:** faixa e notas dizem isso com clareza; revisão jurídica da LGPD **recomendada** (decisão do proprietário: não bloqueia). **Base legal e transferência:** os sinais sem consentimento não podem se apoiar no consentimento; a nota precisa de outra base (legítimo interesse, com teste de balanceamento) e citar a transferência internacional (revisão jurídica recomendada). **Pergunta aberta do proprietário:** visitantes de `es` e `en` podem estar na União Europeia, onde sinais antes do consentimento são mais contestados. A arquitetura prevê, **desligada**, uma chave de configuração `basicModeRegions` (fuso horário do navegador) que usaria o modo básico para esses visitantes; só liga com decisão explícita (ADR-0009). Do mesmo tipo, também desligada: **respeitar `navigator.globalPrivacyControl`** (não carregar o `gtag.js` quando o sinal estiver ligado). Ambas **estreitam** o modo avançado que você pediu, por isso não as apliquei por conta própria.
- **Modelo de ameaças (STRIDE, fluxos novos):**
| Fluxo | Ameaça | Controle |
|---|---|---|
| Consentimento | **S/T** Escolha forjada ou adulterada no `localStorage` | Só o próprio visitante é afetado (sem efeito sobre outros); valor validado na leitura; inválido = negado |
| Consentimento | **R** Sem prova de que cada visitante consentiu | Escolha só no navegador (menor coleta). **Lacuna conhecida**, a revisar com o parecer jurídico |
| Medição | **I** Dado pessoal em parâmetro de evento ou na URL | Lista fechada de parâmetros em `events.js`; `page_location` e `page_referrer` fixados em código (origem, caminho e `utm_*`); medição aprimorada **desligada** na propriedade e "Redact data" ligado; teste nas **requisições reais** (nome do evento e URL), não só nas chamadas do adaptador; e-mail nunca vira parâmetro; UTM não carrega dado pessoal (convenção no guia de medição) |
| Medição | **I** Cookie vazando entre `marcic.tech` e `games.marcic.tech` | `cookie_domain: none`; AC-089 |
| Medição | **I** Identificador de ligação entre domínios (`_gl`) levado a um site sem consentimento | Linker só depois de `granted`; `_gl` removido da URL quando negado; `url_passthrough` proibido; AC-093 |
| Consentimento | **I** Cookie de medição de quem aceitou há muito (renovado pelo Google a cada página) sobrevivendo a uma escolha vencida | Apagar por prefixo em todo carregamento sem estado concedido; AC-092 |
| Script do Google | **I** Contato com o Google antes do arquivo de consentimento (`preconnect`, `dns-prefetch`) | Proibidos; verificação do `dist` |
| Medição | **I** Sinais antes do consentimento sem aviso | Divulgação obrigatória na faixa e nas notas; AC-066 |
| Medição | **T** Terceiros enviam eventos falsos com o nosso identificador (é público) | Risco aceito (poluição dos números); filtros de tráfego interno e de desenvolvedor, lista de referências indesejadas e o host como dimensão dos relatórios (**a verificar**: o GA4 não tem filtro de dados por nome do host); não afeta o site |
| Script do Google | **E/T** Comprometimento do `gtag.js` | Risco aceito (acima); sem dado sensível; CSP limita os destinos |
| CSP | **T** Origem extra liberada sem querer | `buildCsp` é função pura com teste; a verificação do `dist` compara a CSP com a lista do ADR |
| Lojas e QR | **T** URL de loja trocada por link malicioso | Esquema só aceita `apps.apple.com` e `play.google.com`; `rel="noopener"`; QR aponta sempre para o nosso `/picoorb/baixar/` |
| Redirecionamento | **T** Redirecionamento aberto | Não existe: nenhuma página lê destino de parâmetro |
| Marcação estruturada | **T** Marcação enganosa (nota inventada, preço errado) | Gerada do conteúdo; regra no código: sem `aggregateRating` até haver dado real |
| Propriedade GA4 / Search Console | **S/E** Acesso indevido à conta | Verificação em duas etapas; acesso só do proprietário; registro em `docs/sdd-status.md` |
| Publicação | **T** Medição ligada sem textos aprovados | AC-090: o build falha se a medição estiver configurada e faltar faixa, preferências, nota aprovada ou CSP |
- **Auditoria:** commits, ADRs e `docs/sdd-status.md`. Mudanças em lista de eventos, CSP, texto da faixa e identificadores passam por pull request ou commit revisado.

## 6. Integrações
| Sistema externo | Adaptador/porta | Contrato | Tratamento de falhas |
|---|---|---|---|
| Google Analytics 4 (`gtag.js`) | `analytics/ga4.js`, única importação do `gtag`; porta `Analytics { event(name, params), setConsent(state) }` | Lista fechada de eventos; ao negar, sinais sem cookie | Bloqueio de anúncios, rede ou falha do script **não** quebram a página: a medição é opcional e assíncrona, sem nova tentativa em laço; teste com um adaptador falso |
| Google Search Console | Arquivo ou `meta` de verificação; sitemap | Sitemap em `/sitemap-index.xml`; `robots.txt` aponta para ele só depois do T-91 | Falha de verificação: refazer pelo outro método; sem efeito no site |
| App Store e Google Play | `games/picoorb.yaml` (`state`, URLs) | Esquema com hosts permitidos; selos oficiais só com autorização por arquivo (FR-048) | Antes do lançamento: "Em breve" (texto). Link de loja inválido: falha do build |
| Redes de divulgação (QR, vídeos, imprensa) | Links com UTM; convenção no guia de medição | `utm_source`, `utm_medium`, `utm_campaign` | UTM malformada não quebra a página; só afeta o relatório |
| Google (consentimento) | `gtag('consent', 'default'/'update')` dentro do adaptador | `analytics_storage` negado por padrão; `ad_*` sempre negados | Falha do script = nada medido |

## 7. Transversais
- **Erros:** o build falha (esquema, hosts das lojas, medição sem textos aprovados, dados estruturados inválidos, CSP fora da lista); em produção, a medição falha em silêncio e o site continua inteiro.
- **Observabilidade:** a fumaça pós-publicação passa a conferir `robots.txt`, sitemap, Open Graph, JSON-LD que parseia e a **CSP dos dois estados**; relatório semanal agendado mede Lighthouse **com** o Google real e abre issue se cair abaixo de 90 (informativo; ver §8). Dados de uso ficam no GA4 e nos painéis das lojas.
- **Configuração:** `shared/release-mode.json` (modo) e `shared/measurement.json` (propriedade de avaliação e de produção): em `evaluation` usa a de avaliação; em `production`, a de produção; vazio = sem medição e sem faixa (AC-091). A troca é o mesmo ato do T-91.
- **CI/CD:** o fluxo atual segue (Verificações em todo push; Publicar em `main`). Acréscimos: verificações do `dist` para SEO e CSP; Lighthouse da CI **sem** o Google (bloqueado, para ser determinístico) e medição **com** o Google real na verificação semanal e no `/visual-qa`.
- **Liberação atômica:** medição, faixa, preferências, notas de privacidade novas (Tech reescrita; Games nova) e CSP entram **na mesma publicação**; a nota atual da Tech ("sem cookies nem análise") só sai nela. Os textos novos precisam da **aprovação do proprietário** antes (AC-090).
- **Acessibilidade:** faixa não modal, sem prender o foco, aceitar e recusar com o mesmo destaque e alvo ≥ 44 px, anúncio do estado por `role="status"`, sem esconder "Pausar animações".
- **Desempenho:** `gtag.js` só depois de `load` e ociosidade; imagens de compartilhamento nunca entram na primeira carga; vídeo com `preload="none"` e cartaz leve.
- **Documentos operacionais** (não são código, ficam em `docs/marketing/`): captação da Tech, lançamento do PicoOrb, guia de medição e UTM, **roteiro de configuração da propriedade GA4** (retenção, sinais, compartilhamento, filtros, ligação de domínios, eventos de conversão).

## 8. Estratégia de testes (esboço)
| Camada | O que cobre | Critérios |
|---|---|---|
| Unidade | `consent/state` (leitura, versão, expiração, inválido), `buildCsp`, validação de eventos, esquema de lojas, builders de JSON-LD | AC-063, AC-064, AC-084, AC-085, AC-067 |
| Verificações sobre `dist` (`run.mjs`) | CSP por site; ordem (arquivo de consentimento antes do script do Google); JSON-LD parseia e **coincide com o texto visível**; título e descrição únicos e dentro do limite; um `<h1>`; `canonical`/`hreflang` recíprocos; imagem de compartilhamento existe e mede 1200×630; sitemap sem `noindex`; `robots.txt`; medição sem textos aprovados = erro; terceiros **só** da lista | AC-070 a AC-073, AC-084, AC-090 |
| Navegador automático (Chrome headless) | **Ordem real** (arquivo de consentimento antes do Google); estado inicial, recusado, revogado: nenhum cookie de medição em `document.cookie`, nenhuma resposta que grave cookie no domínio do site, requisições só da lista, todas com consentimento negado (parâmetro de estado das requisições, a verificar); nenhuma outra chave em `localStorage`, `sessionStorage` ou IndexedDB; escolha vencida e versão de texto trocada apagam os cookies; aceitar **na própria página com UTM** preserva a origem; aceito: cookies só no próprio endereço, eventos da lista, nenhum parâmetro pessoal; aceitar em `games` e recusar em `tech`; violações de CSP reais; foco e teclado da faixa | AC-061 a AC-065, AC-067, AC-088, AC-089 |
| Desempenho e CSP com o Google real | Lighthouse na CI sem o Google (orçamento próprio); **teste de violações de CSP com o Google real como portão antes de publicar**; medição com o Google real no `/visual-qa` e semanal | AC-083, AC-095 |
| Manual com evidência | Teste de cartões (redes e mensageiros), validador do Schema.org e teste de resultados enriquecidos, Search Console, DebugView do GA4, leitura da faixa por pessoa não técnica | AC-066, AC-068, AC-069, AC-072 a AC-074 |
| Pós-publicação (fumaça) | Páginas novas 200, `robots.txt`, sitemap, CSP, JSON-LD, cartão | AC-070, AC-077 |

## 9. Riscos e questões em aberto
| # | Risco | Efeito | Mitigação |
|---|---|---|---|
| B1 | **Escopo total em 19 dias**: tudo Must, três idiomas, aprovações do proprietário nos textos (faixa, duas notas, 4 serviços, caso, FAQ, imprensa) | Atraso ou corte de itens | Ordem por fatias (§10); redijo tudo cedo e em lotes para você revisar; **corte só com sua decisão, avisado antes** |
| B2 | Modo avançado: sinais ao Google mesmo ao recusar; visitantes da UE em `es` e `en` | Risco regulatório (LGPD e, para a UE, ePrivacy/GDPR); reação negativa se a divulgação for fraca | Divulgação clara (FR-076/079); revisão jurídica **recomendada**; chave `basicModeRegions` pronta e desligada (decisão sua) |
| B3 | Modelagem de dados do GA4 provavelmente **não aparece** no lançamento orgânico: exige ≥ 1.000 eventos/dia negados por 7 dias **e** ≥ 1.000 usuários/dia com consentimento em 7 dos últimos 28 dias ([Google](https://support.google.com/analytics/answer/11161109)) | Quem recusa fica fora dos relatórios; o modo avançado dá pouco além de contagem aproximada | Aceito; contrapeso: painéis das lojas e Search Console, que não dependem de consentimento |
| B4 | Lighthouse ≥ 90 com o `gtag.js` | Reprovação do orçamento | Carregar depois de `load` e ociosidade; medir na 1ª entrega e **fixar** o orçamento ali; se falhar, volta ao modo básico no primeiro carregamento (decisão sua) |
| B5 | `gtag.js` por terceiro: disponibilidade, comportamento que o Google muda sem aviso | Medição quebra ou muda | Adaptador isola; fumaça semanal; a falha não afeta o site |
| B6 | AC-073: sem avaliação, o Google não dá resultado enriquecido de aplicativo | Expectativa frustrada | AC reescrito: marcação válida e fiel agora, resultado enriquecido depois que houver avaliações reais |
| B7 | **Vídeo** (FR-094) não existe ainda; depende de você ou de eu montar a partir das capturas | Item pode ficar sem vídeo no dia | Orçamento e componente prontos; a página funciona sem ele; decisão de quem produz |
| B8 | **Lojas** não publicadas até o lançamento | Botões ficam "Em breve" | Estado `coming-soon` com a data; troca por configuração no dia (publicar em `main` exige seu "go") |
| B9 | **Captação "agressiva" com 1 a 2 h por semana e sem verba** | Metas de volume podem não bater | Plano usa o que posso produzir antes do lançamento (conteúdo, páginas, kits); a cadência semanal respeita seu tempo; **se quiser verba, tempo ou canais pagos, é nova decisão e novo trecho da especificação** |
| B10 | Pré-registro (Google Play) e pré-venda (App Store) são alavancas de captação antes de 2027-01-08, mas dependem de configuração nas lojas | Perde-se captação anterior ao lançamento | Será sugerido no plano de lançamento; é ação sua nas lojas |
| B11 | Domínio do e-mail sem DMARC (A11 anterior) pode afetar a entrega das respostas aos leads | Leads sem resposta | Fora do escopo; recomendado tratar antes de a captação aumentar |

**Decisões que dependem do proprietário neste portão:**
1. **Proteções que estreitam o modo avançado** (ambas desligadas): `basicModeRegions` para fusos europeus (aproximação imperfeita) e respeitar o sinal Global Privacy Control. Manter o modo avançado para todos, como pedido, ou ligar alguma? (Recomendo ligar as duas; padrão atual: desligadas.)
2. **Duas propriedades GA4** (avaliação e produção) e o Search Console por **prefixo de URL** (sem DNS): você cria as contas e me passa os identificadores `G-…`.
3. **Retenção:** eventos 2 meses e cookie 180 dias (propostas); aceita?
4. **Vídeo do PicoOrb:** você fornece ou posso gerar a partir das capturas e do material do jogo?
5. **Revisão jurídica (LGPD):** recomendada, sobretudo para a **base legal dos sinais sem consentimento** e a transferência internacional; quem e quando, ou segue sem? Também seu: conferir a classificação etária do jogo nas lojas (menores).
6. **Itens de UI** do [design-system.md §14](../design/design-system.md) (item de aprovação próprio).

## 10. Ordem de entrega proposta (fatias verticais; o `/impl-plan` detalha)
| Fatia | Conteúdo | Por quê nesta ordem |
|---|---|---|
| S1 | **Landing do PicoOrb**: chamada para instalar, `/picoorb/baixar/`, QR, FAQ, vídeo (se houver), kit de imprensa, SEO e dados estruturados da página, cartões de compartilhamento | É o produto que lança em 2027-01-08 e o que capta jogadores (sua prioridade) |
| S2 | **Medição e consentimento**: `measure.js`, faixa, preferências, CSP por site, notas de privacidade (Tech e Games), propriedade de avaliação | Mede a S1 desde o começo; atômica (AC-090) |
| S3 | **Base de SEO** das duas marcas: `robots.txt`, sitemap, Open Graph, JSON-LD, verificações, Search Console | Prepara o T-91 |
| S4 | **Páginas da Tech**: 4 serviços e o caso PicoOrb | Depende de textos aprovados por você |
| S5 | **Planos**: lançamento do PicoOrb, captação da Tech, guia de medição e roteiro do GA4 | Documentos; o do PicoOrb primeiro |
| T-91 | Remover `noindex`, trocar para a propriedade de produção, enviar sitemaps | **Só com o seu "go"**, depois da lista de prontidão (FR-091) |

## 11. Verificado no spike A-01 (2026-12-16, Chrome headless, `gtag.js` real, identificador falso `G-ABCDE12345`, dois hosts locais)
O que o Google faz de fato, observado (não é desenho). Nada disto contrariou as ADRs; os pontos "a verificar" ficam assim:
| # | Fato observado | Efeito |
|---|---|---|
| 1 | Com a ordem "padrão negado → `config` → injetar `gtag.js` depois do `load`", **funciona**: o consentimento padrão vale desde o primeiro ping (`gcs=G100`). O shim com `arguments` é obrigatório (ADR-0009 item 3) | Confirma a ordem do §2.1 |
| 2 | **Negado:** 0 cookies; a requisição de coleta (`www.google-analytics.com/g/collect`, via `fetch`) vai com `gcs=G100` (tudo negado), `npa=1`, `pscdl=denied` e um **`cid` aleatório que muda a cada carregamento** (não é persistente). **Concedido:** `gcs=G101`, cookies `_ga` e `_ga_<ID sem "G-">` | **Divulgação mantida** ("sem identificador persistente"): o `cid` do pino negado não persiste. O nome do cookie é `_ga_` + identificador sem o `G-`; apagar por prefixo `^_ga(_\|$)` cobre os dois. O estado negado se reconhece por `gcs=G100` |
| 3 | `cookie_domain: "none"` grava o cookie **só no host** (`domain=localhost`); `cookie_expires: 15552000` dá **180 dias**; `cookie_flags: "SameSite=Lax;Secure"` aplicado | Confirma ADR-0011 |
| 4 | CSP: com `script-src https://www.googletagmanager.com` e `img-src`/`connect-src` com `https://www.googletagmanager.com` e `https://*.google-analytics.com`, **nenhuma violação**; **sem `*.google-analytics.com` em `connect-src` a coleta é bloqueada** (4 violações). Nenhum pedido a `*.google.com`, `*.analytics.google.com` nem `doubleclick` apareceu com os sinais do Google desativados | Lista da ADR-0010 confirmada **como mínima nesta configuração**; `*.google.com` e `*.analytics.google.com` **ficam de fora**. Reconfirmar com a propriedade real (AC-095) |
| 5 | **Linker:** aceitar nos dois sites e clicar no link decora a URL com `_gl` e o destino adota o **mesmo** `_ga` (visão unificada funciona). Origem aceita → destino **negado**: o link **sai decorado** (`_gl` com o identificador na URL), o destino **não** grava cookie e o pino negado dele usa **outro `cid`** (não adota o da URL). Com `page_location` fixado em origem + caminho, o `_gl` **não** aparece no `dl` | Confirma a mitigação: **remover `_gl` da URL quando negado** e fixar `page_location`. O linker precisa estar configurado **nos dois lados** (`accept_incoming`) e só quando concedido |
| 6 | **Peso:** `gtag.js` com identificador falso = **≈ 160 KB transferidos (zstd)**, 452 KB descomprimido | O ponto de partida de 150 KB para terceiros (NFR-021) era baixo: **orçamento de terceiros fixado em 175 KB** nesta entrega (A-61 confirma com o Lighthouse) |
| 7 | **Não verificável com identificador falso:** eventos automáticos da "medição aprimorada" (dependem da configuração remota da propriedade) e o recebimento no DebugView | Ficam para o A-2C, com a propriedade de avaliação real |

## 12. Como foi construído (2026-12-16)
- **Medição:** `packages/ui/src/consent/` e `analytics/` (JS puro, sem dependências), carregados só quando `shared/measurement.json` define o identificador do modo; `Base.astro` importa a faixa dinamicamente e uma integração (`integrations/prune-orphans.mjs`) apaga do `dist` os `.js` que nenhuma página alcança.
- **SEO:** `packages/ui/src/seo/`, `tools/brand/og.mjs`, `robots.txt` por modo (`pages/robots.txt.ts` em cada site), verificações em `tools/checks/src/checks/seo.mjs` e `dist.mjs`.
- **Páginas:** Games: `/picoorb/baixar/`, `/picoorb/imprensa/`; Tech: `/servicos/<nome>/` e `/casos/<nome>/` a partir das coleções `services` e `cases` (um serviço novo = três arquivos YAML), notas `/privacidade/` só com medição.
- **CI:** `verify.yml` roda `verify:browser` (Google bloqueado) e o Lighthouse; `medicao-semanal.yml` roda a verificação com o Google real toda segunda-feira.
