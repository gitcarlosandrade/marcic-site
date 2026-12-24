// Verificação do que está no ar (T-22): rotas, app-ads.txt, 404 e HTTP→HTTPS, nos dois domínios.
// Só lê, nunca escreve. Falha com a lista do que divergiu.
export const SITES = {
  tech: {
    host: "marcic.tech",
    pages: [
      ["/", 200], ["/picoorb/", 200], ["/picoorb/privacy/", 200], ["/picoorb/support/", 200],
    ],
  },
  games: {
    host: "games.marcic.tech",
    pages: [
      ["/", 200], ["/en/", 200], ["/es/", 200],
      ["/picoorb/", 200], ["/en/picoorb/", 200], ["/es/picoorb/", 200],
      ["/picoorb/privacy/", 200], ["/picoorb/support/", 200],
      ["/lanternas/privacy/", 200], ["/lanternas/support/", 200],
    ],
  },
};

/** Lista de verificações de um site, como dados (testável sem rede). */
export function plan(site) {
  const s = SITES[site];
  if (!s) throw new Error(`site desconhecido: ${site}`);
  return [
    ...s.pages.map(([path, status]) => ({ kind: "page", url: `https://${s.host}${path}`, status })),
    { kind: "page", url: `https://${s.host}/rota-que-nao-existe-smoke`, status: 404 },
    { kind: "app-ads", url: `https://${s.host}/app-ads.txt` },
    { kind: "http-redirect", url: `http://${s.host}/`, to: `https://${s.host}/` },
  ];
}

export async function run(checks, expectedAppAds, fetchImpl = fetch) {
  const failures = [];
  for (const c of checks) {
    try {
      if (c.kind === "http-redirect") {
        const r = await fetchImpl(c.url, { redirect: "manual" });
        const loc = r.headers.get("location") ?? "";
        if (![301, 302, 307, 308].includes(r.status) || !loc.startsWith(c.to)) failures.push(`${c.url}: esperado redirecionar para ${c.to}, veio ${r.status} ${loc}`);
      } else if (c.kind === "app-ads") {
        const r = await fetchImpl(c.url);
        const body = (await r.text()).replace(/\r\n/g, "\n");
        if (r.status !== 200) failures.push(`${c.url}: status ${r.status}`);
        else if (body !== expectedAppAds.replace(/\r\n/g, "\n")) failures.push(`${c.url}: conteúdo diferente do shared/app-ads.txt`);
      } else {
        const r = await fetchImpl(c.url);
        if (r.status !== c.status) failures.push(`${c.url}: esperado ${c.status}, veio ${r.status}`);
      }
    } catch (e) {
      failures.push(`${c.url}: ${e instanceof Error ? e.message : e}`);
    }
  }
  return failures;
}
