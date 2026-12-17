# Plano de implementação: Sites da Marcic Tech e da Marcic Games

- Status: **Aprovado pelo usuário em 2026-12-16**, com as decisões D1 a D4 (todas no padrão recomendado). **Revisão 3 (nova identidade visual, §2A) aprovada pelo usuário em 2026-12-16**, junto com a revisão 3 da especificação e a decisão D5. A implementação das tarefas R- começa quando o usuário rodar `/implement`.
- Especificação: [requirements/sites-marcic.md](../requirements/sites-marcic.md) rev. 2 · UX: [design/ux-specification.md](../design/ux-specification.md)
- Arquitetura e ADRs (aceitos): [architecture/sites-marcic.md](../architecture/sites-marcic.md) · [ADR-0001](../adr/0001-hospedagem-e-dns.md) a [ADR-0007](../adr/0007-verificacoes-e-continuidade.md)
- Design aprovado: [visual-direction.md](../design/visual-direction.md) · [design-system.md](../design/design-system.md)
- Estado de partida (reverificado em 2026-12-16): branch `main` em `04b96f9`, só `docs/` não rastreado; site atual publicado por branch (arquivos na raiz); Node 26.13.1 e npm 11.20.0 locais; `gh` autenticado.
- Este plano **não contém código**. A implementação só começa quando você rodar `/implement`.

## 0. Regras de execução deste plano
1. **Nada de `docs/` nem de código-fonte entra em `main` antes do T-37.** Hoje o GitHub Pages publica a raiz da branch `main`; um merge precoce os publicaria em `marcic.tech`. O único merge anterior é o da branch mínima `cutover/neutro` (cópia do site atual em `legacy/` e um fluxo mínimo). O T-37 é feito **cedo** (12-19 a 12-21): troca a origem do Pages para GitHub Actions publicando o site atual idêntico, e a partir daí `main` está livre e `docs/` nunca é servido. O resto do trabalho fica em `feature/sites-v2`. Toda tarefa que publica a partir de `main` depende do T-37 (conferido por script).
2. **Commits, pushes e pull requests** só quando você pedir: ao fim de cada incremento eu proponho o commit e espero o seu "go".
3. **Ações com aprovação específica** (marcadas **[aprovação]** ou **[você]** na tabela): criar o repositório `marcic-games-site`, a chave de implantação, o registro DNS `games`, a tag `legado-2026-12-16`, o cutover neutro (T-37) e a troca de origem do Pages, a proteção de `main`, o download dos selos, e a publicação dos stubs (T-71) e a do Tech novo (T-72). Aprovar este plano **não** aprova essas ações; cada uma é pedida na hora, com o comando ou valor exato, e registrada em `docs/sdd-status.md`.
4. **Fora do escopo do plano** (não serão feitos): casos e depoimentos, blog, press kit, alternância de tema (a Games é escura por desenho desde a direção visual rev. 2; a Tech é só clara), CNPJ e redes sociais (entram só como configuração opcional quando você fornecer), DMARC, renovação do domínio (lembretes no T-93).

## 1. Visão geral dos incrementos e calendário
Hoje é quarta-feira, 2026-12-16. Lançamento: sexta, 2027-01-08. Congelamento: 2027-01-04. A pré-venda da iOS é publicada até 2027-01-06. O calendário abaixo considera os feriados de 24–25/12 e 31/12–01/01 como dias de pouco trabalho (**premissa**: você confirma sua disponibilidade).

| # | Incremento | Valor entregue | Período | Marco |
|---|---|---|---|---|
| I0 | Preparação | Branch limpa e fatos confirmados | 12-16 → 12-17 | — |
| I1 | Esqueleto | Dois sites × 3 idiomas, tokens e componentes básicos, em local | 12-17 → 12-19 | **M0 (12-19): portão do spike do Astro** |
| I2 | Verificações | CI, verificações próprias e fumaça de produção | 12-18 → 12-21 | — |
| I3 | Cutover neutro e Games com as páginas legais no ar | Pages por Actions com o site atual idêntico; `games.marcic.tech` com política, suporte e `app-ads.txt` | 12-19 → 12-23 | **M1 (12-23): Games canônico no ar e verificado** |
| I4 | Identidade (em paralelo, caminho crítico) | Símbolos aprovados e arquivos finais | 12-17 → 12-28 | **M2 (12-22): propostas · M3 (12-24): escolha** |
| I5 | Games completo | Início, PicoOrb, capturas, selos, modelo de jogo | 12-23 → 12-30 | — |
| I6 | Tech | Conteúdo, traduções aprovadas, páginas | 12-26 → 01-02 | **M5 (01-02): conteúdo aprovado nos 3 idiomas** |
| I7 | Migração | Stubs das URLs antigas e `app-ads.txt` em `marcic.tech` logo após o M1; lojas e AdMob atualizados; Tech novo no ar quando pronto | 12-24 → 01-02 | **M4 (meta 12-28, limite 12-30): lojas e AdMob atualizados** |
| I8 | Endurecimento e QA | Acessibilidade, desempenho, `/visual-qa` ≥ 4,0 | 01-02 → 01-06 | **M6 (01-04): congelamento** |
| I9 | Lançamento | Verificação final e virada para "disponível" | 01-04 → 01-08 | **M8 (01-07): verificação final · M9 (01-08): lançamento** |

**Caminho crítico:** T-10 → T-11 (portão) → T-12 → T-13 → T-33 → T-34 → T-35 (M1) → T-36 → T-73 (lojas) → T-82 → T-91 → T-92. Em paralelo e também crítico para o M1: T-01 → T-37 (cutover neutro, cedo), T-10 → T-30 → T-31 (certificado, com folga de 24 h) e T-20 → T-21 → T-32 (publicação). A troca nas lojas depende do M1 e do ensaio de reversão, **não** do Tech novo. Em paralelo e igualmente crítico: T-40 → T-41 (símbolos) → T-42 → T-62 e T-82, e T-60 → T-61 → M5 (textos aprovados por você).
**Folga:** o lançamento depende de coisas fora do código (certificado, aprovação das lojas, suas revisões). Por isso o Games legal sobe cedo (M1 em 12-23), a troca nas lojas fica a uma semana ou mais do prazo de 01-06 e não espera o texto e as traduções da Tech.

## 2. Tarefas
Legenda de tamanho: S ≤ 2 h; M ≤ meio dia; L ≥ 1 dia. Os comandos `npm run …` são criados nas tarefas T-10 a T-22 (ainda não existem). **[aprovação]** = peço sua autorização específica antes; **[você]** = ação sua.

| ID | Tarefa | Depende de | ACs | Testes | Comandos de validação | Tam. | Risco | Estado |
|---|---|---|---|---|---|---|---|---|
| T-01 | Higiene do repositório: remover do `docs/` a história da origem do nome e os trechos que a mencionam (decisão D1: `brand-brief.md`, `visual-direction.md` e a linha correspondente de `sdd-status.md`), criar a branch `feature/sites-v2` a partir de `main` e commitar só lá | — | — | Verificação: a busca pelo sobrenome de origem e por referências à família do fundador em `docs/` não retorna nada (padrão com colchetes para a própria linha não casar; os arquivos ainda não estão no Git, então `git grep` não serve) | `grep -rniE "marci[c]ano|espos[a]|família d[a]" docs` | S | Um merge precoce de `docs/` em `main` o publicaria em `marcic.tech/docs/` enquanto o Pages for por branch (regra 1) | ☑ |
| T-02 | Confirmar na documentação oficial: (a) regra do rastreador do AdMob para `app-ads.txt` (domínio do site do desenvolvedor); (b) **quais campos da ficha podem ser editados sem nova submissão** enquanto a iOS está em pré-venda (URL de privacidade, de suporte, site do desenvolvedor) e no Google Play; (c) versão do Node para a CI. Registrar o resultado (e o prazo de revisão que isso implica para o T-73) no ADR-0006 e em `.node-version` | — | AC-036 | Registro em ADR; sem teste automático | Leitura da documentação (navegador) | S | Campo travado por versão: a troca exigiria nova revisão e muda o prazo do T-73 | ☑ |
| T-10 | Workspace npm: `package.json` com workspaces (`packages/ui`, `sites/tech`, `sites/games`, `tools/*`), `.node-version`, `package-lock.json`, TypeScript estrito, `.gitignore`, scripts `build`, `typecheck`, `verify`, `verify:browser`, `smoke` | T-01 | AC-054 | Script `verify` roda (vazio) em CI local | `npm ci && npm run typecheck` | S | Versão do Node incompatível com Astro 7 | ☑ |
| T-11 | **Spike do esqueleto (decisão do ADR-0002):** 2 sites × 3 idiomas com uma página cada, build estático, `inlineStylesheets: never`, CSP por `<meta>`, script externo, fontes `@fontsource-variable` próprias, sitemap. Portão em 2026-12-19: se falhar, aplicar a contingência Eleventy e rever o plano | T-10 | AC-004, AC-049 | Build gera HTML sem JS obrigatório; `lang` e rotas `/`, `/en/`, `/es/`; zero violações de CSP no navegador | `npm run build` e abrir `dist` no navegador | M | Astro 7 novo; fontes/CSP incompatíveis | ☑ |
| T-12 | Tokens e temas: `tokens.css` (comum) e `theme.css` de cada site com os valores do design system; wordmarks provisórios (texto) para os dois logotipos | T-11 | AC-044 | Verificação de contraste calculado (T-20) e troca de token refletida só no site certo | `npm run build` + `npm run verify -- contrast` | M | Valores divergirem do documento (o CSS passa a valer) | ☑ |
| T-13 | `packages/ui`: Layout, Seo (lang, título, descrição, canonical, hreflang), Header/Nav/Logo, LanguageSwitcher, SkipLink, Button, TextLink, Section, Hero, Footer (linha legal; CNPJ e redes só se configurados), ContactBlock, Notice; coleção de conteúdo com esquema (`status: approved|draft`, paridade pt/en/es) e retorno ao pt-BR com `lang` do trecho | T-12 | AC-002, AC-003, AC-004, AC-005, AC-009, AC-010, AC-011, AC-012, AC-013, AC-014, AC-018, AC-034, AC-044, AC-049 | Build falha com chave faltando; testes de unidade do retorno ao pt; teste de navegador do seletor por teclado e de `prefers-reduced-motion` | `npm run build` · `npm run verify` · `npm run verify:browser` | L | Escopo grande; manter só o que o escopo exige | ☑ |
| T-14 | ~~`LanguageSuggestion` + `/assets/lang.js`~~ **retirada em 2026-12-16 (spec rev. 4, ADR-0008):** sem sugestão automática de idioma; o seletor segue no cabeçalho | T-13 | AC-006, AC-007, AC-008 | Testes de navegador: navegador em es, escolha explícita em pt, sem idioma (robô); nenhum cookie | `npm run verify:browser -- lang` | S | Sugestão atrapalhar a leitura em telas pequenas | ☑ |
| T-20 | `tools/checks` (testes com `node:test`): paridade e aprovação de traduções, links internos e a lista de URLs antigas, `app-ads.txt` igual nos dois domínios, `CNAME`/`.nojekyll` presentes, limite de imagens (≤ 200 KB cada; ≤ 12 MB), hash dos textos legais, termos de controle (§9.1 da especificação), contraste calculado dos tokens, CSP sem violações, 0 cookies e 0 requisições a terceiros | T-13 | AC-002, AC-017, AC-021, AC-036, AC-041, AC-045, AC-054, AC-059 | Cada verificação tem um caso que passa e um que falha de propósito (inclui remover uma URL antiga sem `shared/retirement.json`) | `npm test -w tools/checks` · `npm run verify` | L | Falsos positivos que travem a publicação; começar simples | ☑ |
| T-21 | CI `verify.yml` em push e pull request: `npm ci`, tipos, build dos dois sites, verificações, validação de HTML (`html-validate`), axe em navegador de teste e Lighthouse CI com orçamentos; ações fixadas por hash; `permissions: contents: read` | T-20 | AC-047, AC-048, AC-054 | O fluxo roda em branch com um defeito proposital e falha; roda limpo e passa | `gh run list` / `gh run view` do fluxo | M | Tempo da CI; instalação do navegador de teste | ☑ |
| T-22 | `tools/smoke`: script de fumaça em produção (URLs canônicas nos 3 idiomas; as 3 URLs antigas com `#pt/#en/#es` e sem âncora, conferindo o destino; os dois `app-ads.txt`; 404; HTTP→HTTPS; `CNAME` ainda servindo o site certo); falha abre uma issue; fluxo semanal agendado | T-20 | AC-035, AC-037, AC-039, AC-050, AC-055 | Teste do script contra um servidor local de fixtures (passa/falha) | `npm test -w tools/smoke` · `npm run smoke -- --base https://games.marcic.tech` | M | Agendamento desligado após 60 dias (ver riscos) | ☑ (semanal agendado; Games falha até o DNS) |
| T-23 | **[aprovação]** Proteção da branch `main` (exigir verificações) e conferir autenticação em dois fatores nas contas do GitHub e do registrador (você confirma) | T-21, T-37 | AC-054 | Configuração conferida por `gh api` | `gh api repos/gitcarlosandrade/marcic-site/branches/main/protection` | S | Travar o próprio fluxo; ajustar regras | ☐ |
| T-30 | **[aprovação específica]** Criar o repositório público `marcic-games-site` (só arquivos gerados), Pages por branch `gh-pages`, chave de implantação com escrita só nele como segredo do ambiente `production` do `marcic-site`; ensaio de publicação com uma página de teste (com `CNAME` e `.nojekyll`) | T-10 | AC-001 | Publicação de teste aparece em `gitcarlosandrade.github.io/marcic-games-site/` | `gh repo view` · `gh api repos/gitcarlosandrade/marcic-games-site/pages` | M | Chave vazar; plano gratuito exige repositório público (só há arquivos gerados) | ☑ (Pages da Games ligado; domínio aguarda o DNS) |
| T-31 | **[você, com aprovação específica registrada]** Criar no registrador o registro `CNAME games → gitcarlosandrade.github.io`; eu preparo o valor exato e verifico por `dig`; ligar "Enforce HTTPS" quando o certificado sair. Não tocar em A, MX, SPF, DKIM nem TXT existentes | T-30 | AC-050 | `dig games.marcic.tech`; `curl -I https://games.marcic.tech` | `dig +short CNAME games.marcic.tech` · `curl -sI https://games.marcic.tech` | S | Certificado atrasar (folga de 24 h); registro apontar para Pages sem dono (T-30 antes) | ☑ (2026-12-16) |
| T-32 | `deploy.yml` completo: em `main`, constrói os dois sites; o job do Tech publica `legacy/` (idêntico ao atual) **até o T-72 trocar para o site novo**; o job do Games publica em `marcic-games-site`; confere `CNAME` e `.nojekyll` antes e depois; roda a fumaça. Ensaiado em branch de teste com destinos de teste | T-30, T-21, T-37 | AC-054, AC-058 | Execução em branch de teste; falha proposital sem `CNAME` bloqueia | `gh workflow run deploy.yml` · `gh run view` | M | Publicar sem `CNAME` desfaz o domínio | ☑ |
| T-33 | Migrar os textos legais **sem alterar o conteúdo**: extrair os textos atuais de `picoorb/privacy` e `picoorb/support` (en, pt, es) para o conteúdo, trocar só o controlador para "Marcic Tech (estúdio Marcic Games)" e a data de atualização (**você revisa o texto antes de publicar**); gerar `legal.lock.json` | T-13 | AC-038, AC-039 | Comparação do texto novo com o atual mostra só as duas mudanças aprovadas; verificação do hash | `npm run verify -- legal`; `diff` do texto extraído | M | Mudar uma frase sem querer; texto jurídico | ☑ |
| T-34 | `LegalDocument` com três seções `#pt #en #es`, seletor fixo no topo e `scroll-margin` (FR-065); páginas `/picoorb/privacy/` e `/picoorb/support/`; `app-ads.txt` a partir de `shared/` | T-33 | AC-036, AC-040, AC-055 | Teste de navegador: âncoras abrem a seção certa; depois do salto o seletor continua alcançável; `app-ads.txt` byte a byte | `npm run verify:browser -- legal` | M | Seletor fixo ocupando altura em telas curtas | ☑ |
| T-35 | **Marco M1.** Publicar no Games a versão mínima (páginas legais, `app-ads.txt`, 404 com três idiomas) e verificar em produção | T-31, T-32, T-34, T-37 | AC-001, AC-015, AC-036, AC-050, AC-055 | `tools/smoke` em produção; 404 com HTTP 404 | `npm run smoke -- --base https://games.marcic.tech` | S | Falha de certificado; cache da CDN por 10 min | ◐ Games no ar com HTTPS (conteúdo em avaliação, noindex) |
| T-36 | Ensaio de reversão no Games: `git revert` + nova publicação e conferência, cronometrado (meta ≤ 15 min; limite do NFR-018: 1 h) | T-35 | AC-058 | Tempo e resultado registrados no plano | `gh run list`; cronômetro | S | — | ☐ |
| T-37 | **[aprovação específica] Cutover neutro, antes de qualquer publicação em `main`:** (1) branch mínima `cutover/neutro` com **só** `legacy/` (cópia byte a byte do site atual, incluindo `CNAME` e `.nojekyll`) e um `deploy.yml` mínimo que publica `legacy/`; (2) tag `legado-2026-12-16` em `04b96f9`; (3) merge dessa branch em `main`; (4) trocar a origem do Pages para GitHub Actions; (5) rodar o fluxo e comparar byte a byte todas as URLs atuais antes e depois. Depois disso `main` fica livre para os pull requests do plano | T-01 | AC-039, AC-058 | `diff` de cada URL atual (`/`, `/picoorb/`, `/picoorb/privacy/`, `/picoorb/support/`, `/app-ads.txt`, `/404.html`, `/assets/site.css`) antes/depois; fumaça verde | `curl -s` das URLs antes e depois + `diff` · `gh api -X PUT repos/gitcarlosandrade/marcic-site/pages -f build_type=workflow` (após aprovação) | M | **Maior risco do plano:** pode derrubar o endereço atual. Por isso vem cedo e com o conteúdo idêntico. Reversão em um comando: voltar a origem do Pages para a branch `main` (a raiz atual segue intacta até o merge de T-35) | ☑ |
| T-40 | **Símbolos:** duas propostas por marca em SVG (Tech: forma humana e acolhedora; Games: forma própria do estúdio), aplicadas no cabeçalho e no favicon, para sua escolha; entrega até **2026-12-22** | T-12 | AC-042, AC-043 | Revisão visual no navegador (cabeçalho, 32 px, fundo claro/escuro) | Abrir a página de prova no navegador | L | Caminho crítico; sua escolha pode atrasar | ☑ (aguarda sua escolha, T-41) |
| T-41 | **[você]** Escolher os símbolos até **2026-12-24** (sem a escolha, as páginas visuais não fecham; não há alternativa só com o nome) | T-40 | AC-043 | Registro da escolha em `docs/sdd-status.md` | — | S | Atraso empurra T-42 e o `/visual-qa` | ☐ |
| T-42 | Versões finais: logotipos claro/escuro, favicon (SVG, 32 px, 180 px) e imagem de compartilhamento 1200×630 por marca; atualizar o design system (espaço de proteção, tamanhos) | T-41 | AC-016, AC-042 | Verificação das metatags e dos arquivos; revisão visual | `npm run build` · inspeção de `dist` | M | Imagem de compartilhamento pesada (> 200 KB) | ☐ |
| T-50 | Conteúdo da Marcic Games (pt/en/es): início (estúdio, jogos, contato), página do PicoOrb (descrição fiel à ficha oficial, estado "em breve", links de privacidade e suporte), "um estúdio da Marcic Tech"; orbe só como identidade do jogo | T-13, T-35 | AC-014, AC-028, AC-029, AC-034, AC-046 | Revisão do texto contra a ficha das lojas; verificação de links e paridade | `npm run verify` | M | Prometer recurso inexistente; traduções | ◐ rascunho publicado em avaliação |
| T-51 | Pipeline de mídia `tools/media`: gerar derivados AVIF/WebP (2 larguras) de 6 cenas, a partir de `…/build/store_assets/final/iphone69` (**só leitura**; originais nunca entram no repositório); `alt` por idioma; teto de tamanho | T-13 | AC-032 | Verificação de orçamento; contagem e tamanho dos arquivos; revisão visual | `node tools/media/run.mjs` · `npm run verify -- media` | M | Cenas com texto desatualizado; peso | ☑ (WebP; AVIF dispensado, ver desvios) |
| T-52 | `ScreenshotGallery`, `ProductPanel`, `StoreBadge` (estados "em breve" como texto e "disponível" como link), modelo de jogo extensível (dados do jogo em arquivo) e teste com um jogo fictício | T-50, T-51 | AC-030, AC-031, AC-032, AC-033 | Teste: jogo fictício com ≤ 2 arquivos; trocar `estado` e ver os links; teste de layout sem deslocamento (CLS) | `npm run verify:browser -- games` | M | Selo em breve parecer botão | ◐ galeria e página prontas; selos aguardam T-53 |
| T-53 | **[aprovação por arquivo]** Baixar os selos oficiais da App Store e do Google Play (eu informo nome do arquivo, origem e tamanho antes); tratar como conteúdo não confiável (pasta própria, conferir o tipo do arquivo); integrar sem alterar | T-52 | AC-056 | Comparação por hash do arquivo integrado com o baixado; revisão visual | `shasum -a 256` dos arquivos | S | Arquivo inesperado; diretrizes de uso dos selos | ☐ |
| T-60 | Texto da Marcic Tech em pt (você revisa): abertura, 4 serviços (problema + situação + chamada), produtos, "quem somos" factual, contato; aplicar a lista de termos de controle | T-13 | AC-014, AC-019, AC-020, AC-021, AC-023, AC-024, AC-026 | Verificação de termos; leitura de revisão contra FR-021/023/024 | `npm run verify -- terms` | M | Promessas sem comprovação; jargão | ◐ rascunho para sua revisão |
| T-61 | Traduções en/es de tudo (começam como `draft`; **você aprova**) e nota de privacidade do site (FR-027) nos três idiomas | T-60, T-50 | AC-002, AC-003, AC-027 | Verificação de paridade e de `status: approved` no build de publicação | `PUBLISH=1 npm run build` falha com `draft` | L | Prazo de revisão; qualidade do espanhol | ◐ rascunho para sua aprovação |
| T-62 | Páginas da Tech: início com seções na ordem da especificação, privacidade, 404 com três idiomas, produtos com link para `games.marcic.tech`, estrutura que aceita casos depois | T-60, T-42 | AC-001, AC-015, AC-019, AC-020, AC-025, AC-026 | Teste de navegador: ordem das seções, links, 404 com HTTP 404 | `npm run verify:browser -- tech` | M | — | ◐ rascunho em avaliação (noindex) |
| T-63 | **[você]** Teste com uma pessoa sem formação técnica: lê a página inicial e responde "o que a empresa faz e como falo com ela?" | T-62 | AC-022 | Registro da resposta e do tempo | — | S | Pessoa indisponível; marcar já | ☐ |
| T-70 | Páginas de compatibilidade (`/picoorb/`, `/picoorb/privacy/`, `/picoorb/support/`) a partir de `shared/redirects.json`, com `/assets/compat.js` (sempre redireciona; repassa só `#pt/#en/#es`), `<noscript>` com meta refresh e link visível, `canonical`; `app-ads.txt` para `marcic.tech`; `shared/retirement.json` (remoção só com aprovação e evidência). Prontas já durante o I3 | T-34, T-20 | AC-035, AC-037, AC-041, AC-057, AC-059 | Teste de navegador: com cada âncora, sem âncora, âncora inválida e sem JavaScript; verificação de que `marcic.tech` não tem conteúdo do jogo além dos stubs | `npm run verify:browser -- compat` · `npm run verify -- redirects` | M | Redirecionar para destino errado; quebrar o app | ☑ 2026-12-17 |
| T-71 | **[aprovação específica]** Publicar em `marcic.tech` os stubs das URLs antigas e o `app-ads.txt` novo **logo depois do M1 verificado** (FR-068), mantendo o resto do site atual; fumaça completa e teste manual das 3 URLs antigas, com e sem âncora | T-35, T-36, T-70 | AC-035, AC-036, AC-037, AC-058 | Fumaça em produção; teste manual no navegador; reversão registrada | `npm run smoke -- --base https://marcic.tech` | M | Quebra das URLs antigas; reverter por `git revert` (≤ 15 min) | ◐ publicado 2026-12-17; fumaça pendente |
| T-72 | **[aprovação específica]** Publicar o Tech novo (fim da fase `legacy/` no job do Tech); fumaça completa nos dois domínios | T-62, T-71 | AC-001, AC-050, AC-057 | Fumaça em produção; varredura de que `marcic.tech` não tem conteúdo do jogo além dos stubs | `npm run smoke -- --base https://marcic.tech` | M | Trocar a home atual pela nova; reversão por `git revert` | ☐ |
| T-73 | **[você]** Atualizar App Store Connect, Play Console e AdMob com os novos endereços (política, suporte, site do desenvolvedor) **depois do M1 e do ensaio de reversão**; eu preparo a lista exata de URLs e o que o T-02 apurou sobre campos editáveis. Meta: **2026-12-28**; limite: 2026-12-30 (prazo duro 2027-01-06) | T-35, T-36, T-02 | AC-039 | Registro seu das telas salvas; fumaça verde nos dois domínios | — | M | Aprovação das lojas demorar; por isso as URLs antigas ficam como compatibilidade | ☐ |
| T-74 | **[você]** Conferir no console do AdMob que o `app-ads.txt` foi encontrado (o rastreamento pode levar dias) | T-73, T-71 | AC-036 | Estado "encontrado" no console | — | S | Rastreamento demorar; os dois domínios têm o arquivo | ☐ |
| T-80 | Acessibilidade: axe nos modelos, passagem manual de teclado (Tab, foco, link de pular), zoom 200 % e reflow a 320 px, `prefers-reduced-motion`, sem JavaScript | T-62, T-52 | AC-005, AC-018, AC-047, AC-049, AC-051 | Relatório com evidências | `npm run verify:browser -- a11y`; navegador | M | Defeito crítico bloqueia o lançamento | ☐ |
| T-81 | Desempenho: Lighthouse móvel por modelo (desempenho ≥ 90, LCP ≤ 2,5 s, CLS ≤ 0,1, ≤ 600 KB); ajustar fontes e imagens | T-62, T-52 | AC-048 | Relatório Lighthouse | `npx lhci autorun` (via CI) | M | Fontes pesadas; imagens | ☐ |
| T-82 | `/visual-qa` nos dois sites: todas as rotas, viewports 360×800, 390×844, 768×1024, 1280×800, 1920×1080, estados e contraste medido; nota ≥ 4,0 sem defeito crítico; relatório em `docs/design/visual-qa.md` | T-80, T-81 | AC-042, AC-045, AC-046, AC-051 | Relatório com capturas | Skill `/visual-qa` | L | Defeitos encontrados tarde; buffer até 2027-01-04 | ☐ |
| T-83 | Verificar em produção: 0 cookies e 0 requisições a terceiros, HTTPS e sem conteúdo misto, custo recorrente R$ 0 | T-72 | AC-017, AC-050, AC-052 | Painel de rede e `curl`; lista de serviços | `npm run smoke` · navegador | S | — | ☐ |
| T-84 | Agendar a verificação semanal e o lembrete trimestral; oferecer o monitor externo gratuito (opcional, sua decisão); documentar a mitigação dos 60 dias | T-22, T-72 | AC-041 | Execução manual do fluxo semanal e issue de falha de teste | `gh workflow run smoke-weekly.yml` | S | Agendamento desligar sem aviso | ☐ |
| T-85 | Buffer de correções dos achados de T-80 a T-83 | T-82 | — | Reexecução das verificações afetadas | `npm run verify` · `npm run verify:browser` | M | Aperto de prazo | ☐ |
| T-90 | Congelamento em **2027-01-04** das URLs e dos textos legais: só correção de defeito aprovada | T-85 | AC-039 | `legal.lock.json` e `redirects.json` inalterados desde a data | `git log --since=2027-01-04 -- sites/games/legal.lock.json shared/redirects.json` | S | — | ☐ |
| T-91 | Verificação final em **2027-01-07**: checklist executada nos dois domínios (símbolos aprovados, Must atendidos, URLs antigas, `app-ads.txt`, idiomas) | T-90 | AC-043, AC-053 | Fumaça + checklist com evidências | `npm run smoke` nos dois domínios · checklist | S | — | ☐ |
| T-92 | **Lançamento (2027-01-08):** com o jogo no ar nas lojas, você me envia os links; trocar `estado` para `disponivel`, adicionar links dos selos, publicar (≤ 1 h) e rodar a fumaça | T-91, T-53 | AC-030, AC-031 | Alterar um arquivo de dados; publicação; fumaça | `npm run build` · `npm run smoke` | S | Links das lojas só existem no dia; manter "Em breve" até lá | ☐ |
| T-93 | Documentação final: README (setup, execução, testes, publicação, reversão), atualizar arquitetura, ADRs e design system ao que foi construído, `docs/sdd-status.md`, lembretes (renovação do domínio em 2027-10-09, DMARC, remoção futura das URLs antigas) | T-92 | — | Revisão de links dos documentos | verificação de links dos docs (script) | M | Documentação defasar | ☐ |

## 2A. Revisão 3 do plano: nova identidade visual (aprovada em 2026-12-16)
**Origem:** o usuário rejeitou o design e os textos publicados em avaliação e, em 2026-12-16, escolheu a direção dos protótipos navegáveis (Tech "editorial leve", Games "cenário do jogo") e aprovou [visual-direction.md](../design/visual-direction.md) e [design-system.md](../design/design-system.md) rev. 2. Esta seção diz **como construir isso** e o que muda no restante do plano. Execução ainda não iniciada.

### 2A.1 Mudanças na especificação (rev. 3, aprovada e aplicada em 2026-12-16)
A especificação aprovada não podia ser alterada em silêncio; por isso estes três pontos passaram pelo seu "go" (dado) antes de entrar no documento. Três pontos entram em conflito ou precisam de reforço:
| Item | Texto atual | Proposta | Por quê |
|---|---|---|---|
| FR-074 e AC-046 | O orbe é a identidade do **jogo**, "sem tornar o orbe a identidade do estúdio"; a home da Games não o usa como logo | Manter a regra do **logo** (o orbe não é o logo do estúdio) e permitir a **cena do PicoOrb** (Pico, chefes, orbe) como destaque do topo da home da Games, enquanto o PicoOrb for o jogo em destaque | A direção aprovada coloca a arte do jogo no topo; o AC-046 continua verdadeiro à letra, mas FR-074 perde o sentido sem esta frase |
| NFR-003 | Nenhuma animação roda com `prefers-reduced-motion`; nada pisca mais de 3 vezes por segundo | Acrescentar: movimento que começa sozinho e dura mais de 5 s tem controle visível para pausar (WCAG 2.2.2); o movimento nunca é necessário para entender o conteúdo | A Games tem orbe e personagens em laço |
| NFR-005 / AC-048 | ≤ 600 KB no primeiro carregamento; nenhuma imagem > 200 KB | Sem mudança de número; esclarecer que imagens fora da primeira tela (fila de chefes, telas do jogo) usam carregamento preguiçoso e que os personagens do topo somam ≤ 150 KB | Os dois sites passam a ter mais arte |
FR-070 (símbolos), FR-016, NFR-006 (JavaScript ≤ 20 KB só para melhorias) e NFR-007 (zero terceiros) **não mudam**; o movimento cabe dentro deles.

### 2A.2 Tarefas (identificadas com R-; substituem ou refazem o que está indicado)
| ID | Tarefa | Depende de | Refaz | Validação (executada, com saída observada) | Tam. | Risco | Estado |
|---|---|---|---|---|---|---|---|
| R-01 | **[você]** Aprovar esta revisão do plano e a especificação rev. 3 (§2A.1); eu aplico as três mudanças no documento e registro em `docs/sdd-status.md` | — | — | Registro da aprovação | S | Atrasar tudo abaixo | ☑ (2026-12-16) |
| R-02 | Estender `tools/media` para gerar derivados WebP de **Pico e dos 7 chefes** (a partir de `…/tap_the_dot/assets/images/{pico,bosses}`, **somente leitura**; originais nunca entram no repositório), até 60 KB cada; `alt` por idioma | R-01 | T-51 (estende) | `npm run verify -- media` (orçamento ≤ 200 KB cada) e a soma dos personagens do topo ≤ 150 KB | M | Peso no celular; arte com bordas ruins | ☑ implementada, aguardando seu aceite; 16 derivados (256 e 512 px), maior 48,9 KB; topo da Games (Pico + Golden Dragon, 512 px) 69 KB ≤ 150 KB; verificação `personagens do topo (games)` em `npm run verify`; capturas do PicoOrb regeneradas de `final_orrix/iphone69` (as anteriores ainda mostravam "Astro-Bot" na tela de chefes) |
| R-03 | Tokens e temas conforme o design system rev. 2: `theme.css` dos dois sites (Games com `color-scheme: dark`), fonte Instrument Serif no lugar da Fraunces, remover o laranja da Tech; atualizar o cálculo de contraste de `tools/checks` com os pares do §4 do design system | R-01 | T-12 | `npm test -w tools/checks` (contraste de todos os pares do §4 ≥ 4,5 e ≥ 3) · `npm run build` | M | Valor divergente do documento (o CSS passa a valer) | ☑ implementada, aguardando seu aceite; `@fontsource/instrument-serif` 5.3.1 (OFL-1.1) substitui a Fraunces; 24 pares na Tech e 27 na Games conferidos; laranja removido |
| R-04 | Componentes novos e revisados: `CaseBand`, `PhoneFan`, `OrbDuel`, `MotionToggle`, `BossLine`; `ServiceItem` (preenchimento no hover/foco), `Button` (amarelo com sombra inferior na Games, tinta na Tech), `Header`/`Logo` | R-03 | T-13 (parte) | Build e `npm run typecheck`; revisão visual no navegador dos estados padrão, hover, foco e pressionado | L | Escopo; manter só o que o design system lista | ☑ implementada, aguardando seu aceite; `SplitText`, `ServiceItem`, `CaseBand`, `PhoneFan`, `OrbDuel`, `MotionToggle`, `BossLine`, `ScrollProgress`; `Button`, `Hero`, `Section`, `Logo` revisados; verificado em Chrome (estados padrão, hover, foco, celular) com páginas de teste removidas depois, pois as páginas reais usam os componentes em R-06 e R-07 |
| R-05 | Camada de movimento: `/assets/motion.js` (externo, sem script em linha, CSP intacta), divisão do título em palavras **no build**, revelação sem esconder conteúdo, barra de progresso, leque de telas por rolagem, laço do orbe só visível e com a aba ativa, `MotionToggle`; sem JS ou com `prefers-reduced-motion` tudo aparece completo e parado | R-04 | — (novo) | Testes de navegador: com `reduce` o orbe fica parado e o botão não aparece; com JS desligado a página é completa; o botão pausa e retoma; peso do JS ≤ 20 KB comprimidos | L | Deslocamento de layout; INP; laço rodando fora da tela | ☑ implementada, aguardando seu aceite; `motion.js` 1,7 KB comprimido; verificado em Chrome: sem erro de CSP, orbe se move, pausa e retomada, `reduce` parado e sem botão, sem JS completo, barra e leque guiados pela rolagem; o script sai em `/_astro/` (não `/assets/`); testes automatizados de navegador ficam em R-10 |
| R-06 | Home da Games e página do PicoOrb na nova direção (hero com `OrbDuel`, fila de chefes, bloco do jogo, selos "em breve" como texto), mantendo os textos legais e as URLs | R-02, R-05 | T-50, T-52 (visual) | `npm run verify:browser -- games` (ordem, links, CLS ≤ 0,1) · `npm run verify` | L | Hero pesado em celular simples | ☐ ☑ implementada, aguardando seu aceite (2026-12-16): Games: `GamesHome` e `GamePage` com palco (`.stage`), `OrbDuel`, `BossLine`, bloco do jogo com `PhoneFan` em fileira; textos em rascunho; personagens lidos do manifest (`sites/games/src/lib/characters.ts`). Verificado em Chrome: sem estouro horizontal, CLS 0, sem erros, legível sem JS e com movimento reduzido, botão Pausar presente. |
| R-07 | Home da Tech na nova direção (hero editorial, 4 serviços, `CaseBand` com o PicoOrb, "Quem somos" com espaço para a foto, contato); a foto e o caso dependem da sua resposta (ver §2A.4) | R-04, R-05 | T-62 (visual) | `npm run verify:browser -- tech` · `npm run verify` | L | Sem foto e sem caso a página perde a prova | ☐ ☑ implementada, aguardando seu aceite (2026-12-16): Tech: hero editorial com título dividido, 4 `ServiceItem`, `CaseBand` com `PhoneFan` (3 telas do PicoOrb copiadas por `tools/media/build.mjs`), "Quem somos" só com a afirmação (sem foto, por decisão sua em 2026-12-16) e e-mail em tamanho moderado (reduzido a seu pedido). Itálico da Instrument Serif pré-carregado (CLS 0). Foto do fundador e PicoOrb como caso aguardam as respostas da §2A.4. |
| R-08 | **Símbolos refeitos** para a nova paleta e tipografia: duas propostas por marca em SVG até **2026-12-22**; sua escolha até **12-24** (T-41, sem mudança de data) | R-03 | T-40 (refaz) | Revisão visual (cabeçalho, 32 px, favicon) | M | Caminho crítico; escolha sua | ☑ **escolhido por você em 2026-12-16: variante A nas duas marcas** (Tech "M com ponto", Games "M adesivo"). 1ª rodada recusada por você (estilo do desenho); **2ª rodada entregue** (Tech a partir da letra real de Instrument Serif; Games com adesivo e orbe): [docs/design/symbols/](../design/symbols/README.md), a escolha vale e já está aplicada no código e nos favicons. Ainda não publicada: o ar tem a 1ª rodada. |
| R-09 | Textos: revisar os textos das duas homes a partir das propostas dos protótipos (todas ainda `draft`; **você aprova**), mantendo o limite de 60 palavras por serviço e a lista de termos de controle | R-01 | T-60 (revisão), T-50 | `npm run verify -- terms` | M | Você já rejeitou os textos da v2; reservar tempo para ida e volta | ☐ revisão feita (2026-12-16), **aprovação sua pendente**: textos novos das duas homes e da página do PicoOrb, nos 3 idiomas, ainda `draft`; `verify` passa (termos de controle, paridade, até 60 palavras por serviço, hoje 28 a 52). Fica para você: conferir tom e fatos (etiquetas do caso da Tech), e a frase de privacidade sobre `localStorage` (só a pausa de animações, após o clique). |
| R-10 | Verificações novas no `tools/checks` e na CI: botão de pausa presente na Games, `reduce` sem animação, página legível sem JS, JS ≤ 20 KB, peso do primeiro carregamento ≤ 600 KB, imagens fora da primeira tela com `loading="lazy"` | R-05 | T-20 (amplia) | Cada verificação com um caso que passa e um que falha de propósito | M | Falso positivo | ☑ (2026-12-16): `tools/checks/src/checks/experience.mjs` (botão de pausa presente e nascendo `hidden`, `opacity: 0` só em `scripting: enabled`, animação só em `no-preference`, JS ≤ 20 KB gz, primeiro carregamento ≤ 600 KB, imagens fora da primeira tela com `lazy`) e limite de 60 palavras por serviço. 14 testes novos, cada verificação com um caso que passa e um que falha de propósito; teste de mutação no CSS real confirma que detectam. Hoje: JS 1,7 KB gz, maior primeiro carregamento 167 KB. Rodam em `npm run verify`, que a CI já executa. |
| R-11 | **Comparação com referências e `/visual-qa`** (Tier 3) nos dois sites, renderizados: lado a lado com thoughtbot, Metalab, Supercell e Devolver (captura nova, aberta no navegador); nota ≥ 4,0 sem defeito crítico; **e a sua avaliação no navegador** antes de qualquer remoção do `noindex` | R-06, R-07, R-10 | T-82 (adianta) | Relatório em `docs/design/visual-qa.md` com capturas; sua aprovação registrada | L | Repetir o erro anterior: só checar o técnico | ☑ técnica e visual (2026-12-16), **sua avaliação pendente**: nota 4,18, sem defeito crítico, 4 defeitos achados e corrigidos (contraste do botão `accent`, CLS 0,39, estouro, órfã), D1 aberto (topo da Tech só texto; depende da foto). Relatório 2 em [design/visual-qa.md](../design/visual-qa.md) com capturas. |
| R-12 | **[aprovação específica]** Publicar a nova versão **em modo de avaliação** (`noindex`, `draft`) nos dois endereços para você avaliar no navegador, com ensaio de reversão registrado; remover o modo de avaliação só em T-91, depois de você aprovar os textos | R-11 | T-72 (parte) | Fumaça em produção nos dois domínios; reversão por `git revert` (meta ≤ 15 min) | M | Trocar o site já no ar | ☑ publicada em avaliação (2026-12-16, a pedido: "Faça da 8 a 12"): `main` avançou de `80bd3b5` para `f76342f` (avanço simples, sem force); workflow Publicar verde (build, deploy-tech, deploy-games); fumaça em produção: Tech 7/7, Games 11/11; `noindex` nas páginas novas; `/picoorb/privacy/` e `/support/` de `marcic.tech` seguem como estavam. **Ensaio de reversão:** `git revert --no-commit 80bd3b5..HEAD` em ramo temporário (não enviado) produz uma árvore **idêntica** à de `80bd3b5`; reverter na `main` e empurrar republica em cerca de 1 minuto de workflow. |

### 2A.3 Efeito no restante do plano
- **Sem mudança:** T-30 a T-37 (publicação, DNS, certificado), T-70/T-71 (páginas de compatibilidade das URLs antigas), T-73/T-74 (lojas e AdMob), T-84, T-90 a T-93. Os endereços e os textos legais não dependem da identidade visual.
- **Superadas ou refeitas:** T-12, T-40, T-50, T-52, T-60 e T-62 na parte visual (ver coluna "Refaz").
- **Calendário (estimativa; premissa a confirmar):** R-02 e R-03 em 12-17 → 12-18; R-04 e R-05 em 12-18 → 12-20; R-06 e R-07 em 12-20 → 12-23; R-08 propostas em 12-22 e escolha em 12-24; R-09 e R-11 em 12-23 → 12-30; R-12 em 12-30 → 01-02. O restante (I7 a I9, textos pt em 12-30, traduções em 01-02, congelamento em 01-04) **não muda de data**. A folga que o plano tinha entre 12-26 e 01-02 é consumida pela refação; cada dia de atraso empurra o QA para dentro do congelamento.
- **Novo risco P15:** a refação consome a folga e os feriados de 24–25/12 e 31/12–01/01 reduzem o ritmo. Mitigação: o Games legal e as URLs antigas já estão no ar e não dependem desta revisão; se faltar tempo, cortar o movimento da Tech (barra e leque) antes de cortar a arte da Games. **Reversão:** `techSource`/`git revert` devolvem o estado atual em minutos.

### 2A.4 O que preciso de você
1. **Aprovar esta revisão do plano e a especificação rev. 3** (R-01).
2. ~~Autorizar a foto e o nome do fundador~~ **Decidido em 2026-12-16: não haverá foto do fundador** (o espaço reservado foi removido). O PicoOrb como caso da Marcic Tech fica como está ("o resto está aprovado").
3. **Razão social e CNPJ** para o rodapé (opcional; só aparecem se enviados).
4. **Escolher os símbolos até 12-24** (R-08) e **revisar os textos** (R-09, prazo 12-30 para a Tech).
5. **Decisão D5 (aprovada no padrão recomendado):** publicar em avaliação (R-12) só com o seu "go" explícito a cada publicação, em vez de seguir sozinho até o ar.

## 3. Dependências novas
Todas com versão exata e `package-lock.json`; licenças e versões consultadas no npm em 2026-12-16. Custo recorrente: R$ 0 (Actions gratuitas em repositório público).
| Pacote/serviço | Por quê | Licença | Alternativas |
|---|---|---|---|
| `astro` 7.5.2 e `@astrojs/sitemap` 3.7.8 | Gerador estático e `sitemap.xml` (ADR-0002) | MIT | Eleventy 3.1.8 (contingência), HTML à mão |
| `typescript` e `@astrojs/check` | Tipos estritos e esquemas de conteúdo | Apache-2.0 / MIT | — |
| `@fontsource/instrument-serif` (Tech, substitui `@fontsource-variable/fraunces`), `@fontsource-variable/dm-sans`, `bricolage-grotesque`, `figtree` | Fontes próprias, sem terceiros (NFR-007) | OFL-1.1 | Fontes do sistema (perde identidade) |
| `sharp` 0.35.6 | Derivados de imagem, favicon e imagem de compartilhamento | Apache-2.0 | `squoosh`, ImageMagick local |
| `html-validate` 11.29.0 | Validação de HTML (NFR-017) | MIT | validador W3C (Java) |
| `playwright` 1.66.0 e `@axe-core/playwright` 4.14.1 | Testes de navegador (CSP, cookies, teclado) e axe | Apache-2.0 / MPL-2.0 (ferramenta de desenvolvimento; não é distribuída) | Cypress (mais pesado) |
| `@lhci/cli` 0.17.0 | Orçamentos de desempenho (NFR-004/005) | Apache-2.0 | Lighthouse manual |
| GitHub: repositório `marcic-games-site`, chave de implantação, Actions, Pages | Publicação do Games (ADR-0003) | — | Vercel, Cloudflare Pages (adiados) |
| Selos oficiais (Apple e Google) | FR-048 | Diretrizes de marca de cada loja | — |
Não há outras dependências em tempo de execução: o site não carrega código de terceiros.

## 4. Riscos, mitigações e reversão
| # | Risco | Efeito | Mitigação | Reversão |
|---|---|---|---|---|
| P1 | Merge precoce em `main` publica `docs/` e código-fonte | Exposição de documentos internos | Regra 1; T-01; o cutover (T-37) vem primeiro e depois disso só `dist` é servido | Reverter o merge; Pages republica em minutos |
| P2 | **Cutover do Pages (T-37)** derruba `marcic.tech` | Site, app-ads e links do app fora do ar | Cutover neutro feito cedo (conteúdo idêntico, comparado byte a byte), janela combinada, com mais de duas semanas de folga para se recuperar | Devolver a origem do Pages para a branch `main`; reconstruir pela tag `legado-2026-12-16` |
| P3 | Certificado de `games.marcic.tech` atrasa | Lojas não podem ser atualizadas | DNS em T-31, cedo, com folga de 24 h | Apagar o registro `games` |
| P4 | `CNAME` ausente no resultado do Games | Domínio some e o DNS fica apontando para um Pages sem dono | Verificação antes e depois de publicar (T-20, T-32, T-22) | Republicar com o arquivo |
| P5 | Texto legal alterado por engano | Risco jurídico | Hash travado (T-33), sua revisão, congelamento | `git revert` |
| P6 | Traduções em 3 idiomas não aprovadas até 01-02 | Atrasa a publicação do Tech | Rascunhos desde 12-26; `draft` só bloqueia a publicação; você pode aprovar em lotes | Publicar o Games antes; Tech depois |
| P7 | Símbolos atrasam | Bloqueiam T-62 e T-82 | Propostas em 12-22; tema funciona com wordmarks provisórios | — (sem alternativa só com o nome, FR-071) |
| P8 | Lojas demoram a aprovar a mudança de URL ou o campo é travado por versão | Passa de 01-06 | Mudança em 12-28, logo após o M1; T-02 apura os campos editáveis; URLs antigas permanecem | — |
| P9 | AdMob demora a reconhecer `app-ads.txt` | Anúncios com fill menor | Arquivo nos dois domínios; conferir o console (T-74) | — |
| P10 | Astro 7 falha no spike | Atraso de 1–2 dias | Portão em 12-19; contingência Eleventy | Trocar o gerador mantendo conteúdo e URLs |
| P11 | Verificação semanal desliga após 60 dias | Quebra silenciosa | T-84: lembrete, atividade periódica, monitor opcional | — |
| P12 | Chave de implantação vaza | Publicação indevida no Games | Escopo de um repositório; só em `main`; rotação | Remover a chave e gerar outra |
| P13 | Pouca disponibilidade nos feriados | Atrasos | Calendário com buffer (T-85, 01-02 a 01-04) | Cortar Should, nunca Must |
| P14 | Informações pessoais no repositório público | Privacidade | T-01 (decisão D1) | Remover do histórico (só com aprovação) |
| P15 | A refação da identidade (§2A) consome a folga do calendário | Empurra o QA para dentro do congelamento | Games legal e URLs antigas já no ar e independentes; cortar movimento da Tech antes da arte da Games | `git revert`; `techSource` volta ao estado anterior |

## 5. Definition of Done
**Por incremento:** tarefas feitas; testes escritos e **executados com a saída observada**; tipos e verificações sem alertas novos; critérios do incremento verificados com evidência; documentação do incremento atualizada; proposta de commit apresentada.
**Do plano:**
- [ ] Todas as tarefas feitas; testes escritos e passando (comandos executados e saída registrada)
- [ ] Lint, tipos e verificações próprias limpos; `npm audit` sem vulnerabilidades altas ou críticas
- [ ] Os 60 critérios de aceitação verificados, com evidência ligada na tabela de cobertura
- [ ] Documentação e ADRs atualizados ao que foi construído (README com setup, execução, testes, publicação e reversão)
- [ ] `/visual-qa` executado nos dois sites, nota ≥ 4,0, sem defeito crítico de acessibilidade, funcional ou responsivo; `docs/design/` atualizado
- [ ] Ensaio de reversão registrado (≤ 1 h)
- [ ] Custo recorrente confirmado em R$ 0 (AC-052)
- [ ] `docs/sdd-status.md` atualizado

## 6. Dependências suas e decisões deste portão
**Decisões para aprovar junto com o plano (padrão recomendado entre parênteses):**
- **D1 — Privacidade da documentação:** o repositório é público e três documentos (`brand-brief.md`, `visual-direction.md` e uma linha de `sdd-status.md`) citam a origem familiar do nome. *(Recomendado: remover essas passagens antes do primeiro commit, T-01; como nada foi commitado, não há histórico a reescrever. A história fica só com você.)*
- **D2 — Fluxo de commits:** trabalhar em `feature/sites-v2` e propor commit ao fim de cada incremento, com seu "go" *(recomendado)*.
- **D3 — Revisões suas com prazo:** textos pt (até 12-30), traduções en/es (até 01-02), texto legal (T-33, até 12-22), símbolos (12-24) *(recomendado; sem isso o prazo não fecha)*.
- **D4 — Monitor externo opcional** para as URLs críticas (T-84) *(recomendado: sim, só alerta por e-mail)*.

**Entregas suas durante o plano:**
| Quando | O quê |
|---|---|
| 12-17 | Aprovar o plano e as decisões D1 a D4; confirmar sua disponibilidade nos feriados |
| 12-19 → 12-21 | Aprovações específicas do T-37 (cutover neutro, tag, troca da origem do Pages), do T-30 (repositório, chave) e do T-31 (registro DNS no registrador, que é você quem cria) |
| até 12-22 | Revisar e aprovar o texto legal migrado (T-33) |
| 12-24 | Escolher os símbolos (T-41) |
| 12-26 → 12-30 | Revisar o texto da Tech em pt; autorizar o download dos selos (T-53) |
| 12-28 (limite 12-30) | Atualizar App Store Connect, Play Console e AdMob (T-73), logo depois do aviso de que o M1 foi verificado |
| 01-02 | Aprovar as traduções (T-61); indicar a pessoa para o teste de leitura (T-63) |
| 01-08 | Enviar os links das lojas quando o jogo estiver no ar (T-92) |
| Opcional, quando tiver | CNPJ, razão social, rede social (aparecem só se configurados), foto de "Quem somos" |

## 7. Verificação da cobertura
Cada critério de aceitação (AC-001 a AC-060) tem ao menos uma tarefa (AC-060, da rev. 3 da especificação, é coberto por R-05 e R-10; o quadro abaixo foi gerado antes da rev. 3 e não o lista). O quadro foi gerado por script a partir da coluna "ACs" da tabela (59 de 59 cobertos; nenhuma referência a critério inexistente; dependências sem ciclo).
| AC | Tarefa(s) |
|---|---|
| AC-001 | T-30, T-35, T-62, T-72 |
| AC-002 | T-13, T-20, T-61 |
| AC-003 | T-13, T-61 |
| AC-004 | T-11, T-13 |
| AC-005 | T-13, T-80 |
| AC-006 | T-14 |
| AC-007 | T-14 |
| AC-008 | T-14 |
| AC-009 | T-13 |
| AC-010 | T-13 |
| AC-011 | T-13 |
| AC-012 | T-13 |
| AC-013 | T-13 |
| AC-014 | T-13, T-50, T-60 |
| AC-015 | T-35, T-62 |
| AC-016 | T-42 |
| AC-017 | T-20, T-83 |
| AC-018 | T-13, T-80 |
| AC-019 | T-60, T-62 |
| AC-020 | T-60, T-62 |
| AC-021 | T-20, T-60 |
| AC-022 | T-63 |
| AC-023 | T-60 |
| AC-024 | T-60 |
| AC-025 | T-62 |
| AC-026 | T-60, T-62 |
| AC-027 | T-61 |
| AC-028 | T-50 |
| AC-029 | T-50 |
| AC-030 | T-52, T-92 |
| AC-031 | T-52, T-92 |
| AC-032 | T-51, T-52 |
| AC-033 | T-52 |
| AC-034 | T-13, T-50 |
| AC-035 | T-22, T-70, T-71 |
| AC-036 | T-02, T-20, T-34, T-35, T-71, T-74 |
| AC-037 | T-22, T-70, T-71 |
| AC-038 | T-33 |
| AC-039 | T-22, T-33, T-37, T-73, T-90 |
| AC-040 | T-34 |
| AC-041 | T-20, T-70, T-84 |
| AC-042 | T-40, T-42, T-82 |
| AC-043 | T-40, T-41, T-91 |
| AC-044 | T-12, T-13 |
| AC-045 | T-20, T-82 |
| AC-046 | T-50, T-82 |
| AC-047 | T-21, T-80 |
| AC-048 | T-21, T-81 |
| AC-049 | T-11, T-13, T-80 |
| AC-050 | T-22, T-31, T-35, T-72, T-83 |
| AC-051 | T-80, T-82 |
| AC-052 | T-83 |
| AC-053 | T-91 |
| AC-054 | T-10, T-20, T-21, T-23, T-32 |
| AC-055 | T-22, T-34, T-35 |
| AC-056 | T-53 |
| AC-057 | T-70, T-72 |
| AC-058 | T-32, T-36, T-37, T-71 |
| AC-059 | T-20, T-70 |
| AC-060 (rev. 3) | R-05, R-10 |

Observações: AC-022 e AC-043 dependem de ação humana sua (teste de leitura; escolha dos símbolos). AC-053 é verificado em 2027-01-07. Critérios de qualidade visual e de acessibilidade dependem também do `/visual-qa` (T-82), que não é automatizável por completo.

## 8. Estratégia de testes
Em linha com a seção 8 da arquitetura: build com esquemas (paridade e tipos); testes de unidade com `node:test` (sugestão de idioma, mapa de redirecionamento, contraste, hash legal); verificações sobre `dist`; testes de navegador (Playwright: CSP, cookies, terceiros, teclado, âncoras, sem JavaScript); Lighthouse; fumaça em produção; verificação manual com evidência (teclado, zoom, leitura, reversão, `/visual-qa`). Cada verificação tem um caso que falha de propósito.

## 9. Registro de execução
### Incremento I0 e início do I1 (2026-12-16): T-01, T-02, T-10, T-11
| Tarefa | Resultado | Evidência (comando e saída observada) |
|---|---|---|
| T-01 | Feito. Origem familiar do nome removida de `brand-brief.md`, `visual-direction.md` e `sdd-status.md`; branch `feature/sites-v2` criada a partir de `main` (nada commitado) | `grep -rniE "marci[c]ano|espos[a]|família d[a]" docs` sem resultados; `git branch --show-current` → `feature/sites-v2` |
| T-02 | Feito. Fatos registrados no ADR-0006. **Pendente de verificação na tela das lojas:** quais campos (URL de privacidade, suporte, marketing) podem mudar sem nova versão; a documentação oficial não confirmou por campo, então o T-73 assume uma possível revisão | Seção "Verificação T-02" do ADR-0006 |
| T-10 | Feito. Workspaces npm, Node 26 (`.node-version`), TypeScript 6.0.3 estrito (via `astro/tsconfigs/strictest`), `package-lock.json`, `.npmrc` com versões exatas e `engine-strict`. Os scripts `verify`, `verify:browser` e `smoke` já existem no `package.json`, mas **ainda não executam nada** (as verificações chegam nas T-20 e T-22) | `npm ci` seguido de `npm run typecheck` → 0 erros, 0 avisos nos dois sites |
| T-11 | **Spike aprovado: o Astro 7.5.2 atende ao ADR-0002; a contingência Eleventy não é necessária.** 2 sites × 3 idiomas (`/`, `/en/`, `/es/`), `inlineStylesheets: never`, CSP por `<meta>`, script e CSS externos, fontes latinas próprias (≈ 37 KB cada), sitemap com `hreflang` | `npm run build` → 3 páginas por site; no navegador: 0 `<style>` e 0 `<script>` em linha, 0 violações de CSP nas páginas, controle positivo (script injetado em linha foi bloqueado: `script-src-elem`), fontes carregadas, 0 cookies, 0 requisições a terceiros, `lang` e `hreflang` corretos |

### Desvios e observações
1. **TypeScript 6.0.3 em vez do 7.x:** o `@astrojs/check` 0.9.12 declara compatibilidade só com TypeScript 5 e 6. Mantém-se a versão exata 6.0.3. Rever quando o pacote aceitar o 7.
2. **`npm audit`: 4 vulnerabilidades moderadas** (`css-what` → `css-select` → `svgo` → `astro`, ferramenta de build que otimiza SVG; nenhuma alta ou crítica). A correção sugerida (`npm audit fix --force`) rebaixaria o Astro para a versão 5, o que **não** foi feito. Risco aceito por ora: só processa os nossos próprios arquivos SVG em tempo de build. Reavaliar a cada atualização do Astro.
3. **Telemetria do Astro:** a primeira execução do `astro build` exibiu o aviso de telemetria anônima antes de eu desativá-la; os scripts agora definem `ASTRO_TELEMETRY_DISABLED=1`.
4. **PATH:** há um Node 22.7.0 em `/usr/local/bin/node`, abaixo do mínimo do Astro. Os comandos rodaram com o Node 26 (`~/.node26/bin`, 26.13.1).
5. O servidor de teste (`python3 -m http.server`, portas 8771 e 8772) foi iniciado por mim e já está parado.

### T-12 (2026-12-16): tokens e temas
| Tarefa | Resultado | Evidência |
|---|---|---|
| T-12 | Feito. `packages/ui/src/styles/tokens.css` (espaçamento, escala tipográfica fluida calculada, camadas, movimento, alvo de toque), `base.css` (reinício, foco visível, link de pular, `prefers-reduced-motion`), e um `theme.css` por site com cor, fontes, forma e contêiner. Primeiro verificador próprio: `tools/checks` (contraste calculado a partir dos tokens, com casos que falham de propósito). Os wordmarks provisórios entram com os componentes (T-13) | `npm test -w @marcic/checks` → 8 testes passam; `npm run verify` → 23 pares da Tech e 24 da Games dentro dos mínimos (valores iguais aos do design system §4: 16,22 / 5,66 / 6,00 / 5,65 …); `npm run typecheck` 0 erros; `npm run build` ok; inspeção visual das duas páginas no navegador |

### T-13 e T-14 (2026-12-16): componentes, idiomas e sugestão de idioma
| Tarefa | Resultado | Evidência |
|---|---|---|
| T-13 | Feito, com os cortes abaixo. `packages/ui`: `Base` (lang, título, descrição, canonical, hreflang, CSP), `Header`, `Logo` (texto provisório até os símbolos), `LanguageSwitcher`, `Footer` (CNPJ, razão social e redes só se configurados), `Button`, `TextLink`, `Section`, `Hero`, `ContactBlock`, `Notice`; dicionário de interface tipado por idioma; coleção de conteúdo `pages` com esquema Zod e `status: approved\|draft`; retorno ao pt-BR com o `lang` real do trecho | `npm test -w @marcic/ui` → 21 testes passam (caminhos localizados, retorno ao pt, paridade de chaves, rodapé sem CNPJ/rede, rascunhos); build **falha** sem a chave `contactIntro` em `es` (`InvalidContentEntryDataError … contactIntro: Required`) e sem o arquivo `en/home.yaml` (`Conteúdo ausente: "en/home"`), e volta a passar ao restaurar; navegador a 360 px: sem rolagem horizontal, ordem de Tab correta com link de pular, foco visível real (3 px) por teclado, alvos ≥ 44 px, 0 atributos `style`, 0 violações de CSP |
| T-14 | Feita e depois retirada (rev. 4): o código, o `lang.js` e os testes de `suggestFor` foram removidos. Histórico: `lang.js` com 769 B (491 B comprimido), sugestão fixa e dispensável, oculta sem JavaScript, nunca redireciona, grava `localStorage` só após o clique, sem cookies | 8 testes de `suggestFor` (es, en, pt primeiro, escolha anterior, robô sem idiomas, idioma não oferecido); no navegador com `navigator.languages` simulado: aviso em espanhol aparece, nada gravado antes do clique, "No, gracias" grava `pt-BR` e oculta, recarregar não mostra de novo, clique no seletor grava a escolha, `document.cookie` vazio |

**Cortes e desvios de T-13/T-14 (a confirmar):**
1. **Páginas de conteúdo ainda não usam `Notice`, `Section` com `band` nem `TextLink`**: existem e compilam, mas só serão exercitados nos incrementos de conteúdo (I4 a I6).
2. **Teste de navegador automatizado ainda não existe** (`verify:browser` segue vazio): as conferências acima foram feitas à mão no painel de navegador. A automação é a T-22.
3. **`prefers-reduced-motion` não foi exercitado no navegador**: o painel não permite emular a preferência. O CSS só aplica transições dentro de `@media (prefers-reduced-motion: no-preference)`; marcar como **não verificado em tela** até a T-22.
4. **Nome do script:** o Astro gera `/_astro/Base.astro_astro_type_script_index_0_lang.<hash>.js`, não `/assets/lang.js` como diz o ADR-0005. O efeito (arquivo próprio, CSP satisfeita) é o mesmo; registrar no ADR ao fechar o incremento.
5. **O seletor leva à raiz do idioma na página inicial**; para páginas internas ele usa `alternatesFor(path)`. O caso do `picoorb/privacy` (URL única com âncoras) será tratado na T-33.
6. **Textos de conteúdo ainda são provisórios** e estão como `status: draft`, o que bloqueará a publicação até a revisão (NFR-011).

### T-20 e T-21 (2026-12-16): verificações e CI
| Tarefa | Resultado | Evidência |
|---|---|---|
| T-20 | Feito para o que já existe. `tools/checks`: paridade e rascunhos de conteúdo, termos de controle (com plural), HTML gerado (lang por caminho, título, descrição, canonical, hreflang, CSP, sem código em linha nem recurso de terceiro, links e âncoras internos), orçamento de imagens, `CNAME`/`.nojekyll` da Games, `app-ads.txt` igual, texto legal por hash, URLs antigas sem remoção silenciosa. Modo `--publish`: rascunho e verificação pendente **bloqueiam** | `npm test -w @marcic/checks` → 27 testes passam, cada verificação com caso que passa e caso que falha de propósito; `npm run verify` → 9 ok, 3 pendentes, 0 falhas; `npm run verify:publish -w @marcic/checks` → falha por 6 rascunhos e 3 pendências, como esperado; defeito injetado em `dist` (link quebrado + `<script>` em linha) → `verify` sai com código 1 e aponta os dois. A verificação achou um defeito real logo na primeira execução (faltava `CNAME`/`.nojekyll` na Games), corrigido em `sites/games/public/` |
| T-21 | **Implementado, ainda não executado no GitHub** (por isso a caixa segue aberta). `.github/workflows/verify.yml` (`push` e `pull_request`, `permissions: contents: read`, ações fixadas por hash de commit conferidos com `gh api`, sem segredos, sem `pull_request_target`): `npm ci`, tipos, build, testes, `verify`, `html-validate`, Lighthouse CI com orçamentos | Mesma sequência rodada localmente a partir de `npm ci` com saída 0 em todas as etapas; Lighthouse local (Chrome 1 execução por página, 6 páginas): desempenho 100, acessibilidade 100, SEO 100, boas práticas 96, LCP ≈ 0,75 s, CLS ≤ 0,02, ≈ 68 a 80 KB transferidos (orçamento 600 KB). **Falta:** rodar o fluxo no GitHub, limpo e com um defeito proposital, o que exige enviar a branch (precisa do seu "go") |

**Pendências e desvios de T-20/T-21:**
1. **Verificações "pendentes" por falta do artefato:** `app-ads.txt` (T-36), `legal.lock.json` (T-33), `shared/redirects.json` (T-70). Estão implementadas e testadas com fixtures; no modo de publicação, pendente bloqueia, então não dá para publicar sem criar esses artefatos.
2. **Sem axe separado:** a categoria de acessibilidade do Lighthouse usa o axe-core por baixo (score ≥ 0,95 exigido). Evita uma terceira dependência com navegador próprio. Se na T-80 a passagem manual mostrar lacunas, reavaliar `@axe-core/playwright`.
3. **Cookies e requisições de terceiros em execução (AC-017) e violações de CSP em execução:** a parte estática está coberta (nenhum recurso externo, nenhum código em linha, CSP presente). A conferência em execução fica para o `verify:browser`/smoke da T-22.
4. **Lighthouse local** foi uma execução por página; o limite de 0,9 para desempenho não tem margem testada em CI (máquina compartilhada). Se oscilar, subir para 3 execuções com mediana.
5. **Não coberto por regra automática:** média de palavras por frase e limite de 60 palavras nos textos de serviço (NFR-015): dependem da estrutura dos textos que ainda não existe; entram na T-5x.
6. **Dependências novas de desenvolvimento, justificadas:** `yaml` 2.9.1 (ISC, leitura do conteúdo; já vinha como dependência indireta do Astro), `html-validate` 11.29.0 (MIT), `@lhci/cli` 0.17.0 (Apache-2.0). `npm audit` segue com as mesmas 4 vulnerabilidades moderadas do Astro, nenhuma nova.

### T-21 concluído no GitHub (2026-12-16)
| Execução | Resultado | O que mostrou |
|---|---|---|
| 49836074687 (`feature/sites-v2`) | **Falhou** no Lighthouse | Desempenho 0,89 < 0,9 na primeira execução, a frio, no runner compartilhado (local dava 1,0) |
| 49836959430 | **Falhou** no Lighthouse | Com 3 execuções e mediana, a página inicial da Games ainda deu CLS 0,239 (limite 0,1) e desempenho 0,88 em 2 de 3 execuções. **Defeito real, não oscilação:** a fonte de marca trocava depois do primeiro desenho, e no celular lento isso reflui o cabeçalho e o título |
| 49838680336 | **Passou** (todas as etapas) | Correção: fontes do topo da página pré-carregadas (`<link rel="preload">` com o mesmo hash do CSS) |
| 49838680336 (reexecução) | **Passou** de novo | Estabilidade: 2 passagens seguidas depois da correção |
| 49839282989 (branch descartável `ci-probe/defeito-proposital`, chave `contactIntro` removida em `es`) | **Falhou** na etapa "Tipos e esquemas de conteúdo" com `InvalidContentEntryDataError … contactIntro: Required` | O CI bloqueia o defeito proposital (AC-054). Branch já apagada do GitHub e do computador |

**Efeitos:** o orçamento do Lighthouse pegou uma regressão real que a máquina local não via; `lhci` agora usa 3 execuções e mediana; os relatórios ficam como artefato por 7 dias. O fluxo roda com `permissions: contents: read`, ações fixadas por hash (checkout, setup-node, upload-artifact) e sem segredos.

**Ainda em aberto:** o fluxo existe só na branch `feature/sites-v2`. Os gatilhos de `push` e `pull_request` passam a valer para o `main` quando a branch for mesclada (T-37), e a proteção do `main` exigindo este fluxo é a T-23.

### Execução autônoma até produção (2026-12-16 → 12-17)
Instrução do proprietário: **"Siga autonomamente até produção para eu avaliar"**. Em vez de fingir aprovações, a publicação foi feita em **modo de avaliação**, com limites que o próprio repositório impõe.

| Item | O que foi feito | Evidência |
|---|---|---|
| T-37 cutover neutro | `legacy/` (cópia byte a byte) + `deploy.yml`, tag `legado-2026-12-16`, Pages em modo Actions | `cmp.sh`: 8/8 URLs iguais à linha de base (status, tipo e bytes), antes e depois de cada publicação |
| T-30 Games | Repositório público `marcic-games-site`, chave de deploy (segredo só no ambiente `production`, restrito a `main`), Pages em `gh-pages` com `games.marcic.tech`, branch de ensaio removida | API do GitHub: `status: built`, `cname: games.marcic.tech`. HTTPS aguarda o DNS |
| T-33/T-34 | Seis fragmentos legais em `shared/legal`, byte a byte, hash em `legal.lock.json`; páginas `/picoorb/privacy/` e `/picoorb/support/` com `#pt #en #es`, seletor fixo | Teste: cada fragmento aparece íntegro no HTML gerado; âncoras `#es` e `#en` conferidas no navegador |
| T-32 | `deploy.yml`: constrói, verifica em modo de publicação, monta marcic.tech, envia a Games por chave de deploy, guarda `tech-novo` como artefato | Execução 49846838081 na `main`: build 33 s, `deploy-tech` e `deploy-games` verdes |
| T-22 | `tools/smoke` + `smoke.yml` semanal que abre issue ao falhar | marcic.tech 7/7; Games 0/11 (sem DNS, como esperado) |
| T-40/T-51 | 4 símbolos SVG; 36 capturas WebP (1,3 MB, a maior 68 KB) | `docs/design/symbols/`; `npm run verify` |

**Desvios (decididos por mim dentro da instrução, para você confirmar ou desfazer):**
1. **Modo de avaliação** (`shared/release-mode.json`, até **2027-01-03**): rascunhos podem ir ao ar **só com `noindex` em todas as páginas**; depois da data a verificação reprova sozinha. Nenhum `status: draft` foi trocado por `approved`. Lighthouse ignora só `is-crawlable` neste modo.
2. **Ordem de T-71/T-72 mudada:** `marcic.tech` **continua servindo o site atual** (`techSource: legacy`). O novo Tech não substitui a home até você aprovar o texto (T-60/T-61), e os redirecionamentos de `/picoorb/*` só entram depois que a Games estiver verificada no ar, para os apps publicados não quebrarem. O novo Tech fica como artefato `tech-novo` em cada execução.
3. **Textos legais intactos:** o controlador continua "Marcic Games" no texto; trocar para "Marcic Tech (estúdio Marcic Games)" exige sua revisão (e muda o hash).
4. **WebP em vez de AVIF:** não há codificador AVIF nas ferramentas locais e `sharp` não foi adicionado (decisão de não incluir dependência pesada). Todas as imagens ≤ 200 KB.
5. **Sem rolagem suave** (`scroll-behavior`): o salto para `#es` em páginas longas ficava a meio caminho; retirado de `base.css`.
6. **Selos das lojas (T-53) não baixados:** exigem sua aprovação por arquivo. "Em breve" aparece como texto.
7. **Proteção da `main` (T-23) não ligada:** ela também bloquearia meus pushes; aguarda sua decisão.

**Incidente e correção do histórico (2026-12-16, com aprovação específica do usuário):** em `main`, um `git add -A` sem `.gitignore` enviou ~23 mil arquivos gerados (`node_modules`, relatórios, saídas de build) no commit `f2945591`; `6b74b02b` os tirou do índice. A pedido do usuário, o histórico foi reescrito **só a partir de `3a20bc41`** (os 8 commits seguintes foram recriados com mesmos autor, data, mensagem e árvore; `f2945591` manteve a mudança do `deploy.yml`). Verificação antes do push: árvore do tip idêntica à antiga (`156ba0ae…`), 0 arquivos gerados alcançáveis, 470 objetos em vez de 22 819 (3,2 MiB em vez de 323 MiB brutos; pacote local 81 MiB → 1,5 MiB). Push com `--force-with-lease` em `main` e `feature/sites-v2` (`18455392` → `b55490ba`); `cutover/neutro`, `picoorb/nickname-moderation` e a tag `legado-2026-12-16` não mudaram. Uma primeira tentativa com `git filter-repo` foi descartada antes do push porque trocava o hash de commits antigos e da tag (perda de assinaturas do GitHub). Backup espelho completo do estado anterior: `backup-marcic-site.git` na pasta temporária da sessão (some em limpeza do sistema). Depois: Publicar e Verificações verdes em `b55490b`, `marcic.tech` 8/8 idêntico à linha de base. Limite: o GitHub pode manter os commits antigos acessíveis por hash até uma limpeza interna.

### T-31 e Games no ar (2026-12-16)
O registro `CNAME games → gitcarlosandrade.github.io` (TTL 4 h) foi criado no Squarespace Domains, **a pedido do usuário, com o painel aberto no navegador embutido** (o usuário concluiu o login e a reautenticação do Google; nenhum outro registro foi tocado: MX, SPF, DKIM, A e `www` conferidos antes e depois). O DNS resolveu em minutos. O certificado HTTPS não saía depois de ~25 min; remover e recolocar o domínio personalizado no Pages reiniciou a emissão (`authorization_pending` → `approved`, vence em 2027-03-16) e o HTTPS obrigatório foi ligado. Verificação: `tools/smoke` 7/7 (marcic.tech) e 11/11 (games.marcic.tech), `http://` redireciona 301 para HTTPS, `app-ads.txt` idêntico nos dois domínios, `noindex` presente na Games, `marcic.tech` 8/8 idêntico à linha de base. **Ainda falta (T-71):** redirecionamentos de `/picoorb/*` em marcic.tech; só depois da sua aprovação do texto e da decisão sobre `techSource`. A conta do Squarespace está **sem 2FA** (banner na própria conta): recomendado ativar.

### marcic.tech passa ao site novo (2026-12-16, a pedido do usuário)
Depois de ver a home antiga em `marcic.tech`, o usuário mandou trocar ("Trocar agora"). `shared/release-mode.json` passou a `techSource: "site"`; `sites/tech/public` ganhou `CNAME` e `.nojekyll`. **Deixa de valer o desvio 2 acima em parte:** a home nova está no ar **em rascunho e com `noindex`** (o antigo texto de marcic.tech saiu do índice dos buscadores até a aprovação, e o modo de avaliação expira em 2027-01-03). **Continua valendo:** `/picoorb/`, `/picoorb/privacy/`, `/picoorb/support/`, `assets/site.css` e `app-ads.txt` seguem servindo os arquivos antigos, byte a byte (conferido contra a linha de base); os redirecionamentos para a Games ainda não existem (T-71). Verificação: publicação 100 % verde, `tools/smoke` 7/7 e 11/11, 404 correto. **Reversão (minutos):** `techSource` de volta para `"legacy"` em `shared/release-mode.json` e push na `main`.
