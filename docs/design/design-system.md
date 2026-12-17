# Design System: Marcic Tech e Marcic Games

- Status: **revisão 2 aprovada pelo usuário em 2026-12-16** (acompanha a [direção visual rev. 2](visual-direction.md), escolhida pelo usuário em 2026-12-16). A revisão 1, aprovada no mesmo dia, foi rejeitada pelo usuário e permanece no histórico do git
- Mode: **new** (o sistema atual, extraído em 2026-12-16, está em [design-system-extract-2026-12-16.md](design-system-extract-2026-12-16.md) e serve de linha de base; ele é substituído)
- Visual direction: [visual-direction.md](visual-direction.md) · Stack: Astro 7 estático + CSS próprio com variáveis (sem biblioteca de componentes, sem Tailwind), componentes `.astro` em `packages/ui` ([ADR-0002](../adr/0002-gerador-de-site.md), [ADR-0003](../adr/0003-repositorio-e-publicacao.md))

## 1. Princípios
1. **Código comum, visual independente:** os nomes dos tokens e dos componentes são os mesmos nos dois sites; os valores vêm do tema de cada site.
2. **HTML nativo primeiro:** `a`, `button`, `nav`, `section`, `figure`; nenhum `div` clicável; nenhum componente sem necessidade demonstrada.
3. **Sem valores soltos:** componentes só usam tokens; cor, espaçamento e raio fora dos tokens falham na revisão.
4. **Conteúdo sem JavaScript:** nenhum componente depende de script para funcionar; o movimento é melhoria progressiva (a página aparece completa e parada sem script ou com `prefers-reduced-motion`).
5. **Acessibilidade como padrão:** cada componente nasce com foco, nome acessível e contraste verificado.

## 2. Direção visual (resumo)
Tech: "editorial leve" (papel claro, tinta, verde-petróleo só na marca, serifa Instrument Serif, prova com o PicoOrb, telas que se abrem em leque ao rolar). Games: "cenário do jogo" (palco escuro roxo, personagens do PicoOrb como protagonistas, botão amarelo, orbe interativo). Detalhes na [direção visual](visual-direction.md).

## 3. Tokens
Fonte de verdade (a criar): `packages/ui/src/styles/tokens.css` (estrutura e valores comuns) e `sites/<site>/src/styles/theme.css` (valores visuais do site). Nomenclatura: `--<grupo>-<papel>[-<variação>]`, em minúsculas com hífen. Este documento indexa; se divergir do CSS, vale o CSS.

| Grupo | Tokens (nomes) | Notas |
|---|---|---|
| Cor (semântica) | `--color-bg`, `--color-bg-glow` (brilho do palco, só Games), `--color-surface`, `--color-surface-sunken`, `--color-text`, `--color-text-muted`, `--color-border`, `--color-border-strong`, `--color-brand` (marca e ênfase), `--color-primary`, `--color-primary-hover`, `--color-on-primary`, `--color-accent`, `--color-on-accent`, `--color-band`, `--color-on-band`, `--color-band-accent`, `--color-success`, `--color-warning`, `--color-error`, `--color-info`, `--color-focus` | Tech só claro; Games um único tema escuro (`color-scheme: dark`); valores por site em §3.1 |
| Tipografia | `--font-heading`, `--font-body`, `--font-size-0` a `--font-size-6`, `--font-weight-regular/medium/bold/heavy`, `--line-height-tight/normal`, `--measure` | Escala fluida (§5) |
| Espaçamento | `--space-1` (4 px) a `--space-10` (128 px) | §6 |
| Raio e borda | `--radius-sm/md/lg/pill`, `--border-width` | Tech 8/14/30/999 px, borda 1 px; Games 12/22/32/999 px, borda 2 px |
| Sombra e elevação | `--shadow-none`, `--shadow-raised`, `--shadow-press`, `--shadow-glow`, `--shadow-device` (telas do jogo), `--press-offset` (quanto o botão afunda: 1 px na Tech, 6 px na Games) | Tech quase plana (`raised` só em telas e menu fixo); Games usa `press` (sombra inferior sólida do botão amarelo, `0 6px 0 #B98A00`) e `glow` (brilho do orbe) |
| Pontos de quebra e contêineres | `--bp-sm` 600, `--bp-md` 900, `--bp-lg` 1200, `--container-text` 42rem, `--container-wide` 68rem (Tech) / 72rem (Games) | Consultas de mídia mobile-first |
| Camadas (z-index) | `--z-base` 0, `--z-sticky` 100, `--z-skip-link` 1000 | Sem outros |
| Movimento | `--duration-fast` 80ms, `--duration-normal` 200ms, `--duration-slow` 500ms, `--duration-reveal` 800ms, `--duration-loop` 3400ms (laço de respirar da Games), `--ease-standard` `cubic-bezier(.2,.7,.2,1)`, `--ease-spring` `cubic-bezier(.3,1.6,.5,1)` (só Games) | Com `prefers-reduced-motion`, durações vão a 0 e o movimento automático não inicia |

### 3.1 Valores de cor por site
| Token | Tech (claro) | Games (escuro) |
|---|---|---|
| `--color-bg` | `#F3EFE6` | `#120A33` |
| `--color-bg-glow` | n/a | `#2A1470` |
| `--color-surface` | `#FFFFFF` | `#1B0F4F` |
| `--color-surface-sunken` | `#EBE5D6` | `#0C0720` |
| `--color-text` | `#15140F` | `#FFFFFF` |
| `--color-text-muted` | `#615D52` | `#CFC4FF` |
| `--color-border` | `#D8D1BF` (decorativa) | `#4B36A8` (decorativa) |
| `--color-border-strong` | `#615D52` | `#6C58C8` |
| `--color-brand` | `#0B5F63` | `#FF4F9A` |
| `--color-primary` / hover / on | `#15140F` / `#34322B` / `#F3EFE6` | `#FFC72C` / `#FFD557` / `#1A1033` |
| `--color-accent` / on | `#7FD8CF` (só sobre a faixa) / `#15140F` | `#38D5FF` / `#120A33` |
| `--color-band` / on / accent | `#15140F` / `#F3EFE6` / `#7FD8CF` | `#1B0F4F` / `#FFFFFF` / `#FFC72C` |
| `--symbol-ink`, `--symbol-1`, `--symbol-2`, `--symbol-3`, `--symbol-edge` | `#15140F`, `#15140F`, `#0B5F63`, `#F3EFE6`, `#0B5F63` | `#120A33`, `#FFC72C`, `#38D5FF`, `#FF4F9A`, `#B98A00` |
| `--color-on-band-muted` / `-subtle` | `#CFCABA` / `#9C9784` | `#CFC4FF` / `#BDB1F2` |
| `--color-success` / `warning` / `error` | `#1E7B3A` / `#8A5A00` / `#B3261E` | `#4ADE80` / `#FFC72C` / `#FF7A7A` (medidas em 4) |
| `--color-info` | `#0B5F63` | `#38D5FF` |
| `--color-focus` | `#15140F` (anel 3 px, afastamento 2 px) | `#FFC72C` (anel 3 px, afastamento 2 px) |
O laranja da revisão 1 foi removido da Tech. Os valores de sucesso, aviso e erro do Games escuro foram medidos em 2026-12-16 (§4); o `Notice` de erro da página 404 depende deles. O Games também declara `--color-primary-edge` (`#B98A00`), a cor da sombra inferior do botão amarelo, e `--color-accent-hover` (`#6FE0FF`); a Tech declara `--color-accent-hover` (`#A0E6DE`).

## 4. Registro de contraste
Valores calculados com a fórmula de luminância relativa do WCAG 2.2 (script em Python executado em 2026-12-16). Texto precisa de ≥ 4,5:1 e elementos de interface de ≥ 3:1. Desde R-03 o mesmo cálculo roda em `tools/checks/src/contrast.mjs` (`npm run verify` e `npm test -w tools/checks`): 26 pares na Tech e 29 na Games são conferidos a cada mudança de tema; o quadro abaixo é o registro humano.

**Marcic Tech**
| Par | Razão | Texto ≥ 4,5 | UI ≥ 3 |
|---|---|---|---|
| Texto `#15140F` sobre papel `#F3EFE6` | 16,07 | Sim | Sim |
| Texto `#34322B` sobre papel | 11,18 | Sim | Sim |
| Texto suave `#615D52` sobre papel | 5,73 | Sim | Sim |
| Marca `#0B5F63` sobre papel (links, ênfase) | 6,46 | Sim | Sim |
| Botão: `#F3EFE6` sobre tinta `#15140F` | 16,07 | Sim | Sim |
| Linha de serviço em hover: `#F3EFE6` sobre `#0B5F63` | 6,46 | Sim | Sim |
| Faixa: `#F3EFE6` / `#CFCABA` / `#9C9784` sobre `#15140F` | 16,07 / 11,25 / 6,30 | Sim | Sim |
| Faixa: menta `#7FD8CF` sobre `#15140F` | 11,09 | Sim | Sim |
| Linha decorativa `#D8D1BF` sobre papel | 1,33 | n/a (decorativa) | Não usar como único limite |
| Anel de foco `#15140F` sobre papel | 16,07 | n/a | Sim |

**Marcic Games**
| Par | Razão | Texto ≥ 4,5 | UI ≥ 3 |
|---|---|---|---|
| Branco sobre `#120A33` / sobre brilho `#2A1470` / sobre superfície `#1B0F4F` | 18,80 / 14,66 / 17,10 | Sim | Sim |
| Texto secundário `#CFC4FF` sobre `#120A33` | 11,63 | Sim | Sim |
| Lilás `#BDB1F2` sobre `#120A33` / sobre `#1B0F4F` | 9,61 / 8,74 | Sim | Sim |
| Lilás `#A99BE6` sobre `#120A33` | 7,63 | Sim | Sim |
| Lilás `#D9D0FF` sobre `#2A1470` | 10,06 | Sim | Sim |
| Botão: `#1A1033` sobre amarelo `#FFC72C` | 11,54 | Sim | Sim |
| Amarelo sobre `#120A33` / sobre `#2A1470` | 12,05 / 9,39 | Sim | Sim |
| Ciano `#38D5FF` sobre `#120A33` | 10,86 | Sim | Sim |
| Rosa `#FF4F9A` sobre `#120A33` | 6,12 | Sim | Sim |
| Borda do botão secundário `#6C58C8` sobre `#120A33` | 3,46 | n/a | Sim |
| Borda tracejada dos selos "em breve" `#6C58C8` sobre `#1B0F4F` | 3,15 | n/a | Sim (por pouco; é decoração, o texto carrega o sentido) |
| Anel de foco amarelo sobre `#120A33` | 12,05 | n/a | Sim |

**Medidos na implementação (R-03), sobre o fundo de cada site**
| Par | Razão | Resultado |
|---|---|---|
| Games: sucesso `#4ADE80` / aviso `#FFC72C` / erro `#FF7A7A` / informação `#38D5FF` sobre `#120A33` | 10,79 / 12,05 / 7,45 / 10,86 | Texto, sim |
| Games: botão em hover, `#1A1033` sobre `#FFD557` | 12,79 | Sim |
| Games: `#120A33` sobre ciano em hover `#6FE0FF` | 12,34 | Sim |
| Games: texto suave `#CFC4FF` sobre superfície `#1B0F4F` / rebaixada `#0C0720` / brilho `#2A1470` | 10,58 / 12,18 / 9,07 | Sim |
| Games: rosa `#FF4F9A` sobre superfície `#1B0F4F` / brilho `#2A1470` | 5,57 / 4,77 | Texto, sim |
| Games: borda forte `#6C58C8` sobre superfície `#1B0F4F` | 3,15 | Interface, sim (por pouco) |
| Tech: texto suave `#615D52` sobre rebaixada `#EBE5D6` / superfície `#FFFFFF` | 5,23 / 6,57 | Sim |
| Tech: marca `#0B5F63` sobre rebaixada `#EBE5D6` / superfície `#FFFFFF` | 5,90 / 7,42 | Sim |
| Tech: sucesso `#1E7B3A` / aviso `#8A5A00` / erro `#B3261E` / informação `#0B5F63` sobre papel | 4,63 / 5,16 / 5,70 / 6,46 | Texto, sim |
| Tech: `#15140F` sobre menta em hover `#A0E6DE` | 13,06 | Sim |

**Não medidos ainda:** texto sobre as imagens das telas e dos personagens (o texto não fica sobre arte) e qualquer cor que o `/visual-qa` mude.

## 5. Tipografia
| Item | Tech | Games |
|---|---|---|
| `--font-heading` | Instrument Serif (400, normal e itálico), reserva `Georgia, serif` | Bricolage Grotesque (variável), reserva `system-ui, sans-serif` |
| `--font-body` | DM Sans (variável), reserva `system-ui, sans-serif` | Figtree (variável), reserva `system-ui, sans-serif` |
| Pesos | títulos 400 (peso único; ênfase por itálico e cor, nunca negrito simulado); texto 400; interface 500–600 | títulos 800; texto 400–500; interface 700–800 |
| Escala (`clamp()`; razão 1,2) | `--font-size-0` 1rem; `-1` 1.2rem; `-2` 1.44rem; `-3` 1.73rem; `-4` 2.07rem; `-5` 2.49rem; `-6` 2.99rem a 3.75rem (valores base; fluidos entre 360 e 1200 px) | idem |
| Altura de linha | 1,6 texto; 1,15–1,25 títulos | idem |
| Medida | `--measure` = 66ch | idem |
Carregamento: `@font-face` com `font-display: swap`, arquivos `woff2` do subconjunto latino, pré-carga só da fonte do corpo e do título usados na primeira tela, reserva com `size-adjust`. Fonte de verdade: pacotes `@fontsource/instrument-serif` e `@fontsource-variable/*` (OFL-1.1) copiados no build. O pacote `@fontsource-variable/fraunces` deixa de ser usado. Os protótipos usaram os mesmos arquivos.

## 6. Escala de espaçamento
Base 4 px: `--space-1` 4, `-2` 8, `-3` 12, `-4` 16, `-5` 24, `-6` 32, `-7` 48, `-8` 64, `-9` 96, `-10` 128. Espaço entre seções: `--space-9` no desktop, `--space-8` no celular. Espaço interno de botões: `--space-3` × `--space-5` (alvo mínimo 44 px de altura).

## 7. Inventário de componentes
Só o que o escopo exige (sem formulários: não há campos de entrada). Localização: `packages/ui/src/components/`.
| Componente | Variantes | Estados (padrão / hover / foco / ativo / desativado / carregando / erro) | Notas de acessibilidade |
|---|---|---|---|
| `SkipLink` | — | foco visível; padrão oculto fora da tela | Primeiro foco da página; leva a `#main` |
| `Header` + `Nav` | Tech, Games | link: padrão, hover (sublinhado), foco, atual (`aria-current`) | `nav` com `aria-label`; 3–4 itens quebram em 2 linhas; sem hambúrguer |
| `Logo` | claro, sobre faixa escura | padrão, foco (é link) | Símbolo em SVG com `aria-hidden`; nome em texto; a última palavra do nome usa `--logo-accent` quando o tema define (amarelo na Games) |
| `LanguageSwitcher` | cabeçalho, fixo (páginas legais) | padrão, hover, foco, atual | Links `<a lang hreflang>`; `aria-current="true"` no atual; funciona por teclado |
| `Button` | primary, accent, quiet | padrão, hover, foco, ativo ("afunda" na Games), desativado | `a` ou `button`; alvo ≥ 44 px; desativado só para `button` real e com texto explicando |
| `TextLink` | — | padrão (sublinhado), hover, foco, visitado | Sublinhado sempre; sem cor como único sinal |
| `Section` + `SectionTitle` | claro, sunken, faixa | — | Uma `h1` por página; títulos em ordem; `aria-labelledby` |
| `Hero` | `plain` (Tech), `stage` (Games: centrado, palco com brilho e raios) | — | Título e texto no HTML inicial; `split` divide o título em palavras no build (`*trecho*` vira ênfase em itálico) |
| `SplitText` | h1, h2, h3 | — | Palavras em `span.w > span`; o texto segue inteiro e legível sem script |
| `ServiceItem` (Tech) | — | padrão, hover e foco (a linha se preenche de verde-petróleo e o texto inverte), ativo | Item de `ol` com número visível; o nome é um link esticado sobre a linha (um único link por item); texto ≤ 60 palavras; o preenchimento não é o único sinal de foco: a linha ganha anel de 3 px |
| `ProductPanel` (Games e Tech) | — | link do painel: padrão, hover, foco | Um único link por painel (sem links aninhados) |
| `CaseBand` (Tech) | — | — | Faixa escura com o PicoOrb como caso: texto + `PhoneFan`; telas com `alt` por idioma |
| `PhoneFan` (Tech, também usado na Games como `PhoneRow`) | — | posição guiada pela rolagem (variável `--p`); sem script as telas ficam abertas | Só `transform`; imagens com `width`/`height`; parado com `prefers-reduced-motion` |
| `OrbDuel` (Games) | — | orbe: padrão, foco, ativo; personagem: reação a cada batida | O orbe é um `button` com nome acessível; contador decorativo (`aria-hidden`); laço de animação só enquanto visível; parado com `prefers-reduced-motion` |
| `MotionToggle` (Games) | — | pausado / animando | `button` com `aria-pressed`; atende WCAG 2.2.2; lembra a escolha só no navegador, se disponível |
| `BossLine` (Games) | — | entrada em sequência (uma vez), hover com balanço | Sete itens com o nome em texto; as imagens são decorativas (`alt` vazio, para o leitor de tela não repetir o nome); imagens com `loading="lazy"` e largura e altura |
| `ScrollProgress` (Tech) | — | — | Decorativa (`aria-hidden`); `transform: scaleX` guiado pela rolagem |
| `StoreBadge` | disponível (link), em breve (texto) | padrão, hover, foco; "em breve" sem hover | "Em breve" é texto estático com data; nunca botão desativado |
| `ScreenshotGallery` | — | imagem: carregando (espaço reservado), falha (texto alternativo) | Grade 2/3/4 colunas, sem carrossel; `alt` por idioma; `width`/`height` declarados |
| `LegalDocument` | — | âncora ativa (`:target`) | Três `section` com `lang`; `scroll-margin-top` por causa do seletor fixo |
| `ContactBlock` | — | WhatsApp: padrão, hover, foco | Número visível como texto e como link `wa.me` com mensagem inicial; sem formulário |
| `Notice` | info, erro | — | Usado na 404 e nos avisos; `role="status"` quando dinâmico |
| `Footer` | Tech, Games | links: padrão, hover, foco | Linha legal; CNPJ e redes só se configurados |
| `Seo` (cabeça) | — | — | `lang`, título, descrição, `canonical`, `hreflang`, Open Graph |

## 8. Padrões de interação
- **Feedback:** hover e foco mudam cor/sublinhado; pressionado muda posição (Games) ou cor (Tech). Nada depende só de hover.
- **Links externos** (lojas, `games.marcic.tech`): texto diz para onde vai; mesma aba; `rel="noopener"`.
- **Contato:** link `wa.me` com o número escrito ao lado (e-mail só nas páginas legais e de suporte).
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
- **Permitido** (ver tabela da [direção visual](visual-direction.md) §11): entrada de palavras do título (uma vez), barra de progresso (Tech), preenchimento das linhas (Tech), abertura em leque das telas guiada pela rolagem (Tech e Games), orbe e personagens (Games), entrada em sequência e balanço dos chefes (Games).
- **Proibido:** faixa rolante, carrossel automático, paralaxe em texto, sequestro de rolagem, animação que desloque o layout, qualquer coisa que pisque mais de 3 vezes por segundo.
- **Técnica:** só `transform`, `opacity`, `translate`, `scale`; ouvintes de rolagem `passive`; um único laço de animação por página, parado fora da tela e com a aba em segundo plano; divisão do título em palavras no build (sem deslocamento de layout); o conteúdo nunca depende do movimento para aparecer.
- **Controle do usuário:** `@media (prefers-reduced-motion: reduce)` desliga transições, laços e deslocamentos (a página aparece completa e parada); a Games oferece o `MotionToggle` (WCAG 2.2.2).
- **Orçamento:** o movimento não pode piorar o orçamento de CLS (≤ 0,1) nem a interação (INP); medido no `/visual-qa`.

### 10.1 Como foi implementado (R-05)
- **Script:** `packages/ui/src/scripts/motion.js` (contas puras em `src/lib/motion.js`, com testes). O Astro o empacota como arquivo do próprio domínio em `/_astro/…js`, em vez do caminho `/assets/motion.js` do plano; para a CSP é igual (`script-src 'self'`). Peso medido: 1,7 KB comprimido (limite 20 KB).
- **Estilos sem `style=""`:** o script só usa o CSSOM (`style.setProperty`, `style.transform`), que a CSP permite; nada em linha no HTML.
- **Nada fica escondido à espera do script:** os estados "escondido" (`[data-reveal]`, palavras do título, fileira dos chefes) existem só em `@media (scripting: enabled) and (prefers-reduced-motion: no-preference)` e cada um tem uma animação de segurança (`reveal-safety`, 4 s) que os revela se o script não rodar. Sem JavaScript ou com movimento reduzido, a página já nasce completa.
- **Laços** (respirar do Pico e do chefe, raios do palco) vivem na mesma condição de mídia e a classe `.motion-paused`, ligada pelo botão, os congela. O laço do orbe em JavaScript roda só com a cena visível, a aba ativa e sem pausa (`requestAnimationFrame` é cancelado, não fica girando em vazio).
- **Botão de pausa:** nasce `hidden`; o script o mostra só quando há movimento (sem `reduce`, com a cena do orbe). A escolha fica em `localStorage` (`marcic-motion`), só depois do clique, sem cookies.

## 11. Requisitos de acessibilidade (WCAG 2.2 AA)
- Estrutura: uma `h1`, títulos em ordem, marcos (`header`, `nav`, `main`, `footer`), `lang` na página e em cada trecho em outro idioma.
- Teclado: toda função operável; ordem de foco lógica; foco visível (anel de 3 px, ≥ 3:1, afastamento 2 px); link "pular para o conteúdo".
- Alvos de toque ≥ 44×44 px (acima do mínimo de 24×24 do WCAG 2.2).
- Cor nunca é o único sinal; links sublinhados; estado atual com `aria-current` e texto.
- Imagens com `alt` no idioma da página; decorativas com `alt=""`.
- Âncoras das páginas legais deixam o título visível sob o seletor fixo (`scroll-margin-top`).
- Movimento: pausar, parar ou ocultar o que se move sozinho por mais de 5 s (WCAG 2.2.2); nada exige movimento para ser entendido (2.3.3 como meta).
- Verificação: axe nos modelos, passagem manual de teclado, zoom de 200 %/400 %, `/visual-qa`.

## 12. Convenções de implementação
- **Estrutura:** `packages/ui/src/{styles,components,layouts,i18n}`; cada site tem `src/styles/theme.css` (valores), `src/content/`, `src/pages/`.
- **Adicionar um token:** declarar o nome em `tokens.css`, dar o valor em cada `theme.css`, atualizar este documento e o registro de contraste; sem valor solto em componente.
- **Adicionar um componente:** só quando houver três usos ou uma necessidade clara; usar elemento nativo, definir estados, nome acessível e teclado; documentar aqui.
- **Estilos:** CSS com variáveis em arquivo externo (`inlineStylesheets: 'never'`); sem `style=""` nem `<style>` em linha (o legado tinha dois `style=""`); a CSP por `<meta>` bloquearia código em linha (ADR-0001).
- **Texto:** nenhum texto em idioma dentro de componentes; vem do conteúdo.
- **Imagens:** `width` e `height`, `alt`, orçamento de 200 KB (ADR-0004).

## 13. Lacunas e limitações conhecidas
1. Símbolos e logotipos precisam ser refeitos para esta direção (FR-070); posição, tamanho e espaço de proteção ficam definidos quando forem aprovados.
2. Cores não medidas: sucesso, aviso e erro do Games escuro, e as que o `/visual-qa` vier a mudar.
3. Fontes e movimento validados só em protótipo no navegador do desenvolvedor (desktop 1440 px e 390 px); sem medição de peso, sem teste em aparelho real.
4. Games é só escuro; Tech é só clara; sem alternância de tema.
5. Componentes de formulário, diálogo, tabela e paginação não estão no escopo e não foram definidos.
6. Orçamentos de desempenho (LCP, CLS, INP, peso) só serão verificados com páginas reais.
7. A arte dos personagens ainda não tem derivados no repositório; a ferramenta de mídia (`tools/media`) precisa ser estendida para eles (ADR-0004).

## 14. Extensão: medição, conversão e SEO (proposta, Tier 2; item de aprovação próprio)
- Status: **aprovada pelo usuário em 2026-12-16** (junto com a arquitetura), parte de [architecture/seo-analytics-acquisition.md](../architecture/seo-analytics-acquisition.md). **Sem nova direção visual e sem token novo de cor, tipografia ou espaçamento**: tudo reutiliza os tokens e componentes das seções 3 a 8. Os tokens existentes que os componentes abaixo usam: `--color-*` (superfície, texto, borda, foco, ação), `--font-*`, `--space-*`, `--radius-*`, `--shadow-*`, `--motion-*`. Se a implementação precisar de algo que não exista, entra aqui antes (regra da seção 12).
- Todos os textos vêm do conteúdo por idioma (seção 12). Todos funcionam sem JavaScript, exceto o que está dito.

| Componente | Variantes | Estados (padrão / hover / foco / ativo / desativado / carregando / erro) | Acessibilidade e responsivo |
|---|---|---|---|
| `ConsentBanner` | Tech (claro), Games (escuro) | padrão; botões **Aceitar** e **Recusar com o mesmo destaque** (mesma variante, mesmo tamanho, mesma ordem de foco lógica): hover, foco, ativo. Sem carregando (a escolha é local) e sem erro (falha de gravação = comporta-se como "sem escolha") | Não modal, não prende o foco, não cobre o conteúdo principal; `role="region"` com nome; texto com a divulgação do modo avançado; alvos ≥ 44 px; **não gera deslocamento de layout** (ocupa espaço reservado no fim do fluxo ou fica fixa sem empurrar o conteúdo); não esconde "Pausar animações"; no celular, no máximo 2 linhas de texto e os botões lado a lado ou empilhados sem rolagem horizontal; respeita `prefers-reduced-motion` (sem animação de entrada) |
| `PrivacyPreferences` (no `Footer`, todas as páginas, também nas legais) | — | padrão, hover, foco, ativo | É um `button` (não link); nome acessível "Preferências de privacidade"; reabre a faixa e leva o foco a ela; `aria-live` polido ao salvar |
| `StoreButtons` (estende `StoreBadge`) | em breve, disponível; Tech/Games | disponível: link com padrão, hover, foco, ativo; em breve: texto estático com data (nunca botão desativado) | Dois botões lado a lado ou empilhados no celular, alvos ≥ 44 px, texto diz a loja; selo oficial só com autorização por arquivo |
| `QrBlock` | — | padrão | SVG com `role="img"` e texto alternativo ("QR code para baixar o PicoOrb"); texto "Aponte a câmera do celular" visível; só aparece em telas ≥ 1024 px; não é a única via (os botões continuam) |
| `DownloadPage` (modelo de `/picoorb/baixar/`) | — | loja destacada (JS) / ambas iguais (sem JS) | O destaque é só visual **e** textual ("Seu aparelho"); sem redirecionamento; funciona sem JS |
| `VideoPlayer` | — | cartaz (padrão), carregando, reproduzindo, erro (mostra o cartaz e um link para as capturas) | `<video controls preload="none" playsinline>`, sem início automático, legenda ou transcrição, controles nativos do navegador, cartaz com `alt`; peso: ver ADR-0013 |
| `FaqList` | — | item fechado / aberto: hover, foco, ativo | `details` e `summary` nativos; ordem lógica; `FAQPage` só com as perguntas exibidas |
| `ServicePage` (modelo de `/servicos/<nome>/`) | — | — | `h1` único; seções: o problema, quando faz sentido, como trabalhamos (3 a 4 passos em lista ordenada), perguntas frequentes, contato; sem jargão sem explicação (verificação de termos); contato por e-mail com assunto do serviço |
| `CasePage` (modelo de `/casos/<nome>/`) | — | — | Reaproveita `CaseBand`, `PhoneFan` e `ScreenshotGallery`; só afirma o que está verificado |
| `PressKit` (modelo de `/picoorb/imprensa/`) | — | link de download: padrão, hover, foco; arquivo indisponível = texto de erro com o caminho de volta | Lista de arquivos com nome, tipo e tamanho (texto); textos copiáveis; imagens com `alt` |
| `ShareImage` (não é componente de tela) | por marca e idioma | — | Imagem 1200×630 gerada por script e commitada; texto alternativo vem do conteúdo; nunca entra na primeira carga |

**Padrões de interação novos:** (1) a faixa não é um diálogo e não bloqueia nada; (2) nenhum evento de medição muda o que o visitante vê; (3) "Em breve" continua sendo texto, nunca botão; (4) nenhum padrão escuro (dark pattern): recusar custa o mesmo que aceitar, sem pré-marcação, sem texto que culpe.
**Lacunas conhecidas desta extensão:** o texto final da faixa e das notas depende da aprovação do proprietário (FR-079); o peso real do `gtag.js` só se mede com a primeira entrega; vídeo e selos oficiais dependem de material e de autorização do proprietário.
