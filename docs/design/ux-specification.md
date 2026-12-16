# Especificação de UX: Sites da Marcic Tech e da Marcic Games

- Status: **Rascunho — aguardando aprovação** (2026-12-16)
- Especificação: [docs/requirements/sites-marcic.md](../requirements/sites-marcic.md) · Brief de marca: [brand-brief.md](brand-brief.md)
- Este documento define estrutura, jornadas, estados, comportamento responsivo e orçamentos. **A aparência (cor, tipografia, formas) é definida na direção visual**, que vem depois da arquitetura.

## 1. Arquitetura de informação

### 1.1 Marcic Tech (`marcic.tech`) — uma página com seções, mais páginas de apoio
| Nível | Item | Conteúdo |
|---|---|---|
| Página inicial `/` | **Serviços** | 4 serviços em linguagem simples |
| | **Produtos** | Marcic Games e PicoOrb, com link para `games.marcic.tech` |
| | **Quem somos** | Curto e factual |
| | **Contato** | E-mail visível + link |
| Apoio | Privacidade do site | Nota curta (FR-027) |
| Compatibilidade (só leva ao novo endereço) | `/picoorb/`, `/picoorb/privacy/`, `/picoorb/support/`, e `/app-ads.txt` (conteúdo mantido) | Ver FR-060 a FR-068 |
| Sistema | 404 | Texto simples e link para a página inicial |

Navegação principal (no máximo 4 itens + seletor de idioma): **Serviços · Produtos · Quem somos · Contato**. Cada item leva à seção da página inicial. Tarefa mais frequente esperada: ler o que a empresa faz e entrar em contato.

### 1.2 Marcic Games (`games.marcic.tech`)
| Nível | Item | Conteúdo |
|---|---|---|
| Página inicial `/` | Estúdio, lista de jogos, contato | FR-040, FR-045 |
| Página do jogo `/picoorb/` | Descrição, selos das lojas, capturas, links de privacidade e suporte | FR-041 a FR-043 |
| Legais do jogo | `/picoorb/privacy/` e `/picoorb/support/` (três idiomas, âncoras `#pt/#en/#es`) | FR-047 |
| Modelo de jogo | Mesma estrutura para novos jogos | FR-044 |
| Sistema | 404 | |

Navegação principal: **Jogos · O estúdio · Contato** + seletor de idioma. Rodapé: PicoOrb → Privacidade e Suporte (em `games.marcic.tech`), "um estúdio da Marcic Tech".

**Padrões:** navegação simples no topo, rodapé consistente, links sublinhados no texto, botões como ações. Sem menu "hambúrguer": quatro itens cabem em telas de 320 px quebrando em duas linhas, o que dispensa JavaScript.

## 2. Jornadas
| Jornada | Entrada | Intenção | Ações | Retorno esperado | Sucesso | Falha | Recuperação |
|---|---|---|---|---|---|---|---|
| J1 Contratante (Tech) | Busca ou link direto em `marcic.tech` | Entender o que a empresa faz e se pode ajudar | Lê a abertura, vê os 4 serviços, clica em "Fale com a gente" | O e-mail do programa do visitante abre com assunto sugerido; o endereço também está escrito | A pessoa escreve para `carlos@marcic.tech` | Nenhum programa de e-mail configurado | O endereço escrito pode ser copiado e usado em qualquer lugar |
| J2 Tech → Games | Seção Produtos | Conhecer a Marcic Games | Clica em "Marcic Games" | Abre `games.marcic.tech` | Chega ao PicoOrb em 1 clique adicional | Link externo falha | Voltar ao site anterior; o endereço também aparece em texto |
| J3 Jogador (Games) | Link das redes ou da loja | Conhecer o PicoOrb e baixar | Lê, vê capturas, clica no selo da loja | Selo "Em breve" antes do lançamento; após, abre a loja | Chega à ficha na loja | Selo ainda "Em breve" | Mensagem clara de quando sai (2027-01-08) e o contato |
| J4 Suporte/legal | Link dentro do app ou da loja (endereço antigo em `marcic.tech` ou novo em `games.marcic.tech`) | Ler a política ou pedir suporte | Abre a página (se for o endereço antigo, é levado ao novo), escolhe o idioma, lê, escreve o e-mail | A seção do idioma já abre no início (âncora) | Resolve a dúvida | Âncora não leva à seção | Seletor de idiomas na página e retorno ao seletor (FR-065) |
| J5 Revisor de loja/AdMob | Endereço registrado na ficha | Verificar política, suporte e `app-ads.txt` | Abre cada URL | 200 e conteúdo correto | Aprovação | 404 ou conteúdo errado | Verificação automática bloqueia publicações que quebrem (NFR-009) |

## 3. Matriz de telas e estados
Os sites são estáticos: não há carregamento de dados, sessão ou permissão. Os estados relevantes são outros.

| Tela | Carregando | Vazio | Parcial | Erro de rede | Sem JS | Idioma sem tradução | Imagem falha | Sucesso |
|---|---|---|---|---|---|---|---|---|
| Tech: início | Conteúdo no primeiro HTML (sem esqueleto) | N/A | N/A | Página do navegador (offline) | Tudo funciona | Mostra pt-BR com `lang` correto | Texto alternativo e espaço reservado (sem deslocamento) | Contato claro |
| Games: início | Idem | Lista com 1 jogo é válida | N/A | Idem | Tudo funciona | Idem | Idem | Jogo acessível em 1 clique |
| Games: jogo | Idem | Sem capturas: página completa | Selos "Em breve" | Idem | Tudo funciona | Idem | Capturas ausentes não deixam buracos | Selos viram links ao lançar |
| Política/suporte | Idem | N/A | Âncora inexistente → topo da página; URL antiga sem JS → página de destino com link visível | Idem | Tudo funciona (âncoras são HTML) | N/A (3 idiomas) | N/A | Seção certa visível |
| 404 | Idem | N/A | N/A | N/A | Funciona | Uma só página com os três idiomas (o GitHub Pages serve um `404.html` por site) | N/A | Link para início |

## 4. Feedback de interação
- **Troca de idioma:** a página recarrega no novo idioma; o seletor mostra o atual; o foco do teclado vai para o início do conteúdo.
- **E-mail:** ao clicar no link, o sistema abre o programa de e-mail; se não abrir, o endereço escrito resolve o caso (FR-011). Cópia por botão é opcional (Could).
- **Links externos (lojas, `games.marcic.tech`):** o texto diz para onde vai; abrem na mesma aba, sem surpresas.
- **Selo "Em breve":** parece desativado, mas é texto, com data de lançamento; nunca um botão que não faz nada.
- **Hover, foco, ativo:** todo link e botão tem os três estados visíveis; foco com contorno ≥ 2 px e ≥ 3:1.

## 5. Formulários
Não há formulários neste lançamento (contato por e-mail). Se um formulário for adicionado depois, exigirá: rótulos visíveis, mensagens de erro associadas, proteção contra envio duplicado e uma nova revisão de privacidade (a política do site precisaria cobrir os dados enviados).

## 6. Comportamento responsivo
| Classe | Largura | Navegação | Conteúdo | Alvos |
|---|---|---|---|---|
| Celular pequeno | 320–479 | Itens quebram em 2 linhas; seletor de idioma ao lado ou abaixo | Coluna única; serviços empilhados | ≥ 44 px nas ações principais; ≥ 24 px nos links de texto |
| Celular grande | 480–767 | Uma linha se couber | Coluna única | Idem |
| Tablet | 768–1023 | Linha única | Serviços em 2 colunas; capturas lado a lado | Idem |
| Desktop | 1024–1439 | Linha única | Até 3 colunas só quando o conteúdo permite; medida de leitura limitada | Idem |
| Telas largas | ≥ 1440 | Idem | Contêiner centralizado com largura máxima; fundo e composição ocupam a tela sem parecer vazios | Idem |

Regras: sem rolagem horizontal de 320 a 1920 px; nenhuma função só com "hover"; zoom de 200% e reflow a 320 px sem perda; imagens com proporção reservada.

## 7. Requisitos de acessibilidade (WCAG 2.2 AA, específicos)
- Estrutura: um `<h1>` por página (nas páginas legais, um por seção de idioma é aceito se documentado); ordem de títulos sem saltos; marcos `header`, `nav`, `main`, `footer`.
- Idioma: `lang` no documento e em cada trecho em outro idioma; seletor com `lang` e `hreflang` em cada opção.
- Teclado: "pular para o conteúdo" como primeiro foco; ordem lógica; nenhuma armadilha de foco; troca de idioma move o foco para o conteúdo.
- Contraste medido (não estimado) em ambos os temas, se houver tema escuro; laranja da Tech apenas em botões e detalhes, nunca como texto sobre fundo claro.
- Alvos de toque ≥ 24×24 px (WCAG 2.5.8); ações principais ≥ 44 px.
- Imagens com texto alternativo útil; decorativas com alternativa vazia. Texto não faz parte de imagem.
- Movimento: nenhuma animação sob `prefers-reduced-motion`; sem auto-reprodução com som.
- Selos de loja: nome acessível "Baixar na App Store" e "Disponível no Google Play" (ou equivalente); estado "Em breve" anunciado como texto.

## 8. Orçamentos de desempenho
| Métrica | Alvo | Origem |
|---|---|---|
| LCP | ≤ 2,5 s (celular, 4G lenta) | NFR-004 |
| CLS | ≤ 0,1 | NFR-004 |
| INP | ≤ 200 ms | NFR-004 |
| Primeiro carregamento | ≤ 600 KB; HTML+CSS+JS ≤ 100 KB comprimidos | NFR-005 |
| Imagem individual | ≤ 200 KB, dimensões declaradas | NFR-005 |
| JS | Opcional, ≤ 20 KB comprimidos | NFR-006 |
| Requisições de terceiros | 0 | NFR-007 |

## 9. Critérios de aceitação de UX
| ID | Cobre | Dado / Quando / Então |
|---|---|---|
| AC-UX-001 | Navegação | Dado qualquer página / Quando conto os itens de navegação / Então há no máximo 4 itens além do seletor de idioma, todos operáveis por teclado. |
| AC-UX-002 | J1 | Dado um visitante sem formação técnica / Quando chega à Tech / Então encontra o contato em até 2 ações (rolar ou clicar) a partir de qualquer ponto. |
| AC-UX-003 | J2 | Dado a seção Produtos / Quando clico em Marcic Games / Então abre `games.marcic.tech`; e dali o PicoOrb está a 1 clique. |
| AC-UX-004 | J3 | Dado o jogo "em breve" / Quando vejo os selos / Então leio "Em breve" e a data 2027-01-08, e nenhum selo parece um botão ativo. |
| AC-UX-005 | J4 | Dado um link do app com `#es` / Quando abro / Então a seção em espanhol aparece no início da janela, e posso voltar ao seletor de idiomas sem rolar até o topo. |
| AC-UX-006 | Responsivo | Dado larguras 320, 360, 390, 768, 1280 e 1920 / Quando navego todas as páginas / Então não há rolagem horizontal, texto cortado ou controle cortado. |
| AC-UX-007 | Estados | Dado uma imagem que falha / Quando a página carrega / Então o texto alternativo aparece e nada se desloca. |
| AC-UX-008 | Idioma | Dado a troca para English / Quando a página recarrega / Então o foco está no início do conteúdo e o seletor mostra English. |
| AC-UX-009 | Acessibilidade | Dado cada modelo de página / Quando meço contraste e percorro o teclado / Então atende NFR-001 e NFR-002. |
| AC-UX-010 | Sem JS | Dado JavaScript desativado / Quando uso as duas jornadas principais (J1 e J3) / Então funcionam completas. |
| AC-UX-011 | Desempenho | Dado Lighthouse móvel / Quando mede cada modelo / Então cumpre a tabela do §8. |

## 10. Premissas e perguntas abertas
- **Premissa:** uma única página inicial na Tech (com seções) basta para o lançamento; se o texto de serviços ficar longo, cada serviço pode ganhar uma página própria depois, sem mudar as URLs.
- **Premissa:** o tema escuro é opcional (a decisão está na especificação §11, pergunta 5).
- **Pergunta:** o "Quem somos" terá foto do proprietário? (Impacta imagens, privacidade e a sensação "humana e acolhedora" do brief.)
- **Pergunta:** a Games usa o fundo claro vibrante (referências ustwo/Supercell) ou um fundo colorido de marca? Decisão da direção visual.
- **Pergunta:** a nota de privacidade do site vai no rodapé ou numa página própria? Decisão de arquitetura da informação, baixo impacto.
