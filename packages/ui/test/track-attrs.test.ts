import { test } from "node:test";
import assert from "node:assert/strict";
import { trackAttrs } from "../src/lib/track-attrs.ts";
import { eventFromElement } from "../src/analytics/track.js";

test("monta os atributos data-track-* e ignora parâmetros indefinidos", () => {
  assert.deepEqual(trackAttrs("store_click", { store: "ios", placement: undefined }), { "data-track": "store_click", "data-track-store": "ios" });
  assert.deepEqual(trackAttrs("download_page_view"), { "data-track": "download_page_view" });
});

test("ida e volta: os atributos montados viram o mesmo evento no navegador", () => {
  const attrs = trackAttrs("store_click", { store: "android", placement: "hero" });
  const dataset = Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k.replace("data-", "").replace(/-(\w)/g, (_, c: string) => c.toUpperCase()), v]));
  assert.deepEqual(eventFromElement({ dataset }), { name: "store_click", params: { store: "android", placement: "hero" } });
});
