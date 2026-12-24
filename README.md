# marcic-site

Monorepo dos dois sites estáticos (Astro), em português, inglês e espanhol:

| Site | Endereço | Pasta |
|---|---|---|
| **Marcic Tech** (aplicativos, sites e sistemas para empresas) | https://marcic.tech | `sites/tech` |
| **Marcic Games** (estúdio; página do PicoOrb) | https://games.marcic.tech | `sites/games` |

Código comum (layout, componentes, estilos, consentimento, SEO): `packages/ui`. Ferramentas: `tools/` (verificações, mídia, marca, publicação, fumaça). Documentação viva: `docs/` (comece por `docs/sdd-status.md`).

> A Política de Privacidade e o suporte dos jogos (`/picoorb/privacy/`, `/picoorb/support/`, `/lanternas/privacy/`, `/lanternas/support/`) são textos legais travados por hash em `legal.lock.json`. Não edite `shared/legal/*` sem decisão do proprietário.

Os arquivos soltos na raiz e a pasta `legacy/` são o site anterior de `marcic.tech`: as páginas antigas de `/picoorb/` seguem servidas dali enquanto apps publicados dependem delas (`tools/publish/assemble-tech.mjs`; `techSource` em `shared/release-mode.json`).

## Requisitos
Node 26 (`.node-version`). Neste computador: `export PATH=$HOME/.node26/bin:$PATH ASTRO_TELEMETRY_DISABLED=1`.

```bash
npm ci
```

## Comandos
```bash
npm run typecheck        # tipos e esquemas de conteúdo (os três idiomas são obrigatórios)
npm test                 # testes de unidade
npm run build            # constrói os dois sites em sites/*/dist
node tools/checks/src/run.mjs            # verificações sobre conteúdo e HTML gerado
node tools/checks/src/run.mjs --publish  # as mesmas, em modo de publicação (rascunho só passa no modo de avaliação)
npm run lint:html        # HTML válido
npm run lighthouse       # desempenho, acessibilidade, SEO (orçamentos em lighthouserc.*.json)
npm run verify:browser   # medição e consentimento no Chrome, Google bloqueado (determinístico)
npm run verify:browser -w @marcic/checks -- --google=real   # idem com o Google real (precisa de internet)
```

Para ver um site localmente depois do build: `cd sites/tech/dist && python3 -m http.server 8765`.

## Modo de publicação (`shared/release-mode.json`)
- `evaluation`: todas as páginas saem com `noindex` e o `robots.txt` não bloqueia nada. Expira em `until` (2027-01-03): depois dessa data a verificação de publicação falha até o modo mudar.
- `production`: indexável, com `Sitemap` no `robots.txt`. Só muda com o "go" do proprietário.

## Medição e consentimento (`shared/measurement.json`)
O Google Analytics 4 fica **desligado** enquanto não houver identificador: sem identificador não existe script do Google, faixa de consentimento nem nota `/privacidade/`, e a CSP só permite o próprio domínio. Os identificadores são dois (`evaluation` e `production`); veja o roteiro de configuração e a convenção de UTM em [`docs/marketing/medicao.md`](docs/marketing/medicao.md).

## Conteúdo
Textos em `sites/<site>/src/content/<coleção>/<idioma>/<nome>.yaml` (`pt-BR`, `en`, `es`), com `status: approved|draft`.
- **Nova página de serviço da Tech:** crie `sites/tech/src/content/services/<idioma>/<nome>.yaml` nos três idiomas (copie um existente); a página `/servicos/<nome>/` aparece sozinha. Casos: `cases/`, mesma ideia em `/casos/<nome>/`.
- Termos técnicos sem explicação na mesma frase reprovam na verificação de conteúdo (`tools/checks`).

## Mídia e marca (rodam no seu computador; a saída vai versionada)
```bash
node tools/brand/og.mjs     # cartões de compartilhamento 1200×630 (Chrome + sharp) em sites/*/public/img/og/
node tools/media/qr.mjs     # QR codes das campanhas (tools/media/qr-campaigns.json)
node tools/media/press.mjs  # kit de imprensa do PicoOrb
node tools/brand/build.mjs  # símbolos
```

## Publicação
Em todo push para `main` o fluxo `.github/workflows/deploy.yml` constrói, verifica (`--publish`) e publica os dois sites. **Avançar `main` publica: só com o "go" do proprietário.** Outros fluxos: `verify.yml` (PRs), `smoke.yml` (semanal, sites no ar), `medicao-semanal.yml` (semanal, medição com o Google real).

## Documentos
- Especificações: `docs/requirements/` · Arquitetura e ADRs: `docs/architecture/`, `docs/adr/` · Planos: `docs/plans/`
- Design: `docs/design/` (direção visual, design system, relatórios de QA visual)
- Marketing: `docs/marketing/` (`medicao.md`, `lancamento-picoorb.md`, `captacao-tech.md`)
