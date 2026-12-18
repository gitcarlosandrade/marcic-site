import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMeta, ogImageFor, OG_HEIGHT, OG_WIDTH } from "../src/seo/meta.ts";
import { breadcrumbs, faqPage, organization, serializeJsonLd, serviceJsonLd, videoGame, webSite } from "../src/seo/jsonld.ts";
import { robotsTxt } from "../src/seo/robots.ts";
import type { SiteConfig } from "../src/config.ts";

const site: SiteConfig = {
  id: "games", name: "Marcic Games", origin: "https://games.example.test", email: "contato@example.test",
  nav: [], preloadFonts: [], symbol: "a", noindex: false, copyrightYear: 2026, legalOwner: "Marcic Games",
};

test("Open Graph e Twitter Card completos, com locale e alternados (FR-085, AC-072)", () => {
  const image = ogImageFor("https://games.example.test", "picoorb", "pt-BR", "Cartão do PicoOrb");
  const tags = buildMeta({ siteName: "Marcic Games", lang: "pt-BR", title: "T", description: "D", url: "https://games.example.test/picoorb/", image });
  const get = (k: string) => tags.filter((t) => t.key === k).map((t) => t.content);
  assert.deepEqual(get("og:locale"), ["pt_BR"]);
  assert.deepEqual(get("og:locale:alternate"), ["en_US", "es_ES"]);
  assert.deepEqual(get("og:image"), ["https://games.example.test/img/og/picoorb-pt.jpg"]);
  assert.deepEqual([get("og:image:width"), get("og:image:height")], [[String(OG_WIDTH)], [String(OG_HEIGHT)]]);
  assert.deepEqual(get("twitter:card"), ["summary_large_image"]);
  assert.equal(get("og:url")[0], "https://games.example.test/picoorb/");
  assert.ok(get("og:image:alt")[0] && get("twitter:image:alt")[0], "a imagem tem texto alternativo");
  assert.ok(tags.filter((t) => t.key.startsWith("og:")).every((t) => t.attr === "property"));
  assert.ok(tags.filter((t) => t.key.startsWith("twitter:")).every((t) => t.attr === "name"));
});

test("a imagem de compartilhamento segue o idioma", () => {
  assert.equal(ogImageFor("https://x.test", "tech", "en", "a").url, "https://x.test/img/og/tech-en.jpg");
  assert.equal(ogImageFor("https://x.test", "tech", "es", "a").url, "https://x.test/img/og/tech-es.jpg");
});

test("Organization e WebSite só trazem o que o site mostra; sameAs só com perfis preenchidos (FR-086)", () => {
  const org = organization(site);
  assert.equal(org["@type"], "Organization");
  assert.equal(org["email"], "contato@example.test");
  assert.equal("sameAs" in org, false);
  const withSocial = organization({ ...site, social: [{ label: "x", url: "https://example.com/p" }, { label: "y", url: " " }] });
  assert.deepEqual(withSocial["sameAs"], ["https://example.com/p"]);
  assert.equal(webSite(site, "en")["inLanguage"], "en");
  const fullOrg = organization({ ...site, whatsapp: "5511999999999", foundingYear: "2014", areaServed: "Brasil" });
  assert.equal(fullOrg["telephone"], "+5511999999999");
  assert.equal(fullOrg["foundingDate"], "2014");
  assert.equal(fullOrg["areaServed"], "Brasil");
  const svc = serviceJsonLd({ name: "Sites", description: "d", url: "https://x/s/", serviceType: "Web Development", provider: site, areaServed: "Brasil" });
  assert.equal(svc["@type"], "Service");
  assert.equal(svc["serviceType"], "Web Development");
  assert.equal(svc["areaServed"], "Brasil");
});

test("VideoGame + MobileApplication: sem ofertas antes do lançamento, com as lojas depois (AC-073)", () => {
  const base = { name: "PicoOrb", description: "d", url: "https://games.example.test/picoorb/", image: "https://games.example.test/img/og/picoorb-pt.jpg", publisher: site, languages: ["pt-BR", "en", "es"] as ("pt-BR" | "en" | "es")[] };
  const soon = videoGame(base);
  assert.deepEqual(soon["@type"], ["VideoGame", "MobileApplication"]);
  assert.equal("offers" in soon, false);
  const live = videoGame({ ...base, stores: { ios: "https://apps.apple.com/x", android: "https://play.google.com/y" } });
  const offers = live["offers"] as { url: string; price: string }[];
  assert.deepEqual(offers.map((o) => o.url), ["https://apps.apple.com/x", "https://play.google.com/y"]);
  assert.ok(offers.every((o) => o.price === "0"));
});

test("nenhuma nota nem avaliação inventada em nenhum builder (AC-073)", () => {
  const all = [organization(site), webSite(site, "pt-BR"), breadcrumbs([{ name: "a", url: "https://x/" }]), faqPage([{ q: "q", a: "a" }]),
    videoGame({ name: "n", description: "d", url: "u", image: "i", publisher: site, languages: ["pt-BR"], stores: { ios: "i", android: "a" } })];
  for (const d of all) assert.ok(!/aggregateRating|review|ratingValue/i.test(JSON.stringify(d)));
});

test("BreadcrumbList numera a partir de 1 e FAQPage repete pergunta e resposta como estão", () => {
  const b = breadcrumbs([{ name: "Início", url: "https://x/" }, { name: "Jogo", url: "https://x/j/" }]);
  assert.deepEqual((b["itemListElement"] as { position: number }[]).map((i) => i.position), [1, 2]);
  const f = faqPage([{ q: "É grátis?", a: "Sim." }]);
  const entity = (f["mainEntity"] as { name: string; acceptedAnswer: { text: string } }[])[0]!;
  assert.deepEqual([entity.name, entity.acceptedAnswer.text], ["É grátis?", "Sim."]);
});

test("serializar escapa '<' para o texto não fechar o bloco </script>", () => {
  const s = serializeJsonLd({ a: "</script><b>" });
  assert.ok(!s.includes("</script>"));
  assert.deepEqual(JSON.parse(s), { a: "</script><b>" });
});

test("robots.txt: em avaliação libera tudo e não cita sitemap; em produção cita (AC-070)", () => {
  assert.equal(robotsTxt("evaluation", "https://x.test"), "User-agent: *\nAllow: /\n");
  assert.equal(robotsTxt("production", "https://x.test"), "User-agent: *\nAllow: /\n\nSitemap: https://x.test/sitemap-index.xml\n");
  assert.ok(!/Disallow: \/\s*$/m.test(robotsTxt("evaluation", "https://x.test")), "bloquear tudo esconderia o noindex");
});
