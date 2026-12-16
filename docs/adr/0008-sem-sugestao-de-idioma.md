# ADR-0008: Sem sugestão automática de idioma

- Status: **Accepted** (2026-12-16)
- Date: 2026-12-16
- Drivers: instrução do proprietário em 2026-12-16 ("pode remover o aviso de cookies"), FR-005 (revisão 4), NFR-006, NFR-007
- Substitui: a decisão 6 do [ADR-0005](0005-idiomas-e-urls.md) (sugestão automática por `navigator.language`). O resto do ADR-0005 segue valendo.

## Context
O ADR-0005 previa uma faixa fixa no rodapé da tela ("Ver em English?") para visitantes com navegador em inglês ou espanhol, mais uma escolha guardada em `localStorage`. Nas telas de avaliação a faixa se parecia com um aviso de cookies, que o site não tem nem precisa ter (NFR-007: 0 cookies). O proprietário pediu para retirá-la.

## Options considered
| Option | Pros | Cons |
|---|---|---|
| Manter a faixa, só mudar o visual | Mantém a ajuda ao visitante estrangeiro | Continua parecendo um aviso de cookies; um script a mais |
| **Retirar a sugestão** | Sem aviso, sem script de idioma, sem nada gravado; menos código | O visitante estrangeiro depende do seletor de idioma (sempre visível) |
| Redirecionar pelo idioma do navegador | Zero clique | Pior para SEO e para robôs; proibido pelo ADR-0005; surpreende o visitante |

## Decision
Retirar. O idioma é o da URL; o seletor de idioma permanece visível em todas as páginas (exceto nas legais, que têm as âncoras `#pt`, `#en` e `#es`). Nunca há redirecionamento por idioma do navegador. O site deixa de gravar idioma no navegador; a única chave de `localStorage` que sobra é a da pausa de animações, e só depois do clique.

## Consequences
- Sai código: `LanguageSuggestion`, `lang.js`, `suggest.js`, 3 textos de interface e os testes de `suggestFor` (um aviso a menos sobre o qual manter paridade de idiomas).
- AC-006 e AC-007 passam a verificar a ausência do aviso e de qualquer gravação de idioma.
- Rever se: o tráfego estrangeiro mostrar que o visitante não acha o seletor.
