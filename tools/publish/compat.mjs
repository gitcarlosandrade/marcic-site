// Páginas de compatibilidade das URLs antigas de /picoorb/* em marcic.tech (FR-060, FR-062, T-70).
// Cada página só leva ao endereço novo: com JavaScript, repassa a âncora de idioma (#pt, #en, #es); sem JavaScript,
// <noscript> faz a atualização por meta refresh e o link fica sempre visível. Não há texto do jogo aqui (FR-067).
export const COMPAT_JS = `// Leva ao endereço canônico desta página e repassa só a âncora de idioma.
(function () {
  var canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) return;
  var hash = /^#(pt|en|es)$/.test(location.hash) ? location.hash : "";
  location.replace(canonical.href + hash);
})();
`;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export function compatPage(to) {
  const url = esc(to);
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>PicoOrb — Marcic Games</title>
<link rel="canonical" href="${url}">
<link rel="stylesheet" href="/assets/site.css">
<noscript><meta http-equiv="refresh" content="0;url=${url}"></noscript>
</head>
<body>
<main id="main" class="wrap">
<p>Esta página mudou. <a href="${url}">Ir para a nova página</a>.</p>
<p lang="en">This page has moved. <a href="${url}">Go to the new page</a>.</p>
<p lang="es">Esta página se mudó. <a href="${url}">Ir a la nueva página</a>.</p>
</main>
<script src="/assets/compat.js"></script>
</body>
</html>
`;
}
