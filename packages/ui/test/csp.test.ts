import { test } from "node:test";
import assert from "node:assert/strict";
import { buildCsp, GOOGLE_CONNECT_HOSTS, GOOGLE_IMG_HOSTS, GOOGLE_SCRIPT_HOSTS } from "../src/lib/csp.ts";
import { measurementIdFor } from "../src/lib/measurement.ts";

const TODAY = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'";

test("sem medição, a CSP é idêntica à de antes: só o próprio domínio (AC-084)", () => {
  assert.equal(buildCsp({ measurement: false }), TODAY);
});

test("com medição, soma só as origens do ADR-0010 e repõe 'self' no connect-src (AC-084)", () => {
  const csp = buildCsp({ measurement: true });
  const dir = Object.fromEntries(csp.split("; ").map((d) => [d.split(" ")[0], d.split(" ").slice(1)]));
  assert.deepEqual(dir["script-src"], ["'self'", ...GOOGLE_SCRIPT_HOSTS]);
  assert.deepEqual(dir["img-src"], ["'self'", ...GOOGLE_IMG_HOSTS]);
  assert.deepEqual(dir["connect-src"], ["'self'", ...GOOGLE_CONNECT_HOSTS]);
  assert.deepEqual(dir["style-src"], ["'self'"]);
  assert.deepEqual(dir["default-src"], ["'self'"]);
  assert.deepEqual(dir["base-uri"], ["'none'"]);
  assert.deepEqual(dir["form-action"], ["'none'"]);
});

test("nunca unsafe-*, curinga nem data: em script, e nada de *.google.com", () => {
  for (const measurement of [false, true]) {
    const csp = buildCsp({ measurement });
    assert.ok(!/unsafe-|\sdata:|\s\*(\s|;|$)/.test(csp), csp);
    assert.ok(!/google\.com/.test(csp), csp);
  }
});

test("com medição e leadEndpoint, adiciona origem de captação ao connect-src e form-action", () => {
  const csp = buildCsp({ measurement: true, leadOrigin: "https://leads.example.test" });
  const dir = Object.fromEntries(csp.split("; ").map((d) => [d.split(" ")[0], d.split(" ").slice(1)]));
  assert.deepEqual(dir["connect-src"], ["'self'", ...GOOGLE_CONNECT_HOSTS, "https://leads.example.test"]);
  assert.deepEqual(dir["form-action"], ["https://leads.example.test"]);
});

test("o identificador vem da propriedade do modo; vazio desliga; formato inválido derruba o build (AC-091)", () => {
  const cfg = { evaluation: "G-EVAL123456", production: "G-PROD123456" };
  assert.equal(measurementIdFor(cfg, "evaluation"), "G-EVAL123456");
  assert.equal(measurementIdFor(cfg, "production"), "G-PROD123456");
  assert.equal(measurementIdFor({ evaluation: "", production: "G-PROD123456" }, "evaluation"), undefined);
  assert.equal(measurementIdFor({ evaluation: "", production: "" }, "production"), undefined);
  assert.throws(() => measurementIdFor({ evaluation: "UA-1234", production: "" }, "evaluation"), /não é um identificador/);
  assert.throws(() => measurementIdFor({ evaluation: "g-eval123456", production: "" }, "evaluation"), /não é um identificador/);
});
