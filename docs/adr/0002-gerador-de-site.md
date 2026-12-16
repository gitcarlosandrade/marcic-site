# ADR-0002: Gerador de site estático (Astro)

- Status: **Accepted** (2026-12-16)
- Date: 2026-12-16
- Drivers: NFR-004 a NFR-006 (desempenho, sem JavaScript obrigatório), NFR-011 (paridade de idiomas), NFR-012 (componentes e tokens compartilhados, novo jogo com ≤ 2 arquivos), NFR-017 (verificações), FR-044; dependências com versão fixada e arquivo de bloqueio; prazo curto.

## Context
São 2 sites × 3 idiomas × cerca de 5 páginas, com cabeçalho, rodapé, seletor de idioma e metadados repetidos. Escrever HTML à mão deixaria as repetições divergirem (foi o defeito da auditoria #7) e não impõe paridade de traduções. O site continua estático, sem banco de dados e sem JavaScript obrigatório. O projeto é mantido por uma pessoa; o jogo usa Flutter/Dart, então o ferramental JavaScript é novo para este projeto.

## Options considered
| Option | Pros | Cons | Cost | Lock-in / exit cost |
|---|---|---|---|---|
| HTML escrito à mão | Zero dependências, zero build | 30+ páginas com cabeçalho/rodapé copiados; paridade de idiomas e metadados só por disciplina; difícil cumprir NFR-012 | R$ 0 | Nenhum |
| Eleventy 3.1.8 (MIT, Node ≥ 18) | Pequeno e simples; modelos e i18n por dados; poucas dependências | Sem validação de esquema do conteúdo e sem pipeline de imagem embutidos (exige plugins); componentes são modelos de texto | R$ 0 | Baixo |
| **Astro 7.5.2 (MIT, Node ≥ 22.23.4)** | Zero JS no cliente por padrão; componentes com tipos; coleções de conteúdo com esquema (falta de tradução quebra o build); roteamento de idiomas; monorepo por workspaces; imagens com `sharp` | Mais dependências que o Eleventy; versão principal recente (não testada neste projeto); exige Node moderno | R$ 0 | Baixo: a saída é HTML/CSS estático; componentes migram para modelos |

Versões e licenças consultadas no npm em 2026-12-16 (`astro` 7.5.2 MIT, `@astrojs/sitemap` 3.7.8 MIT, `sharp` 0.35.6 Apache-2.0, `@11ty/eleventy` 3.1.8).

## Decision
**Astro**, em modo estático, com TypeScript estrito, coleções de conteúdo validadas por esquema e **nenhuma ilha de JavaScript** (os únicos scripts do cliente são `/assets/lang.js`, a sugestão de idioma, e `/assets/compat.js`, o redirecionamento das páginas de compatibilidade, cada um ≤ 1 KB e em arquivo próprio por causa da CSP; `build.inlineStylesheets: 'never'`). Dependências com versão exata, `package-lock.json` versionado, `npm ci` na integração contínua, `npm audit` como verificação.

Fatores decisivos: o esquema de conteúdo transforma NFR-011 e NFR-012 em erro de build (não em disciplina), e os componentes compartilhados cumprem o "código comum" do brief de marca.

O `sharp` não é usado para processar as capturas da loja no build (ver ADR-0004); fica disponível para os logotipos e a imagem de compartilhamento.

## Consequences
- Positivo: um lugar para cada cabeçalho, rodapé, seletor e conjunto de metadados; erros de tradução e de esquema aparecem no build.
- Negativo: Node e npm passam a ser parte do fluxo; cadeia de dependências maior (mitigada por versões fixas, lockfile, `npm audit` e `permissions` mínimas nas ações); a primeira entrega depende de o esqueleto funcionar com Astro 7.
- Condição de validação: o primeiro incremento do plano é um esqueleto mínimo (2 sites, 3 idiomas, build, verificações). Se ele falhar, o plano de contingência é o Eleventy, sem mudar o conteúdo nem a estrutura de URLs.
- Rever se: o build ficar instável por mudança de versão principal, ou se um requisito exigir JavaScript no cliente.
