# Design System: Marcic Tech e Marcic Games

- Status: **Aprovado pelo usuário em 2026-12-16** (item separado do portão da arquitetura)
- Mode: **new** (o sistema atual, extraído em 2026-12-16, está em [design-system-extract-2026-12-16.md](design-system-extract-2026-12-16.md) e serve de linha de base; ele é substituído)
- Visual direction: [visual-direction.md](visual-direction.md) · Stack: Astro 7 estático + CSS próprio com variáveis (sem biblioteca de componentes, sem Tailwind), componentes `.astro` em `packages/ui` ([ADR-0002](../adr/0002-gerador-de-site.md), [ADR-0003](../adr/0003-repositorio-e-publicacao.md))

## 1. Princípios
1. **Código comum, visual independente:** os nomes dos tokens e dos componentes são os mesmos nos dois sites; os valores vêm do tema de cada site.
2. **HTML nativo primeiro:** `a`, `button`, `nav`, `section`, `figure`; nenhum `div` clicável; nenhum componente sem necessidade demonstrada.
3. **Sem valores soltos:** componentes só usam tokens; cor, espaçamento e raio fora dos tokens falham na revisão.
4. **Conteúdo sem JavaScript:** nenhum componente depende de script para funcionar.
5. **Acessibilidade como padrão:** cada componente nasce com foco, nome acessível e contraste verificado.

## 2. Direção visual (resumo)
Tech: "calor editorial" (off-white quente, verde-petróleo, laranja pontual, serifa suave). Games: "bloco divertido" (creme, rosa-framboesa, amarelo, tinta escura, bordas e sombra dura). Detalhes na [direção visual](visual-direction.md).

## 3. Tokens
Fonte de verdade (a criar): `packages/ui/src/styles/tokens.css` (estrutura e valores comuns) e `sites/<site>/src/styles/theme.css` (valores visuais do site). Nomenclatura: `--<grupo>-<papel>[-<variação>]`, em minúsculas com hífen. Este documento indexa; se divergir do CSS, vale o CSS.

| Grupo | Tokens (nomes) | Notas |
|---|---|---|
| Cor (semântica) | `--color-bg`, `--color-surface`, `--color-surface-sunken`, `--color-text`, `--color-text-muted`, `--color-border`, `--color-border-strong`, `--color-primary`, `--color-primary-hover`, `--color-on-primary`, `--color-accent`, `--color-accent-hover`, `--color-on-accent`, `--color-secondary`, `--color-band`, `--color-on-band`, `--color-success`, `--color-warning`, `--color-error`, `--color-info`, `--color-focus` | Só tema claro no lançamento; valores por site em §3.1 |
| Tipografia | `--font-heading`, `--font-body`, `--font-size-0` a `--font-size-6`, `--font-weight-regular/medium/bold/heavy`, `--line-height-tight/normal`, `--measure` | Escala fluida (§5) |
| Espaçamento | `--space-1` (4 px) a `--space-10` (128 px) | §6 |
| Raio e borda | `--radius-sm/md/lg/pill`, `--border-width` | Tech 8/16/28/999 px, borda 1 px; Games 10/18/28/999 px, borda 2 px |
| Sombra e elevação | `--shadow-none`, `--shadow-raised`, `--shadow-hard` | Tech usa `raised` suave; Games usa `hard` (4 px 4 px 0 em `--color-text`) |
| Pontos de quebra e contêineres | `--bp-sm` 600, `--bp-md` 900, `--bp-lg` 1200, `--container-text` 42rem, `--container-wide` 68rem (Tech) / 72rem (Games) | Consultas de mídia mobile-first |
| Camadas (z-index) | `--z-base` 0, `--z-sticky` 100, `--z-skip-link` 1000 | Sem outros |
| Movimento | `--duration-fast` 80ms, `--duration-normal` 120ms, `--duration-slow` 200ms, `--ease-standard` `cubic-bezier(.2,0,0,1)` | Com `prefers-reduced-motion`, durações vão a 0 |

### 3.1 Valores de cor por site (tema claro)
| Token | Tech | Games |
|---|---|---|
| `--color-bg` | `#FAF8F5` | `#FFF9EE` |
| `--color-surface` | `#FFFFFF` | `#FFFFFF` |
| `--color-surface-sunken` | `#F1EDE6` | `#FFEFD0` |
| `--color-text` | `#1C1B1A` | `#1B1533` |
| `--color-text-muted` | `#55524D` | `#4F4870` |
| `--color-border` | `#D9D3C9` (decorativa) | `#1B1533` |
| `--color-border-strong` (campos e limites de controles) | `#6B665F` | `#6F678F` |
| `--color-primary` / hover / on | `#0B6E75` / `#095A60` / `#FFFFFF` | `#C8174F` / `#A81242` / `#FFFFFF` |
| `--color-accent` / hover / on | `#F26B1D` / `#E85F10` / `#1C1B1A` | `#FFC72C` / `#F2B91A` / `#1B1533` |
| `--color-secondary` | `#7FE0D0` (só sobre a faixa) | `#2442D6` |
| `--color-band` / `--color-on-band` | `#0F2A2C` / `#F4F1EA` | `#1B1533` / `#FFF9EE` |
| `--color-success` / `warning` / `error` | `#1E7B3A` / `#8A5A00` / `#B3261E` | iguais |
| `--color-info` | `#0B6E75` | `#2442D6` |
| `--color-focus` | `#1C1B1A` (anel 3 px, afastamento 2 px) | `#1B1533` |

## 4. Registro de contraste
Valores calculados com a fórmula de luminância relativa do WCAG 2.2 (script em Python executado em 2026-12-16). Texto precisa de ≥ 4,5:1 e elementos de interface de ≥ 3:1. Quando o mesmo cálculo for incorporado às verificações do projeto (ADR-0007), este quadro passa a ser gerado.

**Marcic Tech**
| Par | Razão | Texto ≥ 4,5 | UI ≥ 3 |
|---|---|---|---|
| Texto `#1C1B1A` sobre fundo `#FAF8F5` | 16,22 | Sim | Sim |
| Texto sobre superfície branca / sobre `#F1EDE6` | 17,20 / 14,74 | Sim | Sim |
| Texto suave `#55524D` sobre fundo / sobre rebaixado | 7,34 / 6,66 | Sim | Sim |
| Link verde-petróleo `#0B6E75` sobre fundo / sobre branco | 5,66 / 6,00 | Sim | Sim |
| Botão: branco sobre `#0B6E75` / hover `#095A60` | 6,00 / 7,95 | Sim | Sim |
| Botão laranja: texto `#1C1B1A` sobre `#F26B1D` / hover `#E85F10` | 5,65 / 4,98 | Sim | Sim |
| **Laranja `#F26B1D` sobre o fundo** | **2,87** | **Não: nunca como texto** | Não como único limite (botão tem texto escuro e área grande) |
| Faixa: texto `#F4F1EA` sobre `#0F2A2C` / menta `#7FE0D0` | 13,41 / 9,71 | Sim | Sim |
| Laranja sobre a faixa `#0F2A2C` | 4,97 | Sim (texto grande e detalhes) | Sim |
| Borda de campo `#6B665F` sobre o fundo | 5,37 | n/a | Sim |
| Sucesso `#1E7B3A` / aviso `#8A5A00` / erro `#B3261E` sobre fundo | 5,02 / 5,59 / 6,17 | Sim | Sim |
| Anel de foco `#1C1B1A` sobre fundo | 16,22 | n/a | Sim |

**Marcic Games**
| Par | Razão | Texto ≥ 4,5 | UI ≥ 3 |
|---|---|---|---|
| Texto `#1B1533` sobre fundo `#FFF9EE` / sobre branco | 16,67 / 17,48 | Sim | Sim |
| Texto suave `#4F4870` sobre fundo | 8,04 | Sim | Sim |
| Link rosa `#C8174F` sobre fundo | 5,43 | Sim | Sim |
| Botão: branco sobre `#C8174F` / hover `#A81242` | 5,69 / 7,42 | Sim | Sim |
| Botão amarelo: texto `#1B1533` sobre `#FFC72C` | 11,20 | Sim | Sim |
| **Amarelo `#FFC72C` sobre o fundo** | **1,49** | **Não: nunca texto nem limite** | Não: botões amarelos têm borda de tinta de 2 px (tinta sobre fundo 16,67) |
| Azul `#2442D6` sobre fundo / branco sobre azul | 7,09 / 7,43 | Sim | Sim |
| Texto escuro sobre menta `#7BE0C3` | 11,06 | Sim | Sim |
| Faixa: texto `#FFF9EE` sobre `#1B1533` / amarelo sobre a faixa | 16,67 / 11,20 | Sim | Sim |
| Borda de campo `#6F678F` sobre fundo | 4,99 | n/a | Sim |
| Sucesso / aviso / erro sobre fundo | 5,07 / 5,66 / 6,24 | Sim | Sim |
| Anel de foco `#1B1533` sobre fundo | 16,67 | n/a | Sim |

Calculados também em 2026-12-16: texto `#1B1533` sobre `#FFEFD0` 15,40; texto suave `#4F4870` sobre `#FFEFD0` 7,42; link rosa `#C8174F` sobre `#FFEFD0` 5,01; texto `#1B1533` sobre o hover amarelo `#F2B91A` 9,76 (o `#FFEFD0` sobre o fundo é só 1,08: é uma diferença de superfície, nunca um limite). **Não medidos ainda:** texto sobre as imagens das capturas e qualquer cor que o `/visual-qa` mude.

## 5. Tipografia
| Item | Tech | Games |
|---|---|---|
| `--font-heading` | Fraunces (variável), reserva `Georgia, serif` | Bricolage Grotesque (variável), reserva `system-ui, sans-serif` |
| `--font-body` | DM Sans (variável), reserva `system-ui, sans-serif` | Figtree (variável), reserva `system-ui, sans-serif` |
| Pesos | títulos 600–700; texto 400; interface 500–600 | títulos 700–800; texto 400; interface 600–700 |
| Escala (`clamp()`; razão 1,2) | `--font-size-0` 1rem; `-1` 1.2rem; `-2` 1.44rem; `-3` 1.73rem; `-4` 2.07rem; `-5` 2.49rem; `-6` 2.99rem a 3.75rem (valores base; fluidos entre 360 e 1200 px) | idem |
| Altura de linha | 1,6 texto; 1,15–1,25 títulos | idem |
| Medida | `--measure` = 66ch | idem |
Carregamento: `@font-face` com `font-display: swap`, arquivos `woff2` do subconjunto latino, pré-carga só da fonte do corpo e do título usados na primeira tela, reserva com `size-adjust`. Fonte de verdade: pacotes `@fontsource-variable/*` (OFL-1.1) copiados no build.

## 6. Escala de espaçamento
Base 4 px: `--space-1` 4, `-2` 8, `-3` 12, `-4` 16, `-5` 24, `-6` 32, `-7` 48, `-8` 64, `-9` 96, `-10` 128. Espaço entre seções: `--space-9` no desktop, `--space-8` no celular. Espaço interno de botões: `--space-3` × `--space-5` (alvo mínimo 44 px de altura).

## 7. Inventário de componentes
Só o que o escopo exige (sem formulários: não há campos de entrada). Localização: `packages/ui/src/components/`.
| Componente | Variantes | Estados (padrão / hover / foco / ativo / desativado / carregando / erro) | Notas de acessibilidade |
|---|---|---|---|
| `SkipLink` | — | foco visível; padrão oculto fora da tela | Primeiro foco da página; leva a `#main` |
| `Header` + `Nav` | Tech, Games | link: padrão, hover (sublinhado), foco, atual (`aria-current`) | `nav` com `aria-label`; 3–4 itens quebram em 2 linhas; sem hambúrguer |
| `Logo` | claro, sobre faixa escura | padrão, foco (é link) | Símbolo em SVG com `aria-hidden`; nome em texto; link com nome acessível "Marcic Tech — início" |
| `LanguageSwitcher` | cabeçalho, fixo (páginas legais) | padrão, hover, foco, atual | Links `<a lang hreflang>`; `aria-current="true"` no atual; funciona por teclado |
| `LanguageSuggestion` | — | visível/oculto; botão de dispensar com foco | `role="region"` com nome; não rouba o foco; some se houver escolha |
| `Button` | primary, accent, quiet | padrão, hover, foco, ativo ("afunda" na Games), desativado | `a` ou `button`; alvo ≥ 44 px; desativado só para `button` real e com texto explicando |
| `TextLink` | — | padrão (sublinhado), hover, foco, visitado | Sublinhado sempre; sem cor como único sinal |
| `Section` + `SectionTitle` | claro, sunken, faixa | — | Uma `h1` por página; títulos em ordem; `aria-labelledby` |
| `Hero` | Tech, Games | — | Título e texto no HTML inicial |
| `ServiceItem` (Tech) | — | — | Lista `ol` com número visível; texto ≤ 60 palavras |
| `ProductPanel` (Games e Tech) | — | link do painel: padrão, hover, foco | Um único link por painel (sem links aninhados) |
| `StoreBadge` | disponível (link), em breve (texto) | padrão, hover, foco; "em breve" sem hover | "Em breve" é texto estático com data; nunca botão desativado |
| `ScreenshotGallery` | — | imagem: carregando (espaço reservado), falha (texto alternativo) | Grade 2/3/4 colunas, sem carrossel; `alt` por idioma; `width`/`height` declarados |
| `LegalDocument` | — | âncora ativa (`:target`) | Três `section` com `lang`; `scroll-margin-top` por causa do seletor fixo |
| `ContactBlock` | — | e-mail: padrão, hover, foco | Endereço visível como texto e como `mailto:`; sem formulário |
| `Notice` | info, erro | — | Usado na 404 e nos avisos; `role="status"` quando dinâmico |
| `Footer` | Tech, Games | links: padrão, hover, foco | Linha legal; CNPJ e redes só se configurados |
| `Seo` (cabeça) | — | — | `lang`, título, descrição, `canonical`, `hreflang`, Open Graph |

## 8. Padrões de interação
- **Feedback:** hover e foco mudam cor/sublinhado; pressionado muda posição (Games) ou cor (Tech). Nada depende só de hover.
- **Links externos** (lojas, `games.marcic.tech`): texto diz para onde vai; mesma aba; `rel="noopener"`.
- **E-mail:** `mailto:` com o endereço escrito ao lado.
- **Avisos:** texto curto e um caminho de volta; sem toasts nem diálogos neste escopo (se surgirem, exigem foco preso, Esc e retorno do foco).
- **Estados de dados:** não há carregamento de dados; os estados relevantes (sem JS, idioma sem tradução, imagem falhou) estão na matriz da [especificação de UX](ux-specification.md).

## 9. Regras responsivas
| Ponto | Navegação | Grade | Tipografia | Imagens e alvos |
|---|---|---|---|---|
| 360–599 | Logo acima; itens quebram em 2 linhas; seletor de idioma visível | 1 coluna | Escala mínima | Capturas em 2 colunas; alvos ≥ 44 px |
| 600–899 | Logo e itens na mesma linha quando couber | 1–2 colunas | Escala intermediária | Capturas em 3 colunas |
| 900–1199 | Cabeçalho horizontal | 12 colunas, texto 42rem | Corpo 18 px | Capturas em 4 colunas |
| ≥ 1200 | Igual; contêiner máximo (68/72rem) centralizado | idem | Escala máxima | idem |
Sem rolagem horizontal de 320 a 1920 px; reflow a 320 px com zoom de 400 % sem perder conteúdo; tabelas (se houver) viram listas; nada que só funcione com hover.

## 10. Regras de movimento
Só transições de cor, sublinhado e posição de 4 px, com os tokens de duração. Sem animação de rolagem, sem loops, sem paralaxe, sem animação que desloque o layout. `@media (prefers-reduced-motion: reduce)`: todas as transições a `0`, `scroll-behavior: auto`. Nada pisca mais de 3 vezes por segundo.

## 11. Requisitos de acessibilidade (WCAG 2.2 AA)
- Estrutura: uma `h1`, títulos em ordem, marcos (`header`, `nav`, `main`, `footer`), `lang` na página e em cada trecho em outro idioma.
- Teclado: toda função operável; ordem de foco lógica; foco visível (anel de 3 px, ≥ 3:1, afastamento 2 px); link "pular para o conteúdo".
- Alvos de toque ≥ 44×44 px (acima do mínimo de 24×24 do WCAG 2.2).
- Cor nunca é o único sinal; links sublinhados; estado atual com `aria-current` e texto.
- Imagens com `alt` no idioma da página; decorativas com `alt=""`.
- Âncoras das páginas legais deixam o título visível sob o seletor fixo (`scroll-margin-top`).
- Verificação: axe nos modelos, passagem manual de teclado, zoom de 200 %/400 %, `/visual-qa`.

## 12. Convenções de implementação
- **Estrutura:** `packages/ui/src/{styles,components,layouts,i18n}`; cada site tem `src/styles/theme.css` (valores), `src/content/`, `src/pages/`.
- **Adicionar um token:** declarar o nome em `tokens.css`, dar o valor em cada `theme.css`, atualizar este documento e o registro de contraste; sem valor solto em componente.
- **Adicionar um componente:** só quando houver três usos ou uma necessidade clara; usar elemento nativo, definir estados, nome acessível e teclado; documentar aqui.
- **Estilos:** CSS com variáveis em arquivo externo (`inlineStylesheets: 'never'`); sem `style=""` nem `<style>` em linha (o legado tinha dois `style=""`); a CSP por `<meta>` bloquearia código em linha (ADR-0001).
- **Texto:** nenhum texto em idioma dentro de componentes; vem do conteúdo.
- **Imagens:** `width` e `height`, `alt`, orçamento de 200 KB (ADR-0004).

## 13. Lacunas e limitações conhecidas
1. Símbolos e logotipos ainda não existem (FR-070); a posição, o tamanho e o espaço de proteção ficam definidos quando as propostas forem aprovadas.
2. Cores não medidas: só as que o `/visual-qa` vier a mudar.
3. Fontes escolhidas sem teste de renderização nem medição de peso (a medir no primeiro incremento).
4. Sem tema escuro (decisão a confirmar); a estrutura permite, mas a verificação de contraste teria de ser refeita.
5. Componentes de formulário, diálogo, tabela e paginação não estão no escopo e não foram definidos.
6. Orçamentos de desempenho (LCP, CLS, peso) só serão verificados com páginas reais.
