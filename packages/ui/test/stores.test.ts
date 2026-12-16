import { test } from "node:test";
import assert from "node:assert/strict";
import { formatLaunchDate, isAllowedStoreUrl, parseGameData, storeLinks } from "../src/lib/stores.ts";
import { storeForDevice } from "../src/lib/device.js";

const ios = "https://apps.apple.com/br/app/picoorb/id123456789";
const android = "https://play.google.com/store/apps/details?id=tech.marcic.picoorb";

test("só aceita as lojas oficiais, em HTTPS e sem credenciais (AC-078)", () => {
  assert.equal(isAllowedStoreUrl("ios", ios), true);
  assert.equal(isAllowedStoreUrl("android", android), true);
  assert.equal(isAllowedStoreUrl("ios", android), false);
  assert.equal(isAllowedStoreUrl("ios", "http://apps.apple.com/x"), false);
  assert.equal(isAllowedStoreUrl("ios", "https://apps.apple.com.evil.example/x"), false);
  assert.equal(isAllowedStoreUrl("android", "https://user:pw@play.google.com/x"), false);
  assert.equal(isAllowedStoreUrl("android", "javascript:alert(1)"), false);
  assert.equal(isAllowedStoreUrl("android", "não é url"), false);
});

test("em breve: sem endereços e sem links", () => {
  const data = parseGameData({ state: "coming-soon", launchDate: "2027-01-08", stores: {} });
  assert.deepEqual(storeLinks(data).map((l) => l.href), [undefined, undefined]);
});

test("em breve com endereços preenchidos continua sem links (nada aparece antes da hora)", () => {
  const data = parseGameData({ state: "coming-soon", launchDate: "2027-01-08", stores: { ios, android } });
  assert.deepEqual(storeLinks(data).map((l) => l.href), [undefined, undefined]);
});

test("disponível exige as duas lojas e então liga os links", () => {
  assert.throws(() => parseGameData({ state: "available", launchDate: "2027-01-08", stores: { ios } }), /duas lojas/);
  const data = parseGameData({ state: "available", launchDate: "2027-01-08", stores: { ios, android } });
  assert.deepEqual(storeLinks(data), [{ id: "ios", href: ios }, { id: "android", href: android }]);
});

test("recusa dados malformados", () => {
  assert.throws(() => parseGameData(null), /objeto/);
  assert.throws(() => parseGameData({ state: "soon", launchDate: "2027-01-08" }), /state/);
  assert.throws(() => parseGameData({ state: "coming-soon", launchDate: "08/01/2027" }), /launchDate/);
  assert.throws(() => parseGameData({ state: "coming-soon", launchDate: "2027-13-45" }), /launchDate/);
  assert.throws(() => parseGameData({ state: "coming-soon", launchDate: "2027-01-08", stores: { windows: "x" } }), /desconhecida/);
  assert.throws(() => parseGameData({ state: "coming-soon", launchDate: "2027-01-08", stores: { ios: "https://evil.example/" } }), /ios/);
});

test("vídeo: só arquivos do próprio site, em /video/ (AC-081)", () => {
  const base = { state: "coming-soon", launchDate: "2027-01-08", stores: {} };
  const ok = parseGameData({ ...base, video: { mp4: "/video/picoorb.mp4", poster: "/video/picoorb.webp", width: 720, height: 1280 } });
  assert.equal(ok.video?.mp4, "/video/picoorb.mp4");
  assert.equal(parseGameData(base).video, undefined);
  assert.throws(() => parseGameData({ ...base, video: { mp4: "https://cdn.example/x.mp4", poster: "/video/p.webp", width: 1, height: 1 } }), /video\.mp4/);
  assert.throws(() => parseGameData({ ...base, video: { mp4: "/video/../x.mp4", poster: "/video/p.webp", width: 1, height: 1 } }), /video\.mp4/);
  assert.throws(() => parseGameData({ ...base, video: { mp4: "/video/a.mp4", poster: "/video/p.webp", width: 0, height: 1 } }), /width/);
});

test("data de lançamento por extenso, nos três idiomas", () => {
  assert.equal(formatLaunchDate("2027-01-08", "pt-BR"), "8 de janeiro de 2027");
  assert.equal(formatLaunchDate("2027-01-08", "en"), "January 8, 2027");
  assert.equal(formatLaunchDate("2027-01-08", "es"), "8 de enero de 2027");
});

test("destaque da loja pelo aparelho", () => {
  assert.equal(storeForDevice("Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/120"), "android");
  assert.equal(storeForDevice("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"), "ios");
  assert.equal(storeForDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 5), "ios");
  assert.equal(storeForDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 0), null);
  assert.equal(storeForDevice("Mozilla/5.0 (Windows NT 10.0; Win64; x64)"), null);
  assert.equal(storeForDevice(undefined), null);
});
