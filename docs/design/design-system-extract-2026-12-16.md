# Design System: Marcic Games (marcic.tech) — extraído do código existente

- Status: **Aprovado em 2026-12-16** (baseline do site atual; o design system novo está em [design-system.md](design-system.md))
- Mode: **extract** (documenta o que existe; nenhum código foi alterado)
- Visual direction: não existe `docs/design/visual-direction.md` · Stack: HTML5 + um único CSS (`assets/site.css`, 139 linhas), sem framework, sem biblioteca de componentes, sem build, sem JS
- Fonte de verdade dos tokens: `assets/site.css:1-29`. Este documento indexa os valores; em caso de divergência, vale o CSS.
- Base: [auditoria](../audit/2026-12-16-audit.md) e [visual-qa](visual-qa.md) de 2026-12-16.

## 1. Princípios de design (inferidos do código; confirmar)
- **Neon sobre escuro, com tema claro automático** (`prefers-color-scheme`), sem alternador manual.
- **Uma assinatura visual:** o orbe (esfera com brilho e glow) como logo, herói e ícone de jogo.
- **Coluna única legível** (760px), tipografia de sistema, zero imagens e zero JS (custo e peso mínimos).
- **Acessibilidade como base:** skip link, foco de 3px, alvos de 44px nos botões, `lang` por seção, `prefers-reduced-motion`.

## 2. Direção visual (resumo)
Identidade extraída da aparência: fundo roxo-noite com gradientes radiais suaves em ciano e lilás; texto lavanda-claro; acento ciano (`#7cf3ff`) e secundário lilás (`#c77dff`); cartões translúcidos com borda fina e desfoque; botões em pílula; o botão primário usa gradiente lilás→ciano. No tema claro as cores do acento escurecem (`#006c7a`, `#7a2bc2`) e o fundo vira lavanda clara. Não há documento de direção visual aprovado; a identidade acima é a **observada**, não uma decisão registrada.

## 3. Design tokens
Mecanismo: variáveis CSS em `:root`, sobrescritas dentro de `@media (prefers-color-scheme: light)`. Nomenclatura: curta e literal (`--bg`, `--text`, `--accent`), não semântica por função.

| Grupo | Tokens existentes | Notas |
|---|---|---|
| Cor | `--bg`, `--bg-2`, `--surface`, `--border`, `--text`, `--muted`, `--accent`, `--accent-2`, `--focus` | Claro e escuro: **sim**, automático |
| Tipografia | **nenhum token**; família, escala, pesos e entrelinha fixos nas regras | ver §5 |
| Espaçamento | **nenhum token** | ver §6 |
| Raio / borda | `--radius: 18px` (cartão); pílula `999px` e `8px/6px` fixos | borda: `1px solid var(--border)` |
| Sombra / elevação | **nenhum token**; glow do orbe fixo (`site.css:88`) | cartão usa `backdrop-filter: blur(6px)` |
| Breakpoints / containers | `--max: 760px`; único breakpoint `520px` (fixo, `site.css:136`) | contêiner `.wrap` = `min(100% - 40px, --max)` |
| Z-index | **nenhum token**; `z-index: 10` só no skip link (`:61`) | |
| Movimento | **nenhum token**; `float 4s ease-in-out infinite` (`:89,92`) | reduced-motion desliga o orbe e a rolagem suave |

### Mapa de cores (semântica inferida)
| Papel semântico | Token | Escuro | Claro |
|---|---|---|---|
| background (base) | `--bg` | `#0b0716` | `#f7f5ff` |
| background (fim do gradiente) | `--bg-2` | `#150d2b` | `#ece6ff` |
| surface (cartão, botão secundário) | `--surface` | `rgba(255,255,255,.05)` | `rgba(255,255,255,.85)` |
| border | `--border` | `rgba(255,255,255,.12)` | `rgba(40,20,90,.14)` |
| text primary | `--text` | `#f3efff` | `#1b1233` |
| text secondary | `--muted` | `#b9b0d6` | `#4d4470` |
| primary / link / marca | `--accent` | `#7cf3ff` | `#006c7a` |
| secondary / gradiente | `--accent-2` | `#c77dff` | `#7a2bc2` |
| focus | `--focus` | `#ffd166` | `#b35c00` |
| elevated surface | **inexistente** | — | — |
| success / warning / error / info | **inexistentes** | — | — (sem formulários nem mensagens hoje) |

Valores de cor **fora dos tokens:** `#10081f` (texto do botão primário, `:112`), `#000` (texto do skip link, `:59`), cores do orbe `#fff`, `#b8fbff`, `#39d5ff`, `#6a3bff`, `#2a0f6e` e as sombras `rgba(20,0,60,.55)` (`:86-88`). O orbe é igual nos dois temas.

## 4. Registro de contraste de cor
Medido por cálculo WCAG neste projeto (2026-12-16). "Texto" exige 4,5:1; "UI/não-texto" exige 3:1.

| Par | Tema | Razão | Passa AA |
|---|---|---|---|
| `--text` / `--bg` | escuro | 17,6 | Sim |
| `--muted` / `--bg` | escuro | 9,7 | Sim |
| `--accent` / `--bg` | escuro | 15,3 | Sim |
| `--muted` / cartão | escuro | 8,9 | Sim |
| `--accent` / cartão | escuro | 14,0 | Sim |
| `--focus` / `--bg` | escuro | 13,8 | Sim (UI) |
| `#10081f` / `--accent-2` (botão primário, início) | escuro | 7,25 | Sim |
| `#10081f` / `--accent` (botão primário, fim) | escuro | 15,0 | Sim |
| `--text` / `--bg` | claro | 16,5 | Sim |
| `--muted` / `--bg` | claro | 8,2 | Sim |
| `--accent` / `--bg` | claro | 5,7 | Sim |
| `--accent` / cartão | claro | 6,1 | Sim |
| `--focus` / `--bg` | claro | 4,4 | Sim (UI, 3:1) |
| `#10081f` / `--accent-2` (botão primário, início) | claro | **2,74** | **Não** |
| `#10081f` / `--accent` (botão primário, fim) | claro | **3,18** | **Não** |
| `#000` / `--focus` (skip link) | claro | **4,45** | **Não** (por 0,05) |
| `--border` / `--bg` (contorno de botão e cartão) | ambos | 1,3 | Não para não-texto; o contorno é decorativo, pois o rótulo identifica o controle |

## 5. Tipografia
- Família única: `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`. Sem fontes web, sem carregamento externo.
- Base: `1.0625rem` (17px), entrelinha `1.65`.

| Uso | Tamanho | Peso | Outros | Local |
|---|---|---|---|---|
| Marca (`.brand`) | `.95rem` | 800 | caixa alta, `letter-spacing: .08em` | `:69-72` |
| Navegação | `.95rem` | 600 | | `:74` |
| H1 do herói | `clamp(2.2rem, 6vw, 3.4rem)` | padrão (negrito) | `line-height: 1.1`, `-0.02em` | `:80` |
| Texto do herói | herdado, cor `--muted` | | `max-width: 52ch` | `:81` |
| H2 do cartão de jogo | `1.5rem` | padrão | | `:103` |
| H1 de documento | `clamp(1.8rem, 5vw, 2.4rem)` | padrão | `line-height: 1.2` | `:120` |
| H2 / H3 de documento | `1.3rem` / `1.08rem` | padrão | margens em `em` | `:121-122` |
| Botão | `.95rem` | 700 | | `:110` |
| Selo (`.badge`) | `.8rem` | 700 | `letter-spacing: .04em` | `:116` |
| Meta / rodapé | `.95rem` / `.9rem` | | cor `--muted` | `:123,132` |

Observações: não há escala nomeada (os valores são pontuais); somente títulos usam `clamp()`. Falta variação de peso entre H2 e H3 (ambos padrão).

## 6. Escala de espaçamento
Sem tokens. Valores em px usados nas regras: 2, 4, 8, 10, 12, 16, 18, 20, 22, 24, 28, 32, 40, 48, 56, 64 (e `em`: .35, .4, .3, 1.6, 2.2). Padrões recorrentes: contêiner com 20px de margem lateral; cartão com 24px de padding e 16px entre cartões; botões com gap de 10px e 18px de padding horizontal; seções de documento separadas por 56px + 32px de padding e uma linha. Não segue uma grade única (base 4/8 parcial).

## 7. Inventário de componentes
Todos em `assets/site.css`; HTML repetido à mão em cada página.

| Componente | Local | Variantes | Estados (default/hover/focus/active/disabled/loading/error) | A11y |
|---|---|---|---|---|
| Skip link `.skip` | `:57-61` | — | default (fora da tela), **focus** (aparece, fundo `--focus`). Sem hover/active | Primeiro item; leva a `#main`; contraste 4,45 no claro (falha mínima) |
| Cabeçalho `header.site` + `.brand` | `:65-73` | — | link: hover não definido; focus global | Marca é link para `/` |
| Navegação `nav.site` | `:74-75` | item atual via `aria-current="page"` | default, hover (cor `--text`), focus global; atual só muda de cor | `aria-label="Main"`; alvo de 18px de altura (passa 2.5.8 por espaçamento) |
| Herói `.hero` + `.orb` | `:79-92` | `.orb.small` (56px) | animação `float`; reduced-motion desliga | Orbe `aria-hidden` |
| Cartão `.card` / `.game` | `:94-104` | `.game` (linha → coluna ≤520px) | estático | `<article>`; títulos H2 |
| Botão `.btn` (link) | `:107-113` | `.primary` (gradiente) | default, hover (`brightness(1.08)`), focus global. **Sem active/disabled/loading** | alvo ≥44px; **primário reprova contraste no claro** |
| Selo `.badge` | `:115-118` | — | estático | Texto longo quebra dentro da pílula (m1 do visual-qa) |
| Documento `.doc` | `:120-127` | seções por idioma | estático | H1 repetido por idioma; `lang` por seção |
| Seletor de idioma `.langs` | `:129-130` | usa `.btn` | como `.btn`; **sem estado ativo** | `nav aria-label="Language"`; âncoras `#en/#pt/#es` |
| Rodapé `footer.site` | `:132-134` | — | link: cor `--muted`, sem hover definido | Ausente em `404.html` |
| Foco global `:focus-visible` | `:55` | — | anel `3px solid var(--focus)`, offset 3px | Visível e consistente |

**Não existem:** inputs, selects, checkboxes, radios, diálogos, drawers, dropdowns, tooltips, alertas, toasts, abas, tabelas, paginação, indicadores de carregamento, estados vazio/erro (exceto a página 404).

## 8. Padrões de interação
Sem formulários nem JavaScript. Interações: navegação por links, `mailto:` para contato e suporte, âncoras com rolagem suave para trocar de idioma. Feedback: hover de botão por brilho e hover de navegação por cor. Sem estados de carregamento, vazio ou erro além do 404 ("This orb faded before you could tap it").

## 9. Regras responsivas (como existem)
- Contêiner fluido, máximo 760px, 20px de margem lateral; sem grade de colunas.
- Único breakpoint: `max-width: 520px` (cartão de jogo vira coluna centralizada; espaçamento da nav encurta). Tablet e wide usam o mesmo layout.
- Verificado no visual-qa: sem overflow horizontal nas medições feitas (cobertura parcial, ver o relatório).
- Alvos de toque: botões ≥44px; links de texto da nav e do rodapé ≈18px.
- Lacunas: sem tratamento para telas largas (coluna pequena em 1920), `min-height: 100vh` e `background-attachment: fixed` (comportamento no Safari iOS não verificado).

## 10. Regras de movimento
Um único movimento: `float` do orbe (4s, `ease-in-out`, infinito, ±8px) e `scroll-behavior: smooth`. `prefers-reduced-motion: reduce` desliga ambos (`:34-37`). Sem tokens de duração/easing; a animação infinita decorativa é um padrão que as regras do projeto evitam, mas aqui tem função de identidade e opt-out. Registrar como decisão aceita ou rever.

## 11. Requisitos de acessibilidade (estado atual)
Presentes: skip link, foco visível, `lang` no `<html>` e por seção, landmarks (`header`, `nav`, `main`, `footer`), `aria-label` na navegação, `aria-current`, `aria-hidden` no orbe, reduced-motion, cor não é o único sinal nos links (sublinhado). Falhas: B1 (contraste do botão primário no claro), skip link a 4,45:1, estado atual da navegação só por cor, três `<h1>` nas páginas multilíngues. Conformidade-alvo do projeto: WCAG 2.2 AA.

## 12. Convenções de implementação
- Para criar uma página: copiar `<head>`, cabeçalho e rodapé de uma existente (não há template). Todos referenciam `/assets/site.css`.
- Estilos de página específicos não existem; o CSS é global e único. Dois `style=""` inline em `picoorb/index.html:22,25` são exceções.
- Nomes de classe: minúsculas simples (`.card`, `.btn`, `.doc`), elementos HTML com classe `site` (`header.site`, `nav.site`, `footer.site`).
- Para adicionar um token: criar a variável em `:root` e, se for de cor, sobrescrever no bloco de tema claro.

## 13. Lacunas e limitações conhecidas
1. Tokens só para cor, raio e largura; faltam tipografia, espaçamento, sombra, z-index e movimento (auditoria #3).
2. Sem cores semânticas de estado (sucesso, aviso, erro, informação) e sem superfície elevada; nomes de token não são semânticos por função.
3. Valores de cor fixos fora dos tokens (`#10081f`, `#000`, orbe).
4. Contraste do botão primário no claro (B1) e do skip link (m2).
5. Sem estados `:active`, sem estado ativo no seletor de idioma e na navegação.
6. Cabeçalho e rodapé copiados à mão e divergentes (404 sem rodapé, home sem link de Privacidade, favicon distinto).
7. Sem direção visual documentada (decisão sobre nome da marca em aberto: Marcic Games vs. Marcic Tech).
8. Layout sem resposta a telas largas; sem tratamento de componentes futuros (formulário, diálogo, tabela) caso o site cresça.
