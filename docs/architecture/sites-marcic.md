# Arquitetura: Sites da Marcic Tech e da Marcic Games

- Status: **Aprovada pelo usuário em 2026-12-16** (GitHub Pages mantido; Vercel adiada para depois do lançamento)
- Especificação: [requirements/sites-marcic.md](../requirements/sites-marcic.md) rev. 2 (aprovada) · UX: [design/ux-specification.md](../design/ux-specification.md)
- ADRs (todos *Proposed*): [0001 hospedagem e DNS](../adr/0001-hospedagem-e-dns.md) · [0002 gerador](../adr/0002-gerador-de-site.md) · [0003 repositório e publicação](../adr/0003-repositorio-e-publicacao.md) · [0004 imagens](../adr/0004-imagens.md) · [0005 idiomas e URLs](../adr/0005-idiomas-e-urls.md) · [0006 URLs antigas](../adr/0006-compatibilidade-das-urls-antigas.md) · [0007 verificações](../adr/0007-verificacoes-e-continuidade.md)
- Itens de aprovação à parte: [visual-direction.md](../design/visual-direction.md) · [design-system.md](../design/design-system.md)
- Base de fatos: [auditoria](../audit/2026-12-16-audit.md), consultas de DNS e de cabeçalhos HTTP feitas em 2026-12-16 (registradas nos ADRs).

## 1. Drivers
| Driver | Origem | Efeito na arquitetura |
|---|---|---|
| Dois sites com marcas e endereços próprios, antes de 2027-01-08 | FR-001, NFR-016 | Dois destinos de publicação; escopo mínimo; prazo curto favorece o que já funciona (GitHub Pages) |
| O app já distribuído abre URLs fixas em `marcic.tech` | Restrição do app, FR-060 a FR-066, NFR-009 | URLs antigas permanentes como páginas de compatibilidade, verificadas automaticamente |
| Nada do jogo em `marcic.tech` | Decisão do proprietário | Conteúdo canônico em `games.marcic.tech`; `marcic.tech` só tem stubs e `app-ads.txt` |
| Não tocar nos registros de e-mail; DNS só com aprovação | Proprietário, NFR-018 | Um único registro novo (`CNAME games`); sem trocar servidores de nomes |
| Custo R$ 0 recorrente; sem terceiros no carregamento | NFR-013, NFR-007, FR-015 | GitHub Pages, fontes e imagens próprias, sem analytics |
| Três idiomas obrigatórios | FR-002, NFR-011 | Conteúdo com esquema e paridade; tradução aprovada como condição de publicação |
| Sem JS obrigatório; LCP ≤ 2,5 s; ≤ 600 KB | NFR-004 a NFR-006 | Gerador estático sem ilhas; imagens limitadas; fontes variáveis em subconjunto latino |
| Código comum, visual independente | Brief de marca, NFR-012 | Pacote de componentes e tokens compartilhado; tema por site |
| Sem cabeçalhos HTTP nem 301 | Limite do GitHub Pages | CSP por `<meta>` como defesa parcial; páginas de compatibilidade; risco residual declarado |

## 2. Visão geral
**Estilo:** monorepo estático gerado (sem servidor, sem banco, sem API). Não há camada de domínio no sentido de Clean Architecture: o domínio é conteúdo (páginas, serviços, jogos, textos legais), e uma camada extra seria especulação. A separação que importa é **conteúdo × componentes × tema × verificações**, com dependências em um só sentido.

```mermaid
flowchart TB
  subgraph Pessoas
    V[Visitante<br/>contratante ou jogador]
    R[Revisor de loja<br/>e rastreador do AdMob]
    A[App PicoOrb<br/>versões já distribuídas]
    O[Proprietário]
  end

  subgraph Plataformas externas
    GH[GitHub<br/>repositórios, Actions, Pages]
    DNS[DNS no registrador<br/>Squarespace Domains]
    ST[App Store, Google Play<br/>e AdMob]
    GW[Google Workspace<br/>e-mail carlos@marcic.tech]
  end

  subgraph Sistema
    T[Site Marcic Tech<br/>marcic.tech]
    G[Site Marcic Games<br/>games.marcic.tech]
    C[Páginas de compatibilidade<br/>marcic.tech/picoorb/*]
  end

  V --> T
  V --> G
  A --> C
  C --> G
  R --> G
  R --> C
  ST -. ficha com URLs .-> G
  O --> GH
  GH --> T
  GH --> G
  DNS --> T
  DNS --> G
  V -. escreve e-mail .-> GW
```

```mermaid
flowchart LR
  subgraph "Repositório marcic-site (público)"
    UI[packages/ui<br/>tokens base, componentes, i18n, SEO]
    TT[sites/tech<br/>conteúdo pt/en/es, tema]
    GG[sites/games<br/>conteúdo pt/en/es, tema, jogos]
    SH[shared<br/>app-ads.txt, redirects.json]
    CK[tools/checks<br/>verificações próprias]
  end
  UI --> TT
  UI --> GG
  SH --> TT
  SH --> GG
  TT -->|build| DT[dist tech]
  GG -->|build| DG[dist games]
  CK -. lê .-> DT
  CK -. lê .-> DG
  DT -->|deploy-pages| PT[(Pages marcic-site<br/>marcic.tech)]
  DG -->|chave de implantação| RG[(repo marcic-games-site<br/>branch gh-pages)]
  RG --> PG[(Pages<br/>games.marcic.tech)]
```

**Regras de dependência:** `sites/*` → `packages/ui` e `shared`; `packages/ui` não depende de nada do projeto; `tools/checks` só lê `dist` e dados; nenhum site importa de outro site; nenhum componente contém texto em idioma (o texto vem do conteúdo).

**Mapa de rotas (resumo):**
| Site | pt-BR | en | es |
|---|---|---|---|
| Tech | `/`, `/privacidade/` | `/en/`, `/en/privacy/` | `/es/`, `/es/privacidad/` |
| Games | `/`, `/picoorb/` | `/en/`, `/en/picoorb/` | `/es/`, `/es/picoorb/` |
| 404 (um por site) | `/404.html`, **uma só página com os três idiomas** | — | — |
| Games, legais (URL única) | `/picoorb/privacy/` e `/picoorb/support/`, com seções `#pt`, `#en`, `#es` | — | — |
| Tech, compatibilidade | `/picoorb/`, `/picoorb/privacy/`, `/picoorb/support/` (stubs), `/app-ads.txt` | — | — |
| Games, `app-ads.txt` | `/app-ads.txt` (igual ao do Tech) | — | — |

## 3. Escolhas de tecnologia
| Concern | Choice | Alternatives | Rationale | ADR |
|---|---|---|---|---|
| Hospedagem e DNS | GitHub Pages ×2; só `CNAME games` novo | Cloudflare Pages, Netlify/Vercel, mover a zona de DNS | Nada muda no apex nem no e-mail; custo zero | 0001 |
| Gerador | Astro 7 estático, TypeScript estrito | Eleventy, HTML à mão | Esquema de conteúdo transforma paridade de idiomas em erro de build | 0002 |
| Repositório e publicação | Monorepo; Tech por `deploy-pages`; Games por chave de implantação para `marcic-games-site` | Dois repositórios, pacote privado | Código comum real; um fluxo | 0003 |
| Imagens | Derivados leves no repositório, com teto | Bucket externo, CDN de terceiros, sem capturas | Bucket com domínio próprio exige mudar o DNS; decisão do proprietário pendente | 0004 |
| Idiomas e URLs | pt na raiz; `/en/` e `/es/`; legais com âncoras | Prefixo em todos, troca por JS | SEO, sem redirecionamento de idioma | 0005 |
| URLs antigas | Stubs estáticos com JS que preserva a âncora | Host com 301, conteúdo duplicado | Cumpre FR-060 sem trocar de host | 0006 |
| Qualidade | GitHub Actions + fumaça pós-publicação + semanal | Monitor externo, manual | Bloqueia publicação; riscos documentados | 0007 |
| Fontes | `@fontsource-variable/*` (OFL), servidas pelo próprio site | Google Fonts (terceiro) | NFR-007 e licenças livres | — (ver design system) |

Dependências previstas (todas a justificar no plano, versões exatas, licenças consultadas em 2026-12-16): `astro` (MIT), `@astrojs/sitemap` (MIT), `sharp` (Apache-2.0, só para logotipos e imagem de compartilhamento), `@fontsource-variable/fraunces`, `dm-sans`, `bricolage-grotesque`, `figtree` (OFL-1.1). Ferramentas de verificação (validador de HTML, axe, Lighthouse CI) entram só se o plano as justificar.

## 4. Dados
Não há banco de dados nem dados de visitantes.
| Dado | Onde vive | Esquema/validação | Retenção |
|---|---|---|---|
| Textos por idioma | `sites/*/src/content/{pt,en,es}/` (Markdown/YAML) | Esquema Zod: campos obrigatórios, `status: approved|draft`, mesmas chaves nos três idiomas | Git |
| Configuração do site | `sites/*/site.config.ts` | Tipada: `cnpj?`, `razaoSocial?`, `redes?[]`, `email`, `lancamento` | Git |
| Jogos | `sites/games/src/content/games/*` | Esquema: `slug`, `estado` (`em-breve|disponivel`), `lojas[]`, `capturas[]` | Git |
| URLs antigas | `shared/redirects.json` | Verificado pelo build e pela fumaça | Git |
| Textos legais travados | `sites/games/legal.lock.json` (hash) | Falha de build se o texto muda sem atualizar o hash | Git |
| Imagens | `public/media/` (derivados) | ≤ 200 KB cada; ≤ 12 MB total | Git (ver ADR-0004) |
| Acessos dos visitantes | Registrados pelo GitHub (fora do nosso controle) | Informado na nota de privacidade (FR-027) | Política do GitHub |

`localStorage`: só a chave `lang`, gravada **depois** de a pessoa escolher o idioma; nenhum cookie.

## 5. Modelo de segurança
- **AuthN/AuthZ:** não há contas nem áreas restritas. O controle real é (a) quem escreve no repositório e (b) quem altera o DNS e as configurações do GitHub e das lojas. Conta do GitHub e do registrador com autenticação em dois fatores (verificação listada no plano).
- **Segredos:** a única credencial é a chave de implantação do repositório `marcic-games-site` (escrita, só nele), guardada como segredo do ambiente `production`. Nada de segredo, dado pessoal ou rascunho jurídico no repositório público.
- **Cabeçalhos:** sem possibilidade de CSP/HSTS reais (confirmado: a resposta atual não tem `Strict-Transport-Security`). Mitigação parcial por `<meta>` CSP (`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'`), o que obriga scripts e CSS a serem **arquivos do próprio domínio**, sem código em linha nem favicon `data:`; HTTPS forçado nos dois Pages; verificação de zero violações de CSP em cada modelo. **Para decisão no portão.**
- **Autorização de DNS:** mudanças de DNS só com aprovação específica registrada.
- **Auditoria:** histórico do Git, pull requests e `docs/sdd-status.md`.

**Modelo de ameaças (STRIDE resumido, sobre os fluxos principais):**
| Fluxo | Ameaça | Controle |
|---|---|---|
| DNS de `games` | **S** Sequestro do subdomínio se o CNAME apontar para um Pages sem configuração | Configurar o Pages e o domínio antes do DNS; domínio verificado na conta; nunca deixar CNAME órfão |
| Publicação | **T** Código ou ação maliciosa altera o site | `main` protegida com verificações; ações fixadas por hash; `npm ci` + lockfile + auditoria; sem `pull_request_target` |
| Chave de implantação | **E** Vazamento permitiria publicar no Games | Escopo de um repositório; só no ambiente de `main`; rotação; PRs sem acesso |
| Textos legais | **T/R** Alteração por engano ou sem aprovação | Hash travado; mudança só com commit revisado e aprovação do proprietário |
| URLs antigas | **D** Quebra afeta app e lojas | Verificação em todo build, pós-publicação e semanal; reversão ≤ 1 h |
| Página de compatibilidade | **T** Âncora usada para injetar destino | Script em arquivo próprio, destino constante, só repassa `#pt`, `#en` ou `#es`; redireciona também sem âncora |
| Publicação do Games | **S/D** Push sem `CNAME` desfaz o domínio e deixa o DNS apontando para um Pages sem dono | `CNAME` e `.nojekyll` obrigatórios no resultado, conferidos antes e depois de publicar |
| Conteúdo de terceiros | **I** Rastreamento sem aviso | Nenhuma requisição a terceiros (verificado em AC-017); `meta` CSP |
| E-mail público no HTML | **I** Spam | Risco aceito (R6 da descoberta); sem formulário |
| Domínio | **D** Vencimento em 2027-10-09 ou fraude de e-mail (sem DMARC) | Fora do escopo; recomendações no ADR-0001 |

Revisão com o subagente `security-reviewer` não foi acionada: o sistema não tem contas, dados pessoais nem back-end; o modelo acima cobre os fluxos. Se o proprietário quiser uma segunda opinião antes do plano, é pedida no portão.

## 6. Integrações
| Sistema externo | Adaptador/porta | Contrato | Tratamento de falhas |
|---|---|---|---|
| GitHub Pages (hospedagem) | Saída estática `dist` | HTML/CSS/arquivos; `CNAME` por repositório | Reversão por `git revert`; fumaça pós-publicação; ver ADR-0001 |
| DNS (Squarespace) | Mudança manual, aprovada | `CNAME games → gitcarlosandrade.github.io` | Reversão: apagar o registro; sem tocar MX/SPF/DKIM |
| App Store, Google Play | Dados dos selos em `games/*.yaml` (`url`, `disponivelDesde`) | Arte oficial dos selos, links do jogo | Antes do lançamento mostra "Em breve" (sem link quebrado) |
| AdMob (rastreador de `app-ads.txt`) | Arquivo estático nos dois domínios | Texto simples, uma linha atual | Igualdade verificada; confirmar a regra de rastreamento na documentação do AdMob no plano |
| App PicoOrb (clientes) | Stubs de `marcic.tech` + páginas legais canônicas | `…/privacy/#en|#pt|#es`, `…/support/#en|#pt|#es` | Verificação de cada URL em cada publicação |
| E-mail | Link `mailto:` com o endereço visível | `carlos@marcic.tech` | Se o programa de e-mail não abrir, o texto basta |

Nenhum SDK nem API em tempo de execução: não há adaptadores de código. A "troca de fornecedor" é trocar o destino do `dist`.

## 7. Transversais
- **Erros:** o build falha (conteúdo, esquema, links, imagens, CSP) em vez de publicar com defeito. Em produção, a página 404 (uma só, com os três idiomas) devolve HTTP 404.
- **Observabilidade:** sem telemetria. Fumaça pós-publicação e semanal; falha cria uma issue.
- **Configuração:** `site.config.ts` por site. Dados opcionais (CNPJ, razão social, redes sociais) só aparecem quando preenchidos.
- **CI/CD e ambientes:** só produção (não há pré-visualização no GitHub Pages). Verificação local e na CI antes do merge; ensaio da migração no repositório do Games antes de mexer em `marcic.tech`. Reversão e tag `legado-2026-12-16` (ADR-0003).
- **Acessibilidade:** WCAG 2.2 AA por padrão nos componentes (design system); verificação automática mais passagem manual de teclado e `/visual-qa`.
- **Desempenho:** orçamentos como testes; fontes variáveis em subconjunto latino com `font-display: swap` e fallback ajustado.
- **Privacidade:** sem cookies; nota de privacidade (FR-027).
- **Congelamento:** de 2027-01-04 até o lançamento, só correção de defeito aprovada.

## 8. Estratégia de testes (esboço)
| Camada | O que cobre | Critérios |
|---|---|---|
| Tipos e esquemas (build) | Paridade de idiomas, conteúdo, configuração | AC-001, AC-002, AC-005 a AC-009 |
| Unidade (poucos) | Funções do mapa de redirecionamento e do cálculo de contraste | AC-010, AC-035, AC-045 |
| Verificações sobre `dist` (R-10, `checks/experience.mjs`) | Botão de pausa presente e oculto sem JS, `opacity: 0` só com `scripting: enabled`, animação só com `no-preference` (sem JS e com `reduce` a página aparece completa e parada), JS ≤ 20 KB gz, primeiro carregamento ≤ 600 KB, imagens fora da primeira tela em `lazy`, até 60 palavras por serviço | AC-048, AC-060, NFR-003, NFR-005, NFR-006 |
| Verificações sobre `dist` | HTML válido, links, URLs antigas, `app-ads.txt`, textos legais, tamanhos de imagem, termos de controle | AC-021, AC-036 a AC-041, AC-054 |
| Navegador (automático, fora do repositório por ora: Chrome headless e `axe-core` em `/visual-qa`) | axe nos modelos; ausência de requisições a terceiros e de cookies; sem JS | AC-017, AC-047, AC-049 |
| Desempenho | Lighthouse (móvel) por modelo | AC-048 |
| Manual com evidência | Teclado, zoom 200 %, leitura por pessoa não técnica, ensaio de reversão, `/visual-qa` | AC-022, AC-046 a AC-051, AC-058 |
| Pós-publicação | Fumaça nos domínios reais | AC-035 a AC-039, AC-055 |

Cada critério de aceitação (AC-001 a AC-059) é mapeado a teste ou verificação manual no plano de implementação.

## 9. Riscos e questões em aberto
| # | Risco | Efeito | Mitigação |
|---|---|---|---|
| A1 | Três idiomas em três semanas, com revisão do proprietário | Pode atrasar tudo | Plano com tradução em paralelo, `draft` bloqueia só a publicação; congelar o texto cedo |
| A2 | Símbolos obrigatórios (criados por mim, aprovados por você) | Bloqueia as páginas visuais | Duas propostas por marca até 2026-12-22 e escolha até 2026-12-24; o tema funciona com o logotipo ainda em rascunho |
| A3 | Emissão do certificado do domínio novo | Atrasa a troca nas lojas | Criar o DNS de `games` como primeira etapa, com folga de 24 h |
| A4 | Troca da origem do Pages de `marcic-site` | Pode derrubar o endereço atual | Ensaiar no Games; tag de reversão; janela combinada; só depois do Games verificado |
| A5 | Astro 7 não testado neste projeto | Atraso no esqueleto | Primeiro incremento é um esqueleto; contingência Eleventy (ADR-0002) |
| A6 | Sem HSTS nem cabeçalhos | Risco baixo (sem login nem dados) | `meta` CSP; aceitar no portão |
| A7 | Agendamento desligado após 60 dias | Verificação semanal para em silêncio | Lembrete trimestral, atividade periódica, monitor opcional (ADR-0007) |
| A8 | Imagens no GitHub contrariam a restrição literal | Decisão do proprietário | Derivados com teto (ADR-0004), ou mover o DNS (opção B) |
| A9 | AdMob e o domínio do desenvolvedor | Anúncios sem `app-ads.txt` válido | Arquivo igual nos dois domínios; confirmar a regra na documentação oficial; você troca os endereços só depois da verificação |
| A10 | Trocas nas lojas e no AdMob são humanas e dependem de aprovação das lojas | Pode passar de 2027-01-06 | Começar assim que `games` estiver verificado; manter os stubs mesmo assim |
| A11 | Domínio vence em 2027-10-09; sem DMARC | Perda do site e do e-mail; falsificação | Fora do escopo; ativar renovação automática e tratar DMARC à parte |
| A12 | Repositório público | Segredos ou dados pessoais expostos | Regras de conteúdo; chave de implantação só como segredo de Actions |

**Decisões que dependem do proprietário neste portão:**
1. **Imagens (ADR-0004):** aceitar derivados leves no repositório (recomendado) ou exigir armazenamento externo (exige mover a zona de DNS)?
2. **Sem cabeçalhos de segurança:** aceitar `meta` CSP e ausência de HSTS?
3. **Monitor externo gratuito** para as URLs críticas (ADR-0007): quer?
4. **Troca da origem do Pages de `marcic-site` e criação do repositório `marcic-games-site`:** aprovadas como previsão do plano (cada ação real ainda pedirá aprovação específica na hora).
5. **Visual:** tema escuro fica fora do lançamento (ver direção visual).
