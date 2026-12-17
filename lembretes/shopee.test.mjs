import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { assinatura, corpoLinkCurto, linkCurto, urlDaBusca, arquivoDoSite, ENDPOINT } from "./shopee.mjs";
let n = 0; const t = async (nome, f) => { await f(); n++; console.log("✔", nome); };

await t("assinatura = sha256(appId + timestamp + corpo + segredo)", () => {
  assert.equal(assinatura("1", "2", "{}", "s"), createHash("sha256").update("12{}s").digest("hex"));
});
await t("busca vira URL da Shopee com o termo codificado", () => {
  assert.equal(urlDaBusca(" kit café "), "https://shopee.com.br/search?keyword=kit%20caf%C3%A9");
});
await t("URL com aspas não quebra a consulta; subIds só letras e números", () => {
  const c = JSON.parse(corpoLinkCurto('https://x/"}{', ["divino-presente", "a b"]));
  assert.ok(c.query.includes('originUrl: "https://x/\\"}{"'));
  assert.ok(c.query.includes('subIds: ["divinopresente","ab"]'));
});
await t("pede o link com cabeçalho assinado e devolve o shortLink", async () => {
  let pedido;
  const falso = async (url, o) => { pedido = { url, o }; return { json: async () => ({ data: { generateShortLink: { shortLink: "https://s.shopee.com.br/abc" } } }) }; };
  const l = await linkCurto("https://shopee.com.br/search?keyword=x", { appId: "1", segredo: "s", fetch: falso, agora: () => 100 });
  assert.equal(l, "https://s.shopee.com.br/abc"); assert.equal(pedido.url, ENDPOINT);
  assert.equal(pedido.o.headers.Authorization, `SHA256 Credential=1, Timestamp=100, Signature=${assinatura("1", "100", pedido.o.body, "s")}`);
});
await t("erro da Shopee ou link de outro site não passa", async () => {
  const erro = async () => ({ json: async () => ({ errors: [{ message: "Invalid Signature" }] }) });
  await assert.rejects(linkCurto("u", { appId: "1", segredo: "s", fetch: erro }), /Invalid Signature/);
  const outro = async () => ({ json: async () => ({ data: { generateShortLink: { shortLink: "https://evil.com/x" } } }) });
  await assert.rejects(linkCurto("u", { appId: "1", segredo: "s", fetch: outro }), /inesperado/);
});
await t("arquivo do site define window.SHOPEE_LINKS", () => {
  const w = {}; new Function("window", arquivoDoSite({ catalogo: { a: "https://s.shopee.com.br/1" }, termos: {} }))(w);
  assert.equal(w.SHOPEE_LINKS.catalogo.a, "https://s.shopee.com.br/1");
});
console.log(`\n${n} testes da Shopee ok`);
