# ADR-0003: Repositório único de código e publicação nos dois Pages

- Status: **Accepted** (2026-12-16)
- Date: 2026-12-16
- Drivers: FR-001, NFR-012 (código comum), NFR-016/018 (prazo, reversão ≤ 1 h), NFR-008 (nenhum segredo no repositório), regras de segurança (menor privilégio).

## Context
O GitHub Pages serve **um site por repositório**, cada um com **um domínio personalizado**. Logo, `marcic.tech` e `games.marcic.tech` precisam de dois destinos de publicação. O brief de marca exige código comum (tokens, componentes, acessibilidade) e visual independente. O repositório atual (`gitcarlosandrade/marcic-site`) é **público** e hoje publica a partir da raiz da branch `main`.

## Options considered
| Option | Pros | Cons | Cost | Lock-in / exit cost |
|---|---|---|---|---|
| **A. Monorepo (`marcic-site`) que constrói os dois sites; publica o Tech no seu próprio Pages e envia o resultado do Games para um segundo repositório de publicação (`marcic-games-site`) por chave de implantação** | Um push publica os dois; código comum em um lugar; reversão por `git revert` | Um segredo (chave de implantação restrita a um repositório); o repositório de publicação recebe commits de arquivos gerados | R$ 0 | Baixo |
| B. Dois repositórios independentes, cada um com seu código, e o código comum copiado | Sem segredos entre repositórios | Os tokens e componentes divergem; viola NFR-012 | R$ 0 | Baixo |
| C. Dois repositórios; o do Games faz checkout do monorepo público e constrói sozinho | Sem segredo | O Games só atualiza por disparo manual ou agendado; fácil esquecer; mais lento para correções (política) | R$ 0 | Baixo |
| D. Pacote npm privado/git para o código comum | Versionamento formal | Excessivo para duas páginas e um projeto mantido por uma pessoa | R$ 0 a pago | Médio |

## Decision
**Opção A.** Estrutura:

```text
marcic-site/                      (repositório atual, público)
  packages/ui/                    tokens base, componentes, layouts, i18n, SEO
  sites/tech/                     páginas, conteúdo (pt/en/es), tema (theme.css), logotipo
  sites/games/                    páginas, conteúdo (pt/en/es), tema, logotipo, jogos
  shared/                         app-ads.txt, redirects.json (fonte única das URLs antigas)
  tools/checks/                   verificações próprias (links, idiomas, mídia, textos legais)
  docs/                           documentação SDD
```
Regras de dependência: `sites/*` dependem de `packages/ui`; `packages/ui` não depende de nada do projeto; `tools/checks` lê somente a saída (`dist`) e os dados.

**Publicação:**
1. `marcic-site` passa a publicar pela **origem "GitHub Actions"** (`actions/upload-pages-artifact` + `actions/deploy-pages`) com o resultado de `sites/tech`.
2. O resultado de `sites/games` vai, no mesmo fluxo, para o repositório `marcic-games-site` (Pages por branch `gh-pages`) usando uma **chave de implantação SSH** com escrita **somente nesse repositório**, guardada como segredo de Actions do ambiente `production`. A branch recebe commits normais (sem *force-push*); arquivos iguais não crescem o histórico.
3. **A publicação do Games sempre inclui `CNAME` (`games.marcic.tech`) e `.nojekyll`** na raiz do resultado: sem o `CNAME`, um push apagaria o domínio personalizado e deixaria o registro DNS de `games` apontando para um Pages sem dono (risco de sequestro); sem `.nojekyll`, o Jekyll descartaria a pasta `_astro/`. `tools/checks` confere os dois arquivos antes de publicar e a fumaça pós-publicação confirma que o domínio ainda responde com o site correto. O mesmo vale para o `CNAME` do Tech.
4. Só o `push` em `main` publica; pull requests e forks **não têm acesso ao segredo**. Ações de terceiros fixadas pelo hash do commit; `permissions: contents: read` por padrão.
5. `main` exige verificações aprovadas antes de publicar (ADR-0007).
6. **Reversão:** `git revert` do commit de publicação e novo push (≤ 15 min). Para voltar às páginas completas de hoje, uma tag `legado-2026-12-16` no commit atual (`04b96f9`) permite reconstruir o site antigo; a criação da tag e a troca de origem do Pages exigem aprovação específica.
7. **Ordem de entrada em produção:** primeiro `marcic-games-site` e o DNS de `games` (sem risco para o endereço atual); só depois a troca de origem do Pages de `marcic-site` (FR-068).

## Consequences
- Positivo: código comum real, uma única revisão e um único fluxo; o Games nasce sem risco para o `marcic.tech`.
- Negativo: um segredo para guardar e rotacionar (chave de implantação, rotação anual e se houver suspeita de vazamento); `marcic-games-site` contém apenas arquivos gerados; o repositório `marcic-site` continua público, então nada de segredo, rascunho jurídico ou dado pessoal entra nele.
- Trocar a origem do Pages do `marcic-site` de "branch" para "Actions" é a mudança de maior risco para o endereço atual; o plano a ensaia primeiro no repositório do Games.
- Rever se: o número de sites passar de 3 (considerar um repositório por site) ou se a chave de implantação virar problema operacional.
