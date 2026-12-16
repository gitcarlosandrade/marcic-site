# ADR-0006: Compatibilidade das URLs antigas sem redirecionamento no servidor

- Status: **Accepted** (2026-12-16)
- Date: 2026-12-16
- Drivers: FR-060 a FR-068, NFR-009, NFR-018, AC-035 a AC-041, AC-058, AC-059. Restrição: as versões do app já distribuídas abrem `https://marcic.tech/picoorb/privacy/#en|#pt|#es` e `/picoorb/support/#en|#pt|#es`; as lojas e o AdMob usam `marcic.tech` (suporte e `app-ads.txt`).

## Context
O proprietário decidiu que nada do jogo fica em `marcic.tech`. O GitHub Pages **não responde 301** nem permite regras de redirecionamento. As URLs antigas precisam levar ao conteúdo equivalente em `games.marcic.tech`, **preservando o idioma** pedido pela âncora.

Ponto técnico que simplifica o problema: um redirecionamento 301 real preservaria a âncora sozinho, mas um `<meta http-equiv="refresh">` para uma URL fixa a perde. Uma página de compatibilidade resolve com um script que acrescenta `location.hash`.

## Options considered
| Option | Pros | Cons | Cost | Lock-in / exit cost |
|---|---|---|---|---|
| **A. Páginas de compatibilidade estáticas em `marcic.tech`** (JS acrescenta a âncora; `noscript` com meta refresh e link visível; `canonical` apontando para o destino) | Mantém o GitHub Pages; sem fornecedor novo; testável; âncora preservada com JS | Resposta HTTP 200 (não 301); sem JS a âncora se perde (a pessoa chega ao topo da página com as três línguas e o seletor) | R$ 0 | Nenhum |
| B. Mover `marcic.tech` para um host com 301 (Cloudflare, Netlify) | Redirecionamento real | Troca dos registros do apex ou dos servidores de nomes (ADR-0001); risco alto em 3 semanas | R$ 0 | Médio |
| C. Manter o conteúdo duplicado nos dois domínios | Zero risco de quebra | Viola "nada do jogo em `marcic.tech`" (FR-067) e cria dois textos legais para manter | R$ 0 | Nenhum |

## Decision
**Opção A.** Não "atualizar" a hospedagem só para conseguir 301: a necessidade (âncora preservada) é atendida pelo script, e os usuários do app usam navegadores com JavaScript.

Definição:
1. **Fonte única:** `shared/redirects.json` lista cada caminho antigo e o destino canônico (`/picoorb/` → `https://games.marcic.tech/picoorb/`; `/picoorb/privacy/` → `…/picoorb/privacy/`; `/picoorb/support/` → `…/picoorb/support/`). O build gera as três páginas a partir dela e as verificações leem o mesmo arquivo.
2. **Conteúdo de cada página de compatibilidade:** `<link rel="canonical">` para o destino; título e texto curto nos três idiomas ("Esta página mudou para…") com **link visível**; `<script src="/assets/compat.js" data-target="destino">` (arquivo do próprio domínio, exigido pela CSP do ADR-0001; um script em linha seria bloqueado). O script **sempre** executa `location.replace(destino)`, **inclusive quando não há âncora** (a ficha da loja usa `marcic.tech/picoorb/support/` sem âncora), e acrescenta `location.hash` **somente se** for exatamente `#pt`, `#en` ou `#es` (qualquer outro valor é descartado); `<noscript><meta http-equiv="refresh" content="0;url=destino"></noscript>` cobre quem não executa JavaScript.
3. **`app-ads.txt`:** servido como arquivo estático **idêntico** em `https://marcic.tech/app-ads.txt` e `https://games.marcic.tech/app-ads.txt`, gerado de `shared/app-ads.txt` (conteúdo atual de uma linha); verificação de igualdade byte a byte. O comportamento do rastreador do AdMob (qual domínio consulta a partir do site do desenvolvedor na loja) deve ser confirmado na documentação oficial no plano; com os dois arquivos iguais, qualquer um dos caminhos funciona.
4. **Ordem (FR-068):** (a) publicar e verificar o Games e as páginas legais canônicas; (b) publicar as páginas de compatibilidade e o `app-ads.txt` novo; (c) o proprietário atualiza as lojas e o AdMob; (d) congelamento a partir de 2027-01-04.
5. **Texto legal travado (FR-063/064):** o conteúdo das páginas legais tem um hash aprovado versionado em `sites/games/legal.lock.json`; qualquer mudança no texto exige atualizar o hash no mesmo commit, o que só acontece com aprovação do proprietário. Mudança de caminho ou de âncora quebra a verificação das URLs (NFR-009).
6. **Permanência (FR-066):** as páginas antigas não são removidas sem decisão explícita e evidência de que as versões antigas do app saíram de uso (a issue [tap_the_dot#258](https://github.com/gitcarlosandrade/tap_the_dot/issues/258) cuida de levar essas URLs para o backend nas próximas versões).

## Consequences
- Positivo: caminho antigo sempre responde; idioma preservado; verificação automática; reversão por revert.
- Negativo: não é 301 (buscadores tratam como redirecionamento por canônico); sem JavaScript, a seção de idioma não abre sozinha.
- Rever se: aparecerem versões do app que não executem JavaScript no navegador (improvável) ou se o host mudar para um com 301.

## Verificação T-02 (2026-12-16): fatos confirmados na documentação oficial
Esta seção só registra fatos; não altera a decisão.
- **AdMob e `app-ads.txt`** ([ajuda do AdMob](https://support.google.com/admob/answer/9363762), [verificação](https://support.google.com/admob/answer/9776740)): o rastreador usa o **nome do host** do site do desenvolvedor informado na ficha da loja (na App Store, o campo de URL de marketing) e busca `/app-ads.txt` em `https` e `http`; consulta no máximo **um nível de subdomínio** acima. A verificação pode levar até 24 h, e mudanças na ficha do Google Play também podem levar até esse prazo para serem detectadas. A ordem exata de consulta para hosts com mais de um nível **não foi confirmada** (a tabela da página veio truncada). Consequência: com `games.marcic.tech` como site do desenvolvedor, o arquivo precisa existir em `games.marcic.tech`; mantê-lo idêntico em `marcic.tech` cobre a outra leitura possível. Mantém-se a decisão do item 3.
- **App Store Connect** ([política de privacidade](https://developer.apple.com/forums/thread/649193), [referência de propriedades editáveis](https://www.developer.apple.com/help/app-store-connect/reference/app-information/required-localizable-and-editable-properties)): relatos de desenvolvedores indicam que as URLs de privacidade, suporte e marketing só mudam junto com o envio de uma nova versão; a página oficial de propriedades editáveis, que decide a questão, **não teve as marcações por campo confirmadas** nesta consulta. **A verificar na própria tela do App Store Connect** (campos bloqueados aparecem desabilitados). Até lá, assumir que a troca pode exigir uma nova submissão.
- **Google Play** ([conteúdo do app](https://support.google.com/googleplay/android-developer/answer/9859455)): a URL de privacidade fica em Política > Conteúdo do app e as alterações vão por "Enviar para revisão"; a ajuda não diz se só mudar a URL força uma revisão. Assumir que **vai** para revisão. O site do desenvolvedor fica em Configurações da loja.
- **Efeito no plano:** o T-73 pode precisar de um ciclo de revisão nas duas lojas, por isso a tarefa começa logo após o M1 (meta 12-28) e as URLs antigas permanecem como compatibilidade: um app já distribuído continua funcionando enquanto a revisão corre. A troca deixa de ser um bloqueio para 2027-01-08, mas continua desejável antes de 2027-01-06.
- **Node para a CI:** o Node 26 (LTS "Lithium", versão 26.15.0 em 2026-12-07) é o usado localmente (26.13.1) e atende ao requisito do Astro (`>=22.23.4`). Fixar `.node-version` em `26` e usar o mesmo na CI. Atenção: há outro Node mais antigo no `PATH` (`/usr/local/bin/node`, 22.7.0), abaixo do mínimo do Astro; os comandos devem rodar com o Node 26 (`~/.node26/bin`).
