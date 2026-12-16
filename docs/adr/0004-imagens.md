# ADR-0004: Armazenamento das imagens do site

- Status: **Accepted** (2026-12-16) — opção A aceita pelo proprietário: derivados leves no repositório, com os limites da decisão
- Date: 2026-12-16
- Drivers: FR-043, FR-048, NFR-005 (≤ 200 KB por imagem, ≤ 600 KB no primeiro carregamento), NFR-007 (só domínios sob controle do proprietário), NFR-013 (custo R$ 0), ADR-0001 (sem trocar servidores de nomes). Restrição declarada pelo proprietário em 2026-12-16: **imagens não devem ficar no GitHub** ("o GitHub não é a melhor ferramenta para isso").

## Context
Fatos medidos no projeto do jogo: `build/store_assets/final` tem 129 PNGs (227 MB) para iPhone 6,9", iPad, Google Play e gráfico de destaque, em pt, en e es. O site só precisa de uma versão leve das capturas principais, dos selos das lojas (arte oficial, SVG/PNG pequenos) e dos logotipos.

Estimativa do que o site usaria (a confirmar na implementação): cerca de 7 cenas × 3 idiomas = 21 capturas, mais imagem de compartilhamento e selos. Com derivados em AVIF/WebP de até 200 KB (idealmente 80–150 KB) e duas larguras, o total fica em **3–10 MB**, contra 227 MB dos originais.

O que a pesquisa mostrou sobre a alternativa "armazenamento externo":
- **Cloudflare R2:** a camada gratuita tem 10 GB e saída sem custo, mas o domínio próprio de um bucket exige que o domínio esteja como zona na Cloudflare (a API pede `zoneId`); a URL `r2.dev` é limitada e só para desenvolvimento. Ou seja, **traria de volta a troca dos servidores de nomes** que o ADR-0001 evita.
- **Supabase Storage ou similar:** o endereço público ficaria em domínio de terceiros (fere NFR-007) ou exigiria plano pago com domínio próprio (fere NFR-013).
- **Git LFS:** continua sendo armazenamento do GitHub, então não atende à restrição do proprietário.

## Options considered
| Option | Pros | Cons | Cost | Lock-in / exit cost |
|---|---|---|---|---|
| **A. Somente derivados leves no repositório de código** (originais nunca entram; teto de tamanho aplicado por verificação automática) | Zero fornecedor novo; mesmo domínio; carga rápida; sem DNS extra; funciona offline no build | Contraria a letra da restrição "imagens fora do GitHub" (mas não a razão: não guarda os 227 MB); o histórico guarda cada versão dos derivados | R$ 0 | Nenhum |
| B. Bucket com domínio próprio (`media.marcic.tech`) na Cloudflare R2 | Fora do GitHub; escala | Exige mover a zona de DNS para a Cloudflare (ADR-0001, opção C) ou outro provedor com cartão; mais uma peça para operar | R$ 0 a pago | Médio |
| C. Imagens em domínio de terceiros (CDN gratuito) | Rápido de montar | Viola NFR-007 (terceiros) e adiciona dependência de disponibilidade | R$ 0 | Médio |
| D. Sem capturas na primeira versão | Resolve o assunto | Viola FR-043 (Must, decisão do proprietário) | R$ 0 | Nenhum |

## Decision
**Recomendação: opção A, com limites rígidos**, mas **só vale se o proprietário aceitar** que "imagens fora do GitHub" signifique "os originais e os pacotes grandes ficam fora; só derivados leves entram". Se ele quiser a letra da restrição, o caminho é a opção B, que exige antes aprovar a mudança de DNS da ADR-0001 (e muda prazo e custo operacional).

Limites da opção A:
1. Entram no repositório **somente** derivados otimizados (AVIF e WebP, no máximo 2 larguras por captura), logotipos e selos em SVG. Os PNGs originais continuam no projeto do jogo (`build/store_assets`, fora do Git).
2. Cada arquivo de imagem ≤ 200 KB; total em `public/media` ≤ 12 MB; verificação automática falha acima disso (NFR-005, AC-032).
3. Os derivados são gerados **uma vez** por um script do projeto a partir dos originais locais, e só o resultado é versionado (os originais nunca passam pela integração contínua).
4. Selos das lojas: arte oficial, sem alteração (FR-048); cada download exige autorização do proprietário (nome do arquivo, origem, tamanho) antes de acontecer.
5. Imagens com `width` e `height` declarados, `alt` por idioma, carregamento preguiçoso fora da primeira tela.

## Consequences
- Positivo: R$ 0, mesmo domínio, nenhum processo novo de operação.
- Negativo: parte (pequena) das imagens passa a viver no GitHub; trocar uma captura grava um novo blob no histórico (limitar com revisão de tamanho).
- Rever se: o conjunto de imagens passar de 12 MB, se o proprietário migrar a zona de DNS no futuro (então B passa a ser barata) ou se o GitHub restringir o uso.
