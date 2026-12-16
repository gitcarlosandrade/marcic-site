# ADR-0013: Ativos de conversão do PicoOrb (lojas, QR, vídeo, imprensa) sem terceiros novos

- Status: **Proposed** (2026-12-16)
- Date: 2026-12-16
- Drivers: FR-092 a FR-096, NFR-021, NFR-024, NFR-026, AC-078 a AC-081; D-9 (captação agressiva, sem verba, sem captura de e-mail)

## Context
A prioridade é captar jogadores para o PicoOrb (lança em 2027-01-08). Antes do lançamento as lojas não têm o jogo. Depois, o caminho é: vídeo ou post → página do jogo → loja → instalação. Tudo deve funcionar sem JavaScript e sem terceiros adicionais.

## Options considered
| Option | Pros | Cons | Cost | Lock-in / exit cost |
|---|---|---|---|---|
| **A. Página `/picoorb/baixar/` estática com os dois botões; destaque da loja do aparelho por JS; QR para essa página com UTM** | Funciona sem JS; o visitante vê as duas lojas; sem surpresa | Um toque a mais que o redirecionamento | Baixo | Nenhum |
| B. Redirecionamento automático para a loja do aparelho (JS) | Menos um toque na conversão | Quebra sem JS; surpreende; trata mal robôs e desktop; mais difícil de medir bem | Médio | Baixo |
| C. Encurtador ou "smart link" de terceiro (Firebase, Branch) | Atribuição pronta | Terceiro novo, pixel, mais requisições, fere a CSP | Pago ou limitado | Alto |
| Vídeo: **(i) próprio**, `<video>` com cartaz; (ii) YouTube incorporado | (i) sem terceiro, sem cookie, sem início automático | (i) peso no repositório | (i) grátis | — |

## Decision
**Opção A** e vídeo próprio.
- **Lojas** em `games/picoorb.yaml` (`state: coming-soon | available`, `launchDate`, `stores.ios.url`, `stores.android.url`); esquema aceita só `https://apps.apple.com/…` e `https://play.google.com/…`; `available` exige as duas. Selos oficiais só com autorização por arquivo (FR-048); antes disso botões em texto, com a identidade da marca.
- **Antes do lançamento:** "Em breve" com a data, em **texto** (nunca botão morto). No dia, muda `state` e as URLs e publica (exige o "go" do proprietário para avançar `main`).
- **`/picoorb/baixar/`:** os dois botões sempre visíveis; JS só **destaca** a loja do aparelho (sem redirecionar). Vale como destino do QR, dos vídeos e das publicações. O redirecionamento automático fica como **melhoria futura**, decidida com dados.
- **QR code:** gerado **offline** por `tools/media/qr.mjs` (SVG), um por campanha da lista em `docs/marketing/medicao.md`, apontando para `/picoorb/baixar/?utm_source=qr&utm_medium=…&utm_campaign=…`. Aparece na página do jogo em telas largas.
- **Vídeo:** `<video controls preload="none" playsinline poster>`, sem `autoplay`, com legenda ou transcrição, MP4 H.264 + WebM; **orçamento: ≤ 6 MB por vídeo**, ≤ 15 MB no total de vídeos; cartaz ≤ 200 KB; só carrega ao clicar. **Depende de o arquivo existir** (FR-094).
- **Kit de imprensa:** `/picoorb/imprensa/`: textos curto e longo e fatos nos três idiomas; logotipo, capturas e arte em alta qualidade como arquivos para baixar (orçamento próprio, fora do teto de 12 MB das imagens da página; peso aprovado no plano); clique de download vira o evento `press_kit_download`.
- **FAQ:** 4 a 6 perguntas visíveis na página do jogo, com `FAQPage` só se o texto estiver na página.

## Consequences
- Nenhum terceiro novo; funciona sem JS; medição por `data-track` (lista fechada).
- Os ativos pesados entram no repositório público (GitHub Pages: limite suave de 1 GB por site); o plano fixa o teto por tipo.
- O destaque da loja usa `navigator.userAgent` só para escolher um estilo; nada é gravado nem enviado.
- Rever se: o proprietário aprovar um encurtador; os dados mostrarem perda grande entre a página `baixar` e a loja (então avaliar o redirecionamento automático).
