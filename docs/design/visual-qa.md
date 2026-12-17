# Visual QA Report: site inteiro (5 rotas) — 2026-12-16

- Routes/features: `/`, `/picoorb/`, `/picoorb/privacy/`, `/picoorb/support/`, `/404.html` (aberto direto; o `http.server` não roteia para ele).
- Tooling used: navegador embutido do app Claude (screenshots, JS de inspeção, teclado); servidor `python3 -m http.server 8765` (encerrado ao final). Lighthouse/axe **não** estão no projeto e não foram instalados | Limitations: ver seção 5.
- Viewports usados: 320×700 (reflow), 360×800, 390×844, 768×1024, 1280×800, 1920×1080. Temas via emulação de `prefers-color-scheme`. Emulação de viewport redefinida ao final.
- **Cobertura real** (V = screenshot renderizado; J = medição de overflow por JS; — = não avaliado). O tema claro foi a passada completa; o escuro foi amostral.

| Rota | 320 | 360 | 390 | 768 | 1280 | 1920 |
|---|---|---|---|---|---|---|
| `/` | J | V+J (claro) | J | V (claro) | V (escuro e claro) + J | V + J (claro) |
| `/picoorb/` | — | V+J (claro) | V (escuro) | — | — | — |
| `/picoorb/privacy/` | J | V+J (claro) | V (escuro) | V (claro) | — | — |
| `/picoorb/support/` | — | V+J (claro) | — | — | V (claro, teclado e idiomas) | — |
| `/404.html` | — | V+J (claro) | J (escuro) | — | — | — |

Quando um achado diz "todos" nos viewports, vale só para o que a matriz mostra; os demais são inferência pelo CSS.
- Nenhum arquivo de código foi alterado. Os screenshots ficam no histórico da sessão e não foram salvos no repositório.

## 1. Findings
| ID | Severity | Route / state | Viewport | Observation | Evidence | Status |
|---|---|---|---|---|---|---|
| B1 | **Blocker** | `/`, `/picoorb/` — tema claro | todos | Texto do botão primário (`#10081f`, 15,2px/700) sobre gradiente roxo→azul-petróleo (`#7a2bc2`→`#006c7a`): contraste **2,74:1 a 3,18:1** (mínimo AA 4,5:1). Visualmente o rótulo "About PicoOrb"/"Support" fica escuro sobre fundo escuro. | Screenshot claro 1280×800 e 360; `site.css:112`, tokens `:24-25`; cálculo de contraste | Aberto |
| M1 | Major | `/picoorb/privacy/`, `/picoorb/support/` | 1280, 360 | Após escolher um idioma, o seletor e o cabeçalho saem da tela (a seção PT começa a ~924px de rolagem no suporte; a política tem 14.080px de altura em 360px). Não há "voltar ao topo", seletor fixo, nem indicação do idioma atual. Quem abre em EN e quer ES depende de rolar de volta manualmente. | Clique em `#pt`: `scrollY=924`, seletor fora da viewport; altura 14.080px (360) | Aberto |
| M2 | Major | `/`, `/picoorb/` | 1920, 768 | Conteúdo escasso: sem captura de tela, sem selo de loja/CTA de download, `/picoorb/` repete o que a home já diz. Em 1920 a coluna de 760px ocupa ~40% da largura, e a página parece vazia. | Screenshots 1920 e 768 | Aberto |
| m1 | Minor | `/picoorb/` | 320–390 | Selo "Coming soon to the App Store & Google Play" quebra em 2 linhas dentro de uma pílula (raio 999px), formando uma cápsula alta e estranha em 360px. | Screenshot claro 360 | Aberto |
| m2 | Minor | todas, tema claro | todos | Skip link: `#000` sobre `--focus` `#b35c00` = 4,45:1 (abaixo de 4,5:1). Funciona e é visível ao focar. | Screenshot do foco no skip; cálculo | Aberto |
| m3 | Minor | `/404.html` | todos | Sem rodapé (e portanto sem e-mail de contato); a home também não tem link de Privacidade no rodapé, ao contrário das outras páginas. | `footer` ausente (verificado por JS); código | Aberto |
| m4 | Minor | `privacy`, `support` | todos | Três `<h1>` por página (um por idioma). Estrutura confirmada: H1 → H2 → H3 em cada seção, sem pulo de nível. | Lista de headings via JS | Aberto |
| m5 | Minor | nav do cabeçalho | todos | Página atual indicada só por mudança de cor (`aria-current` sem sublinhado/peso), e nos botões `Português/English/Español` não há estado "ativo". | `site.css:75`; screenshots | Aberto |
| m6 | Minor | `privacy`, `support` | 360 | O seletor de idiomas encosta no `<h1>` (≈8px de respiro) enquanto o resto da página tem espaçamento generoso. | Screenshot 360 | Aberto |
| n1 | Nit | nav, e-mail do rodapé | todos | Links de texto com 17–18px de altura (abaixo do alvo confortável de 44px). Passam o critério mínimo de 24px por espaçamento (WCAG 2.5.8), então não é falha. | Medidas por JS | Aberto |
| n2 | Nit | home vs `/picoorb/` | todos | A ordem e o destaque dos botões diferem (home: About/Privacy/Support; `/picoorb/`: Support em destaque). Favicon de `privacy/support` difere do das demais (lido no código; não visível no painel). | Código | Aberto |

## 2. Checklist
| Item | Result | Notes |
|---|---|---|
| Typography consistency | OK | Fonte de sistema, escala fluida, `line-height` 1.65; legível em 320–1920. |
| Spacing / alignment | Parcial | Boa em geral; seletor de idioma colado no H1 (m6); pílula quebrada (m1). |
| Color / token usage | Parcial | Escuro excelente; claro falha no CTA (B1). Valores fixos fora dos tokens (ver auditoria #3). |
| Visual hierarchy | OK | Orbe → H1 → texto → card → botão primário é claro nas duas cores. |
| Responsive behavior, no overflow | OK (cobertura parcial) | Sem overflow medido por JS: as 5 rotas a 360; home e política a 320; home a 390, 1280 e 1920; 404 a 390 (escuro). A 768 só screenshots (home e política), sem medição. Demais combinações não medidas. Card empilha ≤520px (visto a 360 e 390). |
| Interaction feedback (hover, focus, active, disabled) | Parcial | Foco: anel de 3px visível (confirmado no skip link e na nav). Hover e `:active` **não exercitados** (só lidos no CSS; `:active` não existe). |
| Loading / empty / error states | OK (N/A) | Site estático; o 404 existe e funciona. |
| Keyboard and focus | Parcial | Ordem lógica de Tab verificada em `/picoorb/support/` (skip → marca → nav → conteúdo); skip link aparece ao focar e a nav mostra o anel de foco. As âncoras de idioma funcionam **ao clique** (acionadas por `.click()` via JS, com rolagem suave); a ativação **por teclado (Enter) não foi verificada**: o Enter caiu num link `mailto:` por contagem errada de Tabs. |
| Contrast, names, semantics, reduced motion | Falha parcial | Contraste falha em B1/m2. Landmarks, `lang` por seção, `aria-label` na nav e regra `prefers-reduced-motion` presentes (regra lida no CSS carregado; a preferência não foi emulada). |
| Performance (CLS / LCP / INP) | Parcial | Só 1 recurso (`site.css`, 5,3 KB); DOMContentLoaded 75ms / load 125ms em localhost. CLS/LCP/INP não medidos. |
| Visual regressions | N/A | Primeira linha de base; não há versão anterior para comparar. |

## 3. Scores
| Category | Weight | Score (1–5 / n.v.) | Justification |
|---|---:|---|---|
| Visual identity | 15% | 4 | Orbe neon coerente nos dois temas, paleta própria e reconhecível; porém é a única "assinatura" e não há imagem do jogo. |
| Layout and composition | 15% | 3 | Coluna limpa e bem alinhada, mas em 1920 fica pequena num campo vazio, `/picoorb/` quase não tem conteúdo e a política é uma página de 14.000px. |
| Typography | 10% | 4 | Escala e entrelinha confortáveis, título fluido; sem personalidade tipográfica (fonte de sistema), o que é coerente com o custo zero. |
| UX and usability | 20% | 3 | Navegação simples e funcional, mas sem seletor/retorno após trocar de idioma (M1), sem CTA de loja (M2), 404 sem rodapé. |
| Component consistency | 10% | 3 | Mesmos componentes em todas as páginas, porém rodapés, favicon e ordem de botões divergem, e a pílula quebra (m1). |
| Responsive behavior | 10% | 4 | Zero overflow de 320 a 1920; ajustes em 520px; pequenos defeitos de espaçamento. |
| Accessibility | 10% | 3 | Base boa (skip link, foco, semântica, `lang`, reduced-motion), mas o CTA do tema claro reprova AA (B1) e o skip link fica a 0,05 do limite. |
| Interaction and motion | 5% | 4 | Foco e rolagem suave verificados; orbe com animação suave e opt-out; hover/`:active` não testados visualmente. |
| Performance | 5% | 4 | Peso mínimo e carregamento rápido; Core Web Vitals não medidos, então não vai a 5. |

Weighted score: **3,45 / 5,0** (completo, com ressalvas de medição em Performance e Interação). Target ≥ 4,0.

Cálculo: 0,15·4 + 0,15·3 + 0,10·4 + 0,20·3 + 0,10·3 + 0,10·4 + 0,10·3 + 0,05·4 + 0,05·4 = 3,45.

## 4. Verdict
**Blocked** — defeito crítico de acessibilidade (B1: contraste do botão primário no tema claro, 2,74–3,18:1) e nota ponderada 3,45 abaixo do mínimo de 4,0. Nenhuma correção foi aplicada (esta avaliação é somente leitura).

## 5. Not verified
- **Tema escuro:** só amostral (home a 1280; `/picoorb/`, política e 404 a 390). `/picoorb/support/` nunca foi renderizada no escuro; contraste do escuro vem do cálculo, não de inspeção visual em todas as rotas.
- **Teclado:** ativação das âncoras de idioma com Enter/Espaço; Tab nas demais rotas (testado só no suporte).
- Combinações da matriz de cobertura marcadas com "—".
- Lighthouse, axe ou equivalente (não há no projeto; nada foi instalado); CLS, LCP e INP.
- Leitor de tela, ampliação de texto/zoom do navegador (o reflow foi coberto só por 320px de largura).
- Preferência `prefers-reduced-motion` emulada; estados de hover e `:active` renderizados.
- Outros navegadores além do painel embutido (Safari iOS, Firefox); comportamento de `background-attachment: fixed` e `100vh` em dispositivos reais.
- Favicons (são data URIs, não aparecem no painel); site publicado em `marcic.tech` (só o código local foi avaliado).
- Conteúdo jurídico da política.
- Ao exercitar o teclado, uma tecla Enter caiu num link `mailto:` do suporte; não enviou nada.


---

# Relatório 2 — nova identidade (R-11), 2026-12-16

## 1. Escopo e ferramentas
- **Rotas:** Tech `/`, `/en/`, `/es/`, `/404.html`; Games `/`, `/en/`, `/es/`, `/picoorb/`, `/en/picoorb/`, `/picoorb/privacy/`, `/picoorb/support/`, `/404.html`. Código da `feature/sites-v2` no commit `e66dd5e` mais as correções desta sessão, servido localmente a partir do `dist` (não é o site publicado).
- **Ferramentas (já no projeto, nada instalado):** Chrome headless por `puppeteer-core`; `axe-core` (regras wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa e best-practice); Lighthouse (`npm run lighthouse`, 3 execuções por página, perfil móvel padrão); `tools/checks`.
- **Viewports:** 320×700, 360×800, 390×844, 768×1024, 1280×800 e 1920×1080 em **72 combinações** de rota e tamanho (axe em 390 e 1280).
- **Medido em cada combinação:** estouro horizontal, CLS (após rolar a página inteira), erros de console e de rede, imagens sem `alt` ou quebradas, `<h1>` por página, pulo de nível de título, alvos de toque menores que 24×24 px.
- **Exercitado à parte:** Tab pelas três páginas (17, 17 e 13 paradas de foco, todas com indicador visível), botão de pausa com Enter (`aria-pressed`, rótulo trocado, `localStorage` só depois do clique, persiste ao recarregar), orbe com Espaço e Enter, texto a 200% a 640 px, sem JavaScript, com `prefers-reduced-motion: reduce`.
- **Comparação com referências** (capturas novas em Chrome, 1440×900, primeira tela): thoughtbot, Metalab, Supercell, Devolver. As capturas de terceiros não entram no repositório.

## 2. Achados
| ID | Severidade | Rota / estado | Observação | Evidência | Estado |
|---|---|---|---|---|---|
| A1 | **Major** (acessibilidade, AA) | Tech `/`, `/en/`, `/es/` e Games `/`, `/en/`, `/es/` | Botão `btn--accent` (faixa do caso e "Conhecer a Marcic Tech") com texto claro sobre fundo menta/ciano: a regra `.section--band a` vencia `.btn--accent` na cascata. O contraste dos tokens estava certo, o resultado renderizado não. | axe `color-contrast` (serious) em 12 de 12 páginas-viewport; Lighthouse `color-contrast` | **Corrigido** (`a:not(.btn)`); axe 0 violações e Lighthouse a11y 100 depois |
| A2 | Major (desempenho) | Tech `/` | CLS 0,386 ao carregar: o itálico da Instrument Serif (ênfase do título) não era pré-carregado e a troca de fonte reflua o título. | Observador de `layout-shift` | **Corrigido**; CLS 0 em todas as rotas |
| A3 | Major (responsivo) | Games `/` 1280 | Fileira de telas estourava a coluna e gerava rolagem horizontal. | `scrollWidth > innerWidth` | **Corrigido**; 0 estouros em 72 combinações |
| A4 | Nit | Games `/` 1280 | Última palavra do texto de apoio ("devolver.") sozinha na segunda linha. | Captura | **Corrigido** (`text-wrap: pretty`) |
| D1 | **Major** (identidade, não bloqueia) | Tech `/` 1280 e 1920 | O topo é só texto numa coluna à esquerda; a metade direita fica vazia. Ao lado de thoughtbot (rostos da equipe em cores fortes) e Metalab (imagem de tela cheia), a Tech perde na primeira impressão. A prova humana é o que falta, e depende da foto do fundador (§2A.4). Os celulares do PicoOrb só aparecem na terceira dobra. | Capturas `tech-1280.webp` e referências | Em aberto como observação de design: a foto foi descartada pelo proprietário em 2026-12-16 e o topo segue só texto; eventual tela do PicoOrb no topo mudaria a direção aprovada e precisa de aprovação |
| D2 | Minor | Games e Tech, 404 | Três `<h1>` por página (um por idioma), e nas legais também. Estrutura e `lang` por seção conferidos. | Contagem de títulos | Aceito (mesmo padrão do relatório 1, m4) |
| D3 | Minor | Games `/` | O espaço entre a fileira dos chefes e o bloco do jogo (~130 px) é maior que os outros. | Captura | Aberto, ajuste fino |
| D4 | Nit | Cabeçalho | Símbolos ainda provisórios (variante A); a escolha é sua até 12-24. | R-08 | Aguardando você |

Sem defeito crítico de acessibilidade, funcional ou responsivo em aberto.

## 3. Lista de verificação
| Item | Resultado | Notas |
|---|---|---|
| Tipografia | OK | Instrument Serif e DM Sans (Tech), Bricolage e Figtree (Games); títulos com ênfase em itálico ou cor, sem escala gigante. |
| Espaçamento e alinhamento | OK com D3 | |
| Cor e tokens | OK | Sem valores fixos nos componentes novos; contraste dos tokens (26 e 29 pares) e axe sobre a página renderizada. |
| Hierarquia | OK | Games: título, duelo, chefes, jogo. Tech: título, serviços, caso, contato. |
| Responsivo, sem estouro | OK | 0 estouros de 320 a 1920; texto a 200% sem estouro (Games, 640 px). |
| Foco e teclado | OK | Ordem lógica (pular conteúdo, marca, navegação, idiomas, conteúdo); todo foco com anel de 2 px ou mais; linha de serviço com anel na linha; botão de pausa e orbe operáveis por teclado. |
| Sem JavaScript | OK | Nada escondido; botão de pausa não aparece. |
| Movimento reduzido | OK | 0 animações e nada em `opacity: 0`. |
| Pausa (WCAG 2.2.2, AC-060) | OK | Visível no topo da Games; persiste depois do clique. |
| Alvos de toque | OK | Nenhum alvo interativo abaixo de 24×24 px nas 72 combinações (WCAG 2.5.8). |
| Imagens | OK | 0 sem `alt`, 0 quebradas; abaixo da primeira tela em `lazy` (agora verificado em `tools/checks`). |
| Desempenho | OK | Lighthouse: desempenho 99 a 100, acessibilidade 100, boas práticas 100, LCP 1,7 a 2,0 s (perfil móvel com limitação), CLS até 0,001, TBT 0. JavaScript 1,7 KB comprimido; maior primeiro carregamento 167 KB. |

## 4. Comparação com as referências (primeira tela, 1440×900)
| Referência | O que faz bem | Onde a Marcic está |
|---|---|---|
| thoughtbot | Rostos da equipe em recortes coloridos: prova humana e identidade imediata; botão vermelho forte; fonte mono nos rótulos. | **Atrás** na primeira impressão da Tech (D1). **À frente** em leveza e clareza dos serviços (linhas de problema e quando faz sentido, em linguagem simples). |
| Metalab | Imagem 3D de tela cheia, ousadia visual, muito movimento. | Escolha oposta e deliberada: leve e legível para público não técnico. Menos "uau", mais clareza. |
| Supercell | Arte dos personagens como herói, nome grande. Mostra faixa de cookies cobrindo o herói. | A Games tem personagens e ainda um brinquedo (o orbe), **sem faixa de cookies**. Em personagens e interação está à altura. |
| Devolver | Arte-chave de jogo, tipografia pesada, carrossel e faixa de cookies. | A Games é mais limpa e sem carrossel; tem menos catálogo (um jogo). |

## 5. Notas
| Categoria | Peso | Nota | Justificativa |
|---|---:|---|---|
| Identidade visual | 15% | 4 | Games forte e própria (4,5); Tech editorial coerente, mas o topo é só texto (3,5), e os símbolos são provisórios. |
| Layout e composição | 15% | 4 | Ritmo claro nas duas; D1 e D3 pesam. |
| Tipografia | 10% | 4,5 | Pares com personalidade, leitura confortável de 320 a 1920, sem pulo de título. |
| UX e usabilidade | 20% | 4 | Caminhos curtos, contato por e-mail visível, sem faixa de cookies, pausa e teclado funcionando; falta a prova humana na Tech. |
| Consistência de componentes | 10% | 4 | Mesmos botões, linhas e faixas nas duas marcas, em temas próprios; A1 corrigido. |
| Responsivo | 10% | 4,5 | 72 combinações sem estouro nem salto de layout. |
| Acessibilidade | 10% | 4 | axe 0, Lighthouse 100, teclado e foco verificados; **sem leitor de tela nem aparelho real**, por isso não sobe. |
| Interação e movimento | 5% | 4,5 | Pausa, persistência, reduce, sem JS e orbe por teclado exercitados; hover e `:active` só nas linhas de serviço. |
| Desempenho | 5% | 5 | Lighthouse 99 a 100, CLS 0, JavaScript 1,7 KB. |

**Nota ponderada: 4,18 / 5,0** (parcial: sem leitor de tela, aparelhos reais nem Safari e Firefox). Meta ≥ 4,0.
Cálculo: 0,15·4 + 0,15·4 + 0,10·4,5 + 0,20·4 + 0,10·4 + 0,10·4,5 + 0,10·4 + 0,05·4,5 + 0,05·5 = 0,60 + 0,60 + 0,45 + 0,80 + 0,40 + 0,45 + 0,40 + 0,225 + 0,25 = 4,175.

## 6. Veredito
**Aprovado pela verificação técnica e visual, com ressalvas** (4,18; sem defeito crítico em aberto; A1 a A4 corrigidos nesta rodada). O plano exige ainda **a sua avaliação no navegador** antes de qualquer remoção do `noindex`; esta nota não a substitui. D1 é a principal dívida de design e depende de você (foto do fundador) ou de uma mudança de direção que preciso que você aprove.

## 7. Não verificado
- **Leitor de tela** (VoiceOver, NVDA) e ampliação do sistema operacional; o reflow foi coberto por 320 px e por 200% de texto só na home da Games.
- **Safari (iOS e macOS) e Firefox**; `@media (scripting: enabled)`, `translate` e `scale` independentes e `text-wrap: pretty` foram conferidos só no Chrome. Em navegador sem esses recursos, o conteúdo aparece parado (degradação segura por desenho), mas não foi visto.
- **Aparelhos reais:** toque no orbe, ponteiro seguido pelos personagens, `100vh` e desempenho de animação em celular.
- Inspeção visual das páginas em inglês e espanhol da Games e da Tech além do automatizado (estouro, console, axe); capturas só em português.
- `:hover` e `:active` fora das linhas de serviço; contraste do texto da faixa escura sobre as telas do PicoOrb (as telas ficam ao lado do texto, não atrás).
- Qualidade das traduções e dos textos (R-09, aprovação sua).
- Site publicado; o servidor local não reproduz cabeçalhos do GitHub Pages.
- Capturas de evidência: [`visual-qa-2026-12-16/`](visual-qa-2026-12-16/) (Tech e Games a 1280, topo da Games, caso da Tech e PicoOrb a 390).

---

# Relatório 2026-12-16 (2): SEO, medição, consentimento, landing do PicoOrb e páginas da Tech (A-60, A-18, A-24)

**Escopo:** rotas novas e alteradas: Games `/picoorb/` (hero com "Em breve", FAQ, QR), `/picoorb/baixar/`, `/picoorb/imprensa/`; Tech `/servicos/<nome>/` (4), `/casos/picoorb/`; a **faixa de consentimento** e o controle de preferências nas duas marcas. Tier 2.
**Ferramentas:** navegador embutido (capturas e JavaScript na página), Chrome headless dirigido por `tools/checks/src/browser.mjs`, Lighthouse CI (`npm run lighthouse`). Páginas servidas do `dist`; a faixa foi vista em construção com o identificador de teste `G-TEST123456`.

## Evidência desta rodada
| O que | Como | Resultado |
|---|---|---|
| Faixa a 1280 e a 390 px (Games) | Captura e `getBoundingClientRect` | Região nomeada (`role="region"`, título associado); Recusar e Aceitar com **mesmo tamanho e destaque** (botões primários, 46 px de altura); sem deslocar o layout (`browser.mjs`: CLS < 0,001); a 390 px ocupa 42% da altura (357 de 844 px) e tem rolagem própria (`max-height: 70vh`) |
| Foco por teclado na faixa | Tab real e `getComputedStyle` | Anel de 3 px sólido em amarelo da marca com 2 px de distância; `:focus-visible` verdadeiro |
| Fluxos de consentimento | `browser.mjs` | **85 verificações, 0 falhas** (Google bloqueado) e **107, 0 falhas** (Google real, ID de teste): inicial negado, recusar, aceitar, revogar, escolha vencida e texto novo; 0 violações de CSP; cookies só do próprio endereço; peso do Google **157 KB** (limite 175 KB) |
| Páginas de serviço e caso a 1280/390 | Captura | Trilha de navegação, título com ênfase, passos numerados, perguntas em `details` nativo; sem estouro horizontal (`scrollWidth − clientWidth = 0` a 390 px); telas do caso em 3 colunas no celular |
| Lighthouse (3 execuções por rota; todas as asserções passaram) | `npm run lighthouse` na construção normal; com medição só as páginas iniciais e `/picoorb/` | Desempenho 0,97 a 1,00 (mínimo entre as execuções); acessibilidade 1,00; práticas 1,00; SEO 1,00 em todas as rotas dos dois sites, incluindo `/picoorb/baixar/`, `/picoorb/imprensa/`, `/servicos/aplicativos/`, `/casos/picoorb/` e `/en/servicos/sites/` |

## Achados
| # | Gravidade | Rota | Achado | Estado |
|---|---|---|---|---|
| Q1 | Menor | todas (com medição) | Em celular a faixa cobre ~42% da tela até a pessoa escolher; é o texto de divulgação do modo avançado, que não pode encurtar sem rever o aprovado | Título reduzido; texto mantido; **decisão sua** se quiser uma versão mais curta |
| Q2 | Menor | Tech `/en` e `/es` (com medição) | O link "Más información" / "Learn more" para a nota era acusado pelo Lighthouse (texto sem descrição) | Corrigido: "Leer el aviso de privacidad" / "Read the privacy notice" |
| Q3 | Menor | `/picoorb/baixar/` | Desempenho 0,97 numa das 3 execuções (imagem do QR e botões) | Dentro do orçamento (≥ 0,90); sem ação |

Nenhum defeito crítico de acessibilidade, funcionalidade ou responsividade aberto.

## Notas (parcial)
| Categoria | Peso | Nota | Justificativa |
|---|---:|---|---|
| Identidade visual | 15% | 4 | Páginas novas herdam os temas; cartões 1200×630 por marca coerentes com cada identidade |
| Layout e composição | 15% | 4 | Ritmo claro; faixa sólida e previsível; a lista de serviços é longa, mas escaneável |
| Tipografia | 10% | 4,5 | Mesmos pares; sem salto de título depois da animação |
| UX e usabilidade | 20% | 4 | Chamada para instalar acima da dobra; Recusar tão fácil quanto Aceitar; contato a um clique; a faixa em celular pesa (Q1) |
| Consistência de componentes | 10% | 4 | Breadcrumbs, FAQ, passos e botões reutilizam tokens existentes |
| Responsivo | 10% | 4 | 390 e 1280 inspecionados; **360, 768 e 1920 não** nesta rodada |
| Acessibilidade | 10% | 4 | Lighthouse 100, foco, alvos e região nomeada conferidos; **sem leitor de tela** |
| Interação e movimento | 5% | 4 | Revelação e transições existentes; sem movimento novo |
| Desempenho | 5% | 5 | Lighthouse 0,97 a 1,00; CLS 0; Google 157 KB |

**Nota ponderada (parcial): 4,10 / 5,0** (0,15·4 + 0,15·4 + 0,10·4,5 + 0,20·4 + 0,10·4 + 0,10·4 + 0,10·4 + 0,05·4 + 0,05·5 = 0,60+0,60+0,45+0,80+0,40+0,40+0,40+0,20+0,25 = 4,10).

## Veredito
**Aprovado tecnicamente, com ressalvas** (≥ 4,0, sem defeito crítico). A aprovação final depende da **sua** avaliação no navegador e da aprovação dos textos novos.

## Não verificado
- Leitor de tela e zoom do sistema; Safari e Firefox; aparelhos reais.
- 360, 768 e 1920 px nas rotas novas; inglês e espanhol por captura (só automatizados: estouro, console, Lighthouse).
- A ligação entre domínios (`_gl`) com os **domínios reais**: só dá para ver com `marcic.tech` e `games.marcic.tech` no ar e o DebugView do GA4.
- Eventos na tela do GA4 (DebugView) e as propriedades reais (dependem do O-1).
