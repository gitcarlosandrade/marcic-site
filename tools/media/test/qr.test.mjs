import { test } from "node:test";
import assert from "node:assert/strict";
import { campaignUrl, qrSvg } from "../qr.mjs";

const cfg = { origin: "https://games.marcic.tech", path: "/picoorb/baixar/" };

test("a URL da campanha leva as três UTM e o destino certo (AC-079, AC-069)", () => {
  const u = new URL(campaignUrl({ source: "qr", medium: "video", campaign: "picoorb_video" }, cfg));
  assert.equal(u.origin + u.pathname, "https://games.marcic.tech/picoorb/baixar/");
  assert.equal(u.searchParams.get("utm_source"), "qr");
  assert.equal(u.searchParams.get("utm_medium"), "video");
  assert.equal(u.searchParams.get("utm_campaign"), "picoorb_video");
});

test("o SVG é XML válido, com zona de silêncio e sem script", () => {
  const svg = qrSvg("https://games.marcic.tech/picoorb/baixar/?utm_source=qr&utm_medium=site", "QR & teste <x>");
  assert.match(svg, /^<svg [^>]*viewBox="0 0 (\d+) \1"/);
  assert.ok(!svg.includes("&utm"), "o & da URL no título precisa estar escapado");
  assert.ok(svg.includes("&amp;"));
  assert.ok(!/<script|onload|href=/i.test(svg));
  assert.match(svg, /<rect width="\d+" height="\d+" fill="#ffffff"\/>/);
});
