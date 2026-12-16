# ADR-0001: Hospedagem nas páginas do GitHub e plano mínimo de DNS

- Status: **Accepted** (2026-12-16)
- Date: 2026-12-16
- Drivers: FR-001, FR-060 a FR-062, NFR-008, NFR-009, NFR-013, NFR-016, NFR-018; restrição do proprietário: não mexer nos registros de e-mail; prazo 2027-01-08.

## Context
`marcic.tech` já roda no GitHub Pages (4 registros A no apex, CNAME `www`). A consulta de DNS feita em 2026-12-16 mostra:
- Os servidores de nomes são `ns-cloud-d1..d4.googledomains.com` (zona gerida pelo registrador, Squarespace Domains).
- O e-mail é do Google Workspace: 5 registros MX, SPF (`v=spf1 include:_spf.google.com ~all`) e chave DKIM em `google._domainkey`. Não há registro DMARC.
- Existe um TXT `_github-pages-challenge-gitcarlosandrade` (verificação de domínio no GitHub).
- `games.marcic.tech` ainda não tem registro.
- O domínio vence em 2027-10-09.

Precisamos de um segundo endereço (`games`) em três semanas, sem arriscar o e-mail nem o endereço atual.

Medições na hospedagem atual (curl em 2026-12-16): resposta `server: GitHub.com`, HTTP→HTTPS por 301, **sem** cabeçalho `Strict-Transport-Security` e sem cabeçalhos de segurança configuráveis.

## Options considered
| Option | Pros | Cons | Cost | Lock-in / exit cost |
|---|---|---|---|---|
| **A. GitHub Pages para os dois sites** (um repositório de publicação por domínio) | Nada muda no apex; só um registro novo (`CNAME games`); já conhecido; grátis; HTTPS automático | Sem 301 nem cabeçalhos personalizados; um site por repositório; limites brandos (1 GB, 100 GB/mês, deploy ≤ 10 min) | R$ 0 | Baixo: arquivos estáticos |
| B. Cloudflare Pages | Cabeçalhos e redirecionamentos reais; banda ilimitada | Domínio **apex** exige a zona na Cloudflare (troca dos servidores de nomes); só o subdomínio funciona por CNAME em DNS externo | R$ 0 | Médio |
| C. Mudar toda a zona de DNS para a Cloudflare (para usar Pages e R2) | Recursos completos | Recriar MX, SPF, DKIM e verificações dentro da janela de 3 semanas; viola a regra "não tocar nos registros de e-mail" | R$ 0 | Alto |
| D. Netlify ou Vercel | Cabeçalhos e redirecionamentos | Mudar os registros A do apex; planos gratuitos com restrições comerciais não verificadas (o plano Hobby da Vercel é para uso não comercial) | R$ 0 a pago | Médio |

## Decision
**Opção A.** Os dois sites ficam no GitHub Pages. O único registro DNS novo é `games` → CNAME para `gitcarlosandrade.github.io` (o mesmo alvo do `www` atual). Nenhum registro de e-mail, A ou TXT existente é alterado.

Regras que decorrem da decisão:
1. **Ordem e aprovação do DNS.** O registro `games` é criado como etapa própria, **cedo** e com aprovação específica registrada em `docs/sdd-status.md`. A emissão do certificado HTTPS de um domínio novo pode levar de minutos a horas (prazo não verificado); o plano reserva folga de 24 h antes de qualquer troca nas lojas.
2. **Sem sequestro de subdomínio.** O domínio `marcic.tech` já tem verificação no GitHub; o plano confirma na conta que ela está ativa (isso cobre os subdomínios). Nunca deixar o registro `games` apontando para um Pages não configurado.
3. **Sem cabeçalhos HTTP próprios.** CSP, HSTS e similares não são possíveis. Mitigação parcial: `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">` (sem `frame-ancestors`, que só funciona em cabeçalho), "Enforce HTTPS" ligado nos dois Pages. Como a política bloqueia `<script>` e `<style>` em linha, **todo script e todo CSS são arquivos do próprio domínio** (`/assets/lang.js`, `/assets/compat.js`, CSS externo com `inlineStylesheets: 'never'` no Astro) e o favicon é arquivo, não `data:`. Uma verificação carrega cada modelo de página e falha com qualquer violação de CSP. **Risco residual aceito**, listado para decisão no portão: sem HSTS, a primeira visita por `http://` passa por um 301.
4. **Sem 301 no servidor.** Ver ADR-0006: o redirecionamento das URLs antigas é feito por páginas de compatibilidade.
5. **Saída.** Se o GitHub Pages deixar de servir (ou se um dia forem necessários cabeçalhos reais), a alternativa documentada é a Cloudflare Pages **somente para `games`** (subdomínio por CNAME, sem mexer nos servidores de nomes); o conteúdo é estático e portátil.

## Consequences
- Positivo: custo zero, mudança mínima de DNS, reversão trivial (apagar o CNAME), nenhuma dependência nova de fornecedor.
- Negativo: sem cabeçalhos de segurança nem redirecionamentos HTTP; dois repositórios de publicação; sem ambiente de pré-visualização do GitHub (ver ADR-0003 e ADR-0007 para verificação).
- Observações fora do escopo, a tratar à parte: o domínio vence em 2027-10-09 (ativar renovação automática e travar a transferência no registrador) e não há DMARC (relevante porque o e-mail é a única forma de contato).
- Revisão planejada (pedido do proprietário em 2026-12-16): a Vercel foi avaliada como alternativa (cabeçalhos e 301 reais, pré-visualização por PR, um projeto por site). Foi adiada para depois do lançamento porque o plano gratuito (Hobby) é só para uso pessoal e não comercial, o plano pago quebraria o NFR-013 e o apex exigiria trocar os 4 registros A antes de 2027-01-08. O site é estático, então migrar depois é barato.
- Rever esta decisão se: o GitHub passar a cobrar ou limitar Pages, se um requisito exigir cabeçalhos ou 301 reais, ou se a banda superar o limite brando.
