# Propostas de símbolo (R-08, 2ª rodada) — escolha até 2026-12-24

A primeira rodada (formas simples desenhadas à mão) foi **recusada pelo proprietário em 2026-12-16** ("não gostei, de nenhuma"; motivo: o estilo do desenho). Esta rodada muda a abordagem: a Tech parte da **letra real da fonte dos títulos**, e a Games usa o **visual do jogo** (adesivo e orbe brilhante).
**Escolha do proprietário em 2026-12-16: variante A nas duas marcas** (Tech "M com ponto", Games "M adesivo"), já aplicada no site e nos favicons. As outras ficam aqui como registro. Trocar é uma linha (`symbol` em `sites/<marca>/src/site.ts`) e `node tools/brand/build.mjs` regera o favicon e estes arquivos.
Os desenhos nascem de `packages/ui/src/brand/symbols.mjs` (a letra M vem de `glyphs.mjs`, extraída de Instrument Serif por `tools/brand/glyph.mjs`); as cores vêm dos tokens `--symbol-*` de cada tema.

![Comparativo: 96, 32 e 16 px e junto do nome](comparativo.png)

## Marcic Tech — editorial

| A — M com ponto | B — M itálico |
|---|---|
| ![Tech A](tech-a.svg) | ![Tech B](tech-b.svg) |
| O M da Instrument Serif, a fonte dos títulos, com o ponto verde-petróleo da direção visual (o mesmo da marca em texto). Discreto e editorial; no favicon de 16 px os traços finos da serifa perdem força (engrossei levemente). | O M em itálico, o mesmo itálico que destaca palavras nos títulos, em papel sobre um selo verde-petróleo. Mais forte em tamanho pequeno e como ícone de app. |

## Marcic Games — visual do jogo (separado do PicoOrb)

| A — M adesivo | B — Orbe |
|---|---|
| ![Games A](games-a.svg) | ![Games B](games-b.svg) |
| M gordo em amarelo, com contorno escuro e sombra rosa deslocada, como um adesivo; combina com o botão amarelo de sombra dura. Lê bem em 16 px. | Esfera ciano brilhante, como os orbes do jogo, com uma faísca amarela. Mais "jogo", porém é um ponto de cor: não diz "M" nem "Games" sozinho. |

Decisão: **A e A**. Os logotipos finais (arquivos de marca) podem partir destes desenhos; peça um refinamento se quiser mexer em peso ou proporção.
