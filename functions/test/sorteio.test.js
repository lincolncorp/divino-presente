const test = require("node:test");
const assert = require("node:assert");
const crypto = require("crypto");
const { sortear } = require("../lib/sorteio");
const { cifrar, decifrar, token, hash } = require("../lib/cripto");

test("ninguém tira a si mesmo e todos são tirados uma vez", () => {
  for (let n = 3; n <= 40; n++) {
    const ids = Array.from({ length: n }, (_, i) => "p" + i);
    for (let rep = 0; rep < 50; rep++) {
      const pares = sortear(ids);
      assert.strictEqual(Object.keys(pares).length, n);
      const tirados = new Set(Object.values(pares));
      assert.strictEqual(tirados.size, n);
      for (const [a, b] of Object.entries(pares)) assert.notStrictEqual(a, b);
    }
  }
});

test("forma um ciclo único (sem pares fechados)", () => {
  const ids = ["a", "b", "c", "d", "e", "f"];
  const pares = sortear(ids);
  let atual = "a", passos = 0;
  do { atual = pares[atual]; passos++; } while (atual !== "a");
  assert.strictEqual(passos, ids.length);
});

test("recusa menos de 3", () => {
  assert.throws(() => sortear(["a", "b"]));
});

test("distribuição razoável", () => {
  const ids = ["a", "b", "c", "d"];
  const cont = {};
  for (let i = 0; i < 6000; i++) {
    const k = sortear(ids).a;
    cont[k] = (cont[k] || 0) + 1;
  }
  for (const k of ["b", "c", "d"]) assert.ok(cont[k] > 1700 && cont[k] < 2300, JSON.stringify(cont));
});

test("criptografia ida e volta, e chave errada falha", () => {
  const k = crypto.randomBytes(32).toString("base64");
  const k2 = crypto.randomBytes(32).toString("base64");
  const c = cifrar("Vó Maria 💛", k);
  assert.notStrictEqual(c, cifrar("Vó Maria 💛", k));
  assert.strictEqual(decifrar(c, k), "Vó Maria 💛");
  assert.throws(() => decifrar(c, k2));
  const t = token();
  assert.ok(t.length >= 20);
  assert.strictEqual(hash(t), hash(t));
});
