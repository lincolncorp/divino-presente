import assert from "node:assert/strict";
import { agregar, MINIMO } from "./agregar.mjs";
let n = 0; const t = (nome, f) => { f(); n++; console.log("✔", nome); };
const P = (o) => ({ desejos: "perfume, chocolate", faixa: "adulto", valor: "até R$ 50", ...o });

t("menos de 5 pessoas: nada aparece", () => {
  const r = agregar(Array.from({ length: MINIMO - 1 }, () => P()));
  assert.equal(r.pessoas, 0); assert.deepEqual(r.geral.itens, []); assert.deepEqual(r.grupos, []); assert.deepEqual(r.porValor, []);
});
t("5 pessoas pedindo perfume: aparece com 5", () => {
  const r = agregar(Array.from({ length: 5 }, () => P()));
  assert.equal(r.pessoas, 5);
  assert.deepEqual(r.geral.itens.find((x) => x.nome === "perfume"), { nome: "perfume", n: 5 });
  assert.deepEqual(r.geral.categorias.find((x) => x.nome === "Body splash Cuide-se Bem"), { nome: "Body splash Cuide-se Bem", n: 5 });
});
t("item de uma pessoa só nunca aparece", () => {
  const ps = Array.from({ length: 6 }, () => P()); ps[0] = P({ desejos: "perfume, chocolate, bicicleta azul do João" });
  const r = agregar(ps);
  assert.ok(!JSON.stringify(r).includes("joao")); assert.ok(!JSON.stringify(r).includes("bicicleta"));
});
t("conta uma vez por pessoa, mesmo repetido na lista", () => {
  const r = agregar(Array.from({ length: 5 }, () => P({ desejos: "chocolate, chocolate\nchocolate" })));
  assert.deepEqual(r.geral.itens.find((x) => x.nome === "chocolate"), { nome: "chocolate", n: 5 });
});
t("recorte por idade só com 5 ou mais", () => {
  const ps = [...Array.from({ length: 5 }, () => P()), ...Array.from({ length: 3 }, () => P({ faixa: "60mais" }))];
  const r = agregar(ps);
  assert.equal(r.grupos.length, 1); assert.equal(r.grupos[0].faixa, "adulto"); assert.equal(r.grupos[0].pessoas, 5);
});
t("tamanhos e números saem do item", () => {
  const r = agregar(Array.from({ length: 5 }, () => P({ desejos: "tênis tamanho 40" })));
  assert.deepEqual(r.geral.itens[0], { nome: "tenis", n: 5 });
});
t("faixa de valor", () => {
  const r = agregar(Array.from({ length: 5 }, () => P({ valor: "R$ 30" })));
  assert.equal(r.porValor[0].rotulo, "até R$ 30"); assert.equal(r.porValor[0].pessoas, 5);
});
t("lista vazia não conta", () => {
  const r = agregar([...Array.from({ length: 4 }, () => P()), P({ desejos: "" })]);
  assert.equal(r.pessoas, 0);
});
t("nada de lista dentro de lista (o Firestore recusa)", () => {
  const r = agregar(Array.from({ length: 5 }, () => P()));
  const temListaEmLista = (v) => Array.isArray(v) ? v.some((x) => Array.isArray(x) || temListaEmLista(x)) : v && typeof v === "object" ? Object.values(v).some(temListaEmLista) : false;
  assert.equal(temListaEmLista(r), false);
});
console.log(`\n${n} testes de estatísticas ok`);
