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
